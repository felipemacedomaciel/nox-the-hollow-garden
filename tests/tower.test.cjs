const {test}=require('node:test');const assert=require('node:assert/strict');const M=require('../src/game/model.js');const T=M.TOWER;const driver=require('./helpers/tower-driver.cjs');
const start=i=>{let s=M.teleport(3,i);M.start(s);return s;};
const tick=(s,input={},n=1)=>{for(let i=0;i<n;i++)M.step(s,input);};
const ground=s=>s.tower.floors.find(f=>Math.abs(f.y-s.player.y)<.1&&s.player.x+19>f.x&&s.player.x-19<f.x+f.width);
function climb(s,ids){s.tower.mobs.forEach(e=>{e.hp=0;e.action='death';e.deathTime=1;});const d=driver(M,s,i=>M.step(s,i));for(const id of ids){if(id==='10'&&s.tower.weight)d.charge();d.jumpTo(id);}return d;}
test('complete ascent and gallery with real physics, without teleport between platforms',()=>{let s=start(0);const d=climb(s,T.ROOMS[0].floors.slice(1).map(f=>f.id));assert.ok(d.result.waits>0);assert.ok(s.tower.weight.complete);d.exit();assert.equal(s.tower.room,1);climb(s,['step','balcony','swing','exit']).exit();assert.equal(s.tower.room,2);});
test('fall resets only current room preserving unlocks and resources',()=>{let s=start(0);s.tower.weight.timer=4;s.tower.weight.activated=true;Object.assign(s.player,{x:1200,y:829,grounded:false,vy:500,hp:3,blood:62});s.checkpoint=true;tick(s);assert.equal(s.tower.room,0);assert.equal(s.player.x,155);assert.equal(s.player.hp,3);assert.equal(s.player.blood,62);assert.equal(s.checkpoint,true);assert.equal(s.player.bloodUnlocked,true);assert.equal(s.tower.weight.timer,0);assert.equal(s.tower.weight.activated,false);});
test('doors require real puzzle and future objectives; gallery requires its new mob',()=>{let s=start(0);assert.equal(M.exitOpen(s),false);Object.assign(s.player,{x:1378,y:-1150});tick(s);assert.equal(s.tower.room,0);s.tower.weight.complete=true;s.tower.mobs.forEach(e=>e.hp=0);assert.ok(M.exitOpen(s));s.tower.mobs.push({hp:1});s.tower.puzzles.push({complete:false});assert.equal(M.exitOpen(s),false);s.tower.mobs.at(-1).hp=0;s.tower.puzzles[1].complete=true;assert.ok(M.exitOpen(s));assert.equal(M.exitOpen(start(1)),false);});
test('defeated lagoon boss exit enters tower while preserving resources',()=>{let s=M.teleport(2,16);M.start(s);s.lagoon.axolote.action='defeated';s.lagoon.axolote.hp=0;Object.assign(s.player,{x:1378,y:660,hp:3});tick(s);assert.equal(s.tower,undefined);assert.equal(s.abilityReward.ability,"parry");Object.assign(s.player,{x:1240,y:660,grounded:true});tick(s,{},180);assert.ok(s.player.parryUnlocked);Object.assign(s.player,{x:1378,y:660,grounded:true});tick(s);assert.equal(s.tower?.room,0);assert.equal(s.player.hp,3);});
test('all moving ledges carry player safely; drop from pendulum works',()=>{for(const id of ['03','04','07','13']){let s=start(0),f=s.tower.floors.find(f=>f.id===id);s.tower.mobs.forEach(e=>{e.hp=0;e.action='death';e.deathTime=1;});Object.assign(s.player,{x:f.x+f.width/2,y:f.y,grounded:true,vx:0,vy:0});const offset=s.player.x-f.x;for(let i=0;i<600;i++){tick(s);assert.ok(s.player.grounded,id);assert.ok(Math.abs(s.player.y-f.y)<.01,id);assert.ok(Math.abs(s.player.x-f.x-offset)<.01,id);}if(id==='03'){tick(s,{dropPressed:true});tick(s,{},35);assert.ok(s.player.y>f.y+25);}}});
test('climb remains possible starting with different mechanism timing',()=>{for(const delay of [60,150,240,360,480]){let s=start(0);tick(s,{},delay);climb(s,T.ROOMS[0].floors.slice(1).map(f=>f.id));assert.equal(ground(s).id,'exit');}});
test('opposing pendulums create both unreachable and reachable alignments',()=>{let s=start(0),a=s.tower.floors.find(f=>f.id==='03'),b=s.tower.floors.find(f=>f.id==='04');let min=Infinity,max=-Infinity;for(let i=0;i<530;i++){tick(s);const gap=b.x-a.x-a.width;min=Math.min(min,gap);max=Math.max(max,gap);}assert.ok(max>400);assert.ok(min<55);});
test('pistons have predictable pause, extension and retraction',()=>{const vals=[0,.4,2.4,2.8,4.8].map(t=>T.pistonProgress(t,0));assert.deepEqual(vals,[0,0,1,1,0]);});
test('blood lift cannot be climbed without energy, refills at rest, opens with a real shot, expires and repeats',()=>{let s=start(0);const c=T.COUNTERWEIGHT;let f=s.tower.floors.find(f=>f.id==='10');assert.ok(s.tower.floors.find(f=>f.id==='11').y-f.y<-180);Object.assign(s.player,{x:c.refillX,y:c.refillY,grounded:true,hp:1,extraShield:false,extraShieldCooldown:100,blood:0,facing:1});tick(s,{},300);assert.equal(s.player.blood,100);assert.equal(s.player.hp,1);assert.equal(s.tower.weight.timer,0);tick(s,{shootPressed:true});tick(s,{},90);assert.ok(s.tower.weight.timer>0);assert.ok(f.y<c.lowY);tick(s,{},1000);assert.equal(f.y,c.lowY);assert.equal(s.tower.weight.timer,0);assert.equal(s.tower.weight.complete,false);tick(s,{shootPressed:true});tick(s,{},90);assert.ok(s.tower.weight.timer>0);assert.ok(s.player.hp===1);});
test('walking off the initial ledge produces a natural fall and preserves health',()=>{let s=start(0);const serial=s.tower.resetSerial;s.player.hp=3;s.player.blood=61;for(let i=0;i<360&&s.tower.resetSerial===serial;i++)tick(s,{axis:1});assert.ok(s.tower.resetSerial>serial);assert.equal(s.player.hp,3);assert.equal(s.player.blood,61);assert.equal(s.player.y,660);});
test('guardian signals attack, opens, dismantles once and reassembles',()=>{const s=start(0),e=s.tower.mobs[0];Object.assign(s.player,{x:e.x-120,y:e.y,grounded:false,invulnerable:100});for(let i=0;i<600&&e.action!=='recover';i++)tick(s);assert.equal(e.action,'recover');Object.assign(s.player,{x:e.x,y:e.y-85,previousY:e.y-85,vy:500,vx:0,grounded:false});tick(s);assert.equal(e.hp,1);assert.equal(e.action,'dismantle');const hp=s.player.hp;Object.assign(s.player,{x:e.x,y:e.y,invulnerable:0,vy:0});tick(s,{},60);Object.assign(s.player,{x:200,y:660,grounded:true,vy:0,vx:0});tick(s,{},240);assert.equal(s.player.hp,hp);assert.ok(['down','reassemble'].includes(e.action));Object.assign(s.player,{x:200,y:660,grounded:true,vy:0,vx:0});tick(s,{},200);assert.equal(e.action,'patrol');assert.ok(e.x>=e.minX&&e.x<=e.maxX);});
test('guardian accepts blood and dash only during opening and keeps door closed until defeated',()=>{const s=start(0),e=s.tower.mobs[0];s.tower.weight.complete=true;assert.equal(M.exitOpen(s),false);const overlaps=(x,y,w,h)=>e.x>=x&&e.x<=x+w&&e.y-40>=y&&e.y-40<=y+h;e.action='charge-windup';assert.ok(T.shootMob(s,overlaps));assert.equal(e.hp,2);e.action='recover';assert.ok(T.shootMob(s,overlaps));assert.equal(e.hp,1);assert.equal(e.action,'dismantle');e.action='recover';e.timer=1;e.dashContactGrace=0;Object.assign(s.player,{x:e.x-15,y:e.y,vx:0,vy:0,facing:1,dashCooldown:0,invulnerable:0});const hp=s.player.hp,shield=s.player.extraShield;tick(s,{dashPressed:true});assert.equal(e.hp,0);assert.equal(e.action,'death');assert.equal(s.player.hp,hp);assert.equal(s.player.extraShield,shield);assert.equal(M.exitOpen(s),false);s.tower.mobs.slice(1).forEach(m=>m.hp=0);assert.equal(M.exitOpen(s),true);});
test('guardian stays on its ledge and closed stomps do not hurt it',()=>{const s=start(0),e=s.tower.mobs[0];Object.assign(s.player,{x:100,y:660,invulnerable:100});tick(s,{},4000);assert.ok(e.x>=e.minX&&e.x<=e.maxX);e.action='charge-windup';e.timer=10;Object.assign(s.player,{x:e.x,y:e.y-85,previousY:e.y-85,vy:500,vx:0,grounded:false});tick(s);assert.equal(e.hp,2);assert.ok(s.player.vy<0);});



