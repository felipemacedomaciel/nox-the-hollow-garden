(function(root){
  "use strict";
  const KEY="nox.campaign.save.v1",ROOMS_KEY="nox.campaign.roomsUnlocked.v1",VERSION=1;
  const chapters=["Estufa","Gruta Fúngica","Campanário dos Ecos","Abismo Carmesim"];
  const rooms=(M,chapter)=>[M.ROOMS,M.LAGOON.ROOMS,M.TOWER.ROOMS,M.ABYSS.ROOMS][chapter-1];
  function safe(M,chapter,room){const list=rooms(M,chapter);return !!list&&Number.isInteger(room)&&!!list[room]&&(room===0||(chapter===1?[M.REST_ROOM,M.CHECKPOINT_ROOM].includes(room):!!list[room].checkpoint));}
  function validate(M,data){
    if(!data||data.version!==VERSION||!Number.isInteger(data.chapter)||data.chapter<1||data.chapter>4||typeof data.id!=="string"||!data.id||data.id.length>100||typeof data.roomName!=="string"||!Number.isFinite(data.elapsed)||data.elapsed<0)return null;
    const list=rooms(M,data.chapter),room=list.findIndex(r=>r.name===data.roomName);
    if(!safe(M,data.chapter,room)||!Number.isFinite(data.updatedAt))return null;
    return {version:VERSION,id:data.id,chapter:data.chapter,room,roomName:list[room].name,elapsed:Math.round(Math.min(data.elapsed,1e9)),updatedAt:data.updatedAt,completed:data.completed===true&&data.chapter===4};
  }
  function read(M,storage){try{return validate(M,JSON.parse(storage.getItem(KEY)||"null"));}catch{return null;}}
  function make(M,chapter,room,elapsed=0,id=null,completed=false){
    if(!safe(M,chapter,room))return null;
    id=id||(root.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));
    return validate(M,{version:VERSION,id,chapter,room,roomName:rooms(M,chapter)[room].name,elapsed,updatedAt:Date.now(),completed});
  }
  function roomsUnlocked(M,storage,record=null){
    if(validate(M,record)?.completed)return true;
    try{return storage?.getItem(ROOMS_KEY)==="1";}catch{return false;}
  }
  function unlockRooms(M,storage,record){
    if(!validate(M,record)?.completed)return false;
    try{storage?.setItem(ROOMS_KEY,"1");return true;}catch{return false;}
  }
  function rank(s){return (s.completed?10:0)+s.chapter*1000+s.room;}
  function write(M,storage,record,replaceId=null){
    const candidate=validate(M,record);if(!candidate)return {status:"invalid",record:null};
    try{
      const existing=read(M,storage);
      if(existing&&existing.id!==candidate.id&&existing.id!==replaceId)return {status:"conflict",record:existing};
      // Two open tabs sharing the same journey cannot roll its safe point back.
      const latest=existing&&existing.id===candidate.id&&rank(existing)>rank(candidate)?existing:candidate;
      const merged={...latest,elapsed:Math.max(candidate.elapsed,existing?.id===candidate.id?existing.elapsed:0),updatedAt:Date.now()};
      if(existing&&existing.id===merged.id&&existing.chapter===merged.chapter&&existing.room===merged.room&&existing.completed===merged.completed&&existing.elapsed===merged.elapsed)return {status:"saved",record:existing};
      storage.setItem(KEY,JSON.stringify(merged));return {status:"saved",record:merged};
    }catch{return {status:"unavailable",record:candidate};}
  }
  function restore(M,data){
    const a=validate(M,data);if(!a||a.completed)return null;
    const s=a.chapter===1?M.createMission(a.room===M.CHECKPOINT_ROOM,a.room===M.REST_ROOM):M.teleport(a.chapter,a.room);
    s.campaign=true;s.rewards=true;s.events=[];
    if(a.chapter===2&&a.room===0)s.bloodLessonStart=s.time;
    return s;
  }
  function point(M,s){const chapter=s.abyss?4:s.tower?3:s.lagoon?2:1,room=(s.abyss||s.tower||s.lagoon||s).room;return safe(M,chapter,room)?{chapter,room}:null;}
  function milestone(M,s,event){
    if(!s.campaign)return null;
    if(event.type==="bloodAwaken")return {chapter:2,room:0};
    if(event.type==="abilityAwaken")return {chapter:event.ability==="parry"?3:4,room:0};
    if(["room","lagoonRoom","towerRoom","abyssRoom","checkpoint","rest","lagoonCheckpoint","towerCheckpoint"].includes(event.type))return point(M,s);
    if(event.type==="won"&&s.abyss?.ending?.done){const room=s.abyssCheckpoint??0;return safe(M,4,room)?{chapter:4,room,completed:true}:null;}
    return null;
  }
  function summary(data){if(!data)return "";const min=Math.floor(data.elapsed/60),sec=data.elapsed%60;return `${data.completed?"Jornada concluída":chapters[data.chapter-1]+" · "+data.roomName} · ${min}m${sec?" "+String(sec).padStart(2,"0")+"s":""}`;}
  const api={KEY,ROOMS_KEY,VERSION,validate,read,make,write,restore,point,milestone,summary,roomsUnlocked,unlockRooms};
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NoxSave=api;
})(globalThis);
