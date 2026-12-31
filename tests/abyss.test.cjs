const {test}=require("node:test"),assert=require("node:assert/strict"),M=require("../src/game/model"),driver=require("./helpers/abyss-driver.cjs");
const A=M.ABYSS;
const create=(i=0)=>{const s=M.teleport(4,i);M.start(s);return s;};
test("eight large gameplay rooms, four separate refuges, final cathedral and seven creature types",()=>{
  assert.equal(A.ROOMS.filter(r=>!r.checkpoint&&!r.threshold).length,8);
  assert.equal(A.ROOMS.filter(r=>r.checkpoint).length,4);
  assert.equal(A.ROOMS.filter(r=>r.threshold).length,1);
  assert.equal(Object.keys(A.E).length,7);
  assert.equal(Object.values(A.E).filter(e=>e.mini).length,2);
  for(const r of A.ROOMS){
    if(r.checkpoint){assert.ok(r.bonfire);assert.equal(r.mobs.length,0);assert.equal(r.jets.length,0);assert.equal(r.rocks.length,0);}
    else if(!r.threshold)assert.ok(r.width>=3300);
    for(const spawn of r.mobs){assert.ok(A.E[spawn.kind]);const f=r.floors[spawn.floorIndex];assert.equal(f.kind,"stone");assert.ok(spawn.x>=f.x&&spawn.x<=f.x+f.width);}
  }
});
test("all eight rooms and checkpoints traversable using only ordinary movement, jump, dash and shoot inputs",()=>{
  const s=create(),seen=[],defeated=[],events=new Set();let last={};
  const d=driver(s,M,i=>{M.step(s,{axis:i.axis||0,jumpPressed:i.jump&&!last.jump,jumpReleased:!i.jump&&last.jump,shootPressed:i.shoot&&!last.shoot,dashPressed:i.dash&&!last.dash,parryPressed:i.parry&&!last.parry});last=i;
    for(const e of s.events){events.add(e.type);if(e.type==="abyssMiniDefeated")defeated.push(e.name);}});
  for(let j=0;j<A.ROOMS.length;j++){assert.equal(s.abyss.room,j);seen.push(A.ROOMS[j].name);d.room(j);}
  const result=d.result();
  assert.equal(seen.length,13);assert.equal(result.room,12);assert.equal(result.complete,true);assert.equal(result.mode,"playing");
  assert.equal(result.defeated,29);assert.ok(result.parries>=4);assert.equal(result.guardBreaks,4);assert.ok(result.doubles>=15);assert.equal(result.airKills,2);assert.equal(result.jetVaults,2);assert.equal(defeated.length,2);assert.ok(result.jumps>=50);assert.ok(result.dashes>=3);assert.ok(result.shots>=2);
  assert.equal(s.player.hp,5);assert.equal(s.boss.hp,0);assert.equal(s.abyss.mobs.length,0);assert.equal(events.has("won"),false);
  assert.ok(events.has("abyssShieldBreak"));assert.ok(events.has("abyssSolved"));assert.ok(events.has("abyssPlate"));assert.ok(events.has("abyssPlateSolved"));assert.ok(events.has("abyssComplete"));
});
test("lava consumes extra shield, preserves solved objective, and entrance fallback works",()=>{
  const s=create(1);s.player.extraShield=true;s.abyss.seal.complete=true;s.player.y=A.LAVA;M.step(s);
  assert.equal(s.player.extraShield,false);assert.equal(s.abyss.seal.complete,true);assert.equal(s.player.y,660);
  s.player.hp=1;s.player.y=A.LAVA;M.step(s);assert.equal(s.mode,"lost");
  const r=M.retry(s);assert.equal(r.abyss.room,0);assert.equal(r.player.hp,5);
});
test("dedicated refuge restores all resources, retry returns to newest refuge",()=>{
  const s=create(4);s.player.hp=2;s.player.blood=20;s.player.extraShield=false;A.enter(s,5);
  assert.equal(s.abyssCheckpoint,5);assert.equal(s.player.hp,5);assert.equal(s.player.blood,100);assert.equal(s.player.extraShield,true);
  A.enter(s,6);s.player.hp=1;s.player.extraShield=false;s.player.extraShieldCooldown=2;s.player.y=A.LAVA;M.step(s);assert.equal(s.mode,"lost");
  const r=M.retry(s);assert.equal(r.abyss.room,5);assert.equal(r.player.hp,5);assert.equal(r.player.blood,100);
  const tele=create(10);assert.equal(tele.abyssCheckpoint,8);
});
test("refill works from zero and seal only responds to projectile",()=>{
  const s=create(1);for(const e of s.abyss.mobs)e.hp=0;Object.assign(s.player,{x:1950,y:640,grounded:true,blood:0});for(let i=0;i<180;i++)M.step(s);
  assert.equal(s.player.blood,26);assert.equal(s.abyss.seal.timer,0);M.step(s,{shootPressed:true});for(let i=0;i<110;i++)M.step(s);
  assert.ok(s.abyss.seal.timer>0);assert.equal(s.abyss.seal.complete,false);
  const jet=s.abyss.jets[s.abyss.seal.jetIndex];assert.equal(jet.state,"disabled");assert.ok(jet.x>s.abyss.seal.x&&jet.x<s.abyss.seal.crossX);
});
test("jet only damages while active, fragile platform restores, and locked door requires crossing",()=>{
  const s=create(1),q=s.abyss,j=q.jets[0];q.time=0;Object.assign(s.player,{x:j.x,y:650,grounded:false,invulnerable:0});M.step(s);
  assert.equal(s.hits,0);q.time=j.activeAt+.3-j.phase;M.step(s);assert.equal(j.state,"active");assert.equal(s.hits,1);
  const f=q.floors[1];f.broken=.01;A.before(s,.02);assert.equal(f.broken,0);
  assert.equal(A.exitOpen(s),false);q.seal.complete=true;assert.equal(A.exitOpen(s),false);for(const e of q.mobs)e.hp=0;assert.equal(A.exitOpen(s),true);
});
test("completed crab exit routes campaign into the first large Abyss room",()=>{
  const s=M.teleport(3,M.TOWER.ROOMS.length-1);M.start(s);Object.assign(s.tower.crab,{action:"defeated",hp:0,complete:true,deathTime:5});Object.assign(s.player,{x:1375,y:660,grounded:true,vx:0,vy:0});M.step(s,{axis:1});assert.equal(s.abyss,undefined);assert.equal(s.abilityReward.ability,"doubleJump");
  Object.assign(s.player,{x:1240,y:660,grounded:true});for(let i=0;i<180;i++)M.step(s);assert.equal(s.player.doubleJumpUnlocked,true);
  Object.assign(s.player,{x:1375,y:660,grounded:true});M.step(s,{axis:1});
  assert.equal(s.abyss.room,0);assert.equal(s.mode,"playing");assert.equal(s.tower,null);assert.equal(s.player.hp,5);
});
test("wide gap cannot be cleared by a normal jump but dash reaches it",()=>{
  const setup=()=>{const s=create(0);for(const e of s.abyss.mobs)e.hp=0;Object.assign(s.player,{x:2805,y:600,previousY:600,vx:340,vy:0,grounded:true,invulnerable:5});return s;};
  const normal=setup();for(let i=0;i<160;i++)M.step(normal,{axis:1,jumpPressed:i===0});assert.ok(normal.hits>0);
  const dash=setup();for(let i=0;i<160&&dash.abyss.room===0;i++)M.step(dash,{axis:1,jumpPressed:i===0,dashPressed:i===15});assert.equal(dash.abyss.room,1);assert.equal(dash.hits,0);
});
const examples=Object.keys(A.E).map(kind=>[kind,A.ROOMS.findIndex(r=>r.mobs.some(m=>m.kind===kind))]);
for(const [kind,idx] of examples){
  const prepare=(shielded=false) =>{const s=create(idx),e=s.abyss.mobs.find(e=>e.kind===kind);for(const o of s.abyss.mobs)if(o!==e){o.hp=0;o.action="death";}
    Object.assign(e,{y:e.homeY,action:"recover",timer:9,hurt:0,shielded,echoWard:false,dashContactGrace:0});
    return [s,e];};
  test(kind+" opens to stomp, dash and blood without contact damage on successful hit",()=>{
    {const [s,e]=prepare(),hp=e.hp;Object.assign(s.player,{x:e.x,y:e.y-A.height(e)-3,vy:530,grounded:false,invulnerable:0});M.step(s);assert.equal(e.hp,hp-1);assert.equal(s.player.hp,5);assert.ok(s.player.vy<0);}
    {const [s,e]=prepare(),hp=e.hp,p=s.player;Object.assign(p,{x:e.x-A.half(e)-62,y:e.y,vy:0,grounded:true,facing:1,invulnerable:0});for(let n=0;n<31;n++)M.step(s,{axis:1,dashPressed:n===0});assert.equal(e.hp,hp-1);assert.equal(p.hp,5);assert.equal(s.hits,0);}
    {const [s,e]=prepare(),hp=e.hp,p=s.player;Object.assign(p,{x:e.x-145,y:e.y,grounded:true,facing:1});for(let n=0;n<70;n++)M.step(s,{shootPressed:n===0});assert.equal(e.hp,hp-1);}
  });
  test(kind+" cannot be hurt outside its opening and attacks are contained in its arena",()=>{
    const [s,e]=prepare();e.action="idle";e.timer=2;const hp=e.hp,p=s.player;Object.assign(p,{x:e.x-A.half(e)-62,y:e.y,grounded:true,facing:1});
    for(let n=0;n<27;n++)M.step(s,{axis:1,dashPressed:n===0});assert.equal(e.hp,hp);
    p.x=e.x-150;p.y=e.homeY;p.invulnerable=100;e.timer=0;
    for(let n=0;n<1100;n++){M.step(s);assert.ok(e.x>=e.minX-1e-6&&e.x<=e.maxX+1e-6);assert.ok(e.y<=e.homeY+1e-6);assert.ok(Number.isFinite(e.x)&&Number.isFinite(e.y));}
  });
}
test("obsidian protection only breaks with blood, then opens normally",()=>{
  const s=create(4),e=s.abyss.mobs[0],p=s.player;
  Object.assign(e,{action:"recover",timer:9,hurt:0});assert.equal(e.shielded,true);
  Object.assign(p,{x:e.x-A.half(e)-60,y:e.y,grounded:true,facing:1});
  const hp=e.hp;for(let i=0;i<27;i++)M.step(s,{axis:1,dashPressed:i===0});assert.equal(e.hp,hp);assert.equal(e.shielded,true);
  Object.assign(p,{x:e.x-180,y:e.homeY,grounded:true,vy:0,vx:0,dashTime:0,dashActive:false,facing:1});
  for(let i=0;i<75;i++)M.step(s,{shootPressed:i===0});assert.equal(e.shielded,false);assert.equal(e.hp,hp);assert.equal(A.mobOpen(e),true);
  for(let i=0;i<80;i++)M.step(s,{shootPressed:i===0});assert.equal(e.hp,hp-1);
});
test("doors require all mobs to be defeated, and cathedral triggers the final duel without false victory",()=>{
  const s=create(4),r=A.ROOMS[4];Object.assign(s.player,{x:r.width-62,y:660,grounded:true});
  M.step(s);assert.equal(A.exitOpen(s),false);assert.equal(s.abyss.room,4);assert.ok(s.player.x<r.width-175);
  for(const e of s.abyss.mobs)e.hp=0;
  for(let i=0;i<120&&s.abyss.room===4;i++)M.step(s,{axis:1});assert.equal(s.abyss.room,5);
  const fin=create(12),r2=A.ROOMS[12];assert.equal(fin.boss.hp,0);assert.equal(fin.abyss.mobs.length,0);
  Object.assign(fin.player,{x:r2.width-62,y:660,grounded:true});M.step(fin,{axis:1});
  assert.equal(fin.abyss.complete,true);assert.ok(fin.player.x<r2.width-230);assert.equal(fin.mode,"playing");assert.ok(fin.events.some(e=>e.type==="abyssComplete"));assert.equal(A.exitOpen(fin),false);assert.equal(fin.abyss.final.awake,true);assert.equal(fin.abyss.final.hp,A.FINAL.maxHP);
});

