(function(root){
"use strict";
const W=1440,H=810,L=741,BASE="assets/cenarios/abismo-carmesim/";
const FILES={
  "small":"plataformas/obsidian-small","medium":"plataformas/obsidian-medium","large":"plataformas/obsidian-large",
  "left":"plataformas/obsidian-edge-left","middle":"plataformas/obsidian-middle","right":"plataformas/obsidian-edge-right",
  "fragile-intact":"plataformas/unstable-intact","fragile-cracked":"plataformas/unstable-cracked","fragile-crumble":"plataformas/unstable-crumble",
  "pillar-full":"arquitetura/pillar-full","pillar-broken":"arquitetura/pillar-broken","pillar-shaft":"arquitetura/pillar-shaft",
  "arch-full":"arquitetura/arch-full","arch-broken":"arquitetura/arch-broken","door-closed":"arquitetura/door-closed","door-open":"arquitetura/door-open",
  "rock-1":"decoracao/volcanic-rock-01","rock-2":"decoracao/volcanic-rock-02","rock-3":"decoracao/volcanic-rock-03",
  "root-hanging":"decoracao/root-hanging","root-horizontal":"decoracao/root-horizontal","root-low":"decoracao/root-low","root-wall":"decoracao/root-wall",
  "plant-1":"decoracao/crimson-plant-01","plant-2":"decoracao/crimson-plant-02","plant-3":"decoracao/crimson-plant-03","plant-4":"decoracao/crimson-plant-04",
  "castle":"parallax/ruined-castle","towers":"parallax/ruined-towers","bridge":"parallax/ruined-bridge",
  "jet-warning":"efeitos/lava-v2/lava-jet/warning","jet-rise":"efeitos/lava-v2/lava-jet/rise","jet-eruption":"efeitos/lava-v2/lava-jet/eruption","jet-dissipate":"efeitos/lava-v2/lava-jet/dissipate",
  "meteor":"efeitos/meteor/body","meteor-trail":"efeitos/meteor/trail","meteor-impact":"efeitos/meteor/impact",
  "seal-inactive":"mecanismos/blood-seal/inactive","seal-active":"mecanismos/blood-seal/active","seal-solved":"mecanismos/blood-seal/solved",
  "reservoir-inactive":"mecanismos/blood-reservoir/inactive","reservoir-recharging":"mecanismos/blood-reservoir/recharging",
  "surface-1":"efeitos/lava-v2/lava-surface/surface-01","surface-2":"efeitos/lava-v2/lava-surface/surface-02","surface-3":"efeitos/lava-v2/lava-surface/surface-03",
  "bubble-1":"efeitos/lava-v2/lava-bubbles/bubble-01","bubble-2":"efeitos/lava-v2/lava-bubbles/bubble-02","bubble-3":"efeitos/lava-v2/lava-bubbles/splash-03","bubble-4":"efeitos/lava-v2/lava-bubbles/splash-04"
};
const key=name=>"abyss-v1-"+name;
const mobKey=(kind,frame)=>"abyss-mob-"+kind+"-"+frame;
const SEQUENCES={idle:4,windup:3,attack:4,recover:3,hurt:1,death:1};
const FINAL_SEQ={idle:4,windup:3,attack:4,recover:3,hurt:1,death:4,dive:4,phase:3,stagger:3};
const FINAL_POSES={"idle":["watch-01","watch-02","watch-01","watch-02"],"windup":["watch-02","grab-01","dash-01"],"attack":["dash-01","grab-02","dash-02","dash-02"],"recover":["dash-01","grab-01","watch-01"],"hurt":["grab-02"],"dive":["wings-open-01","dash-02","dash-01","dash-01"],"phase":["watch-01","grab-02","wings-open-01"],"stagger":["dash-01","dash-01","dash-01"],"death":["grab-02","dash-01","dash-01","dash-01"]};
// Four authored phase-three poses replace matching normal silhouettes.
const SKELETAL_POSES={"watch-01":"idle","watch-02":"idle","dash-01":"dash","dash-02":"wings","grab-01":"slash","grab-02":"slash","wings-open-01":"wings"};
const finalKey=(group,i,phase=1)=>{const pose=FINAL_POSES[group][i-1];return phase===3?"final-vesper-bone-"+SKELETAL_POSES[pose]:"final-corvos-"+pose;};
const MOB_BASE="assets/personagens/abismo-carmesim/";
const DEBUG=root.NoxRuntime.flag("hitboxes");
const rnd=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function preload(scene){if(!root.NoxRuntime.flag("classic"))scene.load.image("abyss-background-v3",BASE+"abyss-background-v3.png");for(const n of ["stage3","stage2","restored"])scene.load.image("ending-hug-"+n,"assets/personagens/progressao/hug-"+n+".png");scene.load.image("ending-hug","assets/personagens/abertura/companion/reunion-hug.png");for(const pose of new Set(Object.values(FINAL_POSES).flat()))scene.load.image("final-corvos-"+pose,"assets/personagens/abertura/kidnapper/"+pose+".png");for(const pose of new Set(Object.values(SKELETAL_POSES)))scene.load.image("final-vesper-bone-"+pose,"assets/bosses/sequestrador/skeletal/"+pose+".png");for(const [name,file] of Object.entries(FILES))scene.load.image(key(name),BASE+file+".png");
  for(const kind of Object.keys(root.NoxAbyssModel.E))for(const [action,count] of Object.entries(SEQUENCES))for(let i=1;i<=count;i++)scene.load.image(mobKey(kind,action+"-"+i),MOB_BASE+kind+"/"+action+"-"+i+".png");
}
const texture=root.NoxBackdrop.bake;
function source(scene,name){return scene.textures.get(key(name)).getSourceImage();}
function stamp(scene,c,name,x,y,w,h,alpha=1,flip=false){
  c.save();c.globalAlpha=alpha;
  if(flip){c.translate(x+w,y);c.scale(-1,1);c.drawImage(source(scene,name),0,0,w,h);}
  else c.drawImage(source(scene,name),x,y,w,h);
  c.restore();
}
function sky(c,w,h,room){
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#150e18");g.addColorStop(.38,"#381923");g.addColorStop(.72,"#75262c");g.addColorStop(1,"#a03b30");c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=rnd(42+room);
  for(let i=0;i<13;i++){const x=r()*w,y=130+r()*420,rad=100+r()*260,haze=c.createRadialGradient(x,y,5,x,y,rad);haze.addColorStop(0,"rgba(213,65,48,.13)");haze.addColorStop(1,"rgba(213,65,48,0)");c.fillStyle=haze;c.fillRect(x-rad,y-rad,rad*2,rad*2);}
}
function landscape(scene,c,room,near){
  // Paint wrapped compositions once; no scene-sized textures or frame-time canvas work.
  const r=rnd(82+room*43+near*111),shift=((room*137)%310)-155;
  const wrapped=(name,x,y,w,h,a,flip)=>{for(const dx of [-W,0,W])stamp(scene,c,name,x+dx,y,w,h,a,flip);};
  if(!near){
    wrapped("castle",(room?40:-120)+shift,room?150:182,810,481,.58,room%3===2);
    wrapped("towers",room?740:530,room?38:74,490,523,.58,true);
    wrapped("castle",room?1080:940,215,730,434,.62,true);
    for(let i=0;i<5;i++){
      const x=100+i*303+r()*40,y=390+r()*116;const gradient=c.createLinearGradient(x,y,x+12,y);
      gradient.addColorStop(0,"rgba(242,75,43,0)");gradient.addColorStop(.4,"rgba(239,72,39,.52)");gradient.addColorStop(1,"rgba(239,72,39,0)");
      c.fillStyle=gradient;c.fillRect(x,y,12,220);
    }
  }else{
    wrapped("towers",(room?210:55)+shift,184,467,499,.8,room%3===1);
    wrapped("bridge",(room?470:350)-shift,room?350:404,760,304,.78,room%2===1);
    wrapped("castle",room?990:922,280,720,427,.8,true);
  }
}
// Nox's gameplay foreground stays illustrated and simple, with a single
// reliable walkable edge. Fine surface wear never changes its collision.
function polygon(c,points,color,stroke,width=1){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function stoneLine(c,points,color,width=1){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.lineJoin="round";c.stroke();
}
function floorTexture(scene,f){
  return texture(scene,"abyss-inked-floor-v5-"+f.width,Math.min(4096,f.width*2),80,(c,w,h)=>{
    const fw=f.width,r=rnd(179+fw);
    c.scale(w/fw,h/40);
    const count=Math.max(2,Math.round(fw/47)),step=fw/count;
    const underside=[[0,2],[fw,2],[fw,27],[fw-4,34]];
    for(let i=count-1;i>=0;i--)underside.push([Math.max(0,i*step),32+r()*7]);
    polygon(c,underside,"#231c29","#18141d",1.7);
    const fill=c.createLinearGradient(0,0,0,32);
    fill.addColorStop(0,"#77615e");fill.addColorStop(.16,"#55434b");fill.addColorStop(.8,"#342b37");fill.addColorStop(1,"#26202c");
    for(let i=0;i<count;i++){
      const x=i*step,end=(i+1)*step,split=x+step*(.32+r()*.32),bottom=29+r()*6;
      polygon(c,[[x+.6,5],[end-.8,5],[end-1.7,bottom-3],[split,bottom],[x+1.4,bottom-4]],fill,"#241b25",1.25);
      polygon(c,[[x+2,7],[end-2,7],[end-4,12],[split,12+r()*2],[x+3,11]],"#6b5255");
      stoneLine(c,[[split,12+r()*4],[split-4,19],[split+3,24],[split+2,bottom-2]],"#302531",1);
      stoneLine(c,[[x+4,14],[x+step*.2,13+r()*2],[x+step*.4,15]],"#8b6662",.65);
      if(i%3===1)stoneLine(c,[[end-9,8],[end-13,15],[end-10,19]],"#a17467",.6);
    }
    // Narrow stone coping: subtle mineral edge, not a competing gold hazard.
    c.fillStyle="#201a22";c.fillRect(0,0,fw,6);
    c.fillStyle="#8d746c";c.fillRect(1,1,fw-2,2.2);
    c.fillStyle="#5e494e";c.fillRect(1,3.2,fw-2,2);
    for(let i=1;i<count;i++)stoneLine(c,[[i*step,1],[i*step-1,5]],"#312631",.7);
    for(let i=0;i<Math.ceil(fw/20);i++){
      const x=r()*fw,y=8+r()*18;c.fillStyle=i%2?"#3c2931":"#87655d";c.globalAlpha=.32;c.fillRect(x,y,.9+r()*2,.7);c.globalAlpha=1;
    }
  });
}
function fragileTexture(scene,f,name){
  const stage=name==="fragile-crumble"?2:name==="fragile-cracked"?1:0,fw=f.width;
  return texture(scene,"abyss-inked-"+name+"-"+fw,Math.min(4096,Math.round(fw*2)),152,(c,w,h)=>{
    const r=rnd(792+fw),count=Math.max(3,Math.round(fw/35)),step=fw/count;
    c.scale(w/fw,h/76);
    // The original collider is the top at y=1. Even an intact shale bridge
    // has visible seams and a different mineral hue from the solid masonry.
    for(let i=0;i<count;i++){
      const x=i*step,dy=stage===2?5+r()*25:0,bottom=19+r()*10;
      c.save();c.translate(x+step/2,dy);if(stage===2)c.rotate((i%2?1:-1)*(.08+r()*.13));c.translate(-step/2,0);
      const lip=stage===2?2:0;
      polygon(c,[[lip,1],[step-lip,1],[step-1.8,8],[step-5,bottom-2],[step*.44,bottom+3],[2.5,bottom-3]],"#46333a","#211822",1.8);
      polygon(c,[[2,3],[step-2,3],[step-6,10],[step*.39,13],[2,10]],stage===0?"#80645d":"#92664f","#39262d",.65);
      polygon(c,[[3,11],[step*.43,14],[step*.69,bottom],[step*.4,bottom+2],[2.5,bottom-3]],"#312431");
      stoneLine(c,[[step*.63,1],[step*.48,7],[step*.7,13],[step*.52,bottom-1]],stage?"#d28559":"#9d7c6c",stage?1.65:.9);
      if(stage)stoneLine(c,[[step*.7,13],[step*.9,15],[step*.76,22]],"#522d2d",1.1);
      if(stage!==2)stoneLine(c,[[1,1],[step-1,1]],stage?"#ad7859":"#ac8e79",1.5);
      c.restore();
      if(stage===2||i%2===1){const yy=dy+bottom+3+r()*6;polygon(c,[[x+step*.2,yy],[x+step*.4,yy-2],[x+step*.52,yy+4],[x+step*.3,yy+6]],"#604448","#281e29",.8);}
    }
    if(stage===1)for(let i=0;i<count;i++){const x=i*step+r()*step,y=15+r()*19;c.fillStyle="#c67d54";c.globalAlpha=.68;c.fillRect(x,y,1.5,1.3);c.globalAlpha=1;}
  });
}
function emberTexture(scene){
  return texture(scene,"abyss-ember-flame-v5",96,72,(c,w,h)=>{
    // A horizontally travelling lick of fire; never resembles the falling stone.
    polygon(c,[[9,33],[26,26],[19,17],[39,21],[55,8],[79,14],[89,32],[79,52],[55,61],[29,49],[12,49],[22,40]],"#7f3340","#301f2c",4);
    polygon(c,[[22,36],[42,22],[56,17],[77,22],[83,33],[73,46],[54,48],[36,40]],"#d46c43");
    polygon(c,[[41,34],[61,24],[76,33],[64,42]],"#efa369");
    stoneLine(c,[[12,33],[30,30],[46,22]],"#c8684a",2);
    stoneLine(c,[[27,52],[49,55],[65,50]],"#b65a49",1.8);
  });
}
// Keep the authored ink shapes; grade only the molten artwork to the Abismo palette.
// This runs once per cached texture, not during updates.
function gradeLava(c,w,h){
  const im=c.getImageData(0,0,w,h),p=im.data;
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;
    const r=p[i],g=p[i+1],b=p[i+2],heat=Math.max(0,Math.min(1,(r-120)/110)),warm=Math.max(0,g-b);
    p[i]=Math.round(r*(.9+.04*heat));
    p[i+1]=Math.round(g*.77+r*.055);
    p[i+2]=Math.round(b*.82+warm*.29+r*.05);
  }
  c.putImageData(im,0,0);
}
function lavaBubbleTextures(scene){
  return [1,2,3,4].map(frame=>{
    const art=source(scene,"bubble-"+frame);
    return texture(scene,"abyss-lava-v3-bubble-"+frame,art.width,art.height,(c,w,h)=>{
      c.drawImage(art,0,0,w,h);gradeLava(c,w,h);
    });
  });
}
// A single molten column grows continuously out of the lake rather than
// scaling a cropped sprite. All contours are driven by the real hazard height.
function pathShape(g,points,color,alpha=1,edge=0,width=0){
  g.fillStyle(color,alpha);g.fillPoints(points,true);
  if(width){g.lineStyle(width,edge,alpha);g.strokePoints(points,true);}
}
// Preserve the original inked flame silhouette as a single frame. Cache four
// small organic variations; the same image is anchored below the waterline.
function lavaJetFrames(scene){
  const art=source(scene,"jet-eruption");
  return [0,1,2,3].map(frame=>texture(scene,"abyss-jet-unified-"+frame,256,574,(c,w,h)=>{
    const theta=frame*Math.PI/2;
    for(let y=0;y<h;y+=2){
      const u=y/h,dx=Math.sin(u*8+theta)*5*(1-u)*Math.sin(u*Math.PI);
      c.drawImage(art,0,64+y,w,Math.min(2,h-y),dx,y,w,Math.min(2,h-y));
    }
    gradeLava(c,w,h);
  }));
}
function lavaRoot(g,x,y,w,h,t,alpha,reduced){
  // Pool surface immediately in front of the flame. The hot liquid runs
  // underneath and out along the actual shore instead of sitting on a pedestal.
  const span=w*.77,lift=Math.min(7,h*.12);
  pathShape(g,[{x:x-span,y:y+3},{x:x-w*.45,y:y-2},{x:x-w*.18,y:y-lift},{x:x+w*.19,y:y-lift},{x:x+w*.44,y:y-2},{x:x+span,y:y+3},{x:x+w*.44,y:y+9},{x:x-w*.44,y:y+8}],0x9c412e,alpha);
  g.lineStyle(2,0xe58b50,alpha*.85);g.strokePoints([{x:x-span,y:y+3},{x:x-w*.43,y:y+1},{x:x-w*.18,y:y+5},{x:x+w*.13,y:y+3},{x:x+w*.4,y:y+6},{x:x+span,y:y+4}],false);
  if(!reduced)for(let k=0;k<5;k++){
    const f=(t*2.2+k*.23)%1,side=k%2?1:-1;
    const xx=x+side*(w*.18+f*w*.59),yy=y-8-Math.sin(f*Math.PI)*Math.min(32,h*.35)*(1+k%2*.25);
    g.fillStyle(k%2?0xdb8050:0xa84a38,alpha*.84*(1-f));g.fillCircle(xx,yy,1.5+k%3*.35);
  }
}
function meteorStone(scene){
  const art=source(scene,"rock-3");
  return texture(scene,"abyss-meteor-obsidian-v4",art.width,art.height,(c,w,h)=>{
    c.drawImage(art,0,0,w,h);c.lineCap="round";c.lineJoin="round";
    const crack=(color,width,points)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>{if(i)c.lineTo(x*w,y*h);else c.moveTo(x*w,y*h);});c.stroke();};
    crack("#9b473f",3,[[.42,.76],[.58,.7],[.69,.53],[.81,.5]]);
    crack("#d77a49",1.4,[[.55,.71],[.61,.66],[.69,.53]]);
    crack("#cf6546",1.6,[[.69,.53],[.75,.55],[.81,.5]]);
  });
}
function lavaPressure(g,x,y,w,charge,t,reduced){
  const swell=3+12*charge;
  const lip=[{x:x-w*.73,y:y+5},{x:x-w*.51,y:y-2},{x:x-w*.23,y:y-swell*.55},{x:x,y:y-swell},{x:x+w*.22,y:y-swell*.68},{x:x+w*.5,y:y-2},{x:x+w*.74,y:y+6},{x:x+w*.42,y:y+10},{x:x-w*.44,y:y+10}];
  pathShape(g,lip,0x752d2c,.85,0x47212b,2);
  g.lineStyle(2,0xe38d56,.45+charge*.55);
  g.strokePoints([{x:x-w*.61,y:y+3},{x:x-w*.36,y:y-2},{x:x-w*.12,y:y-swell*.4},{x:x+w*.07,y:y-swell*.25},{x:x+w*.28,y:y-3},{x:x+w*.62,y:y+4}],false);
  // A pair of thin rising heat streaks gives vertical warning without a UI box.
  const drift=reduced?0:Math.sin(t*4)*3;
  for(let i=0;i<8;i++){
    const f=(i*.128+(reduced?0:t*.83))%1,yy=y-12-f*(25+charge*142),xx=x+Math.sin(i*5.8)*w*.43+drift;
    g.fillStyle(i%2?0xde925c:0xac5540,(.4+charge*.55)*(1-f*.7));g.fillCircle(xx,yy,1.3+charge*1.9);
  }
}
function meteorSignal(g,z,q,charge,t,reduced){
  // Shadow and sparks at every potentially crossed platform and the lake.
  for(const f of q.floors){
    if(f.broken>0||z.x+z.r<f.x||z.x-z.r>f.x+f.width)continue;
    meteorTarget(g,z.x,f.y,z.r,charge);
  }
  meteorTarget(g,z.x,L,z.r,charge);
  const drift=reduced?0:t*.7;
  for(let k=0;k<7;k++){
    const f=(k*.143+drift)%1,xx=z.x+Math.sin(k*3.9)*z.r*.72,yy=12+f*(L-25);
    g.fillStyle(0xd68655,(.16+charge*.53)*(1-f*.4));g.fillCircle(xx,yy,1.1+charge*1.3);
  }
  g.fillStyle(0x341c27,.4+charge*.4);g.fillEllipse(z.x,6,z.r*2.1,38);
  g.fillStyle(0xd17d51,.38+charge*.55);g.fillCircle(z.x-7,12,2+charge*2);g.fillCircle(z.x+8,7,2+charge);
}
function meteorTarget(g,x,y,r,charge){
  g.fillStyle(0x341923,.55+charge*.24);g.fillEllipse(x,y-2,r*2,13);
  g.lineStyle(2,0xd78857,.48+charge*.45);g.strokePoints([{x:x-r,y:y-4},{x:x-r*.62,y:y-9},{x:x-r*.12,y:y-6},{x:x+r*.25,y:y-10},{x:x+r*.64,y:y-6},{x:x+r,y:y-4}],false);
}
function meteorWake(g,z,t,reduced){
  const d=reduced?0:t*6,x=z.x,y=z.y;
  // A short dissolving comet wake, not a stationary cartoon flame.
  for(let k=4;k>=1;k--){
    const f=k/4,xx=x+Math.sin(k*5.8+d)*f*8,yy=y-25-k*16;
    g.fillStyle(0x6c3033,.6*(1-f*.75));g.fillEllipse(xx,yy,32*(1-f*.7),35*(1-f*.42));
    g.fillStyle(0xc56b44,.6*(1-f));g.fillEllipse(xx,yy,9*(1-f*.5),24*(1-f*.5));
  }
  if(!reduced)for(let k=0;k<4;k++){
    const f=(t*2.7+k*.27)%1;
    g.fillStyle(0xf09c60,.73*(1-f));g.fillCircle(x+Math.sin(k*12+f*5)*16*f,y-25-f*70,1.5+1.3*(1-f));
  }
}
function meteorBurst(g,x,y,r,age,reduced){
  const f=Math.max(0,Math.min(1,age/.28)),a=1-f;
  g.fillStyle(0x702e2c,a*.74);g.fillEllipse(x,y-2,r*2.1*(1+f*.44),12*(1+f));
  g.lineStyle(2,0xe69259,a*.78);g.strokeEllipse(x,y-3,r*1.55*(1+f*.7),10*(1+f*.65));
  if(!reduced)for(let k=0;k<5;k++){
    const side=k%2?1:-1,xx=x+side*(6+(k+1)*8)*f,yy=y-6-Math.sin(f*Math.PI*.85)*(13+k*5);
    g.fillStyle(k%2?0xe0905c:0x8d4939,a*.96);g.fillCircle(xx,yy,1.5+k%2);
  }
}
function gradeLake(c,w,h){
  // Warmer volcanic orange on the lake alone. Silhouettes, ink strokes and
  // highlights remain the original hand-drawn material.
  const im=c.getImageData(0,0,w,h),p=im.data;
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue;
    const r=p[i],g=p[i+1],b=p[i+2],warm=Math.max(0,g-b);
    p[i]=Math.round(r*1.10+3);
    p[i+1]=Math.round(g*1.05+4+warm*.12);
    p[i+2]=Math.round(b*.77);
  }
  c.putImageData(im,0,0);
}
function lavaTile(scene,frame){
  return texture(scene,"abyss-lava-v5-continuous-"+frame,768,64,(c,w,h)=>{
    const art=source(scene,"surface-"+frame),ref=source(scene,"surface-1");
    // Pick a wrap inside the existing illustrated lake where the crest, ink
    // and body tones actually match. A narrow feather is enough; a long
    // crossfade makes a bright vertical stripe every time the map scrolls.
    c.drawImage(ref,0,0,w,h,0,0,w,h);
    const original=c.getImageData(0,0,w,h).data;
    let best={left:0,right:w-1,cost:Infinity};
    for(let l=0;l<125;l+=2)for(let r=640;r<w-1;r+=2){
      if(r-l<578)continue;
      let cost=0;
      for(let y=0;y<h;y+=3)for(let offset=-2;offset<=2;offset+=2){
        const i=(y*w+Math.max(0,l+offset))*4,j=(y*w+Math.min(w-1,r+offset))*4;
        for(let k=0;k<4;k++){const d=original[i+k]-original[j+k];cost+=d*d*(k===3?2:1);}
      }
      if(cost<best.cost)best={left:l,right:r,cost};
    }
    c.clearRect(0,0,w,h);c.drawImage(art,best.left,0,best.right-best.left+1,h,0,0,w,h);
    const im=c.getImageData(0,0,w,h),p=im.data,originalCrop=p.slice(),n=7;
    // Normalize the thin molten crest to a continuous periodic wave. The
    // original brushwork remains below it and every column follows one
    // shallow surface rather than a discontinuous step at a tile edge.
    for(let x=0;x<w;x++){
      let crest=0;while(crest<18&&originalCrop[(crest*w+x)*4+3]<120)crest++;
      const u=x/(w-1)*Math.PI*2,desired=3.6+1.8*Math.sin(u*7+frame*.16)+.8*Math.sin(u*13+.9+frame*.12),shift=desired-crest;
      for(let y=0;y<h;y++){
        const sy=y-shift,j=(y*w+x)*4,iy=Math.floor(sy),frac=sy-iy;
        for(let k=0;k<4;k++){
          const a=iy<0?0:originalCrop[(Math.min(h-1,iy)*w+x)*4+k],b=iy+1<0?0:originalCrop[(Math.min(h-1,iy+1)*w+x)*4+k];
          p[j+k]=Math.round(a*(1-frac)+b*frac);
        }
      }
    }
    for(let y=0;y<h;y++)for(let k=0;k<4;k++){
      const u=(y*w)*4+k,v=(y*w+w-1)*4+k,m=(p[u]+p[v])*.5;
      for(let x=0;x<n;x++){
        const t=x/(n-1),ease=t*t*(3-2*t),l=u+x*4,r=v-x*4;
        p[l]=Math.round(m*(1-ease)+p[l]*ease);p[r]=Math.round(m*(1-ease)+p[r]*ease);
      }
    }
    c.putImageData(im,0,0);gradeLake(c,w,h);
  });
}
function create(scene){scene.abyssArt={objects:[],key:-1,serial:-1,cam:0};}
function hide(scene){scene.worldLayer.setScale(1).setPosition(0,0);const a=scene.abyssArt;a.objects.forEach(o=>o.setVisible(false));a.label?.setVisible(false);a.objective?.setVisible(false);}
function build(scene,s){
  const a=scene.abyssArt,q=s.abyss,r=root.NoxAbyssModel.ROOMS[q.room];
  a.objects.forEach(o=>o.destroy());a.objects=[];a.layers=[];a.platforms=[];a.key=q.room;
  // City compositions vary per room. Drop the old sheets after destroying
  // their sprites. Keep the shared floor modules and animated lava cached.
  for(const name of a.scenery||[])scene.textures.remove(name);
  a.scenery=[];
  const add=(o,d)=>{o.setDepth(d);scene.worldLayer.add(o);a.objects.push(o);return o;};
  const sprite=(name,x,y,w,h,d,ox=.5,oy=1)=>add(scene.add.image(x,y,key(name)).setOrigin(ox,oy).setDisplaySize(w,h),d);
  const painted=scene.textures.exists("abyss-background-v3"),illustrated=painted||root.NoxBackdrop?.source(scene,"abyss");
  a.illustratedSky=!!illustrated;
  const sk=painted?"abyss-background-v3":illustrated?"illustrated-abyss":texture(scene,"abyss-sky-"+q.room,W,H,(c,w,h)=>sky(c,w,h,q.room));
  if(!illustrated)a.scenery.push(sk);
  a.sky=add(scene.add.image(0,0,sk).setOrigin(0),0);
  if(illustrated)a.sky.setDisplaySize(W*1.25,H*1.25).setFlipX(q.room%2===1).setTint(r.checkpoint?0xd9d0cf:r.threshold?0xe4ccc5:q.room===4||q.room===10?0xffd4bf:0xffffff);
  for(const [near,factor,depth] of painted?[]:illustrated?[[1,.43,2]]:[[0,.19,1],[1,.43,2]]){
    const k=texture(scene,"abyss-illustrated-city-"+q.room+"-"+near,W,H,c=>landscape(scene,c,q.room,near));
    a.scenery.push(k);
    a.layers.push({factor,images:[0,1].map(()=>add(scene.add.image(0,0,k).setOrigin(0).setAlpha(near&&root.NoxBackdrop?.source(scene,"abyss") ? .34 : 1),depth))});
  }
  // Opaque near architecture with a distance tint instead of ghosted stone.
  const stoneShade=light=>{const k=Math.round(255*(.64+.36*light));return (k<<16)|(Math.round(k*.94)<<8)|Math.round(k*.98);};
  // Landmarks and silhouettes change with each sub-biome. The early ruins
  // retain their established art; later spaces alternate open volcanic
  // terrain, broken bridges, a dense root canopy and grand gothic arenas.
  const theme=r.checkpoint?"refuge":r.threshold?"cathedral":q.room===3?"passage":q.room===4?"fortress":q.room===6?"ravine":q.room===7?"bridge":q.room===9?"roots":q.room===10?"veil":"ruins";
  if(!painted&&theme==="refuge"){
    sprite("arch-broken",80,L+12,295,440,3).setAlpha(.55);sprite("arch-broken",W-50,L+12,315,470,3).setFlipX(true).setAlpha(.57);
    sprite("root-hanging",155,0,130,255,4,.5,0).setAlpha(.65);sprite("root-hanging",W-220,0,135,285,4,.5,0).setFlipX(true).setAlpha(.68);
  }else if(!painted){
    const stride=theme==="ravine"?1120:theme==="passage"?910:theme==="cathedral"?1220:theme==="roots"?920:theme==="fortress"?760:theme==="veil"?840:theme==="bridge"?730:620;
    const silhouette=theme==="ruins"?.94:theme==="ravine"?.47:theme==="passage"?.62:theme==="roots"?.63:theme==="veil"?.74:.79;
    for(let i=0;i<Math.ceil(r.width/stride);i++){
      const x=i*stride+250+(i%2)*110+(q.room?145:0),y=L+30,size=(theme==="ravine"?490:theme==="bridge"?535:theme==="passage"?580:620)+((i+q.room)%3)*95;
      const broken=theme==="ravine"||theme==="passage"||theme==="roots"?i%2===0:i%3===1;
      sprite(broken?"arch-broken":"arch-full",x,y,size*.714,size,3).setTint(stoneShade(i%2?silhouette*.86:silhouette));
      if(i%2===1||theme==="ravine")sprite("pillar-broken",x+220,L+16,100,282,3).setTint(stoneShade(theme==="ravine"?.59:.79));
      sprite(i%2?"root-hanging":"root-horizontal",x-160,0,i%2?160:420,i%2?430:190,4,.5,0).setAlpha(theme==="roots"?.94:theme==="fortress"?.58:.82).setFlipX(i%2===0);
    }
    if(theme==="ravine"){for(let i=0;i<7;i++){const x=180+i*600; sprite("rock-"+(1+i%3),x,L+12,210+(i%2)*65,220+(i%3)*75,3).setAlpha(.47).setFlipX(i%2===1);}}
    if(theme==="roots"){for(let i=0;i<5;i++){const x=360+i*790;sprite("root-wall",x,L+20,180,550,4).setAlpha(.64).setFlipX(i%2===1);sprite("root-horizontal",x+125,0,510,210,4,.5,0).setAlpha(.82);}}
    if(theme==="veil"){for(let i=0;i<4;i++)sprite("pillar-full",550+i*1030,L+22,126,540,3).setTint(stoneShade(.55));}
  }
  // The painted backdrop already contains near and far ruins; avoid stamping
  // huge arches over every screen. Keep only rare silhouettes for sub-biomes.
  if(painted&&theme==="roots")for(let x=320;x<r.width;x+=1150)sprite("root-wall",x,L+20,125,500,4).setTint(0x77565d).setFlipX(x%2===0);
  if(painted&&theme==="ravine")for(let x=290,i=0;x<r.width;x+=970,i++)sprite("rock-"+(1+i%3),x,L+10,180,190+i%3*20,3).setTint(0x6d545d).setFlipX(i%2===1);
  // Landmarks distinguish the furnace, the refuge interiors and the final cathedral.
  if(r.checkpoint){sprite("arch-full",r.bonfire.x,L+18,494,690,4).setTint(0x846c71);for(const dir of [-1,1])sprite("pillar-full",r.bonfire.x+dir*323,663,122,535,4).setTint(0x715b66);}
  const guardian=q.mobs.find(e=>e.miniboss);if(guardian){sprite("arch-full",guardian.homeX,666,620,760,3).setTint(0x94777e);for(const dir of [-1,1])sprite("pillar-full",guardian.homeX+dir*360,663,132,565,4).setTint(0x806871);}
  if(r.threshold){const x=r.width-165;sprite("arch-full",x,665,570,730,3).setTint(0x9b8585);sprite("root-wall",x-190,666,155,518,4).setAlpha(.79);for(const dir of [-1,1])sprite("pillar-full",r.width*.54+dir*320,663,125,530,4).setTint(0x816a73);}
  for(let i=0;i<q.floors.length;i++){
    const f=q.floors[i],frag=f.kind==="fragile";
    if(f.safe){
      for(let j=55;j<f.width;j+=Math.max(112,Math.floor(f.width/3))){
        sprite("pillar-shaft",f.x+j,f.y+15,64,210,4,.5,0).setTint(painted?0x806b70:stoneShade(.9));
      }
      sprite("plant-"+(1+i%4),f.x+26,f.y+1,50,42,5).setTint(0xc49a93);
      if(f.width>180)sprite("plant-"+(1+(i+2)%4),f.x+f.width-28,f.y+1,53,44,5).setTint(0xc49a93).setFlipX(true);
      if(f.width>280)sprite("root-low",f.x+f.width*.55,f.y+54,212,88,5).setAlpha(.75);
    }
    let im;
    if(frag){for(const stage of ["fragile-intact","fragile-cracked","fragile-crumble"])fragileTexture(scene,f,stage);im=add(scene.add.image(f.x,f.y-1,fragileTexture(scene,f,"fragile-intact")).setOrigin(0).setDisplaySize(f.width,76),6);}
    else im=add(scene.add.image(f.x,f.y-1,floorTexture(scene,f)).setOrigin(0).setDisplaySize(f.width,40),6);
    a.platforms.push({im,broken:false,brokeAt:-99});
  }
  // Foreground rocks at the lava edge only, never over walkable collision surfaces.
  for(let x=25,i=0;x<r.width;x+=350+(i%3)*80,i++){
    const name="rock-"+(1+i%3),w=120+(i%3)*22,h=[72,104,98][i%3];
    sprite(name,x,H+18,w,h,12).setTint(painted?0xb096a0:0xffffff).setFlipX(i%2===1);
  }
  a.gate=sprite("door-closed",r.width-(r.threshold?160:120),661,r.threshold?215:145,r.threshold?290:218,7);
  a.lava=add(scene.add.graphics(),8);
  const surfaces=[1,2,3].map(frame=>lavaTile(scene,frame)),surface=surfaces[0];
  a.surfaceFrames=surfaces;
  a.surface=Array.from({length:5},()=>add(scene.add.image(0,L,surface).setOrigin(0).setDisplaySize(512,H-L+5),8));
  a.bubbleFrames=lavaBubbleTextures(scene);
  a.bubbles=Array.from({length:8},()=>add(scene.add.image(0,L,a.bubbleFrames[0]).setOrigin(.5,.98).setDisplaySize(50,50).setAlpha(.72),9));
  a.jetFrames=lavaJetFrames(scene);
  a.jets=q.jets.map(()=>add(scene.add.image(0,L,a.jetFrames[0]).setOrigin(.5,1).setVisible(false),10));
  a.jetEffects=add(scene.add.graphics(),11);
  const stone=meteorStone(scene);
  a.rocks=q.rocks.map(()=>({body:add(scene.add.image(0,0,stone).setOrigin(.5,.5).setDisplaySize(75,76),12)}));
  a.emberTexture=emberTexture(scene);
  a.fx=add(scene.add.graphics(),9);
  a.hints=[];
  if(q.seal){
    a.seal=sprite("seal-inactive",q.seal.x,q.seal.y+33,51,49,7);
    a.reservoir=sprite("reservoir-inactive",q.seal.refillX,q.seal.refillY,83,61,7);
    for(const [x,y,t] of [[q.seal.refillX,q.seal.refillY-85,"ATÉ 26%"],[q.seal.x,q.seal.y-40,"BOLHA DE SANGUE"]])
      a.hints.push(add(scene.add.text(x,y,t,root.NoxType.hint("#e9c8d4")).setOrigin(.5),14));
  }else {a.seal=null;a.reservoir=null;}
  a.plateHint=q.plate?add(scene.add.text(q.plate.x,q.plate.y-70,"PISO DE PRESSÃO",root.NoxType.hint("#e6cbad")).setOrigin(.5),14):null;
  a.refillHints=(r.refills||[]).map(point=>add(scene.add.text(point.x,point.y-82,`ATÉ ${point.cap??26}%`,root.NoxType.hint("#e9c8d4")).setOrigin(.5),14));
  a.dust=add(root.NoxBackdrop.dust(scene,34,"#e69a57",.22,.09),13);
  a.mobShadows=add(scene.add.graphics(),15);
  a.mobImages=q.mobs.map(e=>{const d=root.NoxAbyssModel.E[e.kind];return add(scene.add.image(e.x,e.y,mobKey(e.kind,"idle-1")).setOrigin(.5,.9375).setDisplaySize(d.artW,d.artH),24);});
  a.finalImage=q.final?add(scene.add.image(0,0,finalKey("idle",1)).setOrigin(.5,.90625).setDisplaySize(126,126).setVisible(false),24):null;
  a.finalLabel=q.final?add(scene.add.text(0,0,"",root.NoxType.hint("#f3d49b","20px")).setOrigin(.5).setVisible(false),29):null;
  a.endingCompanion=q.final?add(scene.add.image(0,0,"companion.idle.01").setOrigin(.5,.90625).setDisplaySize(138,138).setVisible(false),25):null;
  a.endingHug=null;a.endingHugBlend=null;
  a.endingLight=q.final?add(scene.add.graphics(),19):null;
  a.endingFade=q.final?add(scene.add.graphics(),70):null;
  a.marks=add(scene.add.graphics(),27);a.emberImages=[];
  if(!a.label)a.label=scene.add.text(W/2,60,"",root.NoxType.title()).setOrigin(.5).setDepth(50);
  if(!a.objective)a.objective=scene.add.text(W/2,96,"",root.NoxType.goal()).setOrigin(.5).setDepth(50);
  const through=root.NoxAbyssModel.ROOMS.slice(0,q.room+1);
  a.caption="CAPÍTULO QUATRO · "+(r.threshold?"CATEDRAL":r.checkpoint?"REFÚGIO "+through.filter(z=>z.checkpoint).length+" / 4":"SALA "+through.filter(z=>!z.checkpoint&&!z.threshold).length+" / 8");
  a.label.setVisible(true);a.objective.setVisible(true);scene.worldLayer.sort("depth");
}
function enemyFrame(e,reduced){
  if(e.hp<=0)return "death-1";
  if(e.hurt>.25)return "hurt-1";
  const group=e.action==="burrow"?"windup":e.action==="idle"||e.skyRecovery&&e.action==="recover"&&e.y<e.homeY-100?"idle":e.action, n=SEQUENCES[group]||4;
  const frame=reduced?1:group==="windup"||group==="attack"?Math.min(n,1+Math.floor(e.age/Math.max(.01,e.duration)*n)):1+Math.floor(e.age*(group==="recover"?5:7))%n;
  return group+"-"+frame;
}
function renderEnemies(scene,s,a,cam,reduced){
  const q=s.abyss,A=root.NoxAbyssModel,mark=a.marks,g=a.fx,sh=a.mobShadows,fx=root.NoxCombatFX;
  mark.clear();sh.clear();

  q.mobs.forEach((e,i)=>{
    const im=a.mobImages[i],d=A.E[e.kind],inView=e.x>=cam-d.artW-70&&e.x<=cam+W+d.artW+70,dead=e.hp<=0;

    im.setVisible(inView&&(!dead||e.deathTime<.8)&&e.action!=="burrow");
    if(!inView)return;
    if(!dead){sh.fillStyle(0x10090e,.31);sh.fillEllipse(e.x,e.homeY+1,d.half*1.8,10);}
    if(e.action==="burrow"&&!dead){
      fx.target(mark,e.targetX,e.homeY-2,95,22,.8);mark.lineStyle(2,0xca635c,.78);mark.strokeEllipse(e.x,e.homeY-5,78,15);return;
    }
    if(im.visible){const texture=mobKey(e.kind,enemyFrame(e,reduced));if(im.texture.key!==texture)im.setTexture(texture);
      const fade=dead?Math.max(0,1-e.deathTime/.8):1;
      im.setPosition(e.x,e.y).setDisplaySize(d.artW,d.artH).setFlipX(e.facing<0).setAlpha(fade).setTint(e.hurt>0&&!dead?0xf7d0cc:0xffffff);
    }
    if(dead)return;
    const h=A.height(e),w=A.half(e),head=e.y-h,open=A.mobOpen(e);
    if(open)root.NoxArena.openingRing(mark,e.x,head,Math.max(42,w*1.7),14);
    else fx.closed(mark,e.x,head,Math.max(37,w*1.26),20);
    if(e.echoWard)fx.echoGuard?.(mark,e.x,e.y-h*.52,w*2+15,h+11,q.time,reduced);
    if(e.shielded){fx.aura(mark,e.x,e.y-h*.52,w*2+15,h+11,q.time,reduced);}
    if(!e.miniboss){
      for(let j=0;j<e.maxHP;j++){mark.fillStyle(j<e.hp?0xe8c4cc:0x36262f,.94);mark.fillCircle(e.x+(j-(e.maxHP-1)/2)*10,head-24,3.2);}
    }
    if(e.action==="windup"){
      const pulse=reduced?.85:.72+Math.sin(q.time*13)*.16;
      if(e.kind==="cinder-spitter"||e.kind==="ash-wraith"&&e.pattern===1){const y=e.y-h*.46;fx.warn(mark,e.x,y,e.x+e.aimX*275,y+e.aimY*275,pulse*(e.kind==="cinder-spitter"&&e.pattern?.65:1));if(e.kind==="ash-wraith"||e.pattern){const a=Math.atan2(e.aimY,e.aimX);for(const off of [-.24,.24])fx.warn(mark,e.x,y,e.x+Math.cos(a+off)*220,y+Math.sin(a+off)*220,pulse*.57,false);}}
      else if(e.kind==="furnace-knight"&&e.pattern===1){
        fx.warn(mark,e.x,e.homeY-12,Math.max(e.floorMin+10,e.x-170),e.homeY-12,pulse);fx.warn(mark,e.x,e.homeY-12,Math.min(e.floorMax-10,e.x+170),e.homeY-12,pulse);
        fx.target(mark,e.x,e.homeY-5,190,25,pulse);
      }else if(e.kind==="obsidian-guard"||e.kind==="furnace-knight")fx.warn(mark,e.x,e.homeY-15,e.targetX,e.homeY-15,pulse);
      else if(e.skyRecovery){const midpoint=(e.x+e.targetX)*.5;fx.warn(mark,e.x,e.y-10,midpoint,e.homeY-12,pulse);fx.warn(mark,midpoint,e.homeY-12,e.targetX,e.homeY-197,pulse*.5,false);fx.target(mark,midpoint,e.homeY-6,w*2+24,20,pulse);}
      else{if(e.kind==="ember-hopper"||e.kind==="lava-worm"){const arc=e.kind==="lava-worm"?185:95;for(let k=0;k<10;k++){if(k%2)continue;const at=k/10,bt=(k+1)/10,x1=e.x+(e.targetX-e.x)*at,x2=e.x+(e.targetX-e.x)*bt;mark.lineStyle(2,0xf2bf8a,pulse);mark.lineBetween(x1,e.homeY-12-Math.sin(Math.PI*at)*arc,x2,e.homeY-12-Math.sin(Math.PI*bt)*arc);}}else fx.warn(mark,e.x,e.y-10,e.targetX,e.homeY-12,pulse);fx.target(mark,e.targetX,e.homeY-6,w*2+24,20,pulse);}
    }
    if(e.kind==="furnace-knight"&&e.action==="attack"&&e.age<.22&&e.pattern===1)fx.target(g,e.x,e.homeY-4,220,30,1-e.age/.22);
    if(DEBUG&&A.active(e)){mark.lineStyle(1.5,0x65e2ef,.85);mark.strokeRect(e.x-w,head,w*2,h);mark.lineStyle(2,open?0xffdf54:0xd58dff,1);mark.lineBetween(e.x-w-15,head,e.x+w+15,head);}
  });
  a.emberImages.forEach(im=>im.setVisible(false));let emberIndex=0;
  for(const shot of q.shots){if(shot.x<cam-100||shot.x>cam+W+100)continue;
    const shock=shot.kind==="shock",alpha=Math.max(.65,Math.min(1,shot.life*4));
    // The two new hazards retain the physical span of their collision shapes.
    if(shot.kind==="bone"){
      const x=shot.x,y=shot.y,h=31;
      if(!reduced){g.lineStyle(2,0xc9b7a7,.22*alpha);g.lineBetween(x,y-h-55,x,y-h-5);}
      // Broken skeletal spines: uneven joints and a splintered point, not a
      // toy-like symmetric dog bone. Match the 40 x 62 physical footprint.
      const poly=(pts,color)=>{g.fillStyle(color,alpha);g.beginPath();g.moveTo(x+pts[0][0],y+pts[0][1]);for(let j=1;j<pts.length;j++)g.lineTo(x+pts[j][0],y+pts[j][1]);g.closePath();g.fillPath();};
      poly([[-18,-22],[-12,-30],[-2,-27],[7,-31],[17,-24],[19,-15],[10,-8],[9,8],[5,24],[-1,31],[-5,20],[-11,28],[-13,9],[-11,-7],[-19,-14]],0x21191f);
      poly([[-14,-21],[-10,-26],[-2,-23],[7,-27],[14,-22],[15,-16],[7,-10],[6,6],[2,22],[-1,26],[-4,15],[-8,22],[-9,7],[-8,-8],[-15,-15]],0xc0a786);
      poly([[-11,-21],[-8,-24],[-2,-20],[6,-23],[10,-19],[4,-14],[-2,-10],[-4,6],[-6,17],[-7,3],[-5,-10],[-12,-15]],0xeadac1);
      poly([[5,-10],[10,-15],[12,-17],[7,-8],[5,9],[2,21],[-1,26],[-2,12]],0x806c65);
      continue;
    }
    if(shot.kind==="wall"){
      const F=A.FINAL,x=shot.x,top=F.wallTop,bottom=F.ground,w=F.wallHalf;
      g.fillStyle(0x802843,.27*alpha);g.fillRect(x-w,top,w*2,bottom-top);
      g.lineStyle(2,0xf1a3a5,.8*alpha);g.lineBetween(x-w,top,x-w,bottom);g.lineBetween(x+w,top,x+w,bottom);
      for(let j=0;j<8;j++){const yy=top+j*(bottom-top)/8,zig=(j%2?1:-1)*w*.68;g.lineStyle(4,0xd47b91,.8*alpha);g.lineBetween(x+zig,yy,x-zig,Math.min(bottom,yy+(bottom-top)/8));}
      g.lineStyle(1.5,0xfce5cb,.95*alpha);g.lineBetween(x,top,x,bottom);
      continue;
    }
    if(shot.echo||shot.wardShot){g.lineStyle(3,0x92edff,.9);g.strokeCircle(shot.x,shot.y,22);}
    if(!reduced){g.fillStyle(shot.kind==="cinder"?0xb764a5:0xe6985d,.24*alpha);g.fillEllipse(shot.x-shot.vx*.025,shot.y-shot.vy*.025,shock?64:34,shock?20:12);}
    if(shot.kind==="ember"){let im=a.emberImages[emberIndex++];if(!im){im=scene.add.image(0,0,a.emberTexture).setDepth(32);scene.worldLayer.add(im);a.objects.push(im);a.emberImages.push(im);scene.worldLayer.sort("depth");}im.setPosition(shot.x,shot.y).setVisible(true).setDisplaySize(44,44).setRotation(Math.atan2(shot.vy,shot.vx)).setTint(shot.reflected?0x98dfdc:shot.echo||shot.wardShot?0x96edff:0xffdcaf).setAlpha(alpha);}else fx.draw(g,shock?"wave":"spore-shot",shot.x,shot.y,shock?65:44,shock?30:44,shock?0:Math.atan2(shot.vy,shot.vx)+shot.age*.8,alpha,32,shock&&shot.vx<0,shot.reflected?0x98dfdc:shot.kind==="cinder"?0xf1c0e8:0xffab73);
  }
}

