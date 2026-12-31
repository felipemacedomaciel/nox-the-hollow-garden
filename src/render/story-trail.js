(function(root){
  "use strict";
  // The passage's little visual traces are fixed to real architecture, never
  // props drifting in empty air. They are not collectibles or gameplay cues.
  const TEXTURE="prop-ribbon",STRIP="story-ribbon-tail";
  const palette={
    garden:{ink:0x172021,edge:0x678679,stone:0x354e47,light:0x58716a},
    lagoon:{ink:0x172531,edge:0x719496,stone:0x294c5b,light:0x557985},
    tower:{ink:0x231d2a,edge:0x9b817e,stone:0x55414e,light:0x806675},
    abyss:{ink:0x271a25,edge:0xb07b74,stone:0x63414a,light:0x966469},
    metal:{ink:0x241c27,edge:0xb78f70,stone:0x755142,light:0xa77b54},
  };
  function create(scene){
    const t=scene.textures.get(TEXTURE), source=t?.getSourceImage?.();
    if(source&&!t.has(STRIP)){
      // Reuse the original bow's cloth, not a second decorative bow. A little
      // cut end retains the opening's recognizable dusty rose and ink line.
      const w=source.width,h=source.height;
      t.add(STRIP,0,Math.floor(w*.13),Math.floor(h*.52),Math.floor(w*.32),Math.floor(h*.47));
    }
    const g=scene.add.graphics().setDepth(10).setVisible(false),cloth=scene.add.image(0,0,TEXTURE).setDepth(11).setVisible(false);
    g.combatArt=true;cloth.combatArt=true;
    scene.worldLayer.add([g,cloth]);scene.worldLayer.sort("depth");
    scene.storyTrail={g,cloth,key:"",anchor:null};
  }
  function polygon(g,coords,fill,stroke,width=1.2,alpha=1){
    g.fillStyle(fill,alpha);
    g.lineStyle(width,stroke,alpha);
    g.beginPath();g.moveTo(coords[0][0],coords[0][1]);
    for(let i=1;i<coords.length;i++)g.lineTo(coords[i][0],coords[i][1]);
    g.closePath();g.fillPath();g.strokePath();
  }
  function scratch(g,x,y,p,scale=1,vertical=true){
    // Three irregular cuts with a dim polished lip, like a wing/claw brushing
    // the material. Cut direction is narrative, not a sign or an aim line.
    const paths=vertical?[[[0,-17],[4,-5],[2,5],[6,13]],[[-10,-12],[-5,-1],[-8,8],[-4,16]],[[8,-20],[10,-7],[8,-1],[12,7]]]:
      [[[-25,-2],[-10,2],[1,-1],[13,2]],[[-18,6],[-4,9],[9,5],[21,8]],[[-11,-7],[-2,-5],[8,-7],[17,-3]]];
    const stroke=(pts,w,color,a,offset=0)=>{
      g.lineStyle(w*scale,color,a);g.beginPath();
      pts.forEach(([px,py],i)=>{const xx=x+px*scale,yy=y+py*scale+offset; i?g.lineTo(xx,yy):g.moveTo(xx,yy);});
      g.strokePath();
    };
    for(const pts of paths){stroke(pts,3.2,p.ink,.88);stroke(pts,.85,p.edge,.76,1.3*scale);}
  }
  function pinStone(g,x,y,p){
    polygon(g,[[x-13,y+2],[x-10,y-7],[x-2,y-11],[x+9,y-6],[x+13,y+1],[x+7,y+5],[x-6,y+5]],p.stone,p.ink,1.5);
    polygon(g,[[x-10,y-7],[x-2,y-10],[x+6,y-6],[x+1,y-4],[x-8,y-3]],p.light,p.stone,.7,.95);
  }
  function pinMetal(g,x,y,p){
    g.fillStyle(p.ink,.96);g.fillCircle(x,y,4.1);
    g.fillStyle(p.stone,1);g.fillCircle(x,y,3.1);
    g.lineStyle(1,p.light,.9);g.lineBetween(x-1.5,y-1.5,x+.8,y+.2);
  }
  function ribbon(a,x,y,w,h,angle,full=false,tint=0xc6a3ad){
    if(!a.cloth.scene?.textures.exists(TEXTURE))return;
    if(!full&&!a.cloth.scene.textures.get(TEXTURE).has(STRIP))return;
    // The point at the top of the cloth is the physical pin in the mark below.
    a.cloth.setTexture(TEXTURE,full?"__BASE":STRIP).setOrigin(.5,full?.32:.03)
      .setPosition(x,y).setDisplaySize(w,h).setRotation(angle).setTint(tint).setAlpha(full?.88:.83).setVisible(true);
  }
  function stateKey(s){
    if(s.tower?.practice||s.abyss?.ending||s.abyss?.final?.awake)return "";
    if(s.abyss)return "abyss:"+s.abyss.room;
    if(s.tower)return "tower:"+s.tower.room;
    if(s.lagoon)return "lagoon:"+s.lagoon.room;
    if(s.journey&&!root.NoxModel.inBossRoom(s))return "garden:"+s.room;
    return "";
  }
  function render(scene,s){
    const a=scene.storyTrail;if(!a)return;
    const key=stateKey(s);
    if(a.key===key)return;
    a.key=key;a.anchor=null;a.g.clear();a.g.setVisible(false);a.cloth.setVisible(false);
    const g=a.g,M=root.NoxModel;
    if(key==="garden:5"){
      // A scraped greenhouse door: the kidnapper passed toward the corrupted roots.
      const x=1281,y=535;
      scratch(g,x,y,palette.garden,.68,true);a.anchor={kind:"stone-jamb",x,y};
    }else if(key==="lagoon:6"){
      // On the dry bank, a damp shred of the dusty pink ribbon is caught under a pebble.
      const f=M.LAGOON.ROOMS[s.lagoon.room].surfaces.find(f=>f.id==="bank-right");
      if(!f)return;
      const x=f.x+31,y=f.y;
      scratch(g,x+38,y+16,palette.lagoon,.72,false);
      pinStone(g,x,y,palette.lagoon);
      ribbon(a,x+3,y-2,17,26,-.17,false,0xafc1c9);
      a.anchor={kind:"dry-bank",x,y};
    }else if(key==="tower:6"){
      // A narrow thread caught in a high door's aged bronze jamb.
      const exit=M.TOWER.ROOMS[s.tower.room].exit;
      const x=exit.x-43,y=exit.y-31;
      scratch(g,x+1,y-28,palette.tower,.66,true);
      pinMetal(g,x,y,palette.metal);
      ribbon(a,x,y,15,23,.21,false,0xb4a2ad);
      a.anchor={kind:"tower-door",x,y};
    }else if(key==="abyss:9"){
      // The familiar three cuts reappear in scorched masonry, close to the Cathedral.
      const r=M.ABYSS.ROOMS[s.abyss.room],f=[...r.floors].reverse().find(f=>f.safe&&f.kind==="stone");
      if(!f)return;
      const x=f.x+Math.min(135,f.width*.35),y=f.y+14;
      scratch(g,x,y,palette.abyss,.84,false);a.anchor={kind:"scorched-floor",x,y:f.y};
    }else if(key==="abyss:12"){
      // One recognizable bow caught on an actual door jamb, visible only on
      // approach, never overlaying the duel or the final reunion.
      const r=M.ABYSS.ROOMS[s.abyss.room],x=r.width-160-67,y=552;
      scratch(g,x-2,y-31,palette.abyss,.66,true);
      pinMetal(g,x,y,palette.metal);
      ribbon(a,x,y,34,29,-.22,true,0xd4b6b8);
      a.anchor={kind:"cathedral-door",x,y};
    }
    g.setVisible(!!a.anchor);
  }
  root.NoxStoryTrail={create,render};
})(globalThis);