test("pressure plate requires sustained real contact, suppresses two jets temporarily, and crossing permanently resolves it",()=>{
  const s=create(7),q=s.abyss,z=q.plate,p=s.player;for(const e of q.mobs)e.hp=0;
  Object.assign(p,{x:z.x,y:z.y-95,grounded:false,vy:0});M.step(s);assert.equal(z.timer,0);
  Object.assign(p,{x:z.x,y:z.y,grounded:true,vy:0});for(let i=0;i<60;i++)M.step(s);assert.ok(z.timer>5.8);
  for(const i of z.jetIndices)assert.equal(q.jets[i].state,"disabled");assert.equal(z.complete,false);assert.equal(A.exitOpen(s),false);
  Object.assign(p,{x:z.crossX+20,y:660,grounded:true,vy:0});M.step(s);assert.equal(z.complete,true);assert.equal(A.exitOpen(s),true);
  z.timer=0;M.step(s);for(const i of z.jetIndices)assert.equal(q.jets[i].state,"disabled");
});


test("every large-room gap remains traversable in both directions with jump, double jump or dash",()=>{
  for(let room=0;room<A.ROOMS.length;room++){
    const r=A.ROOMS[room];if(r.checkpoint||r.threshold)continue;
    for(let n=0;n<r.floors.length-1;n++)for(const dir of [1,-1]){
      const f=r.floors[dir>0?n:n+1],g=r.floors[dir>0?n+1:n];let success=false;
      // Isolated geometry regression: real physics, without timed hazards or enemies.
      for(const dashFrame of [-1,0,5,10,15,20,25,30,35,40,45]){
        const s=create(room);s.abyss.jets=[];s.abyss.rocks=[];s.abyss.mobs=[];const p=s.player;
        Object.assign(p,{x:dir>0?f.x+f.width-30:f.x+30,y:f.y,previousY:f.y,vx:dir*340,vy:0,grounded:true,coyote:.11,facing:dir,invulnerable:100});
        for(let k=0;k<180;k++){
          const target=dir>0?g.x+55:g.x+g.width-55;
          M.step(s,{axis:dir*(target-p.x)>0?dir:0,jumpPressed:k===0||f.y-g.y>155&&k===46,jumpReleased:k===98,dashPressed:k===dashFrame});
          if(s.abyss.room!==room||s.hits)break;
          if(k>5&&p.grounded&&p.x>=g.x-18&&p.x<=g.x+g.width+18&&Math.abs(p.y-g.y)<1){success=true;break;}
        }
        if(success)break;
      }
      assert.ok(success,r.name+" gap "+n+" direction "+dir);
    }
  }
});
test("both minibosses can be stomped from their arena's ground with an actual jump",()=>{
  for(const [kind,idx] of examples.filter(([kind])=>A.E[kind].mini)){
    const s=create(idx),e=s.abyss.mobs.find(e=>e.kind===kind),p=s.player;for(const o of s.abyss.mobs)if(o!==e)o.hp=0;
    Object.assign(e,{y:e.homeY,action:"recover",timer:9,hurt:0,shielded:false});
    const hp=e.hp;Object.assign(p,{x:e.x-100,y:e.homeY,previousY:e.homeY,grounded:true,coyote:.11,vy:0,vx:0,facing:1,invulnerable:0});
    for(let n=0;n<130&&e.hp===hp;n++)M.step(s,{axis:p.x<e.x-6?1:0,jumpPressed:n===0,jumpReleased:n===75});
    assert.equal(e.hp,hp-1,kind+" actual jump");assert.equal(s.hits,0);
  }
});
test("Verme de Lava locks its warning target before burrow and cannot home onto a moving player",()=>{
  const s=create(6),e=s.abyss.mobs.find(e=>e.kind==="lava-worm"),p=s.player;for(const m of s.abyss.mobs)if(m!==e)m.hp=0;
  Object.assign(p,{x:e.x-90,y:e.homeY,grounded:true,invulnerable:10});e.timer=0;M.step(s);assert.equal(e.action,"burrow");const locked=e.targetX;
  p.x=e.x+130;
  for(let i=0;i<90&&e.action==="burrow";i++)M.step(s);
  assert.equal(e.action,"windup");assert.equal(e.targetX,locked);
  for(let i=0;i<300&&e.action!=="recover";i++)M.step(s);
  assert.equal(e.action,"recover");assert.ok(Math.abs(e.x-locked)<1);
});

