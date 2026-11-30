const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});





p.setDefaultTimeout(10000);
await p.setViewportSize({width:568,height:320});
await p.goto('https://pocket.test/');
const f=p.frameLocator('#landscapeGame');
await f.locator('#boot').waitFor({state:'hidden'});
assert.match(await p.title(),/포켓 크리터 어벤져스/);
await f.locator('#arcadeEntry').click();
await f.getByRole('button',{name:'웜쌓기 시작'}).click();
await f.locator('#stackArena[data-phase=playing]').waitFor();
const canvas=f.locator('#towerScene');
const box=await canvas.evaluate(n=>[n.clientWidth,n.clientHeight,innerWidth,innerHeight]);
assert.deepEqual(box.slice(0,2),box.slice(2,4));
await canvas.click({position:{x:45,y:100}});
await f.getByRole('button',{name:'마치고 보상받기'}).click();
await f.locator('#stackArena[data-phase=result]').waitFor();
await f.locator('#stackArenaBack').click();
await f.locator('#shopEntry').click();
const hit=async selector=>f.locator(selector).evaluate(n=>{const b=n.getBoundingClientRect();return b.bottom<=innerHeight&&n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));});
assert(await hit('.recruit-rates-open'));
await f.locator('.recruit-rates-open').click();
await f.locator('#shopOdds').getByRole('button',{name:'닫기'}).click();
await f.locator('body').evaluate(async()=>{await PCWallet.run('commit',s=>{s.lastRecruit=Array.from({length:10},()=>({id:'scout',duplicate:true,shards:5}));});});
const recruitNext='.recruit-results + .menu-pager button:last-child';
await f.locator(recruitNext).waitFor();
if(!await hit(recruitNext))console.log(await f.locator(recruitNext).evaluate(n=>{const r=n.getBoundingClientRect();return [r.toJSON(),document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,200),n.parentNode.parentNode.getBoundingClientRect().toJSON(),document.getElementById('metaBody').getBoundingClientRect().toJSON()];}));assert(await hit(recruitNext),'Recruit results fit without scroll');
await f.locator(recruitNext).click();
await f.getByRole('button',{name:'무기 구매',exact:true}).click();
const next='#metaBody .menu-pager button:last-child';
assert(await hit(next));
await f.locator(next).click();
assert.match(await f.locator('#metaBody .menu-pager span').textContent(),/^2 \//);
assert.deepEqual(errors,[]);
console.log('Full-canvas stack start, result, renamed shell, shop odds and no-scroll paging passed.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});