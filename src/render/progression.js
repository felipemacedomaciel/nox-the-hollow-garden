(function(root){
  "use strict";
  const info={parry:{name:"CONTRA-MARÉ",color:0x89c4c5,tint:0x8dbfc7,help:"C / LB — rebata projéteis no instante certo."},doubleJump:{name:"SALTO DO SINO",color:0xc6ad7e,tint:0xd4b983,help:"Pressione salto novamente no ar (Espaço / A)."}};
  const base="assets/personagens/progressao/";
  function preload(scene){scene.load.svg("ability-bell-spirit",base+"bell-spirit.svg");for(const stage of [2,3])scene.load.spritesheet("nox-stage"+stage+"-parry",base+"stage"+stage+"-parry.png",{frameWidth:320,frameHeight:350});scene.load.spritesheet("parry-water",base+"parry-water.png",{frameWidth:256,frameHeight:256});}
  function pose(scene,s,reduced){const p=s.player;if(!p.parryPoseTime||p.dashActive||s.abyss?.ending)return false;const stage=p.doubleJumpUnlocked?3:2,key="nox-stage"+stage+"-parry";if(!scene.textures.exists(key))return false;const t=Math.max(0,.36-p.parryPoseTime),frame=reduced?1:t<.06?0:t<.14?1:t<.26?2:3;scene.nox.setTexture(key,frame).setOrigin(.5,325/350).setPosition(p.x,p.y).setFlipX(p.facing<0).setScale(.34*root.NoxMobileArt.factor(key)).setAlpha(1).setRotation(0).clearTint();return true;}
  function create(scene){
    const graphic=scene.add.graphics().setDepth(27);graphic.combatArt=true;
    const chalice=scene.add.image(0,0,"chalice.full").setOrigin(.5,.90625).setScale(.27*root.NoxMobileArt.factor("chalice.full")).setDepth(22).setVisible(false);chalice.combatArt=true;
    const bell=scene.add.image(0,0,"ability-bell-spirit").setDepth(27).setVisible(false);bell.combatArt=true;
    const crest=scene.add.image(0,0,"ability-bell-spirit").setDepth(23).setVisible(false);crest.combatArt=true;
    const water=scene.add.sprite(0,0,"parry-water",0).setDepth(27).setVisible(false);water.combatArt=true;
    scene.progressionArt={graphic,chalice,bell,crest,water,pulses:[]};
  }
  function clear(scene){const a=scene?.progressionArt;if(!a)return;a.pulses.length=0;a.graphic.clear();a.bell.setVisible(false);a.chalice.setVisible(false);a.crest.setVisible(false);a.water.setVisible(false);}
  function event(scene,s,e,reduced,toast){
    const a=scene?.progressionArt;if(!a)return;
    if(e.type==="parrySuccess"&&s.tower?.practice)toast("REBATIDO!  +15 sangue",1.2);
    if(e.type==="parryMiss"&&s.tower?.practice)toast("Fora do tempo — aguarde o próximo disparo.",1.1);
    if(e.type==="parrySuccess"||e.type==="doubleJump")a.pulses.push({kind:e.type,x:e.x,y:e.y,life:e.type==="doubleJump"?.56:.32,max:e.type==="doubleJump"?.56:.32});
    if(e.type==="abilityChaliceDrop")toast("Um cálice repousa onde o guardião caiu.",3);
    if(e.type==="abilityChalicePickup")toast("",0);
    if(e.type==="abilityAwaken"){
      const ability=info[e.ability];if(ability)toast(ability.name+" · "+ability.help,5.5);
      a.pulses.push({kind:e.ability==="parry"?"parrySuccess":"doubleJump",x:s.player.x,y:s.player.y-22,life:.44,max:.44});
    }
  }
  function render(scene,s,dt,reduced){
    const a=scene.progressionArt;if(!a)return;
    const p=s.player,g=a.graphic,q=s.abilityReward,ability=q&&info[q.ability];
    g.clear();a.chalice.setVisible(!!ability&&!s.abyss?.ending);a.crest.setVisible(false);a.bell.setVisible(false);
    if(ability&&!s.abyss?.ending){
      const rise=q.stage==="absorbing"?Math.min(1,q.time/.5)*32:0,claimed=q.stage==="claimed",cy=q.y-rise;
      a.chalice.setTexture(claimed?"chalice.empty":"chalice.full").setScale(.27*root.NoxMobileArt.factor(a.chalice.texture.key)).setPosition(q.x,cy).setTint(ability.tint).setAlpha(claimed?.80:1);
      if(!claimed){
        const pulse=reduced?1:.84+Math.sin(s.time*4)*.14;
        g.fillStyle(ability.color,.11*pulse);g.fillEllipse(q.x,cy-27,87,64);
        g.lineStyle(1.5,ability.color,.72*pulse);g.strokeEllipse(q.x,cy+1,49,9);
        if(q.ability==="doubleJump")a.crest.setPosition(q.x,cy-28).setDisplaySize(20,20).setAlpha(.89).setVisible(true);
        else {g.lineStyle(2,ability.color,.9);g.beginPath();g.arc(q.x,cy-31,7,-Math.PI*.15,Math.PI*1.1);g.strokePath();}
        if(q.stage==="absorbing"){g.lineStyle(1.8,ability.color,.55);g.lineBetween(q.x,cy-29,p.x,p.y-42);}
      }
    }
    a.water.setVisible(false);
    if(p.parryPoseTime>0&&!s.abyss?.ending&&s.mode==="playing"){
      const t=Math.max(0,.36-p.parryPoseTime),active=p.parryTime>0,frame=t<.06?0:t<.14?1:t<.26?2:3,dir=p.facing<0?-1:1;
      // Read as a flick of water from the wing, not a static circle.
      a.water.setTexture("parry-water",reduced?2:frame).setOrigin(dir>0?.12:.88,.74).setPosition(p.x-dir*13,p.y-13)
        .setDisplaySize(89,89).setFlipX(dir<0).setAlpha(active?.93:Math.min(.75,p.parryPoseTime/.12)).setVisible(true);
      if(active){const x=p.x,y=p.y-42;g.lineStyle(2.1,0x8abac3,.42);g.beginPath();g.arc(x,y,53,dir>0?Math.PI*.64:-Math.PI*.36,dir>0?Math.PI*1.30:Math.PI*.30);g.strokePath();}
      // Tiny water bubbles drift off the trailing wing; the crescent stays the main cue.
      for(let i=0;i<(reduced?2:4);i++){const age=t-i*.032;if(age<0)continue;const x=p.x-dir*(23+i*6+age*62),y=p.y-35-i*6-age*46,r=2.1+(i%3)*.55,alpha=Math.max(0,Math.min(1,age/.035))*(1-t/.4);g.fillStyle(0x6da6b1,.20*alpha);g.fillCircle(x,y,r);g.lineStyle(1,0xb0d6d9,.70*alpha);g.strokeCircle(x,y,r);g.fillStyle(0xe6f0e7,.85*alpha);g.fillCircle(x-.55,y-.85,Math.max(.7,r*.27));}
    }
    for(let i=a.pulses.length-1;i>=0;i--){
      const e=a.pulses[i];if(s.mode!=="paused")e.life-=Math.min(dt,.05);
      if(e.life<=0){a.pulses.splice(i,1);continue;}
      const t=1-e.life/e.max,alpha=Math.min(1,e.life/e.max*1.25),bell=e.kind==="doubleJump";
      if(bell){
        // A little bronze spirit bell hangs at the take-off point; the sound ripples downward.
        const appear=Math.min(1,.72+t*3.8),fade=Math.pow(1-t,.8),size=(35+8*Math.sin(Math.PI*t))*appear;
        a.bell.setPosition(e.x,e.y+9+t*20).setDisplaySize(size,size)
          .setRotation(reduced?0:Math.sin(t*19)*.23*fade).setAlpha(Math.min(1,fade*1.55)).setVisible(true);
        for(let j=0;j<(reduced?1:2);j++){
          const k=t-j*.16;if(k<0)continue;
          const w=17+k*41,y=e.y+18+k*22,op=(1-k)*.78*fade;
          g.lineStyle(2.1,0xd4b681,op);
          g.beginPath();g.moveTo(e.x-w,y-4);g.lineTo(e.x-w*.77,y+2);g.lineTo(e.x-w*.50,y+5);g.strokePath();
          g.beginPath();g.moveTo(e.x+w,y-4);g.lineTo(e.x+w*.77,y+2);g.lineTo(e.x+w*.50,y+5);g.strokePath();
        }
        if(!reduced)for(let j=0;j<4;j++){const k=t-j*.055;if(k<0)continue;
          const side=j%2?1:-1;g.fillStyle(j<2?0xe4c798:0xa58366,fade*.72);
          g.fillCircle(e.x+side*(12+k*33),e.y+11+k*30+(j>>1)*5,1.5*(1-k));}
      }
      else {for(let n=0;n<(reduced?5:9);n++){const angle=n*2.399+t*.5,rad=8+44*t;g.fillStyle(n%2?0x98d1d2:0xdbe8dd,alpha*.82);g.fillEllipse(e.x+Math.cos(angle)*rad,e.y+Math.sin(angle)*rad*.72,4+3*(1-t),2.5);}}
    }
  }
  let hudKey="";
  function hud(s){
    const p=s.player,mobile=document.body.classList.contains("mobile-selected"),key=[mobile,!!p.parryUnlocked,!!p.doubleJumpUnlocked,p.parryCooldown>0,!!p.airJumpUsed].join(":");
    if(key===hudKey)return;hudKey=key;
    const el=document.getElementById("ability-status"),parry=document.getElementById("parry-status"),jump=document.getElementById("double-jump-status");
    if(!el)return;
    el.hidden=!(p.parryUnlocked||p.doubleJumpUnlocked);
    parry.hidden=!p.parryUnlocked;jump.hidden=!p.doubleJumpUnlocked;
    parry.classList.toggle("on-cooldown",p.parryCooldown>0);
    jump.classList.toggle("on-cooldown",!!p.airJumpUsed);
    document.getElementById("parry-control").hidden=!p.parryUnlocked;
    document.getElementById("double-jump-control").hidden=!p.doubleJumpUnlocked;
    const tutorial=document.getElementById("tutorial-powers"),tips=[p.parryUnlocked?"C / LB — Contra-Maré: rebata projéteis no instante certo.":null,p.doubleJumpUnlocked?"Espaço / A no ar — Salto do Sino, uma vez por salto.":null].filter(Boolean).join("  ");
    tutorial.hidden=!tips;if(tutorial.textContent!==tips)tutorial.textContent=tips;
  }
  root.NoxProgression={preload,create,clear,event,pose,render,hud};
})(globalThis);