test("lava rescue clears buffered jump, drop-through and step state instead of auto-jumping from the margin",()=>{
  const s=create(3),p=s.player,q=s.abyss;
  Object.assign(p,{x:570,y:A.LAVA+1,grounded:false,coyote:0,jumpBuffer:.1,dropThroughY:610,dropThroughId:1,stepDistance:45,vy:150});
  M.step(s,{jumpPressed:true});assert.deepEqual([p.x,p.y],[q.safe.x,q.safe.y]);assert.equal(p.jumpBuffer,0);assert.equal(p.dropThroughId,null);assert.equal(p.dropThroughY,null);assert.equal(p.stepDistance,0);assert.equal(p.grounded,true);
  M.step(s);assert.equal(p.grounded,true);assert.equal(p.y,q.safe.y);assert.equal(p.vy,0);
});

test("Vesper duel: normal inputs defeat all three phases and use all attack patterns",()=>{
  const s=create(12),duel=require("./helpers/final-duel-driver.cjs");let last={};
  const result=duel(s,M,i=>{M.step(s,{axis:i.axis||0,jumpPressed:i.jump&&!last.jump,jumpReleased:!i.jump&&last.jump,shootPressed:i.shoot&&!last.shoot,dashPressed:i.dash&&!last.dash,parryPressed:i.parry&&!last.parry});last=i;});
  assert.equal(result.mode,"won");assert.equal(result.bossHP,0);assert.equal(result.defeated,true);assert.equal(result.phase2,true);assert.equal(result.phase3,true);assert.ok(result.wallDashes>0);assert.ok(result.shieldBreaks>0);
  assert.deepEqual(new Set(result.patterns),new Set(["dash","dive","fan","feint","wave","combo","wall","cross","bones","rush","barrage","pounce"]));
  assert.deepEqual(new Set(result.methods),new Set(["dash","blood","stomp"]));
  assert.ok(result.dashes>0&&result.jumps>0);assert.ok(result.hp>0);
  assert.ok(!M.retry(s).abyss);
});
test("Vesper: locked direction, one hit per opening and retry resets the duel",()=>{
  const s=create(12),b=s.abyss.final,p=s.player;
  Object.assign(p,{x:A.ROOMS[12].width-62,y:660,grounded:true});M.step(s);
  for(let i=0;i<800&&b.action!=="windup";i++)M.step(s);
  const tx=b.targetX; p.x=b.x-100;M.step(s);assert.equal(b.targetX,tx);
  const hp=b.hp;A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp);
  Object.assign(b,{action:"recover",opening:"any",hurt:0,timer:2});A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp-1);
  A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp-1);
  const retry=M.retry(s);assert.equal(retry.abyss.room,11);assert.equal(retry.abyss.final,null);assert.equal(retry.player.hp,5);
});

