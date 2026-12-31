(function(root){
  "use strict";
  const names=["bulb-closed","bulb-open","crystal","crate","plate","reservoir","receiver","bubble","valve","target","ribbon"];
  function preload(scene){for(const n of names)scene.load.image("prop-"+n,"assets/cenarios/mecanismos-v3/"+n+".png");scene.load.image("prop-bonfire","assets/cenarios/checkpoint-bonfire.png");for(const n of ["siphon-dormant","siphon-active","echo-dormant","echo-active"])scene.load.image("prop-"+n,"assets/cenarios/mecanismos-v5/"+n+".png");}
  // A restrained in-game palette helps the stylized props sit inside the dark backgrounds.
  const palette=0xe7dfeb;
  function shade(tint=0xffffff){
    return (((((tint>>16)&255)*((palette>>16)&255)/255)|0)<<16)|(((((tint>>8)&255)*((palette>>8)&255)/255)|0)<<8)|(((tint&255)*(palette&255)/255)|0);
  }
  function draw(g,n,x,y,w,h,opts={}){return root.NoxCombatFX.draw(g,"prop-"+n,x,y,w,h,opts.angle||0,opts.alpha??1,opts.depth??11,opts.flip||false,shade(opts.tint));}
  // A continuous root conduit, dark outer edge and narrow highlight. Nodes
  // remain physically identical and the contour follows the actual mechanism.
  function conduit(g,points,active=false,weight=1){
    if(points.some(p=>!p.every(Number.isFinite)))return;
    for(const [w,color,alpha] of [[5,0x101f25,.8],[2.5,active?0x94b89a:0x5e5365,active?.85:.54],[.8,active?0xd3e4b1:0x877b8d,.55]]){
      g.lineStyle(w*weight,color,alpha);
      g.beginPath();g.moveTo(...points[0]);
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[ex,ey]=points[i],dx=ex-x,dy=ey-y,len=Math.max(1,Math.hypot(dx,dy)),n=Math.max(4,Math.min(30,Math.ceil(len/20)));
        for(let j=1;j<=n;j++){const f=j/n,wiggle=Math.sin(f*Math.PI)*Math.sin(f*6.28+i)*Math.min(len*.04,7);g.lineTo(x+dx*f-dy/len*wiggle,y+dy*f+dx/len*wiggle);}
      }
      g.strokePath();
    }
  }
  // Thick mycelium roots replace industrial tubing on Gruta siphons.
  // Their endpoints remain tied to the exact moving platform/bank from the model.
  function siphonRoot(g,x,y,endX,endY,active,side){
    const dx=endX-x,dy=endY-y,len=Math.hypot(dx,dy),bow=side*Math.min(19,len*.13);
    const point=t=>[x+dx*t+Math.sin(t*Math.PI)*bow,y+dy*t];
    const widths=[[10,0x111d2b,1],[7,active?0x446d69:0x344e56,1],[2,active?0x7ba497:0x536d6e,.9]];
    for(const [w,clr,alpha] of widths){g.lineStyle(w,clr,alpha);g.beginPath();g.moveTo(x,y);
      const n=Math.max(4,Math.min(24,Math.ceil(len/8)));for(let i=1;i<=n;i++)g.lineTo(...point(i/n));g.strokePath();}
    for(let j=1;j<=Math.min(3,Math.floor(len/31));j++){
      const t=j/(Math.min(3,Math.floor(len/31))+1),[px,py]=point(t),d=side*(5+j*1.3);
      g.lineStyle(3,0x233943,.95);g.beginPath();g.moveTo(px,py);g.lineTo(px+d,py+8);g.lineTo(px+d*1.3,py+15);g.strokePath();
      g.lineStyle(1,active?0x709c91:0x536769,.7);g.lineBetween(px+d*.6,py+7,px+d*1.3,py+15);
    }
  }
  function reservoir(g,x,y,on=false){
    draw(g,"reservoir",x,y-35,74,70,{depth:12,tint:on?0xffd4df:0xffffff});
    if(on){g.fillStyle(0xce628e,.22);g.fillCircle(x,y-45,23);}
  }
  // Shared sanctuary marker for every chapter, anchored to the actual floor.
  // A single authored sprite and a gentle warm glow; no collision or state changes.
  function checkpoint(g,x,y,reduced=false){
    const h=128,w=h*485/512,time=reduced?0:g.scene?.visualTime||0;
    const fx=x-w*.14,fy=y-h*.37,pulse=reduced?.82:.80+Math.sin(time*3.5)*.16;
    for(let i=3;i>=1;i--){g.fillStyle(0xe9a960,pulse*.035);g.fillEllipse(fx,fy,70*i/3,90*i/3);}
    root.NoxCombatFX.draw(g,"prop-bonfire",x,y-h/2,w,h,0,1,10,false,0xffffff);
    if(!reduced)for(let i=0;i<5;i++){
      const p=(time*.55+i*.2)%1, px=fx+Math.sin(p*5.8+i*2.3)*12, py=fy-23-p*38;
      g.fillStyle(i%2?0xfadc96:0xe89858,(1-p)*.72);g.fillCircle(px,py,1.2+(1-p)*.9);
    }
  }
  function echo(g,a){
    if(!a)return;
    const color=a.complete?0x9ce7ae:0x84e5f3;
    draw(g,a.complete||a.charge>0?"echo-active":"echo-dormant",a.x,a.y+4,74,76,{depth:12,tint:a.complete?0xd3efd5:0xffffff});
    // Use a cyan lens to distinguish the emitter from a blood receiver.
    // The cyan crescent core is already painted into the authored sprite.
    if(a.charge>0){
      g.lineStyle(2,color,.75);
      g.strokeCircle(a.x,a.y,39-21*a.charge);
      g.lineStyle(2,color,.38);
      g.lineBetween(a.x+a.dir*24,a.y,a.x+a.dir*136,a.y);
    }
  }
  root.NoxProps={echo,preload,draw,conduit,siphonRoot,reservoir,checkpoint};
})(globalThis);
