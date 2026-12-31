const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../src/game/model');
const start=(c,r)=>{const s=M.teleport(c,r);M.start(s);return s;},tick=(s,i={},n=1)=>{for(let k=0;k<n;k++)M.step(s,i);};
test('unlock progression through debug, checkpoint retry, and fresh campaign',()=>{
 for(const c of [1,2,3,4]){const s=start(c,0),p=s.player;assert.equal(p.parryUnlocked,c>=3);assert.equal(p.doubleJumpUnlocked,c===4);const next=M.retry(s).player;assert.equal(next.parryUnlocked,c>=3);assert.equal(next.doubleJumpUnlocked,c===4);}
 assert.equal(M.createMission().player.parryUnlocked,false);
});
test('chalice is essential, collection is pause-safe, unlock happens once and survives retry',()=>{
 const s=start(2,16);s.lagoon.axolote.action='defeated';s.lagoon.axolote.hp=0;
 tick(s);assert.equal(s.abilityReward.stage,'available');assert.equal(M.exitOpen(s),false);assert.equal(s.player.parryUnlocked,false);
 Object.assign(s.player,{x:1240,y:660,grounded:true,vx:0,vy:0});tick(s);assert.equal(s.abilityReward.stage,'absorbing');M.pause(s);tick(s,{},240);assert.equal(s.player.parryUnlocked,false);M.start(s);
 let awaken=0;for(let i=0;i<200;i++){tick(s,{axis:1,dashPressed:true,shootPressed:true});awaken+=s.events.filter(e=>e.type==='abilityAwaken').length;}
 assert.equal(awaken,1);assert.equal(s.player.parryUnlocked,true);assert.equal(M.retry(s).player.parryUnlocked,true);
});
test('timed parry reflects projectile, replenishes blood, is not free invulnerability',()=>{
 const s=start(3,1),p=s.player;p.blood=30;s.tower.mobs.forEach(e=>e.hp=0);
 p.invulnerable=0;p.x=300;p.y=660;
 const shot={kind:'shard',x:324,y:620,vx:-300,vy:0,life:2};s.tower.shots.push(shot);
 tick(s,{parryPressed:true});assert.ok(shot.reflected);assert.equal(shot.vx,300);assert.equal(p.blood,45);assert.equal(s.hits,0);assert.ok(s.events.some(e=>e.type==='parrySuccess'));assert.equal(p.parryTime,0);
 tick(s,{parryPressed:true});assert.equal(p.parryTime,0);tick(s,{},120);tick(s,{parryPressed:true});tick(s,{},30);assert.equal(p.parryTime,0);assert.ok(p.parryCooldown>0);
 s.tower.shots.push({kind:'shard',x:p.x,y:p.y-40,vx:0,vy:0,life:2});tick(s,{parryPressed:true});assert.equal(s.hits,1);
});
test('reflected shot wounds only naturally open mob and cannot break shields',()=>{
 const s=start(4,4),p=s.player,e=s.abyss.mobs[0];s.abyss.mobs.slice(1).forEach(m=>m.hp=0);
 Object.assign(e,{action:'recover',timer:9,hurt:0,shielded:true});p.x=e.x-200;const hp=e.hp;
 const fire=()=>s.abyss.shots.push({kind:'cinder',x:e.x-15,y:e.y-40,vx:300,vy:0,life:1,age:0,reflected:true});
 fire();tick(s);assert.equal(e.shielded,true);assert.equal(e.hp,hp);
 e.shielded=false;fire();tick(s);assert.equal(e.hp,hp-1);
});
test('Contra-Maré never deflects melee charges or passive contact',()=>{
 const s=start(3,0),p=s.player,e=s.tower.mobs[0];s.tower.mobs.slice(1).forEach(m=>m.hp=0);
 Object.assign(e,{action:'charge',timer:.2,facing:-1});Object.assign(p,{x:e.x-12,y:e.y,grounded:false,vy:0,invulnerable:0,blood:45});
 tick(s,{parryPressed:true});assert.equal(s.events.some(e=>e.type==='parrySuccess'),false);assert.equal(p.blood,45);assert.equal(s.hits,1);
});
test('every spawned Campanário shard and Abismo cinder accelerates only after Contra-Maré',()=>{
 for(const [chapter,room,kind] of [[3,4,'glass-watcher'],[4,6,'cinder-spitter']]){
  const measure=enabled=>{const s=start(chapter,room),q=s.tower||s.abyss,e=q.mobs.find(m=>m.kind===kind),p=s.player;assert.ok(e);
   p.parryUnlocked=enabled;Object.assign(p,{x:e.x-160,y:e.y,grounded:true,invulnerable:10});
   Object.assign(e,{action:'windup',timer:0,aimX:chapter===3?p.x:-1,aimY:chapter===3?p.y-40:0,age:1,awake:true});
   tick(s);const shot=q.shots[0];assert.ok(shot);return Math.hypot(shot.vx,shot.vy);
  };assert.ok(Math.abs(measure(true)/measure(false)-1.5)<1e-6);
 }
});
test('lava and wall are not parryable; no forced Vesper opening',()=>{
 const s=start(4,12),p=s.player,b=s.abyss.final;b.awake=true;b.action='recover';b.timer=10;b.opening='any';b.shielded=true;
 Object.assign(p,{x:1500,y:660,grounded:true,invulnerable:0});s.abyss.shots.push({owner:'final',kind:'wall',x:p.x,y:650,vx:0,vy:0,life:2,age:0,minX:1080,maxX:2160});tick(s,{parryPressed:true});assert.equal(s.hits,1);assert.equal(b.shielded,true);
 const a=start(4,0);a.player.y=M.ABYSS.LAVA+1;tick(a,{parryPressed:true});assert.equal(a.hits,1);
});
test('double jump reaches optional shelf, only once per airtime and resets on landing',()=>{
 const s=start(4,0),p=s.player;Object.assign(p,{x:370,y:660,grounded:true,blood:20});tick(s,{jumpPressed:true});tick(s,{},44);
 assert.ok(p.y>415);assert.equal(p.airJumpUsed,false);
 tick(s,{jumpPressed:true});assert.ok(s.events.some(e=>e.type==='doubleJump'));assert.equal(p.airJumpUsed,true);
 tick(s,{},8);const vy=p.vy;tick(s,{jumpPressed:true});assert.ok(p.vy>vy);assert.equal(s.events.some(e=>e.type==='doubleJump'),false);
 tick(s,{},120);assert.equal(p.y,415);assert.equal(p.grounded,true);assert.equal(p.airJumpUsed,false);assert.ok(p.blood>20);
});

