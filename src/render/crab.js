(function(root){
  'use strict';
  const C=root.NoxCrab, prefix='crab/';
  const DEBUG=new URLSearchParams(location.search).has('crabDebug');
  const paths=Object.keys(C.R).filter(p=>!p.includes('/climb-loop/'));
  function preload(scene){for(const p of paths)scene.load.image(prefix+p,'assets/bosses/campanario/caranguejo-do-sino/'+p);}
  function create(scene,a){
    const add=(depth)=>{const i=scene.add.image(0,0,prefix+'body/base/body-base-01.png').setOrigin(0).setDepth(depth).setVisible(false);scene.worldLayer.add(i);a.tiles.push(i);return i;};
    return {body:add(20),legs:[add(23),add(23),add(19),add(19)],core:add(24),clapper:add(21),chase:add(20),shots:Array.from({length:24},()=>add(25)),links:Array.from({length:32},()=>add(24)),fx:add(25)};
  }
  function put(img,n){if(!n){img.setVisible(false);return;}img.setTexture(prefix+n.path).setPosition(n.x,n.y).setOrigin(0).setScale(n.scale).setRotation(0).setAlpha(1).clearTint().setVisible(true);if(n.hurt>0)img.setTint(0xffc1b8);}
  function effect(img,path,x,y,w,h){img.setTexture(prefix+path).setOrigin(.5).setPosition(x,y).setDisplaySize(w,h).setRotation(0).setVisible(true).setAlpha(1).clearTint();}
  function render(scene,a,b,m,reduced){
    const A=a.crabArt,g=C.geometry(b);
    if(b.stage!=='chase'){
      m.fillStyle(0x100b1b,.48);m.fillEllipse(720,620,720,95);
      m.lineStyle(5,0x8a6948,.6);m.strokeEllipse(720,645,660,38);m.lineStyle(2,0xe3bd78,.35);m.strokeEllipse(720,645,580,25);
      for(const x of [310,1130]){m.lineStyle(8,0x2b202e,.85);m.lineBetween(x,0,x,380);m.lineStyle(3,0xa9825b,.65);m.lineBetween(x,0,x,380);m.fillStyle(0x9f754e,.7);m.fillCircle(x,385,12);}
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
    if(surf.length){const lo=Math.min(...surf.map(v=>v.x)),hi=Math.max(...surf.map(v=>v.x+v.w)),y=surf[Math.floor(surf.length/2)].y; m.fillStyle(0xffdc70,.2);m.fillEllipse((lo+hi)/2,y-4,hi-lo+10,24);m.lineStyle(5,0x17121c,.95);m.strokeEllipse((lo+hi)/2,y-4,hi-lo,16);m.lineStyle(2.6,0xffd65e,1);m.strokeEllipse((lo+hi)/2,y-4,hi-lo,16);}
    if(g.core&&b.shielded&&b.action==='core'){const box=C.bounds(g.core);root.NoxLagoon.bloodAura(m,box.x+box.w/2,box.y+box.h/2,box.w+22,box.h+22,b.time,reduced);}
    if(b.action==='windup'&&b.attack==='leap'){m.lineStyle(5,0xffa078,.8);m.strokeEllipse(b.leapTo,650,360,25);}
    if(b.action==='windup'){
      const l=g.legs.find(v=>v.id===b.target);if(l){const bb=C.bounds(l),alpha=.55+Math.sin(b.age*18)*.22;m.lineStyle(3,0xf0a38c,alpha);m.strokeEllipse(bb.x+bb.w/2,650,bb.w+25,14);
      if(b.attack==='wave'||b.attack==='waveImpact')m.lineBetween(70,637,1370,637);
      if(b.attack==='chain'){const x=bb.x+bb.w/2;m.lineBetween(x,602,b.target.endsWith('left')?62:1378,602);}}
    }
    A.shots.forEach(i=>i.setVisible(false));A.links.forEach(i=>i.setVisible(false));let j=0;
    b.shots.forEach((z,i)=>{if(!A.shots[i])return;if(z.kind==='bell'){if(z.delay>0){m.lineStyle(3,0xffb78d,.45+Math.sin(b.time*18)*.2);m.strokeEllipse(z.x,650,60,15);A.shots[i].setVisible(false);}else{A.shots[i].setTexture('tower-v1-bellSmall').setOrigin(.5).setPosition(z.x,z.y).setDisplaySize(52,62).setRotation(Math.sin(b.time*12)*.2).setAlpha(1).setVisible(true);} }else if(z.kind==='chain'){effect(A.shots[i],'chain/hook.png',z.x,z.y,58,58);for(let x=Math.min(z.x,z.origin);x<Math.max(z.x,z.origin)&&j<A.links.length;x+=20){effect(A.links[j++],'chain/link.png',x,z.y,23,16);}}else{effect(A.shots[i],'effects/bell-wave-small.png',z.x,z.y,76,62);}});
    A.fx.setVisible(false);
    if(b.action==='active'&&b.age<.24){const l=g.legs.find(v=>v.id===b.target);if(l){const bb=C.bounds(l);effect(A.fx,'effects/impact-dust.png',bb.x+bb.w/2,645,155,90);A.fx.setAlpha(1-b.age/.24);}}
    if(b.action==='death'&&b.deathTime<.7){effect(A.fx,'effects/core-burst.png',b.x,565,130+b.deathTime*240,130+b.deathTime*240);A.fx.setAlpha(Math.max(0,1-b.deathTime/.7));}
    if(DEBUG){const show=(n,color)=>{if(!n)return;m.lineStyle(1,color,.7);for(const [x,y,w,h] of C.R[n.path].mask||[])m.strokeRect(n.x+x*n.scale,n.y+y*n.scale,w*n.scale,h*n.scale);};show(g.body,0x46c8ef);show(g.chase,0xf76c66);for(const l of g.legs)if(l.hp>0)show(l,l.active?0xf76c66:0x46c8ef);show(g.core,0x46c8ef);m.lineStyle(3,0xffdd44,1);for(const v of surf)m.lineBetween(v.x,v.y,v.x+v.w,v.y);m.lineStyle(2,0xff5252);for(const z of b.shots)m.strokeRect(z.x-25,z.y-18,50,36);}
  }
  root.NoxCrabArt={preload,create,render};
})(globalThis);