test("Vesper: every ordinary opening accepts all three attacks and the violet shield only breaks with blood",()=>{
  for(const method of ["stomp","dash","blood"]){
    const s=create(12),b=s.abyss.final,p=s.player;
    Object.assign(b,{awake:true,action:"recover",opening:"any",shielded:false,hurt:0,timer:2,x:1420,y:660});
    assert.equal(A.finalAccept(b,method),true);
    if(method==="blood")A.shoot(s,()=>true,{x:b.x});
    else if(method==="dash"){
      Object.assign(p,{x:b.x-65,y:b.y,grounded:true,dashCooldown:0,facing:1});for(let i=0;i<26;i++)M.step(s,{dashPressed:i===0,axis:1});
    }else{
      Object.assign(p,{x:b.x,y:b.y-A.FINAL.height-6,previousY:b.y-A.FINAL.height-6,vy:380,grounded:false});for(let i=0;i<10;i++)M.step(s);
    }
    assert.equal(b.hp,A.FINAL.maxHP-1);assert.equal(b.lastHitMethod,method);
    assert.ok(!s.events.some(e=>e.type==="finalWrongHit"));
  }
  const s=create(12),b=s.abyss.final,p=s.player;
  Object.assign(b,{awake:true,action:"recover",opening:"any",shielded:true,hurt:0,timer:2,x:1420,y:660});
  Object.assign(p,{x:b.x-65,y:b.y,grounded:true,dashCooldown:0,facing:1});
  for(let i=0;i<26;i++)M.step(s,{dashPressed:i===0,axis:1});
  assert.equal(b.hp,A.FINAL.maxHP);assert.equal(b.shielded,true);assert.equal(A.finalOpen(b),false);
  Object.assign(p,{x:b.x,y:b.y-A.FINAL.height-6,previousY:b.y-A.FINAL.height-6,vy:380,grounded:false});
  for(let i=0;i<10;i++)M.step(s);
  assert.equal(b.hp,A.FINAL.maxHP);assert.equal(b.shielded,true);
  A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,A.FINAL.maxHP);assert.equal(b.shielded,false);
  assert.ok(s.events.some(e=>e.type==="finalShieldBreak"));
  for(const m of ["stomp","dash","blood"])assert.equal(A.finalAccept(b,m),true);
  A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,A.FINAL.maxHP-1);
});
test("Vesper: violet shield guarantees exactly one usable shot; fan locks and launches three independent bolts",()=>{
  const s=create(12),b=s.abyss.final,p=s.player;
  Object.assign(b,{awake:true,action:"stagger",timer:0,cycle:2,x:1420,y:660});
  Object.assign(p,{x:1830,y:660,grounded:true,blood:0});
  M.step(s);assert.equal(b.pattern,"fan");assert.equal(b.action,"windup");
  const aim=b.aim;p.x=1780;M.step(s);assert.equal(b.aim,aim);
  for(let i=0;i<200&&b.action!=="attack";i++)M.step(s);
  assert.equal(s.abyss.shots.filter(z=>z.owner==="final").length,3);
  for(let i=0;i<180&&b.action!=="recover";i++)M.step(s);
  assert.equal(b.opening,"any");assert.equal(b.shielded,true);assert.equal(p.blood,26);assert.equal(b.refilled,true);
  p.blood=0;for(let i=0;i<10;i++)M.step(s);assert.equal(p.blood,0);
});

