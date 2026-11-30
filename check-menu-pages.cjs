const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});




p.setDefaultTimeout(8000);await p.setViewportSize({width:568,height:320});
await p.goto('https://pocket.test/');
const f=p.frameLocator('#landscapeGame');
await f.locator('#boot').waitFor({state:'hidden'});
await f.locator('#campaignOpen').click();
async function next(grid){
 const list=f.locator(grid), nav=f.locator(grid+' + .menu-pager');
 await nav.getByRole('button',{name:/다음/}).waitFor();
 const first=await list.locator(':scope > :visible').first().textContent();
 const fit=await nav.evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight && !!document.elementFromPoint(n.getBoundingClientRect().x+n.offsetWidth/2,n.getBoundingClientRect().y+n.offsetHeight/2)?.closest('.menu-pager'));
 if(!fit){console.log(await nav.evaluate(n=>[n.getBoundingClientRect().toJSON(),n.parentElement.getBoundingClientRect().toJSON(),[...n.parentElement.children].map(k=>[k.id,k.className,k.offsetHeight])]));}assert(fit,grid+' pager fit');
 await nav.getByRole('button',{name:/다음/}).click();
 assert.notEqual(await list.locator(':scope > :visible').first().textContent(),first);
 await nav.getByRole('button',{name:/이전/}).click();
 assert.equal(await list.locator(':scope > :visible').first().textContent(),first);
}
await next('#stageGrid');
await f.locator('#campaignClose').click();
await f.locator('#shopEntry').click();
await f.getByRole('button',{name:'무기 구매',exact:true}).click();
await next('#metaBody .meta-grid');
await f.locator('#metaClose').click();
await f.locator('#battleOptions summary').click();
await f.locator('body').evaluate(()=>{const create=Critters.createBattle;Critters.createBattle=o=>window.battle=create({...o,firstTeam:0});});
await f.locator('#start').click();
await f.locator('#loadout').click();
await f.locator('#weaponFilters [data-filter=all]').click();
await next('#weaponCards');
assert.deepEqual(errors,[]);
console.log('Small landscape stage, shop and arsenal pagination verified.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});