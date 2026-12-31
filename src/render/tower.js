(function(root){
  'use strict';
  const W=1440,H=810,TAU=Math.PI*2;
  const ASSET_ROOT='assets/cenarios/campanario-dos-ecos/';
  const ASSETS={
    edge:'plataformas/stone-edge.png',middle1:'plataformas/stone-middle-01.png',middle2:'plataformas/stone-middle-02.png',
    pendulumSmall:'plataformas/pendulum-small.png',pendulumLarge:'plataformas/pendulum-large.png',piston:'plataformas/piston-platform.png',
    link:'mecanismos/chain-link.png',anchor:'mecanismos/pendulum-anchor.png',mount:'mecanismos/piston-wall-mount.png',rod:'mecanismos/piston-rod.png',
    gear:'mecanismos/bronze-gear.png',rail:'mecanismos/elevator-rail.png',receiver:'mecanismos/blood-receiver-base.png',core:'mecanismos/blood-receiver-core.png',seal:'mecanismos/blood-refill-seal.png',
    bellSmall:'decoracao/bell-small.png',bellLarge:'decoracao/bell-large.png',lantern:'decoracao/rest-lantern.png',
    doorOpen:'decoracao/door-open.png',doorClosed:'decoracao/door-closed.png'
  };
  const key=name=>'tower-v1-'+name;
  const GUARDIAN={idle:[3,4],walk:[4,7],'charge-windup':[3,8],charge:[3,12],recover:[3,5],dismantle:[4,9],down:[1,1],reassemble:[4,7],death:[4,8]};
  const guardianKey=(name,i)=>`tower-guardian-${name}-${i}`;
  const NEW_MOBS={"bell-bat":{"hang":["hang-01","hang-02"],"takeoff":["takeoff-01"],"fly":["fly-01","fly-02"],"windup":["windup-01"],"dive":["dive-01"],"recovery":["recovery-01","recovery-02"]},"glass-watcher":{"idle":["idle-01","idle-02"],"track":["track-01"],"windup":["windup-01","charge-01"],"fire":["fire-01"],"exposed":["exposed-01","recovery-01"],"close":["close-01"]},"walking-bell":{"idle":["idle-01","idle-02"],"walk":["walk-01","walk-02"],"windup":["windup-01"],"ring":["ring-01"],"stunned":["stunned-01","recovery-01"],"return":["return-01"]},"chain-weaver":{"idle":["idle-01","idle-02"],"move":["move-01"],"windup":["windup-01"],"descend":["descend-01","lunge-01"],"recovery":["recovery-01","recovery-02"],"ascend":["ascend-01"]}};
  const mobKey=(kind,frame)=>'tower-mob-'+kind+'-'+frame;
  const v2Key=f=>'tower-mob-v2-'+f.path.split('/').slice(-3).join('-').replace('.png','');
  const effectKey=n=>'tower-effect-v2-'+n;
  function preload(scene){
    root.NoxCrabArt.preload(scene);
    scene.load.json('tower-v2-manifest','assets/mobs/fase-3/manifest-v2.json');
    scene.load.once('filecomplete-json-tower-v2-manifest',(_key,_type,m)=>{
      for(const sequences of Object.values(m.characters))for(const frames of Object.values(sequences))for(const f of frames)scene.load.image(v2Key(f),f.path);
      for(const [n,path] of Object.entries(m.effects))scene.load.image(effectKey(n),path);
    });
for(const [name,file] of Object.entries(ASSETS))scene.load.image(key(name),ASSET_ROOT+file);for(const [name,[count]] of Object.entries(GUARDIAN))for(let i=1;i<=count;i++)scene.load.image(guardianKey(name,i),`assets/mobs/fase-3/guardiao-desmontado/${name}/${name}-${String(i).padStart(2,'0')}.png`);for(const [kind,sequences] of Object.entries(NEW_MOBS))for(const frame of new Set(Object.values(sequences).flat()))scene.load.image(mobKey(kind,frame),`assets/mobs/fase-3/${kind}/${frame}.png`);
    for(const n of ['glass-shard','glass-shard-roll-02','glass-shard-roll-03','glass-shard-impact','sound-wave','chain-link'])scene.load.image('tower-effect-'+n,'assets/mobs/fase-3/efeitos-campanario/'+n+'.png');}
  function source(scene,name){return scene.textures.get(key(name)).getSourceImage();}

  const rand=(seed)=>{let x=seed|0;return()=>{x=(Math.imul(x,1664525)+1013904223)|0;return(x>>>0)/4294967296;};};
  function poly(c,pts,fill,stroke,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
  function line(c,pts,stroke,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  function arch(c,x,y,w,h){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.36);c.bezierCurveTo(x,y+h*.17,x+w*.30,y+h*.045,x+w/2,y);c.bezierCurveTo(x+w*.70,y+h*.045,x+w,y+h*.17,x+w,y+h*.36);c.lineTo(x+w,y+h);c.closePath();}
  function gradient(c,x,y,w,h,stops){const g=c.createLinearGradient(x,y,x+w,y+h);stops.forEach(([a,b])=>g.addColorStop(a,b));return g;}
  function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#130e2100');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  function masonry(c,x,y,w,h,seed,dark=false){
    const rng=rand(seed);let yy=y;
    for(let row=0;yy<y+h;row++){const rh=34+rng()*28;let xx=x-65+(row%2)*40;
      while(xx<x+w){const bw=64+rng()*86;const n=Math.floor(rng()*15)+(dark?20:36),a=2+rng()*5;
        const points=[[xx+3,yy+2],[xx+bw-a,yy+1],[xx+bw-2,yy+rh*.55],[xx+bw-6,yy+rh-3],[xx+7,yy+rh-2],[xx+1,yy+rh*.65]];
        const g=gradient(c,xx,yy,8,rh,[[0,`rgb(${n+12},${n+6},${n+19})`],[.13,`rgb(${n+4},${n},${n+10})`],[1,`rgb(${n-8},${n-10},${n-1})`]]);
        poly(c,points,g,dark?'#16141e':'#211c2b',1.8);
        line(c,[[xx+5,yy+4],[xx+bw*.48,yy+3],[xx+bw-a-3,yy+5]],dark?'#393141':'#625363',.7);
        for(let k=0;k<3;k++){let sx=xx+8+rng()*(bw-20),sy=yy+9+rng()*(rh-17);line(c,[[sx,sy],[sx+6+rng()*12,sy-1]],dark?'#292432':'#504452',.6);}
        if(rng()<.18){let sx=xx+bw*.6;line(c,[[sx,yy+2],[sx-7,yy+rh*.31],[sx+3,yy+rh*.67],[sx-11,yy+rh-2]],'#211c29',1.4);}
        xx+=bw;
      } yy+=rh;
    }
  }
  function recess(c,x,y,w,h,seed,shadow=false){
    arch(c,x-22,y-25,w+44,h+25);c.fillStyle=shadow?'#211c2b':'#211b2c';c.fill();c.strokeStyle=shadow?'#292333':'#3c3344';c.lineWidth=16;c.stroke();
    arch(c,x-10,y-10,w+20,h+10);c.strokeStyle=shadow?'#302838':'#5d4e60';c.lineWidth=4;c.stroke();
    arch(c,x,y,w,h);c.fillStyle=gradient(c,x,y,w,h,[[0,'#100e19'],[.5,'#221b2e'],[1,'#171421']]);c.fill();c.strokeStyle='#1a1622';c.lineWidth=5;c.stroke();
    const rng=rand(seed);for(let side of [0,1])for(let yy=y+h*.37;yy<y+h;yy+=34+rng()*13){const xx=side?x+w+7:x-7;line(c,[[xx-12,yy],[xx+12,yy-2]],shadow?'#25202e':'#302839',2);}
    for(let k=1;k<8;k++){const a=k/8;for(let side of [-1,1]){const xx=x+w/2+side*w*.5*a,yy=y+h*.36*Math.pow(a,1.7);line(c,[[xx,yy-9],[xx+side*11,yy-24]],shadow?'#211d2a':'#302839',2);}}
  }
  function glass(c,x,y,w,h,seed,richer=false){
    const rng=rand(seed+71),colors=['#755573','#735170','#9b744b','#5d4b76','#a58a65','#59445e','#b28b63','#4b445d'];
    recess(c,x,y,w,h,seed);
    c.save();arch(c,x+5,y+9,w-10,h-12);c.clip();
    c.fillStyle=gradient(c,x,y,w,h,[[0,'#39283e'],[.4,'#92705e'],[.7,'#4c3b5d'],[1,'#272335']]);c.fillRect(x,y,w,h);
    const cols=richer?5:4,rows=richer?10:7,cw=w/cols,ch=h/rows;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=x+i*cw,b=y+j*ch,m=a+cw*(.35+rng()*.3),n=b+ch*(.36+rng()*.27);const color=colors[Math.floor(rng()*colors.length)],color2=colors[Math.floor(rng()*colors.length)];
      poly(c,[[a,b],[a+cw,b],[m,n],[a,b+ch]],color,'#302635',2.4);poly(c,[[a+cw,b],[a+cw,b+ch],[a,b+ch],[m,n]],color2,'#302635',2.4);
      if(rng()<.5)line(c,[[a+5,b+6],[m-2,n-3]],'#c4a38a45',1);
    }
    for(let i=1;i<cols;i++){const xx=x+i*cw;c.strokeStyle='#292332';c.lineWidth=5;c.beginPath();c.moveTo(xx,y+h);c.lineTo(xx,y+h*.27);c.quadraticCurveTo(xx,y+h*.14,x+w/2,y+5);c.stroke();}
    line(c,[[x,y+h*.52],[x+w,y+h*.52]],'#2c2535',5);line(c,[[x,y+h*.79],[x+w,y+h*.79]],'#2c2535',4);
    // Missing shards vary with the seed and reveal unlit void behind the glass.
    let side=seed%2?1:-1,xx=side>0?x+w:x,yy=y+h*(.39+rng()*.22);
    poly(c,[[xx,yy-24],[xx-side*w*.28,yy],[xx-side*w*.17,yy+ch*.3],[xx-side*w*.43,yy+ch*.85],[xx-side*w*.22,yy+ch*1.35],[xx,yy+ch*1.7]],'#191624','#393044',2);
    line(c,[[xx-side*w*.28,yy],[xx-side*w*.55,yy-ch*.45],[xx-side*w*.62,yy-ch*.32]],'#392e3e',1.5);
    c.restore();line(c,[[x-8,y+h],[x+w+8,y+h]],'#61515e',4);line(c,[[x-15,y+h+8],[x+w+15,y+h+8]],'#252030',6);
  }
  function rose(c,x,y,r,seed){
    c.fillStyle='#181421';c.beginPath();c.arc(x,y,r+18,0,TAU);c.fill();c.strokeStyle='#544657';c.lineWidth=8;c.stroke();
    const rng=rand(seed);for(let i=0;i<16;i++){let a=i*TAU/16,b=a+TAU/16,m=(a+b)/2;const pt=(t,rr)=>[x+Math.cos(t)*rr,y+Math.sin(t)*rr];poly(c,[pt(a,r*.35),pt(a,r-5),pt(m,r),pt(b,r-5),pt(b,r*.35),pt(m,r*.22)],['#7f5a6d','#aa8055','#66517a','#a38a70'][i%4],'#2c2534',3);if(rng()<.19)poly(c,[pt(a,r*.65),pt(a,r-5),pt(m,r),pt(b,r-5),pt(m,r*.53)],'#1a1623','#332b3a',2);}
    c.fillStyle='#91715c';c.beginPath();c.arc(x,y,r*.22,0,TAU);c.fill();c.lineWidth=5;c.strokeStyle='#3a2e40';c.stroke();
  }
  // Bells remain in the cached parallax artwork. Only the supplied bell and chain
  // are composited; the architecture, glass, light and shadows remain procedural.
  function bell(c,x,y,scale,distant=false,art){
    c.save();c.translate(x,y);
    const large=!distant&&scale>=1.15,w=large?220*scale/1.35:164*scale,h=large?160*scale/1.35:118*scale;
    const link=art.link;const chainLength=160*scale;
    for(let yy=-chainLength+8;yy<4;yy+=11*scale)c.drawImage(link,-5*scale,yy-8*scale,10*scale,16*scale);
    c.drawImage(large?art.bellLarge:art.bellSmall,-w/2,0,w,h);
    c.restore();
  }
  function pillar(c,x,y,w,h,seed){
    c.fillStyle=gradient(c,x,y,w,0,[[0,'#191722'],[.15,'#302a3a'],[.45,'#4a3d4e'],[.62,'#38303f'],[1,'#211d2b']]);c.fillRect(x,y,w,h);
    const rng=rand(seed);for(let yy=y+44;yy<y+h;yy+=52+rng()*34){line(c,[[x+3,yy],[x+w-3,yy+2]],'#251f2e',2);line(c,[[x+w*.18,yy+4],[x+w*.43,yy+5]],'#69576b55',1);}
    line(c,[[x+w*.18,y],[x+w*.18,y+h]],'#5d5061',2);line(c,[[x+w*.77,y],[x+w*.77,y+h]],'#251e2d',3);
    for(const yy of [y,y+h-15]){poly(c,[[x-9,yy],[x+w+9,yy],[x+w+5,yy+15],[x-5,yy+15]],'#423645','#241e2b',2);line(c,[[x-6,yy+3],[x+w+6,yy+3]],'#635260',1);}
  }
  // Static artwork in three independently scrolling, cached texture layers.
  function paintFar(c,room,offset,art){
    c.save();c.translate(0,-offset);const start=-1800,end=1300;
    c.fillStyle=gradient(c,0,start,W,end-start,[[0,'#15131e'],[.48,'#292239'],[1,'#171623']]);c.fillRect(0,start,W,end-start);
    c.globalAlpha=.56;masonry(c,0,start,W,end-start,717,true);c.globalAlpha=1;
    const rng=rand(room.minY<0?17:61);
    for(let yy=start;yy<end;yy+=510){for(let i=0;i<3;i++){let x=85+i*480+(rng()-.5)*80;recess(c,x,yy,330,455,yy+i,true);c.globalAlpha=.63;bell(c,x+165,yy+145,.94,true,art);c.globalAlpha=1;}}
    for(let x of [170,540,920,1280]){c.globalAlpha=.48;pillar(c,x,start,45,end-start,x);c.globalAlpha=1;}
    c.restore();
  }
  function paintMiddle(c,room,offset,art){
    c.save();c.translate(0,-offset);const start=-1750,end=1250;
    if(room.minY<0){
      const rng=rand(338);for(let yy=-1700,row=0;yy<end;yy+=440,row++){
        const widths=[250+50*rng(),300+50*rng(),235+55*rng()];const xs=[145,555+(rng()-.5)*90,1010+(rng()-.5)*75];
        for(let i=0;i<3;i++){const x=xs[i],w=widths[i],h=375+rng()*40;if((row+i)%4===1){recess(c,x,yy,w,h,row*9+i);bell(c,x+w/2,yy+90,1.15,false,art);}else{recess(c,x,yy,w,h,row*9+i);const ww=w*.53,xx=x+(w-ww)/2;glass(c,xx,yy+42,ww,h-74,row*13+i);glow(c,xx+ww*.6,yy+h*.57,155,(row+i)%2?'#936db51c':'#bf925d22');if((row+i)%3===0){const bx=xx+ww*.35,by=yy+120,dir=i%2?-1:1;poly(c,[[bx,by],[bx+ww*.4,by+26],[bx+dir*240,by+350],[bx+dir*140,by+350]],gradient(c,bx,by,dir*170,350,[[0,'#bd966222'],[1,'#ac806400']]));}}}
        // Recessed spandrels, segmented ribs and ledges stay in the architectural layer.
        for(let i=0;i<4;i++){let x=102+i*420+(row%2)*13;pillar(c,x,yy+4,38,432,row*11+i);}
        line(c,[[105,yy+424],[1337,yy+424]],'#332a3b',10);line(c,[[105,yy+418],[1337,yy+418]],'#574557',2);
      }
    }else{
      for(let x of [125,505,955])recess(c,x,20,x===505?420:340,710,x);
      glass(c,191,116,205,490,19,true);glass(c,1050,101,210,505,32,true);
      rose(c,715,226,128,23);glass(c,625,390,180,235,18,true);
      for(let x of [122,476,936,1325])pillar(c,x,10,47,719,x);
      bell(c,320,35,1.35,false,art);bell(c,1140,35,1.25,false,art);
      glow(c,288,390,270,'#b18a5427');glow(c,1145,377,240,'#8b62b52a');glow(c,715,280,270,'#a07d8525');
      // Long shafts of stained light, blended into the far architecture.
      poly(c,[[280,210],[355,258],[635,730],[511,730]],gradient(c,280,210,180,520,[[0,'#c99c6620'],[1,'#bc905100']]));
      poly(c,[[1090,195],[1180,235],[941,740],[825,740]],gradient(c,1090,195,-150,535,[[0,'#9d7ab525'],[1,'#9670b600']]));
      line(c,[[115,723],[1325,723]],'#342a3b',12);line(c,[[115,718],[1325,718]],'#534657',3);
    }
    c.restore();
  }
  function paintNear(c,room,offset,illustrated=false){
    // The painted hall already has its own masonry and roots. Do not layer
    // procedural hard-edged foliage on top of the finished illustration.
    if(illustrated){const v=gradient(c,0,0,W,0,[[0,'#0c0a1488'],[.13,'#120e1c10'],[.30,'#120e1c00'],[.70,'#120e1c00'],[.87,'#120e1c10'],[1,'#0c0a1488']]);c.fillStyle=v;c.fillRect(0,0,W,H);return;}
    c.save();c.translate(0,-offset);const start=-1760,end=1180;
    c.save();c.beginPath();c.rect(0,start,105,end-start);c.rect(1335,start,105,end-start);c.clip();masonry(c,0,start,W,end-start,1057);c.restore();
    pillar(c,74,start,33,end-start,222);pillar(c,1333,start,33,end-start,333);
    const rng=rand(451);for(let i=0;i<41;i++){let side=i%2?1:-1,x=side>0?1345:95,y=start+rng()*(end-start);c.strokeStyle='#15131f';c.lineWidth=2+rng()*4;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-side*(15+rng()*29),y+20,x-side*12,y+70,x-side*(20+rng()*40),y+85);c.stroke();if(i%4===0)line(c,[[x,y+10],[x-side*17,y+39],[x-side*5,y+60]],'#302634',1.3);}
    c.restore();const v=gradient(c,0,0,W,0,[[0,'#0c0a14d0'],[.10,'#120e1c19'],[.28,'#120e1c00'],[.75,'#120e1c00'],[.91,'#120e1c22'],[1,'#0c0a14d0']]);c.fillStyle=v;c.fillRect(0,0,W,H);
  }
  // A fixed platform is composed at 2x resolution. The slanted cap extends
  // beneath/outside the collision, but its top starts exactly at the contact x.
  // The tops of all three pieces are on source row 0 per the V2 manifest.
  function stoneTexture(scene,f,room){
    const name=`tower-v1-stone-${f.width}-${(f.id.charCodeAt(0)+room)%3}`,pad=22,cap=64,W2=f.width*2+pad*2,H2=96;
    root.NoxBackdrop.bake(scene,name,W2,H2,c=>{
      const remaining=W2-cap*2,n=Math.max(1,Math.round(remaining/128));
      c.drawImage(source(scene,'edge'),0,0);
      // Alternate ornamental and plain masonry in whole modules, never clip a seam.
      for(let i=0;i<n;i++){const from=cap+Math.round(i*remaining/n),to=cap+Math.round((i+1)*remaining/n);
        const ornate=(i+f.id.charCodeAt(0)+room)%3===0;
        c.drawImage(source(scene,ornate?'middle1':'middle2'),from,0,to-from,H2);}
      c.save();c.translate(W2,0);c.scale(-1,1);c.drawImage(source(scene,'edge'),0,0);c.restore();
    });
    return {key:name,width:W2/2,height:H2/2,originX:pad/W2,originY:0};
  }
  // Surface coordinates and span come from the delivered PNGs (manifest and
  // opaque top row), not from their transparent canvas bounds. This keeps the
  // visual contact surface aligned with the original model even at the edges.
  function platformSpec(scene,f,room){
    if(f.kind==='stone')return stoneTexture(scene,f,room);
    const small=f.width<180,pendulum=f.kind==='pendulum';
    const name=pendulum?(small?'pendulumSmall':'pendulumLarge'):'piston';
    const [w,h,left,right,surface,hoopL,hoopR,hoopY]=pendulum?(small?[288,80,6,282,18,19,269,8]:[448,80,3,445,21,20,426,10]):[340,80,11,329,0,0,0,0];
    const sx=f.width/(right-left);
    return {key:key(name),width:w*sx,height:h/2,originX:left/w,originY:surface/h,
      hoops:pendulum?[(hoopL-left)*sx,(hoopR-left)*sx,(hoopY-surface)/2]:null};
  }
  function create(scene){const a=scene.towerArt={tiles:[],background:[],platformImages:new Map(),mechanisms:new Map(),weight:null,hints:[],floor:scene.add.graphics().setDepth(5),dust:root.NoxBackdrop.dust(scene,28,'#c8a477',.12,.04).setDepth(12),label:null,subtitle:null,key:-1,serial:-1,cam:0};a.floor.setVisible(false);a.dust.setVisible(false);}
  function sprite(scene,a,name,depth=5){const img=scene.add.image(0,0,key(name)).setDepth(depth).setVisible(false);scene.worldLayer.add(img);a.tiles.push(img);return img;}
  function hideMechanism(m){for(const o of m.sprites)o.setVisible(false);}
  function setupMechanism(scene,a,f,room,spec){
    const m={sprites:[]},add=(name,depth=4)=>{const img=sprite(scene,a,name,depth);m.sprites.push(img);return img;};
    if(f.kind==='pendulum'){
      m.anchor=add('anchor',5).setDisplaySize(40,40).setOrigin(.5,.76);m.hoops=spec.hoops;
      const length=Math.hypot(Math.abs(f.amp)+f.width/2,f.amp>100?270:200),count=Math.ceil(length/10)+3;
      m.links=[[],[]];for(const links of m.links)for(let i=0;i<count;i++)links.push(add('link',4).setOrigin(.5,.5));
    }else if(f.kind==='piston'){
      m.mount=add('mount',5).setDisplaySize(30,58).setOrigin(.5,0);m.gear=add('gear',5.1).setDisplaySize(28,28);
      m.rod=[];for(let i=0;i<Math.ceil((Math.abs(f.amp)+f.width)/48)+2;i++)m.rod.push(add('rod',4).setOrigin(0,.5));
    }else if(f.kind==='bloodLift'||f.kind==='sealLift'){
      m.rail=add('rail',4).setDisplaySize(46,265).setOrigin(.5,0);m.gear=add('gear',5.1).setDisplaySize(52,52);
    }
    if(room===0&&['02','06','09','12','14'].includes(f.id))m.lantern=add('lantern',5.2).setDisplaySize(22,40).setOrigin(.5,1);
    return m;
  }
  function build(scene,a,r,room){
    const stale=root.NoxMobileArt.compact?new Set(a.tiles.map(t=>t.texture?.key).filter(k=>k&&/^tower-v1-(bg|stone)-/.test(k))):[];
    a.tiles.forEach(t=>t.destroy());for(const k of stale)scene.textures.remove(k);a.tiles=[];a.background=[];a.platformImages.clear();a.mechanisms.clear();a.weight=null;a.hints=[];a.guardian=null;a.door=null;a.mobImages=[];a.mobChains=[];a.mobParts=[];a.refills=[];a.objectives=[];a.shotImages=[];a.shardPrevious=new Map();a.shardImpacts=[];a.shardImpactImages=[];a.crabArt=r.crab?root.NoxCrabArt.create(scene,a,r.crab):null;
    const art=Object.fromEntries(['link','bellSmall','bellLarge'].map(n=>[n,source(scene,n)]));
    art.illustrated=root.NoxBackdrop?.source(scene,'tower');
    // One overscanned painting moves slowly with the climb; no ghosted windows or repeated seams.
    if(art.illustrated){const img=scene.add.image(0,0,"illustrated-tower").setOrigin(0).setDisplaySize(W*1.15,H*1.15).setDepth(0);scene.worldLayer.add(img);a.tiles.push(img);a.background.push({img,illustrated:true});}
    const layerDefs=art.illustrated?[[1,2,(c,r,y)=>paintNear(c,r,y,true)]]:[[.55,0,paintFar],[.82,1,paintMiddle],[1,2,paintNear]];
    for(const [factor,depth,paint] of layerDefs){for(let y=Math.floor(r.minY/H)*H;y<810;y+=H){let name=`tower-v1-bg-${depth===2?(art.illustrated?'painted-near':'near'):r.minY<0?'vertical':'hall'}-${depth}-${y}`;root.NoxBackdrop.bake(scene,name,W,H,c=>paint(c,r,y,art));const img=scene.add.image(0,y,name).setOrigin(0).setDepth(depth);scene.worldLayer.add(img);a.tiles.push(img);a.background.push({img,y,factor});}}
    for(const f of r.floors){const spec=platformSpec(scene,f,room),img=scene.add.image(f.x,f.y,spec.key).setOrigin(spec.originX,spec.originY).setDisplaySize(spec.width,spec.height).setDepth(6);scene.worldLayer.add(img);a.tiles.push(img);a.platformImages.set(f.id,img);a.mechanisms.set(f.id,setupMechanism(scene,a,f,room,spec));}
    a.door=sprite(scene,a,'doorClosed',5.5).setOrigin(.5,223/224).setDisplaySize(105,147).setPosition(r.exit.x,r.exit.y);
    // Sanctuary sprite is drawn by the shared bonfire helper during render.
    if(room===0){const c=root.NoxModel.TOWER.COUNTERWEIGHT;
      a.weight={base:sprite(scene,a,'receiver',8).setTexture('prop-receiver').setDisplaySize(64,64).setOrigin(.5,.48),core:sprite(scene,a,'core',5.5).setDisplaySize(28,28).setVisible(false),seal:sprite(scene,a,'seal',7).setTexture('prop-reservoir').setOrigin(.5,1).setDisplaySize(72,72)};
      for(const [x,y,txt,color] of [[c.refillX,c.refillY-86,'RECARGA','#d6a8bd'],[c.x,c.y-46,'X · CONTRAPESO','#dcb1cb']]){const t=scene.add.text(x,y,txt,root.NoxType.hint(color)).setOrigin(.5).setDepth(15);scene.worldLayer.add(t);a.tiles.push(t);a.hints.push(t);}}
    for(const e of r.enemies||[]){
      const guard=e.kind==='guardiao-desmontado',v2=scene.cache.json.get('tower-v2-manifest').characters[e.kind];
      const frame=guard?'idle':v2?Object.values(v2)[0][0]:Object.values(NEW_MOBS[e.kind])[0][0];
      const img=scene.add.image(0,0,guard?guardianKey('idle',1):v2?v2Key(frame):mobKey(e.kind,frame)).setDepth(23);
      if(guard){img.setOrigin(.5,460/512).setScale(.2*root.NoxMobileArt.factor(img.texture.key));if(!a.guardian)a.guardian=img;}
      scene.worldLayer.add(img);a.tiles.push(img);a.mobImages.push(img);
      const chain=[];if(e.kind==='chain-weaver'){for(let j=0;j<10;j++){const link=scene.add.image(0,0,'tower-effect-chain-link').setDepth(21).setVisible(false);scene.worldLayer.add(link);a.tiles.push(link);chain.push(link);}}a.mobChains.push(chain);
      const parts={};
      if(e.kind==='carrasco-das-correntes'){
        const add=(name,depth)=>{const i=scene.add.image(0,0,effectKey(name)).setDepth(depth).setVisible(false);scene.worldLayer.add(i);a.tiles.push(i);return i;};
        parts.mount=add('mount',20);parts.hook=add('hook',24);
        for(let j=0;j<27;j++)chain.push(add('chain-link',20));
      }
      if(e.miniboss){parts.dust=scene.add.image(0,0,effectKey('dust')).setDepth(22).setVisible(false);scene.worldLayer.add(parts.dust);a.tiles.push(parts.dust);}
      a.mobParts.push(parts);
    }
    for(const point of r.refills||[]){
      const img=sprite(scene,a,'seal',7).setTexture('prop-reservoir').setOrigin(.5,1).setDisplaySize(72,72).setPosition(point.x,point.y).setVisible(true);
      const text=scene.add.text(point.x,point.y-84,'RECARGA',root.NoxType.hint('#e2c2cf')).setDepth(15).setOrigin(.5);
      scene.worldLayer.add(text);a.tiles.push(text);a.refills.push({img,text,point});
    }
    for(const o of r.objectives||[]){
      const core=sprite(scene,a,o.kind==='seal'?'core':'seal',7).setTexture(o.kind==='seal'?'prop-crystal':'prop-plate').setDisplaySize(o.kind==='seal'?34:86,o.kind==='seal'?34:16);
      const base=o.kind==='seal'?sprite(scene,a,'receiver',8).setTexture('prop-receiver').setDisplaySize(65,65).setOrigin(.5,.48):null;
      const refill=o.kind==='seal'?sprite(scene,a,'seal',7).setTexture('prop-reservoir').setOrigin(.5,1).setDisplaySize(72,72):null;
      const hint=scene.add.text(o.x,o.y-(o.kind==='seal'?43:24),o.kind==='seal'?'X · SELO':'PISO · MANTER', root.NoxType.hint('#e3d2c2')).setOrigin(.5).setDepth(14);
      scene.worldLayer.add(hint);a.tiles.push(hint);
      a.objectives.push({core,base,refill,hint});
    }
    for(let i=0;i<12;i++){const img=scene.add.image(0,0,'tower-effect-glass-shard').setDepth(24).setVisible(false);scene.worldLayer.add(img);a.tiles.push(img);a.shotImages.push(img);}
    for(let i=0;i<6;i++){const img=scene.add.image(0,0,'tower-effect-glass-shard-impact').setDepth(24).setVisible(false);scene.worldLayer.add(img);a.tiles.push(img);a.shardImpactImages.push(img);}
    scene.worldLayer.sort('depth');a.key=room;a.serial=-1;
  }
  // Background-only steel suspension, terminating at a real overhead ledge
  // or continuing beyond the top of the hall. The anchor itself is unchanged.
  function support(g,q,x,y,cam){
    let ledge=null;for(const f of q.floors)if(f.kind==='stone'&&!f.collapsed&&x>=f.x+8&&x<=f.x+f.width-8&&f.y+48<y&&(!ledge||f.y>ledge.y))ledge=f;
    const top=Math.max(cam-24,ledge?ledge.y+46:cam-24);if(top>=y)return;
    g.lineStyle(3,0x4e3d4c,.92);g.lineBetween(x,top,x,y);g.lineStyle(1.1,0xa58c76,.68);g.lineBetween(x-1,top,x-1,y);
    if(ledge&&top>cam-10){g.fillStyle(0x514054);g.fillRect(x-9,top-4,18,6);g.fillStyle(0xa0876b,.85);g.fillCircle(x-4,top-1,1.4);g.fillCircle(x+4,top-1,1.4);}
  }
  function mechanics(g,f,q,m,visible,cam){
    if(!visible){hideMechanism(m);return;}
    const {x,y,width:w}=f;
    if(f.kind==='pendulum'){
      const cx=f.homeX+w/2,cy=f.homeY-(f.amp>100?260:190),[left,right,dy]=m.hoops;
      support(g,q,cx,cy-28,cam);
      m.anchor.setPosition(cx,cy).setVisible(true).setTint(0xd6c3ad);
      // Both chains terminate at the painted metal loops, not the center of the slab.
      for(const [side,end] of [left,right].entries()){
        const endX=x+end,endY=y+dy,dx=endX-cx,ey=endY-cy,len=Math.hypot(dx,ey),count=Math.max(1,Math.ceil(len/11)),angle=Math.atan2(ey,dx)-Math.PI/2;
        m.links[side].forEach((img,i)=>{if(i>=count){img.setVisible(false);return;}const t=(i+.5)/count;img.setPosition(cx+dx*t,cy+ey*t).setDisplaySize(i%2?6:10,16).setRotation(angle).setVisible(true);});
      }
    }else if(f.kind==='piston'){
      const left=f.amp>0,anchor=left?95:1345,end=left?x+15:x+w-15,lo=Math.min(anchor,end),hi=Math.max(anchor,end);
      m.mount.setPosition(anchor,y-12).setVisible(true);m.gear.setPosition(anchor,y+16).setRotation(((f.x-f.homeX)/f.amp)*TAU*(left?1:-1)).setVisible(true);
      m.rod.forEach((img,i)=>{const start=lo+i*47,width=Math.min(48,hi-start);if(width<=0){img.setVisible(false);return;}img.setPosition(start,y+22).setDisplaySize(width,16).setVisible(true);});
    }else if(f.kind==='bloodLift'||f.kind==='sealLift'){
      const c=root.NoxModel.TOWER.COUNTERWEIGHT,cx=f.homeX+w/2,top=(f.kind==='sealLift'?f.targetY:c.highY)-100,active=f.kind==='sealLift'?q.puzzles[f.objective].complete:q.weight.timer>0;
      m.rail.setPosition(cx,top).setVisible(true);m.gear.setPosition(cx,top+14).setRotation(active?q.time*2:0).setVisible(true);
      g.lineStyle(3,0x7e6a52);g.lineBetween(cx,top+24,cx,y);g.fillStyle(active?0xa36e86:0x59404f);g.fillCircle(cx,y+12,5);
    }
    if(m.lantern){m.lantern.setPosition(x+15,y).setVisible(true);g.fillStyle(0xaa8961,.12);g.fillCircle(x+15,y-23,18);}
  }
  function drawWeight(g,q,m,visible){
    if(!m)return;if(!visible){Object.values(m).forEach(o=>o.setVisible(false));return;}
    const c=root.NoxModel.TOWER.COUNTERWEIGHT,w=q.weight,active=w.timer>0,x=c.x,y=c.y,refill=w.refilling;
    m.base.setPosition(x,y).setVisible(true).setTint(active?0xbce8b9:0xffffff);m.core.setVisible(false);
    g.fillStyle(active?0xe8a3b7:0x582e48,active?.15:.08);g.fillCircle(x,y,24);
    if(active){g.fillStyle(0x231b2a);g.fillRect(x-28,y+37,56,5);g.fillStyle(0xe2b194);g.fillRect(x-28,y+37,56*w.timer/c.duration,5);}
    m.seal.setPosition(c.refillX,c.refillY).setVisible(true).setAlpha(1).setTint(refill?0xffc5e4:0xffffff);
    if(refill){for(let i=0;i<3;i++){const t=(q.time*1.2+i/3)%1;g.fillStyle(0xe5b2ce,1-t);g.fillCircle(c.refillX+(i-1)*17,c.refillY-10-t*42,2);}}
  }
  function drawV2(scene,a,g,mark,e,img,i,sequences,q,reduced){
    const T=root.NoxModel.TOWER,kind=e.kind,h=T.height(e),hw=T.half(e),alive=e.hp>0;
    const parts=a.mobParts[i],links=a.mobChains[i],visible=e.y>=a.cam-170&&e.y<=a.cam+H+190&&(alive||e.deathTime<.9);
    for(const o of Object.values(parts))o.setVisible(false);for(const l of links)l.setVisible(false);
    const knight=kind==='cavaleiro-do-bronze',carrasco=kind==='carrasco-das-correntes',ghost=kind==='sino-fantasma',mimic=kind==='mimico-do-campanario';
    const aliases={patrol:ghost?'move':mimic?'walk':knight?'walk':'move',intro:'idle',death:ghost?'dissipate':'death'};
    const state=e.hurt>0&&alive?'hurt':aliases[e.action]||e.action;
    const frames=sequences[state]||sequences.idle,loop=state==='idle'||state==='move'||state==='walk';
    const idx=loop?Math.floor(e.age*5)%frames.length:Math.min(frames.length-1,Math.floor((e.action==='death'?e.deathTime:e.age)*7));
    const f=frames[idx],[x1,y1,x2,y2]=f.bounds,fw=x2-x1,fh=y2-y1;
    // Use each frame's visible feet/centre; the second Carrasco batch is half scale.
    const scale=ghost?.28:mimic?(state==='disguise'?.43:.30):knight?.25:(fh<350?.44:.23);
    const ox=(x1+x2)/2/f.size+(knight?fw*.13/f.size:0);
    const flip=e.facing>0; 
    img.setTexture(v2Key(f)).setOrigin(flip?1-ox:ox,y2/f.size).setScale(scale*root.NoxMobileArt.factor(img.texture.key)).setPosition(e.x,e.y).setFlipX(flip).setTint(ghost?0xd4c8dc:knight?0xe4d6d6:0xeadce5).setAlpha(alive?1:Math.max(0,1-e.deathTime/.9)).setVisible(visible);
    if(!alive||!visible)return;
    if(carrasco){
      const top=80,cx=e.x,tip=e.y-h+3;
      support(g,q,cx,top-26,a.cam);
      parts.mount.setPosition(cx,top).setDisplaySize(54,54).setTint(0xd6c3ad).setVisible(true);
      const count=Math.min(links.length,Math.max(1,Math.ceil((tip-top)/17)));
      for(let j=0;j<count;j++)links[j].setPosition(cx,top+(tip-top)*(j+.5)/count).setDisplaySize(24,26).setVisible(true);
      parts.hook.setPosition(e.x+e.facing*41,e.y-49).setDisplaySize(50,50).setFlipX(flip).setVisible(true);
    }
    if(parts.dust&&['landing','hammer','caught'].includes(e.action)&&e.age<.45){
      parts.dust.setPosition(e.x,e.y-3).setDisplaySize(110+e.age*120,54+e.age*40).setAlpha(1-e.age/.45).setVisible(true);
    }
    if(e.shielded&&e.action!=='disguise'&&e.action!=='transform')root.NoxLagoon.bloodAura(mark,e.x,e.y-h/2,hw*2+38,h+28,q.time,reduced);
    if(e.action!=='disguise'&&e.action!=='intro'&&!e.miniboss){for(let j=0;j<e.hp;j++){mark.fillStyle(0xc4a3c2,.95);mark.fillCircle(e.x+(j-(e.hp-1)/2)*10,e.y-h-22,3);}}
    if(e.echoGuard)root.NoxCombatFX.echoGuard?.(mark,e.x,e.y-h/2,hw*2+22,h+14,q.time,reduced);else if(T.mobOpen(e))root.NoxArena.openingRing(mark,e.x,e.y-h,hw*2,16);else if(!['disguise','intro','transform','down','dismantle','rebuild','remount','reassemble'].includes(e.action))root.NoxCombatFX.closed(mark,e.x,e.y-h,Math.max(40,hw*1.4),24);
    if(['attack','charge','hammer','dive','landing','caught'].includes(e.action)&&e.age<.25)root.NoxCombatFX.action(mark,e.action==='landing'||e.action==='hammer'?'wave':'slash',e.x+e.facing*hw*.75,e.y-h*.45,hw*1.65,h*.55,.75,e.facing<0);
    if(['windup','hammer_prepare','jump_prepare'].includes(e.action)){
      const alpha=.55+Math.sin(e.age*17)*.18;mark.lineStyle(2.5,0xe4ad8a,alpha);
      if(ghost&&e.attackType==='aimed')root.NoxCombatFX.warn(mark,e.x,e.y-35,e.aimX,e.aimY,alpha);
      else if(ghost||e.action==='hammer_prepare'){root.NoxCombatFX.warn(mark,e.x,e.y-(ghost?35:22),Math.max(65,e.x-310),e.y-(ghost?35:22),alpha);root.NoxCombatFX.warn(mark,e.x,e.y-(ghost?35:22),Math.min(1375,e.x+310),e.y-(ghost?35:22),alpha);}
      else if(e.action==='jump_prepare'){root.NoxCombatFX.target(mark,e.targetX,e.targetY-5,110,20);}
      else if(carrasco&&e.attackType==='vertical')root.NoxCombatFX.warn(mark,e.targetX,210,e.targetX,660,alpha);
      else if(carrasco&&e.attackType==='dive'){root.NoxCombatFX.warn(mark,e.x,e.y-h/2,e.targetX,e.targetY-h/2,alpha);root.NoxCombatFX.target(mark,e.targetX,e.targetY,95,20);}
      else if(carrasco){for(const y of [e.y-50,e.y-8])root.NoxCombatFX.warn(mark,e.x,y,Math.max(65,Math.min(1375,e.x+e.facing*470)),y,alpha);}
      else root.NoxCombatFX.warn(mark,e.x,e.y-15,Math.max(e.minX,Math.min(e.maxX,e.x+e.facing*(knight?340:205))),e.y-15,alpha);
    }
  }
  function render(scene,s,dt,reduced){
    const a=scene.towerArt,q=s.tower,r=q.practice?root.NoxModel.TOWER.PRACTICE:root.NoxModel.TOWER.ROOMS[q.room];if(a.key!==q.room||a.practice!==!!q.practice){build(scene,a,r,q.room);a.practice=!!q.practice;}
    const target=Math.max(r.minY,Math.min(0,s.player.y-510));if(a.serial!==q.resetSerial){a.cam=target;a.serial=q.resetSerial;a.shardPrevious.clear();a.shardImpacts.length=0;}else a.cam+=(target-a.cam)*Math.min(1,dt*7);scene.worldLayer.y=Math.round(-a.cam)||0;
    for(const t of a.background){if(t.illustrated){const rise=r.minY<0?Math.max(0,Math.min(1,a.cam/r.minY)):.5;const offset=reduced?.5:1-rise;t.img.setPosition(-W*.075,a.cam-H*.15*offset).setVisible(true).setTint(r.checkpoint?0xe0ccb6:r.arena?0xd2c1d5:0xffffff);continue;}let y=t.y+a.cam*(1-(reduced?1:t.factor));t.img.setPosition(0,y).setTint(r.checkpoint?0xe0ccb6:r.arena?(q.mobs[0]?.kind==='cavaleiro-do-bronze'?0xc6a9a0:0xb3a6cc):0xffffff).setVisible(y+H>=a.cam-4&&y<=a.cam+H+4);}
    a.hints.forEach(t=>t.setVisible(true));a.floor.setVisible(true);a.dust.setVisible(!reduced);
    const g=a.floor;g.clear();for(const f of q.floors){const visible=!f.collapsed&&f.y>=a.cam-70&&f.y<=a.cam+H+300;a.platformImages.get(f.id).setPosition(f.x,f.y).setVisible(visible);mechanics(g,f,q,a.mechanisms.get(f.id),visible,a.cam);}
    if(r.checkpoint){
      const {x,y}=r.shrine;
      root.NoxProps.checkpoint(g,x,y,reduced);
    }
    scene.headGraphics.clear();
    for(const {img,text,point} of a.refills){const vis=point.y>=a.cam-35&&point.y<=a.cam+H+30;img.setVisible(vis).setTint(s.player.grounded&&Math.abs(s.player.x-point.x)<60&&Math.abs(s.player.y-point.y)<2?0xffc2de:0xffffff);text.setVisible(vis);}
    const mark=scene.headGraphics,T=root.NoxModel.TOWER;
    for(let i=0;i<a.mobImages.length;i++){
      const e=q.mobs[i],img=a.mobImages[i],kind=e.kind,h=T.height(e),hw=T.half(e);
      if(kind==='guardiao-desmontado'){
        const name=e.action==='patrol'?'walk':e.action,seq=GUARDIAN[name]||GUARDIAN.idle;
        const frame=name==='down'?1:['walk','idle'].includes(name)?Math.floor(e.age*seq[1])%seq[0]+1:Math.min(seq[0],Math.floor(e.age*seq[1])+1);
        const visible=e.y>=a.cam-100&&e.y<=a.cam+H+140&&(e.action!=='death'||e.deathTime<.5);
        img.setTexture(guardianKey(name,frame)).setScale(.2*root.NoxMobileArt.factor(img.texture.key)).setPosition(e.x,e.y).setFlipX(e.facing<0).setTint(0xe4d6d8).setVisible(visible);
        if(visible&&e.hp>0){
          for(let j=0;j<e.hp;j++){mark.fillStyle(0xc4a3c2,.95);mark.fillCircle(e.x+(j-(e.hp-1)/2)*10,e.y-106,3);}
          if(e.echoGuard)root.NoxCombatFX.echoGuard?.(mark,e.x,e.y-h/2,hw*2+22,h+14,q.time,reduced);else if(T.mobOpen(e))root.NoxArena.openingRing(mark,e.x,e.y-h,hw*2,16);else if(!['disguise','intro','transform','down','dismantle','rebuild','remount'].includes(e.action))root.NoxCombatFX.closed(mark,e.x,e.y-h,Math.max(40,hw*1.4),24);
          if(e.action==="charge-windup")root.NoxCombatFX.warn(mark,e.x,e.y-5,Math.max(e.minX,Math.min(e.maxX,e.x+e.facing*(e.pattern==='lunger'?178:96))),e.y-5,.88);
          if(e.action==="charge")root.NoxCombatFX.action(mark,"slash",e.x+e.facing*24,e.y-33,56,45,.72,e.facing<0);
        }
        continue;
      }
      const v2=scene.cache.json.get('tower-v2-manifest').characters[kind];
      if(v2){
        drawV2(scene,a,g,mark,e,img,i,v2,q,reduced);
        continue;
      }
      const states=kind==='bell-bat'?{patrol:'hang',windup:'windup',attack:'dive',recover:'recovery',return:'fly'}:
        kind==='walking-bell'?{patrol:'walk',windup:'windup',attack:'ring',recover:'stunned',return:'return'}:
        kind==='glass-watcher'?{patrol:'idle',windup:'windup',attack:'fire',recover:'exposed',return:'close'}:
        {patrol:'idle',windup:'windup',attack:'descend',recover:'recovery',return:'ascend'};
      const frames=NEW_MOBS[kind][states[e.action]||states.recover],frame=frames[Math.floor(e.age*5)%frames.length];
      const flying=kind==='bell-bat'||kind==='chain-weaver',bottom=kind==='bell-bat'? .75:kind==='chain-weaver'?.86:.89;
      const size=kind==='bell-bat'?108:kind==='walking-bell'?125:kind==='glass-watcher'?114:108;
      const alive=e.hp>0,visible=e.y>=a.cam-70&&e.y<=a.cam+H+120&&(alive||e.deathTime<.5);
      img.setTexture(mobKey(kind,frame)).setOrigin(.5,bottom).setDisplaySize(size,size).setPosition(e.x,e.y).setFlipX(e.facing<0).setTint(kind==='glass-watcher'?0xe6d8d1:0xe6d8e4).setAlpha(alive?1:Math.max(0,1-e.deathTime*2)).setVisible(visible);
      a.mobChains[i].forEach(link=>link.setVisible(false));if(!alive||!visible)continue;
      if(kind==='chain-weaver'||(kind==='bell-bat'&&e.action==='patrol')){
        const anchorY=e.homeY-150,anchorX=kind==='chain-weaver'?e.x:e.homeX;
        if(kind==='bell-bat')support(g,q,anchorX,anchorY,a.cam);
        g.lineStyle(3,0x4e3d4c,.92);g.lineBetween(anchorX,anchorY,e.x,e.y-h+4);g.lineStyle(1.1,0xa58c76,.68);g.lineBetween(anchorX-1,anchorY,e.x-1,e.y-h+4);
        if(kind==='chain-weaver'){support(g,q,e.minX,anchorY,a.cam);support(g,q,e.maxX,anchorY,a.cam);g.lineStyle(5,0x51424d,.9);g.lineBetween(e.minX,anchorY,e.maxX,anchorY);const count=Math.min(10,Math.ceil((e.y-h-anchorY)/16));for(let j=0;j<count;j++){const t=(j+.5)/count;a.mobChains[i][j].setPosition(e.x,anchorY+(e.y-h-anchorY)*t).setDisplaySize(12,21).setVisible(true);}}
      }
      for(let j=0;j<e.hp;j++){mark.fillStyle(0xc4a3c2,.95);mark.fillCircle(e.x+(j-(e.hp-1)/2)*10,e.y-h-24,3);}
      if(e.echoGuard)root.NoxCombatFX.echoGuard?.(mark,e.x,e.y-h/2,hw*2+22,h+14,q.time,reduced);else if(T.mobOpen(e))root.NoxArena.openingRing(mark,e.x,e.y-h,hw*2,16);else if(!['disguise','intro','transform','down','dismantle','rebuild','remount'].includes(e.action))root.NoxCombatFX.closed(mark,e.x,e.y-h,Math.max(40,hw*1.4),24);
      if(e.action==='attack'&&e.age<.28)root.NoxCombatFX.action(mark,kind==='walking-bell'?'wave':'slash',e.x+e.facing*20,e.y-h/2,68,47,.8,e.facing<0);
      if(e.action==='windup'){
        const alpha=.45+Math.sin(e.age*17)*.18;mark.lineStyle(2,0xe4ad8a,alpha);
        if(e.echoGuard&&(kind==='walking-bell'||kind==='glass-watcher')){root.NoxCombatFX.warn(mark,e.x,e.y-(kind==='walking-bell'?38:48),s.player.x,s.player.y-38,alpha);}
        else if(kind==='walking-bell'){root.NoxCombatFX.warn(mark,e.x,e.y-20,Math.max(65,e.x-220),e.y-20,alpha);root.NoxCombatFX.warn(mark,e.x,e.y-20,Math.min(1375,e.x+220),e.y-20,alpha);}
        else if(kind==='glass-watcher'){const dx=e.targetX-e.x,dy=e.targetY-e.y;root.NoxCombatFX.warn(mark,e.x,e.y-48,e.aimX??s.player.x,e.aimY??s.player.y-38,alpha);}
        else root.NoxCombatFX.warn(mark,e.x,e.y-h/2,e.targetX,e.targetY-h/2,alpha);
      }
    }
    for(let i=0;i<a.objectives.length;i++){const o=q.puzzles[i],m=a.objectives[i],active=o.complete,vis=o.y>=a.cam-80&&o.y<a.cam+H+60;
      m.core.setPosition(o.x,o.kind==='plate'?o.y-4:o.y).setVisible(vis&&o.kind==='plate').setTint(active?0xbce8b9:0xffffff);
      m.hint.setVisible(vis&&!active);
      if(m.base)m.base.setPosition(o.x,o.y).setVisible(vis).setTint(active?0xbce8b9:0xffffff);
      if(m.refill)m.refill.setPosition(o.refillX,o.refillY).setVisible(o.refillY>=a.cam-10&&o.refillY<a.cam+H+20).setTint(Math.abs(s.player.x-o.refillX)<60&&Math.abs(s.player.y-o.refillY)<2?0xffc2de:0xffffff);
      if(o.kind==='plate'&&o.progress>0&&!active){mark.fillStyle(0xf4c77e);mark.fillRect(o.x-35,o.y-15,70*o.progress/.65,4);}
    }
    root.NoxProps.echo(g,q.echo);
    // The drawn glass tip points +X, so orient it against the actual velocity;
    // the alternate faces change only the glint, never the model's hitbox.
    const shardFrames=['glass-shard','glass-shard-roll-02','glass-shard-roll-03'];
    const currentShards=new Map();
    for(const z of q.shots)if(z.kind==='shard')currentShards.set(z,z.life);
    if(!reduced)for(const [z,life] of a.shardPrevious){
      if(!currentShards.has(z)&&life>.045&&z.x>60&&z.x<1380){
        a.shardImpacts.push({x:z.x,y:z.y,t:s.time,rotation:Math.atan2(z.vy,z.vx),tint:z.reflected?0x92d2cb:z.echo||z.resonant?0x92edff:0xffffff});
      }
    }
    a.shardPrevious=currentShards;
    a.shardImpacts=reduced?[]:a.shardImpacts.filter(z=>s.time-z.t<.18).slice(-a.shardImpactImages.length);
    a.shardImpactImages.forEach((img,i)=>{const z=a.shardImpacts[i];if(!z){img.setVisible(false);return;}const k=(s.time-z.t)/.18;
      img.setPosition(z.x,z.y).setDisplaySize(28+24*k,28+24*k).setRotation(z.rotation).setTint(z.tint).setAlpha(1-k).setVisible(true);});
    a.shotImages.forEach((img,i)=>{const z=q.shots[i];if(!z){img.setVisible(false);return;}const wave=z.kind==='wave'||z.kind==='shock',spectral=z.kind==='spectral',hook=z.kind==='hook',isShard=z.kind==='shard';
      const shard=shardFrames[reduced?0:Math.floor(Math.max(0,z.life)*18)%3];
      img.setTexture(spectral?effectKey('spectral-wave'):hook?effectKey('hook'):'tower-effect-'+(wave?'sound-wave':shard)).setDisplaySize(wave||spectral?85:hook?62:48,wave||spectral?70:hook?62:48).setPosition(z.x,z.y).setRotation(wave||spectral?Math.atan2(z.vx<0?-z.vy:z.vy,Math.abs(z.vx)):Math.atan2(z.vy,z.vx)).setFlipX(!isShard&&z.vx<0).setTint(z.reflected?0x92d2cb:z.echo||z.resonant?0x92edff:z.kind==='shock'?0xe9b37a:0xffffff).setVisible(true);});
    // Receiver is in front of the lift rail, behind the player.
    if(q.weight)drawWeight(g,q,a.weight,root.NoxModel.TOWER.COUNTERWEIGHT.y>=a.cam-100&&root.NoxModel.TOWER.COUNTERWEIGHT.y<=a.cam+H+100);a.door.setTexture(key(root.NoxModel.TOWER.exitOpen(s)?'doorOpen':'doorClosed')).setVisible(r.exit.y>=a.cam-30&&r.exit.y<=a.cam+H+160);
    if(q.crab)root.NoxCrabArt.render(scene,a,q.crab,mark,reduced);
    if(!reduced)for(let i=0;i<28;i++){let x=(i*197+Math.sin(s.time*.2+i)*22)%W,y=a.cam+((i*143+s.time*5)%H);a.dust.list[i].setPosition(x,y);}
    if(!a.label)a.label=scene.add.text(720,62,'',root.NoxType.title()).setOrigin(.5).setDepth(50);
    if(!a.subtitle)a.subtitle=scene.add.text(720,98,'',root.NoxType.goal()).setOrigin(.5).setDepth(50);
    const mobs=q.mobs.filter(e=>e.hp<=0).length,done=q.puzzles.filter(o=>o.complete).length;
    const objective=[q.echo&&!q.echo.complete&&!q.mobs.some(e=>e.hp>0)?"CONTRA-MARÉ · REBATA O DISPARO NA SAÍDA":"",q.mobs.length?`INIMIGOS ${mobs}/${q.mobs.length}`:'',q.puzzles.length?`MECANISMOS ${done}/${q.puzzles.length}`:''].filter(Boolean).join('  ·  ');
    const subtitle=q.practice?"REBATES "+q.practice.successes:r.checkpoint?'CHECKPOINT ATIVADO':r.crab==='chase'?'SUBA!':r.arena?'':objective;
    a.label.setVisible(true);if(a.label.text!==r.name)a.label.setText(r.name);
    a.subtitle.setVisible(!!subtitle);if(a.subtitle.text!==subtitle)a.subtitle.setText(subtitle);
    // The fixed room label must not cover a mob, its opening, or Nox during vertical traversal.
    const box=a.label.getBounds(); if(subtitle)Phaser.Geom.Rectangle.Union(box,a.subtitle.getBounds(),box); const top=box.y-14, bottom=box.bottom+12;
    const overlapsLabel=(x,y,half,height)=>x+half>box.x-10&&x-half<box.right+10&&y-a.cam>=top&&y-a.cam-height<bottom;
    const obstructs=overlapsLabel(s.player.x,s.player.y,30,78)||q.mobs.some(e=>e.hp>0&&overlapsLabel(e.x,e.y,root.NoxModel.TOWER.half(e)+10,root.NoxModel.TOWER.height(e)+29));
    a.label.setAlpha(obstructs?.22:1);a.subtitle.setAlpha(obstructs?.22:1);
    const chapter=document.getElementById('chapter-label'),title=`CAPÍTULO TRÊS · ${q.room+1} / ${T.ROOMS.length}`;if(chapter.textContent!==title)chapter.textContent=title;const caption=document.getElementById('reward-caption');if(!caption.hidden)caption.hidden=true;
  }
  root.NoxTower={preload,create,render};
})(globalThis);
