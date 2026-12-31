const {test,expect}=require("@playwright/test");
test.setTimeout(120000);
const driver=require("../helpers/abyss-driver.cjs");
const {start}=require("../helpers/browser.cjs");
const open=async(page,n)=>{
 await page.goto("/?abyss="+n+"&test=1");
 await expect(page.locator("#play")).toBeEnabled({timeout:40000});await page.locator("#play").click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].abyssArt.key),{timeout:30000}).toBe(n-1);
};
test("Abismo: eight large rooms via ordinary keyboard input, combat, four refuges, and reaching the real final duel",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().includes("abismo-carmesim"))errors.push(r.url());});
 await open(page,1);
 expect(await page.evaluate(()=>{const t=window.__NOX_TEST__,scene=t.game.scene.scenes[0],a=scene.abyssArt;return {environment:scene.textures.getTextureKeys().filter(k=>k.startsWith("abyss-v1-")).length,mobFrames:scene.textures.getTextureKeys().filter(k=>k.startsWith("abyss-mob-")).length,aligned:a.platforms.every((p,i)=>Math.abs(p.im.displayWidth-t.state.abyss.floors[i].width)<.1),gate:a.gate.texture.key};})).toEqual({environment:49,mobFrames:112,aligned:true,gate:"abyss-v1-door-closed"});
 await page.screenshot({path:"artifacts/abyss-complete-entrance.png"});
 const result=await page.evaluate(src=>{
   const t=window.__NOX_TEST__,M=window.NoxModel,s=t.state;let held=new Set();const visited=[];
   const ctl=i=>{const next=new Set();if(i.axis)next.add(i.axis>0?"ArrowRight":"ArrowLeft");if(i.jump)next.add("Space");if(i.shoot)next.add("KeyX");if(i.parry)next.add("KeyC");if(i.dash)next.add("ShiftLeft");
     for(const code of held)if(!next.has(code))window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));
     for(const code of next)if(!held.has(code))window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true}));
     held=next;t.advanceKeyboard(1);
   };
   t.game.loop.sleep();
   try{
     const d=eval("("+src+")")(s,M,ctl);
     for(let i=0;i<M.ABYSS.ROOMS.length;i++){if(s.abyss.room!==i)throw Error("route did not reach room "+i);visited.push(M.ABYSS.ROOMS[i].name);d.room(i);}
     ctl({});return {...d.result(),visited,checkpoint:s.abyssCheckpoint,bossHP:s.boss.hp};
   }finally{t.game.loop.wake();}
 },driver.toString());
 expect(result).toMatchObject({room:12,mode:"playing",complete:true,defeated:29,guardBreaks:4,airKills:2,jetVaults:2,checkpoint:11,hp:5,bossHP:0});
 expect(result.visited.length).toBe(13);expect(result.dashes).toBeGreaterThan(3);expect(result.shots).toBeGreaterThan(2);
 await expect(page.locator("#chapter-label")).toContainText("CATEDRAL");
 await expect(page.locator("#boss-hud")).toBeHidden();
 await expect(page.locator("#overlay")).toBeHidden();
 await page.waitForTimeout(350);
 await page.screenshot({path:"artifacts/abyss-complete-threshold.png"});
 expect(errors).toEqual([]);console.log("Abyss keyboard-only result:",JSON.stringify(result));
});
test("Local diagnostics include all rooms and dedicated checkpoints; lava consumes shield and retry works",async({page})=>{
 await start(page);
 await page.keyboard.down("ArrowRight");await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(85));await page.keyboard.up("ArrowRight");
 await page.keyboard.down("ArrowLeft");await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(100));await page.keyboard.up("ArrowLeft");
 await page.evaluate(()=>window.__NOX_TEST__.diagnosticTravel());await expect(page.locator("#travel")).toBeVisible();
 await page.locator("#travel-chapter").selectOption("4");await expect(page.locator("#travel-room option")).toHaveCount(13);
 await expect(page.locator("#travel-room option").nth(2)).toContainText("checkpoint");
 await page.locator("#travel-room").selectOption("0");await page.locator("#travel-form button[type=submit]").click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].abyssArt.key),{timeout:30000}).toBe(0);
 await page.keyboard.down("ArrowRight");await page.keyboard.press("ShiftLeft");await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(260));await page.keyboard.up("ArrowRight");
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.hits)).toBeGreaterThan(0);
 const d=await page.evaluate(()=>({hp:window.__NOX_TEST__.state.player.hp,x:window.__NOX_TEST__.state.player.x,serial:window.__NOX_TEST__.state.player.dashSerial}));
 expect(d.serial).toBeGreaterThan(0);expect(d.hp).toBeGreaterThan(0);
 await open(page,9);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.abyssCheckpoint)).toBe(8);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].abyssArt.objective.text)).toContain("REFÚGIO");
 await page.screenshot({path:"artifacts/abyss-complete-bonfire.png"});
 await page.keyboard.press("KeyR");await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.abyss.room)).toBe(8);
});
test("scroll reveals the next portion and all rendered enemy varieties have original frames, HUD and aligned platforms",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await open(page,1);
 await page.evaluate(src=>{const t=window.__NOX_TEST__,s=t.state,M=window.NoxModel;let held=new Set();const ctl=i=>{let next=new Set();if(i.axis)next.add(i.axis>0?"ArrowRight":"ArrowLeft");if(i.jump)next.add("Space");if(i.dash)next.add("ShiftLeft");if(i.parry)next.add("KeyC");if(i.shoot)next.add("KeyX");for(const code of held)if(!next.has(code))window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));for(const code of next)if(!held.has(code))window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true}));held=next;t.advanceKeyboard(1);};const d=eval("("+src+")")(s,M,ctl);t.game.loop.sleep();try{d.combat(s.abyss.mobs[0],s.abyss.floors[0]);d.jump(s.abyss.floors[0],s.abyss.floors[1]);d.jump(s.abyss.floors[1],s.abyss.floors[2]);d.jump(s.abyss.floors[2],s.abyss.floors[3]);d.walk(1350);ctl({});}finally{t.game.loop.wake();}},driver.toString());
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].abyssArt.cam)).toBeGreaterThan(600);
 await page.screenshot({path:"artifacts/abyss-complete-scroll.png"});
 const seen=new Set();
 // Controlled render diagnostics only; the full-route test above uses no state edits.
 const types=await page.evaluate(()=>Object.keys(window.NoxModel.ABYSS.E));
 for(const kind of types){
   const info=await page.evaluate(kind=>{
     const t=window.__NOX_TEST__,s=t.state,M=window.NoxModel,A=M.ABYSS,idx=A.ROOMS.findIndex(r=>r.mobs.some(e=>e.kind===kind)),n=M.teleport(4,idx);M.start(n);
     Object.assign(s,n,{tower:null,lagoon:null});const e=s.abyss.mobs.find(e=>e.kind===kind);
     e.action="recover";e.timer=6;e.hurt=0;e.shielded=false;e.y=e.homeY;e.awake=true;
     Object.assign(s.player,{x:Math.max(e.floorMin+45,e.x-180),y:e.homeY,grounded:true,invulnerable:50});t.game.scene.scenes[0].lastWorldMode=null;t.advance({},2);
     return {idx,index:e.id,miniboss:e.miniboss};
   },kind);
   await expect.poll(()=>page.evaluate(({idx,index,kind})=>{
     const scene=window.__NOX_TEST__.game.scene.scenes[0],a=scene.abyssArt,im=a.mobImages?.[index];
     return a.key===idx&&im?.visible&&im.texture.key.startsWith("abyss-mob-"+kind+"-recover");
   },{...info,kind}),{timeout:20000}).toBe(true);
   if(info.miniboss)await expect(page.locator("#boss-hud")).toBeVisible();
   const aligned=await page.evaluate(()=>{const t=window.__NOX_TEST__,a=t.game.scene.scenes[0].abyssArt;return a.platforms.every((p,i)=>Math.abs(p.im.displayWidth-t.state.abyss.floors[i].width)<.1);});
   expect(aligned).toBe(true);seen.add(kind);await page.screenshot({path:"artifacts/abyss-complete-"+kind+".png"});
 }
 expect(seen.size).toBe(7);expect(errors).toEqual([]);
});

