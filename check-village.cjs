const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});




await p.setViewportSize({width:568,height:320});
await p.goto('https://pocket.test/');
const f=p.frameLocator('#landscapeGame');
await f.locator('#boot').waitFor({state:'hidden'});
assert.equal(await f.locator('.village-sign').count(),5);
await f.getByRole('button',{name:'파도 시장',exact:true}).click();
await f.locator('#metaLayer[data-route=shop]').waitFor();
await f.locator('#metaClose').click();
await f.getByRole('button',{name:'황동 공방',exact:true}).click();
await f.locator('#reinforcementLayer').waitFor();
await f.locator('#reinforceBack').click();
await f.getByRole('button',{name:'산호 선착장',exact:true}).click();
await f.locator('#outpostDialog[open]').waitFor();
await f.locator('#outpostDialog button').filter({hasText:'닫기'}).click();
await f.locator('body').evaluate(async()=>{await PCWallet.run('commit',s=>{s.heroes.push('ninja','aurora','bunny','iron');});});
await f.locator('.camp-walker').nth(4).waitFor();
await f.locator('.camp-walker[data-job=market] .village-activity').first().waitFor();
assert.match(await f.locator('.camp-walker[data-job=market] .village-activity').first().textContent(),/장 보는 중/);
assert.deepEqual(errors,[]);
console.log('Five building names, direct navigation, and owned worms visiting job sites passed.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});