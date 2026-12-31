"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),M=require("../src/game/model");
test("dash travels 20 percent less without changing protection window; blood is 15 percent faster",()=>{
  assert.equal(M.C.dashSpeed,880);assert.equal(M.C.dashDuration,.2);assert.equal(M.BLOOD.speed,828);
  const s=M.create();M.start(s);const start=s.player.x;
  M.step(s,{dashPressed:true});let frames=1;
  while(s.player.dashTime>0){M.step(s);frames++;}
  assert.ok(Math.abs((s.player.x-start)/(1100*frames/120)-.8)<.0001);
});
test("garden body and stomp widths distinguish small moth and armored jailer",()=>{
  assert.equal(M.ENEMIES.broto.stompHalf,43);
  assert.ok(M.ENEMIES.mariposa.bodyHalf<M.ENEMIES.broto.bodyHalf);
  assert.ok(M.ENEMIES.carcereiro.bodyHalf>M.ENEMIES.broto.bodyHalf);
  assert.ok(M.ENEMIES.larva.bodyHalf>M.ENEMIES.fungo.bodyHalf);
});
test("fungus indicator matches reachable landing and does not home",()=>{
  const s=M.teleport(1,4);M.start(s);const e=s.enemies[0];
  e.timer=0;s.player.x=e.x-600;s.player.invulnerable=99;M.step(s);assert.equal(e.action,"windup");
  const target=e.targetX;assert.ok(Math.abs(e.x-target)<=203.5);
  s.player.x=1300;
  for(let i=0;i<300&&e.action!=="recover";i++)M.step(s);
  assert.equal(e.action,"recover");assert.ok(Math.abs(e.x-target)<6,JSON.stringify({x:e.x,target}));
});
test("moth retains facing and locked aim during shot",()=>{
  const s=M.teleport(1,1);M.start(s);const e=s.enemies[0];s.player.x=e.x-90;s.player.invulnerable=99;e.timer=0;M.step(s);
  assert.equal(e.action,"shoot");const f=e.facing,aim=e.aimX;s.player.x=e.x+120;
  for(let i=0;i<30;i++)M.step(s);
  assert.equal(e.facing,f);assert.equal(e.aimX,aim);
});
test("recovery hitboxes align to the actual shorter art",()=>{
  assert.equal(M.LAGOON.mobHeight({kind:"spore-bat",action:"recover"}),43);
  assert.equal(M.TOWER.height({kind:"mimico-do-campanario",action:"recover"}),101);
  assert.equal(M.TOWER.height({kind:"cavaleiro-do-bronze",action:"recover"}),116);
  assert.equal(M.TOWER.half({kind:"guardiao-desmontado",action:"patrol"}),25);
  assert.equal(M.LAGOON.axoHeadX({x:700,facing:1}),745);
  assert.equal(M.LAGOON.axoHeadX({x:700,facing:-1}),655);
});
test("twelve combat effects are present as transparent PNGs",()=>{
  for(const name of ["open","closed","aura","arrow","dash","slash","wave","impact","water-shot","spore-shot","blood-shot","dagger-shot"]){
    const b=fs.readFileSync(path.join(__dirname,"../assets/habilidades/combate-v3",name+".png"));
    assert.equal(b.toString("ascii",1,4),"PNG");assert.equal(b[25],6);
  }
});

test("twelve simple original-style interactive sprites are transparent PNGs",()=>{
 for(const name of ["bulb-closed","bulb-open","crystal","checkpoint","crate","plate","reservoir","receiver","bubble","valve","target","ribbon"]){
  const b=fs.readFileSync(path.join(__dirname,"../assets/cenarios/mecanismos-v3",name+".png"));assert.equal(b.toString("ascii",1,4),"PNG");assert.equal(b[25],6);
 }
});

test("V3 and V4 archives remain; refined V3 loads while approved dash and original blood frames remain",()=>{
 const root=path.resolve(__dirname,"..");
 for(const [folder,names] of [["assets/habilidades/combate-v4",["open","closed","aura","arrow","slash","wave","impact","water-shot","spore-shot","dagger-shot"]],["assets/cenarios/mecanismos-v4",["bulb-closed","bulb-open","crystal","checkpoint","crate","plate","reservoir","receiver","bubble","valve","target","ribbon"]],["assets/habilidades/combate-v2",["dash"]]]){for(const n of names){const b=fs.readFileSync(path.join(root,folder,n+".png"));assert.equal(b.toString("ascii",1,4),"PNG");assert.equal(b[25],6);}}
 const combat=fs.readFileSync(path.join(root,"src/render/combat.js"),"utf8"),blood=fs.readFileSync(path.join(root,"src/render/blood.js"),"utf8");assert.ok(combat.includes('name==="dash"?"2":"3"'));assert.ok(blood.includes("setScale(0.32*root.NoxMobileArt.factor(seq.frames[frame].key))"));assert.ok(!blood.includes("blood-projectile-cartoon"));
});

test("sentinel armor breaking in the air preserves landing and exposes on ground (core and body)",()=>{
 for(const hit of ["core","body"]){const s=M.teleport(2,8);M.start(s);const e=s.lagoon.mobs[0];s.player.x=700;s.player.y=660;s.player.invulnerable=99;e.timer=0;
  for(let i=0;i<600&&!(e.action==="leap"&&e.age>.3);i++)M.step(s);assert.equal(e.action,"leap");assert.notEqual(e.y,e.jumpY);
  let x=hit==="core"?e.x+e.facing*35:e.x,y=hit==="core"?e.y-50:e.y-95;const point=(l,t,w,h)=>x>=l&&x<=l+w&&y>=t&&y<=t+h;
  assert(M.LAGOON.shootMob(s,point,{x,y}));assert.equal(e.armorBroken,true);assert.equal(e.action,"leap");
  s.player.x=1280;for(let i=0;i<400&&e.action==="leap";i++)M.step(s);assert.equal(e.action,"recover");assert.equal(e.y,e.jumpY);assert(s.lagoon.surfaces.some(f=>f.y===e.y&&e.x>=f.x&&e.x<=f.x+f.width));assert(M.LAGOON.mobOpen(e));
 }
});
test("carcereiro aligns facing and locked dagger aim even when player crosses during defense",()=>{
 const s=M.teleport(1,7);M.start(s);let e=s.enemies[0];s.player.x=e.x-90;s.player.invulnerable=99;e.timer=0;M.step(s);assert.equal(e.action,"defend");assert.equal(e.facing,-1);
 s.player.x=e.x+120;for(let i=0;i<130&&e.action!=="throw";i++)M.step(s);assert.equal(e.action,"throw");assert.equal(e.facing,1);assert(e.aimX>0);const aim=e.aimX;
 s.player.x=e.x-200;for(let i=0;i<48;i++)M.step(s);assert.equal(e.facing,1);assert.equal(e.aimX,aim);assert(s.projectiles.some(q=>q.kind==="dagger"&&q.vx>0));
});
