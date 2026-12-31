(function(root){
  "use strict";
  const names=["garden","lagoon","tower","abyss"];
  function preload(scene){
    if(root.NoxRuntime.flag("classic"))return;
    for(const name of names)scene.load.image("illustrated-"+name,("assets/cenarios/polimento/"+name+"-background-"+(name==="lagoon"?"v3":"v2")+".png"));
  }
  function source(scene,name){const key="illustrated-"+name;return scene.textures.exists(key)?scene.textures.get(key).getSourceImage():null;}
  function cover(c,im,w,h,zoom=1,flip=false){
    c.save(); if(flip){c.translate(w,0);c.scale(-1,1);}
    const sc=Math.max(w/im.width,h/im.height)*zoom,iw=im.width*sc,ih=im.height*sc;
    c.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih);c.restore();
  }
  // These surfaces are painted with Canvas2D only. A Phaser CanvasTexture would
  // also keep a CPU copy of every pixel for getPixel/setPixel, which we never use.
  function surface(scene,key,w,h,paint){
    const canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=h;
    const context=canvas.getContext("2d");
    if(paint)paint(context,w,h);
    const texture=scene.textures.addImage(key,canvas);
    return {canvas,context,refresh:()=>texture.source[0].update()};
  }
  function bake(scene,key,w,h,paint){
    if(!scene.textures.exists(key))surface(scene,key,w,h,paint);
    return key;
  }
  // Move tiny sprites instead of triangulating dozens of circles every frame.
  function dust(scene,count,color,alpha,step){
    const key=bake(scene,"dust-"+color,12,12,c=>{
      c.fillStyle=color;c.beginPath();c.arc(6,6,5,0,Math.PI*2);c.fill();
    });
    const group=scene.add.container(0,0);
    for(let i=0;i<count;i++){
      const size=(1+i%2)*2.4;
      group.add(scene.add.image(0,0,key).setDisplaySize(size,size).setAlpha(alpha+i%3*step));
    }
    return group;
  }
  root.NoxBackdrop={preload,source,cover,surface,bake,dust};
})(globalThis);
