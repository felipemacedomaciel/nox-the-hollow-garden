// Run with the local server up. PORT defaults to 8798. Use "before" for samples only.
const {chromium}=require('playwright');
const pass=process.argv[2]==='before'?'before':'after';
const port=Number(process.env.PORT||8798);
(async()=>{
 const browser=await chromium.launch(require('../playwright.config.cjs').use.launchOptions);
 try{
 const page=await browser.newPage({viewport:{width:1440,height:940}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.goto(`http://127.0.0.1:${port}/?test=1&tower=15`);
 await page.waitForFunction(()=>window.__NOX_TEST__?.ready);await page.locator('#play').click();
 const rooms=await page.evaluate(()=>[NoxModel.ROOMS.length,NoxModel.LAGOON.ROOMS.length,NoxModel.TOWER.ROOMS.length]);
 console.log('Rooms by chapter',rooms,'Samples: chapter, zero-based room, [render fps, RAF/s, HUD changes/s, simulated seconds]');
 for(let chapter=1;chapter<=3;chapter++){
 for(let i=0;i<rooms[chapter-1];i++){
 const sample=i===0||i===rooms[chapter-1]-1;
 if(!sample&&pass==='before')continue;
 const result=await page.evaluate(async({chapter,i,sample})=>{
 const t=window.__NOX_TEST__,select=document.querySelector('#travel-chapter');
 select.value=String(chapter);select.dispatchEvent(new Event('change'));document.querySelector('#travel-room').value=String(i);document.querySelector('#travel-form').requestSubmit();
 const wait=()=>new Promise(r=>t.game.events.once('postrender',r));await wait();await wait();
 const s=t.state;
 if((s.tower?3:s.lagoon?2:1)!==chapter||(s.tower?.room??s.lagoon?.room??s.room)!==i)
   throw Error('unexpected chapter/room '+chapter+'/'+i);
 if(!sample)return;
 await new Promise(r=>setTimeout(r,500));
 const a=performance.now(),start=s.elapsed;let n=0,raf=0,mut=0,active=true;
 const obs=new MutationObserver(e=>mut+=e.length);obs.observe(document.getElementById('hud'),{childList:true,subtree:true,attributes:true});
 function tick(){if(active){raf++;requestAnimationFrame(tick)}} requestAnimationFrame(tick);
 while(performance.now()-a<2500){await wait();n++}
 active=false;obs.disconnect();const sec=(performance.now()-a)/1000;
 return [Math.round(n/sec),Math.round(raf/sec),Math.round(mut/sec),+(s.elapsed-start).toFixed(2)];
 },{chapter,i,sample});
 if(sample){console.log(chapter,i,result);await page.locator('canvas').first().screenshot({path:'artifacts/audit-'+pass+'-'+chapter+'-'+i+'.png'})}
 }}
 if(pass==='after'){
   // Drive an identical one-second jump and dash in an empty checkpoint.
   const paths=await page.evaluate(()=>{
     const t=window.__NOX_TEST__,scene=t.game.scene.scenes[0];
     function travel(chapter,room){
       const pick=document.querySelector('#travel-chapter');
       pick.value=chapter;pick.dispatchEvent(new Event('change'));
       document.querySelector('#travel-room').value=room;
       document.querySelector('#travel-form').requestSubmit();
       scene.update(0,0);
       return document.querySelector('#chapter-label').textContent;
     }
     for(const chapter of [1,2]){
       const label=travel(chapter,0);
       travel(3,14);
       if(travel(chapter,0)!==label)throw Error('stale room label');
     }
     const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code,bubbles:true}));
     return [60,120,144].map(hz=>{
       travel(3,14);
       const p=t.state.player,points=[];
       key('keydown','ArrowRight');key('keydown','Space');
       for(let i=0;i<hz;i++){
         if(i===hz/2)key('keydown','ShiftLeft');
         scene.update(i*1000/hz,1000/hz);
         if((i+1)%(hz/4)===0)points.push([Math.round(p.x),Math.round(p.y)]);
       }
       for(const code of ['ArrowRight','Space','ShiftLeft'])key('keyup',code);
       return {hz,points};
     });
   });
   console.log('Jump and dash positions',JSON.stringify(paths));
   if(paths[0].points[0][1]>=650||paths[0].points[3][0]<500)throw Error('movement was not exercised');
   for(const path of paths.slice(1))path.points.flat().forEach((v,i)=>{
     if(Math.abs(v-paths[0].points.flat()[i])>10)throw Error('trajectory changed by more than a physics tick');
   });
 }
 console.log('errors',errors);if(errors.length)process.exitCode=1;
 }finally{await browser.close()}
})()