test('all elevated optional refills are accessible by double jump and do not unlock doors',()=>{
 for(const index of [0,6]){
  const s=start(4,index),p=s.player,q=s.abyss,bonus=q.floors.find(f=>f.optional),x=bonus.x+bonus.width/2;
  const base=q.floors.find(f=>!f.optional&&x>=f.x&&x<=f.x+f.width&&f.y-bonus.y>=245);
  assert.ok(base);Object.assign(p,{x,y:base.y,grounded:true,blood:0,invulnerable:5});const before=M.ABYSS.exitOpen(s);
  tick(s,{jumpPressed:true});tick(s,{},44);tick(s,{jumpPressed:true});tick(s,{},120);assert.equal(p.y,bonus.y);assert.ok(p.blood>0);assert.equal(M.ABYSS.exitOpen(s),before);
 }
});
test('a reflected shard can complete an existing seal, not a plate or shield',()=>{
 const i=M.TOWER.ROOMS.findIndex(r=>r.objectives?.some(o=>o.kind==='seal'));const s=start(3,i),q=s.tower,o=q.puzzles.find(o=>o.kind==='seal');
 q.shots.push({kind:'shard',x:o.x-12,y:o.y,vx:300,vy:0,life:1,reflected:true});
 tick(s);assert.equal(o.complete,true);assert.ok(s.events.some(e=>e.type==='towerSeal'));
});
test("Contra-Maré practice uses a real glass-watcher and catches approaching projectiles before body contact",()=>{
 const s=M.createParryPractice();M.start(s);const p=s.player,hp=p.hp;
 assert.equal(s.tower.practice.successes,0);assert.equal(s.tower.mobs[0].kind,"glass-watcher");
 // First, intentionally press too early and allow the defense to expire.
 tick(s,{parryPressed:true});let missed=0;for(let i=0;i<45;i++){tick(s);missed+=s.events.filter(e=>e.type==="parryMiss").length;}
 assert.equal(missed,1);
 for(let i=0;i<2000&&s.mode==="playing"&&s.tower.practice.successes<2;i++){
   const incoming=s.tower.shots.find(z=>!z.reflected&&z.vx<0&&z.x-p.x<88&&z.x>p.x);
   tick(s,{parryPressed:!!incoming&&p.parryCooldown<=0});
 }
 assert.equal(s.tower.practice.successes,2);assert.equal(p.hp,hp);assert.equal(M.exitOpen(s),false);
});

