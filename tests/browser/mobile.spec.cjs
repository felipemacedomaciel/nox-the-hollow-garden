const {test,expect}=require("@playwright/test");
test.setTimeout(90000);
const phone={viewport:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true};
async function touchAt(page,selector,id){const b=await page.locator(selector).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id,radiusX:5,radiusY:5};}
async function startPreview(page,url){await page.goto(url);await expect(page.locator("#play")).toBeEnabled({timeout:45000});await page.locator("#play").tap();await expect(page.locator("#touch-controls")).toBeVisible();}
async function pointers(cdp,type,points){await cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});}
test("Mobile title selection, tutorial, opening and simultaneous movement and jump",async({browser})=>{
 const context=await browser.newContext(phone);const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("/?test=1");
 await expect(page.locator("#play")).toBeEnabled({timeout:45000});await expect(page.locator("#mode-mobile")).toHaveAttribute("aria-pressed","true");await expect(page.locator("#mode-desktop")).toBeVisible();await page.screenshot({path:"artifacts/nox-mobile-menu.png"});
 await page.locator("#play").tap();await expect(page.locator(".touch-tutorial")).toBeVisible();await page.locator("#tutorial-start").tap();await expect(page.locator("#opening")).toBeVisible();await page.locator("#opening-skip").tap();await expect(page.locator("#touch-controls")).toBeVisible();
 await expect(page.locator(".touch-blood")).toBeHidden();await expect(page.locator(".touch-parry")).toBeHidden();
 const cdp=await context.newCDPSession(page);const right=await touchAt(page,".touch-right",1),jump=await touchAt(page,".touch-jump",2);const start=await page.evaluate(()=>{const t=window.__NOX_TEST__;t.game.loop.sleep();return [t.state.player.x,t.state.player.y]});
 await pointers(cdp,"touchStart",[right,jump]);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(24));const current=await page.evaluate(()=>[window.__NOX_TEST__.state.player.x,window.__NOX_TEST__.state.player.y]);expect(current[0]).toBeGreaterThan(start[0]+10);expect(current[1]).toBeLessThan(start[1]-15);
 await pointers(cdp,"touchEnd",[]);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(120));expect(await page.locator(".touch-right").evaluate(e=>e.classList.contains('held'))).toBe(false);
 const before=await page.evaluate(()=>window.__NOX_TEST__.state.player.x);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(60));expect(await page.evaluate(before=>Math.abs(window.__NOX_TEST__.state.player.x-before),before)).toBeLessThan(3);
 await page.evaluate(()=>window.__NOX_TEST__.game.loop.wake());await page.locator("#pause").tap();await expect(page.locator("#touch-controls")).toBeHidden();await page.locator("#pause-options").tap();await page.locator("#mode-desktop").tap();await expect(page.locator("#mode-desktop")).toHaveAttribute("aria-pressed","true");await page.locator("#options-close").tap();await page.locator("#play").tap();await expect(page.locator("#touch-controls")).toBeHidden();expect(errors).toEqual([]);await context.close();
});

test("Touch powers: double jump, dash, blood, parry, cancellation and portrait orientation",async({browser})=>{
 const context=await browser.newContext(phone);const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));// Isolate input timing from enemy knockback in a real, hazard-free refuge. The full touch campaign below covers combat.
 await startPreview(page,"/?abyss=3&mobile=1&test=1");
 await expect(page.locator(".touch-blood")).toBeVisible();await expect(page.locator(".touch-parry")).toBeVisible();const cdp=await context.newCDPSession(page);
 const tap=async selector=>{const point=await touchAt(page,selector,1);await pointers(cdp,"touchStart",[point]);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard());await pointers(cdp,"touchEnd",[]);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard());};
 await page.evaluate(()=>window.__NOX_TEST__.game.loop.sleep());
 await tap(".touch-jump");await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(28));await tap(".touch-jump");expect(await page.evaluate(()=>window.__NOX_TEST__.state.player.airJumpUsed)).toBe(true);
 await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(120));const dashReady=await page.evaluate(()=>{const p=window.__NOX_TEST__.state.player;return {cooldown:p.dashCooldown,knockback:p.knockback}});expect(dashReady).toEqual({cooldown:0,knockback:0});const right=await touchAt(page,".touch-right",1),dash=await touchAt(page,".touch-dash",2);await pointers(cdp,"touchStart",[right,dash]);await expect(page.locator(".touch-right")).toHaveClass(/held/);await expect(page.locator(".touch-dash")).toHaveClass(/held/);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(2));expect(await page.evaluate(()=>window.__NOX_TEST__.state.player.dashActive)).toBe(true);await pointers(cdp,"touchCancel",[]);await expect(page.locator(".touch-right")).not.toHaveClass(/held/);await expect(page.locator(".touch-dash")).not.toHaveClass(/held/);await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(120));
 const blood=await page.evaluate(()=>window.__NOX_TEST__.state.player.blood);await tap(".touch-blood");await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(65));expect(await page.evaluate(()=>window.__NOX_TEST__.state.player.blood)).toBeLessThan(blood);
 const before=await page.evaluate(()=>{const t=window.__NOX_TEST__,p=t.state.player;p.invulnerable=0;p.knockback=0;p.parryCooldown=0;p.spitTime=0;t.state.abyss.shots.push({kind:"cinder",x:p.x+40,y:p.y-42,vx:-540,vy:0,life:1,age:0});return p.hp});await tap(".touch-parry");await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(5));expect(await page.evaluate(()=>window.__NOX_TEST__.state.abyss.shots.some(z=>z.reflected))).toBe(true);expect(await page.evaluate(()=>window.__NOX_TEST__.state.player.hp)).toBe(before);
 await page.evaluate(()=>{window.__NOX_TEST__.game.loop.wake();window.__NOX_TEST__.game.scene.scenes[0].update(0,0)});await page.screenshot({path:"artifacts/nox-mobile-landscape.png"});await page.setViewportSize({width:390,height:844});await page.waitForTimeout(250);await expect(page.locator("#touch-controls")).toBeVisible();const bounds=await page.locator(".touch-jump").boundingBox();expect(bounds.x+bounds.width).toBeLessThanOrEqual(390);expect(bounds.y+bounds.height).toBeLessThanOrEqual(844);await page.screenshot({path:"artifacts/nox-mobile-portrait.png"});expect(errors).toEqual([]);await context.close();
});


