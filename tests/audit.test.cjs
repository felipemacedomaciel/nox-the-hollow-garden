"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/game/model");
const C = require("../src/game/crab");
function start(chapter,room) {
  const s=M.teleport(chapter,room);
  M.start(s);
  return s;
}
function dash(s,x,y,dir) {
  Object.assign(s.player,{x:x-dir*55,y,grounded:false,vy:0,vx:0,invulnerable:0});
  for(let i=0;i<45;i++)M.step(s,{axis:dir,dashPressed:i===0});
}
for(const dir of [-1,1]){
  test("Jardineiro, dash cruza a flor dourada uma vez, direção "+dir,()=>{
    const s=start(1,12), b=s.boss;
    s.entrance=null;
    Object.assign(b,{x:720,action:"recover",timer:2});
    dash(s,b.x,b.y-M.C.bossHead+12,dir);
    assert.equal(b.hp,M.C.bossHP-1);
    assert.equal(s.hits,0);
    assert.equal(s.stomps,0);
  });
  test("Axolote, dash acerta a cabeça exposta e respeita a aura, direção "+dir,()=>{
    for(const shield of [true,false]){
      const s=start(2,16),b=s.lagoon.axolote;
      Object.assign(b,{action:"recover",timer:2,facing:dir,shield});
      dash(s,M.LAGOON.axoHeadX(b),b.y-M.LAGOON.AXO_HEAD+7,dir);
      assert.equal(b.hp,b.maxHP-Number(!shield));
      assert.equal(b.shield,shield);
      if(!shield)assert.equal(s.hits,0);
    }
  });
}
for(const [room,id] of [[15,"front-left"],[15,"front-right"],[17,"rear-left"],[17,"rear-right"],[17,"core"]]){
  for(const attack of ["dash","blood"])test("Caranguejo, "+attack+" na marca de "+id,()=>{
    const s=start(3,room),b=s.tower.crab;
    Object.assign(b,{action:"recover",timer:3,target:id,arrived:true});
    if(id==="core"){
      Object.assign(b,{hp:1,action:"coreOpen",shielded:false});
      for(const l of b.legs)Object.assign(l,{hp:0,broken:2});
    }
    const hp=b.hp,targets=C.geometry(b).surfaces,hit=targets[Math.floor(targets.length/2)];
    if(attack==="dash")dash(s,hit.x,hit.y+5,id.endsWith("right")?-1:1);
    else {
      s.bloodShots.push({x:hit.x-5,y:hit.y,vx:828,vy:0,life:.8,age:0,impact:0,facing:1});
      for(let i=0;i<30;i++)M.step(s);
    }
    assert.equal(b.hp,hp-1);
    assert.equal(s.hits,0);
    assert.equal(s.stomps,0);
    if(id!=="core")assert.equal(b.legs.find(l=>l.id===id).hp,2);
    else assert.equal(b.action,"death");
  });
}
test("Jardineiro, dash no chão não acerta a flor",()=>{
  const s=start(1,12),b=s.boss;s.entrance=null;
  Object.assign(b,{x:720,action:"recover",timer:2});
  dash(s,b.x,b.y,1);assert.equal(b.hp,M.C.bossHP);
});
test("Caranguejo, sem dano durante antecipação nem fora da marca",()=>{
  const s=start(3,15),b=s.tower.crab;
  Object.assign(b,{action:"recover",target:"front-left",timer:2});
  const hit=C.geometry(b).surfaces[0];
  assert.equal(C.shoot(s,()=>false),false);
  b.action="windup";
  dash(s,hit.x,hit.y,1);
  assert.equal(b.hp,13);
});
test("Abismo, projétil expirado não causa dano no último passo",()=>{
  const s=start(4,0),p=s.player;p.invulnerable=0;
  s.abyss.shots.push({kind:"ember",x:p.x,y:p.y-30,vx:0,vy:0,age:2,life:.001});
  M.step(s);assert.equal(s.hits,0);assert.equal(s.abyss.shots.length,0);
});
test("Gruta, retorno do checkpoint também zera recargas",()=>{
  const s=start(2,4);
  Object.assign(s.player,{dashCooldown:.75,spitCooldown:.5,stepDistance:90});
  M.LAGOON.enter(s,5);
  assert.deepEqual([s.player.dashCooldown,s.player.spitCooldown,s.player.stepDistance],[0,0,0]);
});

const SceneAudio = require("../src/audio/scene-audio.js");
for (const cancel of ["garden","pause","mute"]) {
  test("Áudio, descarta trilha atrasada após "+cancel, async () => {
    const sound = new SceneAudio();
    let resolve, fades = 0;
    Object.assign(sound,{enabled:true,active:true,mood:"garden",_moodTrack:"garden",music:{},context:{}});
    sound._buffer = () => new Promise(r => { resolve = r; });
    sound._fadeOut = () => { fades++; };
    sound.setMood("boss");
    assert.equal(sound._pendingMood,"boss");
    if(cancel === "garden") sound.setMood("garden");
    if(cancel === "pause") sound.setActive(false);
    if(cancel === "mute") { sound.enabled=false; sound._scheduleMood(); }
    resolve({});
    await Promise.resolve();
    assert.equal(sound._pendingMood,null);
    assert.equal(sound._moodTrack,"garden");
    assert.equal(fades,0);
  });
}

