const {test,expect}=require('@playwright/test');test.setTimeout(120000);const {start}=require('../helpers/browser.cjs');const driver=require('../helpers/tower-driver.cjs');
async function unlockPanel(page){await start(page);await page.evaluate(()=>window.__NOX_TEST__.diagnosticTravel());await expect(page.locator('#travel')).toBeVisible();await page.locator('#travel-chapter').selectOption('3');await expect(page.locator('#travel-room option')).toHaveCount(18);}
async function bootTower(page,index){await unlockPanel(page);await page.locator('#travel-room').selectOption(String(index));await page.locator('#travel-form button[type=submit]').click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(index);}
async function go(page,ids,charge=false,exit=false){return page.evaluate(({src,ids,charge,exit})=>{
 const t=window.__NOX_TEST__,s=t.state,M=window.NoxModel;let held=new Set();
 function ctl(i={}){const next=new Set(i.axis===1?['ArrowRight']:i.axis===-1?['ArrowLeft']:[]);if(i.jumpHeld||i.jumpPressed)next.add('Space');if(i.shootPressed)next.add('KeyX');if(i.parryPressed)next.add('KeyC');for(const code of held)if(!next.has(code))window.dispatchEvent(new KeyboardEvent('keyup',{code,key:code==='Space'?' ':code==='KeyX'?'x':code,bubbles:true}));for(const code of next)if(!held.has(code))window.dispatchEvent(new KeyboardEvent('keydown',{code,key:code==='Space'?' ':code==='KeyX'?'x':code,bubbles:true}));held=next;t.advanceKeyboard(1);}
 const d=eval('('+src+')')(M,s,ctl);if(charge)d.charge();for(const id of ids)d.jumpTo(id);if(exit)d.exit();ctl();return {...d.result,blood:s.player.blood,weight:s.tower.weight};
 },{src:driver.toString(),ids,charge,exit});}