test('new rooms are connected by traversable routes through all moving platforms',()=>{
  const routes={2:['01','02','03','exit'],4:['01','02','03','04','05','06','07','08','09','10','exit'],5:['01','02','03','04','05','06','07','08','09','exit']};
  for(const [room,ids] of Object.entries(routes)){
    const s=start(+room);s.tower.puzzles.forEach(o=>o.complete=true);
    const d=climb(s,ids);d.exit();assert.equal(s.tower.room,+room+1);
  }
});
test('every new mob attacks after warning and can be wounded only during opening',()=>{
  for(const room of [1,2,4,5]){
    const s=start(room),e=s.tower.mobs[0],hp=e.hp;Object.assign(s.player,{x:e.x-100,y:e.y,grounded:false,invulnerable:100});
    const overlaps=(x,y,w,h)=>e.x>=x&&e.x<=x+w&&e.y-25>=y&&e.y-25<=y+h;assert.ok(T.shootMob(s,overlaps));assert.equal(e.hp,hp);
    for(let i=0;i<360&&e.action!=='recover';i++){Object.assign(s.player,{x:e.x-90,y:e.y,vy:0});tick(s);}
    assert.equal(e.action,'recover',e.kind);assert.ok(T.shootMob(s,overlaps));if(e.echoGuard){assert.equal(e.hp,hp);continue;}assert.equal(e.hp,hp-1);
    assert.ok(T.shootMob(s,overlaps));assert.equal(e.hp,hp-1);
    e.hurt=0;e.action='recover';e.timer=2;Object.assign(s.player,{x:e.x-20,y:e.y,facing:1,vx:0,vy:0,dashCooldown:0,invulnerable:0});const health=s.player.hp;tick(s,{dashPressed:true});assert.equal(e.hp,hp-2);assert.equal(s.player.hp,health);
  }
});
test('plates, seals and refills gate exits and reset safely',()=>{
  let s=start(2);s.tower.mobs.forEach(e=>e.hp=0);assert.equal(M.exitOpen(s),false);
  for(const o of s.tower.puzzles){Object.assign(s.player,{x:o.x,y:o.y,vx:0,vy:0,grounded:true});tick(s,{},85);assert.ok(o.complete);}assert.ok(M.exitOpen(s));
  s=start(4);s.tower.mobs.forEach(e=>e.hp=0);
  for(const o of s.tower.puzzles){
    Object.assign(s.player,{x:o.refillX,y:o.refillY,vx:0,vy:0,grounded:true,blood:0});tick(s,{},300);assert.equal(s.player.blood,100);
    Object.assign(s.player,{x:o.x-72,y:o.y+35,vx:0,vy:0,grounded:false,facing:1,spitCooldown:0});tick(s,{shootPressed:true});tick(s,{},50);assert.ok(o.complete,'seal at '+o.x);
  }assert.ok(M.exitOpen(s));
});
test('pressure plate raises a physical lift and seal unlocks a stopped piston',()=>{
  let s=start(2),q=s.tower,lift=q.floors.find(f=>f.kind==='sealLift');tick(s,{},250);assert.equal(lift.y,660);
  q.mobs.forEach(e=>{e.hp=0;e.action='death';e.deathTime=1;});const plate=q.puzzles[1];Object.assign(s.player,{x:plate.x,y:plate.y,grounded:true,vx:0,vy:0});tick(s,{},85);assert.ok(plate.complete);tick(s,{},150);assert.equal(lift.y,545);
  s=start(4);q=s.tower;const f=q.floors.find(f=>f.objective===0);tick(s,{},250);assert.equal(f.x,f.homeX);const seal=q.puzzles[0];assert.ok(T.shoot(s,(x,y,w,h)=>seal.x>=x&&seal.x<x+w&&seal.y>=y&&seal.y<y+h));tick(s,{},220);assert.ok(f.x<f.homeX);
});

