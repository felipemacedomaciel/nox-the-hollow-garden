"use strict";
// Run from the repository root. Uses the same Chrome and WebGL settings as the browser tests.
// No production hooks. Room selection and invulnerability isolate performance from player deaths.
const { chromium } = require("playwright");
const { createServer } = require("./serve.cjs");
const { use } = require("../playwright.config.cjs");
const fs = require("node:fs");
const path = require("node:path");
// Optional private snapshot of this project's code. Both runs share the same art and engine.
const snapshot = process.env.AUDIT_SNAPSHOT;
const stress = process.env.AUDIT_STRESS === "1";
const output = process.argv[2] || "artifacts/runtime.json";
const cases = [
  ["Estufa", 1, 8], ["Jardineiro", 1, 12], ["Gruta", 2, 9], ["Axolote", 2, 16],
  ["Subida", 3, 0], ["Caranguejo", 3, 15], ["Perseguição", 3, 16],
  ["Pontes", 4, 7, 1160, 640], ["Último Véu", 4, 10, 3170, 660],
];
const round = n => +n.toFixed(2);
function stats(samples) {
  const a = [...samples].sort((x,y)=>x-y), n=a.length;
  const q = p => round(a[Math.ceil(n*p)-1]);
  return {n, avg:round(a.reduce((x,y)=>x+y,0)/n), p95:q(.95), p99:q(.99), peak:q(1)};
}
function summary({frames,work}) {
  return {fps:round(1000*frames.length/frames.reduce((x,y)=>x+y,0)), frame:stats(frames),
    over25:frames.filter(x=>x>25).length, over50:frames.filter(x=>x>50).length, work:stats(work)};
}
async function bench() {
  const server = createServer();
  if(snapshot){
    const old=require(path.resolve(snapshot,"tools/serve.cjs")).createServer();
    const current=server.listeners("request")[0];
    server.removeListener("request",current);
    server.on("request",(req,res)=>{
      if(/^\/(assets|vendor)\//.test(req.url))current(req,res);
      else old.emit("request",req,res);
    });
  }
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser = await chromium.launch(use.launchOptions);
  const report = {chrome:browser.version(),cpu:require("node:os").cpus()[0].model,errors:[],samples:[],cycles:[]};
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}});
    page.on("pageerror",e=>report.errors.push(e.message));
    page.on("response",r=>{if(r.status()>=400)report.errors.push(r.url())});
    await page.goto("http://127.0.0.1:"+server.address().port+"/?test=1");
    await page.waitForFunction(()=>window.__NOX_TEST__?.ready,null,{timeout:90000});
    report.startup=await page.evaluate(()=>{
      const {game}=window.__NOX_TEST__,gl=game.renderer.gl,ext=gl?.getExtension("WEBGL_debug_renderer_info");
      const files=performance.getEntriesByType("resource");
      return {ms:Math.round(performance.now()),requests:files.length,MB:files.reduce((v,f)=>v+f.transferSize,0)/1048576,
        renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):game.renderer.type};
    });
    console.log(report.startup);
    const cdp=await page.context().newCDPSession(page);
    async function memory() {
      await cdp.send("HeapProfiler.collectGarbage");
      const {usedSize,backingStorageSize}=await cdp.send("Runtime.getHeapUsage");
      const dom=await cdp.send("Memory.getDOMCounters");
      const data=await page.evaluate(()=>{
        const t=window.__NOX_TEST__, sc=t.game.scene.scenes[0], textures=Object.values(sc.textures.list);
        const mib=a=>Math.round(a/1048576*10)/10;
        return {objects:sc.worldLayer.list.length,textures:textures.length,
          rgbaMiB:mib(textures.reduce((a,v)=>a+v.source.reduce((s,f)=>s+f.width*f.height*4,0),0)),
          pcmMiB:mib([...t.sound._buffers.values()].reduce((a,v)=>a+v.numberOfChannels*v.length*4,0)),
          sources:t.sound.sources.length,voices:t.sound._voices.size};
      });
      return {heapMiB:round(usedSize/1048576),externalMiB:round(backingStorageSize/1048576),...dom,...data};
    }
    await page.click("#play"); await page.click("#tutorial-start"); await page.click("#opening-skip");
    await page.evaluate(()=>{
      const t=window.__NOX_TEST__;
      window.selectRoom=([name,ch,room,x,y])=>{
        const select=document.getElementById("travel-chapter");
        select.value=ch;select.dispatchEvent(new Event("change"));
        document.getElementById("travel-room").value=room;document.getElementById("travel-form").requestSubmit();
        const s=t.state;
        if((s.abyss?.room??s.tower?.room??s.lagoon?.room??s.room)!==room)throw Error(name);
        s.player.invulnerable=90;
        if(x)Object.assign(s.player,{x,y,previousY:y});
      };
      window.nextDraw=()=>new Promise(r=>t.game.events.once("postrender",()=>r(performance.now())));
    });
    report.initial=await memory();
    report.stress=stress;
    if(stress)await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
    for(const target of cases) {
      const res=await page.evaluate(async ({target,ms,stress})=>{
        const t=window.__NOX_TEST__, game=t.game, scene=game.scene.scenes[0];
        const start=performance.now();
        window.selectRoom(target);
        const first=await window.nextDraw();
        await new Promise(r=>setTimeout(r,1200));
        let inputs=0;
        if(stress){
          const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
          const held=new Set();
          window.stopInput=()=>{t.beforeStep=null;for(const code of held)key("keyup",code)};
          t.beforeStep=()=>{
            const n=inputs++%240;
            const next=new Set([n<120?"ArrowRight":"ArrowLeft"]);
            if(n%120<66)next.add("Space");
            if(n%120===42)next.add("ShiftLeft");
            if(n%120===76)next.add("KeyX");
            for(const code of held)if(!next.has(code)){key("keyup",code);held.delete(code)}
            for(const code of next)if(!held.has(code)){key("keydown",code);held.add(code)}
          };
        }
        const frames=[],work=[],t0=await window.nextDraw();
        let last=t0,cpu=0,sorts=0,mutations=0;
        const step=()=>{cpu=performance.now()};
        const end=()=>{const now=performance.now();frames.push(now-last);work.push(now-cpu);last=now;};
        const sort=scene.worldLayer.sort;
        scene.worldLayer.sort=function(...args){sorts++;return sort.apply(this,args)};
        const observer=new MutationObserver(rows=>mutations+=rows.length);
        observer.observe(document.body,{subtree:true,attributes:true,childList:true});
        game.events.on("prestep",step); game.events.on("postrender",end);
        while(last-t0<ms)await window.nextDraw();
        game.events.off("prestep",step);game.events.off("postrender",end);
        observer.disconnect();scene.worldLayer.sort=sort;
        if(stress)window.stopInput();
        return {inputs,name:target[0],firstMs:Math.round(first-start),frames,work,sorts,mutations,mode:t.state.mode,
          track:t.sound._moodTrack};
      },{target,stress,ms:Number(process.env.SAMPLE_MS||5000)});
      res.summary=summary(res);
      console.log(res.name,JSON.stringify(res.summary),res.sorts,res.mutations,res.mode,res.track);
      report.samples.push(res);
    }
    report.summary=summary({frames:report.samples.flatMap(x=>x.frames),work:report.samples.flatMap(x=>x.work)});
    console.log("Total",report.summary);
    for(let i=0;i<(stress?0:2);i++){
      const durations=await page.evaluate(async()=>{
        const a=[];
        for(const [i,rooms] of [NoxModel.ROOMS,NoxModel.LAGOON.ROOMS,NoxModel.TOWER.ROOMS,NoxModel.ABYSS.ROOMS].entries()){
          for(let j=0;j<rooms.length;j++){
            await window.nextDraw();
            const t0=performance.now();
            window.selectRoom([rooms[j].name,i+1,j]);
            a.push(await window.nextDraw()-t0);
          }
        }
        return a;
      });
      await page.waitForTimeout(2200);
      const cycle={transition:stats(durations),memory:await memory(),durations};
      console.log(cycle.transition,cycle.memory);
      report.cycles.push(cycle);
    }
    if(report.errors.length)throw Error(report.errors.join("\n"));
  }finally{
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,JSON.stringify(report,null,2));
    await browser.close();server.close();
  }
}
bench().catch(e=>{console.error(e);process.exitCode=1});