test('Local diagnostics open both rooms; native keyboard movement, camera and local fall reset',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await bootTower(page,0);await expect(page.locator('#boss-hud')).toBeHidden();
 const art=await page.evaluate(()=>{const t=window.__NOX_TEST__,scene=t.game.scene.scenes[0],a=scene.towerArt;return {assets:['edge','middle1','middle2','pendulumSmall','pendulumLarge','piston','link','anchor','mount','rod','gear','rail','receiver','core','seal','bellSmall','bellLarge','lantern'].every(k=>scene.textures.exists('tower-v1-'+k)),platforms:t.state.tower.floors.every(f=>{const img=a.platformImages.get(f.id);return img.texture.key.startsWith('tower-v1-')&&Math.abs(img.displayWidth*(1-2*img.originX)-f.width)<.01;}),layers:new Set(a.background.map(b=>b.illustrated?"illustrated":b.factor)).size,illustrated:a.background.some(b=>b.illustrated&&b.img.texture.key==="illustrated-tower"&&b.img.visible),chains:a.mechanisms.get('03').links.flat().some(i=>i.visible)};});
 expect(art).toEqual({assets:true,platforms:true,layers:2,illustrated:true,chains:true});
 const landed=await page.evaluate(()=>{
  const t=window.__NOX_TEST__;window.NoxModel.TOWER.enter(t.state,0);
  const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code==='Space'?' ':code,bubbles:true}));
  key('keydown','ArrowRight');t.advanceKeyboard(76);key('keydown','Space');t.advanceKeyboard(65);
  key('keyup','ArrowRight');key('keyup','Space');t.advanceKeyboard(20);return t.state.player.y;
 });
 expect(landed).toBe(545);
 await page.evaluate(()=>{const t=window.__NOX_TEST__;Object.assign(t.state.player,{x:690,y:-490,vx:0,vy:0,grounded:false});});await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].worldLayer.y)).toBeGreaterThan(500);
 await page.evaluate(()=>{const t=window.__NOX_TEST__;Object.assign(t.state.player,{x:1300,y:829,vy:500,grounded:false,hp:3,blood:62});t.advanceKeyboard(3);});
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.player.y)).toBe(660);expect(await page.evaluate(()=>({hp:window.__NOX_TEST__.state.player.hp,blood:window.__NOX_TEST__.state.player.blood,timer:window.__NOX_TEST__.state.tower.weight.timer}))).toEqual({hp:3,blood:62,timer:0});
 await bootTower(page,1);await expect.poll(()=>page.evaluate(()=>Math.abs(window.__NOX_TEST__.game.scene.scenes[0].worldLayer.y))).toBe(0);expect(errors).toEqual([]);
});
test('full keyboard route, recharging empty blood and activating timed lift',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?tower=1&test=1');await expect(page.locator('#play')).toBeEnabled({timeout:45000});await page.locator('#play').click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(0);
 await page.evaluate(()=>{const s=window.__NOX_TEST__.state;s.player.blood=0;s.tower.mobs.forEach(e=>{e.hp=0;e.action='death';});});
 const lower=await go(page,['01','02','03','04','05','06','07','08','09']);expect(lower.jumps).toBe(9);expect(lower.weight.complete).toBe(false);
 await page.waitForTimeout(700);await expect.poll(()=>page.evaluate(()=>{const a=window.__NOX_TEST__.game.scene.scenes[0].towerArt;return a.weight.base.visible&&a.weight.base.texture.key==="prop-receiver"&&a.weight.seal.visible&&a.weight.seal.texture.key==="prop-reservoir"&&a.weight.seal.displayWidth===72&&a.weight.seal.originY===1;})).toBe(true);await page.screenshot({path:'artifacts/tower-assets-receiver.png'});
 const lift=await go(page,['10'],true);expect(lift.weight.activated).toBe(true);expect(lift.blood).toBeGreaterThan(50);await page.waitForTimeout(350);await page.screenshot({path:'artifacts/tower-assets-lift.png'});
 const upper=await go(page,['11','12','13','14','15','exit']);expect(upper.weight.complete).toBe(true);expect(upper.jumps).toBe(6);
 await page.waitForTimeout(900);await page.screenshot({path:'artifacts/tower-refined-top.png'});await go(page,[],false,true);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(1);
 await page.waitForTimeout(1000);await page.screenshot({path:'artifacts/tower-refined-gallery.png'});await page.evaluate(()=>{const s=window.__NOX_TEST__.state;s.tower.mobs.forEach(e=>{e.hp=0;e.action='death';});});const end=await go(page,['step','balcony','swing','exit'],false,true);expect(end.mode).toBe('playing');expect(end.room).toBe(2);expect(end.jumps).toBe(4);expect(errors).toEqual([]);
});
test('guardian renders opening, dismantles by blood, reassembles and dies to dash',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?tower=1&test=1');await expect(page.locator('#play')).toBeEnabled({timeout:45000});await page.locator('#play').click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(0);
 await page.evaluate(()=>{const t=window.__NOX_TEST__,s=t.state,e=s.tower.mobs[0];Object.assign(e,{x:940,action:'recover',timer:4,age:0});Object.assign(s.player,{x:830,y:90,previousY:90,vx:0,vy:0,grounded:true,facing:1,invulnerable:10});});
 await page.waitForTimeout(450);await page.screenshot({path:'artifacts/guardiao-abertura.png'});expect(await page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.guardian.texture.key)).toContain('tower-guardian-recover');
 await page.keyboard.press('x');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(70));expect(await page.evaluate(()=>window.__NOX_TEST__.state.tower.mobs[0].hp)).toBe(1);
 await page.waitForTimeout(350);await page.screenshot({path:'artifacts/guardiao-desmontado.png'});
 await page.evaluate(()=>{const t=window.__NOX_TEST__;Object.assign(t.state.player,{x:200,y:660,vy:0,vx:0,grounded:true,invulnerable:0});t.advanceKeyboard(500);});expect(await page.evaluate(()=>window.__NOX_TEST__.state.tower.mobs[0].action)).toBe('patrol');
 await page.evaluate(()=>{const s=window.__NOX_TEST__.state,e=s.tower.mobs[0];Object.assign(e,{x:950,action:'recover',timer:3,age:0,dashContactGrace:0});Object.assign(s.player,{x:e.x-65,y:e.y,previousY:e.y,vx:0,vy:0,facing:1,grounded:true,dashCooldown:0,knockback:0,invulnerable:0});});
 const before=await page.evaluate(()=>({hp:window.__NOX_TEST__.state.player.hp,shield:window.__NOX_TEST__.state.player.extraShield}));await page.keyboard.down('ShiftLeft');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(30));await page.keyboard.up('ShiftLeft');const result=await page.evaluate(()=>({mob:window.__NOX_TEST__.state.tower.mobs[0].hp,hp:window.__NOX_TEST__.state.player.hp,shield:window.__NOX_TEST__.state.player.extraShield}));expect(result).toEqual({mob:0,...before});expect(errors).toEqual([]);
});
test('porta ilustrada segue objetivos e esta apoiada nas duas salas',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?tower=1&test=1');await expect(page.locator('#play')).toBeEnabled({timeout:45000});await page.locator('#play').click();await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(0);
 const inspect=()=>page.evaluate(()=>{const t=window.__NOX_TEST__,s=t.state,a=t.game.scene.scenes[0].towerArt,e=window.NoxModel.TOWER.ROOMS[s.tower.room].exit,d=a.door;return {texture:d.texture.key,foot:d.y,exit:e.y,origin:d.originY,width:d.displayWidth,open:window.NoxModel.TOWER.exitOpen(s)};});
 expect(await inspect()).toMatchObject({texture:'tower-v1-doorClosed',foot:-1150,exit:-1150,open:false});
 await page.evaluate(()=>{const s=window.__NOX_TEST__.state;s.tower.weight.complete=true;});await page.waitForTimeout(60);expect((await inspect()).texture).toBe('tower-v1-doorClosed');
 await page.evaluate(()=>{const s=window.__NOX_TEST__.state;s.tower.mobs.forEach(e=>{e.hp=0;e.action='death';});Object.assign(s.player,{x:1320,y:-1150,previousY:-1150,vx:0,vy:0,grounded:true});});
 await expect.poll(async()=> (await inspect()).texture).toBe('tower-v1-doorOpen');await page.waitForTimeout(550);await page.screenshot({path:'artifacts/campanario-porta-aberta.png'});
 await page.keyboard.down('ArrowRight');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(40));await page.keyboard.up('ArrowRight');await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.tower.room)).toBe(1);await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(1);
 expect(await inspect()).toMatchObject({texture:'tower-v1-doorClosed',foot:535,exit:535,open:false});await page.waitForTimeout(300);await page.screenshot({path:'artifacts/campanario-porta-galeria.png'});expect(errors).toEqual([]);
});


