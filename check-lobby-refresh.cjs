const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});await p.goto('https://pocket.test/');await p.waitForFunction(()=>window.PCLobby);const seen=new Set();for(let n=0;n<60&&seen.size<4;n++){const id=await p.evaluate(()=>PCLobby.scene());const previous=id;await p.evaluate(()=>PCLobby.changeScene());const next=await p.evaluate(()=>PCLobby.scene());assert.notEqual(next,previous);if(!seen.has(next)){seen.add(next);await p.waitForTimeout(100);await p.screenshot({path:'../work/lobby-scene-'+next+'.png'});}}assert.equal(seen.size,4);assert.equal(await p.locator('#changeLobbyScene,#homeUpdateNotes,#help').count(),0);
await p.locator('#patchNotesEntry').click();
assert.match(await p.locator('#skyPatch').textContent(),/v0.20.0/);
await p.locator('#skyPatch button').click();
await p.evaluate(async()=>{
  await PCWallet.run('commit',s=>{s.coins=3000;s.tokens=5;s.shards.scout=50;});
  await PCWallet.run('buy','hero','aurora');
  await PCWallet.run('buy','weapon','prism');
  await PCWallet.run('upgrade','hero','scout');
});
const distinct=await p.evaluate(()=>{
  const canvas=document.createElement('canvas');canvas.width=240;canvas.height=180;
  const k=canvas.getContext('2d');
  return new Set(Array.from({length:6},(_,level)=>{
    Critters.drawHeroPortrait(k,Critters.hero('scout'),240,180,level);
    return canvas.toDataURL();
  })).size;
});
assert.equal(distinct,6);
const ricochet=await p.evaluate(()=>{
  const C=Critters, id=C.WEAPONS.findIndex(w=>w.id==='prism');
  const game=C.createBattle({mode:'local',firstTeam:0,unlocked:[id,0]});
  game.alive=()=>[];
  game.solid=(_x,y)=>y>=500;
  const p={weapon:id,x:400,y:498,vx:110,vy:200,age:.5};
  const impact=game.advanceProjectile(p,.02,true);
  p.age=C.WEAPONS[id].fuse;
  return {impact,bounces:p.bounces,vy:p.vy,expiry:game.advanceProjectile(p,.01,true)};
});
assert.equal(ricochet.impact,null);
assert.equal(ricochet.bounces,1);
assert(ricochet.vy<=-180);
assert.equal(ricochet.expiry,'explode');
const beforeReload=await p.evaluate(()=>PCLobby.scene());await p.reload();await p.waitForFunction(()=>window.PCLobby);assert.notEqual(await p.evaluate(()=>PCLobby.scene()),beforeReload);
for(const [width,height]of [[844,390],[568,320],[390,844],[360,640],[1280,720]]){await p.setViewportSize({width,height});await p.evaluate(()=>document.getElementById('lobby').scrollTop=0);await p.waitForTimeout(100);const bounds=await p.evaluate(()=>{const n=document.getElementById('lobby');return {client:n.clientHeight,scroll:n.scrollHeight,width:n.clientWidth,fullWidth:n.scrollWidth,top:n.getBoundingClientRect().top};});assert(bounds.fullWidth<=bounds.width+1,'No horizontal clipping '+width);assert(bounds.top>=0);await p.screenshot({path:'../work/lobby-top-'+width+'.png'});await p.mouse.move(width/2,height-70);await p.mouse.wheel(0,1600);await p.waitForTimeout(150);if(bounds.scroll>bounds.client+8)assert(await p.evaluate(()=>document.getElementById('lobby').scrollTop>0),'wheel scroll '+width);await p.locator('#homeBriefActions button').last().scrollIntoViewIfNeeded();await p.screenshot({path:'../work/lobby-bottom-'+width+'.png'});const last=await p.locator('#homeBriefActions button').last().boundingBox();assert(last.y>=0&&last.y+last.height<=height+1,'last content reachable '+width);await p.locator('#arcadeEntry').scrollIntoViewIfNeeded();await p.locator('#arcadeEntry').click();assert(await p.locator('#towerStart').isVisible());await p.locator('#stackArenaBack').click();}
// A real touch swipe, starting on the hero panel, must scroll the main home.
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>document.getElementById('lobby').scrollTop=0);const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:210,y:430}]});for(let y=410;y>=160;y-=25){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:210,y}]});await p.waitForTimeout(16);}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(150);assert(await p.evaluate(()=>document.getElementById('lobby').scrollTop>80),'touch swipe scrolls');
await p.evaluate(()=>{const old=Critters.createBattle;Critters.createBattle=o=>window.battle=old({...o,firstTeam:0});});await p.locator('#battleOptions summary').click();await p.evaluate(()=>{
  const overlay=document.getElementById('skyDeployment');
  new MutationObserver(()=>{ if(!overlay.hidden)window.deploySeen=overlay.textContent; }).observe(overlay,{attributes:true,attributeFilter:['hidden']});
});
await p.locator('#start').click();await p.waitForFunction(()=>battle.phase==='aim');
assert.match(await p.evaluate(()=>window.deploySeen),/전장 준비 중/);
assert(await p.locator('#skyDeployment').isHidden());
assert.equal(await p.evaluate(()=>battle.units[0].upgradeLevel),1);assert.equal(await p.locator('#lobby').isVisible(),false);assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('controlDock')).pointerEvents),'none');const scene=await p.evaluate(()=>PCLobby.scene());await p.locator('#pause').click();await p.locator('#toLobby').click();await p.waitForFunction(()=>!document.body.classList.contains('playing'));assert.notEqual(await p.evaluate(()=>PCLobby.scene()),scene);assert.deepEqual(errors,[]);console.log('Four distinct non-repeating scenes; reload and return-to-home randomization; wheel scrolling, real touch swipe, bottom reachability and menu entry at five viewport sizes; battle UI preserved, no page errors.');}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
