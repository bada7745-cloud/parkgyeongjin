const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});



await p.setViewportSize({width:390,height:844});
await p.goto('https://pocket.test/');
const frame=p.frames().find(f=>f.url().includes('/game.html'))||await p.waitForEvent('framenavigated',{predicate:f=>f.url().includes('/game.html')});
await frame.locator('#boot').waitFor({state:'hidden'});
assert.deepEqual(await frame.evaluate(()=>[innerWidth,innerHeight]),[844,390]);
assert.equal(await frame.locator('#turnDevice').evaluate(d=>d.open),false);
await frame.evaluate(()=>{window.poseSeen=false;window.addEventListener('pc:hero-interact',()=>window.poseSeen=true);});
async function clickRotated(selector) {
 const local=await frame.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});
 await p.mouse.click(390-local.y,local.x);
}
await clickRotated('#settingsEntry');
assert(await frame.locator('#gameSettings').evaluate(d=>d.open));
await frame.evaluate(()=>document.getElementById('gameSettings').close());
await clickRotated('#battleOptions summary');
await frame.locator('#start').waitFor();
await frame.evaluate(()=>{const create=Critters.createBattle;Critters.createBattle=o=>window.battle=create({...o,firstTeam:0});});
await clickRotated('#start');
await frame.waitForFunction(()=>window.battle?.phase==='aim');
const previous=await frame.evaluate(()=>battle.options.seed);
await clickRotated('#angleUp');
assert((await frame.evaluate(()=>battle.elevation))>45);
await p.setViewportSize({width:844,height:390});
await frame.waitForFunction(()=>innerWidth===844&&innerHeight===390);
assert.equal(await frame.evaluate(()=>battle.options.seed),previous);
assert.equal(await p.locator('#landscapeGame').evaluate(n=>n.style.transform),'none');
await p.setViewportSize({width:390,height:844});
await frame.waitForFunction(()=>innerWidth===844&&innerHeight===390);
assert.equal(await frame.evaluate(()=>battle.options.seed),previous);
assert.deepEqual(errors,[]);
console.log('Portrait starts immediately at 844×390, physical clicks reach rotated UI, battle survives both orientations.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});