function renderFinal(scene,s,a,reduced){
  const b=s.abyss.final,im=a.finalImage,label=a.finalLabel;if(!b||!im)return;label?.setVisible(false);
  im.setVisible(b.awake&&(!b.defeated||b.deathTime<1.35));
  if(!im.visible)return;
  const F=root.NoxAbyssModel.FINAL,g=a.marks,fx=root.NoxCombatFX,head=b.y-F.height,open=root.NoxAbyssModel.finalOpen(b);
  let group=b.action==="intro"?(b.age<3.35?"idle":"phase"):b.action==="attack"&&["dive","cross","pounce","bones","wall"].includes(b.pattern)?"dive":b.action;
  if(!FINAL_SEQ[group])group="idle";
  const count=FINAL_SEQ[group],idx=b.action==="intro"?(b.age<3.35?1:3):reduced?1:Math.min(count,1+Math.floor(Math.max(0,b.age)/Math.max(.01,b.duration)*count));
  const tex=finalKey(group,idx,b.phase);if(im.texture.key!==tex&&scene.textures.exists(tex))im.setTexture(tex);
  im.setPosition(b.x,b.y).setDisplaySize(126,126).setFlipX(b.facing<0).setAlpha(b.hp>0?1:Math.max(0,1-b.deathTime/1.35)).setTint(b.hurt>0?0xffd8df:0xffffff);
  if(b.hp<=0)return;
  if(b.action==="intro"){
    const reveal=Math.min(1,Math.max(0,(b.age-.48)/1.05)),roar=Math.max(0,b.age-3.35);
    im.setTint(b.age<.55?0x211925:b.age<1.45?0x987c98:0xffffff).setAlpha(.75+.25*reveal);
    if(!reduced){
      const glow=.09*reveal;g.fillStyle(0xb44355,glow);g.fillEllipse(b.x,b.y-54,280,195);
      g.fillStyle(0x9b394e,glow);g.fillEllipse(b.x,b.y-54,150,124);
      if(b.age>=3.35&&roar<.8){const t=roar/.8;for(let i=0;i<3;i++){const v=Math.max(0,t-i*.13);g.lineStyle(2,0xc87879,.35*(1-v));g.strokeEllipse(b.x,b.y-55,98+v*370,120+v*250);}}
    }
    a.mobShadows.fillStyle(0x10090e,.5);a.mobShadows.fillEllipse(b.x,661,51,10);
    return;
  }
  g.lineStyle(2,0xbb798c,.38);g.lineBetween(F.left-31,660,F.left-31,410);g.lineBetween(F.right+29,660,F.right+29,410);
  a.mobShadows.fillStyle(0x10090e,.35);a.mobShadows.fillEllipse(b.x,661,51,10);
  // Same visual grammar as all other creatures: gold opening, closed
  // marker, and a proper blood-breakable shield. No weapon instructions.
  if(open)root.NoxArena.openingRing(g,b.x,head,52,14);
  else if(b.action!=="intro"&&b.action!=="phase")fx.closed(g,b.x,head,39,20);
  if(b.shielded)fx.aura(g,b.x,b.y-F.height*.52,F.half*2+17,F.height+11,s.abyss.time,reduced);
  if(b.action==="windup"){
    const pulse=reduced?.85:.7+Math.sin(b.age*22)*.18,y=b.pattern==="dive"||b.pattern==="pounce"&&b.combo===0?F.ground-228:F.ground-48;
    if(b.pattern==="bones"){
      for(const x of b.boneXs||[]){const w=F.boneHalf;g.fillStyle(0xe6c49f,.09+.07*pulse);g.fillRect(x-w,25,2*w,F.ground-25);g.lineStyle(1.5,0xe6c49f,.62*pulse);g.lineBetween(x-w,25,x-w,F.ground);g.lineBetween(x+w,25,x+w,F.ground);fx.target(g,x,F.ground-3,2*w+10,16,pulse);}

    }
    else if(b.pattern==="wall"){
      const x=b.wallX??b.x,w=F.wallHalf,top=F.wallTop;g.fillStyle(0xcc576e,.14*pulse);g.fillRect(x-w,top,2*w,F.ground-top);g.lineStyle(2,0xf2a7ae,pulse);g.strokeRect(x-w,top,2*w,F.ground-top);
      fx.warn(g,x,F.ground-104,(b.wallDir??1)>0?F.right:F.left,F.ground-104,pulse);

    }
    else if(b.pattern==="cross"){const ty=(b.targetY??F.ground)-48;fx.warn(g,b.x,b.y-48,b.targetX,ty,pulse);fx.target(g,b.targetX,ty,85,20,pulse);}
    else if(b.pattern==="fan"||b.pattern==="barrage"){for(const off of b.pattern==="barrage"?[-.56,-.28,0,.28,.56]:[-.26,0,.26]){const ang=b.aim+off,len=560;fx.warn(g,b.x,b.y-50,b.x+Math.cos(ang)*len,b.y-50+Math.sin(ang)*len,pulse*(off===0?1:.8));}}
    else if(b.pattern==="wave"){for(const end of [F.left,F.right])fx.warn(g,b.x,F.ground-12,end,F.ground-12,pulse);fx.target(g,b.x,F.ground-5,120,22,pulse);}
    else{fx.warn(g,b.x,y,b.targetX,F.ground-48,pulse);fx.target(g,b.targetX,F.ground-5,85,20,pulse);if(b.pattern==="feint")fx.target(g,b.x,F.ground-5,74,16,pulse*.45);}
  }
  if(b.action==="attack"&&!reduced&&!["fan","barrage","wave","wall","bones"].includes(b.pattern)){const y=b.y-46,dir=b.facing;for(let i=1;i<=3;i++){g.lineStyle(5-i,b.phase===3?0xe1c7a5:b.phase===2?0xdd557a:0xa28bb8,.32/i);g.lineBetween(b.x-dir*(32+i*13),y+i*5,b.x-dir*(120+i*19),y+i*5);}}
  if(b.action==="phase"){
    const t=Math.min(1,b.age/b.duration),color=b.phase===3?0xe2d0ad:0xdd557a;
    if(!reduced){g.lineStyle(3,color,Math.sin(Math.PI*t)*.75);g.strokeEllipse(b.x,b.y-46,110+b.age*80,124+b.age*80);if(b.phase===3){for(let j=0;j<9;j++){const ang=j*Math.PI*2/9+t*.6;const radius=38+95*t;g.lineStyle(3,color,.55*(1-t));g.lineBetween(b.x+Math.cos(ang)*radius,b.y-52+Math.sin(ang)*radius*.7,b.x+Math.cos(ang)*(radius+16),b.y-52+Math.sin(ang)*(radius+16)*.7);}}}
    label?.setText(b.phase===3?"A CARNE CEDE":"FÚRIA CARMESIM").setColor(b.phase===3?"#e3cfb1":"#e5acb4").setPosition(b.x,head-31).setVisible(true);
  }
  if(DEBUG){g.lineStyle(1.5,0x65e2ef,.85);g.strokeRect(b.x-F.half,head,F.half*2,F.height);if(b.action==="attack"&&!["fan","barrage","wave","wall","bones"].includes(b.pattern)){g.lineStyle(2,0xff7474,.9);g.strokeRect(b.x-27,b.y-77,54,58);}}
}