test('guardians recur on reachable fixed ledges and patrol is stompable with yellow opening',()=>{
  let count=0,rooms=0;
  for(let room=0;room<T.ROOMS.length;room++){
    const s=start(room),guards=s.tower.mobs.filter(e=>e.kind==='guardiao-desmontado');if(guards.length)rooms++;count+=guards.length;
    for(const e of guards){
      const support=s.tower.floors.find(f=>f.kind==='stone'&&f.y===e.y&&f.x+30<=e.minX&&f.x+f.width-30>=e.maxX);assert.ok(support,'room '+room);
      assert.ok(T.mobOpen(e));e.action='charge-windup';assert.equal(T.mobOpen(e),false);e.action='patrol';e.timer=5;
      Object.assign(s.player,{x:e.x,y:e.y-85,previousY:e.y-85,vy:500,vx:0,grounded:false,invulnerable:100});tick(s);assert.equal(e.hp,1);assert.equal(e.action,'dismantle');assert.equal(T.mobOpen(e),false);
      assert.equal(M.exitOpen(s),false);
    }
  }
  assert.equal(count,8);assert.equal(rooms,7);
});

test('all 15 preliminary rooms connect through four refuges, then enter the boss',()=>{
  const routes={6:['01','02','03','04','exit'],7:['01','03','exit'],9:['01','02','03','exit'],10:['01','02','03','04','05','06','07','08','exit'],11:['01','02','03','04','05','06','07','08','09','exit'],13:['01','02','03','exit']};
  assert.equal(T.ROOMS.length,18);
  assert.deepEqual(T.ROOMS.flatMap((r,i)=>r.checkpoint?[i]:[]),[3,8,12,14]);
  for(const [room,ids] of Object.entries(routes)){
    let s=start(+room);s.tower.puzzles.forEach(o=>o.complete=true);
    const d=climb(s,ids);d.exit();assert.equal(s.tower.room,+room+1);
  }
  for(const i of [3,8,12,14]){
    const s=start(i);assert.equal(s.tower.mobs.length,0);assert.equal(s.tower.puzzles.length,0);assert.ok(T.exitOpen(s));
    for(let j=0;j<600&&s.mode==='playing'&&s.tower.room===i;j++)tick(s,{axis:1});
    assert.equal(s.tower.room,i+1);
  }
});
const target=(e)=>(x,y,w,h)=>e.x>=x&&e.x<=x+w&&e.y-T.height(e)/2>=y&&e.y-T.height(e)/2<=y+h;
test('ghost emits two spectral waves, then accepts damage only in recovery',()=>{
  const s=start(6),e=s.tower.mobs.find(m=>m.kind==='sino-fantasma');const damage=()=>false,restore=()=>{},dash=()=>false;
  s.player.x=e.x-100;s.player.y=e.y;
  for(let i=0;i<260&&e.action!=='recover';i++)T.updateMobs(s,1/120,damage,restore,dash);
  assert.equal(e.action,'recover');assert.equal(s.tower.shots.filter(z=>z.kind==='spectral').length,2);
  assert.ok(T.shootMob(s,target(e)));assert.equal(e.hp,1);assert.equal(T.mobOpen(e),false);
});
test('mimic reveals before contact, only blood breaks aura, and refill prevents softlock',()=>{
  const s=start(7),e=s.tower.mobs[0];Object.assign(s.player,{x:e.x-110,y:e.y,grounded:true});tick(s);
  assert.equal(e.action,'transform');assert.equal(T.shootMob(s,target(e)),false);
  tick(s,{},110);assert.ok(e.shielded);assert.equal(T.mobOpen(e),false);
  assert.ok(T.shootMob(s,target(e)));assert.equal(e.shielded,false);assert.equal(e.hp,3);assert.ok(T.mobOpen(e));
  assert.ok(T.shootMob(s,target(e)));assert.equal(e.hp,2);
  Object.assign(s.player,{x:235,y:660,blood:0,grounded:true,vx:0,vy:0});tick(s,{},270);assert.equal(s.player.blood,100);
});
test('knight cycles charge, jump and shockwave, armor needs blood and all five hits unlock exit',()=>{
  const s=start(9),e=T.miniBoss(s),seen=new Set();let shock=false;
  assert.equal(e.hp,5);assert.equal(T.exitOpen(s),false);
  s.player.x=550;s.player.y=550;
  for(let i=0;i<2400;i++){T.updateMobs(s,1/120,()=>false,()=>{},()=>false);seen.add(e.action);shock ||= s.tower.shots.some(z=>z.kind==='shock');}
  assert.ok(seen.has('charge')&&seen.has('jump')&&seen.has('hammer'));assert.ok(shock);
  e.action='recover';e.timer=2;assert.equal(T.mobOpen(e),false);
  assert.ok(T.shootMob(s,target(e)));assert.equal(e.hp,5);assert.equal(e.shielded,false);
  for(let i=0;i<5;i++){e.action='recover';e.hurt=0;assert.ok(T.shootMob(s,target(e)));}
  assert.equal(e.hp,0);assert.equal(T.exitOpen(s),false);tick(s,{},110);assert.equal(T.exitOpen(s),true);
});
test('executioner alternates hook, vertical, dive and caught openings, six hits defeat it',()=>{
  const s=start(13),e=T.miniBoss(s),seen=new Set();s.player.x=720;s.player.y=660;
  for(let i=0;i<2400;i++){T.updateMobs(s,1/120,()=>false,()=>{},()=>false);seen.add(e.action);}
  for(const name of ['whip','vertical','dive','caught','up'])assert.ok(seen.has(name),name);
  assert.equal(e.hp,6);
  for(let i=0;i<6;i++){e.action='caught';e.hurt=0;assert.ok(T.mobOpen(e));assert.ok(T.shootMob(s,target(e)));}
  assert.equal(e.hp,0);tick(s,{},110);assert.ok(T.exitOpen(s));
});
test('rest room restores resources, leaves no fake boss',()=>{
 const s=start(13);Object.assign(s.player,{hp:1,blood:1,extraShield:false});T.enter(s,14);
 assert.equal(s.player.hp,5);assert.equal(s.player.blood,100);assert.equal(s.player.extraShield,true);assert.equal(T.miniBoss(s),undefined);
});