test("Vesper reunion: cannot win early, opens the door after a walk, pauses safely and ends once",()=>{
  const s=create(12),duel=require("./helpers/final-duel-driver.cjs");let last={};
  const result=duel(s,M,i=>{M.step(s,{axis:i.axis||0,jumpPressed:i.jump&&!last.jump,jumpReleased:!i.jump&&last.jump,shootPressed:i.shoot&&!last.shoot,dashPressed:i.dash&&!last.dash,parryPressed:i.parry&&!last.parry});last=i;},36000,true);
  assert.equal(result.defeated,true);assert.equal(result.mode,"playing");assert.equal(s.abyss.ending.doorOpen,false);
  assert.equal(s.abyss.final.hp,0);assert.equal(s.bloodShots.length,0);
  const start=s.abyss.ending.total;M.pause(s);for(let i=0;i<120;i++)M.step(s);assert.equal(s.abyss.ending.total,start);
  M.start(s);const stages=new Set();let won=0,door=0;
  for(let i=0;i<2500&&s.mode==="playing";i++){
    const e=s.abyss.ending;stages.add(e.stage);
    M.step(s,{axis:-1,jumpPressed:true,dashPressed:true,shootPressed:true});
    for(const ev of s.events){if(ev.type==="won")won++;if(ev.type==="finalDoor")door++;}
    assert.equal(s.bloodShots.length,0);assert.equal(s.abyss.shots.length,0);
    if(e.hug)assert.ok(e.doorOpen&&e.companionVisible);
  }
  assert.deepEqual([...stages],["settle","approach","door","meet","reach","hug","fade"]);
  assert.equal(won,1);assert.equal(door,1);assert.equal(s.mode,"won");assert.equal(s.abyss.ending.done,true);
  M.step(s);assert.equal(s.events.length,0);assert.ok(!M.retry(s).abyss);
});

