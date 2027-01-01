"use strict";
// Portable input-only model recorder. Browser tests independently play the
// recorded input with real keyboard and touch handlers, and inspect rendering.
const fs=require("node:fs"),crypto=require("node:crypto"),path=require("node:path"),root=path.resolve(__dirname,"..");process.chdir(root);
const M=require(path.join(root,"src/game/model.js")),garden=require(path.join(root,"tests/helpers/mission-controller.cjs")),flower=require(path.join(root,"tests/helpers/controller.cjs")),volcano=require(path.join(root,"tests/helpers/abyss-driver.cjs")),routes=require(path.join(root,"tests/helpers/route-2-3.json")),duel=require(path.join(root,"tests/helpers/final-duel-driver.cjs"));
const s=M.createMission();M.start(s);
const visited=new Set(),runs=[],counts={};let held=0,keys=0,ticks=0;
const clearEvents=new Set(["waterRescue","bossReady","axoloteReady","chaliceDrop","chalicePickup","bloodAwaken"]);
const random=Math.random;
function step(input){
 const q=s.abyss||s.tower||s.lagoon||s,stage=s.abyss?4:s.tower?3:s.lagoon?2:1;
 if(!["playing","dying"].includes(s.mode))throw Error("Interrupted "+stage+"/"+q.room+" "+s.mode+" HP "+s.player.hp);
 const loc=stage+"/"+q.room;if(!visited.has(loc)){visited.add(loc);if(stage===1)console.log(loc,"HP",s.player.hp,"kills",s.kills);}
 const next=(input.axis<0?1:input.axis>0?2:0)|((input.jump||input.jumpPressed||stage<4&&(held&4)&&s.player.vy<0)?4:0)|((input.dash||input.dashPressed)?8:0)|((input.shoot||input.shootPressed)?16:0)|((input.parry||input.parryPressed)?32:0)|(input.dropPressed?64:0);
 const up=held&~next,down=next&~held;keys=(keys&~up)|down;held=next;
 const filtered={axis:Number(!!(keys&2))-Number(!!(keys&1)),jumpPressed:!!(down&4),jumpReleased:!!(up&4),dashPressed:!!(down&8),dropPressed:!!(down&64),shootPressed:!!(down&16),parryPressed:!!(down&32)};
 const last=runs.at(-1);if(last&&last[0]===next)last[1]++;else runs.push([next,1]);ticks++;
 const crab=s.tower?.crab;if(crab?.action==="idle"&&crab.timer<=1/120)Math.random=()=>(crab.cycle*.373+.143)%1;
 M.step(s,filtered,1/120);Math.random=random;
 for(const e of s.events){counts[e.type]=(counts[e.type]||0)+1;if(clearEvents.has(e.type))held=0;if(clearEvents.has(e.type)||e.type==="bossEntrance"||e.type==="finalReunion"){keys=0;s.player.jumpBuffer=0;}}
}
for(let i=0;!s.lagoon&&i<36000;i++){const p=s.player;step(p.bloodUnlocked?{axis:1}:s.reward?{axis:Math.abs(s.reward.x-p.x)>8?Math.sign(s.reward.x-p.x):0,dropPressed:p.grounded&&p.y<M.C.ground}:M.inBossRoom(s)?flower(s):garden(s));}
if(!s.lagoon)throw Error("Estufa "+s.room);
console.log("Estufa passed", ticks, s.player.hp, s.kills);
if(process.argv.includes("--stage1"))process.exit(0);
for(const [chapter,rooms] of routes.entries())for(const [index,route] of rooms.entries()){
 let q=chapter?s.tower:s.lagoon;if(q?.room!==index)throw Error("Entrada "+chapter+"/"+index);
 for(const code of route){if(s.lagoon!==q&&s.tower!==q)break;
  const n="L.RJUK<=>AXBvVw".indexOf(code),axis=n%3-1,action=Math.floor(n/3);
  for(let tick=0;tick<20;tick++){const p=s.player,parry=!!s.tower&&p.parryCooldown<=0&&q.shots.some(z=>z.resonant&&!z.reflected&&Math.hypot((z.x-p.x)/58,(z.y-(p.y-42))/57)<1.5);
   step(tick?{axis,parryPressed:parry}:{axis,jumpPressed:action===1,dashPressed:action===2,shootPressed:action===3,dropPressed:action===4,parryPressed:parry});
   if(s.lagoon!==q&&s.tower!==q){if(chapter&&s.tower?.room===index)q=s.tower;break;}
  }
 }
 if(s.tower===q&&q.echo)for(let t=0;t<600&&s.tower===q;t++){const incoming=q.shots.some(z=>z.echo&&!z.reflected&&Math.abs(z.x-s.player.x)<80);step({axis:1,parryPressed:incoming});}
 if((s.lagoon===q&&q.axolote?.action==="defeated")||(s.tower===q&&q.crab?.complete)){
  for(let i=0;i<600&&(s.lagoon===q||s.tower===q);i++){const r=s.abilityReward;step(r&&r.stage!=="claimed"?{axis:r.stage==="absorbing"?0:Math.abs(r.x-s.player.x)>8?Math.sign(r.x-s.player.x):0,dropPressed:!!s.tower&&r.stage==="available"&&s.player.grounded&&s.player.y<r.y}:{axis:1});}
 }
 if(s.lagoon===q||s.tower===q)throw Error("Saída bloqueada "+(chapter+2)+"/"+index+" "+JSON.stringify({x:s.player.x,y:s.player.y,hp:s.player.hp,mobs:q.mobs.map(e=>e.hp)}));
}
const driver=volcano(s,M,step);for(let i=0;i<M.ABYSS.ROOMS.length;i++)driver.room(i);const final=driver.result(),victory=duel(s,M,step,50000),reunion=s.abyss.ending?.done;
console.log({ticks,rooms:visited.size,final,victory,reunion,counts});
if(visited.size!==61||!reunion||!victory.defeated||s.mode!=="won")throw Error("Replay failed");
const files=["src/game/model.js","src/game/lagoon.js","src/game/tower.js","src/game/abyss.js","src/game/crab.js"];
const hashes=Object.fromEntries(files.map(f=>[f,crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")]));
if(process.argv.includes("--write"))fs.writeFileSync("assets/replay/campaign.json",JSON.stringify({version:2,fps:120,ticks,runs,rooms:visited.size,victory:true,reunion:true,counts,hashes}));