test('new campanario rooms load real sprites, objective indicators and movement',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));const missing=[];page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
  for(const i of [2,3,5,6]){
    await page.goto('/?tower='+i+'&test=1');await expect(page.locator('#play')).toBeEnabled({timeout:45000});await page.locator('#play').click();
    await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(i-1);
    const info=await page.evaluate(()=>{const t=window.__NOX_TEST__,a=t.game.scene.scenes[0].towerArt;return {mob:a.mobImages.every(im=>im.texture.key.startsWith('tower-mob-')||im.texture.key.startsWith('tower-guardian-')),count:a.mobImages.length,puzzles:a.objectives.length,open:window.NoxModel.TOWER.exitOpen(t.state)};});
    expect(info.mob).toBe(true);expect(info.count).toBeGreaterThan(0);expect(info.open).toBe(false);if(i>2)expect(info.puzzles).toBe(2);
    await page.keyboard.down('ArrowRight');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(40));await page.keyboard.up('ArrowRight');
    await page.screenshot({path:'artifacts/campanario-sala-'+i+'.png'});
  }
  expect(errors).toEqual([]);expect(missing).toEqual([]);
});

test('expansion loads new assets and miniboss HUD; blood breaks bronze aura and dash hits caught Carrasco',async({page})=>{
 const errors=[],missing=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url())});
 for(const room of [7,8,10,14,15]){
  await page.goto('/?tower='+room+'&test=1');
  await expect(page.locator('#play')).toBeEnabled({timeout:45000});await page.locator('#play').click();
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(room-1);
  const validated=await page.evaluate(()=>{const t=window.__NOX_TEST__,a=t.game.scene.scenes[0].towerArt;return a.mobImages.every(img=>img.texture.key.startsWith('tower-mob-')||img.texture.key.startsWith('tower-guardian-'));});
  expect(validated).toBe(true);
  if(room===10||room===14){
    await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(190));
    await expect(page.locator('#boss-hud')).toBeVisible();
    await expect(page.locator('#boss-hud strong')).toHaveText(room===10?'Cavaleiro do Bronze':'Carrasco das Correntes');
    await page.evaluate(room=>{const t=window.__NOX_TEST__,s=t.state,e=s.tower.mobs[0];Object.assign(e,{action:room===10?'recover':'caught',timer:5,age:0,x:830,y:room===10?660:550,targetY:550,hurt:0,dashContactGrace:0});Object.assign(s.player,{x:700,y:e.y,previousY:e.y,grounded:room===10,vx:0,vy:0,facing:1,invulnerable:5,spitCooldown:0,dashCooldown:0,blood:100});},room);
    if(room===10){
      await page.keyboard.press('x');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(92));
      expect(await page.evaluate(()=>({hp:window.__NOX_TEST__.state.tower.mobs[0].hp,shield:window.__NOX_TEST__.state.tower.mobs[0].shielded}))).toEqual({hp:5,shield:false});
    }else{
      await page.keyboard.down('ShiftLeft');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(30));await page.keyboard.up('ShiftLeft');
      expect(await page.evaluate(()=>window.__NOX_TEST__.state.tower.mobs[0].hp)).toBe(5);
    }
  }
  await page.screenshot({path:'artifacts/campanario-v2-sala-'+room+'.png'});
 }
 expect(errors).toEqual([]);expect(missing).toEqual([]);
});