test("Vesper: three phases at 14 and 7 HP, clear hazards and stay invulnerable in transitions",()=>{
 const s=create(12),b=s.abyss.final,p=s.player;
 Object.assign(p,{x:1450,y:660,grounded:true});
 for(const [hp,phase] of [[15,1],[8,2]]){
   Object.assign(b,{awake:true,action:"recover",opening:"any",hurt:0,timer:2,hp,phase,x:1510,y:660});
   s.abyss.shots.push({owner:"final",kind:"wall",x:1520,y:650,vx:690,vy:0,life:2,age:0,minX:1035,maxX:2205});
   A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp-1);assert.equal(b.phase,phase+1);
   assert.equal(b.action,"phase");assert.equal(s.abyss.shots.length,0);assert.equal(A.finalOpen(b),false);
   assert.ok(s.events.some(e=>e.type==="finalPhase"&&e.phase===phase+1));
   A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp-1);
 }
});
test("Vesper: sweeping wall is harmless during its tell, requires a timed defense, not attack",()=>{
 const compile=()=>{
   const s=create(12),b=s.abyss.final,p=s.player;
   Object.assign(b,{awake:true,phase:2,action:"stagger",timer:0,cycle:1,x:1400,y:660});
   Object.assign(p,{x:1770,y:660,grounded:true,invulnerable:0,dashCooldown:0,blood:100});
   M.step(s);assert.equal(b.pattern,"wall");assert.equal(b.wallX,A.FINAL.left);assert.equal(A.finalOpen(b),false);
   const hp=b.hp;
   A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp);
   for(let i=0;i<200&&b.action!=="attack";i++){M.step(s);assert.equal(s.hits,0);}
   return s;
 };
 const dodged=compile(),b=dodged.abyss.final,p=dodged.player;
 let dash=false;
 for(let i=0;i<220&&b.action!=="recover";i++){
   const wall=dodged.abyss.shots.find(z=>z.kind==="wall"),fire=!dash&&wall&&p.x-wall.x<110;
   if(fire)dash=true;
   M.step(dodged,{dashPressed:!!fire,axis:fire?-1:0});
 }
 assert.equal(dash,true);assert.equal(dodged.hits,0);assert.equal(b.hp,A.FINAL.maxHP);assert.equal(b.opening,"any");assert.equal(b.shielded,true);
 const hit=compile();
 for(let i=0;i<220&&hit.abyss.final.action!=="recover";i++)M.step(hit);
 assert.equal(hit.hits,1);
});
test("Vesper: skeletal rain locks spaced columns, leaves safe lanes and warns both volleys",()=>{
 const s=create(12),b=s.abyss.final,p=s.player;
 Object.assign(b,{awake:true,phase:3,hp:7,action:"stagger",timer:0,cycle:0,x:1450,y:660});
 Object.assign(p,{x:1650,y:660,grounded:true});
 M.step(s);assert.equal(b.pattern,"bones");assert.equal(b.combo,0);
 const locked=[...b.boneXs];assert.ok(locked.length>=3);for(let i=1;i<locked.length;i++)assert.ok(locked[i]-locked[i-1]>=170);
 p.x=1760;M.step(s);assert.deepEqual(b.boneXs,locked);
 for(let i=0;i<200&&b.action!=="attack";i++)M.step(s);
 const shots=s.abyss.shots.filter(z=>z.kind==="bone");assert.deepEqual(shots.map(z=>z.x),locked);assert.ok(shots.every(z=>z.vy>0&&z.owner==="final"));
 for(let i=0;i<180&&b.action!=="windup";i++)M.step(s);
 assert.equal(b.action,"windup");assert.equal(b.combo,1);assert.equal(A.finalOpen(b),false);assert.notDeepEqual(b.boneXs,locked);
});