test("Vesper: cathedral duel with keyboard only, readable boss HUD and real victory",async({page})=>{
  const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().includes("sequestrador"))errors.push(r.url());});
  await open(page,13);
  const result=await page.evaluate(src=>{
    const t=window.__NOX_TEST__,s=t.state,M=window.NoxModel;let held=new Set(),samples={};
    const ctl=i=>{const next=new Set();if(i.axis)next.add(i.axis>0?"ArrowRight":"ArrowLeft");if(i.jump)next.add("Space");if(i.shoot)next.add("KeyX");if(i.parry)next.add("KeyC");if(i.dash)next.add("ShiftLeft");
      for(const code of held)if(!next.has(code))window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));
      for(const code of next)if(!held.has(code))window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true}));
      held=next;t.advanceKeyboard(1);
      const b=s.abyss.final,sc=t.game.scene.scenes[0];if(b.awake&&b.action==="recover"&&!samples.recover){samples.recover=true;sc.update(0,16);}
    };
    t.game.loop.sleep();try{return eval("("+src+")")(s,M,ctl,36000,true);}finally{for(const code of held)window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));}
  },require("../helpers/final-duel-driver.cjs").toString());
  expect(result).toMatchObject({mode:"playing",bossHP:0,defeated:true,phase2:true,phase3:true});expect(result.wallDashes).toBeGreaterThan(0);expect(result.shieldBreaks).toBeGreaterThan(0);expect(result.hp).toBeGreaterThan(0);expect(new Set(result.patterns)).toEqual(new Set(["dash","dive","fan","feint","wave","combo","wall","cross","bones","rush","barrage","pounce"]));expect(new Set(result.methods)).toEqual(new Set(["dash","blood","stomp"]));
  // Continue the actual post-defeat simulation; no teleport or forced stage.
  for(const [stage,minTime] of [["door",.65],["meet",.35],["hug",.2]]){
    const check=await page.evaluate(({stage,minTime})=>{
      const t=window.__NOX_TEST__,s=t.state;t.game.loop.sleep();
      for(let i=0;i<2200&&s.mode==="playing"&&!(s.abyss.ending.stage===stage&&s.abyss.ending.time>=minTime);i++)t.advanceKeyboard(1);
      const sc=t.game.scene.scenes[0];sc.update(0,0);const r=t.game.renderer;r.preRender();t.game.scene.render(r);r.postRender();
      return {stage:s.abyss.ending.stage,door:s.abyss.ending.doorOpen,companion:s.abyss.ending.companionVisible,hug:sc.abyssArt.endingHug?.visible&&sc.abyssArt.endingHug.texture.key==="ending-hug-stage3",nox:sc.nox.visible,scale:sc.worldLayer.scaleX,left:-sc.worldLayer.x/sc.worldLayer.scaleX,right:(1440-sc.worldLayer.x)/sc.worldLayer.scaleX};
    },{stage,minTime});
    expect(check).toMatchObject({stage,door:true,companion:true});if(stage==="hug")expect(check).toMatchObject({hug:true,nox:false});
    expect(check.scale).toBeGreaterThan(1.3);if(stage!=="door")expect(check.scale).toBeCloseTo(1.76,2);expect(check.left).toBeGreaterThanOrEqual(0);expect(check.right).toBeLessThanOrEqual(2440.01);
    await page.waitForTimeout(130);await page.locator(".game-frame").screenshot({path:"artifacts/corvos-reunion-"+stage+".png"});
  }
  // At each settled hug state the palette/pose actually advances in reverse.
  for(const [age,texture] of [[1.72,"ending-hug"],[3.02,"ending-hug-stage2"],[4.42,"ending-hug-restored"]]){
    const key=await page.evaluate(({age})=>{const t=window.__NOX_TEST__,e=t.state.abyss.ending;t.game.loop.sleep();while(e.stage==="hug"&&e.time<age)t.advanceKeyboard(1);const sc=t.game.scene.scenes[0];sc.update(0,0);const r=t.game.renderer;r.preRender();t.game.scene.render(r);r.postRender();return sc.abyssArt.endingHug.texture.key;},{age});expect(key).toBe(texture);
    await page.locator(".game-frame").screenshot({path:"artifacts/progression-"+texture+".png"});
  }
  await page.keyboard.press("Escape");await expect(page.locator("#overlay")).toBeVisible();await page.evaluate(()=>window.__NOX_TEST__.game.loop.wake());
  const paused=await page.evaluate(()=>({mode:window.__NOX_TEST__.state.mode,time:window.__NOX_TEST__.state.abyss.ending.total,zoom:window.__NOX_TEST__.game.scene.scenes[0].worldLayer.scaleX}));
  expect(paused.mode).toBe("paused");expect(paused.zoom).toBeCloseTo(1.76,2);await page.waitForTimeout(150);expect(await page.evaluate(()=>window.__NOX_TEST__.state.abyss.ending.total)).toBe(paused.time);await page.evaluate(()=>window.__NOX_TEST__.game.loop.sleep());await page.keyboard.press("Escape");
  await page.evaluate(()=>{const t=window.__NOX_TEST__;t.game.loop.sleep();for(let i=0;i<900&&t.state.mode==="playing";i++)t.advanceKeyboard(1);t.game.scene.scenes[0].update(0,16);t.game.loop.wake();});
  await expect(page.locator("#overlay")).toBeVisible();
  await expect(page.locator("#overlay-title")).toContainText("Uma pequena luz");
  await page.screenshot({path:"artifacts/corvos-victory.png"});expect(errors).toEqual([]);
  await page.locator("#play").click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].worldLayer.scaleX)).toBe(1);
});
test("Vesper: entrance and aim render a peer-sized boss with correct immutable geometry",async({page})=>{
  await open(page,13);
  await page.keyboard.down("ArrowRight");try{await expect(page.locator("#encounter.final-dialogue")).toBeVisible({timeout:20000});}finally{await page.keyboard.up("ArrowRight");}
  await expect(page.locator("#encounter strong")).toHaveText("Você veio longe demais.");
  const first=await page.evaluate(()=>{const t=window.__NOX_TEST__,b=t.state.abyss.final;return {duration:b.duration,action:b.action,hits:t.state.hits,mood:t.sound._moodTrack,noxFacing:t.state.player.facing,bossFacing:b.facing,noxFlip:t.game.scene.scenes[0].nox.flipX};});
  expect(first).toMatchObject({duration:5.2,action:"intro",hits:0,noxFacing:-1,bossFacing:1,noxFlip:true});
  await page.locator(".game-frame").screenshot({path:"artifacts/vesper-dialogue.png"});
  await expect(page.locator("#encounter strong")).toHaveText("Vesper",{timeout:10000});
  await expect(page.locator("#encounter.final-reveal")).toBeVisible();
  await page.locator(".game-frame").screenshot({path:"artifacts/vesper-reveal.png"});
  await expect(page.locator("#boss-hud")).toBeVisible();
  const info=await page.evaluate(()=>{const t=window.__NOX_TEST__,sc=t.game.scene.scenes[0],b=t.state.abyss.final,im=sc.abyssArt.finalImage;return {action:b.action,age:b.age,timer:b.timer,cls:document.getElementById("encounter").className,hidden:document.getElementById("encounter").hidden,awake:b.awake,hp:b.hp,visible:im.visible,texture:im.texture.key,w:im.displayWidth,h:im.displayHeight,cam:sc.abyssArt.cam,origin:im.originY};});
  expect(info).toMatchObject({awake:true,hp:21,visible:true,w:126,h:126,origin:.90625});expect(info.texture).toMatch(/^final-corvos-/);expect(info.cam).toBeGreaterThan(900);

  await expect(page.locator("#encounter")).toBeHidden({timeout:6000});
  await expect(page.locator("#boss-hud strong")).toHaveText("Vesper");
  await page.locator(".game-frame").screenshot({path:"artifacts/corvos-duel.png"});
});

