(function(root){
  'use strict';
  const {dashOpening,stopDashOnHit}=root.NoxLagoonModel||(typeof module!=='undefined'?require('./lagoon.js'):null);
  const R=root.NoxCrabRig||(typeof module!=='undefined'?require('./crab-rig.js'):null);
  const SCALE=.46, X=720, Y=166, FLOOR=660, NAME='Caranguejo do Sino Partido';
  const ids=['front-left','front-right','rear-left','rear-right'];
  const bodyBase='body/base/body-base-01.png',bodyOpen='body/core-open/body-open-01.png';
  const frame=(dir,n)=>dir+'-'+String(n).padStart(2,'0')+'.png';
  const legPath=(id,dir,n)=>'legs/'+id+'/'+dir+'/'+frame(dir,n);
  const emit=(s,type,x,y)=>s.events.push({type,x,y});
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const approach=(v,t,d)=>v+clamp(t-v,-d,d);
  function init(stage){
    const frontGone=stage!=='lower';
    return {stage,name:NAME,maxHP:13,hp:frontGone?7:13,action:stage==='chase'?'chase':'intro',timer:stage==='lower'?2.6:1.7,age:0,time:0,cycle:0,target:null,attack:'slam',legs:ids.map((id,i)=>({id,hp:frontGone&&i<2?0:3,broken:frontGone&&i<2?99:0,hurt:0})),shielded:true,deathTime:0,shots:[],x:X,y:Y,chaseY:1000,chaseX:X,complete:false};
  }
  function state(b,a,t){b.action=a;b.timer=t;b.age=0;}
  function node(path,x,y,pivot=[0,0],scale=SCALE){return {path,x:x-pivot[0]*scale,y:y-pivot[1]*scale,scale};}
  function bounds(n){const [x,y,x2,y2]=R[n.path].alpha_bbox;return {x:n.x+x*n.scale,y:n.y+y*n.scale,w:(x2-x)*n.scale,h:(y2-y)*n.scale};}
  function masked(n,overlap){const bb=bounds(n);if(!overlap(bb.x,bb.y,bb.w,bb.h))return false;const m=R[n.path].mask||[];return m.some(([x,y,w,h])=>overlap(n.x+x*n.scale,n.y+y*n.scale,w*n.scale,h*n.scale));}
  function geometry(b){
    if(b.stage==='chase'){
      const path='chase/'+frame('chase',Math.floor(b.time*8)%6+1);
      return {chase:node(path,b.chaseX,b.chaseY,[512,512],.56),legs:[],surfaces:[]};
    }
    if(b.action==='death'||b.action==='defeated'){
      const n=Math.min(4,Math.floor(b.deathTime*4)+1);
      return {body:node('body/death/'+frame('death',n),b.x-512*SCALE,b.y+95),legs:[],surfaces:[],core:b.deathTime<.65?node('core/poses/core-04.png',b.x,b.y+95+713*SCALE,[128,128]):null};
    }
    const coreMode=['core','coreOpen'].includes(b.action);
    const bp=coreMode?bodyOpen:bodyBase;
    const bodyY=b.y+(coreMode?95:Math.sin(b.time*2)*2+(b.action==='intro'&&!b.arrived?-Math.max(0,b.timer-.7)*90:0)+(b.action==='pursuit'?-Math.max(0,b.age-1.2)*105+Math.sin(b.age*19)*4:0)+(b.action==='leap'?-Math.sin(Math.min(1,b.age/.8)*Math.PI)*180:0));
    const body=node(bp,b.x-512*SCALE,bodyY);
    const anchors=R[bp].anchors_px,legs=[],surfaces=[];
    for(const l of b.legs){
      if(l.hp<=0&&l.broken>=.76)continue;
      let path=legPath(l.id,'base',1);
      const targeted=b.target===l.id;
      if(l.hp<=0)path=legPath(l.id,'break',Math.min(4,1+Math.floor(l.broken*5.3)));
      else if(targeted&&b.action==='windup')path=legPath(l.id,'attack-poses',b.age<.33?2:3);
      else if(targeted&&b.action==='active')path=legPath(l.id,'attack-poses',b.attack==='sweep'||b.attack==='chain'?6:4);
      else if(targeted&&b.action==='recover')path=legPath(l.id,'attack-poses',5);
      const a=anchors[l.id],pivot=R[path].pivot_px;
      // Plant grounded poses using the opaque foot bottom; raised poses and
      // break animations remain free, with their authored pivot.
      const groundedPose=path.includes('/base/')||/attack-poses-0[45]\.png$/.test(path);
      const footOffset=groundedPose?clamp(FLOOR-(Y+(a[1]+R[path].alpha_bbox[3]-pivot[1])*SCALE),-12,12):0;
      const n=node(path,body.x+a[0]*SCALE,body.y+a[1]*SCALE+footOffset,pivot);
      legs.push({...n,id:l.id,hp:l.hp,broken:l.broken,hurt:l.hurt,active:targeted&&b.action==='active'&&l.hp>0});
      if(targeted&&b.action==='recover'&&l.hp>0&&l.hurt<=0){
        for(const [x,y,w] of R[path].surface||[])surfaces.push({id:l.id,x:n.x+x*SCALE,y:n.y+y*SCALE,w:w*SCALE});
      }
    }
    const ca=anchors.core,cl=anchors.clapper;
    const core=coreMode?node('core/poses/core-0'+(b.shielded?'1':'2')+'.png',body.x+ca[0]*SCALE,body.y+ca[1]*SCALE,[128,128]):null;
    if(core&&b.action==='coreOpen'){
      // visible upper crown of the exposed orb; matching the sprite alpha profile
      const [x,y,x2]=R[core.path].alpha_bbox;
      for(let i=x+22;i<x2-22;i+=8){
        const cell=R[core.path].mask.find(([mx,my,mw])=>i>=mx&&i<mx+mw);
        if(cell)surfaces.push({id:'core',x:core.x+i*SCALE,y:core.y+cell[1]*SCALE,w:8*SCALE});
      }
    }
    return {body,legs,surfaces,core,clapper:coreMode?null:node('clapper/clapper.png',body.x+cl[0]*SCALE,body.y+cl[1]*SCALE,[128,17],.33)};
  }
  function contact(p,x,y,w,h){return p.x+13>x&&p.x-13<x+w&&p.y-6>y&&p.y-69<y+h;}
  function stompSurface(p,surfaces){
    if(p.vy<=0||p.dashActive)return null;
    // Swept downward foot contact. Use the foot span, never the sprite canvas.
    let first=null;
    for(const a of surfaces){
      if(p.x+14>a.x&&p.x-14<a.x+a.w&&p.previousY<=a.y+2&&p.y>=a.y-1&&(!first||a.y<first.y))first=a;
    }
    return first;
  }
  function targetFor(b){const eligible=b.legs.filter((l,i)=>l.hp>0&&(b.stage==='lower'?i<2:i>=2));return eligible[b.cycle%eligible.length]?.id;}
  const shotSpeed=s=>s.player.parryUnlocked?1.5:1;
  function addShot(s,b,z){const k=shotSpeed(s);b.shots.push({...z,vx:(z.vx||0)*k,vy:(z.vy||0)*k,speedFactor:k});}
  function fragmentPlan(s,b){
    if(!s.player.parryUnlocked||!['wave','waveImpact'].includes(b.attack))return null;
    const p=s.player,upper=b.stage==='upper';
    // The target stays fixed throughout the warning. Late movement beats both shots.
    return [{offset:-82,x:clamp(p.x-55,70,1370),y:clamp(p.y-38,250,630),delay:0},
      {offset:82,x:clamp(p.x+55,70,1370),y:clamp(p.y-(upper?95:38),250,630),delay:upper?.23:.29}];
  }
  function launch(s,b){
    const g=geometry(b),l=g.legs.find(v=>v.id===b.target),bb=l?bounds(l):null;
    if(b.attack==='wave'){
      for(const dx of [-1,1])addShot(s,b,{kind:'wave',x:b.x+dx*100,y:FLOOR-24,vx:dx*(b.stage==='upper'?540:425),life:2});
    }
    if(b.attack==='chain'&&bb){
      const dx=b.target.endsWith('left')?-1:1;
      addShot(s,b,{kind:'chain',x:bb.x+bb.w/2,y:FLOOR-58,vx:dx*640,life:.7,origin:bb.x+bb.w/2});
    }
    for(const a of b.fragmentPlan||[]){
      const x=b.x+a.offset,y=b.y+223,dx=a.x-x,dy=a.y-y,dist=Math.max(1,Math.hypot(dx,dy)),speed=b.stage==='upper'?470:420;
      addShot(s,b,{kind:'fragment',x,y,vx:dx/dist*speed,vy:dy/dist*speed,delay:a.delay,life:2.4,targetX:a.x,targetY:a.y});
    }
    b.fragmentPlan=null;
    emit(s,'towerImpact',bb?bb.x+bb.w/2:b.x,FLOOR);
  }
  function hurtLeg(s,b,hit,restore,attack){
    if(attack==='stomp'){
      const p=s.player;
      p.y=hit.y-2;p.vy=-580;p.grounded=false;p.coyote=p.jumpBuffer=p.dashTime=0;p.dashActive=false;
      p.invulnerable=Math.max(p.invulnerable,.38);
      s.stomps++;restore(s);
    }
    b.hp--;
    emit(s,attack==='blood'?'bloodHit':'enemyStomp',hit.x,hit.y);
    if(hit.id==='core'){
      b.shielded=false;b.shots=[];b.deathTime=0;state(b,'death',1.8);emit(s,'bossDying',b.x,hit.y);return;
    }
    const l=b.legs.find(l=>l.id===hit.id);l.hp--;l.hurt=.6;
    if(!l.hp){l.broken=0;emit(s,'towerImpact',hit.x,hit.y);emit(s,'enemyDeath',hit.x,hit.y);}
    b.target=null;state(b,'recoil',.65);
  }
  function update(s,dt,damage,restore,reflect=()=>false){
    const b=s.tower.crab;if(!b)return;const p=s.player;
    b.time+=dt;b.age+=dt;b.timer-=dt;
    if(b.stage==='chase'){
      b.chaseY-=b.time>1.5?(125+clamp((b.chaseY-p.y-310)*1.1,0,200))*dt:0;
      b.chaseX=approach(b.chaseX,clamp(p.x,285,1155),55*dt);
      // The boss only consumes supports already well below its leading edge.
      for(const f of s.tower.floors)if(f.id!=='exit'&&f.y>b.chaseY+170)f.collapsed=true;
      const g=geometry(b);
      if(p.y>830||masked(g.chase,(...r)=>contact(p,...r))){p.invulnerable=0;p.dashActive=false;if(damage(s,b.chaseX)&&s.mode==='playing')s.tower.chaseRetry=true;}
      return;
    }
    const pair=b.stage==='lower'?b.legs.slice(0,2):b.legs.slice(2);
    const remaining=pair.filter(l=>l.hp>0);
    const shift=remaining.length===1?(remaining[0].id.endsWith('left')?-34:34):0;
    if(['idle','windup'].includes(b.action)){
      const desired=clamp(p.x+(p.x<b.x?145:-145)+shift,430,1010);
      b.x=approach(b.x,desired,(b.action==='idle'?(b.stage==='upper'?280:220):(b.stage==='upper'?110:85))*dt);
    }
    for(const l of b.legs){l.hurt=Math.max(0,l.hurt-dt);if(l.hp<=0)l.broken+=dt;}
    if(b.action==='death'){b.deathTime+=dt;if(b.timer<=0){b.complete=true;state(b,'defeated',0);emit(s,'towerCrabVictory',b.x,FLOOR);}return;}
    if(b.action==='defeated')return;
    if(b.action==='intro'&&!b.introSound){b.introSound=true;emit(s,'crabArrival',b.x,FLOOR);}
    if(b.action==='intro'&&b.timer<=0){b.arrived=true;state(b,'idle',.45);emit(s,'towerImpact',b.x,FLOOR);}
    if(b.action==='recoil'&&b.timer<=0){
      if(!targetFor(b)){
        b.shots=[];
        if(b.stage==='lower'){state(b,'pursuit',3.6);emit(s,'towerCrabChase',b.x,FLOOR);}
        else{state(b,'core',0);emit(s,'towerCrabCore',b.x,FLOOR);}
      }else state(b,'idle',b.stage==='upper'?.18:.38);
    }
    if(b.action==='pursuit'){if(!b.ring1&&b.age>.65){b.ring1=true;emit(s,'crabBell',b.x,FLOOR);}if(!b.ring2&&b.age>2){b.ring2=true;emit(s,'crabBell',b.x,FLOOR);}return;}
    if(b.action==='idle'&&b.timer<=0){
      b.target=targetFor(b);
      const sequence=b.stage==='lower'?['slam','sweep','wave','double','bells','leap']:['chain','waveImpact','double','sweep','bells','leap'];
      const choices=sequence.filter(a=>a!==b.attack);
      b.attack=choices[Math.floor(Math.random()*choices.length)];b.cycle++;b.waveSent=false;b.fragmentPlan=fragmentPlan(s,b);
      if(b.attack==='bells'){
        // Shift the entire pattern at walls so each warning maps to just one bell.
        const offsets=b.stage==='upper'?[-300,-150,0,150,300]:[-210,-70,70,210];
        const center=clamp(p.x,95-offsets[0],1345+offsets[0]);
        for(const off of offsets)addShot(s,b,{kind:'bell',x:center+off,y:105,vy:0,vx:0,delay:.95,life:3.3});
      }
      if(b.attack==='leap')b.leapTo=clamp(p.x,430,1010);
      state(b,'windup',b.attack==='leap'?.85:(b.stage==='upper'?.56:.7));emit(s,'enemyWarning',b.x,FLOOR-100);
    }
    if(b.action==='windup'&&b.attack==='waveImpact'&&b.age>=.38&&!b.waveSent){
      b.waveSent=true;for(const dx of [-1,1])addShot(s,b,{kind:'wave',x:b.x+dx*100,y:FLOOR-24,vx:dx*500,life:2});
      emit(s,'towerImpact',b.x,FLOOR);
    }
    if(b.action==='windup'&&b.timer<=0){if(b.attack==='leap'){b.leapFrom=b.x;state(b,'leap',.8);emit(s,'bossJump',b.x,FLOOR);}else{state(b,'active',b.attack==='sweep'?.46:.34);launch(s,b);}}
    else if(b.action==='leap'){
      const t=Math.min(1,b.age/.8);b.x=b.leapFrom+(b.leapTo-b.leapFrom)*(t*t*(3-2*t));
      if(b.timer<=0){b.x=b.leapTo;emit(s,'towerImpact',b.x,FLOOR);for(const dx of [-1,1])addShot(s,b,{kind:'wave',x:b.x+dx*190,y:FLOOR-24,vx:dx*530,life:1.8});state(b,'landing',.24);}
    }else if(b.action==='landing'){if(Math.abs(p.x-b.x)<180&&p.y>FLOOR-35)damage(s,b.x);if(b.timer<=0)state(b,'recover',b.stage==='upper'?1.25:1.5);}
    else if(b.action==='active'&&b.timer<=0){
      const next=b.attack==='double'&&b.legs.find(l=>l.hp>0&&l.id!==b.target&&l.id.startsWith(b.stage==='lower'?'front':'rear'));
      if(next){b.target=next.id;b.attack='slam';state(b,'windup',.64);emit(s,'enemyWarning',b.x,FLOOR-100);}
      else state(b,'recover',b.stage==='upper'?1.3:1.55);
    }
    else if(b.action==='recover'&&b.timer<=0){b.target=null;state(b,'idle',b.stage==='upper'?.2:.45);}
    const g=geometry(b),hit=stompSurface(p,g.surfaces);
    if(hit){hurtLeg(s,b,hit,restore,'stomp');return;}
    if(p.dashActive){
      const crossed=g.surfaces.find(a=>dashOpening(p,a.x+a.w/2,a.y,a.w/2));
      if(crossed){hurtLeg(s,b,crossed,null,'dash');stopDashOnHit(p,crossed.x+crossed.w/2,crossed.w/2,b.hp);return;}
    }
    // During telegraph/recovery a player can approach the distal foot. Only the
    // active member and moving projectiles deal attack damage.
    for(const l of g.legs)if(l.active&&masked(l,(...r)=>contact(p,...r)))damage(s,b.x);
    if(b.action==='idle'&&g.body&&masked(g.body,(...r)=>contact(p,...r)))damage(s,b.x);
    for(const z of b.shots){
      if(z.delay>0){z.delay-=dt;if(z.delay>0)continue;}
      const oldX=z.x,oldY=z.y;
      if(z.kind==='bell'&&!z.reflected){
        const k=z.speedFactor||1;z.vy=Math.min(760*k,z.vy+1500*k*k*dt);
      }
      z.x+=z.vx*dt;z.y+=(z.vy||0)*dt;z.life-=dt;
      if(z.life<=0)continue;
      const hw=z.kind==='bell'?21:z.kind==='fragment'?17:25,hh=z.kind==='bell'?25:z.kind==='fragment'?15:18;
      const overlaps=(x,y,w,h)=>Math.max(oldX,z.x)+hw>=x&&Math.min(oldX,z.x)-hw<=x+w&&Math.max(oldY,z.y)+hh>=y&&Math.min(oldY,z.y)-hh<=y+h;
      if(z.reflected){
        // Reflected projectiles can reach exactly an authored opening. They cannot
        // unlock the shield, increase vulnerability, or hit another sealed leg.
        const exposed=g.surfaces.find(a=>overlaps(a.x,a.y-7,a.w,14));
        if(exposed){z.life=0;hurtLeg(s,b,exposed,null,'blood');return;}
        if(g.core&&masked(g.core,overlaps)||g.legs.some(l=>l.hp>0&&masked(l,overlaps))||g.body&&masked(g.body,overlaps)){z.life=0;emit(s,'enemyGuard',z.x,z.y);}
        continue;
      }
      if(reflect(s,z,oldX,oldY)){continue;}
      if(overlaps(p.x-13,p.y-69,26,63)){
        if(damage(s,z.x))z.life=0;
      }
      // The chain remains a physical hazard, not a second invisible projectile.
      if(z.kind==='chain'&&z.life>0&&contact(p,Math.min(z.origin,z.x),z.y-6,Math.abs(z.origin-z.x),12)&&damage(s,z.origin))z.life=0;
      if(z.kind==='bell'&&z.y>=FLOOR-18){z.life=0;emit(s,'towerImpact',z.x,FLOOR);}
    }
    b.shots=b.shots.filter(z=>z.life>0&&z.x>45&&z.x<1395&&z.y>-80&&z.y<810);
  }
  function shoot(s,overlaps){
    const b=s.tower.crab;if(!b||b.stage==='chase'||b.complete)return false;const g=geometry(b);
    const exposed=g.surfaces.find(a=>overlaps(a.x,a.y-7,a.w,14));
    if(exposed){hurtLeg(s,b,exposed,null,'blood');return true;}
    if(g.core&&masked(g.core,overlaps)){
      if(b.action==='core'&&b.shielded){b.shielded=false;state(b,'coreOpen',0);emit(s,'towerShieldBreak',b.x,b.y+95+713*SCALE);}
      else emit(s,'enemyGuard',b.x,b.y+95+713*SCALE);
      return true;
    }
    if(g.core)return false; // The exposed opening allows a shot through the empty shell.
    for(const l of g.legs)if(l.hp>0&&masked(l,overlaps)){emit(s,'enemyGuard',b.x,FLOOR-50);return true;}
    return !!(g.body&&masked(g.body,overlaps));
  }
  const api={init,geometry,bounds,masked,contact,stompSurface,update,shoot,R,NAME};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NoxCrab=api;
})(globalThis);