test("Vesper: safe 5.2s introduction emits one reveal, one growl, distinct attack events",()=>{
 const s=create(12),b=s.abyss.final,p=s.player;
 Object.assign(p,{x:A.ROOMS[12].width-62,y:660,grounded:true});
 M.step(s);assert.equal(b.awake,true);assert.equal(b.duration,5.2);
 assert.equal(s.events.filter(e=>e.type==="finalIntro").length,1);
 let roars=0,attacks=0,first;const startX=p.x,startBlood=p.blood,startHP=p.hp;
 for(let i=0;i<900;i++){M.step(s,i<620?{axis:1,jumpPressed:true,dashPressed:true,shootPressed:true}:{});roars+=s.events.filter(e=>e.type==="finalRoar").length;
   if(i<620){assert.equal(s.hits,0);assert.equal(p.x,startX);assert.equal(p.y,660);assert.equal(p.facing,-1);assert.equal(b.facing,1);assert.equal(p.blood,startBlood);assert.equal(p.hp,startHP);assert.equal(s.bloodShots.length,0);assert.equal(p.dashActive,false);}
   for(const e of s.events.filter(e=>e.type==="finalAttack")){attacks++;if(!first)first=e;}
 }
 assert.equal(roars,1);assert.ok(attacks>0);assert.equal(first.phase,1);assert.equal(first.pattern,"dash");assert.equal(first.combo,0);
 assert.ok(Number.isFinite(first.x)&&Number.isFinite(first.y));
});

test("Vesper emergency blood permits shield break even at last HP without sacrificing health",()=>{
 const s=create(12),b=s.abyss.final,p=s.player;
 Object.assign(b,{awake:true,action:"attack",pattern:"fan",timer:0,duration:1,age:1,x:1420,y:660,startX:1420,startY:660,targetX:1420,targetY:660});
 Object.assign(p,{x:1580,y:660,grounded:true,blood:0,hp:1,extraShield:false,extraShieldCooldown:12,facing:-1});
 M.step(s);assert.equal(b.shielded,true);assert.equal(p.blood,26);
 let sacrifice=0;for(let i=0;i<100;i++){M.step(s,{shootPressed:i===0});sacrifice+=s.events.filter(e=>e.type==="bloodSacrifice").length;}
 assert.equal(sacrifice,0);assert.equal(p.hp,1);assert.equal(p.blood,1);assert.equal(b.shielded,false);assert.equal(b.hp,A.FINAL.maxHP);
});

