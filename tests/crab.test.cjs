const test=require('node:test'),assert=require('node:assert/strict'),M=require('../src/game/model'),C=require('../src/game/crab');
const step=(s,i={},n=1)=>{for(let j=0;j<n;j++)M.step(s,i);};
const start=i=>{const s=M.teleport(3,i);M.start(s);return s;};
for(const [id,room] of [['front-left',15],['front-right',15],['rear-left',17],['rear-right',17]]){
 for(const edge of ['left','center','right'])test(id+' accepts reachable stomp at '+edge,()=>{
  const s=start(room),b=s.tower.crab;b.action='recover';b.timer=4;b.target=id;b.arrived=true;
  const surfaces=C.geometry(b).surfaces;
  const index=edge==='left'?0:edge==='right'?surfaces.length-1:Math.floor(surfaces.length/2);
  const target=surfaces[index],l=b.legs.find(l=>l.id===id);
  assert.ok(target.y>510&&target.y<660);
  s.player.x=target.x+target.w/2;
  step(s,{jumpPressed:true});step(s,{},100);
  assert.equal(l.hp,2);assert.equal(s.stomps,1);assert.equal(b.hp,b.maxHP-(room===17?6:0)-1);
  assert.ok(s.player.hp===5);
 });
}
test('transparent space and ascending/side contact do not count as stomp',()=>{
 const b=C.init('lower');b.action='recover';b.target='front-left';b.arrived=true;const g=C.geometry(b),n=g.legs.find(l=>l.id===b.target);
 assert.equal(C.masked(n,(x,y,w,h)=>n.x>=x&&n.x<=x+w&&n.y>=y&&n.y<=y+h),false);
 const v=g.surfaces[0];assert.equal(C.stompSurface({x:v.x,y:v.y,previousY:v.y+15,vy:-200},g.surfaces),null);
 assert.equal(C.stompSurface({x:v.x-50,y:v.y,previousY:v.y-15,vy:200},g.surfaces),null);
 b.action='windup';assert.equal(C.geometry(b).legs.some(l=>l.active),false);assert.equal(C.geometry(b).surfaces.length,0);
 b.legs[0].hp=0;b.legs[0].broken=1;b.action='active';assert.ok(!C.geometry(b).legs.some(l=>l.id==='front-left'));
});
test('chase fall spends one shield and preserves broken legs; lethal fall returns to checkpoint',()=>{
 let s=start(16);const q=s.tower;assert.equal(q.crab.legs[0].hp,0);assert.ok(q.crab.legs[1].hp===0);
 s.player.y=835;s.player.vy=100;step(s);assert.equal(s.tower.room,16);assert.equal(s.player.extraShield,false);assert.equal(s.player.hp,5);assert.equal(s.tower.crab.legs[0].hp,0);assert.ok(s.tower.resetSerial>q.resetSerial);
 s.player.hp=1;s.player.extraShield=false;s.player.y=835;s.player.vy=100;step(s);assert.equal(s.mode,'lost');
 s=M.retry(s);M.start(s);assert.equal(s.tower.room,14);assert.equal(s.player.hp,5);
 for(let i=0;i<600&&s.tower.room===14;i++)step(s,{axis:1});assert.equal(s.tower.crab.hp,13);assert.ok(s.tower.crab.legs.every(l=>l.hp===3));
});
test('upper refill works from zero and a real blood shot breaks core aura',()=>{
 const s=start(17),b=s.tower.crab;b.action='core';b.legs.forEach(l=>{l.hp=0;l.broken=2;});b.hp=1;
 s.player.blood=0;s.player.x=170;s.player.hp=1;s.player.extraShield=false;
 step(s,{},300);assert.equal(s.player.blood,100);
 // walk from the permanent refill, shoot normally from the floor
 for(let i=0;i<100;i++)step(s,{axis:1});
 step(s,{shootPressed:true});step(s,{},160);
 assert.equal(b.shielded,false);assert.equal(b.action,'coreOpen');assert.equal(b.hp,1);
});
test('stomp from both approach directions with the real jump physics',()=>{
 for(const direction of [-1,1]){
  const s=start(15),b=s.tower.crab;b.action='recover';b.timer=5;b.target='front-left';b.arrived=true;
  const surf=C.geometry(b).surfaces,mid=surf[Math.floor(surf.length/2)],target=mid.x+mid.w/2;
  s.player.x=target-direction*90;
  for(let i=0;i<100;i++){
   const p=s.player,dx=target-p.x-p.vx*Math.abs(p.vx)/4800;
   step(s,{axis:Math.abs(dx)>7?Math.sign(dx):0,jumpPressed:i===0});
  }
  assert.equal(b.legs[0].hp,2);
 }
});
test('a wrong-way blood shot can be replenished at the arena station',()=>{
 const s=start(17),b=s.tower.crab;b.action='core';b.legs.forEach(l=>{l.hp=0;l.broken=2;});
 s.player.x=260;s.player.facing=-1;s.player.blood=50;step(s,{shootPressed:true});step(s,{},120);
 assert.equal(b.shielded,true);assert.equal(s.player.blood,25);
 for(let i=0;i<35;i++)step(s,{axis:-1});step(s,{},300);
 assert.equal(s.player.blood,100);
});
test('crab follows player during approach and stops at safe arena bounds',()=>{
 const s=start(15),b=s.tower.crab;b.action='idle';b.timer=10;s.player.x=250;const x=b.x;step(s,{},120);assert.ok(b.x<x-50);assert.ok(b.x>=430);b.action='recover';b.timer=2;const held=b.x;step(s,{},60);assert.equal(b.x,held);
});
test('bell attack marks its landing before damage and then falls',()=>{
 const s=start(15),b=s.tower.crab;b.action='idle';b.timer=0;b.attack='slam';s.player.x=300;const random=Math.random;Math.random=()=>.79;
 try{step(s);assert.equal(b.attack,'bells');const z=b.shots[0];assert.ok(z.delay>0);const y=z.y;step(s,{},50);assert.equal(z.y,y);step(s,{},110);assert.ok(z.y>y||z.life<=0);}finally{Math.random=random;}
});

