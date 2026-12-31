(function(root){
  "use strict";
  const {stopDashOnHit}=root.NoxLagoonModel||(typeof module!=="undefined"?require("./lagoon.js"):null);
  const floor=(x,y,width,kind="stone",safe=false)=>({x,y,width,kind,safe});
  const safe=(x,y,w)=>floor(x,y,w,"stone",true);
  const fragile=(x,y,w)=>floor(x,y,w,"fragile");
  const jet=(x,phase=0,hard=false)=>({x,phase,period:hard?3.85:4.5,w:hard?78:62,top:hard?335:390,warningAt:hard?1.25:2.2,activeAt:hard?1.95:3.15,endAt:hard?3.5:4.05});
  const rock=(x,phase=0,breakIndex=-1)=>({x,phase,period:4.65,r:35,breakIndex,warningAt:1.95,fallAt:2.8,endAt:3.78});
  const mob=(kind,x,floorIndex,echoWard=false)=>({kind,x,floorIndex,echoWard});
  const refuge=name=>({name,width:1440,spawn:{x:120,y:660},checkpoint:true,bonfire:{x:710,y:660},floors:[safe(0,660,1440)],jets:[],rocks:[],mobs:[]});
  const ROOMS=[
    {name:"Ruínas do Abismo",width:3360,spawn:{x:120,y:660},
      floors:[safe(0,660,610),floor(705,650,190),floor(1040,610,145),safe(1300,660,370),floor(1865,445,205),floor(2170,570,135),safe(2410,635,200),floor(2710,600,115),safe(3150,660,210)],
      jets:[jet(941,1),jet(1785,2.4,true),jet(2120,.2,true),jet(2960,1.3,true)],rocks:[rock(1490,.7),rock(2240,2.1),rock(2780,.6)],clue:2670,mobs:[mob("cinder-spitter",400,0,true),{...mob("ash-bat",2010,4),perch:true,skyRecovery:true,patrolMin:2000}],bonus:{...floor(260,415,220),optional:true},refills:[{x:370,y:415,cap:35}]},
    {name:"Travessia das Cinzas",width:3820,spawn:{x:120,y:660},
      floors:[safe(0,660,470),fragile(560,650,170),fragile(825,610,165),safe(1085,660,400),fragile(1630,620,125),safe(1850,640,350),fragile(2300,610,135),floor(2595,405,150),fragile(2840,630,125),safe(3290,660,530)],
      jets:[{...jet(515,.8,true),top:485,overpass:true},jet(1030,2.1,true),jet(1535,1.8,true),jet(2245,1.4,true),jet(2500,.7,true),jet(3090,2.8,true)],rocks:[rock(1370,1.8),rock(1710,2.1,4),rock(2660,1.1),rock(2920,.3,8),rock(3510,2.3)],
      seal:{x:2110,y:607,refillX:1950,refillY:640,duration:4.8,crossX:2550,jetIndex:4},clue:3400,mobs:[mob("ember-hopper",325,0),mob("cinder-spitter",2100,5,true)]},
    refuge("Fogueira da Brasa"),
    {name:"Passarela das Brasas",width:3380,spawn:{x:120,y:660},
      floors:[safe(0,660,540),floor(660,610,200),safe(960,620,445),floor(1500,405,200),safe(1830,660,530),fragile(2470,610,180),safe(2780,660,600)],
      jets:[jet(598,1),jet(910,2.5),jet(1760,.8,true),jet(2695,2,true)],rocks:[rock(1575,.8),rock(2530,2.4)],mobs:[mob("ember-hopper",1190,2),mob("ash-bat",2110,4),mob("cinder-spitter",3075,6,true),{...mob("ash-bat",1645,3),perch:true,patrolMin:1640}],plate:{x:1320,y:620,duration:11,crossX:1870,jetIndices:[2]},clue:2940},
    {name:"Fortaleza de Obsidiana",width:3890,spawn:{x:120,y:660},
      floors:[safe(0,660,650),floor(750,615,310),safe(1190,660,490),fragile(1740,440,210),safe(2100,625,500),safe(2700,660,1190)],
      jets:[jet(700,.8,true),jet(1120,1.5,true),jet(2025,2.2,true),jet(2650,.4,true)],rocks:[rock(1880,.3),rock(2300,1.6)],
      mobs:[mob("obsidian-guard",440,0),mob("cinder-spitter",1450,2),mob("furnace-knight",3360,5),mob("ember-hopper",2180,4)],refills:[{x:125,y:660,cap:26}]},
    refuge("Fogueira do Ferro"),
    {name:"Desfiladeiro Vulcânico",width:3800,spawn:{x:120,y:660},
      floors:[safe(0,660,500),fragile(610,440,200),safe(930,660,450),floor(1510,600,175),safe(1800,635,500),fragile(2420,600,150),floor(2710,570,200),safe(3250,660,550)],
      jets:[jet(558,.4,true),jet(875,1.7,true),{...jet(1440,2.2,true),top:485,overpass:true},jet(1740,.6,true),jet(2360,2.6,true),jet(3100,.1,true)],rocks:[rock(755,1.4,1),rock(2820,2.4)],
      mobs:[mob("lava-worm",1160,2),mob("cinder-spitter",2070,4),mob("ash-bat",3500,7),mob("ember-hopper",3600,7)],bonus:{...floor(3340,415,250),optional:true},refills:[{x:3465,y:415,cap:35}]},
    {name:"Pontes da Coroa Partida",width:4080,spawn:{x:120,y:660},
      floors:[safe(0,660,510),floor(640,600,160),safe(930,640,570),fragile(1630,420,210),safe(1970,660,560),fragile(2660,610,190),floor(2980,565,180),safe(3290,660,790)],
      jets:[jet(570,1.7,true),jet(860,.8,true),jet(1570,2.5,true),jet(1900,.3,true),jet(2595,2,true),jet(2915,1,true),jet(3220,.5,true)],rocks:[rock(1730,2.3,3),rock(2770,1.4,5)],
      mobs:[mob("ember-hopper",1260,2),mob("ash-bat",2220,4),mob("obsidian-guard",3795,7),mob("cinder-spitter",390,0,true)],plate:{x:1420,y:640,duration:6,crossX:2015,jetIndices:[2,3]},refills:[{x:3370,y:660,cap:26}],clue:3460},
    refuge("Fogueira dos Ecos"),
    {name:"Jardim em Cinzas",width:3980,spawn:{x:120,y:660},
      floors:[safe(0,660,470),floor(570,620,190),floor(900,600,300),safe(1300,660,360),floor(1800,425,180),safe(2110,645,530),fragile(2750,590,190),safe(3070,660,910)],
      jets:[jet(520,.8,true),jet(830,2.1,true),jet(1250,.7,true),jet(1730,1.3,true),jet(2040,2.5,true),jet(2695,.4,true),jet(3000,1.9,true)],rocks:[rock(1090,1.8),rock(2800,2.1,6)],
      seal:{x:1510,y:627,refillX:1365,refillY:660,duration:6,crossX:1820,jetIndex:3},
      mobs:[mob("ember-hopper",1030,2),mob("ash-bat",2380,5),mob("cinder-spitter",3360,7),{kind:"obsidian-guard",x:3730,floorIndex:7,patrolMin:3570},{...mob("ash-bat",1930,4),perch:true,skyRecovery:true,patrolMin:1920}],refills:[{x:3130,y:660,cap:26}],clue:3900},
    {name:"Último Véu",width:4100,spawn:{x:120,y:660},
      floors:[safe(0,660,480),floor(600,430,250),safe(980,650,530),fragile(1630,595,220),safe(1980,660,420),floor(2530,605,200),safe(2860,660,1240)],
      jets:[jet(540,.7,true),jet(915,2.2,true),jet(1570,.4,true),jet(1910,1.6,true),jet(2460,2.8,true),jet(2790,1.3,true)],rocks:[rock(755,1.3),rock(1745,.6,3),rock(2600,2.1)],
      seal:{x:1420,y:617,refillX:1050,refillY:650,duration:5,crossX:2020,jetIndex:2},mobs:[mob("lava-worm",1220,2),mob("cinder-spitter",2230,4),mob("ash-wraith",3550,6),{...mob("ash-bat",780,1),perch:true,patrolMin:770}],clue:4010},
    refuge("Fogueira do Limiar"),
    {name:"Catedral do Abismo",width:2440,spawn:{x:120,y:660},threshold:true,
      floors:[safe(0,660,2440),floor(580,535,210),floor(1590,535,210)],jets:[],rocks:[],mobs:[],clue:2200}
  ];
  const LAVA=741;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const lerp=(a,b,t)=>a+(b-a)*clamp(t,0,1);
  const E=Object.freeze({
    "ember-hopper": {name:"Saltarilho de Brasa",hp:2,half:28,height:64,artW:111,artH:111,pRange:125,range:440,windup:.66,attack:.68,recover:1.55},
    "ash-bat": {name:"Morcego de Cinzas",hp:1,half:29,height:49,artW:70,artH:70,pRange:125,range:460,windup:.66,attack:.53,recover:1.5,air:158},
    "obsidian-guard": {name:"Sentinela de Obsidiana",hp:3,half:43,height:82,artW:119,artH:119,pRange:110,range:430,windup:.92,attack:.75,recover:2.45,shield:true},
    "cinder-spitter": {name:"Cuspidor de Brasas",hp:2,half:32,height:66,artW:85,artH:85,pRange:35,range:530,windup:.82,attack:.62,recover:1.58},
    "lava-worm": {name:"Verme de Lava",hp:2,half:37,height:68,artW:125,artH:125,pRange:105,range:415,windup:.9,attack:.78,recover:2.2},
    "furnace-knight": {name:"Cavaleiro da Fornalha",hp:6,half:56,height:116,artW:210,artH:210,pRange:250,range:590,windup:1.05,attack:.8,recover:2.6,mini:true},
    "ash-wraith": {name:"Espectro das Cinzas",hp:7,half:55,height:112,artW:194,artH:194,pRange:230,range:615,windup:1.1,attack:.9,recover:2.8,mini:true,air:138}
  });
  const room=s=>ROOMS[s.abyss.room];
  const right=s=>room(s).width-62;
  const emit=(s,type,x,y,extra={})=>s.events.push({type,x,y,...extra});
  const checkpointFor=i=>{for(let j=i;j>=0;j--)if(ROOMS[j].checkpoint)return j;return 0;};
  const action=(e,name,t)=>{e.action=name;e.age=0;e.timer=t;e.duration=t;};
  const half=e=>E[e.kind].half;
  const height=e=>E[e.kind].height;
  const active=e=>e.hp>0&&e.action!=="burrow";
  const mobOpen=e=>active(e)&&!e.echoWard&&!e.shielded&&e.hurt<=0&&e.action==="recover";
  const miniBoss=s=>s.abyss?.final?.awake?s.abyss.final:s.abyss?.mobs?.find(e=>E[e.kind].mini&&e.awake);



  // Vesper: three escalating phases, one permitted hit per opening.
  const FINAL=Object.freeze({name:"Vesper",maxHP:21,half:27,height:101,left:1080,right:2160,ground:660,wallTop:300,wallHalf:22,boneHalf:20,introDuration:5.2});
  const FINAL_PATTERNS=Object.freeze({dash:"guard",dive:"any",fan:"shield",feint:"guard",wave:"any",combo:"guard",wall:"shield",cross:"guard",bones:"shield",rush:"any",barrage:"guard",pounce:"any"});
  const FINAL_ROTATIONS=Object.freeze([
    ["dash","dive","fan","feint","rush","wave","wall"],
    ["combo","wall","barrage","cross","pounce","fan","feint","rush","wave"],
    ["bones","cross","rush","wall","barrage","pounce","combo","bones","feint"]
  ]);
  function buildFinal(){return {name:FINAL.name,kind:"sequestrador",hp:FINAL.maxHP,maxHP:FINAL.maxHP,x:1420,y:660,homeY:660,awake:false,phase:1,action:"intro",age:0,timer:FINAL.introDuration,duration:FINAL.introDuration,facing:1,cycle:0,pattern:"dash",opening:"none",shielded:false,targetX:1420,targetY:660,startX:1420,startY:660,hurt:0,lastDashHit:-1,deathTime:0,defeated:false,combo:0,hitThisAttack:false,aim:0,lastHitMethod:null,refilled:false,boneXs:[],wallX:1080,wallDir:1};}
  const finalOpen=b=>b?.awake&&b.hp>0&&b.action==="recover"&&b.hurt<=0&&!b.shielded&&b.opening!=="none";
  const finalAccept=(b,method)=>finalOpen(b)&&["stomp","dash","blood"].includes(method);
  function finalWound(s,b,method,restore){
    if(!finalAccept(b,method)){
      emit(s,"enemyGuard",b.x,b.y-FINAL.height);
      return false;
    }
    b.hp--;b.hurt=.20;b.lastHitMethod=method;
    emit(s,method==="blood"?"bloodHit":"enemyStomp",b.x,b.y-FINAL.height*.65,{method});
    if(restore&&method!=="blood")restore(s);
    if(b.hp===0){action(b,"death",1.35);b.deathTime=0;s.abyss.shots=s.abyss.shots.filter(z=>z.owner!=="final");emit(s,"enemyDeath",b.x,b.y-50);return true;}
    if((b.hp===14&&b.phase===1)||(b.hp===7&&b.phase===2)){
      b.phase++;b.cycle=0;action(b,"phase",b.phase===3?2.0:1.15);s.abyss.shots=s.abyss.shots.filter(z=>z.owner!=="final");emit(s,"finalPhase",b.x,b.y-50,{phase:b.phase});
    }else action(b,"stagger",.20);
    return true;
  }

  function finalRecover(s,b){
    b.y=FINAL.ground;b.opening=FINAL_PATTERNS[b.pattern]==="guard"?"none":"any";b.refilled=false;
    // As in ordinary mobs, the violet shield is a separate protection, not
    // a mandatory attack window. Breaking it grants a normal opening.
    b.shielded=FINAL_PATTERNS[b.pattern]==="shield"&&(b.pattern!=="wall"||b.phase>=2);
    const windows=b.shielded?[1.70,1.55,1.45]:b.opening==="none"?[.17,.12,.09]:[.86,.76,.68];
    action(b,"recover",windows[b.phase-1]);
    // Emergency reserves keep the last shield solvable, but do not fill up at
    // every violet opening. The player can still recover by landing hits/parries
    // or deliberately trade a shield for a full vial.
    const p=s.player,lastShield=p.hp<=1&&!p.extraShield;
    if(b.shielded&&p.blood<=25&&(lastShield||s.time>=(b.nextReserveAt||0))){p.blood=26;b.refilled=true;b.nextReserveAt=s.time+18;emit(s,"finalRefill",p.x,p.y-40);}
  }
  function finalBreakShield(s,b){
    if(!b.shielded||b.action!=="recover")return false;
    b.shielded=false;b.hurt=0;b.opening="any";
    // One shot breaks protection, not HP; a fresh window allows stomp/dash
    // even if the player had only the emergency charge.
    action(b,"recover",[1.02,.94,.86][b.phase-1]);
    emit(s,"finalShieldBreak",b.x,b.y-FINAL.height*.5,{phase:b.phase,pattern:b.pattern});
    return true;
  }
  function finalWindup(s,b,kind,combo=0){
    const p=s.player,i=b.phase-1;
    b.pattern=kind;b.combo=combo;b.hitThisAttack=false;if(kind==="bones")b.lastBoneImpact=-1;b.opening="none";b.shielded=false;
    b.startX=b.x;b.startY=b.y;if(!["cross","pounce"].includes(kind)||combo===0)b.y=FINAL.ground;b.targetY=FINAL.ground;b.facing=p.x<b.x?-1:1;
    if(kind==="dive"||kind==="pounce"&&combo===0){
      b.targetX=clamp(p.x,FINAL.left,FINAL.right);action(b,"windup",[.67,.56,.49][i]);
    }else if(kind==="fan"||kind==="barrage"){
      b.targetX=b.x;b.aim=Math.atan2(clamp(p.y-38,440,615)-(b.y-50),p.x-b.x);
      action(b,"windup",kind==="barrage"&&combo?[.64,.55,.48][i]:[.76,.64,.55][i]);
    }else if(kind==="wave"){
      b.targetX=b.x;action(b,"windup",[.75,.64,.55][i]);
    }else if(kind==="wall"){
      b.targetX=b.x;b.wallX=p.x<(FINAL.left+FINAL.right)/2?FINAL.right:FINAL.left;
      b.wallDir=b.wallX===FINAL.left?1:-1;action(b,"windup",[.83,.72,.63][i]);
    }else if(kind==="bones"){
      b.targetX=b.x;
      const locked=clamp(Math.round(p.x/40)*40,FINAL.left+50,FINAL.right-50);
      b.boneXs=Array.from(new Set([locked,...[-440,-220,220,440].map(dx=>locked+dx).filter(x=>x>FINAL.left+30&&x<FINAL.right-30)]));
      // Ensure additional distinct columns while retaining at least 130px safe corridors.
      for(const x of [FINAL.left+95,FINAL.left+535,FINAL.right-95])if(b.boneXs.length<5&&b.boneXs.every(v=>Math.abs(v-x)>=170))b.boneXs.push(x);
      b.boneXs.sort((a,b)=>a-b);action(b,"windup",combo?.53:.65);
    }else if(kind==="feint"){
      b.targetX=clamp(b.x+b.facing*300,FINAL.left,FINAL.right);action(b,"windup",[.76,.65,.57][i]);
    }else if(kind==="cross"){
      if(combo===0){b.targetX=b.x<(FINAL.left+FINAL.right)/2?FINAL.right:FINAL.left;b.targetY=FINAL.ground-162;}
      else{b.targetX=clamp(p.x,FINAL.left,FINAL.right);b.targetY=FINAL.ground;}
      b.facing=b.targetX<b.x?-1:1;action(b,"windup",combo?.50:.61);
    }else{
      b.targetX=b.x<(FINAL.left+FINAL.right)/2?FINAL.right:FINAL.left;
      b.facing=b.targetX<b.x?-1:1;action(b,"windup",kind==="rush"&&combo===1?[.75,.67,.60][i]:combo?[.56,.50,.46][i]:[.65,.56,.49][i]);
    }
    emit(s,"enemyWarning",b.x,b.y-FINAL.height);
  }
  function finalProjectile(s,b,kind,angle,speed,y,life,x=b.x+Math.cos(angle)*31){
    const boost=s.player.parryUnlocked&&!["wall","bone"].includes(kind)?1.5:1;
    const z={owner:"final",kind,x,y,vx:Math.cos(angle)*speed*boost,vy:Math.sin(angle)*speed*boost,age:0,life:life/boost,minX:FINAL.left-45,maxX:FINAL.right+45};
    s.abyss.shots.push(z);
  }
  function finalStep(s,dt,damage,restore,dashTouches){
    const b=s.abyss.final,p=s.player;if(!b?.awake)return;
    p.x=clamp(p.x,FINAL.left-31,FINAL.right+29);
    const prevX=b.x,prevY=b.y;b.age+=dt;b.timer-=dt;b.hurt=Math.max(0,b.hurt-dt);
    if(b.action==="intro"){p.facing=b.x<p.x?-1:1;b.facing=-p.facing;Object.assign(p,{vx:0,vy:0,y:660,previousY:660,grounded:true,coyote:.11,jumpBuffer:0,dashTime:0,dashActive:false,spitTime:0,knockback:0,dropThroughId:null,dropThroughY:null});p.dashCooldown=Math.max(0,p.dashCooldown-dt);p.spitCooldown=Math.max(0,p.spitCooldown-dt);}
    if(b.action==="intro"&&!b.roared&&b.age>=3.35){b.roared=true;emit(s,"finalRoar",b.x,b.y-55,{phase:b.phase});}
    if(b.hp<=0){
      b.deathTime+=dt;if(b.timer<=0&&!b.defeated&&s.mode==="playing"){
        b.defeated=true;s.kills=(s.kills||0)+1;beginEnding(s);
      }return;
    }
    const i=b.phase-1;
    if(["intro","phase","stagger","recover"].includes(b.action)){
      if(b.timer<=0){const pattern=FINAL_ROTATIONS[i];finalWindup(s,b,pattern[b.cycle++%pattern.length]);}
    }else if(b.action==="windup"){
      if(b.pattern==="dive"||b.pattern==="cross"||b.pattern==="pounce"&&b.combo===0)b.y=lerp(b.startY,FINAL.ground-(b.pattern==="cross"?162:200),b.age/b.duration);
      else if(b.pattern==="feint")b.x=clamp(b.startX-b.facing*35*Math.sin(Math.PI*clamp(b.age/b.duration,0,1)),FINAL.left,FINAL.right);
      if(b.timer<=0){b.startX=b.x;b.startY=b.y;b.hitThisAttack=false;
        const distance=Math.abs(b.targetX-b.x),duration=b.pattern==="dive"||b.pattern==="cross"&&b.combo===1||b.pattern==="pounce"&&b.combo===0?[.33,.29,.26][i]:["fan","barrage"].includes(b.pattern)?.55:b.pattern==="wave"?.69:b.pattern==="wall"?(FINAL.right-FINAL.left+95)/[820,950,1110][i]:b.pattern==="bones"?.92:b.pattern==="feint"?[.26,.23,.20][i]:Math.max(.20,distance/[2000,2440,2850][i]);
        action(b,"attack",duration);
        emit(s,"finalAttack",b.x,b.y-48,{pattern:b.pattern,combo:b.combo,phase:b.phase});
        if(b.pattern==="fan"||b.pattern==="barrage"){
          for(const angle of b.pattern==="barrage"?[-.56,-.28,0,.28,.56]:[-.26,0,.26])finalProjectile(s,b,"cinder",b.aim+angle,[590,680,760][i],b.y-50,1.55);
          emit(s,"spore",b.x,b.y-50);
        }else if(b.pattern==="wave"){
          for(const dir of [-1,1])finalProjectile(s,b,"shock",dir>0?0:Math.PI,[610,720,820][i],b.y-12,2.2);
          emit(s,"enemySlam",b.x,b.y);
        }else if(b.pattern==="wall"){
          finalProjectile(s,b,"wall",b.wallDir>0?0:Math.PI,[820,950,1110][i],FINAL.ground-10,2,b.wallX);
          emit(s,"enemySlam",b.x,b.y);
        }else if(b.pattern==="bones"){
          for(const x of b.boneXs)finalProjectile(s,b,"bone",Math.PI/2,790,20,1.1,x);
          emit(s,"enemySlam",b.x,b.y);
        }else emit(s,"charge",b.x,b.y-48);
      }
    }else if(b.action==="attack"){
      const ranged=["fan","barrage","wave","wall","bones"].includes(b.pattern);
      const t=clamp(b.age/b.duration,0,1);
      b.x=lerp(b.startX,b.targetX,t);b.y=lerp(b.startY,b.targetY,t);
      const dx=b.x-prevX,dy=b.y-prevY,px=p.x,py=p.y-39;
      let lo=0,hi=1;
      const slab=(start,delta,min,max)=>{if(Math.abs(delta)<1e-8)return start>=min&&start<=max;const a=(min-start)/delta,c=(max-start)/delta;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));return lo<=hi;};
      if(!ranged&&!b.hitThisAttack&&slab(prevX,dx,px-45,px+45)&&slab(prevY-48,dy,py-68,py+68)&&damage(s,b.x))b.hitThisAttack=true;
      if(b.timer<=0){
        // The second strike gets its own tell. Never make the returning cut unexpected.
        if(b.pattern==="rush"&&b.combo<2)finalWindup(s,b,b.pattern,b.combo+1);
        else if(["combo","cross","bones","barrage","pounce"].includes(b.pattern)&&b.combo===0)finalWindup(s,b,b.pattern,1);
        else finalRecover(s,b);
      }
    }
    if(s.mode!=="playing")return;
    if(b.shielded&&b.action==="recover"){
      if(dashTouches(p,b,FINAL.half,FINAL.height)){b.lastDashHit=p.dashSerial;emit(s,"enemyGuard",b.x,b.y-FINAL.height);}
      const head=b.y-FINAL.height;
      if(Math.abs(p.x-b.x)<=FINAL.half+15&&p.vy>0&&p.previousY<=head+10&&p.y>=head-2&&p.y<head+38){p.y=head-2;p.vy=-435;p.grounded=false;p.coyote=p.jumpBuffer=p.dashTime=0;p.invulnerable=Math.max(p.invulnerable,.28);emit(s,"enemyGuard",b.x,head);}
      return;
    }
    if(!finalOpen(b))return;
    if(dashTouches(p,b,FINAL.half,FINAL.height)){b.lastDashHit=p.dashSerial;if(finalWound(s,b,"dash",restore))stopDashOnHit(p,b.x,FINAL.half,b.hp);return;}
    const head=b.y-FINAL.height;
    if(Math.abs(p.x-b.x)<=FINAL.half+15&&p.vy>0&&p.previousY<=head+10&&p.y>=head-2&&p.y<head+38){
      p.y=head-2;p.vy=-610;p.grounded=false;p.coyote=p.jumpBuffer=p.dashTime=0;p.invulnerable=Math.max(p.invulnerable,.28);
      finalWound(s,b,"stomp",restore);
    }
  }

  // The finale is simulation-driven, so pause, retry and focus loss behave
  // exactly as elsewhere. It begins only after Vesper has truly fallen.
  function beginEnding(s){
    const p=s.player,q=s.abyss;
    if(q.ending)return;
    q.ending={stage:"settle",time:0,total:0,startY:p.y,companionX:2282,companionVisible:false,doorOpen:false,hug:false,fade:0,done:false};
    Object.assign(p,{vx:0,vy:0,dashTime:0,dashActive:false,spitTime:0,knockback:0,invulnerable:0,jumpBuffer:0});
    q.shots=[];s.bloodShots=[];
    emit(s,"finalReunion",p.x,p.y);
  }
  // Local-only presentation preview invoked by the explicit ending query. The
  // normal campaign can only reach beginEnding after the real duel.
  function previewEnding(s){
    const b=s.abyss?.final,p=s.player;if(!b||s.mode!=="playing"||s.abyss.ending)return false;
    Object.assign(b,{hp:0,awake:true,defeated:true,action:"death",deathTime:1.35,timer:0});
    s.abyss.complete=true;Object.assign(p,{x:1785,y:660,previousY:660,grounded:true,facing:1,vx:0,vy:0});
    beginEnding(s);return true;
  }
  function endStep(s,dt){
    const q=s.abyss,e=q.ending,p=s.player;if(!e||e.done)return;
    e.time+=dt;e.total+=dt;q.time+=dt;
    const stage=name=>{e.stage=name;e.time=0;};
    const walk=(target,speed)=>{
      const dx=target-p.x,n=Math.min(Math.abs(dx),speed*dt);
      p.vx=Math.abs(dx)>1?Math.sign(dx)*speed:0;
      if(Math.abs(dx)>1)p.facing=Math.sign(dx);
      p.x+=Math.sign(dx)*n;p.y=660;p.previousY=660;p.grounded=true;
      if(Math.abs(target-p.x)<=1){p.x=target;p.vx=0;return true;}return false;
    };
    if(e.stage==="settle"){
      p.vx=0;p.y=lerp(e.startY,660,e.time/.4);p.grounded=e.time>=.4;
      if(e.time>=.4)stage("approach");
    }else if(e.stage==="approach"){
      if(walk(2080,255)){p.facing=1;stage("door");}
    }else if(e.stage==="door"){
      p.vx=0;
      if(!e.doorOpen&&e.time>=.4){e.doorOpen=true;e.companionVisible=true;emit(s,"finalDoor",2280,660);}
      if(e.time>=1.18)stage("meet");
    }else if(e.stage==="meet"){
      walk(2140,82);p.facing=1;e.companionX=Math.max(2196,e.companionX-120*dt);
      if(e.companionX<=2196&&p.x>=2139){p.vx=0;stage("reach");}
    }else if(e.stage==="reach"){
      p.vx=0;if(e.time>=.48){e.hug=true;stage("hug");}
    }else if(e.stage==="hug"){
      if(e.time>=6)stage("fade");
    }else if(e.stage==="fade"){
      e.fade=clamp(e.time/1.35,0,1);
      if(e.time>=1.35){e.done=true;s.mode="won";emit(s,"won",p.x,p.y);}
    }
  }

  function buildMob(r,m,i){
    const d=E[m.kind],f=r.floors[m.floorIndex];
    if(!d||!f||f.kind==="fragile")throw new Error("Invalid Abyss mob definition "+m.kind);
    const lo=Math.max(f.x+d.half+18,m.patrolMin??m.x-d.pRange),hi=Math.min(f.x+f.width-d.half-18,m.patrolMax??m.x+d.pRange);
    if(hi<lo)throw new Error("Invalid Abyss patrol "+m.kind);
    const x=clamp(m.x,lo,hi),y=f.y-(d.air||0);
    return {id:i,kind:m.kind,name:d.name,miniboss:!!d.mini,x,y,homeX:x,homeY:f.y,minX:lo,maxX:hi,floorMin:f.x,floorMax:f.x+f.width,
      facing:-1,action:"idle",age:0,timer:.35+i*.16,duration:1.0,hp:d.hp,maxHP:d.hp,shielded:!!d.shield,echoWard:!!m.echoWard,perch:!!m.perch,skyRecovery:!!m.skyRecovery,
      hurt:0,deathTime:0,lastDashHit:-1,dashContactGrace:0,cycle:0,awake:false,aimX:-1,aimY:0,targetX:x,targetY:f.y,attackStartX:x,attackStartY:y,pattern:0};
  }
  function enter(s,index=0){
    const r=ROOMS[index];if(!r)throw new RangeError("Sala do Abismo indisponível.");
    const first=!s.abyss,serial=(s.abyss?.serial||0)+1;
    s.abyss={room:index,serial,time:0,floors:[...r.floors,...(r.bonus?[r.bonus]:[])].map((f,i)=>({...f,id:i,load:0,broken:0})),
      jets:r.jets.map(j=>({...j,state:"idle",height:0})),rocks:r.rocks.map(a=>({...a,state:"idle",y:-60,cycle:-1})),
      mobs:(r.mobs||[]).map((m,i)=>buildMob(r,m,i)),shots:[],seal:r.seal?{...r.seal,timer:0,complete:false}:null,plate:r.plate?{...r.plate,timer:0,progress:0,complete:false}:null,safe:{...r.spawn},complete:false,final:r.threshold?buildFinal():null};
    if(index===6||index===10)s.abyss.echo={x:r.floors[0].width-45,y:620,dir:-1,speed:index===6?425:510,charge:0,complete:false};
    s.tower=null;s.lagoon=null;s.journey=false;s.reward=null;s.abilityReward=null;s.puzzle=null;s.entrance=null;s.enemies=[];s.projectiles=[];s.waves=[];s.bloodShots=[];s.boss.hp=0;s.intro=0;
    Object.assign(s.player,{...r.spawn,previousY:r.spawn.y,vx:0,vy:0,facing:1,grounded:true,coyote:.11,jumpBuffer:0,dropThroughY:null,dropThroughId:null,dashTime:0,dashActive:false,knockback:0,invulnerable:.55,stepDistance:0,spitTime:0,wet:false,bloodUnlocked:true,parryTime:0,parryPoseTime:0,airJumpUsed:false});
    if(first||r.checkpoint||!Number.isInteger(s.abyssCheckpoint))s.abyssCheckpoint=r.checkpoint?index:checkpointFor(index);
    if(first||r.checkpoint){
      Object.assign(s.player,{hp:5,blood:100,extraShield:true,extraShieldCooldown:0,dashCooldown:0,spitCooldown:0});
    }
    emit(s,"abyssRoom",r.spawn.x,r.spawn.y,{room:index});
    if(r.checkpoint)emit(s,"checkpoint",r.bonfire.x,r.bonfire.y);
  }
  const platforms=s=>s.abyss.floors.filter(f=>f.broken<=0);
  const exitOpen=s=>(!s.abyss.echo||s.abyss.echo.complete)&&!room(s).threshold&&(!s.abyss.seal||s.abyss.seal.complete)&&(!s.abyss.plate||s.abyss.plate.complete)&&s.abyss.mobs.every(e=>e.hp<=0);
  function before(s,dt){
    const q=s.abyss;q.time+=dt;
    if(q.seal)q.seal.timer=Math.max(0,q.seal.timer-dt);
    if(q.plate)q.plate.timer=Math.max(0,q.plate.timer-dt);
    for(const f of q.floors){
      if(f.broken>0){f.broken=Math.max(0,f.broken-dt);if(f.broken===0)f.load=0;}
      else if(f.kind==="fragile"){
        const p=s.player,on=p.grounded&&Math.abs(p.y-f.y)<1&&p.x+19>f.x&&p.x-19<f.x+f.width;
        f.load=on?f.load+dt:Math.max(0,f.load-dt*.7);
        if(f.load>=.72){f.broken=3.2;emit(s,"abyssBreak",f.x+f.width/2,f.y);}
      }
    }
    for(let i=0;i<q.jets.length;i++){
      const j=q.jets[i],t=(q.time+j.phase)%j.period,old=j.state;
      const disabled=(q.echo?.complete&&i===0)||q.seal&&q.seal.jetIndex===i&&(q.seal.complete||q.seal.timer>0)||q.plate&&q.plate.jetIndices.includes(i)&&(q.plate.complete||q.plate.timer>0);
      j.state=disabled?"disabled":t<j.warningAt?"idle":t<j.activeAt?"warning":t<j.endAt?"active":"idle";
      j.height=j.state==="active"?Math.min(LAVA-j.top,(t-j.activeAt)*2000):0;
      if(j.state==="active"&&old!=="active")emit(s,"abyssJet",j.x,LAVA);
    }
    for(const a of q.rocks){
      const t=(q.time+a.phase)%a.period,cycle=Math.floor((q.time+a.phase)/a.period),old=a.state;
      a.state=t<a.warningAt?"idle":t<a.fallAt?"warning":t<a.endAt?"fall":"idle";
      a.y=-55+Math.pow(Math.max(0,t-a.fallAt),1.25)*930;
      // Charging a bridge buys one safe crossing. Meteor damage remains live.
      const braced=(q.plate?.timer>0||q.seal?.timer>0)&&a.breakIndex>=0&&
        a.x>(q.plate||q.seal).x&&a.x<(q.plate||q.seal).crossX;
      if(!braced&&a.state==="fall"&&a.breakIndex>=0&&a.cycle!==cycle){
        const f=q.floors[a.breakIndex];
        if(a.y+a.r>=f.y){a.cycle=cycle;f.broken=1.65;emit(s,"abyssBreak",a.x,f.y);}
      }else if(old==="fall"&&a.state!=="fall")emit(s,"abyssMeteor",a.x,LAVA);
    }
  }
  function wound(s,e,how,restore){
    if(!mobOpen(e))return false;
    e.hp--;e.hurt=.62;e.dashContactGrace=Math.max(.4,e.dashContactGrace||0);
    emit(s,how,e.x,e.y-height(e)*.65);
    if(restore)restore(s);
    if(e.hp<=0){action(e,"death",.75);e.deathTime=0;s.kills=(s.kills||0)+1;emit(s,"enemyDeath",e.x,e.y-height(e)*.5);
      if(e.miniboss){s.abyss.shots=s.abyss.shots.filter(z=>z.owner!==e.id);emit(s,"abyssMiniDefeated",e.x,e.y,{name:e.name});}
    }else{e.y=e.homeY;action(e,"recover",e.miniboss?1.36:1.15);}
    return true;
  }
  function shoot(s,overlaps,shot){
    const q=s.abyss,a=q.seal;
    const b=q.final;if(b?.awake&&b.hp>0&&overlaps(b.x-FINAL.half,b.y-FINAL.height,FINAL.half*2,FINAL.height)){if(!finalBreakShield(s,b))finalWound(s,b,"blood");return true;}
    if(a&&!a.complete&&overlaps(a.x-26,a.y-28,52,56)){
      a.timer=a.duration;emit(s,"abyssSeal",a.x,a.y);return true;
    }
    const hits=q.mobs.filter(e=>active(e)&&overlaps(e.x-half(e),e.y-height(e),2*half(e),height(e)));
    if(!hits.length)return false;
    const e=hits.sort((a,b)=>Math.abs(a.x-shot.x)-Math.abs(b.x-shot.x))[0];
    if(e.echoWard){emit(s,"enemyGuard",e.x,e.y-height(e));return true;}
    if(e.shielded){e.shielded=false;e.y=e.homeY;e.hurt=0;e.dashContactGrace=.3;action(e,"recover",2.9);emit(s,"abyssShieldBreak",e.x,e.y-height(e)*.5);return true;}
    if(!wound(s,e,"bloodHit"))emit(s,"enemyGuard",e.x,e.y-height(e));
    return true;
  }
  function fire(s,e,kind,angle,speed,y,life=2.25){
    const boost=s.player.parryUnlocked?1.5:1;
    s.abyss.shots.push({owner:e.id,kind,x:e.x+Math.cos(angle)*half(e)*.65,y,vx:Math.cos(angle)*speed*boost,vy:Math.sin(angle)*speed*boost,life:life/boost,age:0,wardShot:!!e.echoWard,minX:e.floorMin,maxX:e.floorMax});
  }
  function aim(s,e){
    const p=s.player,dy=(p.y-40)-(e.y-height(e)*.46),dx=p.x-e.x,len=Math.hypot(dx,dy)||1;
    e.aimX=dx/len;e.aimY=dy/len;e.facing=dx<0?-1:1;
  }
  function startWindup(s,e,d,locked=false){
    if(!locked){aim(s,e);e.targetX=clamp(s.player.x+((e.kind==="ember-hopper"||e.kind==="ash-bat")?clamp(s.player.vx*.22,-85,85):0),e.minX,e.maxX);}
    e.followup=false;
    e.pattern=e.echoWard?0:e.cycle%2;
    if(e.kind==="obsidian-guard"||e.kind==="furnace-knight"&&e.pattern===0)
      e.targetX=clamp(e.x+e.facing*(e.miniboss?245:220),e.minX,e.maxX);
    e.targetY=e.homeY;
    action(e,"windup",d.windup-(e.miniboss&&e.hp<=Math.floor(e.maxHP/2)?.10:0));
    emit(s,"enemyWarning",e.x,e.y-height(e),{kind:e.kind});
  }
  function startAttack(s,e,d){
    e.attackStartX=e.x;e.attackStartY=e.y;
    action(e,"attack",e.skyRecovery?.78:d.attack);
    const a=Math.atan2(e.aimY,e.aimX),y=e.y-height(e)*.46;
    if(e.kind==="cinder-spitter"){
      // Alternate a single aimed ember and a fork with a clear central lane.
      for(const offset of e.pattern ? [-.20,.20] : [0])fire(s,e,"ember",a+offset,e.echoWard?360:e.pattern?345:370,y);emit(s,"spore",e.x,y);
    }else if(e.kind==="furnace-knight"&&e.pattern===1){
      for(const dir of [-1,1])fire(s,e,"shock",dir>0?0:Math.PI,325,e.homeY-12,2.0);
      emit(s,"enemySlam",e.x,e.homeY);
    }else if(e.kind==="ash-wraith"&&e.pattern===1){
      for(const offset of [-.24,0,.24])fire(s,e,"cinder",a+offset,300,y,2.1);
      emit(s,"spore",e.x,y);
    }else emit(s,e.kind==="obsidian-guard"||e.kind==="furnace-knight"?"charge":"enemyRetreat",e.x,e.y-height(e)*.45);
  }
  function updateEnemy(s,e,dt){
    const d=E[e.kind],p=s.player;
    e.age+=dt;e.timer-=dt;e.hurt=Math.max(0,e.hurt-dt);e.dashContactGrace=Math.max(0,e.dashContactGrace-dt);
    if(e.hp<=0){e.deathTime+=dt;return;}
    if(e.action==="burrow"){if(e.timer<=0)startWindup(s,e,d,true);return;}
    if(e.action==="idle"){
      if(d.air){e.y=lerp(e.y,e.homeY-d.air+Math.sin(s.abyss.time*3+e.id)*7,dt*5);}
      else e.y=e.homeY;
      if(e.kind!=="cinder-spitter"&&e.kind!=="lava-worm"){
        e.x=clamp(e.x+e.facing*(d.mini?34:44)*dt,e.minX,e.maxX);
        if(e.x<=e.minX)e.facing=1;else if(e.x>=e.maxX)e.facing=-1;
      }
      if(e.timer<=0&&(!e.perch||e.awake||p.grounded&&p.x>=e.floorMin&&p.x<=e.floorMax&&p.y===e.homeY)&&(!d.mini||e.awake||p.x>e.floorMin+170)&&Math.abs(p.x-e.x)<d.range&&Math.abs(p.y-e.homeY)<210){
        if(!e.awake){e.awake=true;if(e.miniboss)emit(s,"abyssMiniReveal",e.x,e.y,{name:e.name});}
        if(e.kind==="lava-worm"&&e.cycle%2===0){e.y=e.homeY;aim(s,e);e.targetX=clamp(p.x,e.minX,e.maxX);action(e,"burrow",.55);}
        else startWindup(s,e,d);
      }
    }else if(e.action==="windup"&&e.timer<=0)startAttack(s,e,d);
    else if(e.action==="attack"){
      const t=clamp(e.age/e.duration,0,1);
      if(e.kind==="cinder-spitter"&&e.pattern&&!e.followup&&e.age>=.34){e.followup=true;fire(s,e,"ember",Math.atan2(e.aimY,e.aimX),365,e.y-height(e)*.46);emit(s,"spore",e.x,e.y-height(e)*.46);}
      if(e.kind==="ember-hopper"||e.kind==="lava-worm"){
        e.x=lerp(e.attackStartX,e.targetX,t);
        e.y=e.homeY-Math.sin(Math.PI*t)*(e.kind==="lava-worm"?185:95);
      }else if(e.kind==="ash-bat"){
        e.x=lerp(e.attackStartX,e.targetX,t);e.y=e.skyRecovery?Math.min(e.homeY,lerp(e.attackStartY,e.homeY-187,t)+Math.sin(Math.PI*t)*185):lerp(e.attackStartY,e.homeY,t);
      }else if(e.kind==="obsidian-guard"||e.kind==="furnace-knight"&&e.pattern===0){
        e.x=lerp(e.attackStartX,e.targetX,t);e.y=e.homeY;
      }else if(e.kind==="ash-wraith"){
        e.x=lerp(e.attackStartX,e.pattern===0?e.targetX:e.attackStartX,t);
        e.y=lerp(e.attackStartY,e.homeY,t);
      }
      if(e.timer<=0){e.y=e.skyRecovery?e.homeY-187:e.homeY;action(e,"recover",e.skyRecovery?1.9:d.recover);e.dashContactGrace=.12;}
    }else if(e.action==="recover"&&e.timer<=0){
      e.cycle++;action(e,"idle",d.mini?.75:.6);
    }
  }
  function updateMobs(s,dt,damage,restore,dashTouches,reflect=()=>false){
    const q=s.abyss,p=s.player;
    for(const e of q.mobs){
      const oldHead=e.y-height(e);updateEnemy(s,e,dt);
      if(!active(e))continue;
      const h=height(e),w=half(e),head=e.y-h;
      if(mobOpen(e)&&dashTouches(p,e,w,h)){
        e.lastDashHit=p.dashSerial;e.dashContactGrace=p.dashTime+.6;if(wound(s,e,"enemyStomp"))stopDashOnHit(p,e.x,w,e.hp);
      }
      if(!active(e))continue;
      if(Math.abs(p.x-e.x)<=w+15&&p.vy>0&&p.previousY<=oldHead+9&&p.y>=head-2&&p.y<head+31){
        const open=mobOpen(e);
        p.y=head-2;p.vy=open?-610:-435;p.grounded=false;p.coyote=p.jumpBuffer=p.dashTime=0;p.invulnerable=Math.max(p.invulnerable,.28);
        if(open)wound(s,e,"enemyStomp",restore);
        else{p.vx=(p.x<e.x?-1:1)*260;p.knockback=.18;emit(s,"enemyGuard",e.x,head);}
       }else if(e.dashContactGrace<=0&&Math.abs(p.x-e.x)<w+11&&p.y>head+12&&p.y-82<e.y){
        damage(s,e.x);
      }
    }
    for(const z of q.shots){
      const previousX=z.x,previousY=z.y;z.life-=dt;z.age+=dt;z.x+=z.vx*dt;z.y+=z.vy*dt;
      if(z.life<=0)continue;
      if(z.kind==="shock"&&(z.x<z.minX||z.x>z.maxX)){z.life=0;continue;}
      if(z.kind==="wall"){
        if(z.x<z.minX||z.x>z.maxX){z.life=0;continue;}
        if(Math.max(previousX,z.x)+FINAL.wallHalf>p.x-18&&Math.min(previousX,z.x)-FINAL.wallHalf<p.x+18&&p.y>FINAL.wallTop&&p.y-76<FINAL.ground&&damage(s,z.x))z.life=0;
        continue;
      }
      if(z.kind==="bone"){
        if(Math.abs(z.x-p.x)<FINAL.boneHalf+18&&Math.max(previousY,z.y)+31>p.y-76&&Math.min(previousY,z.y)-31<p.y&&damage(s,z.x)){z.life=0;continue;}
        if(z.y>=FINAL.ground+25){z.life=0;const b=q.final;if(b&&b.lastBoneImpact!==b.combo){b.lastBoneImpact=b.combo;emit(s,"finalBoneImpact",z.x,FINAL.ground,{phase:b.phase,combo:b.combo});}}
        continue;
      }
      if(z.kind!=="shock"&&q.floors.some(f=>f.broken<=0&&z.x>f.x&&z.x<f.x+f.width&&previousY<=f.y&&z.y>=f.y)){z.life=0;continue;}
      const radius=z.kind==="shock"?30:21,vertical=z.kind==="shock"?15:21;
      if(z.reflected){
        if(z.echo)continue;
        const target=q.mobs.find(e=>active(e)&&Math.max(previousX,z.x)+12>=e.x-half(e)&&Math.min(previousX,z.x)-12<=e.x+half(e)&&z.y>=e.y-height(e)-12&&z.y<=e.y+12);
        if(target){if(target.echoWard&&z.owner===target.id&&z.wardShot){target.echoWard=false;target.hurt=0;target.dashContactGrace=.35;action(target,"recover",2.4);emit(s,"parryGuardBreak",target.x,target.y-height(target)*.5,{kind:target.kind,id:target.id});}else if(mobOpen(target))wound(s,target,"bloodHit");else emit(s,"enemyGuard",target.x,target.y-40);z.life=0;}continue;
      }
      if(!z.reflected&&z.kind!=="shock"&&reflect(s,z,previousX,previousY))continue;
      if(!z.reflected&&Math.max(previousX,z.x)+radius>p.x-18&&Math.min(previousX,z.x)-radius<p.x+18&&p.y>z.y-vertical&&p.y-76<z.y+vertical){if(damage(s,z.x))z.life=0;}
    }
    q.shots=q.shots.filter(z=>z.life>0&&z.x>0&&z.x<room(s).width&&z.y<LAVA+60&&z.y>0);
    finalStep(s,dt,damage,restore,dashTouches);
  }
  function after(s,dt,damage,consume){
    if(s.mode!=="playing")return;
    const q=s.abyss,p=s.player,r=room(s);
    if(q.ending)return;
    if(p.y>=LAVA){
      consume(p);s.hits++;emit(s,"hurt",p.x,p.y-40);
      if(p.hp<=0){s.mode="lost";emit(s,"lost",p.x,p.y);return;}
      Object.assign(p,{...q.safe,previousY:q.safe.y,vx:0,vy:0,grounded:true,coyote:.11,invulnerable:1.5,knockback:0,dashTime:0,dashActive:false,jumpBuffer:0,dropThroughY:null,dropThroughId:null,stepDistance:0,spitTime:0,airJumpUsed:false,parryTime:0,parryPoseTime:0});
      s.bloodShots=[];q.shots=[];emit(s,"abyssFall",p.x,p.y);return;
    }
    if(p.grounded){
      const f=q.floors.find(f=>f.safe&&Math.abs(p.y-f.y)<1&&p.x>f.x+48&&p.x<f.x+f.width-48);
      if(f){
        // Preserve the side where Nox actually landed during return trips.
        q.safe={x:clamp(p.x,f.x+60,f.x+f.width-60),y:f.y};
      }
    }
    for(const j of q.jets)if(j.state==="active"&&Math.abs(p.x-j.x)<j.w/2+18&&p.y>LAVA-j.height&&p.y-72<LAVA)damage(s,j.x);
    for(const a of q.rocks)if(a.state==="fall"){
      const dx=Math.max(0,Math.abs(p.x-a.x)-18),dy=Math.max(p.y-72-a.y,a.y-p.y,0);
      if(dx*dx+dy*dy<a.r*a.r)damage(s,a.x);
    }
    if(s.mode!=="playing")return;
    const a=q.seal;
    for(const point of r.refills||[])if(p.grounded&&Math.abs(p.y-point.y)<1&&Math.abs(p.x-point.x)<58&&p.blood<(point.cap??26))p.blood=Math.min(point.cap??26,p.blood+32*dt);
    if(a){
      if(!a.complete&&p.grounded&&Math.abs(p.y-a.refillY)<1&&Math.abs(p.x-a.refillX)<60&&p.blood<26)p.blood=Math.min(26,p.blood+32*dt);
      if(a.timer>0&&!a.complete&&p.grounded&&p.x>=a.crossX){a.complete=true;emit(s,"abyssSolved",p.x,p.y);}
    }
    const plate=q.plate;
    if(plate&&!plate.complete){
      const on=p.grounded&&Math.abs(p.y-plate.y)<1&&Math.abs(p.x-plate.x)<43;
      plate.progress=on?Math.min(.45,plate.progress+dt):Math.max(0,plate.progress-dt*2);
      if(plate.progress>=.45){if(plate.timer<=0)emit(s,"abyssPlate",plate.x,plate.y);plate.timer=plate.duration;}
      if(plate.timer>0&&p.grounded&&p.x>=plate.crossX){plate.complete=true;emit(s,"abyssPlateSolved",p.x,p.y);}
    }
    // A locked door is a real wall just before its visible arch; even an air
    // dash cannot move through it. The unimplemented cathedral gate never
    // opens or triggers a victory screen.
    const barrier=r.width-(r.threshold?230:175);
    if(!exitOpen(s)&&p.x>=barrier){
      p.x=barrier-1;p.vx=0;
      if(r.threshold){if(!q.complete&&p.grounded){q.complete=true;q.final.awake=true;
        p.x=clamp(p.x,FINAL.left-31,FINAL.right+29);p.facing=q.final.x<p.x?-1:1;q.final.facing=-p.facing;
        Object.assign(p,{vx:0,vy:0,y:660,previousY:660,grounded:true,coyote:.11,jumpBuffer:0,dashTime:0,dashActive:false,spitTime:0,spitFired:false,knockback:0,invulnerable:0,dropThroughId:null,dropThroughY:null,stepDistance:0});
        q.shots=[];s.bloodShots=[];emit(s,"abyssComplete",p.x,p.y);emit(s,"finalReveal",q.final.x,q.final.y,{name:FINAL.name,duration:FINAL.introDuration});emit(s,"finalIntro",q.final.x,q.final.y,{name:FINAL.name,duration:FINAL.introDuration});}return;}
      if(!q.gateNotice||q.time-q.gateNotice>3){q.gateNotice=q.time;emit(s,"abyssLocked",p.x,p.y);}return;
    }
    if(p.grounded&&p.x>=r.width-70&&Math.abs(p.y-660)<1&&exitOpen(s)){
      if(q.room+1<ROOMS.length)enter(s,q.room+1);
    }
  }
  const api={ROOMS,E,LAVA,FINAL,FINAL_PATTERNS,FINAL_ROTATIONS,finalOpen,finalAccept,endStep,previewEnding,right,checkpointFor,enter,platforms,exitOpen,before,shoot,updateMobs,after,active,mobOpen,half,height,miniBoss};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.NoxAbyssModel=api;
})(globalThis);
