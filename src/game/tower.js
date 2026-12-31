(function(root) {
  'use strict';
  const {stopDashOnHit}=root.NoxLagoonModel||(typeof module!=='undefined'?require('./lagoon.js'):null);
  const Crab=root.NoxCrab||(typeof module!=='undefined'?require('./crab.js'):null);
  const ledge = (id,x,y,width,kind='stone',amp=0,phase=0) => ({id,x,y,width,kind,amp,phase});
  const enemy=(kind,x,y,minX=x,maxX=x,hp=2)=>({kind,x,y,minX,maxX,hp});
  const guardian=(x,y,minX,maxX)=>enemy('guardiao-desmontado',x,y,minX,maxX,2);
  const seal=(x,y,refillX,refillY)=>({kind:'seal',x,y,refillX,refillY});
  const plate=(x,y)=>({kind:'plate',x,y});
  const ghost=(x,y,minX,maxX)=>enemy('sino-fantasma',x,y,minX,maxX,2);
  const mimic=(x,y,minX,maxX)=>({...enemy('mimico-do-campanario',x,y,minX,maxX,3),shielded:true});
  const knight=(x,y)=>({...enemy('cavaleiro-do-bronze',x,y,240,1210,5),shielded:true,miniboss:true,name:'Cavaleiro do Bronze'});
  const executioner=(x,y)=>({...enemy('carrasco-das-correntes',x,y,230,1200,6),miniboss:true,name:'Carrasco das Correntes'});
  const refuge=(name,x)=>({name,minY:0,spawn:{x:150,y:660},exit:{x:1330,y:660},rest:true,checkpoint:true,shrine:{x,y:660},floors:[ledge('base',0,660,1440)]});
  const ROOMS = [
    {name:'Subida do Campanário', minY:-1350, spawn:{x:155,y:660}, exit:{x:1330,y:-1150}, floors:[
      ledge('base',62,660,400), ledge('01',350,545,245), ledge('02',550,430,245),
      ledge('03',840,315,132,'pendulum',150), ledge('04',1130,205,142,'pendulum',110,Math.PI),
      ledge('05',790,90,250), ledge('06',585,-25,240), ledge('07',105,-135,170,'piston',300),
      ledge('08',120,-235,250), ledge('09',340,-350,240), ledge('10',570,-370,188,'bloodLift'),
      ledge('11',780,-580,230,'pendulum',60,2), ledge('12',990,-690,270),
      ledge('13',1210,-805,170,'piston',-430,2.2), ledge('14',590,-920,245), ledge('15',795,-1035,265),
      ledge('exit',1035,-1150,405)], enemies:[guardian(930,90,824,1006),guardian(1125,-690,1035,1215)]},
    {name:'Galeria dos Vitrais', minY:0, spawn:{x:105,y:660}, exit:{x:1330,y:535}, floors:[
      ledge('base',0,660,345), ledge('step',320,555,195), ledge('hall',490,660,420),
      ledge('balcony',610,555,205), ledge('swing',860,555,220,'pendulum',40,1),
      ledge('lower',1030,660,410), ledge('exit',1130,535,310)],
      enemies:[enemy('bell-bat',720,535,500,915),guardian(1135,660,1075,1225)]},
    {name:'Claustro dos Sinos', minY:0, spawn:{x:155,y:660}, exit:{x:1330,y:440}, floors:[
      ledge('base',0,660,480),ledge('01',460,550,200),ledge('02',680,660,360),
      {...ledge('03',1010,660,180,'sealLift'),targetY:545,objective:1},ledge('exit',1180,440,260)],
      enemies:[{...enemy('walking-bell',845,660,735,985,3),echoGuard:true},guardian(375,660,325,435)], objectives:[plate(245,660),plate(920,660)]},
    refuge('Alento dos Sinos',470),
    {name:'Poço dos Contrapesos', minY:-770, spawn:{x:150,y:660}, exit:{x:1330,y:-565}, floors:[
      ledge('base',62,660,360),ledge('01',340,545,240),ledge('02',615,430,170,'pendulum',90),
      ledge('03',920,315,235),{...ledge('04',1170,200,165,'piston',-245,1.8),objective:0},
      ledge('05',770,85,250),ledge('06',490,-30,230),ledge('07',215,-145,235),
      ledge('08',460,-260,210,'pendulum',85,2),ledge('09',735,-375,245),ledge('10',1010,-470,185),ledge('exit',1065,-565,375)],
      enemies:[{...enemy('glass-watcher',1035,315,1035,1035,2),echoGuard:true},guardian(890,85,810,980)], objectives:[seal(485,510,250,660),seal(595,-65,350,-145)]},
    {name:'Trama das Correntes', minY:-630, spawn:{x:155,y:660}, exit:{x:1330,y:-440}, floors:[
      ledge('base',62,660,360),ledge('01',320,545,230),ledge('02',610,430,160,'pendulum',115),
      ledge('03',925,315,160,'pendulum',95,Math.PI),ledge('04',1070,200,300),
      ledge('05',790,85,240),ledge('06',485,-30,250),ledge('07',205,-145,240),
      {...ledge('08',470,-255,200,'piston',180,1.2),objective:1},ledge('09',795,-340,240),ledge('exit',1080,-440,360)],
      enemies:[enemy('chain-weaver',1190,145,1090,1320,2),{...enemy('chain-weaver',570,-65,500,705,2),pattern:'sweep'},guardian(915,-340,835,995)],
      objectives:[plate(1220,200),plate(320,-145)]},
    {name:'Ressonância Perdida',minY:-150,spawn:{x:150,y:660},exit:{x:1330,y:90},floors:[
      ledge('base',62,660,330),ledge('01',340,545,240),ledge('02',620,430,165,'pendulum',85,1),
      ledge('03',890,315,240),ledge('04',1110,200,245),ledge('exit',1180,90,260)],
      enemies:[ghost(970,280,840,1110),guardian(1230,200,1145,1315)]},
    {name:'Portas sem Alma',minY:0,spawn:{x:150,y:660},exit:{x:1330,y:535},floors:[
      ledge('base',62,660,385),ledge('01',395,555,210),ledge('02',560,660,420),
      ledge('03',735,545,240),ledge('04',1030,660,410),ledge('exit',1140,535,300)],
      enemies:[mimic(790,660,615,930),enemy('bell-bat',1190,515,1090,1260,2)],refills:[{x:235,y:660}]},
    refuge('Santuário do Bronze',720),
    {name:'Tribunal do Bronze',minY:0,spawn:{x:155,y:660},exit:{x:1330,y:535},arena:true,floors:[
      ledge('base',0,660,1440),ledge('01',320,550,235),ledge('02',690,515,230),
      ledge('03',980,550,190),ledge('exit',1190,535,250)],
      enemies:[knight(990,660)],refills:[{x:165,y:660}]},
    {name:'Escadaria das Travas',minY:-510,spawn:{x:155,y:660},exit:{x:1330,y:-335},floors:[
      ledge('base',62,660,340),ledge('01',295,545,245),ledge('02',580,430,240),
      {...ledge('03',890,315,165,'piston',-160,1),objective:0},ledge('04',1080,200,280),
      ledge('05',810,85,230),ledge('06',550,-30,240),ledge('07',770,-145,220,'pendulum',70),
      ledge('08',1020,-240,210),ledge('exit',1160,-335,280)],
      enemies:[{...guardian(700,430,615,785),pattern:'lunger'},{...enemy('glass-watcher',1220,200,1220,1220,2),echoGuard:true}],objectives:[seal(450,510,220,660),seal(670,-65,610,-30)]},
    {name:'Pendulares do Abismo',minY:-620,spawn:{x:150,y:660},exit:{x:1330,y:-440},floors:[
      ledge('base',62,660,340),ledge('01',320,545,220),ledge('02',600,430,155,'pendulum',110,0),
      ledge('03',930,315,150,'pendulum',110,Math.PI),ledge('04',1100,200,280),
      ledge('05',810,85,230),ledge('06',540,-30,250),ledge('07',280,-145,245),
      {...ledge('08',560,-255,185,'piston',185,1),objective:1},ledge('09',885,-350,230),ledge('exit',1140,-440,300)],
      enemies:[enemy('chain-weaver',1190,155,1120,1310,2),{...ghost(660,-65,570,770),pattern:'aim-first'}],objectives:[plate(1215,200),plate(390,-145)]},
    refuge('Refúgio das Correntes',570),
    {name:'Jaula do Carrasco',minY:0,spawn:{x:155,y:660},exit:{x:1330,y:535},arena:true,floors:[
      ledge('base',0,660,1440),ledge('01',260,550,210),ledge('02',580,440,225,'pendulum',45,0),
      ledge('03',900,550,200),ledge('exit',1190,535,250)],enemies:[executioner(1050,465)]},
    refuge('Vigília do Último Sino',850),
    {name:'Câmara do Sino Partido',crab:'lower',arena:true,minY:0,spawn:{x:155,y:660},exit:{x:1330,y:660},floors:[ledge('base',0,660,1440)]},
    {name:'A Fuga do Sino',crab:'chase',minY:-1370,spawn:{x:150,y:660},exit:{x:1330,y:-1160},floors:[
      ledge('base',62,660,350),ledge('01',285,550,275),ledge('02',490,440,275),ledge('03',695,330,220,'pendulum',55),
      ledge('04',900,220,270),ledge('05',705,110,280),ledge('06',490,0,270,'piston',80),ledge('07',285,-110,270),
      ledge('08',490,-220,270),ledge('09',695,-330,255,'pendulum',65),ledge('10',920,-440,270),
      ledge('11',740,-550,270),ledge('12',520,-660,270),ledge('13',355,-770,260),
      ledge('14',570,-880,270,'piston',60),ledge('15',800,-990,280),ledge('16',1020,-1080,260),ledge('exit',1160,-1160,280)]},
    {name:'O Último Badalo',crab:'upper',arena:true,minY:0,spawn:{x:155,y:660},exit:{x:1330,y:660},floors:[ledge('base',0,660,1440)],refills:[{x:170,y:660}]},

  ];
  const checkpointFor=room=>{for(let i=room;i>=0;i--)if(ROOMS[i]?.checkpoint)return i;return 0;};
  const COUNTERWEIGHT = Object.freeze({x:665,y:-384,refillX:415,refillY:-350,refillRadius:57,lowY:-370,highY:-490,duration:6.5,speed:100,refillRate:42});
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const approach=(x,target,delta)=>x+clamp(target-x,-delta,delta);
  const emit=(s,type,x,y)=>s.events.push({type,x,y});
  // Each piston pauses at either end, then moves with a smooth, repeatable stroke.
  function pistonProgress(time,phase){const t=((time+phase)%4.8+4.8)%4.8;const ease=v=>v*v*(3-2*v);if(t<.7)return 0;if(t<2.4)return ease((t-.7)/1.7);if(t<3.1)return 1;return 1-ease((t-3.1)/1.7);}
  function place(f,time,weight,dt,puzzles=[]){
    const unlocked=f.objective==null||puzzles[f.objective]?.complete;
    if(f.kind==='pendulum'){const wave=Math.sin(time*1.45+f.phase);f.x=f.homeX+f.amp*wave;f.y=f.homeY+8*wave*wave;}
    if(f.kind==='piston')f.x=f.homeX+f.amp*(unlocked?pistonProgress(f.objective==null?time:Math.max(0,time-(puzzles[f.objective]?.at??0)),f.objective==null?f.phase:0):0);
    if(f.kind==='sealLift')f.y=approach(f.y,unlocked?f.targetY:f.homeY,115*dt);
    if(f.kind==='bloodLift')f.y=approach(f.y,weight.timer>0?COUNTERWEIGHT.highY:COUNTERWEIGHT.lowY,COUNTERWEIGHT.speed*dt);
  }
  function enter(s,index=0) {
    const r=ROOMS[index];
    if(!r) throw new RangeError('Sala do campanário indisponível');
    const first=!s.player.bloodUnlocked;
    const weight=index===0?{timer:0,complete:false,activated:false,refilling:false}:null;
    s.tower={room:index,time:0,resetSerial:(s.tower?.resetSerial||0)+1, floors:r.floors.map(f=>({...f,homeX:f.x,homeY:f.y})),mobs:(r.enemies||[]).map(e=>({...e,homeX:e.x,homeY:e.y,echoGuard:!!e.echoGuard&&s.player.parryUnlocked,facing:-1,action:e.miniboss?'intro':e.kind==='mimico-do-campanario'?'disguise':'patrol',timer:e.miniboss?1.5:e.kind==='guardiao-desmontado'?.8:.65,maxHP:e.hp,cycle:0,age:0,deathTime:0,lastDashHit:-1,dashContactGrace:0})),puzzles:weight?[weight]:(r.objectives||[]).map(o=>({...o,complete:false,progress:0})),weight,shots:[],complete:false};
    if(index===1||index===11)s.tower.echo={x:r.floors.at(-1).x+26,y:r.exit.y-40,dir:1,speed:index===1?355:465,charge:0,complete:false};
    if(r.crab)s.tower.crab=Crab.init(r.crab);
    for(const f of s.tower.floors){place(f,0,weight,0,s.tower.puzzles);f.previousY=f.y;}
    s.lagoon=null; s.journey=false; s.reward=null;s.abilityReward=null; s.puzzle=null; s.entrance=null; s.enemies=[]; s.projectiles=[]; s.bloodShots=[]; s.waves=[]; s.intro=0;
    s.boss.hp=0; s.boss.deathTime=2.3;
    Object.assign(s.player,{...r.spawn,previousY:r.spawn.y,vx:0,vy:0,facing:1,grounded:true,coyote:.11,jumpBuffer:0,dropThroughY:null,dropThroughId:null,towerSupport:"base",dashTime:0,dashActive:false,knockback:0,invulnerable:0,stepDistance:0,spitTime:0,wet:false,bloodUnlocked:true,parryTime:0,parryPoseTime:0,airJumpUsed:false});
    if(first){s.player.extraShield=true;s.player.extraShieldCooldown=0;}
    if(r.checkpoint){s.towerCheckpoint=index;s.player.hp=5;s.player.blood=100;s.player.extraShield=true;s.player.extraShieldCooldown=0;s.player.dashCooldown=0;s.player.spitCooldown=0;}
    else if(!Number.isInteger(s.towerCheckpoint))s.towerCheckpoint=0;
    s.events.push({type:'towerRoom',room:index,x:r.spawn.x,y:r.spawn.y});
    if(r.checkpoint)emit(s,'towerCheckpoint',r.shrine.x,r.shrine.y-60);
  }
  const platforms=s=>s.tower.crab?.stage==='chase' ? s.tower.floors.filter(f=>!f.collapsed) : s.tower.floors;
  const PRACTICE={...ROOMS[3],name:"Treino da Contra-Maré",checkpoint:false,rest:false,shrine:null,arena:true,enemies:[enemy("glass-watcher",890,660,890,890,2)]};
  const practiceMob=()=>({...PRACTICE.enemies[0],homeX:890,homeY:660,facing:-1,action:"patrol",timer:.7,maxHP:2,cycle:0,age:0,deathTime:0,lastDashHit:-1,dashContactGrace:0});
  function practice(s){const q=s.tower;q.practice={successes:0};q.mobs=[practiceMob()];q.shots=[];Object.assign(s.player,{x:580,y:660,previousY:660,grounded:true,vx:0,vy:0,parryUnlocked:true,doubleJumpUnlocked:false,blood:50,hp:5,extraShield:true});s.campaign=false;}
  const exitOpen=s=>(!s.tower.echo||s.tower.echo.complete)&&!s.tower.practice&&(!s.tower.crab||s.tower.crab.stage==='chase'||s.tower.crab.complete&&s.player.doubleJumpUnlocked)&&s.tower.mobs.every(m=>m.hp<=0&&(!m.miniboss||m.deathTime>=.8))&&s.tower.puzzles.every(p=>p.complete);
  function before(s,dt){
    const q=s.tower,p=s.player,w=q.weight;q.time+=dt;
    if(w){const previous=w.timer;w.timer=Math.max(0,w.timer-dt);if(previous>0&&w.timer===0)emit(s,'towerWeightOff',COUNTERWEIGHT.x,COUNTERWEIGHT.y);}
    const supports=p.grounded?q.floors.filter(f=>!f.collapsed&&Math.abs(p.y-f.y)<.2&&p.x+19>f.x&&p.x-19<f.x+f.width):[];
    const support=supports.find(f=>f.id===p.towerSupport)||supports.find(f=>p.x>=f.x&&p.x<=f.x+f.width)||supports[0];
    for(const f of q.floors){
      const x=f.x,y=f.y;
      const riding=f===support;
      place(f,q.time,w,dt,q.puzzles);
      if(riding){p.x+=f.x-x;p.y+=f.y-y;}
      f.previousY=riding?f.y:y;
    }
  }
  function shoot(s,overlaps){
    const w=s.tower.weight,c=COUNTERWEIGHT;
    const target=s.tower.puzzles.find(o=>o.kind==='seal'&&!o.complete&&overlaps(o.x-23,o.y-25,46,50));
    if(target){target.complete=true;target.at=s.tower.time;emit(s,'towerSeal',target.x,target.y);return true;}
    if(!w||!overlaps(c.x-23,c.y-26,46,52))return false;
    w.timer=c.duration;w.activated=true;emit(s,'towerWeightOn',c.x,c.y);return true;
  }
  function action(e,name,timer){e.action=name;e.timer=timer;e.age=0;}
  const active=e=>e.hp>0&&!['dismantle','down','reassemble','disguise','transform','intro'].includes(e.action);
  const miniBoss=s=>s.tower?.crab||s.tower?.mobs.find(e=>e.miniboss);
  const advanced=e=>['sino-fantasma','mimico-do-campanario','cavaleiro-do-bronze','carrasco-das-correntes'].includes(e.kind);
  const mobOpen=e=>e.hp>0&&!e.shielded&&!e.echoGuard&&!(e.hurt>0)&&(e.action==='recover'||e.action==='caught'||(e.kind==='guardiao-desmontado'&&e.action==='patrol'));
  function wound(s,e,how,restore){
    if(!mobOpen(e))return false;
    e.hp--;emit(s,how,e.x,e.y-70);
    if(e.hp===0){action(e,'death',advanced(e)?.9:.5);emit(s,'enemyDeath',e.x,e.y-40);}
    else if(e.kind==='guardiao-desmontado')action(e,'dismantle',4/9);else if(advanced(e)){action(e,'recover',.65);e.hurt=.65;}else{action(e,'recover',.7);e.hurt=.55;}
    if(restore)restore(s);return true;
  }
  function shootMob(s,overlaps){
    if(s.tower.crab)return Crab.shoot(s,overlaps);
    const e=s.tower.mobs.find(e=>active(e)&&overlaps(e.x-half(e),e.y-height(e),2*half(e),height(e)));
    if(!e)return false;
    if(e.shielded){e.shielded=false;emit(s,'towerShieldBreak',e.x,e.y-height(e)/2);
      if(!['jump','dive'].includes(e.action)){action(e,'recover',1.65);e.dashContactGrace=.3;}
      return true;
    }
    if(!wound(s,e,'bloodHit'))emit(s,'enemyGuard',e.x,e.y-65);
    return true;
  }
  const height=e=>e.kind==='sino-fantasma'?70:e.kind==='mimico-do-campanario'?(e.action==='recover'?101:115):e.kind==='cavaleiro-do-bronze'?(e.action==='recover'?116:132):e.kind==='carrasco-das-correntes'?125:e.kind==='bell-bat'?48:e.kind==='chain-weaver'?72:e.kind==='walking-bell'?84:80;
  const half=e=>e.kind==='sino-fantasma'?31:e.kind==='mimico-do-campanario'?43:e.kind==='cavaleiro-do-bronze'?52:e.kind==='carrasco-das-correntes'?48:e.kind==='bell-bat'?(e.action==='patrol'?17:e.action==='windup'?25:34):e.kind==='chain-weaver'?27:e.kind==='walking-bell'?32:e.kind==='guardiao-desmontado'&&e.action==='patrol'?25:31;
  function fire(s,e,kind,vx,vy,y=e.y-32){const boost=s.player.parryUnlocked?1.5:1;s.tower.shots.push({kind,x:e.x,y,vx:vx*boost,vy:vy*boost,source:s.tower.mobs.indexOf(e),resonant:!!e.echoGuard,life:(kind==='wave'||kind==='shock'?1.35:1.8)/boost});}
  function warning(s,e,name,duration){action(e,name,duration);emit(s,'enemyWarning',e.x,e.y-height(e));}
  function recover(e,t=1.5){action(e,'recover',t);}
  function shock(s,e){const f=s.tower.floors.find(f=>f.y===e.y&&e.x>=f.x&&e.x<=f.x+f.width);for(const vx of [-480,480]){fire(s,e,'shock',vx,0,e.y-22);const shot=s.tower.shots.at(-1);shot.minX=f?.x??62;shot.maxX=f?f.x+f.width:1378;}emit(s,'towerImpact',e.x,e.y);}
  function advancedMob(s,e,dt){
    const p=s.player,a=e.action,q=s.tower,kind=e.kind;
    const distance=Math.abs(p.x-e.x),dy=Math.abs(p.y-e.y);
    if(a==='intro'){if(e.timer<=0)action(e,'patrol',.55);return;}
    if(a==='disguise'){if(distance<160&&dy<130){warning(s,e,'transform',.85);emit(s,'towerMimic',e.x,e.y);}return;}
    if(a==='transform'){if(e.timer<=0)action(e,'patrol',.35);return;}
    if(a==='recover'){if(e.timer<=0)action(e,'patrol',kind==='sino-fantasma'?.65:.5);return;}
    if(kind==='sino-fantasma'){
      if(a==='patrol'){
        e.x=clamp(e.x+e.facing*70*dt,e.minX,e.maxX);if(e.x===e.minX||e.x===e.maxX)e.facing=e.x===e.minX?1:-1;
        e.y=approach(e.y,e.homeY+Math.sin(q.time*2.2)*22,95*dt);
        if(e.timer<=0&&distance<440&&dy<260){e.facing=p.x>=e.x?1:-1;e.attackType=(e.cycle++ + (e.pattern==='aim-first'?1:0))%2?'aimed':'wave';e.aimX=p.x;e.aimY=p.y-42;warning(s,e,'windup',e.attackType==='aimed'?.72:.85);}
      }else if(a==='windup'&&e.timer<=0){if(e.attackType==='aimed'){const dx=e.aimX-e.x,dy=e.aimY-(e.y-35),len=Math.max(1,Math.hypot(dx,dy));fire(s,e,'spectral',340*dx/len,340*dy/len,e.y-35);}else{fire(s,e,'spectral',-300,0,e.y-35);fire(s,e,'spectral',300,0,e.y-35);}action(e,'emit',.32);}
      else if(a==='emit'&&e.timer<=0)recover(e,e.attackType==='aimed'?1.45:1.75);
      return;
    }
    if(kind==='mimico-do-campanario'){
      if(a==='patrol'){
        e.facing=p.x<e.x?-1:1;e.x=approach(e.x,clamp(p.x,e.minX,e.maxX),65*dt);
        if(e.timer<=0&&distance<325&&dy<155){e.facing=p.x<e.x?-1:1;warning(s,e,'windup',.75);}
      }else if(a==='windup'&&e.timer<=0){action(e,distance<100?'bite':'charge',distance<100?.35:.52);}
      else if(a==='charge'||a==='bite'){
        if(a==='charge')e.x=clamp(e.x+e.facing*355*dt,e.minX,e.maxX);
        if(e.timer<=0||a==='charge'&&(e.x===e.minX||e.x===e.maxX))recover(e,1.5);
      }
      return;
    }
    if(kind==='cavaleiro-do-bronze'){
      if(a==='patrol'){
        e.facing=p.x<e.x?-1:1;
        // If standing on an elevated ledge, jump back toward the player instead of walking into thin air.
        if(e.y===660)e.x=approach(e.x,clamp(p.x,e.minX,e.maxX),100*dt);
        if(e.timer<=0){
          const mode=e.y<660?1:e.cycle++%3; e.facing=p.x<e.x?-1:1;
          if(mode===1||e.y<660){
            const choices=q.floors.filter(f=>f.kind==='stone'&&f.id!=='exit'&&f.y<660&&f.width>=190);
            const targets=p.y<610&&e.y===660?choices:[q.floors[0]];
            const f=targets.reduce((a,b)=>Math.abs(clamp(p.x,b.x+65,b.x+b.width-65)-p.x)<Math.abs(clamp(p.x,a.x+65,a.x+a.width-65)-p.x)?b:a,targets[0])||q.floors[0];
            e.targetX=clamp(p.x,Math.max(e.minX,f.x+65),Math.min(e.maxX,f.x+f.width-65));e.targetY=f.y;
            warning(s,e,'jump_prepare',.78);
          }else if(mode===0){warning(s,e,'windup',.72);}
          else{warning(s,e,'hammer_prepare',.9);}
        }
      }else if(a==='windup'&&e.timer<=0){action(e,'charge',.6);}
      else if(a==='charge'){
        e.x=clamp(e.x+e.facing*560*dt,e.minX,e.maxX);
        if(e.timer<=0||e.x===e.minX||e.x===e.maxX)recover(e,1.4);
      }else if(a==='hammer_prepare'&&e.timer<=0){shock(s,e);action(e,'hammer',.36);}
      else if(a==='hammer'&&e.timer<=0)recover(e,1.6);
      else if(a==='jump_prepare'&&e.timer<=0){e.fromX=e.x;e.fromY=e.y;action(e,'jump',.9);}
      else if(a==='jump'){
        const t=clamp(e.age/.9,0,1);e.x=e.fromX+(e.targetX-e.fromX)*t;e.y=e.fromY+(e.targetY-e.fromY)*t-Math.sin(Math.PI*t)*150;
        if(e.timer<=0){e.x=e.targetX;e.y=e.targetY;shock(s,e);action(e,'landing',.28);}
      }else if(a==='landing'&&e.timer<=0)recover(e,1.65);
      return;
    }
    // The executioner locks a strike point, then follows through; it never tracks after the warning.
    if(a==='patrol'){
      e.facing=p.x<e.x?-1:1;e.x=approach(e.x,clamp(p.x,e.minX,e.maxX),120*dt);e.y=approach(e.y,e.homeY,145*dt);
      if(e.timer<=0){const type=['whip','vertical','dive'][e.cycle++%3];e.attackType=type;
        e.targetX=clamp(p.x,e.minX,e.maxX);e.targetY=clamp(p.y-15,395,625);e.aimX=p.x;e.aimY=p.y-36;
        warning(s,e,'windup',.9);}
    }else if(a==='windup'&&e.timer<=0){
      action(e,e.attackType,e.attackType==='dive'?.72:.38);
      if(e.attackType==='whip'){for(const y of [e.y-50,e.y-8])fire(s,e,'hook',e.facing*560,0,y);}
      if(e.attackType==='vertical'){const x=e.targetX;q.shots.push({kind:'hook',x,y:210,vx:0,vy:630*(s.player.parryUnlocked?1.5:1),life:.8/(s.player.parryUnlocked?1.5:1)});}
    }else if(['whip','vertical','dive'].includes(a)){
      if(a==='dive'){e.x=approach(e.x,e.targetX,510*dt);e.y=approach(e.y,e.targetY,340*dt);}else e.y=approach(e.y,clamp(e.targetY,445,625),270*dt);
      if(e.timer<=0){e.x=clamp(e.x,e.minX,e.maxX);action(e,'caught',1.8);emit(s,'towerImpact',e.x,e.y);}
    }else if(a==='caught'){e.y=approach(e.y,clamp(e.targetY,445,625),200*dt);if(e.timer<=0)action(e,'up',.75);}
    else if(a==='up'){e.y=approach(e.y,e.homeY,220*dt);if(e.timer<=0)action(e,'patrol',.5);}
  }
  function newMob(s,e,dt){
    const p=s.player,a=e.action,wide=e.kind==='chain-weaver'&&e.pattern==='sweep',near=Math.abs(p.x-e.x)<(e.kind==='chain-weaver'?(wide?180:110):390)&&Math.abs(p.y-e.y)<230;
    if(a==='patrol'){
      if(e.kind==='walking-bell'){
        e.x=clamp(e.x+e.facing*48*dt,e.minX,e.maxX);
        if(e.x===e.minX||e.x===e.maxX)e.facing=e.x===e.minX?1:-1;
      }else if(e.kind==='chain-weaver'){
        e.x=clamp(e.x+e.facing*65*dt,e.minX,e.maxX);if(e.x===e.minX||e.x===e.maxX)e.facing=e.x===e.minX?1:-1;e.y=approach(e.y,e.homeY,115*dt);
      }else if(e.kind==='bell-bat'){
        e.x=approach(e.x,e.homeX,105*dt);e.y=approach(e.y,e.homeY,115*dt);
      }
      if(near&&e.timer<=0){e.facing=p.x<e.x?-1:1;e.aimX=p.x;e.aimY=p.y-38;e.targetX=e.kind==='chain-weaver'&&!wide?e.x:clamp(p.x,e.minX,e.maxX);e.targetY=clamp(p.y-16,e.homeY-45,e.homeY+95);const support=s.tower.floors.filter(f=>e.targetX>=f.x&&e.targetX<=f.x+f.width&&f.y>=e.homeY-20).sort((a,b)=>a.y-b.y)[0];if(support)e.targetY=Math.min(e.targetY,support.y-8);action(e,'windup',e.kind==='walking-bell'?.92:wide?.82:.65);emit(s,'enemyWarning',e.x,e.y-height(e));}
    }else if(a==='windup'&&e.timer<=0){
      if(e.kind==='walking-bell'){if(e.echoGuard){const dx=p.x-e.x,dy=p.y-38-(e.y-38),len=Math.max(1,Math.hypot(dx,dy));fire(s,e,'wave',360*dx/len,360*dy/len,e.y-38);}else{fire(s,e,'wave',-360,0,e.y-20);fire(s,e,'wave',360,0,e.y-20);}action(e,'attack',.25);}
      else if(e.kind==='glass-watcher'){const dx=(e.echoGuard?p.x:e.aimX)-e.x,dy=(e.echoGuard?p.y-38:e.aimY)-(e.y-48),len=Math.max(1,Math.hypot(dx,dy));const speed=s.tower.practice?460:Math.min(460,310+len*.32);fire(s,e,'shard',speed*dx/len,speed*dy/len,e.y-48);action(e,'attack',.23);}
      else action(e,'attack',.65);
    }else if(a==='attack'){
      if(e.kind==='bell-bat'||e.kind==='chain-weaver'){e.x=approach(e.x,e.targetX,(wide?390:310)*dt);e.y=approach(e.y,e.targetY,260*dt);}
      if(e.timer<=0)action(e,'recover',e.kind==='walking-bell'?1.65:wide?1.25:1.4);
    }else if(a==='recover'&&e.timer<=0){action(e,'return',.9);}
    else if(a==='return'){
      if(e.kind==='bell-bat'||e.kind==='chain-weaver'){if(e.kind==='bell-bat')e.x=approach(e.x,e.homeX,165*dt);e.y=approach(e.y,e.homeY,150*dt);}
      if(e.timer<=0)action(e,'patrol',.5);
    }
  }
  function updateMobs(s,dt,damage,restore,dashTouches,reflect=()=>false){
    if(s.tower.crab)Crab.update(s,dt,damage,restore,reflect);
    const p=s.player;
    for(const e of s.tower.mobs){
      e.age+=dt;e.timer-=dt;e.hurt=Math.max(0,(e.hurt||0)-dt);e.dashContactGrace=Math.max(0,e.dashContactGrace-dt);
      if(e.action==='death'){e.deathTime+=dt;continue;}
      if(e.hp<=0)continue;
      if(e.action==='dismantle'){if(e.timer<=0)action(e,'down',2.8);continue;}
      if(e.action==='down'){if(e.timer<=0)action(e,'reassemble',4/7);continue;}
      if(e.action==='reassemble'){if(e.timer<=0){action(e,'patrol',.8);e.dashContactGrace=.4;}continue;}
      const previousHead=e.y-height(e);
      if(advanced(e))advancedMob(s,e,dt);else if(e.kind!=='guardiao-desmontado')newMob(s,e,dt);
      else if(e.action==='patrol'){
        e.x=clamp(e.x+e.facing*38*dt,e.minX,e.maxX);
        if(e.x<=e.minX)e.facing=1;else if(e.x>=e.maxX)e.facing=-1;
        if(e.timer<=0&&Math.abs(p.x-e.x)<210&&Math.abs(p.y-e.y)<130){e.facing=p.x<e.x?-1:1;action(e,'charge-windup',e.pattern==='lunger'?.62:.75);emit(s,'enemyWarning',e.x,e.y-70);}
      }else if(e.action==='charge-windup'&&e.timer<=0)action(e,'charge',e.pattern==='lunger'?.48:.32);
      else if(e.action==='charge'){
        e.x=clamp(e.x+e.facing*(e.pattern==='lunger'?370:300)*dt,e.minX,e.maxX);
        if(e.timer<=0||e.x<=e.minX||e.x>=e.maxX)action(e,'recover',e.pattern==='lunger'?1.3:1.65);
      }else if(e.action==='recover'&&e.timer<=0)action(e,'patrol',.65);
      if(mobOpen(e)&&dashTouches(p,e,half(e),height(e))){
        e.lastDashHit=p.dashSerial;e.dashContactGrace=p.dashTime+.55;const w=half(e);
        if(wound(s,e,'enemyStomp'))stopDashOnHit(p,e.x,w,e.hp);
      }
      if(!active(e))continue;
      const head=e.y-height(e);
      if(Math.abs(p.x-e.x)<=half(e)+15&&p.vy>0&&p.previousY<=previousHead+8&&p.y>=head-2&&p.y<head+32){
        const open=mobOpen(e);p.y=head-2;p.vy=open?-570:-440;p.grounded=false;p.coyote=p.jumpBuffer=p.dashTime=0;p.invulnerable=Math.max(p.invulnerable,.25);
        if(open)wound(s,e,'enemyStomp',restore);else{p.vx=(p.x<e.x?-1:1)*300;p.knockback=.2;emit(s,'enemyGuard',e.x,head);}
       }else if(e.dashContactGrace<=0&&Math.abs(p.x-e.x)<half(e)+9&&p.y>head+10&&p.y-75<e.y){
        damage(s,e.x);
      }
    }
    for(const shot of s.tower.shots){
      shot.life-=dt;if(shot.life<=0)continue;const oldX=shot.x,oldY=shot.y;shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;if(shot.kind==='shock'&&(shot.x<shot.minX||shot.x>shot.maxX)){shot.life=0;continue;}
      if(shot.kind==='shard'&&s.tower.floors.some(f=>shot.x>=f.x&&shot.x<=f.x+f.width&&Math.min(oldY,shot.y)<=f.y&&Math.max(oldY,shot.y)>=f.y)){shot.life=0;continue;}
      if(shot.reflected){
        if(shot.echo)continue;
        const seal=s.tower.puzzles.find(o=>o.kind==='seal'&&!o.complete&&Math.max(oldX,shot.x)+12>=o.x-23&&Math.min(oldX,shot.x)-12<=o.x+23&&Math.abs(shot.y-o.y)<=37);
        if(seal){seal.complete=true;seal.at=s.tower.time;emit(s,'towerSeal',seal.x,seal.y);shot.life=0;continue;}
        const target=s.tower.mobs.find(e=>active(e)&&Math.max(oldX,shot.x)+12>=e.x-half(e)&&Math.min(oldX,shot.x)-12<=e.x+half(e)&&shot.y>=e.y-height(e)-12&&shot.y<=e.y+12);
        if(target){if(target.echoGuard&&shot.resonant&&s.tower.mobs[shot.source]===target){target.echoGuard=false;action(target,'recover',2.1);target.hurt=0;emit(s,'parryGuardBreak',target.x,target.y-height(target)/2);emit(s,'towerShieldBreak',target.x,target.y-height(target)/2);}else if(mobOpen(target))wound(s,target,'bloodHit');else emit(s,'enemyGuard',target.x,target.y-40);shot.life=0;}continue;
      }
      if(!shot.reflected&&["shard","spectral","hook","wave"].includes(shot.kind)&&reflect(s,shot,oldX,oldY))continue;
      if(!shot.reflected&&Math.abs(p.x-shot.x)<(['wave','shock','spectral'].includes(shot.kind)?33:23)&&p.y>shot.y-(['spectral','hook'].includes(shot.kind)?22:12)&&p.y-75<shot.y+(['spectral','hook'].includes(shot.kind)?22:12)){if(damage(s,shot.x))shot.life=0;}
    }
    s.tower.shots=s.tower.shots.filter(z=>z.life>0&&z.x>60&&z.x<1380);
  }
  function after(s,dt){
    if(s.mode!=='playing')return;
    const q=s.tower,p=s.player,r=ROOMS[q.room],w=q.weight,c=COUNTERWEIGHT;
    if(q.practice){if(q.mobs[0].hp<=0&&q.mobs[0].deathTime>=1.3){q.mobs[0]=practiceMob();q.shots=[];}return;}
    if(q.crab?.stage==='lower'&&q.crab.action==='pursuit'&&q.crab.timer<=0){enter(s,q.room+1);return;}
    if(q.crab?.stage==='chase'&&q.chaseRetry){enter(s,q.room);emit(s,'towerFall',p.x,p.y);return;}
    if(p.y>830){const defeated=q.mobs.map(e=>e.hp<=0);enter(s,q.room);s.tower.mobs.forEach((e,i)=>{if(defeated[i]){e.hp=0;e.action='death';e.deathTime=1;}});s.events.push({type:'towerFall',x:p.x,y:p.y});return;}
    if(w){
      const refill=p.grounded&&Math.abs(p.y-c.refillY)<.1&&Math.abs(p.x-c.refillX)<=c.refillRadius;
      if(refill&&p.blood<100){if(!w.refilling)emit(s,'towerRefill',c.refillX,c.refillY);p.blood=Math.min(100,p.blood+c.refillRate*dt);}
      w.refilling=refill&&p.blood<100;
      if(w.activated&&!w.complete&&p.grounded&&p.y<=-560){w.complete=true;emit(s,'towerWeightSolved',p.x,p.y);}
    }
    for(const point of r.refills||[]){if(p.grounded&&Math.abs(p.y-point.y)<1&&Math.abs(p.x-point.x)<58)p.blood=Math.min(100,p.blood+48*dt);}
    for(const o of q.puzzles){
      if(o.kind==='plate'&&!o.complete){const on=p.grounded&&Math.abs(p.y-o.y)<1&&Math.abs(p.x-o.x)<39;o.progress=on?Math.min(.65,o.progress+dt):Math.max(0,o.progress-dt*2);if(o.progress>=.65){o.complete=true;o.at=q.time;emit(s,'towerSeal',o.x,o.y);}}
      if(o.kind==='seal'&&p.grounded&&Math.abs(p.y-o.refillY)<1&&Math.abs(p.x-o.refillX)<56)p.blood=Math.min(100,p.blood+42*dt);
    }
    if(p.x>r.exit.x-25&&Math.abs(p.y-r.exit.y)<60&&!exitOpen(s)){p.x=r.exit.x-25;p.vx=0;if(!q.gateNotice||q.time-q.gateNotice>3){q.gateNotice=q.time;emit(s,'towerGateLocked',p.x,p.y);}return;}
    if(p.x>=1374&&p.grounded&&Math.abs(p.y-r.exit.y)<5&&exitOpen(s)){
      if(q.room<ROOMS.length-1)enter(s,q.room+1);else if(!q.complete){q.complete=true;s.mode='won';s.events.push({type:'won',chapter:3,x:p.x,y:p.y});}
    }
  }
  const api={ROOMS,PRACTICE,practice,COUNTERWEIGHT,checkpointFor,enter,platforms,exitOpen,before,shoot,shootMob,updateMobs,after,pistonProgress,height,half,mobOpen,miniBoss};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NoxTowerModel=api;
})(globalThis);