test('jump telegraphs its destination, lands and produces avoidable waves',()=>{
 const s=start(15),b=s.tower.crab;b.action='idle';b.timer=0;b.attack='slam';s.player.x=250;const random=Math.random;Math.random=()=>.999;
 try{step(s);assert.equal(b.attack,'leap');assert.equal(b.action,'windup');const x=b.leapTo;step(s,{},80);assert.equal(b.action,'windup');step(s,{},35);assert.equal(b.action,'leap');step(s,{},100);assert.ok(['landing','recover'].includes(b.action));assert.ok(Math.abs(b.x-x)<1);assert.ok(b.shots.some(z=>z.kind==='wave'));}finally{Math.random=random;}
});

test('jump starts at the end of the moving windup, not at target selection', () => {
  const s=start(15), b=s.tower.crab;
  Object.assign(b,{action:'windup',attack:'leap',timer:.3,leapFrom:b.x,leapTo:430,arrived:true,target:'front-left'});
  step(s,{},36);
  const takeoff=b.x;
  step(s,{},2);
  assert.equal(b.action,'leap');
  assert.ok(Math.abs(b.x-takeoff)<2);
});
test('bell rows stay separated at both walls in each arena', t => {
  t.mock.method(Math,'random',()=>.65);
  for(const room of [15,17]) for(const x of [70,1370]){
    const s=start(room), b=s.tower.crab;
    Object.assign(b,{action:'idle',attack:room===15?'slam':'chain',timer:0,arrived:true});
    s.player.x=x;
    step(s);
    assert.equal(b.attack,'bells');
    assert.equal(b.shots.length,room===15?4:5);
    b.shots.forEach((z,i)=>{
      assert.ok(z.x>=95 && z.x<=1345);
      if(i)assert.ok(z.x-b.shots[i-1].x>=140);
    });
  }
});