test('checkpoints restore full resources, save only when reached, and survive retry after a lethal collision',()=>{
  for(const [room,saved] of [[0,0],[2,0],[4,3],[7,3],[9,8],[10,8],[11,8],[13,12]]){
    const s=start(room);assert.equal(s.towerCheckpoint,saved);
    const e=s.tower.mobs[0];e.action='recover';e.timer=4;e.dashContactGrace=0;e.shielded=false;
    Object.assign(s.player,{x:e.x,y:e.y,previousY:e.y,hp:1,extraShield:false,extraShieldCooldown:20,blood:0,invulnerable:0,vx:0,vy:0,grounded:false});
    s.lagoonCheckpoint=14; s.campaign=true;
    tick(s);assert.equal(s.mode,'lost',room);
    const next=M.retry(s);M.start(next);
    assert.equal(next.tower.room,saved);assert.equal(next.towerCheckpoint,saved);
    assert.equal(next.player.hp,M.C.playerHP);assert.equal(next.player.extraShield,true);assert.equal(next.player.blood,M.BLOOD.max);
    assert.equal(next.player.bloodUnlocked,true);assert.equal(next.lagoonCheckpoint,14);assert.equal(next.campaign,true);
    assert.equal(next.tower.resetSerial,s.tower.resetSerial+1);
  }
});
test('natural entry activates checkpoint, later combat and local falls do not move it',()=>{
  const s=start(2);assert.equal(s.towerCheckpoint,0);s.player.hp=2;s.player.extraShield=false;s.player.blood=11;
  s.tower.mobs.forEach(m=>{m.hp=0;m.action='death';});s.tower.puzzles.forEach(o=>o.complete=true);
  Object.assign(s.player,{x:1378,y:T.ROOMS[2].exit.y,grounded:true});tick(s);
  assert.equal(s.tower.room,3);assert.equal(s.towerCheckpoint,3);assert.equal(s.player.hp,5);assert.equal(s.player.blood,100);assert.ok(s.player.extraShield);assert.ok(s.events.some(e=>e.type==='towerCheckpoint'));
  for(let i=0;i<600&&s.tower.room===3;i++)tick(s,{axis:1});assert.equal(s.tower.room,4);
  Object.assign(s.player,{hp:3,blood:52,x:1200,y:829,grounded:false,vy:500});tick(s);assert.equal(s.tower.room,4);assert.equal(s.towerCheckpoint,3);assert.equal(s.player.hp,3);assert.equal(s.player.blood,52);
  const next=M.retry(s);assert.equal(next.tower.room,3);assert.equal(next.player.hp,5);
});


