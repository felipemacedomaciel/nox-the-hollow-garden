"use strict";
// Visual QA only: sample every room at safe locations in a private browser.
// Teleports are intentional for coverage and are NOT a gameplay acceptance test.
const fs=require("node:fs"),path=require("node:path"),{chromium}=require("playwright");
const out=path.resolve(process.env.AUDIT_OUTPUT||"artifacts/auditoria-geral");
const debug=process.env.AUDIT_HITBOXES==="1";
const phases=(process.env.AUDIT_PHASES||"1,2,3,4").split(",").map(Number);
const server=process.env.AUDIT_URL?null:require("./serve.cjs").createServer();
const chrome="C:/Program Files/Google/Chrome/Application/chrome.exe";
const assert=(expr,why)=>{if(!expr)throw Error(why)};
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{}),args:["--autoplay-policy=no-user-gesture-required"]});
  const errors=[],failed=[],records=[];
  try{
    if(server)await new Promise(r=>server.listen(0,"127.0.0.1",r));
    const base=process.env.AUDIT_URL||"http://127.0.0.1:"+server.address().port+"/";
    const p=await browser.newPage({viewport:{width:1280,height:800}});
    p.on("pageerror",e=>errors.push(e.message));
    p.on("response",r=>{if(r.status()>=400)failed.push(r.status()+" "+r.url())});
    p.on("requestfailed",r=>failed.push(r.failure()?.errorText+" "+r.url()));
    await p.goto(base+(base.includes("?")?"&":"?")+"test=1"+(debug?"&hitboxes=1&crabDebug=1":""));
    await p.locator("#play").click({timeout:90000});
    if(await p.locator("#tutorial-start").isVisible())await p.locator("#tutorial-start").click();
    if(await p.locator("#opening-skip").isVisible())await p.locator("#opening-skip").click();
    await p.waitForFunction(()=>window.__NOX_TEST__?.state?.player&&window.__NOX_TEST__?.game?.scene?.scenes[0]);
    // Diagnostic panel is available only through explicit local test hooks.
    await p.evaluate(()=>window.__NOX_TEST__.diagnosticTravel());
    await p.locator("#travel[open]").waitFor();
    const chapters=await p.evaluate(()=>{const M=window.NoxModel;return [M.ROOMS,M.LAGOON.ROOMS,M.TOWER.ROOMS,M.ABYSS.ROOMS].map((a,i)=>a.map((r,j)=>({chapter:i+1,room:j,title:r.name,vertical:(r.minY||0)<-300,wide:(r.width||0)>1800,checkpoint:!!r.checkpoint})))});
    for(const item of chapters.flat().filter(r=>phases.includes(r.chapter))){
      const views=item.wide?["entry","middle","end"]:item.vertical?["entry","middle","end"]:["entry"];
      for(const view of views){
        await p.evaluate(({item,view})=>{
          const t=window.__NOX_TEST__,M=window.NoxModel;
          const select=document.getElementById("travel-chapter");
          select.value=item.chapter;select.dispatchEvent(new Event("change"));
          document.getElementById("travel-room").value=item.room;
          document.getElementById("travel-form").requestSubmit();
          const s=t.state;
          s.entrance=null;s.intro=0;
          const scene=t.game.scene.scenes[0];scene.lastWorldMode=null;
          const q=s.abyss||s.tower;
          if(view!=="entry"&&q&&q.floors?.length){
            const room=item.chapter===4?M.ABYSS.ROOMS[q.room]:M.TOWER.ROOMS[q.room];
            const pos=view==="middle"?.5:.84;
            const target=item.wide?(room.width||1440)*pos:660+((room.minY||0)-660)*pos;
            const viable=q.floors.filter(f=>!(f.broken>0)&&!f.collapsed&&f.width>=70);
            const dist=f=>item.wide?Math.abs(f.x+f.width/2-target):Math.abs(f.y-target);
            const near=viable.slice().sort((a,b)=>dist(a)-dist(b))[0];
            if(near)Object.assign(s.player,{x:near.x+near.width/2,y:near.y,previousY:near.y,vx:0,vy:0,grounded:true});
          }
          // No damage or uncontrolled gameplay transitions while gathering screenshots.
          s.player.invulnerable=90;
          t.advance({},1);
          if(scene.towerArt)scene.towerArt.serial=-1;
          if(scene.abyssArt)scene.abyssArt.serial=-1;
        },{item,view});
        await p.waitForTimeout(240);
        const data=await p.evaluate(()=>{
          const t=window.__NOX_TEST__,s=t.state,sc=t.game.scene.scenes[0],f=document.querySelector(".game-frame").getBoundingClientRect();
          const dom=["#health","#blood-status","#boss-hud","#message","#encounter","#reward-caption","#fps-monitor"].map(sel=>{
            const e=document.querySelector(sel),r=e.getBoundingClientRect(),shown=!e.hidden&&getComputedStyle(e).display!=="none"&&r.width>0&&r.height>0;
            return {sel,shown,text:e.textContent,rect:{x:r.x-f.x,y:r.y-f.y,w:r.width,h:r.height},overflow:shown&&(r.right>f.right+3||r.left<f.left-3||r.bottom>f.bottom+3||r.top<f.top-3)};
          });
          const texts=[...sc.worldLayer.list,...sc.children.list].filter(o=>o.visible&&o.alpha>.3&&o.type==="Text"&&o.text?.trim()).map(o=>{const r=o.getBounds();return {text:o.text,x:r.x,y:r.y,w:r.width,h:r.height};}).filter(r=>r.x+r.w>0&&r.x<1440&&r.y+r.h>0&&r.y<810);
          const canvas=sc.game.canvas.getBoundingClientRect();
          const labels=dom.filter(e=>e.shown).map(({rect:r,sel})=>({
            text:sel,x:(r.x+f.x-canvas.x)*1440/canvas.width,y:(r.y+f.y-canvas.y)*810/canvas.height,
            w:r.w*1440/canvas.width,h:r.h*810/canvas.height
          }));
          const visible=texts.concat(labels);
          const overlaps=[];for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){const a=visible[i],b=visible[j],w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(w>6&&h>4&&w*h>Math.min(a.w*a.h,b.w*b.h)*.3)overlaps.push([a.text,b.text]);}
          const missing=sc.worldLayer.list.filter(o=>o.visible&&(o.texture?.key==="__MISSING"||o.texture?.key==="__DEFAULT")&&o.type==="Image").map(o=>({x:o.x,y:o.y,key:o.texture.key}));
          const invalid=sc.worldLayer.list.filter(o=>o.visible&&[o.x,o.y,o.scaleX,o.scaleY].some(v=>typeof v==="number"&&!Number.isFinite(v))).map(o=>o.name||o.type);
          return {mode:s.mode,player:{x:s.player.x,y:s.player.y,hp:s.player.hp},chapter:s.abyss?4:s.tower?3:s.lagoon?2:1,room:s.abyss?.room??s.tower?.room??s.lagoon?.room??s.room,
            cam:{x:sc.worldLayer.x,y:sc.worldLayer.y},visible:sc.worldLayer.visible,objects:sc.worldLayer.list.length,dom,texts,overlaps,missing,invalid};
        });
        const name=String(item.chapter)+"-"+String(item.room+1).padStart(2,"0")+"-"+view;
        await p.locator(".game-frame").screenshot({path:path.join(out,name+".png"),animations:"disabled"});
        records.push({name,item,view,...data});fs.writeFileSync(path.join(out,"report.json"),JSON.stringify({records,errors,failed},null,2));
        console.log(name,item.title,JSON.stringify({room:data.room,mode:data.mode,missing:data.missing.length,textOverlap:data.overlaps.length,overflow:data.dom.filter(a=>a.overflow).map(a=>a.sel)}));
      }
    }
    const suspect=records.filter(r=>r.room!==r.item.room||r.chapter!==r.item.chapter||!r.visible||r.missing.length||r.invalid.length||r.overlaps.length||r.dom.some(x=>x.overflow));
    console.log(JSON.stringify({rooms:chapters.map(c=>c.length),captures:records.length,suspect:suspect.map(x=>x.name),overlaps:records.filter(r=>r.overlaps.length).map(r=>({name:r.name,pairs:r.overlaps})),errors,failed}));
    assert(errors.length===0,"Page errors found");assert(failed.length===0,"Network failures found");assert(suspect.length===0,"Room visual integrity issues found");
  }finally{server?.close();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
