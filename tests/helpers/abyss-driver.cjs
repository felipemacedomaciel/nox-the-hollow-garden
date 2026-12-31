module.exports=function route(s,M,ctl){
 let doubles=0,jumps=0,shots=0,dashes=0,defeated=0,falls=0,parries=0,guardBreaks=0,airKills=0,jetVaults=0;
 const A=M.ABYSS,clip=(v,a,b)=>Math.max(a,Math.min(b,v));
 const tick=(input={},n=1)=>{for(let i=0;i<n;i++){const p=s.player;const threat=p.parryUnlocked&&p.parryCooldown<=0&&!p.dashActive&&!input.dash&&s.abyss.shots.some(z=>!z.reflected&&!["shock","bone","wall"].includes(z.kind)&&z.life>0&&[0,.04,.08,.12].some(t=>Math.abs(z.x+z.vx*t-p.x)<37&&z.y+z.vy*t>p.y-97&&z.y+z.vy*t<p.y+21));ctl({...input,parry:!!threat});if(s.events?.some(e=>e.type==="abyssFall"))falls++;defeated+=(s.events||[]).filter(e=>e.type==="enemyDeath").length;parries+=(s.events||[]).filter(e=>e.type==="parrySuccess").length;guardBreaks+=(s.events||[]).filter(e=>e.type==="parryGuardBreak").length;doubles+=(s.events||[]).filter(e=>e.type==="doubleJump").length;}};
 const changed=(q)=>s.abyss!==q||s.mode==="won"||s.abyss.complete;
 const check=msg=>{if(s.mode!=="playing")throw Error(msg+" room "+s.abyss.room+" hp "+s.player.hp)};
 function walk(x,max=1300){const q=s.abyss,initialFalls=falls;for(let i=0;i<max&&Math.abs(s.player.x-x)>7;i++){
   const p=s.player,fragile=q.floors.some(f=>f.kind==="fragile"&&p.grounded&&p.x>=f.x&&p.x<=f.x+f.width&&p.y===f.y),dir=Math.sign(x-p.x),
     meteor=q.rocks.find(a=>Math.abs(a.x-p.x)<100&&dir*(a.x-p.x)>18&&(a.state==="warning"||a.state==="fall"));
   tick({axis:meteor&&!fragile?0:dir});if(changed(q))return true;check("lost walking");if(falls!==initialFalls)return false;
 }tick({},12);return falls===initialFalls;}
 function jump(f,next){
   const initialFalls=falls;if(!walk(f.x+f.width-32))return false;
   const q=s.abyss,p=s.player,need=q.jets.find(j=>j.x>f.x+f.width-25&&j.x<next.x+40),
     meteor=q.rocks.find(a=>Math.abs(a.x-(next.x+58))<100);const high=f.y-next.y>155;let dash=!high&&next.x-(f.x+f.width)>215; if(!high&&f.kind==="fragile"&&need&&p.dashCooldown<=.12)dash=true;
   if(need?.overpass){
     // A safe alternative to waiting: rise vertically on the dry lip, then cross above the active jet.
     for(let k=0;k<900;k++){const phase=(q.time+need.phase)%need.period;if(phase>need.activeAt-.45&&phase<need.activeAt-.30)break;tick();check("waiting vaulted jet");if(falls!==initialFalls)return false;}
     let crossed=false,vaulted=false;for(let k=0;k<175;k++){const go=k>46&&p.y<need.top-7||crossed;crossed||=go;tick({axis:crossed&&p.x<next.x+58?1:0,jump:k<39||k>=42&&k<100});if(falls!==initialFalls)return false;check("vaulted jet");vaulted||=need.state==="active"&&Math.abs(p.x-need.x)<20&&p.y<need.top&&p.airJumpUsed;if(k>10&&p.grounded&&Math.abs(p.y-next.y)<1&&p.x>=next.x-18){jumps++;if(vaulted)jetVaults++;tick({},4);return true;}}return false;
   }
   for(let i=0;i<1800;i++){
     const jetSafe=dash||!need||need.state==="disabled"||((q.time+need.phase)%need.period<need.activeAt-.8);
     const rockSafe=!meteor||((q.time+meteor.phase)%meteor.period<meteor.fallAt-1.1);
     if(f.kind==="fragile"||next.broken<=0&&jetSafe&&rockSafe&&(!dash||p.dashCooldown<=.12))break;tick();check("lost waiting jump");if(falls!==initialFalls)return false;
   }
   for(let i=0;i<150;i++){
     const p=s.player;
     let axis=p.x<next.x+58?1:0;
     const doDash=dash&&i===15;if(doDash)dashes++;

     tick({axis,jump:high?i<44||i>=46&&i<98:i<75,dash:doDash});
     if(changed(q)){jumps++;return true;}if(falls!==initialFalls)return false;
     if(i>5&&p.grounded&&p.x>=next.x-18&&Math.abs(p.y-next.y)<1||q.room===10&&i>85&&q.mobs.some(e=>e.hp>0&&e.floorMin===next.x)&&p.x>next.x+25&&p.x<next.x+next.width-25&&p.y<=next.y){tick({},4);jumps++;return true;}
     if(s.mode!=="playing")throw Error("lost jump");
   }
   return false;
 }
 function seal(a){walk(a.refillX);tick({},210);walk(a.x-105);tick({shoot:true});tick({},55);shots++;if(a.timer<=0&&!a.complete)throw Error("seal not hit");}
 function combat(e,f){
   const q=s.abyss,p=s.player,d=A.E[e.kind],lo=f.x+34,hi=f.x+f.width-34,initialFalls=falls;
   let shootHeld=false,dashHeld=false,jumpHeld=false,jumpFrames=0,previousHP=e.hp,previousHits=s.hits;
   // These decisions inspect signals just as the player can: a purple shield,
   // the attack windup, an open gold mark, and readable positions. All movement
   // and damage goes through ordinary model input or the browser keyboard.
   for(let i=0;i<18000&&e.hp>0;i++){
     check("lost fighting "+e.kind);
     if(s.abyss!==q)throw Error("left room with enemy alive");if(falls!==initialFalls)return false;
     const dx=e.x-p.x,dist=Math.abs(dx),toward=dx<0?-1:1,
       away=-toward,onGround=p.grounded&&Math.abs(p.y-f.y)<3,open=A.mobOpen(e),
       canShoot=p.spitCooldown<=.001&&p.spitTime<=.001&&p.knockback<=.001&&p.blood>=25,
       canDash=p.dashCooldown<=.001&&p.knockback<=.001;
     let target=p.x,shoot=false,dash=false,jump=false;
     if(p.x<lo)target=lo+25;else if(p.x>hi)target=hi-25;
     else if(e.echoWard){target=clip(e.x-toward*225,lo,hi);if(dist>=155&&dist<=330&&onGround&&(e.action==="windup"||q.shots.some(z=>z.owner===e.id&&!z.reflected)))target=p.x;}else if(e.shielded){
       if(p.blood<25){const refill=(A.ROOMS[q.room].refills||[]).find(z=>z.x>=f.x&&z.x<=f.x+f.width);if(refill)target=refill.x;}
       else if(onGround&&Math.abs(p.y-e.y)<100&&dist>=100&&dist<440&&canShoot&&!shootHeld){target=p.facing===toward?p.x:p.x+20*toward;shoot=p.facing===toward;}
       else target=clip(e.x-toward*220,lo,hi);
     }else if(open&&e.skyRecovery){
       jumpFrames=0;const head=e.y-A.height(e);target=p.y<head-8?clip(e.x,lo,hi):clip(e.x-toward*82,lo,hi);
       if(onGround&&!jumpHeld)jump=true;
       else if(!p.grounded&&p.vy<-60)jump=true;
       else if(!p.grounded&&!p.airJumpUsed&&p.vy>=-60&&!jumpHeld&&p.y<f.y-110&&p.y>head-18)jump=true;
     }else if(open){
       if(p.facing!==toward&&p.spitTime<=0){tick({axis:toward});continue;}
       // Preserve blood where possible, but use safe ranged attacks when there is
       // space and a shot available. Dash is the primary finishing attack.
       if(onGround&&dist>= (e.perch?55:125)&&dist<=450&&canShoot&&!shootHeld&&p.facing===toward&&p.blood>= (e.perch?25:50)){shoot=true;target=p.x;}
       else if(onGround&&dist<=d.half+148&&dist>=45&&canDash&&!dashHeld&&p.facing===toward&&p.spitTime<=.001){
         const finish=p.x+toward*M.C.dashSpeed*M.C.dashDuration;
         if(finish>=lo&&finish<=hi){dash=true;target=p.x+toward*100;}
         else target=clip(e.x-toward*125,lo,hi);
       }else if(dist> d.half+95)target=clip(e.x-toward*(d.half+92),lo,hi);
       else if(dist<d.half+28&&p.spitTime<=.001){
         // Jump above the head and let the normal swept-foot collision bounce.
         if(onGround&&!jumpHeld){jump=true;jumpFrames=82;}
         target=clip(e.x,lo,hi);
       }else if(p.spitTime<=.001)target=e.x;
     }else{
       let desired=clip(e.x-toward*220,lo,hi);
       const incoming=q.shots.find(z=>z.vx*toward<0&&Math.abs(z.x-p.x)<250&&Math.abs(z.y-(p.y-35))<85);
       if(incoming&&onGround&&!jumpHeld){jump=true;jumpFrames=74;desired=p.x;}
       if(e.action==="windup"&&["ember-hopper","lava-worm","ash-bat","obsidian-guard","furnace-knight","ash-wraith"].includes(e.kind)){
         const dst=clip(e.targetX+toward*-150,lo,hi);
         if(Math.abs(p.x-e.targetX)<145)desired=dst;
         if(Math.abs(e.targetX-p.x)<95&&e.timer<.25&&onGround&&!jumpHeld){jump=true;jumpFrames=82;}
       }
       if(e.action==="attack"&&dist<d.half+110&&onGround&&!jumpHeld){jump=true;jumpFrames=82;desired=clip(p.x+away*130,lo,hi);}
       // For the vertical wraith and bat, stand clear of the landing target.
       target=desired;
     }
     if(p.spitTime>.001&&!dash)target=p.x;
     if(jumpFrames>0){jump=true;jumpFrames--;}
     const axis=Math.abs(target-p.x)>10?Math.sign(target-p.x):0;
     if(shoot&&shootHeld)shoot=false;if(dash&&dashHeld)dash=false;
     if(shoot)shots++;if(dash)dashes++;
     tick({axis,jump,dash,shoot});
     shootHeld=shoot;dashHeld=dash;jumpHeld=jump;
     if(s.hits>previousHits){previousHits=s.hits;}
     if(e.hp!==previousHP)previousHP=e.hp;
   }
   if(e.hp>0)throw Error("failed combat "+e.kind+" "+JSON.stringify({hp:e.hp,action:e.action,p:s.player.hp,x:s.player.x,enemyX:e.x,time:q.time}));
   if(e.skyRecovery&&e.hp<=0&&p.airJumpUsed)airKills++;tick({},15);return falls===initialFalls;
 }
 function currentFloor(q){
   for(let i=0;i<150&&!s.player.grounded&&s.mode==="playing";i++)tick();
   check("lost recovering path");const p=s.player;
   return q.floors.findIndex(f=>f.broken<=0&&p.grounded&&Math.abs(p.y-f.y)<1&&p.x+19>f.x&&p.x-19<f.x+f.width);
 }
 function room(index){
   const q=s.abyss,r=A.ROOMS[index];
   if(r.threshold){walk(r.width-62,2000);tick({},20);return;}
   const routeFloors=q.floors.filter(f=>!f.optional);let i=0,tries=0;
   while(i<routeFloors.length&&tries++<95){
     const f=routeFloors[i];let ok=true;
     if(i===0&&q.echo&&!q.echo.complete){
       for(let k=0;k<650&&!q.echo.complete;k++)tick();
       if(!q.echo.complete)throw Error("Echo not returned "+index);
     }
     for(const e of q.mobs.filter(z=>z.floorMin===f.x&&z.hp>0))if(!combat(e,f)){ok=false;break;}
     if(ok&&q.seal&&q.seal.x>=f.x&&q.seal.x<=f.x+f.width&&!q.seal.complete)seal(q.seal);
     if(ok&&q.plate&&q.plate.x>=f.x&&q.plate.x<=f.x+f.width&&!q.plate.complete){ok=walk(q.plate.x);if(ok){for(let k=0;k<130&&q.plate.timer<=0;k++)tick();if(q.plate.timer<=0)throw Error("pressure plate not activated");}}
     if(ok&&i<routeFloors.length-1)ok=jump(f,routeFloors[i+1]);
     if(changed(q))return;
     if(ok){i++;continue;}
     const landed=currentFloor(q);if(landed<0)throw Error("No reachable floor after interrupted jump: "+index+"/"+i+" "+JSON.stringify({x:s.player.x,y:s.player.y}));i=landed;
   }
   if(tries>=95)throw Error("too many retries in room "+index);
   walk(r.width-62);tick({},180);
   if(!changed(q))throw Error("exit blocked "+index+" "+JSON.stringify({x:s.player.x,y:s.player.y,seal:q.seal?.complete,plate:q.plate?.complete,mobs:q.mobs.map(e=>[e.kind,e.hp])}));
 }
 return {room,jump,walk,combat,result:()=>({doubles,jumps,shots,dashes,defeated,parries,guardBreaks,airKills,jetVaults,mode:s.mode,room:s.abyss.room,hp:s.player.hp,complete:s.abyss.complete,hits:s.hits,falls})};
};