test("Vesper: normal gold openings and ordinary violet shield render without instructions",async({page})=>{
  await open(page,13);
  await page.evaluate(()=>{const t=window.__NOX_TEST__;t.game.loop.sleep();window.dispatchEvent(new KeyboardEvent("keydown",{code:"ArrowRight",bubbles:true}));for(let i=0;i<1100&&!t.state.abyss.final.awake;i++)t.advanceKeyboard(1);window.dispatchEvent(new KeyboardEvent("keyup",{code:"ArrowRight",bubbles:true}));t.advanceKeyboard(640);t.game.loop.wake();});
  await expect(page.locator("#boss-hud")).toBeVisible();
  await expect(page.locator("#encounter")).toBeHidden({timeout:8000});
  for(const [type,pattern,action,shielded] of [["opening","dash","recover",false],["shield","fan","recover",true],["fan","fan","windup",false],["wave","wave","windup",false],["feint","feint","windup",false]]){
    const info=await page.evaluate(({pattern,action,shielded})=>{
      const t=window.__NOX_TEST__,s=t.state,b=s.abyss.final,sc=t.game.scene.scenes[0];
      // Isolated render sample; the independent keyboard test proves combat.
      Object.assign(b,{awake:true,hp:21,action,timer:5,duration:5,age:1,x:1580,y:660,pattern,opening:action==="recover"?"any":"none",shielded,targetX:1840,targetY:660,aim:.05,hurt:0,facing:1});
      const fx=window.NoxCombatFX,arena=window.NoxArena,originalAura=fx.aura,originalRing=arena.openingRing;let aura=0,ring=0;
      fx.aura=(...args)=>{aura++;return originalAura(...args);};arena.openingRing=(...args)=>{ring++;return originalRing(...args);};
      try{sc.update(0,16);}finally{fx.aura=originalAura;arena.openingRing=originalRing;}
      return {aura,ring,visible:!!sc.abyssArt.finalLabel?.visible,text:sc.abyssArt.finalLabel?.text||""};
    },{pattern,action,shielded});
    expect(info.visible).toBe(false);
    expect(info.aura).toBe(shielded?1:0);
    expect(info.ring).toBe(action==="recover"&&!shielded?1:0);
    await page.waitForTimeout(180);await page.locator(".game-frame").screenshot({path:type==="shield"?"artifacts/vesper-shield.png":"artifacts/vesper-natural-"+type+".png"});
  }
});

