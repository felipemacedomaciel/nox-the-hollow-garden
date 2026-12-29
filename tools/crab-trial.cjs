const M=require('../src/game/model'),C=require('../src/game/crab'),D=require('../tests/helpers/tower-driver.cjs');
let s=M.teleport(3,14);M.start(s);let steps=0;
const apply=i=>{M.step(s,i);steps++;};
const move=x=>{let p=s.player,d=x-p.x-p.vx*Math.abs(p.vx)/(2*(p.grounded?3400:2400));return Math.abs(d)>8?Math.sign(d):0;};
const walk=(x,n=2000)=>{for(let i=0;i<n&&s.mode==='playing'&&Math.abs(s.player.x-x)>8;i++)apply({axis:move(x)});};
for(let i=0;i<600&&s.tower.room===14;i++)apply({axis:1});
console.log('entry',s.tower.room,s.mode,s.player.hp);
function fight(){
 let last=-1, lastState='', jumped=false;
 for(let i=0;i<24000&&s.mode==='playing';i++){
  const b=s.tower.crab;if(!b||b.stage==='chase'||b.complete)return;
  const p=s.player;
  if(b.hp!==last){console.log('hp',b.hp,'player',p.hp,p.extraShield,'stage',b.stage,'time',b.time.toFixed(1));last=b.hp;}
  if(b.action==='core'||b.action==='coreOpen'){
    if(b.action==='core'){
      let x=p.blood<=25?(p.x<X?170:1250):(p.x<X?450:990);
      if(Math.abs(p.x-x)>15)apply({axis:move(x)});
      else if(p.grounded){if(p.blood<=25)apply({});else apply({axis:p.x<X?1:-1,shootPressed:p.spitCooldown<=0});}
      else apply({});
    }else apply({axis:move(720),jumpPressed:p.grounded,jumpHeld:true});
    continue;
  }
  if(b.action==='pursuit'){apply({});continue;}
  const target=b.target||b.legs.find((l,j)=>l.hp>0&&(b.stage==='lower'?j<2:j>=2))?.id;
  const q={...b,action:'recover',target},g=C.geometry(q),surf=g.surfaces;
  const x=surf.length?surf[Math.floor(surf.length/2)].x:target?.endsWith('left')?580:860;
  let safe=x+(target?.endsWith('left')?-100:100);
  const jump=b.action==='recover'&&p.grounded;
  if(b.action==='recover'||jump||!p.grounded)apply({axis:move(x),jumpPressed:jump,jumpHeld:true});
  else apply({axis:move(safe)});
 }
}
const X=720;fight();console.log('after fight',s.mode,s.tower.room,s.player.hp,s.player.x,s.tower.crab.action,steps);
if(s.tower.room===16&&s.mode==='playing'){const d=D(M,s,apply);for(const id of s.tower.floors.slice(1).map(f=>f.id)){d.jumpTo(id);console.log('climb',id,s.tower.time.toFixed(1),s.player.hp);}d.exit();console.log('upper',s.tower.room,s.mode);fight();console.log('done',s.mode,s.tower.room,s.tower.crab.action,s.player.hp,steps);if(s.tower.crab.complete){for(let i=0;i<600&&s.mode==='playing';i++)apply({axis:1});console.log('exit',s.mode);}}
