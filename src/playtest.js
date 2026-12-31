(function(root) {
  "use strict";
  const EVENTS = {hurt:"damage",lost:"deaths",enemyDeath:"defeated",enemyStomp:"meleeHits",stomp:"bossHits",bloodSpit:"bloodShots",bloodHit:"bloodHits",bloodGuardBreak:"bloodGuards",parry:"parryAttempts",parrySuccess:"parries",parryGuardBreak:"parryGuards",doubleJump:"doubleJumps",dash:"dashes",enemyGuard:"blockedHits",echoSolved:"echoMechanisms",waterRescue:"rescues",abyssFall:"falls",towerFall:"falls"};
  const area = s => s.abyss ? [4,s.abyss.room] : s.tower ? [3,s.tower.room] : s.lagoon ? [2,s.lagoon.room] : [1,s.room||0];
  function create() {
    let ticks=0,rooms={},events={},retries=0,completed=false,invalid=false,previous="",stepsSinceSave=0;
    function increment(target,key){target[key]=(target[key]||0)+1;}
    function current(s){const [phase,room]=area(s),id=phase+":"+(room+1);return {id,row:rooms[id]||=( {phase,room:room+1,ticks:0,visits:0,events:{}} )};}
    function retry(s){if(!ticks||invalid||completed)return;retries++;increment(current(s).row.events,"retries");previous="";}
    function step(s,modeBefore){
      if(invalid||completed||!s.campaign||!["playing","dying"].includes(modeBefore))return;
      const {id,row}=current(s);if(id!==previous){row.visits++;previous=id;}
      ticks++;row.ticks++;
      for(const event of s.events||[]){const key=EVENTS[event.type];if(!key)continue;increment(events,key);increment(row.events,key);}
      if(s.mode==="won"&&s.abyss?.ending?.done)completed=true;
      stepsSinceSave++;
    }
    function snapshot(){return {version:1,completed,invalid,activeSeconds:Math.round(ticks/120),retries,counts:{...events},rooms:Object.values(rooms).sort((a,b)=>a.phase-b.phase||a.room-b.room).map(({ticks,...r})=>({...r,activeSeconds:Math.round(ticks/120),events:{...r.events}}))};}
    function reset(){ticks=0;rooms={};events={};retries=0;completed=false;invalid=false;previous="";stepsSinceSave=0;}
    function persist(storage,force=false){if(!force&&stepsSinceSave<3600)return;stepsSinceSave=0;try{storage.setItem("nox.playtest.last",JSON.stringify(snapshot()));}catch{}}
    return {step,retry,reset,snapshot,persist,invalidate(){invalid=true;},get started(){return ticks>0;},get completed(){return completed;}};
  }
  const api={create,area}; if(typeof module==="object"&&module.exports)module.exports=api;else root.NoxPlaytest=api;
})(globalThis);
