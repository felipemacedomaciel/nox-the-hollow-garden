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