test("Vesper reunion: reduced-motion uses a fixed closer shot and restart resets the camera",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await open(page,13);
 await page.evaluate(src=>{
   const t=window.__NOX_TEST__,s=t.state,M=window.NoxModel;let held=new Set();
   const ctl=i=>{const next=new Set();if(i.axis)next.add(i.axis>0?"ArrowRight":"ArrowLeft");if(i.jump)next.add("Space");if(i.shoot)next.add("KeyX");if(i.parry)next.add("KeyC");if(i.dash)next.add("ShiftLeft");
     for(const code of held)if(!next.has(code))window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));
     for(const code of next)if(!held.has(code))window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true}));
     held=next;t.advanceKeyboard(1);};
   t.game.loop.sleep();try{eval("("+src+")")(s,M,ctl,36000,true);
     for(let i=0;i<2200&&s.abyss.ending.stage!=="door";i++)t.advanceKeyboard(1);
     t.game.scene.scenes[0].update(0,16);
   }finally{for(const code of held)window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));t.game.loop.wake();}
 },require("../helpers/final-duel-driver.cjs").toString());
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].worldLayer.scaleX)).toBeCloseTo(1.76,2);
 const staticShot=await page.evaluate(()=>{const w=window.__NOX_TEST__.game.scene.scenes[0].worldLayer;return [w.x,w.y,w.scaleX];});
 await page.waitForTimeout(180);
 expect(await page.evaluate(()=>{const w=window.__NOX_TEST__.game.scene.scenes[0].worldLayer;return [w.x,w.y,w.scaleX];})).toEqual(staticShot);
 await page.keyboard.press("r");await expect.poll(()=>page.evaluate(()=>{const t=window.__NOX_TEST__,w=t.game.scene.scenes[0].worldLayer;return [t.state.abyss.room,w.scaleX,w.y];})).toEqual([11,1,0]);
});