const A = require("../src/game/abyss");
function dashImpact(s, enemy, x, half, y, dir, hp) {
  const p=s.player;
  enemy.hp=hp;
  Object.assign(p,{x:x-dir*(half+44),y,grounded:false,vy:0,vx:0,facing:dir,dashCooldown:0,dashTime:0,dashActive:false,invulnerable:0});
  let impact;
  for(let i=0;i<30;i++){
    M.step(s,{dashPressed:i===0});
    if(!impact&&enemy.hp<hp)impact={x:p.x,vx:p.vx,active:p.dashActive,time:p.dashTime};
  }
  assert.ok(impact,"expected one valid hit");
  assert.equal(enemy.hp,hp-1);
  assert.equal(s.hits,0);
  if(hp>1){
    assert.equal(impact.vx,0);assert.equal(impact.time,0);assert.equal(impact.active,false);
    assert.ok(dir*(impact.x-x)<=-half-18,"stopped at approach edge");
    assert.ok(dir*(p.x-x)<0,"no passive traversal after impact");
  }else{
    assert.ok(dir*impact.vx>0&&impact.time>0,"lethal hit retains dash");
    assert.ok(dir*(p.x-x)>0,"lethal hit crosses target center");
  }
}
const dashRegions=[
  [1,0,s=>s.enemies[0],e=>M.ENEMIES[e.kind].bodyHalf],
  [2,0,s=>s.lagoon.mobs[0],M.LAGOON.mobHalf],
  [3,0,s=>s.tower.mobs[0],M.TOWER.half],
  [4,3,s=>s.abyss.mobs[0],A.half]
];
for(const [chapter,room,choose,half] of dashRegions)for(const dir of [-1,1])for(const hp of [1,2]){
  test("dash impact: chapter "+chapter+", direction "+dir+", starting HP "+hp,()=>{
    const s=start(chapter,room),e=choose(s);
    const mobs=chapter===1?s.enemies:chapter===2?s.lagoon.mobs:chapter===3?s.tower.mobs:s.abyss.mobs;
    for(const other of mobs)if(other!==e)other.hp=0;
    Object.assign(e,{action:"recover",timer:9,hurt:0,shielded:false,armorBroken:true,dashContactGrace:0});
    dashImpact(s,e,e.x,half(e),e.y-10,dir,hp);
  });
}
for(const hp of [1,2])for(const dir of [-1,1]){
  test("dash impact: Jardineiro, direction "+dir+", starting HP "+hp,()=>{
    const s=start(1,12),b=s.boss;s.entrance=null;
    Object.assign(b,{x:720,action:"recover",timer:2,hurt:0});
    dashImpact(s,b,b.x,57,b.y-M.C.bossHead+7,dir,hp);
  });
  test("dash impact: Axolote, direction "+dir+", starting HP "+hp,()=>{
    const s=start(2,16),b=s.lagoon.axolote;
    Object.assign(b,{action:"recover",timer:2,facing:dir,shield:false,hurt:0});
    dashImpact(s,b,M.LAGOON.axoHeadX(b),84,b.y-M.LAGOON.AXO_HEAD+7,dir,hp);
  });
  test("dash impact: Corvos, direction "+dir+", starting HP "+hp,()=>{
    const s=start(4,12),b=s.abyss.final;
    Object.assign(b,{action:"recover",opening:"dash",awake:true,timer:5,x:1420,y:660,hurt:0,phase:2});
    dashImpact(s,b,b.x,A.FINAL.half,b.y-5,dir,hp);
  });
}
test("dash impact: protected enemies still permit evasive dash without damage",()=>{
  const s=start(1,0),e=s.enemies[0],p=s.player;
  Object.assign(e,{action:"recover",timer:5,hurt:9,x:780});
  Object.assign(p,{x:690,y:650,grounded:false,facing:1,invulnerable:0});
  for(let i=0;i<25;i++)M.step(s,{dashPressed:i===0});
  assert.equal(e.hp,2);assert.ok(p.x>e.x);assert.equal(s.hits,0);
});

test("dash impact: Caranguejo stops on a surviving leg and crosses the fatal core",()=>{
  for(const id of ["front-left","core"]){
    const s=start(3,id==="core"?17:15),b=s.tower.crab;
    Object.assign(b,{action:"recover",timer:3,target:id,arrived:true});
    if(id==="core"){Object.assign(b,{hp:1,action:"coreOpen",shielded:false});for(const l of b.legs)Object.assign(l,{hp:0,broken:2});}
    const g=C.geometry(b),a=g.surfaces[Math.floor(g.surfaces.length/2)],p=s.player,hp=b.hp,center=a.x+a.w/2;
    Object.assign(p,{x:center-55,y:a.y+5,grounded:false,facing:1,vx:0,vy:0,dashCooldown:0,invulnerable:0});
    let impact;
    for(let i=0;i<26;i++){M.step(s,{dashPressed:i===0});if(!impact&&b.hp<hp)impact={vx:p.vx,time:p.dashTime,active:p.dashActive};}
    assert.ok(impact);assert.equal(b.hp,hp-1);assert.equal(s.hits,0);
    if(id==="core"){assert.ok(impact.vx>0&&impact.time>0);assert.ok(p.x>center);}
    else assert.deepEqual(impact,{vx:0,time:0,active:false});
  }
});
