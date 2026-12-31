"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),M=require("../src/game/model.js"),S=require("../src/game/save.js");
function storage(){const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};}
test("save restores only safe checkpoints with correct powers and full resources",()=>{
 for(const [chapter,room] of [[1,0],[1,M.REST_ROOM],[1,M.CHECKPOINT_ROOM],[2,8],[3,12],[4,11]]){
  const a=S.make(M,chapter,room,123,"run-a"),s=S.restore(M,a),q=s.abyss||s.tower||s.lagoon||s;
  assert.equal(q.room,room);assert.equal(s.campaign,true);assert.equal(s.player.hp,M.C.playerHP);assert.equal(s.player.blood,100);assert.equal(s.player.bloodUnlocked,chapter>=2);assert.equal(s.player.parryUnlocked,chapter>=3);assert.equal(s.player.doubleJumpUnlocked,chapter>=4);assert.equal(s.mode,"title");
 }
 assert.equal(S.make(M,2,9),null);assert.equal(S.make(M,4,12),null);assert.equal(S.restore(M,{version:999}),null);assert.equal(S.restore(M,S.make(M,4,11,123,"complete",true)),null);
});
test("local storage isolates devices and does not rewind a newer checkpoint",()=>{
 const a=storage(),b=storage();assert.equal(S.read(M,a),null);let first=S.make(M,1,0,5,"one");assert.equal(S.write(M,a,first).status,"saved");assert.equal(S.read(M,b),null);
 const later=S.make(M,2,5,100,"one");S.write(M,a,later);S.write(M,a,first);assert.equal(S.read(M,a).roomName,M.LAGOON.ROOMS[5].name);assert.equal(S.read(M,a).elapsed,100);
 const newRun=S.make(M,1,0,0,"two");assert.equal(S.write(M,a,newRun).status,"conflict");assert.equal(S.write(M,a,newRun,"one").status,"saved");assert.equal(S.write(M,a,later).status,"conflict");assert.equal(S.read(M,a).id,"two");
 assert.equal(S.write(M,{getItem(){throw Error()},setItem(){throw Error()}},first).status,"unavailable");
});
test("boss rewards and actual checkpoints are save milestones, but ordinary rooms are not",()=>{
 const s=M.createMission();assert.deepEqual(S.point(M,s),{chapter:1,room:0});
 assert.deepEqual(S.milestone(M,s,{type:"bloodAwaken"}),{chapter:2,room:0});assert.deepEqual(S.milestone(M,s,{type:"abilityAwaken",ability:"parry"}),{chapter:3,room:0});assert.deepEqual(S.milestone(M,s,{type:"abilityAwaken",ability:"doubleJump"}),{chapter:4,room:0});
 assert.equal(S.milestone(M,M.teleport(4,10),{type:"abyssRoom"}),null);assert.equal(S.milestone(M,{campaign:false},{type:"won"}),null);
});

test("revisita é liberada apenas pela conclusão válida e permanece após novo jogo",()=>{
 const a=storage(),b=storage(),incomplete=S.make(M,4,11,900,"run"),complete=S.make(M,4,11,1000,"run",true);
 assert.equal(S.roomsUnlocked(M,a,incomplete),false);
 assert.equal(S.unlockRooms(M,a,incomplete),false);
 assert.equal(S.unlockRooms(M,a,complete),true);
 assert.equal(S.roomsUnlocked(M,b,complete),true); // existing completed save migrates
 assert.equal(S.roomsUnlocked(M,a,S.make(M,1,0,0,"new")),true);
 assert.equal(S.roomsUnlocked(M,b,null),false);
});