test("queda preserva mobs derrotados na mesma sala", () => {
  const s = M.teleport(3, 1); M.start(s);
  assert.ok(s.tower.mobs.length);
  s.tower.mobs[0].hp = 0;
  s.player.y = 831;
  M.step(s);
  assert.equal(s.tower.mobs[0].hp, 0);
  assert.equal(s.tower.mobs[0].action, "death");
});

test('three campanario guards require their own real reflected shot, remain closed to blood and repeat',()=>{
  for(const room of [2,4,10]){
    const s=start(room),q=s.tower,e=q.mobs.find(m=>m.echoGuard),hp=e.hp;
    const f=q.floors.find(f=>f.y===e.y&&e.x>=f.x&&e.x<=f.x+f.width);
    assert.ok(f,'supported '+room);
    // Enter the actual encounter on its support, then drive exclusively via inputs.
    const dir=e.x-f.x>f.width/2?-1:1;
    Object.assign(s.player,{x:e.x+dir*95,y:f.y,previousY:f.y,grounded:true,vx:0,vy:0,facing:-dir,blood:0,invulnerable:100});
    const overlaps=(x,y,w,h)=>e.x>=x&&e.x<=x+w&&e.y-25>=y&&e.y-25<=y+h;
    assert.ok(T.shootMob(s,overlaps));assert.equal(e.hp,hp);assert.ok(!T.mobOpen(e));
    let misses=0,breaks=0,parries=0,spawned=new Set();
    for(let i=0;i<1300&&e.echoGuard;i++){
      const p=s.player;
      const fire=q.shots.find(z=>z.resonant&&z.source===q.mobs.indexOf(e)&&!z.reflected);
      if(fire){spawned.add(fire);if(spawned.size===1)misses++;}
      tick(s,{parryPressed:spawned.size>=2&&!!fire&&Math.hypot((fire.x-p.x)/58,(fire.y-(p.y-42))/57)<1.5&&p.parryCooldown<=0});
      breaks+=s.events.filter(z=>z.type==='parryGuardBreak').length;
      parries+=s.events.filter(z=>z.type==='parrySuccess').length;
    }
    assert.ok(misses>0&&spawned.size>=2,'retry emitted '+room);
    assert.equal(e.echoGuard,false,'real returned shot opens '+room);
    assert.equal(breaks,1);assert.ok(parries>=1);assert.ok(s.player.blood>=15,'no blood required');assert.ok(T.mobOpen(e));
    assert.ok(T.shootMob(s,overlaps));assert.equal(e.hp,hp-1);
  }
});


