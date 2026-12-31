const {test,expect}=require("@playwright/test");const M=require("../../src/game/model.js"),S=require("../../src/game/save.js"),replay=require("../../assets/replay/campaign.json");test.setTimeout(180000);
const url="/?test=1&save-test=1";
async function load(page,path=url){await page.goto(path);await expect(page.locator("#play")).toBeEnabled({timeout:45000});}
async function fresh(page){await page.locator("#play").click();await page.locator("#tutorial-start").click();await page.evaluate(()=>window.__NOX_TEST__.game.loop.sleep());await page.locator("#opening-skip").click();await expect(page.locator("#overlay")).toBeHidden();}
async function read(page){return page.evaluate(k=>JSON.parse(localStorage.getItem(k)||"null"),S.KEY);}
async function runRoute(page,all){return page.evaluate(({data,all,key})=>{
 const t=window.__NOX_TEST__,codes=["ArrowLeft","ArrowRight","Space","ShiftLeft","KeyX","KeyC","ArrowDown"],held=new Set(),seen=new Set(),rng=Math.random,clearEvents=new Set(["waterRescue","bossReady","axoloteReady","chaliceDrop","chalicePickup","bloodAwaken"]);let steps=0;
 t.game.loop.sleep();outer:for(const [mask,count] of data.runs)for(let i=0;i<count&&["playing","dying"].includes(t.state.mode);i++){
  const next=new Set(codes.filter((_,i)=>mask&(1<<i)));for(const code of held)if(!next.has(code)){window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));held.delete(code);}for(const code of next)if(!held.has(code)){window.dispatchEvent(new KeyboardEvent("keydown",{code,bubbles:true}));held.add(code);}
  const c=t.state.tower?.crab;if(c?.action==="idle"&&c.timer<=1/120)Math.random=()=>(c.cycle*.373+.143)%1;
  t.advanceKeyboard();Math.random=rng;steps++;for(const e of t.state.events)if(clearEvents.has(e.type))held.clear();
  if(steps%240===0)t.game.scene.scenes[0].update(0,0);
  const save=JSON.parse(localStorage.getItem(key)||"null");if(save)seen.add(save.chapter+":"+save.room+":"+save.completed);if(!all&&save?.chapter===1&&save.room===5)break outer;
 }
 for(const code of held)window.dispatchEvent(new KeyboardEvent("keyup",{code,bubbles:true}));return {mode:t.state.mode,steps,seen:[...seen],reunion:t.state.abyss?.ending?.done};
},{data:replay,all,key:S.KEY});}

test("Reach a real refuge, reload, continue, return to menu without erasing the checkpoint",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await load(page);await expect(page.locator("#play-label")).toHaveText("Novo jogo");await fresh(page);expect(await read(page)).toMatchObject({chapter:1,room:0,completed:false});
 const route=await runRoute(page,false);expect(route.seen).toContain("1:5:false");const original=await read(page);await page.reload();await expect(page.locator("#play")).toBeEnabled({timeout:45000});await expect(page.locator("#play-label")).toHaveText("Continuar");await expect(page.locator("#save-summary")).toContainText("Raízes em alerta");await page.locator("#play").click();await expect(page.locator("#tutorial")).toBeHidden();await expect(page.locator("#opening")).toBeHidden();expect(await page.evaluate(()=>[window.__NOX_TEST__.state.room,window.__NOX_TEST__.state.player.hp])).toEqual([5,5]);
 await page.keyboard.press("Escape");await expect(page.locator("#pause-menu")).toBeVisible();await page.locator("#pause-menu").click();await expect(page.locator("#save-confirm")).toBeVisible();await page.locator("#save-confirm-ok").click();await expect(page.locator("#play-label")).toHaveText("Continuar");expect((await read(page)).id).toBe(original.id);expect((await read(page)).room).toBe(5);expect(errors).toEqual([]);
});

test("Existing save on mobile: continue acquired powers, cancel New Game and explicit replacement",async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const page=await context.newPage();const saved=S.make(M,4,8,555,"old-run");await page.addInitScript(({k,s})=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));},{k:S.KEY,s:saved});await load(page,url+"&mobile=1");await expect(page.locator("#play-label")).toHaveText("Continuar");await expect(page.locator("#save-summary")).toContainText("Fogueira dos Ecos");await page.screenshot({path:"artifacts/nox-save-menu-mobile.png"});
 await page.locator("#new-game").tap();await expect(page.locator("#save-confirm")).toBeVisible();await page.locator("#save-cancel").tap();expect((await read(page)).id).toBe("old-run");await page.locator("#play").tap();await expect(page.locator(".touch-blood")).toBeVisible();await expect(page.locator(".touch-parry")).toBeVisible();expect(await page.evaluate(()=>[window.__NOX_TEST__.state.abyss.room,window.__NOX_TEST__.state.player.doubleJumpUnlocked])).toEqual([8,true]);
 await page.locator("#pause").tap();await page.locator("#pause-menu").tap();await page.locator("#save-confirm-ok").tap();await page.locator("#new-game").tap();await page.locator("#save-confirm-ok").tap();await expect(page.locator("#tutorial")).toBeVisible();expect((await read(page)).id).toBe("old-run");await page.locator("#tutorial-start").tap();await page.locator("#opening-skip").tap();await expect.poll(async()=> (await read(page)).chapter).toBe(1);expect((await read(page)).id).not.toBe("old-run");await context.close();
});

test("Whole campaign saves boss powers and last refuge; completion survives reload, previews don't write",async({page})=>{
 await load(page);await fresh(page);const route=await runRoute(page,true);console.log("save journey",route);expect(route).toMatchObject({mode:"won",reunion:true});expect(route.seen).toEqual(expect.arrayContaining(["1:5:false","1:11:false","2:0:false","3:0:false","4:0:false","4:11:true"]));const end=await read(page);expect(end).toMatchObject({chapter:4,room:11,completed:true});expect(await page.evaluate(k=>localStorage.getItem(k),S.ROOMS_KEY)).toBe("1");await page.reload();await expect(page.locator("#play")).toBeEnabled({timeout:45000});await expect(page.locator("#save-summary")).toContainText("Jornada concluída");await expect(page.locator("#play-label")).toHaveText("Novo jogo");await page.locator("#menu-options").click();await expect(page.locator("#options-revisit")).toBeVisible();await page.locator("#options-close").click();await load(page,"/?lagoon=1&test=1&save-test=1");await page.locator("#play").click();await page.waitForTimeout(200);expect(await read(page)).toEqual(end);
});
