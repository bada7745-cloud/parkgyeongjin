const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});





p.setDefaultTimeout(12000);
await p.setViewportSize({width:568,height:320});
const atlas=p.waitForResponse(r=>r.url().endsWith('/story-skies.webp'));
await p.goto('https://pocket.test/');
assert((await atlas).ok());
const f=p.frameLocator('#landscapeGame');
await f.locator('#boot').waitFor({state:'hidden'});
const summary=await f.locator('body').evaluate(()=>{
 const C=Critters;
 return [C.STAGES.length,C.storyEpisodes.length,C.storyChapters.length,new Set(C.storyEpisodes.map(x=>x.title)).size,C.storyEpisodes.every(s=>s.opening&&s.closing)];
});
assert.deepEqual(summary,[35,35,7,35,true]);
await f.locator('#campaignOpen').click();
await f.locator('#storyChapterPicker').selectOption('6');
assert(await f.locator('#stageGrid button[data-stage="30"]').isDisabled());
await f.locator('#storyChapterPicker').selectOption('0');
await f.locator('#stageGrid button[data-stage="0"]').click();
await f.locator('#storyScene[data-mode=before]').waitFor();
assert.equal(await f.locator('#storyTitle').textContent(),'등대가 꺼진 날');
const button=f.locator('#storyContinue');
const box=await button.evaluate(n=>{const b=n.getBoundingClientRect();return b.bottom<=innerHeight&&n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));});
assert(box);
await f.locator('#storyBack').click();
await f.locator('#campaignPanel').waitFor();
await f.locator('#stageGrid button[data-stage="0"]').click();
await f.locator('body').evaluate(()=>{const factory=Critters.createBattle;Critters.createBattle=o=>window.storyBattle=factory({...o,firstTeam:0});});
await button.click();
await f.locator('#scene').evaluate(()=>{const b=window.storyBattle;for(const u of b.units)if(u.team===1)u.hp=0;b.checkWin();});
await f.locator('#storyScene[data-mode=after]').waitFor();
assert.match(await f.locator('#storyLine').textContent(),/구조선/);
await button.click();
await f.locator('#result').waitFor();
await f.locator('#nextStage').click();
await f.locator('#storyScene[data-mode=before]').waitFor();
assert.equal(await f.locator('#storyTitle').textContent(),'공방의 빚');
assert.deepEqual(errors,[]);
console.log('35 complete episodes, chapter art, small-screen story controls, victory ending and next episode passed.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
