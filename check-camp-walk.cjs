const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://pocket.test/**',r=>{const f=path.join(__dirname,'dist',new URL(r.request().url()).pathname.slice(1)||'index.html');return r.fulfill(fs.existsSync(f)?{contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}:{status:404,body:''});});


await p.goto('https://pocket.test/');
await p.locator('#settingsEntry').waitFor();
await p.locator('#boot').waitFor({state:'hidden'});
await p.evaluate(()=>document.getElementById('resume').hidden=false);
for(const [width,height] of [[568,320],[667,320],[844,390],[1280,720]]){
 await p.setViewportSize({width,height});
 await p.waitForTimeout(150);
 const items=await p.evaluate(()=>Array.from(document.querySelectorAll('#homeNavItems button,#patchNotesEntry,#campaignOpen,#resume,#battleOptions summary,#settingsEntry')).map(n=>{const rect=n.getBoundingClientRect();const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);return [n.textContent,rect.bottom<=innerHeight&&rect.left>=0&&rect.right<=innerWidth&&n.contains(hit)];}));
 assert.equal(items.length,12);
 for(const [title,visible] of items) assert(visible,width+'x'+height+' '+title);
}
await p.locator('#settingsEntry').click();
const panel=p.locator('#gameSettings');
await panel.locator('#settingMusic').fill('32');
assert.equal(await p.locator('#musicVolume').inputValue(),'32');
await panel.locator('#settingInstall').click();
await p.locator('#installGuide').waitFor();
await p.locator('#closeInstall').click();
await p.setViewportSize({width:390,height:844});
await p.locator('#turnDevice button').waitFor();
await p.evaluate(()=>{
 document.documentElement.requestFullscreen=async()=>{};
 Object.defineProperty(screen.orientation,'lock',{configurable:true,value:async value=>{window.orientationRequested=value;}});
});
await p.locator('#turnDevice button').click();
assert.equal(await p.evaluate(()=>window.orientationRequested),'landscape');
await p.setViewportSize({width:844,height:390});
await p.locator('#turnDevice').waitFor({state:'hidden'});
await p.evaluate(async()=>{await PCWallet.run('commit',s=>{s.heroes.push('ninja','aurora');});});
await p.waitForFunction(()=>document.querySelectorAll('.camp-walker').length===3);
const walker=p.locator('.camp-walker').nth(1);
const start=await walker.evaluate(n=>n.style.left);
await p.waitForFunction(start=>document.querySelectorAll('.camp-walker')[1].style.left!==start,start);
await walker.click();
assert(await walker.getAttribute('data-pose')!==null);
await p.screenshot({path:'../work/camp-lobby-review.png'});
assert.deepEqual(errors,[]);
console.log('Owned worms walk and react to taps. Fixed lobby, settings, and landscape checks passed.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});