test("Mobile can enter the cathedral before the cinematic and regains controls after it",async({browser})=>{
 const context=await browser.newContext(phone);const page=await context.newPage();await startPreview(page,"/?abyss=13&mobile=1&test=1");
 const cdp=await context.newCDPSession(page);await page.evaluate(()=>window.__NOX_TEST__.game.loop.sleep());
 const right=await touchAt(page,".touch-right",1);await pointers(cdp,"touchStart",[right]);const entered=await page.evaluate(()=>{const t=window.__NOX_TEST__;for(let i=0;i<1100&&!t.state.abyss.final.awake;i++)t.advanceKeyboard();return t.state.abyss.final.awake;});await pointers(cdp,"touchEnd",[]);expect(entered).toBe(true);await expect(page.locator("#touch-controls")).toBeHidden();await page.evaluate(()=>{const t=window.__NOX_TEST__;for(let i=0;i<1000&&t.state.abyss.final.action==="intro";i++)t.advanceKeyboard();t.game.scene.scenes[0].update(0,0);});await expect(page.locator("#touch-controls")).toBeVisible();await context.close();
});


test("Full campaign through the touch command path, without keyboard or teleports",async({browser})=>{
 test.setTimeout(180000);const context=await browser.newContext(phone);const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.goto("/?mobile=1&test=1");await expect(page.locator("#play")).toBeEnabled({timeout:45000});await page.locator("#play").tap();await page.locator("#tutorial-start").tap();await page.evaluate(()=>window.__NOX_TEST__.game.loop.sleep());await page.locator("#opening-skip").tap();await expect(page.locator("#touch-controls")).toBeVisible();
 const replay=require("../../assets/replay/campaign.json");const result=await page.evaluate(data=>{
   const t=window.__NOX_TEST__,panel=document.querySelector("#touch-controls"),actions=["left","right","jump","dash","shoot","parry","down"],buttons=actions.map(a=>panel.querySelector(`[data-touch=${a}]`)),visited=new Set();let steps=0,random=Math.random;const dispatch=(i,down)=>buttons[i].dispatchEvent(new PointerEvent(down?"pointerdown":"pointerup",{pointerId:i+11,pointerType:"touch",button:0,bubbles:true,cancelable:true}));
   const initial={x:t.state.player.x,y:t.state.player.y,time:t.state.time};t.game.loop.sleep();for(const [mask,count] of data.runs){for(let n=0;n<count&&["playing","dying"].includes(t.state.mode);n++){
     for(let i=0;i<buttons.length;i++){const held=buttons[i].classList.contains("held"),want=!!(mask&(1<<i))&&!panel.hidden&&!buttons[i].hidden;if(held!==want)dispatch(i,want);}
     const c=t.state.tower?.crab;if(c?.action==="idle"&&c.timer<=1/120)Math.random=()=>(c.cycle*.373+.143)%1;
     t.advanceKeyboard();Math.random=random;steps++;const s=t.state,q=s.abyss||s.tower||s.lagoon||s;visited.add((s.abyss?4:s.tower?3:s.lagoon?2:1)+":"+q.room);if(steps%240===0)t.game.scene.scenes[0].update(0,0);
   }}for(let i=0;i<buttons.length;i++)dispatch(i,false);return {initial,mode:t.state.mode,steps,rooms:visited.size,reunion:t.state.abyss?.ending?.done,hp:t.state.player.hp,chapter:t.state.abyss?4:t.state.tower?3:t.state.lagoon?2:1,room:(t.state.abyss||t.state.tower||t.state.lagoon||t.state).room};
 },replay);console.log("Mobile campaign",result);expect(result).toMatchObject({mode:"won",rooms:61,reunion:true});expect(errors).toEqual([]);await context.close();
});

