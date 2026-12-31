module.exports=function duel(s,M,ctl,max=50000,stopAtEnding=false,stopWhen=null){
 let hold=0,stats={jumps:0,dashes:0,shots:0,phase2:false,phase3:false,shieldBreaks:0,patterns:[],methods:[],ticks:0,wallDashes:0},last={},previousHP=s.abyss.final.hp;
 for(let i=0;i<max&&s.mode==="playing"&&(!stopAtEnding||!s.abyss.ending)&&(!stopWhen||!stopWhen(s));i++){
   const p=s.player,b=s.abyss.final;let input={};
   const diff=b.x-p.x,dir=Math.sign(diff)||1,d=Math.abs(diff),phase=b.phase-1;
   if(!b.awake)input.axis=1;
   else if(["intro","phase","stagger"].includes(b.action))input.axis=d>250?dir:0;
   else if(b.action==="windup"||b.action==="attack"){
     if(!stats.patterns.includes(b.pattern))stats.patterns.push(b.pattern);
     if(b.pattern==="bones"){
       const danger=b.boneXs.some(x=>Math.abs(x-p.x)<58);
       if(danger){
         const options=[];for(let x=1100;x<=2140;x+=10)if(b.boneXs.every(v=>Math.abs(v-x)>70))options.push(x);
         options.sort((a,c)=>Math.abs(a-p.x)-Math.abs(c-p.x));input.axis=Math.sign((options[0]??p.x)-p.x);
       }else if(d>500&&b.boneXs.every(x=>Math.abs(x-(p.x+dir*35))>65))input.axis=dir;
     }else if(b.pattern==="wall"){
       const wall=s.abyss.shots.find(z=>z.owner==="final"&&z.kind==="wall");
       if(wall&&Math.sign(wall.vx)*(p.x-wall.x)>0){
         if(Math.abs(wall.x-p.x)<115&&p.dashCooldown<=0){input.axis=-Math.sign(wall.vx);input.dash=true;}
         else if(d>390)input.axis=dir;
       }else if(d>390)input.axis=dir;
     }else if(b.pattern==="dive"||b.pattern==="cross"&&b.combo===1){
       input.axis=p.x<b.targetX?-1:1;
       if(b.targetX>2010)input.axis=-1;
       if(b.targetX<1230)input.axis=1;
       if(Math.abs(p.x-b.targetX)>180)input.axis=0;
       if(b.action==="attack"&&d<110&&p.dashCooldown<=0)input.dash=true;
     }else if(b.pattern==="cross"){
       if(d>320)input.axis=dir;
       if(b.action==="attack"&&d<110&&p.y<570&&p.dashCooldown<=0)input.dash=true;
     }else if(b.pattern==="fan"||b.pattern==="wave"){
       const shot=s.abyss.shots.filter(z=>z.owner==="final").find(z=>Math.abs(z.x-p.x)<Math.abs(z.vx)*.31+45&&z.vx*(p.x-z.x)>0&&z.y>p.y-140);
       if(shot&&p.grounded)hold=48;
       if(d>410)input.axis=dir;
       if(b.action==="windup"&&d<155)input.axis=-dir;
       if(b.action==="attack"&&shot&&Math.abs(shot.x-p.x)<65&&p.dashCooldown<=0&&p.y>550)input.dash=true;
     }else{
       const speed=b.pattern==="feint"?[968,1111,1250][phase]:[1530,1850,2110][phase],ttc=(b.action==="windup"?Math.max(0,b.timer):0)+d/speed;
       if(ttc<.33&&ttc>.08&&p.grounded)hold=48;
       if(b.action==="attack"&&d<112&&p.dashCooldown<=0&&p.y>537){input.axis=-b.facing;input.dash=true;}
       if(!input.dash&&b.action==="attack"&&d>140&&Math.sign(b.targetX-b.x)!==dir&&b.pattern!=="feint")input.axis=Math.sign(b.targetX-p.x);
     }
   }else if(b.action==="recover"){
     if(b.shielded){
       input.axis=d>315?dir:d<75?-dir:0;
       if(d<570&&d>60&&p.grounded&&(p.blood>25||p.hp>1||p.extraShield)&&p.spitCooldown<=0){input.axis=p.facing===dir?0:dir;if(p.facing===dir)input.shoot=true;}
     }else{
       input.axis=d>45?dir:0;
       if(b.opening==="any"&&b.hp<=20&&!stats.methods.includes("stomp")){if(d<145&&p.grounded)hold=48;}
       else if(d<165&&p.dashCooldown<=0)input.dash=true;
       else if(b.opening==="any"&&d>150&&d<550&&p.grounded&&p.blood>=85&&p.spitCooldown<=0)input.shoot=true;
       else if(b.opening==="any"&&d<70&&p.grounded)hold=48;
     }
   }
   // Read a real approaching cinder in its own attack. The returned shot
   // replenishes blood, so the driver need not abuse the reserve.
   const incoming=s.abyss.shots.find(z=>z.owner==="final"&&z.kind==="cinder"&&!z.reflected&&z.life>0&&[0,.025,.05,.075].some(t=>Math.hypot((z.x+z.vx*t-p.x)/58,(z.y+z.vy*t-(p.y-42))/57)<1.18));
   if(incoming&&b.phase===2&&p.parryUnlocked&&!p.dashActive&&p.parryCooldown<=0&&p.knockback<=0&&p.spitTime<=0){input={axis:0,parry:true};hold=0;}
   else if(incoming&&p.parryTime>0){input={axis:0};hold=0;}
   else if(incoming&&p.parryTime<=0&&p.dashCooldown<=0&&!p.dashActive&&p.knockback<=0){input={axis:-Math.sign(incoming.vx),dash:true};hold=0;}
   if(hold>0){input.jump=true;hold--;}
   for(const [k,v] of [["jump","jumps"],["dash","dashes"],["shoot","shots"]])if(input[k]&&!last[k])stats[v]++;
   if(input.dash&&!last.dash&&b.pattern==="wall"&&b.action==="attack")stats.wallDashes++;
   const wasShielded=b.shielded;ctl(input);if(wasShielded&&!b.shielded&&b.action==="recover")stats.shieldBreaks++;last=input;stats.phase2||=b.phase===2;stats.phase3||=b.phase===3;stats.ticks++;
   if(b.hp!==previousHP){stats.methods.push(b.lastHitMethod);previousHP=b.hp;}
 }
 return {...stats,mode:s.mode,hp:s.player.hp,bossHP:s.abyss.final.hp,defeated:s.abyss.final.defeated,hits:s.hits};
};