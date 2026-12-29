const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const page=await browser.newPage({viewport:{width:1440,height:900}});const results=[];
for(const room of [15,16,17,18]){
 await page.goto('http://localhost:8796/?tower='+room+'&test=1');await page.waitForFunction(()=>window.__NOX_TEST__?.ready);await page.locator('#play').click();await page.waitForFunction(()=>window.__NOX_TEST__.state.mode==='playing');
 await page.waitForTimeout(1000);
 const data=await page.evaluate(()=>new Promise(resolve=>{const t=window.__NOX_TEST__,start=performance.now();let count=0;let samples=[];function frame(now){count++;samples.push(t.game.loop.actualFps);if(now-start<3000)requestAnimationFrame(frame);else resolve({renderFPS:Math.round(1000*count/(now-start)*10)/10,phaserFPS:Math.round(samples.reduce((a,b)=>a+b,0)/samples.length*10)/10,action:t.state.tower.crab?.action});}requestAnimationFrame(frame);}));
 results.push({room,...data});await page.screenshot({path:'artifacts/crab-fps-room-'+room+'.png'});
}
console.log(JSON.stringify(results));await browser.close();})().catch(e=>{console.error(e);process.exitCode=1});
