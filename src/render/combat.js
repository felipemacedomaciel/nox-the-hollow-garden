(function(root) {
  "use strict";
  const names = ["open","closed","aura","arrow","dash","slash","wave","impact","water-shot","spore-shot","dagger-shot"];
  const DEBUG = root.NoxRuntime.flag("hitboxes");
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  function preload(scene) {
    for(const name of names) scene.load.image("combat-"+name,"assets/habilidades/combate-v"+(name==="dash"?"2":"3")+"/"+name+".png");
    scene.load.svg("combat-echo-guard","assets/habilidades/combate-v3/echo-guard.svg");
  }
  function begin(scene) {
    scene.combatPool ||= [];
    scene.combatPool.forEach(i=>i.setVisible(false));
    scene.combatCount=0;
  }
  // A small pool of illustrated textures, never a new object per frame.
  function draw(g,name,x,y,w,h,angle=0,alpha=1,depth=32,flip=false,tint=0xffffff) {
    const scene=g.scene, key=name.startsWith("prop-")?name:"combat-"+name;
    if(!scene?.worldLayer || !scene.textures.exists(key) || ![x,y,w,h,angle,alpha].every(Number.isFinite)||w<=0||h<=0) return false;
    const index=scene.combatCount++;
    let im=scene.combatPool[index];
    if(!im){
      im=scene.add.image(0,0,key).setOrigin(.5).setDepth(depth);
      im.combatArt=true;scene.combatPool.push(im);scene.worldLayer.add(im);scene.worldLayer.sort("depth");
    }
    // Depth is stable by role, but the pool can be re-used between different attacks.
    if(im.depth!==depth){im.setDepth(depth);scene.worldLayer.sort("depth");}
    im.setTexture(key).setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setFlipX(flip)
      .setAlpha(clamp(alpha,0,1)).setTint(tint).setBlendMode(0).setVisible(true);
    return true;
  }
  // Crisp original-style vulnerability marks. Neither is a solid object
  // above the enemy: they communicate the existing state, not another hitbox.
  function opening(g,x,y,w,h=13) {
    const t=g.scene?.visualTime||0, width=w*1.17+10, height=Math.max(15,h*1.2+3), cy=y-4;
    const pulse=.88+.12*Math.sin(t*5);
    g.fillStyle(0xfad778,.12*pulse);g.fillEllipse(x,cy,width+8,height+8);
    g.lineStyle(4.8,0x201826,.88);g.strokeEllipse(x,cy,width,height);
    g.lineStyle(2.8,0xecc557,pulse);g.strokeEllipse(x,cy,width,height);
    // A fine pale upper arc makes the gold readable in dark or bright rooms.
    g.lineStyle(1.3,0xffefba,.85*pulse);
    g.beginPath();
    for(let i=0;i<=16;i++){const a=Math.PI*(1.125+.75*i/16), px=x+Math.cos(a)*width*.48,py=cy+Math.sin(a)*height*.48;if(i===0)g.moveTo(px,py);else g.lineTo(px,py);}
    g.strokePath();
    return true;
  }
  function closed(g,x,y,w=54,h=24) {
    const width=w*.98+4,height=Math.max(15,h*.76),cy=y-3;
    // Purple cross and fine oval: easily distinguished from the golden opening,
    // but less visually dominant than a solid shield or halo.
    g.lineStyle(3.6,0x211727,.82);g.strokeEllipse(x,cy,width,height);
    g.lineStyle(1.9,0xa98ac3,.84);g.strokeEllipse(x,cy,width,height);
    const d=Math.min(13,width*.21),v=height*.28;
    g.lineStyle(3.7,0x24182e,.9);g.lineBetween(x-d,cy-v,x+d,cy+v);g.lineBetween(x+d,cy-v,x-d,cy+v);
    g.lineStyle(1.8,0xc0a0d5,.88);g.lineBetween(x-d,cy-v,x+d,cy+v);g.lineBetween(x+d,cy-v,x-d,cy+v);
  }
  function aura(g,x,y,w,h,t=0,reduced=false) {
    const pulse=reduced?0:Math.sin(t*3.5)*2;
    return draw(g,"aura",x,y,w+pulse,h+pulse,0,.66,32,false,0xd6b5ea);
  }
  // Cyan paired crescents indicate a shell that breaks only when its own shot returns.
  function echoGuard(g,x,y,w,h,t=0,reduced=false){
    const pulse=reduced?0:Math.sin(t*3.2)*2;
    return draw(g,"echo-guard",x,y,w+pulse,h+pulse,0,.9,32,false,0xffffff);
  }
  // The trajectory is visible but not a solid laser. Fine dark edging and
  // repeated illustrated arrowheads communicate the actual direction.
  function warn(g,x1,y1,x2,y2,alpha=.85,arrows=true) {
    if(![x1,y1,x2,y2].every(Number.isFinite))return;
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
    if(len<5)return;
    const ux=dx/len,uy=dy/len,angle=Math.atan2(dy,dx);
    for(let d=10;d<len-4;d+=25){
      const end=Math.min(d+13,len);
      g.lineStyle(4,0x241720,alpha*.7);g.lineBetween(x1+ux*d,y1+uy*d,x1+ux*end,y1+uy*end);
      g.lineStyle(2.1,0xe7b595,alpha);g.lineBetween(x1+ux*d,y1+uy*d,x1+ux*end,y1+uy*end);
    }
    if(arrows)for(const f of len>300?[.4,.75,.97]:len>130?[.6,.97]:[.94]){
      draw(g,"arrow",x1+dx*f,y1+dy*f,25,21,angle,alpha,34,false,0xe8d4b0);
    }
  }
  function target(g,x,y,w,h=17,alpha=.85){
    if(!draw(g,"impact",x,y,w,h,0,alpha,33)){
      g.lineStyle(2,0xe5ae89,alpha);g.strokeEllipse(x,y,w,h);
    }
  }
  function action(g,name,x,y,w,h,alpha=1,flip=false,angle=0){
    return draw(g,name,x,y,w,h,angle,alpha,32,flip, name==="slash"||name==="wave"?0xd1b8e8:0xffffff);
  }
  function dash(g,p,time,reduced){
    if(reduced||!p.dashActive||p.dashTime<=0)return;
    const progress=1-p.dashTime/root.NoxModel.C.dashDuration;
    draw(g,"dash",p.x-p.facing*(48+progress*15),p.y-50,142+progress*47,56,0,.85-.22*progress,18,p.facing<0);
    // Secondary, shorter streak over the same motion; no collision area.
    draw(g,"dash",p.x-p.facing*100,p.y-38,112,23,0,.26,17,p.facing<0);
  }
  // Short, readable contact marks: gold for a clean strike, crimson for blood,
  // violet for deflection and turquoise for an echo guard breaking. No hitbox.
  const contacts={enemyStomp:[0xffe2a1,27,.18],stomp:[0xffdfac,36,.21],bloodHit:[0xd76b86,24,.18],enemyGuard:[0xb6a3d7,19,.14],guard:[0xb6a3d7,21,.15],bloodGuardBreak:[0xe6a0bd,36,.23],parryGuardBreak:[0xa2eee2,33,.22],finalShieldBreak:[0xe6a0bd,34,.22],towerImpact:[0xe5c499,33,.25]};
  function contact(scene,event,p,reduced){
    const spec=contacts[event.type];if(!scene||!spec||!Number.isFinite(event.x)||!Number.isFinite(event.y))return false;
    const marks=scene.contactMarks||=([]);
    if(marks.some(m=>m.type===event.type&&Math.hypot(m.x-event.x,m.y-event.y)<28&&m.age<.08))return false;
    const [color,size,duration]=spec;
    if(marks.length>=12)marks.shift();
    marks.push({type:event.type,x:event.x,y:event.y,color,size,duration,age:0,angle:event.method==="dash"||p?.dashActive?(p.facing<0?Math.PI:0):-Math.PI/2,reduced:!!reduced});return true;
  }
  function contactRender(g,dt,paused){
    const marks=g.scene.contactMarks;if(!marks?.length)return;
    for(let i=marks.length-1;i>=0;i--){
      const m=marks[i];if(!paused)m.age+=dt;
      if(m.age>=m.duration){marks.splice(i,1);continue;}
      const t=m.age/m.duration,a=(1-t)*(m.reduced?.65:.92),r=m.size*(.48+t*.72);
      // Two separated tapering strokes, never a filled flash over the character.
      const guard=m.type==="enemyGuard"||m.type==="guard";
      g.lineStyle(guard?1.7:2.3,0x241822,a*.85);
      for(const offset of [-.82,.82]){
        const ang=m.angle+offset,ux=Math.cos(ang),uy=Math.sin(ang);
        g.lineBetween(m.x+ux*r*.24,m.y+uy*r*.24,m.x+ux*r,m.y+uy*r);
      }
      g.lineStyle(guard?1.4:1.9,m.color,a);
      for(const offset of [-.82,.82]){
        const ang=m.angle+offset,ux=Math.cos(ang),uy=Math.sin(ang);
        g.lineBetween(m.x+ux*r*.30,m.y+uy*r*.30,m.x+ux*r*.91,m.y+uy*r*.91);
      }
      if(!guard&&!m.reduced){g.fillStyle(m.color,a*.65);g.fillCircle(m.x,m.y,2.4*(1-t));}
    }
  }
    // Diagnostic only: show model contact footprint and accepted stomp line.
  function debug(scene,s) {
    if(!DEBUG)return;
    const M=root.NoxModel,p=s.player,g=scene.headGraphics;
    const body=(x,y,half,height)=>{g.lineStyle(1.5,0x65e2ef,.85);g.strokeRect(x-half,y-height,half*2,height);};
    const top=(x,y,reach,open)=>{g.lineStyle(2,open?0xffdf54:0xd58dff,1);g.lineBetween(x-reach,y,x+reach,y);};
    body(p.x,p.y,19,s.lagoon||s.tower?75:88);
    if(s.journey)for(const e of s.enemies){if(e.hp<=0)continue;const d=M.ENEMIES[e.kind];body(e.x,e.y,d.bodyHalf,d.head);top(e.x,e.y-d.head,d.stompHalf,M.enemyOpen(e));}
    if(s.lagoon){const L=M.LAGOON;for(const e of s.lagoon.mobs){if(e.hp<=0)continue;body(e.x,e.y,L.mobHalf(e),L.mobHeight(e));top(e.x,L.mobHead(e),L.stompHalf(e),L.mobOpen(e));}
      const b=s.lagoon.axolote;if(b&&b.hp>0&&!["submerged","ripple","intro","death","defeated"].includes(b.action)){body(b.x,b.y,95,L.AXO_HEAD);top(L.axoHeadX(b),b.y-L.AXO_HEAD,90,b.action==="recover"&&!b.shield&&b.hurt<=0);}
    }
    if(s.tower){const T=M.TOWER;for(const e of s.tower.mobs){if(e.hp<=0||["down","dismantle","reassemble","disguise","intro"].includes(e.action))continue;body(e.x,e.y,T.half(e),T.height(e));top(e.x,e.y-T.height(e),T.half(e)+15,T.mobOpen(e));}}
    if(M.inBossRoom(s)&&s.boss.hp>0){const b=s.boss;body(b.x,b.y-8,104,103);top(b.x,b.y-M.C.bossHead,76,M.headOpen(s));}
  }
  root.NoxCombatFX={preload,begin,draw,opening,closed,aura,echoGuard,warn,target,action,dash,contact,contactRender,debug};
})(globalThis);
