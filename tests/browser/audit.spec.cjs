const {test,expect} = require("@playwright/test");

test("Avisos liberam a faixa da passagem e não cobrem a vida do chefe", async ({ page }) => {
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  await page.evaluate(() => {
    const t=window.__NOX_TEST__;
    t.game.loop.sleep();
    const scene=t.game.scene.scenes[0];
    document.querySelector("#travel-chapter").value="2";
    document.querySelector("#travel-chapter").dispatchEvent(new Event("change"));
    document.querySelector("#travel-room").value="0";
    document.querySelector("#travel-form").requestSubmit();
    scene.update(0,16);
    if(!document.querySelector("#message").textContent || scene.routeLabel.visible) throw Error("Aviso sobre a passagem");
    for(let i=0;i<200;i++) scene.update(0,25);
    if(!scene.routeLabel.visible || !scene.routeLabel.text.includes("PASSAGEM")) throw Error("Passagem não reapareceu");
    const select=document.querySelector("#travel-chapter");
    select.value=1;
    select.dispatchEvent(new Event("change"));
    document.querySelector("#travel-room").value=12;
    document.querySelector("#travel-form").requestSubmit();
    t.advance({},500);
    scene.update(0,16);
  });
  await expect(page.locator("#boss-hud")).toBeVisible();
  await expect(page.locator("#message")).toBeVisible();
  for(const [width,height] of [[1366,768],[1024,768],[800,600]]) {
    await page.setViewportSize({width,height});
    const boss=await page.locator("#boss-hud").boundingBox();
    const msg=await page.locator("#message").boundingBox();
    expect(msg.y+msg.height).toBeLessThan(boss.y);
  }
});

test("Dash reutiliza o rastro e solta as imagens ao reiniciar",async({page})=>{
  await page.goto("/?tower=4&test=1");
  await page.locator("#play:enabled").click();
  const result=await page.evaluate(()=>{
    const t=window.__NOX_TEST__,scene=t.game.scene.scenes[0];
    t.game.loop.sleep();
    const trail=()=>scene.worldLayer.list.filter(i=>i.type==="Image"&&i.texture?.key.startsWith("nox-"));
    const ids=new Set();
    let peak=0;
    for(let j=0;j<16;j++){
      t.advance({dashPressed:true,axis:j%2?1:-1});
      for(let i=0;i<60;i++){
        scene.update(0,1000/60);
        const all=trail();
        for(const g of all)ids.add(g);
        peak=Math.max(peak,all.filter(im=>im.visible).length);
      }
    }
    const faded=trail().every(im=>!im.visible);
    t.restart();
    return {peak,created:ids.size,faded,remaining:trail().length};
  });
  expect(result.peak).toBeGreaterThan(1);
  expect(result.created).toBeLessThanOrEqual(9);
  expect(result.faded).toBe(true);
  expect(result.remaining).toBe(0);
});

test("Web Audio suaviza as emendas e limita o cache de músicas decodificadas",async({page})=>{
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._moodTrack)).toBe("lagoon");
  const results=await page.evaluate(async()=>{
    const sound=window.__NOX_TEST__.sound;
    const edges=[];
    for (const track of ["garden","axolote","tower","crab","chase","abyss"]){
      const buffer=await sound._buffer("music/"+track+".ogg");
      for(let i=0;i<buffer.numberOfChannels;i++){
        const data=buffer.getChannelData(i);
        edges.push(Math.abs(data[0])+Math.abs(data[data.length-1]));
      }
    }
    return {seam:Math.max(...edges),keys:[...sound._buffers.keys()].filter(k=>k.startsWith("music/")).sort()};
  });
  expect(results).toEqual({seam:0,keys:["music/abyss.ogg","music/lagoon.ogg"]});
});

test("Dash stops at a surviving mob and passes through on the killing blow",async({page})=>{
  await require("../helpers/browser.cjs").start(page);
  const result=await page.evaluate(()=>{
    const t=window.__NOX_TEST__,s=t.state,e=s.enemies[0],p=s.player;
    const scene=t.game.scene.scenes[0]; t.game.loop.sleep();
    const run=(hp)=>{
      Object.assign(e,{hp,x:780,y:660,action:"recover",timer:5,hurt:0,dashContactGrace:0});
      Object.assign(p,{x:690,y:660,grounded:true,facing:1,vx:0,vy:0,dashCooldown:0,dashTime:0,dashActive:false,invulnerable:0});
      window.dispatchEvent(new KeyboardEvent("keydown",{code:"ShiftLeft",bubbles:true}));
      let impact;
      for(let i=0;i<26;i++){
        t.advanceKeyboard(1);
        if(!impact&&e.hp<hp)impact={x:p.x,vx:p.vx,time:p.dashTime,active:p.dashActive};
      }
      window.dispatchEvent(new KeyboardEvent("keyup",{code:"ShiftLeft",bubbles:true}));
      t.advanceKeyboard(1);scene.update(0,0);
      return {impact,x:p.x,hp:e.hp};
    };
    try{return {nonfatal:run(2),fatal:run(1),hits:s.hits};}finally{t.game.loop.wake();}
  });
  expect(result.nonfatal.hp).toBe(1);
  expect(result.nonfatal.impact).toMatchObject({vx:0,time:0,active:false});
  expect(result.nonfatal.x).toBeLessThan(780);
  expect(result.fatal.hp).toBe(0);expect(result.fatal.impact.active).toBe(true);
  expect(result.fatal.impact.time).toBeGreaterThan(0);expect(result.fatal.x).toBeGreaterThan(780);
  expect(result.hits).toBe(0);
});