test("Vesper Soul: closed recovery cannot be damaged and three rush strikes have separate tells",()=>{
  const s=create(12),b=s.abyss.final,p=s.player;
  Object.assign(b,{awake:true,phase:3,action:"stagger",timer:0,cycle:2,x:1450,y:660});
  Object.assign(p,{x:1620,y:660,grounded:true,invulnerable:100});
  const strikes=[];let tells=0;
  for(let i=0;i<1400;i++){
    M.step(s);
    if(b.pattern==="rush"&&b.action==="windup"&&b.age===0)tells++;
    for(const e of s.events)if(e.type==="finalAttack"&&e.pattern==="rush")strikes.push(e.combo);
    if(b.pattern==="rush"&&b.action==="recover")break;
    assert.equal(A.finalOpen(b),false);
  }
  assert.deepEqual(strikes,[0,1,2]);assert.equal(tells,3);
  assert.equal(A.finalOpen(b),true);assert.ok(b.duration<=.7);
  Object.assign(b,{pattern:"dash",action:"attack",combo:0,timer:0,duration:1,age:1,startX:b.x,startY:b.y,targetX:b.x,targetY:b.y});
  M.step(s);assert.equal(b.action,"recover");assert.equal(b.opening,"none");assert.equal(A.finalOpen(b),false);assert.ok(b.duration<=.12);
  const hp=b.hp;A.shoot(s,()=>true,{x:b.x});assert.equal(b.hp,hp);
});
test("Vesper Soul: two distinct five-shot barrages stay closed until the next pattern",()=>{
  const s=create(12),b=s.abyss.final,p=s.player;
  Object.assign(b,{awake:true,phase:2,action:"stagger",timer:0,cycle:2,x:1450,y:660});
  Object.assign(p,{x:1750,y:660,grounded:true,invulnerable:100});
  const strikes=[];for(let i=0;i<1000;i++){
    M.step(s);for(const e of s.events)if(e.type==="finalAttack"&&e.pattern==="barrage"){strikes.push(e.combo);assert.equal(s.abyss.shots.filter(z=>z.owner==="final"&&z.kind==="cinder"&&z.age===0).length,5);}
    assert.equal(A.finalOpen(b),false);if(b.pattern==="barrage"&&b.action==="recover")break;
  }
  assert.deepEqual(strikes,[0,1]);assert.equal(b.opening,"none");
});
test("Vesper Soul: blindly repeating dash and blood cannot win the opening phase",()=>{
  const s=create(12);
  for(let i=0;i<7200&&s.mode==="playing";i++)M.step(s,{axis:1,dashPressed:i%12===0,shootPressed:i%12===0});
  assert.equal(s.mode,"lost");assert.equal(s.abyss.final.phase,1);assert.ok(s.abyss.final.hp>=18);
});


test("cyan ward rejects blood and unrelated reflected shots, but a real Contra-Mare returns its own bolt",()=>{const s=create(0),e=s.abyss.mobs[0],p=s.player;assert.ok(e.echoWard);const hp=e.hp;A.shoot(s,()=>true,{x:e.x});assert.equal(e.hp,hp);assert.ok(e.echoWard);s.abyss.shots.push({owner:99,kind:"ember",wardShot:true,x:e.x-40,y:e.y-35,vx:600,vy:0,life:.5,age:0,reflected:true});for(let i=0;i<20;i++)M.step(s);assert.ok(e.echoWard);assert.equal(e.hp,hp);let last=false,breaks=0,returns=0;for(let i=0;i<1000&&e.echoWard;i++){const threat=p.parryCooldown<=0&&s.abyss.shots.some(z=>!z.reflected&&Math.abs(z.x-p.x+z.vx*.07)<55&&Math.abs(z.y-(p.y-42))<60);M.step(s,{parryPressed:threat&&!last});last=threat;breaks+=s.events.filter(ev=>ev.type==="parryGuardBreak").length;returns+=s.events.filter(ev=>ev.type==="parrySuccess").length;}assert.equal(breaks,1);assert.ok(returns>=1);assert.equal(e.hp,hp);assert.equal(e.echoWard,false);assert.ok(A.mobOpen(e));});


test("Vesper reserve cannot refill at every shield but the last shield remains safe",()=>{
 const s=create(12),b=s.abyss.final,p=s.player;
 function guard(){Object.assign(b,{awake:true,action:"attack",pattern:"fan",timer:0,duration:1,age:1,x:1420,y:660,startX:1420,startY:660,targetX:1420,targetY:660});Object.assign(p,{x:1580,y:660,grounded:true,blood:1,facing:-1});M.step(s);}
 guard();assert.equal(p.blood,26);assert.ok(s.events.some(e=>e.type==="finalRefill"));guard();assert.equal(p.blood,1);assert.ok(!s.events.some(e=>e.type==="finalRefill"));
 p.hp=1;p.extraShield=false;p.extraShieldCooldown=14;guard();assert.equal(p.blood,26);assert.ok(s.events.some(e=>e.type==="finalRefill"));
});


test("two lava overpasses are above the ordinary jump but permit a timed double-jump vault",()=>{for(const idx of [1,6]){const r=A.ROOMS[idx],j=r.jets.find(z=>z.overpass),f=r.floors.find(z=>z.x+z.width<j.x&&j.x-z.x-z.width<100);assert.ok(j&&f);const height=(second)=>{const s=create(idx),p=s.player;Object.assign(p,{x:f.x+f.width-65,y:f.y,previousY:f.y,grounded:true,vy:0,vx:0});s.abyss.mobs=[];s.abyss.jets=[];s.abyss.rocks=[];let min=p.y;for(let i=0;i<150;i++){M.step(s,{jumpPressed:i===0||second&&i===42,jumpReleased:i===39});min=Math.min(min,p.y);}return min;};assert.ok(height(false)>j.top);assert.ok(height(true)<j.top-50);}});
