const {test,expect} = require("@playwright/test");
const mission=require("../helpers/mission-controller.cjs");
const boss=require("../helpers/controller.cjs");
const abyss=require("../helpers/abyss-driver.cjs");
const routes=require("../helpers/route-2-3.json");

test("Campanha contínua do menu até o reencontro pelas 61 salas, só por comandos", async ({page}) => {
  test.setTimeout(180000);
  const errors=[];
  page.on("pageerror", e=>errors.push(e.message));
  await page.goto("/?test=1");
  await page.locator("#play:enabled").click();
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  const results=await page.evaluate(({mission,boss,abyss,routes,duel})=>{
    const t=window.__NOX_TEST__,M=window.NoxModel,s=t.state,scene=t.game.scene.scenes[0];
    const navigation=new WeakMap();
    const garden=eval("("+mission+")"), flower=eval("("+boss+")"), volcano=eval("("+abyss+")");
    const held=new Set(), visited=new Set(), counts={}, kinds=new Set(), poses=new Set();
    let ticks=0, checks=0;
    // Sample real animation states on the route, including moving cameras.
    // Compare the collision center in world space with the displayed sprite.
    function inspect(q,stage){
      scene.update(0,0);
      const images=s.abyss?scene.abyssArt.mobImages:s.tower?scene.towerArt.mobImages:
        s.lagoon?scene.lagoonArt.mobs:scene.enemyImages;
      for(const [i,e] of (q.mobs||s.enemies).entries()){
        const im=images[i];
        if(!e.hp||!im?.visible)continue;
        const h=s.abyss?M.ABYSS.height(e):s.tower?M.TOWER.height(e):
          s.lagoon?M.LAGOON.mobHeight(e):M.ENEMIES[e.kind].head;
        const cx=e.x+scene.worldLayer.x,cy=e.y-h/2+scene.worldLayer.y;
        if(cx<0||cx>1440||cy<0||cy>810)continue;
        if(!im.getBounds().contains(cx,cy)||im.texture.key==="__MISSING")
          throw Error("Sprite "+stage+"/"+q.room+" "+e.kind+" "+e.action+" "+im.texture.key);
        kinds.add(e.kind);
        poses.add(e.kind+"/"+im.texture.key+"/"+im.frame.name);
        checks++;
      }
      if(scene.worldLayer.list.some(o=>o.visible&&o.texture?.key==="__MISSING"))
        throw Error("Textura ausente "+stage+"/"+q.room);
    }
    const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
    function step(input){
      const q=s.abyss||s.tower||s.lagoon||s, stage=s.abyss?4:s.tower?3:s.lagoon?2:1;
      if(s.mode!=="playing"&&s.mode!=="dying")throw Error("Partida interrompida "+stage+"/"+q.room+" "+s.mode);
      const location=stage+"/"+q.room;
      if(++ticks%16===0||!visited.has(location)){visited.add(location);inspect(q,stage);}
      const next=new Set();
      if(input.axis)next.add(input.axis>0?"ArrowRight":"ArrowLeft");
      if(input.jump||input.jumpPressed||(stage<4&&held.has("Space")&&s.player.vy<0))next.add("Space");
      if(input.dash||input.dashPressed)next.add("ShiftLeft");
      if(input.shoot||input.shootPressed)next.add("KeyX");if(input.parry||input.parryPressed)next.add("KeyC");
      if(input.dropPressed)next.add("ArrowDown");
      for(const code of held)if(!next.has(code)){key("keyup",code);held.delete(code);}
      for(const code of next)if(!held.has(code)){key("keydown",code);held.add(code);}
      // Seed only the instant when the crab chooses its attack. Phaser also
      // uses randomness to generate unique IDs for its text textures.
      const crab=s.tower?.crab;
      if(crab?.action==="idle" && crab.timer<=1/120) Math.random=()=>(crab.cycle*.373+.143)%1;
      t.advanceKeyboard();
      Math.random=random;
      for(const e of s.events) {
        counts[e.type]=(counts[e.type]||0)+1;
        if(["waterRescue","bossReady","axoloteReady","chaliceDrop","chalicePickup","bloodAwaken"].includes(e.type))held.clear();
      }
    }
    const random=Math.random;
    t.game.loop.sleep();
    try {
      for(let i=0;!s.lagoon&&i<36000;i++){
        const p=s.player;
        step(p.bloodUnlocked?{axis:1}:s.reward?{
          axis:Math.abs(s.reward.x-p.x)>8?Math.sign(s.reward.x-p.x):0,
          dropPressed:p.grounded&&p.y<M.C.ground
        }:M.inBossRoom(s)?flower(s):garden(s));
      }
      if(!s.lagoon)throw Error("Estufa "+s.room);
      // Each triplet is left / neutral / right. Groups select movement, jump,
      // dash, blood, or drop. Hold the axis for 20 physics ticks or until exit.
      for(const [chapter,rooms] of routes.entries())for(const [index,route] of rooms.entries()){
        let q=chapter?s.tower:s.lagoon;
        if(q?.room!==index)throw Error("Entrada "+chapter+"/"+index);
        for(const code of route){
          if(s.lagoon!==q&&s.tower!==q)break;
          const n="L.RJUK<=>AXBvVw".indexOf(code),axis=n%3-1,action=Math.floor(n/3);
          for(let tick=0;tick<20;tick++){
            const p=s.player;
            const parry=!!s.tower&&p.parryCooldown<=0&&q.shots.some(z=>z.resonant&&!z.reflected&&Math.hypot((z.x-p.x)/58,(z.y-(p.y-42))/57)<1.5);
            step(tick?{axis,parryPressed:parry}:{axis,jumpPressed:action===1,dashPressed:action===2,shootPressed:action===3,dropPressed:action===4,parryPressed:parry});
            if(s.lagoon!==q&&s.tower!==q){
              // A tower fall reloads the same floor. Resume play at the spawn.
              if(chapter && s.tower?.room===index)q=s.tower;
              break;
            }
          }
        }
        if(s.tower===q && q.echo){
          for(let t=0;t<600&&s.tower===q;t++){
            const incoming=q.shots.some(z=>z.echo&&!z.reflected&&Math.abs(z.x-s.player.x)<80);
            step({axis:1,parryPressed:incoming});
          }
        }
        // A defeated guardian now leaves a real, required chalice. Finish the
        // reward ceremony and then walk through the same exit, without teleporting.
        if((s.lagoon===q&&q.axolote?.action==="defeated")||(s.tower===q&&q.crab?.complete)){
          for(let tick=0;tick<600&&(s.lagoon===q||s.tower===q);tick++){
            const reward=s.abilityReward;
            step(reward&&reward.stage!=="claimed"?{axis:reward.stage==="absorbing"?0:Math.abs(reward.x-s.player.x)>8?Math.sign(reward.x-s.player.x):0,dropPressed:!!s.tower&&reward.stage==="available"&&s.player.grounded&&s.player.y<reward.y}:{axis:1});
          }
        }
        if(s.lagoon===q||s.tower===q)throw Error("Saída bloqueada "+(chapter+2)+"/"+index+" "+JSON.stringify({x:s.player.x,y:s.player.y,hp:s.player.hp,mobs:q.mobs.map(e=>e.hp)}));
      }
      Math.random=random;
      const driver=volcano(s,M,step);
      for(let i=0;i<M.ABYSS.ROOMS.length;i++)driver.room(i);
      scene.update(0,0);
      const final=driver.result();
      const victory=eval("("+duel+")")(s,M,step,50000);
      scene.update(0,0);
      return {rooms:visited.size,checks,kinds:[...kinds],poses:poses.size,counts,final,victory,reunion:s.abyss.ending?.done};
    } finally {
      Math.random=random;
      for(const code of held)key("keyup",code);
      t.game.loop.wake();
    }
  },{mission:mission.toString(),boss:boss.toString(),abyss:abyss.toString(),routes,duel:require("../helpers/final-duel-driver.cjs").toString()});
  console.log(JSON.stringify(results));
  expect(results.rooms).toBe(61);
  expect(results.kinds.length).toBe(29);
  expect(results.final).toMatchObject({room:12,complete:true,mode:"playing",defeated:29});
  expect(results.counts).toMatchObject({waterValve:6,echoSolved:4,lagoonBubbleProgress:4,axoloteEnrage:1,towerCrabVictory:1,abilityChaliceDrop:2,abilityAwaken:2});
  expect(results.counts.bloodGuardBreak).toBeGreaterThanOrEqual(5);
  expect(results.counts.parryGuardBreak).toBeGreaterThanOrEqual(7);
  expect(results.counts.parrySuccess).toBeGreaterThanOrEqual(11);
  expect(results.victory).toMatchObject({mode:"won",bossHP:0,defeated:true,phase2:true,phase3:true});
  expect(results.reunion).toBe(true);
  expect(results.final.doubles).toBeGreaterThanOrEqual(8);
  expect(errors).toEqual([]);
});