// Playtest regression cases. Only ordinary commands can solve the mechanisms.
for(const [chapter,index] of [[3,1],[3,11],[4,6],[4,10]]){
 test('reflected echo is required, renewable and safe to retry '+chapter+'/'+(index+1),()=>{
  const s=start(chapter,index),p=s.player,q=s.tower||s.abyss,a=q.echo;
  // Isolate the exit from combat. No state changes to the lock or projectile.
  if(s.tower){
    q.mobs.forEach(e=>e.hp=0);q.puzzles.forEach(o=>o.complete=true);
    Object.assign(p,{x:1298,y:a.y+40,previousY:a.y+40,grounded:true,facing:-1});
  }
  tick(s,{shootPressed:true});tick(s,{},245);
  assert.equal(a.complete,false);assert.equal(M.exitOpen(s),false);
  let returned=0;
  for(let k=0;k<480&&!a.complete;k++){
    const incoming=q.shots.some(z=>z.echo&&!z.reflected&&Math.abs(z.x-p.x)<84);
    tick(s,{parryPressed:incoming});
    if(s.events.some(e=>e.type==='echoSolved'))returned++;
  }
  assert.equal(returned,1);assert.equal(a.complete,true);
  tick(s,{},240);
  assert.ok(!q.shots.some(z=>z.echo));
  if(s.tower)assert.equal(M.exitOpen(s),true);
  else assert.equal(q.jets[0].state,'disabled');
 });
}
test('every mandatory lagoon valve or shell offers one real shot at the dry entrance',()=>{
 for(const i of [2,4,8,12,14]){
  const s=start(2,i),p=s.player;
  Object.assign(p,{blood:0,hp:1,extraShield:false,extraShieldCooldown:10});
  tick(s,{},180);assert.equal(p.blood,26);
  tick(s,{shootPressed:true});tick(s,{},52);
  assert.equal(p.hp,1);assert.equal(p.blood,1);
  if([4,12,14].includes(i))assert.ok(s.lagoon.valves[0].active);
 }
});
test('siphons ignore a reversed sequence, even on a direct hit',()=>{
 for(const i of [4,14]){
  const s=start(2,i),b=s.lagoon.valves[1];
  assert.equal(M.LAGOON.shootValve(s,{x:b.x,y:b.y},b.x-10),false);
  assert.equal(b.active,false);
 }
});
test('all eight major climbs exceed the single jump and allow a second impulse',()=>{
 for(const [room,i] of [[0,4],[1,7],[3,3],[4,3],[6,1],[7,3],[9,4],[10,1]]){
  const r=M.ABYSS.ROOMS[room],rise=r.floors[i-1].y-r.floors[i].y;
  assert.ok(rise>M.C.jump**2/(2*M.C.gravity));
  assert.ok(rise<(M.C.jump**2+M.ABILITIES.doubleJump**2)/(2*M.C.gravity));
 }
});