test("Touch overlay keeps generous edge targets with sparse art, all powers and persisted preferences",async({browser})=>{
 const context=await browser.newContext(phone),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await startPreview(page,"/?abyss=3&mobile=1&test=1");
 const all=page.locator("#touch-controls button:not([hidden])");await expect(all).toHaveCount(7);
 const geometry=()=>page.evaluate(()=>[...document.querySelectorAll("#touch-controls button:not([hidden])")].map(b=>{
   const r=b.getBoundingClientRect(),ring=getComputedStyle(b,"::before"),style=getComputedStyle(b);
   return {w:r.width,h:r.height,x:r.x,y:r.y,canvas:bg(style.backgroundColor),inset:ring.left.endsWith("%")?parseFloat(ring.left)/100:parseFloat(ring.left)/r.width,opacity:Number(ring.opacity),action:style.touchAction};
   function bg(c){return c==="transparent"||c==="rgba(0, 0, 0, 0)";}
 }));
 for(const [width,height] of [[844,390],[844,320]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(100);
   const allRects=await geometry();expect(allRects).toHaveLength(7);
   for(const b of allRects){expect(b.w).toBeGreaterThanOrEqual(59);expect(b.h).toBeGreaterThanOrEqual(59);expect(b.x).toBeGreaterThanOrEqual(0);expect(b.y).toBeGreaterThanOrEqual(0);expect(b.x+b.w).toBeLessThanOrEqual(width+1);expect(b.y+b.h).toBeLessThanOrEqual(height+1);expect(b.canvas).toBe(true);expect(b.inset).toBeCloseTo(.15,1);expect(b.opacity).toBeCloseTo(.35);expect(b.action).toBe("none");}
 }
 await page.setViewportSize({width:844,height:390});
 const cdp=await context.newCDPSession(page);await page.evaluate(()=>window.__NOX_TEST__.game.loop.sleep());
 const right=await touchAt(page,".touch-right",1),left=await touchAt(page,".touch-left",1),jump=await touchAt(page,".touch-jump",2);
 const b=await page.locator(".touch-right").boundingBox();right.x+=b.width*.42; // outside the 70% painted circle, inside the original touch circle
 await pointers(cdp,"touchStart",[right,jump]);
 await expect(page.locator(".touch-right")).toHaveClass(/held/);await expect(page.locator(".touch-jump")).toHaveClass(/held/);
 await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(12));
 await pointers(cdp,"touchMove",[left,jump]);
 await expect(page.locator(".touch-left")).toHaveClass(/held/);await expect(page.locator(".touch-right")).not.toHaveClass(/held/);
 // Rotation must not leave a stuck movement button.
 await page.setViewportSize({width:390,height:844});await expect(page.locator(".touch-left")).not.toHaveClass(/held/);
 await pointers(cdp,"touchCancel",[]);await page.setViewportSize({width:844,height:390});
 await page.evaluate(()=>window.__NOX_TEST__.game.loop.wake());await page.locator("#pause").tap();await page.locator("#pause-options").tap();
 await page.locator("#touch-size").fill("85");await page.locator("#touch-opacity").fill("55");
 await expect(page.locator("#touch-size-label")).toHaveText("85%");await expect(page.locator("#touch-opacity-label")).toHaveText("55%");
 await page.locator("#options-close").tap();await page.locator("#play").tap();await expect(all).toHaveCount(7);await page.waitForTimeout(150);
 const adjusted=await geometry();expect(adjusted[0].inset).toBeCloseTo(.075,2);expect(adjusted[0].opacity).toBeCloseTo(.55);
 await page.reload();await expect(page.locator("#play")).toBeEnabled({timeout:45000});await page.locator("#play").tap();await expect(all).toHaveCount(7);await page.waitForTimeout(150);
 const saved=await geometry();expect(saved[0].inset).toBeCloseTo(.075,2);expect(saved[0].opacity).toBeCloseTo(.55);expect(saved[0].w).toBeCloseTo(adjusted[0].w);expect(errors).toEqual([]);
 await context.close();
});