test("Vesper: real play reaches the wall, skeletal transformation and falling bones with visible warnings",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().includes("sequestrador"))errors.push(r.url());});
 await open(page,13);
 const source=require("../helpers/final-duel-driver.cjs").toString();
 const result=await page.evaluate(src=>{
   const t=window.__NOX_TEST__,s=t.state,M=window.NoxModel;let held=new Set();const shots={},samples={};
   const ctl=i=>{const next=new Set();if(i.axis)next.add(i.axis>0?"ArrowRight":"ArrowLeft");if(i.jump)next.add("Space");if(i.shoot)next.add("KeyX");if(i.parry)next.add("KeyC");if(i.dash)next.add("ShiftLeft");
     for(const code of held)if(!next.has(code))window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));
     for(const code of next)if(!held.has(code))window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true}));
     held=next;t.advanceKeyboard(1);};
   const capture=(name,b)=>{
      const sc=t.game.scene.scenes[0];sc.update(0,0);
      samples[name]={phase:b.phase,pattern:b.pattern,action:b.action,opening:b.opening,texture:sc.abyssArt.finalImage.texture.key,label:sc.abyssArt.finalLabel?.text||"",labelVisible:!!sc.abyssArt.finalLabel?.visible,shots:s.abyss.shots.filter(z=>z.owner==="final").map(z=>z.kind),columns:b.boneXs.length,mode:s.mode};
      const renderer=t.game.renderer;renderer.preRender();t.game.scene.render(renderer);renderer.postRender();
      shots[name]=t.game.canvas.toDataURL("image/png");
   };
   const sample=()=>{const b=s.abyss.final;
     if(!samples.wall&&b.pattern==="wall"&&b.action==="windup"&&b.age>.14)capture("wall",b);
     if(!samples.active&&b.pattern==="wall"&&b.action==="attack"&&s.abyss.shots.some(z=>z.kind==="wall"&&z.age>.18))capture("active",b);
     if(!samples.phase&&b.phase===3&&b.action==="phase"&&b.age>.25)capture("phase",b);
     if(!samples.warning&&b.pattern==="bones"&&b.action==="windup"&&b.age>.18)capture("warning",b);
     if(!samples.rain&&b.pattern==="bones"&&b.action==="attack"&&s.abyss.shots.some(z=>z.kind==="bone"&&z.y>180&&z.y<420))capture("rain",b);
     return Object.keys(samples).length===5;
   };
   t.game.loop.sleep();try{const run=eval("("+src+")")(s,M,ctl,50000,true,sample);return {samples,shots,run};}
   finally{for(const code of held)window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));}
 },source);
 const {wall,active,phase,warning,rain}=result.samples;
 expect(wall).toMatchObject({pattern:"wall",action:"windup",opening:"none",labelVisible:false,mode:"playing"});
 expect(active).toMatchObject({pattern:"wall",action:"attack",opening:"none",labelVisible:false});expect(active.shots).toContain("wall");
 expect(phase).toMatchObject({phase:3,action:"phase",label:"A CARNE CEDE",labelVisible:true});expect(phase.texture).toMatch(/^final-vesper-bone-/);
 expect(warning).toMatchObject({phase:3,pattern:"bones",action:"windup",labelVisible:false});expect(warning.columns).toBeGreaterThanOrEqual(3);
 expect(rain).toMatchObject({phase:3,pattern:"bones",action:"attack",opening:"none"});expect(rain.texture).toMatch(/^final-vesper-bone-/);expect(rain.shots.filter(z=>z==="bone").length).toBeGreaterThanOrEqual(3);
 const fs=require("node:fs");for(const [key,file] of Object.entries({wall:"wall-warning",active:"wall",phase:"phase3",warning:"bone-warning",rain:"bone-rain"})){fs.writeFileSync("artifacts/vesper-"+file+".png",Buffer.from(result.shots[key].split(",")[1],"base64"));}
 expect(errors).toEqual([]);
});
