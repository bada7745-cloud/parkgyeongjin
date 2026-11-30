const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});

await p.goto('https://pocket.test/');
await p.getByRole('button',{name:/^전초기지/}).click();
const d=p.locator('#outpostDialog');
assert.equal(await d.getByRole('button',{name:/개방/}).count(),2);
await d.getByRole('button',{name:'파견 보내기'}).click();
await d.getByText(/남은 시간/).waitFor();
assert(await d.getByRole('button',{name:'탐사 보상 받기'}).isDisabled());
await p.reload();
await p.getByRole('button',{name:/^전초기지/}).click();
assert(await d.getByText('산호초 정찰',{exact:true}).isVisible());
await p.evaluate(async()=>{
 const now=Date.now;
 Date.now=()=>now()+1801000;
 await PCWallet.run('commit',s=>{s.heroes.push('iron','guardian','moss');});
});
await d.getByRole('button',{name:'탐사 보상 받기'}).click();
await d.getByText(/60 코인 · 설계도 1개 · .* 지급/).waitFor();
assert.equal(await p.evaluate(()=>PCWallet.read().shards.scout),1);
assert(await p.evaluate(async()=>{try{await PCWallet.run('claimDispatch');return false;}catch{return true;}}));
await d.getByRole('button',{name:'수집 도감'}).click();
await d.getByRole('button',{name:'세트 보상 받기'}).first().click();
await d.getByRole('button',{name:'수령 완료'}).waitFor();
assert(await p.evaluate(async()=>{try{await PCWallet.run('claimCollection','defenders');return false;}catch{return true;}}));
assert.equal(await p.evaluate(()=>PCWallet.read().blueprints),4);
assert.deepEqual(errors,[]);
console.log('Outpost routes, persistent dispatch, single-use payouts and collection passed.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});