test('late ghost alternates aimed and horizontal signals, rather than repeating one attack',()=>{
 const s=start(11),e=s.tower.mobs.find(m=>m.kind==='sino-fantasma'),damage=()=>false;
 s.player.x=e.x-100;s.player.y=e.y+90;
 const patterns=new Set();
 for(let i=0;i<1600;i++){
  T.updateMobs(s,1/120,damage,()=>{},()=>false);
  if(e.action==='windup')patterns.add(e.attackType);
  if(patterns.size===2)break;
 }
 assert.deepEqual([...patterns],['aimed','wave']);
});
test('sweeping weaver locks its diagonal attack point, then arrives and recovers',()=>{
 const s=start(5),e=s.tower.mobs.find(m=>m.pattern==='sweep');
 s.player.x=e.x+130;s.player.y=e.y+75;
 for(let i=0;i<260&&e.action!=='windup';i++)T.updateMobs(s,1/120,()=>false,()=>{},()=>false);
 assert.equal(e.action,'windup');
 const targetX=e.targetX,from=e.x;assert.ok(Math.abs(targetX-from)>40);
 s.player.x=e.x-100;
 for(let i=0;i<360&&e.action!=='recover';i++)T.updateMobs(s,1/120,()=>false,()=>{},()=>false);
 assert.equal(e.action,'recover');assert.equal(e.x,targetX);assert.ok(T.mobOpen(e));
});