test('unlocked wave warns fixed fragment targets and increases projectile speed by 25 percent',()=>{
 for(const unlocked of [false,true]){
  const s=start(15),b=s.tower.crab,p=s.player;p.parryUnlocked=unlocked;
  Object.assign(b,{action:'idle',timer:0,attack:'slam',arrived:true});p.x=350;
  const random=Math.random;Math.random=()=>.25;
  try{step(s);assert.equal(b.attack,'wave');
   const plan=b.fragmentPlan;assert.equal(!!plan,unlocked);
   if(plan){const snapshot=JSON.stringify(plan);p.x=220;step(s,{},25);assert.equal(JSON.stringify(b.fragmentPlan),snapshot);}
   step(s,{},95);const wave=b.shots.find(z=>z.kind==='wave');assert.ok(wave);assert.equal(Math.abs(wave.vx),425*(unlocked?1.5:1));
   const fragments=b.shots.filter(z=>z.kind==='fragment');assert.equal(fragments.length,unlocked?2:0);
   if(unlocked)for(const z of fragments)assert.ok(Math.abs(Math.hypot(z.vx,z.vy)-630)<.001);
  }finally{Math.random=random;}
 }
});
test('Contra-Maré reflects real crab fragments, not active leg contact, and never breaks core shield',()=>{
 const s=start(17),b=s.tower.crab,p=s.player;p.x=300;p.blood=25;
 Object.assign(b,{action:'recover',timer:9,target:'rear-left',arrived:true});
 const z={kind:'fragment',x:332,y:620,vx:-525,vy:0,life:2,delay:0};b.shots.push(z);
 const hp=b.hp;step(s,{parryPressed:true});assert.ok(z.reflected);assert.equal(z.vx,525);assert.equal(p.blood,40);assert.equal(s.hits,0);assert.equal(b.hp,hp);
 // A reflected bolt reaches the protected core, but the blood aura remains.
 b.legs.forEach(l=>{l.hp=0;l.broken=2;});Object.assign(b,{hp:1,action:'core',shielded:true,timer:10});
 const bb=C.bounds(C.geometry(b).core);
 b.shots=[{kind:'fragment',x:bb.x+bb.w/2,y:bb.y+bb.h/2,vx:100,vy:0,life:2,reflected:true}];
 step(s);assert.equal(b.hp,1);assert.equal(b.shielded,true);assert.equal(b.action,'core');
});
test('both crab combat arenas remain winnable using movement, jumping, blood and optional timed parry',()=>{
 for(const room of [15,17]){
  const s=start(room),b=s.tower.crab,p=s.player;let last={},side=0,prevTarget='';
  const random=Math.random;
  try{for(let i=0;i<15000&&s.mode==='playing'&&s.tower?.crab===b&&!b.complete&&b.action!=='pursuit';i++){
   let target=p.x,jump=false,shoot=false,parry=false;
   const close=b.shots.find(z=>!z.reflected&&!(z.delay>0)&&Math.abs(z.x-p.x)<55&&Math.abs(z.y-(p.y-40))<47);
   if(close&&p.parryCooldown<=0)parry=true;
   if(b.action==='core'){target=b.x-250;shoot=Math.abs(p.x-target)<20&&p.facing===1&&p.spitCooldown<=0;if(Math.abs(p.x-target)<20&&p.facing!==1)target=p.x+18;}
   else if(b.action==='coreOpen'){target=b.x;jump=p.grounded;}
   else if(b.target&&['windup','active','recover','leap','landing'].includes(b.action)){
    const g=C.geometry({...b,action:'recover'}),surf=g.surfaces[Math.floor(g.surfaces.length/2)];
    if(surf){let x=surf.x+surf.w/2;target=x;if(prevTarget!==b.target){side=b.target.endsWith('left')?-1:1;prevTarget=b.target;}
    if(b.action!=='recover'){target=x+side*120;if(b.action==='leap'||b.action==='landing')target=b.leapTo+side*250;}
    if(p.grounded&&Math.abs(x-p.x)<220&&b.action==='recover')jump=true;
    if(close&&p.grounded&&!parry)jump=true;}
   }else {target=b.x+(p.x<b.x?-1:1)*240;prevTarget='';}
   const dx=target-p.x-p.vx*Math.abs(p.vx)/(p.grounded?6800:4800),axis=Math.abs(dx)>7?Math.sign(dx):0;
   if(b.action==='idle'&&b.timer<=1/120)Math.random=()=>(b.cycle*.373+.143)%1;
   step(s,{axis,jumpPressed:jump&&!last.jump,shootPressed:shoot&&!last.shoot,parryPressed:parry&&!last.parry});
   Math.random=random;last={jump,shoot,parry};
  }}finally{Math.random=random;}
  assert.equal(s.mode,'playing');assert.equal(b.hp,room===15?7:0);assert.equal(b.action,room===15?'pursuit':'defeated');assert.ok(p.hp>0);
 }
});
