"use strict";
const fs=require("node:fs"),path=require("node:path"),http=require("node:http"),assert=require("node:assert/strict");
const {chromium,webkit,devices}=require("playwright");
const {use}=require("../playwright.config.cjs");
const Save=require("../src/game/save.js"),M=require("../src/game/model.js"),{KEY}=Save;
const root=fs.realpathSync(path.resolve(__dirname,"../_site"));
const prefix="/nox-the-hollow-garden/";
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".webmanifest":"application/manifest+json",".png":"image/png",".svg":"image/svg+xml",".ogg":"audio/ogg",".wav":"audio/wav",".jpg":"image/jpeg",".gif":"image/gif",".webp":"image/webp"};
const server=http.createServer((req,res)=>{
  try{
    let url=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    if(!url.startsWith(prefix))return res.writeHead(404).end();
    url=url.slice(prefix.length)||"index.html";const file=path.resolve(root,url);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
    res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});
    fs.createReadStream(file).pipe(res);
  }catch{res.writeHead(400).end();}
});
(async()=>{
  assert.ok(!fs.existsSync(path.join(root,"assets/pacotes")));
  assert.ok(!fs.existsSync(path.join(root,"assets/replay")));
  assert.ok(!fs.existsSync(path.join(root,"src/watch-campaign.js")));
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="http://127.0.0.1:"+server.address().port+prefix;
  const browser=await chromium.launch({...use.launchOptions,headless:true});
  const issues=[];
  try{
    const manifest=JSON.parse(fs.readFileSync(path.join(root,"manifest.webmanifest"),"utf8"));
    assert.equal(manifest.display,"standalone");
    assert.equal(new URL(manifest.start_url,base+"manifest.webmanifest").href,base);
    assert.equal(new URL(manifest.scope,base+"manifest.webmanifest").href,base);
    for(const icon of manifest.icons){
      const data=fs.readFileSync(path.join(root,icon.src));
      assert.equal(data.readUInt32BE(16)+"x"+data.readUInt32BE(20),icon.sizes);
    }
    const context=await browser.newContext({viewport:{width:1280,height:800}});
    const p=await context.newPage();
    const watch=req=>{if(!req.url().startsWith(base)&&!req.url().startsWith("blob:")&&!req.url().startsWith("data:"))issues.push("Pedido externo: "+req.url());};
    p.on("request",watch);p.on("pageerror",e=>issues.push(e.message));p.on("response",r=>{if(r.status()>=400)issues.push(r.status()+" "+r.url());});
    const suspicious="?test=1&save-test=1&abyss=13&tower=18&boss=1&ending=1&lagoon=17&watch=1&hitboxes=1&crabDebug=1&classic=1";
    await p.goto(base+suspicious);await p.locator("#play:enabled").waitFor({timeout:90000});
    assert.equal(await p.locator("#play-label").textContent(),"Novo jogo");
    const initial=await p.evaluate(()=>performance.getEntriesByType("resource").filter(r=>r.name.includes("/nox-the-hollow-garden/")).reduce((sum,r)=>sum+r.encodedBodySize,0));console.log("Bytes carregados até o menu, em navegador novo: "+initial);
    assert.equal(await p.evaluate(()=>window.NoxRuntime.dev),false);
    assert.equal(await p.evaluate(()=>typeof window.__NOX_TEST__),"undefined");
    assert.equal(await p.locator(".watch-toolbar").count(),0);
    await p.locator("#play").click();await p.locator("#tutorial-start").click();await p.locator("#opening-skip").click();
    await p.locator("#overlay").waitFor({state:"hidden"});
    await p.waitForFunction(key=>{const s=JSON.parse(localStorage.getItem(key)||"null");return s?.chapter===1&&s.room===0;},KEY);
    const first=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
    await p.keyboard.down("ArrowRight");await p.waitForTimeout(700);await p.keyboard.up("ArrowRight");
    await p.keyboard.down("ArrowLeft");await p.waitForTimeout(700);await p.keyboard.up("ArrowLeft");await p.keyboard.type("2702");
    assert.equal(await p.locator("#travel").evaluate(el=>el.open),false);
    await p.keyboard.press("Escape");await p.locator("#pause-options").waitFor();
    await p.locator("#pause-options").click();await p.locator("#options-dialog").waitFor();
    assert.equal(await p.locator("#options-revisit").isVisible(),false);
    await p.locator("#music-volume").fill("25");await p.locator("#options-close").click();
    await p.reload();await p.locator("#play:enabled").waitFor({timeout:90000});
    assert.equal(await p.locator("#play-label").textContent(),"Continuar");
    const next=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);assert.equal(next.id,first.id);
    await p.locator("#play").click();await p.locator("#overlay").waitFor({state:"hidden"});
    assert.equal(await p.locator("#opening").isVisible(),false);
    assert.equal(await p.locator("#nox-portrait-img").getAttribute("data-stage"),"original");
    fs.mkdirSync("artifacts",{recursive:true});await p.screenshot({path:"artifacts/beta-pages-desktop.png"});
    await context.close();
    const mobile=await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
    const m=await mobile.newPage();m.on("pageerror",e=>issues.push(e.message));m.on("request",watch);m.on("response",r=>{if(r.status()>=400)issues.push(r.status()+" "+r.url());});
    const mobileAssets=new Set();m.on("request",req=>{const url=new URL(req.url());if(url.pathname.endsWith(".png")&&url.pathname.startsWith(prefix))mobileAssets.add(decodeURIComponent(url.pathname.slice(prefix.length)));});
    await m.goto(base+"?mobile=1");await m.locator("#play:enabled").waitFor({timeout:90000});
    assert.equal(await m.evaluate(()=>NoxMobileArt.compact),true);
    const estimate=[...mobileAssets].reduce((sum,rel)=>{const data=fs.readFileSync(path.join(root,rel));return sum+data.readUInt32BE(16)*data.readUInt32BE(20)*4;},0)/1048576;
    console.log("Arte RGBA solicitada em mobile: "+estimate.toFixed(1)+" MiB; "+[...mobileAssets].filter(rel=>rel.startsWith("mobile-art/")).length+" imagens compactas.");
    assert.ok(estimate<220,"Orçamento RGBA mobile excedido");
    assert.equal(await m.locator("#play-label").textContent(),"Novo jogo");
    await m.locator("#play").tap();await m.locator("#tutorial-start").tap();await m.locator("#opening-skip").tap();
    await m.locator("#touch-controls").waitFor();await m.locator("#pause").tap();await m.locator("#pause-options").waitFor();
    await m.locator("#play").tap();await m.locator("#touch-controls").waitFor();
    const mobileSave=await m.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);assert.notEqual(mobileSave.id,first.id);
    await m.screenshot({path:"artifacts/beta-pages-mobile.png"});
    await mobile.close();
    const finished=await browser.newContext({viewport:{width:1280,height:800}});
    const q=await finished.newPage();q.on("pageerror",e=>issues.push(e.message));q.on("request",watch);q.on("response",r=>{if(r.status()>=400)issues.push(r.status()+" "+r.url());});
    const record=Save.make(M,4,11,2000,"beta-finished",true);
    await q.addInitScript(({key,record})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(record));},{key:KEY,record});
    await q.goto(base);await q.locator("#play:enabled").waitFor({timeout:90000});await q.locator("#menu-options").click();await q.locator("#options-revisit").click();await q.locator("#travel-chapter").selectOption("4");assert.equal(await q.locator("#travel-room option").count(),13);
    await q.locator("#travel-room").selectOption("12");await q.locator("#travel-form button[type=submit]").click();await q.locator("#overlay").waitFor({state:"hidden"});assert.equal(await q.locator("#nox-portrait-img").getAttribute("data-stage"),"stage3");assert.deepEqual(await q.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),record);
    await finished.close();
    if(process.env.NOX_WEBKIT==="1"){
      const safari=await webkit.launch({headless:true});
      try{
        const ctx=await safari.newContext({...devices["iPhone 13"],viewport:{width:390,height:844}});
        const apple=await ctx.newPage();
        apple.on("pageerror",e=>issues.push("WebKit: "+e.message));apple.on("request",watch);
        apple.on("response",r=>{if(r.status()>=400)issues.push("WebKit: "+r.status()+" "+r.url());});
        const art=new Set();apple.on("request",req=>{if(req.url().includes("/mobile-art/"))art.add(req.url());});
        // Start from the actual public URL without a mobile query. Rotate after load.
        await apple.goto(base);await apple.locator("#play:enabled").waitFor({timeout:120000});
        assert.equal(await apple.evaluate(()=>NoxMobileArt.compact),true);
        assert.equal(await apple.locator("#mode-mobile").getAttribute("aria-pressed"),"true");
        assert.ok(art.size>400,"WebKit não selecionou as imagens compactas");
        await apple.setViewportSize({width:844,height:390});
        // iPhone Safari often lacks element fullscreen. Exercise that exact fallback
        // independently of the engine's synthetic desktop capability.
        await apple.evaluate(()=>Object.defineProperty(document,"fullscreenEnabled",{configurable:true,value:false}));
        await apple.locator("#menu-fullscreen").tap();
        await apple.locator("#install-dialog").waitFor();
        assert.match(await apple.locator("#install-copy").textContent(),/Adicionar à Tela de Início/);
        await apple.locator("#install-close").tap();
        await apple.evaluate(()=>{
          Object.defineProperty(navigator,"standalone",{configurable:true,value:true});
          document.dispatchEvent(new Event("fullscreenchange"));
        });
        assert.equal(await apple.locator("#menu-fullscreen").getAttribute("aria-pressed"),"true");
        assert.match(await apple.locator("#menu-fullscreen").textContent(),/Modo aplicativo ativo/);
        await apple.evaluate(()=>{
          Object.defineProperty(navigator,"standalone",{configurable:true,value:false});
          document.dispatchEvent(new Event("fullscreenchange"));
        });
        await apple.locator("#play").tap();await apple.locator("#tutorial-start").tap();await apple.locator("#opening-skip").tap();
        await apple.locator("#touch-controls").waitFor({timeout:30000});
        for(const [width,height] of [[844,390],[844,320],[390,844],[844,390]]){
          await apple.setViewportSize({width,height});
          await apple.waitForTimeout(200);
          const geometry=await apple.evaluate(()=>{
            const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
            return {view:{w:innerWidth,h:innerHeight},frame:rect(document.querySelector(".game-frame")),
              canvas:rect(document.querySelector("#game canvas")),
              buttons:[...document.querySelectorAll("#touch-controls button:not([hidden])")].map(e=>({...rect(e),action:getComputedStyle(e).touchAction,bg:getComputedStyle(e).backgroundColor,ringInset:getComputedStyle(e,"::before").left.endsWith("%")?e.getBoundingClientRect().width*parseFloat(getComputedStyle(e,"::before").left)/100:parseFloat(getComputedStyle(e,"::before").left),ringOpacity:Number(getComputedStyle(e,"::before").opacity)})),
              fit:getComputedStyle(document.querySelector("#game canvas")).objectFit};
          });
          assert.ok(Math.abs(geometry.frame.w-width)<2&&Math.abs(geometry.frame.h-height)<2,"Mobile frame does not fill viewport");
          assert.equal(geometry.fit,"contain");
          assert.ok(geometry.canvas.x>=-1&&geometry.canvas.y>=-1&&geometry.canvas.x+geometry.canvas.w<=width+1&&geometry.canvas.y+geometry.canvas.h<=height+1,"Canvas clipped");
          for(const b of geometry.buttons){
            assert.ok(b.w>=59&&b.h>=59&&b.x>=0&&b.y>=0&&b.x+b.w<=width+1&&b.y+b.h<=height+1,"Touch button outside safe viewport or too small");
            assert.equal(b.action,"none");
            assert.ok(b.bg==="transparent"||b.bg==="rgba(0, 0, 0, 0)","Opaque mobile button");
            assert.ok(Math.abs(b.ringInset/b.w-.15)<.03&&Math.abs(b.ringOpacity-.35)<.02,"Mobile art must be smaller and translucent");
          }
        }
        const jump=apple.locator(".touch-jump");
        await jump.tap();await jump.tap();await jump.tap();
        assert.ok(await apple.evaluate(()=>Math.abs(visualViewport.scale-1)<.01),"Rapid touch changed viewport zoom");
        await apple.screenshot({path:"artifacts/beta-pages-webkit-gameplay.png"});
        await apple.locator("#pause").tap();await apple.locator("#pause-options").waitFor();
        await apple.screenshot({path:"artifacts/beta-pages-webkit.png"});
        await apple.locator("#pause-options").tap();await apple.locator("#touch-size").fill("85");await apple.locator("#touch-opacity").fill("55");
        assert.equal(await apple.locator("#touch-size-label").textContent(),"85%");
        assert.equal(await apple.locator("#touch-opacity-label").textContent(),"55%");
        await apple.locator("#options-close").tap();await apple.locator("#play").tap();await apple.locator("#touch-controls").waitFor();
        assert.equal(await apple.locator("#touch-controls").evaluate(e=>e.style.getPropertyValue("--touch-art-size")),"0.85");
        assert.equal(await apple.locator("#touch-controls").evaluate(e=>e.style.getPropertyValue("--touch-art-opacity")),"0.55");
        console.log("WebKit iPhone 13: URL padrão, menu, rotação, área útil, botões grandes, toques rápidos, ajuda de instalação, abertura e pausa OK.");
        await ctx.close();
      }finally{await safari.close();}
    }
    assert.deepEqual(issues,[]);console.log("Beta estática em subpasta: desktop, áudio/ajustes, mobile, save independente, continue, links e bloqueio de atalhos de desenvolvimento: OK.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.closeAllConnections();server.close();});
