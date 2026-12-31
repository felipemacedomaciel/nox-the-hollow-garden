const {test,expect}=require("@playwright/test");
test.setTimeout(120000);
async function mock(page,path){
 await page.addInitScript(()=>{const data={connected:true,buttons:[],axes:[0,0,0,0]};window.padMock=data;Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>data.connected?[{id:"Xbox Standard Gamepad",index:0,connected:true,mapping:"standard",axes:data.axes,buttons:Array.from({length:17},(_,i)=>({pressed:data.buttons.includes(i),value:data.buttons.includes(i)?1:0}))}]:[]});});
 await page.goto(path);await expect(page.locator("#play")).toBeEnabled({timeout:40000});await expect(page.locator("#gamepad-status")).toBeVisible();
}
async function press(page,button,hold=100){await page.evaluate(b=>window.padMock.buttons=[b],button);await page.waitForTimeout(hold);await page.evaluate(()=>window.padMock.buttons=[]);await page.waitForTimeout(100)}
test("Controller: start from title, navigate tutorial and skip opening, pause and resume, checkpoint retry without keyboard",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await mock(page,"/?test=1");
 await press(page,0);await expect(page.locator("#tutorial")).toBeVisible();await press(page,0);
 await expect(page.locator("#opening")).toBeVisible();await press(page,1,1500);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("playing");
 await expect(page.locator("#opening")).toBeHidden();await press(page,9);await expect(page.locator("#pause-restart")).toBeVisible();
 await press(page,13);await expect(page.locator("#pause-controls")).toBeFocused();await press(page,13);await expect(page.locator("#pause-restart")).toBeFocused();await press(page,0);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("playing");
 await press(page,9);await expect(page.locator("#pause-restart")).toBeVisible();await press(page,1);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("playing");
 await page.evaluate(()=>window.padMock.connected=false);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("paused");expect(errors).toEqual([]);
});
test("Controller: real movement, jump, double jump, blood, dash and parry command paths",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));await mock(page,"/?abyss=1&test=1");await press(page,0);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("playing");
 const result=await page.evaluate(()=>{
  const t=window.__NOX_TEST__,s=t.state,p=s.player; t.game.loop.sleep();
  const tick=(buttons,frames=1,x=0,y=0)=>{window.padMock.buttons=buttons;window.padMock.axes=[x,y,0,0];t.pollController();t.advanceKeyboard(frames);};
  tick([],2);let x0=p.x;tick([],42,1);let moved=p.x>x0+40;tick([],5);tick([0],44);let first=p.y<660;tick([],1);tick([0],1);let second=p.airJumpUsed;tick([],25);let vy=p.vy;tick([0],2);let third=p.vy>vy;
  tick([],120);let blood=p.blood;tick([2],30);let shot=p.blood<blood;tick([],2);tick([5],2);let dash=p.dashCooldown>0;tick([],100);
  // An ordinary eligible cinder allows deterministic direct testing of the real model.
  p.blood=40;p.invulnerable=0;const hp=p.hp;s.abyss.shots.push({kind:"cinder",x:p.x+40,y:p.y-42,vx:-540,vy:0,life:1,age:0});tick([4],1);tick([],10);let reflected=s.abyss.shots.some(z=>z.reflected),noDamage=p.hp===hp;
  t.game.loop.wake();return {moved,first,second,third,shot,dash,reflected,noDamage};
 });
 console.log(result);expect(result).toMatchObject({moved:true,first:true,second:true,third:true,shot:true,dash:true,reflected:true,noDamage:true});expect(errors).toEqual([]);
});

test("Entrada normal com controle, sem interface de teste",async({page})=>{
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await mock(page,"/");
 expect(await page.evaluate(()=>typeof window.__NOX_TEST__)).toBe("undefined");
 await press(page,0);await expect(page.locator("#tutorial")).toBeVisible();
 await press(page,0);await expect(page.locator("#opening")).toBeVisible();
 await press(page,1,1600);await expect(page.locator("#opening")).toBeHidden();
 await press(page,9);await expect(page.locator("#pause-restart")).toBeVisible();
 await press(page,1);await expect(page.locator("#overlay")).toBeHidden();
 expect(errors).toEqual([]);
});
test("Contra-Maré no controle devolve o disparo do emissor e desarma o jato",async({page})=>{
 await mock(page,"/?abyss=7&test=1");
 await press(page,0,300);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("playing");
 const result=await page.evaluate(()=>{
   const t=window.__NOX_TEST__,s=t.state,q=s.abyss;
   t.game.loop.sleep();
   for(let i=0;i<480&&!q.echo.complete;i++){
     const near=q.shots.some(z=>z.echo&&!z.reflected&&Math.abs(z.x-s.player.x)<84);
     window.padMock.buttons=near?[4]:[];
     t.pollController();t.advanceKeyboard();
   }
   window.padMock.buttons=[];t.pollController();t.advanceKeyboard();
   t.game.loop.wake();
   return [q.echo.complete,q.jets[0].state,s.hits];
 });
 expect(result).toEqual([true,"disabled",0]);
});

test("Revisitar salas pelo controle após zerar, sem alterar a campanha",async({page})=>{
 const S=require("../../src/game/save.js"),M=require("../../src/game/model.js"),record=S.make(M,4,11,1000,"pad-complete",true);
 await page.addInitScript(({key,record})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(record));},{key:S.KEY,record});
 await mock(page,"/?test=1&save-test=1");
 await page.locator("#menu-options").click();await page.locator("#options-revisit").focus();await press(page,0,200);await expect(page.locator("#travel")).toBeVisible();
 await expect(page.locator("#travel-chapter")).toBeFocused();
 await press(page,15);await press(page,15);await press(page,15);await expect(page.locator("#travel-chapter")).toHaveValue("4");
 await press(page,0);await expect(page.locator("#travel-room")).toBeFocused();await press(page,15);await press(page,15);await expect(page.locator("#travel-room")).toHaveValue("2");
 await press(page,0);await expect(page.locator("#travel-form button[type=submit]")).toBeFocused();await press(page,0,200);
 await expect(page.locator("#overlay")).toBeHidden();expect(await page.evaluate(()=>window.__NOX_TEST__.state.abyss.room)).toBe(2);
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),S.KEY)).toEqual(record);
});