test('checkpoint room restores shields and blood; death returns from miniboss to last refuge',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?tower=9&test=1');await expect(page.locator('#play')).toBeEnabled({timeout:45000});await page.locator('#play').click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(8);
 const checkpoint=()=>page.evaluate(()=>{const t=window.__NOX_TEST__,s=t.state,a=t.game.scene.scenes[0].towerArt;return {room:s.tower.room,checkpoint:s.towerCheckpoint,hp:s.player.hp,shield:s.player.extraShield,blood:s.player.blood,label:a.label.text,subtitle:a.subtitle.text};});
 expect(await checkpoint()).toMatchObject({room:8,checkpoint:8,hp:5,shield:true,blood:100,label:'Santuário do Bronze',subtitle:'CHECKPOINT ATIVADO'});
 await page.screenshot({path:'artifacts/campanario-checkpoint-9.png'});
 await page.keyboard.down('ArrowRight');await page.evaluate(()=>window.__NOX_TEST__.advanceKeyboard(460));await page.keyboard.up('ArrowRight');
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.tower.room)).toBe(9);
 await page.evaluate(()=>{const t=window.__NOX_TEST__,s=t.state,e=s.tower.mobs[0];Object.assign(e,{action:'recover',timer:4,age:0,dashContactGrace:0});Object.assign(s.player,{x:e.x,y:e.y,previousY:e.y,hp:1,extraShield:false,extraShieldCooldown:100,blood:0,invulnerable:0,vx:0,vy:0,grounded:false});t.advanceKeyboard(2);});
 await expect(page.locator('#play-label')).toHaveText('Voltar ao checkpoint');await page.locator('#play').click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.key)).toBe(8);
 expect(await checkpoint()).toMatchObject({room:8,checkpoint:8,hp:5,shield:true,blood:100});expect(errors).toEqual([]);
});

test('Local diagnostics access the complete crab arena directly',async({page})=>{
 await unlockPanel(page);
 await page.locator('#travel-room').selectOption('15');
 await page.locator('#travel-form button[type=submit]').click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.tower.crab?.stage)).toBe('lower');
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.tower.crab?.hp)).toBe(13);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.towerCheckpoint)).toBe(14);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].towerArt.crabArt?.body.visible)).toBe(true);
});