function renderEnding(scene,s,a,cam,reduced){
  const e=s.abyss.ending,im=a.endingCompanion;if(!e||!im)return;
  const p=s.player,light=a.endingLight,fade=a.endingFade;
  light.clear();fade.clear();
  // Warm the light in the familiar cathedral instead of changing the entire art style.
  const warmth=e.doorOpen?Math.min(.5,.22+Math.max(0,e.total-2)*.025):0;
  if(warmth>0){
    light.fillStyle(0xe8b98b,warmth*.24);
    light.fillEllipse(2280,550,184,250);
    light.fillStyle(0xf7cc9c,warmth*.12);light.fillEllipse(2168,626,350,63);
  }
  const hasHug=scene.textures.exists("ending-hug");
  im.setVisible(e.companionVisible&&(!e.hug||!hasHug));
  if(im.visible){
    const walk=e.stage==="meet",reach=e.stage==="reach"||e.hug,group=reach?"reach":walk?"walk":"idle",n=walk?4:2,frame=reduced?1:1+Math.floor(e.time*(walk?8:2.8))%n;
    const tex="companion."+group+"."+String(frame).padStart(2,"0");
    if(scene.textures.exists(tex)&&im.texture.key!==tex)im.setTexture(tex);
    im.setPosition(e.hug&&!hasHug?e.companionX-7:e.companionX,660).setDisplaySize(138,138).setFlipX(true).setAlpha(1);
  }
  if(e.hug&&hasHug){
    if(!a.endingHug){a.endingHug=scene.add.image(0,0,"ending-hug").setDepth(26);scene.worldLayer.add(a.endingHug);a.objects.push(a.endingHug);scene.worldLayer.sort("depth");}
    if(!a.endingHugBlend){a.endingHugBlend=scene.add.image(0,0,"ending-hug").setDepth(26.1);scene.worldLayer.add(a.endingHugBlend);a.objects.push(a.endingHugBlend);scene.worldLayer.sort("depth");}
    const frameKeys=["ending-hug-stage3","ending-hug","ending-hug-stage2","ending-hug-restored"];
    const age=e.stage==="fade"?6:e.time;
    const transitions=[.85,2.15,3.55];let index=0,next=0,alpha=0;
    for(let i=0;i<transitions.length;i++){const t=transitions[i];if(age>=t+.80||reduced&&age>=t+.40){index=i+1;next=index;alpha=0;}else if(age>=t&&!reduced){index=i;next=i+1;const u=(age-t)/.80;alpha=u*u*(3-2*u);break;}else break;}
    const put=(im,k,opacity)=>im.setTexture(k).setPosition((p.x+e.companionX)/2,660).setOrigin(.5,610/640).setDisplaySize(768*.19,640*.19).setAlpha(opacity).setVisible(opacity>0);
    put(a.endingHug,frameKeys[index],1);put(a.endingHugBlend,frameKeys[next],alpha);
    scene.nox.setVisible(false);
  }else{a.endingHug?.setVisible(false);a.endingHugBlend?.setVisible(false);scene.nox.setVisible(true);}
  if(e.fade>0){fade.fillStyle(0x0c1014,e.fade);fade.fillRect(cam,0,W,H);}
}
function render(scene,s,dt,reduced){
  const a=scene.abyssArt,q=s.abyss,r=root.NoxAbyssModel.ROOMS[q.room];if(a.key!==q.room)build(scene,s);
  const target=q.final?.awake?r.width-W:Math.max(0,Math.min(r.width-W,s.player.x-550));
  if(q.final?.awake||a.serial!==q.serial||Math.abs(target-a.cam)>W*.7){a.cam=target;a.serial=q.serial;for(const f of a.platforms){f.broken=false;f.brokeAt=-99;}}
  else a.cam+=(target-a.cam)*Math.min(1,dt*8);
  // Slow, restrained push-in for the encounter, then return to full arena
  // framing before the first strike. Reunion framing remains unchanged.
  const ending=q.ending,close=ending&&["door","meet","reach","hug","fade"].includes(ending.stage);
  const intro=q.final?.awake&&q.final.action==="intro",introAge=intro?q.final.age:0;
  const progress=close?(reduced||ending.stage!=="door"?1:Math.min(1,ending.time/1.12)):0;
  const smooth=progress*progress*(3-2*progress),introZoom=intro&&!reduced?.22*Math.sin(Math.PI*Math.max(0,Math.min(1,introAge/q.final.duration))):0,zoom=1+.76*smooth+introZoom;
  const midpoint=close?(s.player.x+ending.companionX)/2:intro?(s.player.x+q.final.x)/2:0;
  const focused=Math.min(r.width-W/zoom,Math.max(0,Math.round(midpoint-W/(2*zoom))));
  const cam=close?focused:intro?Math.round(a.cam+(focused-a.cam)*Math.min(1,introZoom*6)):Math.round(a.cam);
  const top=(close||intro)?Math.max(0,Math.min(H-H/zoom,660-H*.72/zoom)):0;
  // Clamp the visible world to the room boundaries, including the vertical crop.
  scene.worldLayer.setScale(zoom).setPosition(cam?-cam*zoom:0,top?-top*zoom:0);a.sky.setX(cam);if(a.illustratedSky)a.sky.setPosition(cam-Math.min(W*.25,reduced?W*.125:cam*.13+W*.025),-H*.125);
  for(const layer of a.layers){const off=((cam*layer.factor)%W+W)%W;layer.images.forEach((im,i)=>im.setX(cam-off+i*W));}
  q.floors.forEach((f,i)=>{
    const p=a.platforms[i],im=p.im,inView=f.x+f.width>cam-100&&f.x<cam+W+100,broken=f.broken>0;
    if(broken&&!p.broken)p.brokeAt=q.time;p.broken=broken;
    const elapsed=q.time-p.brokeAt,crumbling=broken&&elapsed<.32;

    im.setVisible(inView&&(!broken||crumbling));
    if(f.kind==="fragile"){
      const name=crumbling?"fragile-crumble":f.load>.17?"fragile-cracked":"fragile-intact";
      const art=fragileTexture(scene,f,name);if(im.texture.key!==art)im.setTexture(art).setDisplaySize(f.width,76);
      im.setPosition(f.x+(f.load>0&&!reduced?Math.sin(q.time*45)*f.load*2:0),f.y-1+(crumbling?elapsed*65:0)).setAlpha(crumbling?1-elapsed/.32:1);
    }else im.setPosition(f.x,f.y-1);
  });
  const g=a.fx,l=a.lava,t=q.time;g.clear();l.clear();a.dust.setVisible(!reduced);
  // Keep the visible shore on the physical lava line; only the molten surface moves.
  l.fillStyle(0x48212a,.15);l.fillRect(cam,L-12,W,12);
  l.fillStyle(0x833629);l.fillRect(cam,L+6,W,H-L);
  const off=(cam+(reduced?0:t*15))%512;
  for(let i=0;i<a.surface.length;i++){const im=a.surface[i],k=a.surfaceFrames[reduced?0:Math.floor(t*1.5)%3];if(im.texture.key!==k)im.setTexture(k).setDisplaySize(512,H-L+5);im.setPosition(cam-off+i*512,L-2+(reduced?0:Math.sin(t*1.6)*.75));}
  const cell=Math.floor(cam/205);
  for(let i=0;i<a.bubbles.length;i++){
    const b=a.bubbles[i],n=cell+i,phase=(t*.7+n*.618)%4,x=n*205+55+Math.sin(n*31.7)*36;
    const idx=phase<.24?1:phase<.55?2:phase<.77?3:4,fade=Math.min(1,phase*9,Math.max(0,(1.02-phase)*6));
    b.setVisible(!reduced&&phase<1.02).setPosition(x,L+3).setTexture(a.bubbleFrames[idx-1]).setDisplaySize(44+Math.min(phase,.55)*10,44+Math.min(phase,.55)*10).setAlpha(fade*.75);
  }
  const hazards=a.jetEffects;hazards.clear();
  q.jets.forEach((j,i)=>{
    const phase=(q.time+j.phase)%j.period,visible=j.x>=cam-160&&j.x<=cam+W+160,p=a.jets[i];
    p.setVisible(false);if(!visible)return;
    if(j.state==="warning"){
      const charge=Math.max(0,Math.min(1,(phase-j.warningAt)/(j.activeAt-j.warningAt)));
      lavaPressure(hazards,j.x,L,j.w,charge,t,reduced);
    }else if(j.state==="active"||(j.state==="idle"&&phase>=j.endAt&&phase-j.endAt<.25)){
      const active=j.state==="active",tail=active?1:Math.max(0,1-(phase-j.endAt)/.25);
      const h=active?j.height:(L-j.top)*tail*tail;
      if(h>1){
        const alpha=active?1:tail*.78,max=L-j.top,span=j.w*(1.88+.4*Math.min(1,h/max));
        p.setVisible(true).setTexture(a.jetFrames[reduced?0:Math.floor(t*6+i)%4]).setPosition(j.x,L+10).setDisplaySize(span,h+10).setAlpha(alpha);
        lavaRoot(hazards,j.x,L,j.w,h,t+i*.4,alpha,reduced);
      }
    }else if(j.state==="disabled"){
      g.fillStyle(0xb75d91,.7);g.fillEllipse(j.x,L-2,52,8);
    }
  });
  q.rocks.forEach((z,i)=>{
    const {body}=a.rocks[i],visible=z.x>=cam-90&&z.x<=cam+W+90,fall=visible&&z.state==="fall",phase=(t+z.phase)%z.period;
    body.setVisible(fall&&z.y<L+40).setPosition(z.x,z.y).setRotation(reduced?0:(phase-z.fallAt)*2.8+i*.77);
    if(visible&&z.state==="warning"){
      const charge=Math.max(0,Math.min(1,(phase-z.warningAt)/(z.fallAt-z.warningAt)));
      meteorSignal(hazards,z,q,charge,t,reduced);
    }
    if(fall&&z.y<L+40)meteorWake(hazards,z,t,reduced);
    if(visible&&phase>=z.endAt-.08&&phase<z.endAt+.22)meteorBurst(hazards,z.x,L,z.r,phase-z.endAt+.08,reduced);
  });
  root.NoxProps.echo(g,q.echo);
  if(q.seal){
    const z=q.seal,recharging=s.player.blood<26&&s.player.grounded&&Math.abs(s.player.y-z.refillY)<1&&Math.abs(s.player.x-z.refillX)<60;
    a.seal.setTexture("prop-receiver").setOrigin(.5,.5).setPosition(z.x,z.y).setDisplaySize(68,68).setTint(z.complete||z.timer>0?0xbce8b9:0xffffff);
    a.reservoir.setVisible(!z.complete).setTexture("prop-reservoir").setOrigin(.5,1).setPosition(z.refillX,z.refillY).setDisplaySize(76,78).setTint(recharging?0xffc5df:0xffffff);
    if(z.timer>0&&!z.complete){g.fillStyle(0x8ac9a7);g.fillRect(z.x-30,z.y-27,60*z.timer/z.duration,4);}
  }
  if(q.seal)for(const hint of a.hints)hint.setVisible(!q.seal.complete);
  if(q.plate){const z=q.plate;root.NoxProps.draw(g,"plate",z.x,z.y-4,81,15,{depth:12,tint:z.complete||z.timer>0?0xa3d4b3:0xffffff});if(z.timer>0&&!z.complete){g.fillStyle(0x8ac9a7);g.fillRect(z.x-36,z.y-22,72*z.timer/z.duration,4);}if(a.plateHint)a.plateHint.setText(z.complete?"PISO LIBERADO":z.timer>0?"ATRAVESSE":"PISO DE PRESSÃO");}
  for(const z of r.refills||[])root.NoxProps.reservoir(g,z.x,z.y,s.player.blood<(z.cap??26)&&s.player.grounded&&Math.abs(s.player.x-z.x)<58&&Math.abs(s.player.y-z.y)<1);
  if(r.bonfire)root.NoxProps.checkpoint(g,r.bonfire.x,r.bonfire.y,reduced);
  renderEnemies(scene,s,a,cam,reduced);
  renderFinal(scene,s,a,reduced);
  if(q.ending)renderEnding(scene,s,a,cam,reduced);else{a.endingCompanion?.setVisible(false);a.endingHug?.setVisible(false);a.endingHugBlend?.setVisible(false);a.endingLight?.clear();a.endingFade?.clear();}
  if(!reduced)for(let i=0;i<34;i++){const x=cam+((i*239+t*13)%W),y=(i*97-t*22)%H;a.dust.list[i].setPosition(x,(y+H)%H);}
  a.gate.setTexture(key(root.NoxAbyssModel.exitOpen(s)||q.ending?.doorOpen?"door-open":"door-closed")).setDisplaySize(r.threshold?215:145,r.threshold?290:218);
  const living=q.mobs.filter(e=>e.hp>0).length;
  const objective=q.echo&&!q.echo.complete?"CONTRA-MARÉ · REBATA O DISPARO NA ENTRADA":r.checkpoint?"REFÚGIO • ESCUDOS E SANGUE RESTAURADOS":r.threshold?(q.final?.defeated?"O DUELO TERMINOU":q.final?.awake?(q.final.phase===3?"TERCEIRA FASE":q.final.phase===2?"SEGUNDA FASE":"VESPER"):"A CATEDRAL AGUARDA"):q.seal&&!q.seal.complete?(q.seal.timer>0?"SELO ATIVO • ATRAVESSE":"SELO DE SANGUE"):q.plate&&!q.plate.complete?(q.plate.timer>0?"PISO ATIVO • ATRAVESSE":"PISO DE PRESSÃO"):living?"INIMIGOS "+(q.mobs.length-living)+" / "+q.mobs.length:q.seal?"SELO SUPERADO":"";
  const cinematic=!!(q.ending||q.final?.awake&&q.final.action==="intro");a.label.setVisible(!cinematic);const title=r.name;if(a.label.text!==title)a.label.setText(title);
  a.objective.setVisible(!cinematic&&!!objective);if(a.objective.text!==objective)a.objective.setText(objective);
  const chapter=document.getElementById("chapter-label");
  if(chapter.textContent!==a.caption)chapter.textContent=a.caption;
  const caption=document.getElementById("reward-caption");
  if(!caption.hidden)caption.hidden=true;
}
root.NoxAbyss={preload,create,render,hide};
})(globalThis);
