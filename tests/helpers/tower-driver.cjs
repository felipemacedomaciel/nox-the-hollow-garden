// Deterministic input planner shared by model and keyboard tests. It tests candidate
// jumps on copies, then replays ONLY input on the actual state, never positions.
function towerDriver(M,s,apply){
 const ground=q=>q.tower.floors.find(f=>Math.abs(f.y-q.player.y)<.1&&q.player.x+19>f.x&&q.player.x-19<f.x+f.width);
 const clone=q=>{const v=JSON.parse(JSON.stringify(q));if(v.tower.weight)v.tower.weight=v.tower.puzzles[0];return v;};
 const floor=(q,id)=>q.tower.floors.find(f=>f.id===id);
 const move=(q,x,air=false)=>{const p=q.player;const brake=p.vx*Math.abs(p.vx)/(2*(air?2400:3400));const dx=x-p.x-brake;return Math.abs(dx)>7?Math.sign(dx):0;};
 let jumps=0,waits=0;
 function jumpTo(id){const startId=ground(s)?.id;if(!startId)throw Error('No starting ledge for '+id);let best=null;
  for(let wait=0;wait<=650&&!best;wait+=12)for(const frac of [.5,.82,.18,.94,.06]){
   const q=clone(s),steps=[];const tick=(input={})=>{steps.push(input);M.step(q,input);};
   for(let i=0;i<wait;i++)tick({axis:move(q,floor(q,startId).x+floor(q,startId).width*.5)});
   if(ground(q)?.id!==startId)continue;
   for(let i=0;i<120;i++){const f=floor(q,startId),x=f.x+Math.max(17,Math.min(f.width-17,f.width*frac));if(Math.abs(x-q.player.x)<10&&Math.abs(q.player.vx)<65)break;tick({axis:move(q,x)});if(ground(q)?.id!==startId)break;}
   if(ground(q)?.id!==startId)continue;
   const future=clone(q);for(let i=0;i<60;i++)M.step(future,{});const dest=floor(future,id);const tx=dest.x+dest.width*.5;
   for(let i=0;i<150;i++){const f=floor(q,id);const x=i<40?tx:f.x+f.width*.5;tick({axis:move(q,x,true),jumpPressed:i===0,jumpHeld:i<70,jumpReleased:i===70});if(i>10&&q.player.grounded){if(ground(q)?.id===id&&q.player.x>f.x+8&&q.player.x<f.x+f.width-8)best={steps,wait};break;}}
   if(best)break;
  }
  if(!best)throw Error(`No route from ${startId} to ${id} at ${s.tower.time.toFixed(2)}s`);
  for(const input of best.steps)apply(input);if(ground(s)?.id!==id)throw Error('Replay landed on '+ground(s)?.id+' instead of '+id);apply({});jumps++;waits+=best.wait;
 }
 function charge(){const c=M.TOWER.COUNTERWEIGHT;for(let i=0;i<120&&(Math.abs(s.player.x-c.refillX)>12||Math.abs(s.player.vx)>50);i++)apply({axis:move(s,c.refillX)});for(let i=0;i<280&&s.player.blood<99;i++)apply({});if(s.player.blood<90)throw Error('Refill not reached');apply({axis:1});apply({shootPressed:true});for(let i=0;i<100&&!s.tower.weight.activated;i++)apply({});if(!s.tower.weight.activated)throw Error('Blood missed receiver');}
 function exit(){const q=s.tower;for(let i=0;i<600&&s.tower===q&&s.mode==='playing'&&ground(s)?.id==='exit';i++)apply({axis:1,parryPressed:q.shots.some(z=>z.echo&&!z.reflected&&Math.abs(z.x-s.player.x)<78)});}
 return {jumpTo,charge,exit,ground:()=>ground(s),get result(){return {jumps,waits,mode:s.mode,room:s.tower.room};}};
}
if(typeof module!=='undefined')module.exports=towerDriver;
