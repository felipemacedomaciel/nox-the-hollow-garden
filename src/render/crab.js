(function(root){
  'use strict';
  const C=root.NoxCrab, prefix='crab/';
  const DEBUG=root.NoxRuntime.flag('crabDebug');
  // Keep the full rig for collision metadata, only upload poses actually displayed.
  const unused=/\/climb-loop\/|attack-poses-01\.png$|core-base\.png$|core-03\.png$|bell-wave-large|stone-debris|leg-break/;
  const paths=Object.keys(C.R).filter(p=>!unused.test(p));
  function preload(scene){for(const p of paths)scene.load.image(prefix+p,'assets/bosses/campanario/caranguejo-do-sino/'+p);}
  // A small cached brass dial fits the rose window of the two horizontal arenas.
  function dial(scene,a,upper){
    const key=upper?'crab-dial-broken':'crab-dial';
    if(!scene.textures.exists(key)){
      const tex=scene.textures.createCanvas(key,320,320),c=tex.context;
      c.translate(160,160);
      const halo=c.createRadialGradient(0,0,14,0,0,154);
      halo.addColorStop(0,upper?'#fe874550':'#ffbe644a');halo.addColorStop(1,'#ca8a5200');
      c.fillStyle=halo;c.fillRect(-160,-160,320,320);
      for(const [r,w,color] of [[136,12,'#211725'],[140,2,'#876748'],[132,3,'#ac8054'],[111,2,'#74513b'],[23,6,'#35232a'],[21,2,'#c79a64']]){
        c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke();
      }
      for(let i=0;i<60;i++){
        c.rotate(Math.PI/30);
        if(upper&&[9,10,11,38,39].includes(i))continue;
        c.fillStyle=i%5?'#b98c6188':'#e3b678';
        if(i%5)c.fillRect(-1,-128,2,7);
        else{c.beginPath();c.moveTo(0,-131);c.lineTo(4,-120);c.lineTo(0,-105);c.lineTo(-4,-120);c.closePath();c.fill();}
      }
      for(const [angle,length] of [[upper?2.5:-.7,76],[upper?-.2:.45,105]]){
        c.save();c.rotate(angle);c.strokeStyle='#201622';c.lineWidth=4;c.fillStyle='#b68854';
        c.beginPath();c.moveTo(0,-length);c.lineTo(6,-length+20);c.lineTo(3,12);c.lineTo(-3,12);c.lineTo(-6,-length+20);c.closePath();c.stroke();c.fill();c.restore();
      }
      c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fillStyle='#e6b679';c.fill();c.stroke();tex.refresh();
    }
    const dial=scene.add.image(715,226,key).setDepth(3).setAlpha(.83);
    scene.worldLayer.add(dial);a.tiles.push(dial);
  }
  function create(scene,a,stage){
    if(stage!=='chase')dial(scene,a,stage==='upper');
    const add=(depth)=>{const i=scene.add.image(0,0,prefix+'body/base/body-base-01.png').setOrigin(0).setDepth(depth).setVisible(false);scene.worldLayer.add(i);a.tiles.push(i);return i;};
    return {body:add(20),legs:[add(23),add(23),add(19),add(19)],core:add(24),clapper:add(21),chase:add(20),shots:Array.from({length:24},()=>add(25)),links:Array.from({length:32},()=>add(24)),fx:add(25)};
  }
  function put(img,n){if(!n){img.setVisible(false);return;}img.setTexture(prefix+n.path).setPosition(n.x,n.y).setOrigin(0).setScale(n.scale*root.NoxMobileArt.factor(img.texture.key)).setRotation(0).setAlpha(1).clearTint().setVisible(true);if(n.hurt>0)img.setTint(0xffc1b8);}
  function effect(img,path,x,y,w,h){img.setTexture(prefix+path).setOrigin(.5).setPosition(x,y).setDisplaySize(w,h).setRotation(0).setVisible(true).setAlpha(1).clearTint();}
  function render(scene,a,b,m,reduced){
    const A=a.crabArt,g=C.geometry(b);
    if(b.stage!=='chase'){
      const lift=b.action==='leap'?Math.sin(Math.PI*b.age/.8):0;
      a.floor.fillStyle(0x100b1b,.48-.24*lift);
      a.floor.fillEllipse(b.x,650,570-150*lift,42-12*lift);
      const floor=a.floor;
      floor.lineStyle(5,0x8a6948,.6);floor.strokeEllipse(720,645,660,38);
      floor.lineStyle(2,0xe3bd78,.35);floor.strokeEllipse(720,645,580,25);
      for(const x of [310,1130]){floor.lineStyle(8,0x2b202e,.85);floor.lineBetween(x,0,x,380);floor.lineStyle(3,0xa9825b,.65);floor.lineBetween(x,0,x,380);floor.fillStyle(0x9f754e,.7);floor.fillCircle(x,385,12);}
    }
    if(b.action==='intro'){m.fillStyle(0x120712,Math.max(0,.55-b.age*.16));m.fillRect(0,0,1440,810);if(b.age<1.2){m.lineStyle(7,0xd4a76e,.6);m.strokeEllipse(720,640,350+b.age*450,20+b.age*50);}}
    if(b.action==='pursuit'){
      m.fillStyle(0x251629,.16+Math.sin(b.age*15)*.05);m.fillRect(0,0,1440,660);
      m.lineStyle(5,0xb38a69,.8);m.lineBetween(b.x-110,0,b.x-110,Math.max(0,300-b.age*70));m.lineBetween(b.x+110,0,b.x+110,Math.max(0,300-b.age*70));
    }
put(A.body,g.body);put(A.core,g.core);put(A.chase,g.chase);put(A.clapper,g.clapper);
    if(g.clapper){const p=C.R[g.clapper.path].pivot_px;A.clapper.setOrigin(p[0]/256,p[1]/256).setPosition(g.clapper.x+p[0]*g.clapper.scale,g.clapper.y+p[1]*g.clapper.scale).setRotation(Math.sin(b.time*(b.action==='windup'?11:3))*(b.attack==='wave'?.42:.16));}
    A.legs.forEach(i=>i.setVisible(false));for(const l of g.legs){let i=b.legs.findIndex(v=>v.id===l.id);put(A.legs[i],l);}
    for(const l of g.legs)if(l.hp>0){let box=C.bounds(l);const x=box.x+box.w/2,y=Math.min(650,box.y+box.h-13);for(let j=0;j<l.hp;j++){m.fillStyle(0xd4bbd0,.9);m.fillCircle(x+(j-(l.hp-1)/2)*11,y,3);}}
    const surf=g.surfaces;
    if(surf.length){
      let lo=Infinity,hi=-Infinity;
      for(const part of surf){lo=Math.min(lo,part.x);hi=Math.max(hi,part.x+part.w);}
      root.NoxArena.openingRing(m,(lo+hi)/2,surf[Math.floor(surf.length/2)].y-4,hi-lo,16);
    }
    if(g.core&&b.shielded&&b.action==='core'){const box=C.bounds(g.core);root.NoxLagoon.bloodAura(m,box.x+box.w/2,box.y+box.h/2,box.w+22,box.h+22,b.time,reduced);}
    if(b.attack==='leap' && ['windup','leap','landing'].includes(b.action)){
      const x=b.leapTo, landed=b.action==='landing';
      const progress=landed?1:b.action==='leap'?1-b.timer/1.65:b.age/1.65;
      m.fillStyle(0xff8c67,landed?.38:.08+.12*progress);
      m.fillEllipse(x,650,360,25);
      m.lineStyle(3,0xffb684,.84);root.NoxCombatFX.target(m,x,650,360,29,.9);
      for(const side of [-1,1]){
        const edge=x+side*180;
        m.lineBetween(edge,650,edge,633);
        m.lineBetween(edge,650,edge-side*180*progress,650);
      }
    }else if(b.action==='windup'){
      const l=g.legs.find(v=>v.id===b.target);if(l){const bb=C.bounds(l),alpha=.55+Math.sin(b.age*18)*.22;m.lineStyle(3,0xf0a38c,alpha);root.NoxCombatFX.target(m,bb.x+bb.w/2,650,bb.w+25,18,alpha);
      if(b.attack==='wave'||b.attack==='waveImpact'){root.NoxCombatFX.warn(m,b.x-100,636,70,636,.8);root.NoxCombatFX.warn(m,b.x+100,636,1370,636,.8);for(const v of b.fragmentPlan||[]){root.NoxCombatFX.warn(m,b.x+v.offset,b.y+223,v.x,v.y,.75);m.fillStyle(0xe8b887,.9);m.fillCircle(b.x+v.offset,b.y+223,7);}}
      if(b.attack==='chain'){const x=bb.x+bb.w/2;root.NoxCombatFX.warn(m,x,602,b.target.endsWith('left')?62:1378,602,.9);}}
    }
    A.shots.forEach(i=>i.setVisible(false));A.links.forEach(i=>i.setVisible(false));let j=0;
    b.shots.forEach((z,i)=>{if(!A.shots[i])return;if(z.kind==='bell'){if(z.delay>0){m.lineStyle(3,0xffb78d,reduced?.8:.7+Math.sin(b.time*18)*.16);root.NoxCombatFX.target(m,z.x,650,60,19,.9);
        m.fillStyle(0xffba82,.88);m.fillTriangle(z.x-6,623,z.x+6,623,z.x,632);
        m.fillEllipse(z.x,650,60*(1-z.delay/.95),9);A.shots[i].setVisible(false);}else{A.shots[i].clearTint().setTexture('tower-v1-bellSmall').setOrigin(.5).setPosition(z.x,z.y).setDisplaySize(58,69).setRotation(Math.sin(b.time*12)*.2).setAlpha(1).setVisible(true);} }else if(z.kind==='chain'){effect(A.shots[i],'chain/hook.png',z.x,z.y,65,65);for(let x=Math.min(z.x,z.origin);!z.reflected&&x<Math.max(z.x,z.origin)&&j<A.links.length;x+=20){effect(A.links[j++],'chain/link.png',x,z.y,23,16);}}else if(z.kind==='fragment'){
      if(z.delay>0){root.NoxCombatFX.warn(m,z.x,z.y,z.targetX,z.targetY,.85);}
      else{effect(A.shots[i],'effects/bell-wave-small.png',z.x,z.y,43,34);A.shots[i].setRotation(Math.atan2(z.vy,z.vx));}
    }else{effect(A.shots[i],'effects/bell-wave-small.png',z.x,z.y,87,70);}
    if(z.reflected&&A.shots[i].visible)A.shots[i].setTint(0xffdd94);
    });
    A.fx.setVisible(false);
    if(b.action==='landing'){
      effect(A.fx,'effects/impact-dust.png',b.x,635,360,112);
      A.fx.setAlpha(Math.max(0,1-b.age/.24));
    }
    if(b.action==='active'&&b.age<.24){const l=g.legs.find(v=>v.id===b.target);if(l){const bb=C.bounds(l);effect(A.fx,'effects/impact-dust.png',bb.x+bb.w/2,645,155,90);A.fx.setAlpha(1-b.age/.24);}}
    if(b.action==='death'&&b.deathTime<.7){effect(A.fx,'effects/core-burst.png',b.x,565,130+b.deathTime*240,130+b.deathTime*240);A.fx.setAlpha(Math.max(0,1-b.deathTime/.7));}
    if(DEBUG){const show=(n,color)=>{if(!n)return;m.lineStyle(1,color,.7);for(const [x,y,w,h] of C.R[n.path].mask||[])m.strokeRect(n.x+x*n.scale,n.y+y*n.scale,w*n.scale,h*n.scale);};show(g.body,0x46c8ef);show(g.chase,0xf76c66);for(const l of g.legs)if(l.hp>0)show(l,l.active?0xf76c66:0x46c8ef);show(g.core,0x46c8ef);m.lineStyle(3,0xffdd44,1);for(const v of surf)m.lineBetween(v.x,v.y,v.x+v.w,v.y);m.lineStyle(2,0xff5252);for(const z of b.shots){
        if(z.kind==='bell'){if(z.delay<=0)m.strokeRect(z.x-21,z.y-25,42,50);continue;}
        if(z.kind==='fragment'){if(z.delay<=0)m.strokeRect(z.x-17,z.y-15,34,30);continue;}m.strokeRect(z.x-25,z.y-18,50,36);
        if(z.kind==='chain'&&!z.reflected)m.strokeRect(Math.min(z.origin,z.x),z.y-6,Math.abs(z.origin-z.x),12);
      }
      if(b.action==='landing')m.strokeRect(b.x-180,625,360,35);
    }
  }
  root.NoxCrabArt={preload,create,render};
})(globalThis);
