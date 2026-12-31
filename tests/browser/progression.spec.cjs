const {test,expect}=require("@playwright/test");
test.setTimeout(120000);
const go=async(page,path)=>{await page.goto(path);await expect(page.locator("#play")).toBeEnabled({timeout:40000});await page.locator("#play").click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("playing");};
test("Contra-Maré: C reflects a real hostile projectile and grants blood after the Axolote",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await go(page,"/?tower=2&test=1");
 await expect(page.locator("#parry-status")).toBeVisible();await expect(page.locator("#double-jump-status")).toBeHidden();
 const outcome=await page.evaluate(()=>{
   const t=window.__NOX_TEST__,s=t.state,p=s.player; t.game.loop.sleep();
   // A controlled hostile shard uses the real keyboard input and normal update path.
   p.blood=50;const before=s.hits;
   s.tower.shots.push({kind:"shard",x:p.x+41,y:p.y-41,vx:-480,vy:0,life:1,age:0});
   window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyC",bubbles:true}));
   t.advanceKeyboard(1);window.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyC",bubbles:true}));
   const active=p.parryTime>0||p.parryPoseTime>0;t.advanceKeyboard(9);
   const reflected=s.tower.shots.find(z=>z.reflected);
   t.game.scene.scenes[0].update(0,16);
   return {active,reflected:!!reflected,vx:reflected?.vx,blood:p.blood,hits:s.hits-before,texture:t.game.scene.scenes[0].nox.texture.key};
 });
 expect(outcome).toMatchObject({active:true,reflected:true,vx:480,blood:65,hits:0});expect(outcome.texture).toContain("nox-stage2-");
 await page.locator(".game-frame").screenshot({path:"artifacts/progression-parry.png"});await page.evaluate(()=>window.__NOX_TEST__.game.loop.wake());
 expect(errors).toEqual([]);
});
test("Salto do Sino: second keyboard jump reaches the new high shelf and never adds a third jump",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await go(page,"/?abyss=1&test=1");
 await expect(page.locator("#parry-status")).toBeVisible();await expect(page.locator("#double-jump-status")).toBeVisible();
 const result=await page.evaluate(()=>{
   const t=window.__NOX_TEST__,s=t.state,p=s.player; t.game.loop.sleep();
   const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{code,bubbles:true}));
   const bonus=s.abyss.floors.find(f=>f.optional);
   key("ArrowRight",true);for(let i=0;i<300&&p.x<bonus.x+bonus.width/2-8;i++)t.advanceKeyboard(1);key("ArrowRight",false);t.advanceKeyboard(15);const startX=p.x,startY=p.y;
   key("Space",true);t.advanceKeyboard(44);key("Space",false);t.advanceKeyboard(1);
   const first=p.y;key("Space",true);t.advanceKeyboard(1);
   const second=p.airJumpUsed,vy=p.vy; t.game.scene.scenes[0].update(0,16);
   const bell=t.game.scene.scenes[0].progressionArt.bell.visible;
   // Releasing and pressing again while airborne cannot generate another jump.
   t.advanceKeyboard(25);key("Space",false);t.advanceKeyboard(1);key("Space",true);t.advanceKeyboard(1);key("Space",false);
   const thirdBlocked=p.vy>vy,peakY=p.y;t.advanceKeyboard(90);const landed=p.grounded&&Math.abs(p.y-bonus.y)<1;
   t.game.scene.scenes[0].update(0,16);
   return {startX,startY,first,peakY,x:p.x,y:p.y,hits:s.hits,second,thirdBlocked,bell,landed,reset:!p.airJumpUsed,texture:t.game.scene.scenes[0].nox.texture.key,platforms:t.game.scene.scenes[0].abyssArt.platforms.length,floors:s.abyss.floors.length};
 });
 console.log(JSON.stringify(result));expect(result).toMatchObject({second:true,thirdBlocked:true,bell:true,landed:true,reset:true});expect(result.texture).toContain("nox-stage3-");expect(result.platforms).toBe(result.floors);
 await page.locator(".game-frame").screenshot({path:"artifacts/progression-high-shelf.png"});await page.evaluate(()=>window.__NOX_TEST__.game.loop.wake());
 expect(errors).toEqual([]);
});
test("Caranguejo: two faster telegraphed fragments are visible and the first can be reflected by C",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await go(page,"/?tower=16&test=1");
 const result=await page.evaluate(()=>{
  const t=window.__NOX_TEST__,s=t.state,b=s.tower.crab,p=s.player; t.game.loop.sleep();
  // Exercise the actual attack state machine by choosing its next random attack.
  const random=Math.random;const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{code,bubbles:true}));
  let tell=0,launched=0,speed=0,visible=false,reflected=false;
  try{
    // Allow the intro to finish without moving. Select wave from the actual rotation.
    for(let i=0;i<600&&b.attack!=="wave";i++){if(b.action==="idle"&&b.timer<=1/120){const rotation=["slam","sweep","wave","double","bells","leap"].filter(a=>a!==b.attack);Math.random=()=>(rotation.indexOf("wave")+.5)/rotation.length;}t.advanceKeyboard(1);Math.random=random;}
    tell=b.fragmentPlan?.length||0;
    for(let i=0;i<240&&!b.shots.some(z=>z.kind==="fragment");i++)t.advanceKeyboard(1);
    launched=b.shots.filter(z=>z.kind==="fragment").length;speed=Math.hypot(...((b.shots.find(z=>z.kind==="fragment")&&[b.shots.find(z=>z.kind==="fragment").vx,b.shots.find(z=>z.kind==="fragment").vy])||[0,0]));
    const sc=t.game.scene.scenes[0];sc.update(0,16);
    visible=sc.towerArt.crabArt.shots.some(im=>im.visible&&im.displayWidth===43);
    // Controlled approach test: keep the real spawned fragment and position Nox in its path.
    const z=b.shots.find(z=>z.kind==="fragment"&&!z.delay);
    if(z){Object.assign(p,{x:Math.max(75,Math.min(1365,z.x+Math.sign(z.vx)*35)),y:z.y+40,previousY:z.y+40,vy:0,grounded:false,invulnerable:0});key("KeyC",true);t.advanceKeyboard(1);key("KeyC",false);t.advanceKeyboard(12);reflected=z.reflected===true;}
    sc.update(0,16);
    return {tell,launched,speed,visible,reflected};
  }finally{Math.random=random;t.game.loop.wake();}
 });
 expect(result.tell).toBe(2);expect(result.launched).toBe(2);expect(result.speed).toBeCloseTo(630,1);expect(result.visible).toBe(true);expect(result.reflected).toBe(true);expect(errors).toEqual([]);
});
test("local ending preview plays real restoration scene then allows replay without entering combat",async({page})=>{
 await page.goto("/?ending=1&test=1");
 await expect(page.locator("#play")).toBeEnabled({timeout:40000});await expect(page.locator("#play-label")).toContainText("Assistir ao reencontro");
 await page.locator("#play").click();
 const stages=await page.evaluate(()=>{
  const t=window.__NOX_TEST__,s=t.state;const seen=new Set();t.game.loop.sleep();
  try{for(let i=0;i<1800&&s.mode==="playing";i++){t.advanceKeyboard(1);if(s.abyss.ending?.stage==="hug"){const sc=t.game.scene.scenes[0];sc.update(0,0);seen.add(sc.abyssArt.endingHug.texture.key);}}return {mode:s.mode,done:s.abyss.ending.done,textures:[...seen]};}
  finally{t.game.loop.wake();}
 });
 expect(stages).toEqual({mode:"won",done:true,textures:["ending-hug-stage3","ending-hug","ending-hug-stage2","ending-hug-restored"]});
 await page.locator("#play").click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.abyss.ending?.stage)).toBe("settle");
});
test("local Contra-Maré practice uses real projectiles, new pose animation, and reset",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await go(page,"/?parry=1&test=1");
 const result=await page.evaluate(()=>{
   const t=window.__NOX_TEST__,s=t.state,p=s.player,scene=t.game.scene.scenes[0];t.game.loop.sleep();
   const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?"keydown":"keyup",{code,bubbles:true}));
   let defended=false,frames=new Set(),water=false;
   try{
    for(let i=0;i<1500&&!defended;i++){
      const z=s.tower.shots.find(z=>!z.reflected&&z.vx<0&&z.x-p.x<90&&z.x>p.x);
      if(z&&p.parryCooldown<=0){key("KeyC",true);t.advanceKeyboard(1);key("KeyC",false);}else t.advanceKeyboard(1);
      if(p.parryPoseTime>0){scene.update(0,0);frames.add(scene.nox.texture.key+":"+scene.nox.frame.name);water||=scene.progressionArt.water.visible;}
      defended=s.tower.practice.successes>0;
    }
    for(let i=0;i<25;i++){t.advanceKeyboard(1);scene.update(0,0);if(p.parryPoseTime>0)frames.add(scene.nox.texture.key+":"+scene.nox.frame.name);}
    return {defended,frames:[...frames],water,hits:s.hits,practice:s.tower.practice.successes};
   }finally{t.game.loop.wake();}
 });
 expect(result.defended).toBe(true);expect(result.practice).toBe(1);expect(result.hits).toBe(0);expect(result.water).toBe(true);expect(result.frames.filter(f=>f.includes("nox-stage2-parry")).length).toBeGreaterThan(1);
 await page.keyboard.press("r");await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.tower.practice.successes)).toBe(0);expect(errors).toEqual([]);
});
