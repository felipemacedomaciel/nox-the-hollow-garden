"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const Audio=require("../src/audio/scene-audio.js");
const base=path.join(__dirname,"../assets/audio");
test("trilhas originais independentes de todas as fases, chefes e perseguição",()=>{
 assert.equal(Audio.tracks.length,11);const bytes=Audio.tracks.map(n=>fs.readFileSync(path.join(base,Audio.trackPath(n))));
 for(const [i,b] of bytes.entries()){assert.equal(b.subarray(0,4).toString(),Audio.tracks[i]==="vesper"?"RIFF":"OggS");assert.ok(b.length>100000);}
 assert.equal(new Set(bytes.map(b=>require("node:crypto").createHash("sha256").update(b).digest("hex"))).size,11);
});
test("efeitos próprios para Nox, mobs, perigos e mecanismos",()=>{
 for(const type of ["jump","dash","footstep","land","hurt","stomp","bloodSpit","enemyWarning","enemyDeath","crabBell","abyssJet","abyssBreak","abyssSeal","checkpoint"])assert.ok(Audio.recipe(type,{region:"tower",creature:"guardian"}));
 assert.equal(Audio.creatureGroup("bell-bat","tower"),"bat");assert.equal(Audio.creatureGroup("skeleton","tower"),"bone");
 assert.notEqual(Audio.recipe("enemyWarning",{region:"tower",creature:"guardian"})[0],Audio.recipe("enemyWarning",{region:"lagoon",creature:"frog"})[0]);
 assert.ok(fs.readdirSync(path.join(base,"sfx")).length>=40);
});
test("ausência de WebAudio não impede jogar",()=>{const a=new Audio();assert.equal(a.unlock(),false);assert.doesNotThrow(()=>{a.play("jump");a.setMood("abyss");a.setActive(true);});});

test("Vesper has dedicated original music and distinct attack audio",()=>{
 const groups=new Set();for(const pattern of ["dash","combo","cross","feint","dive","wave","fan","wall","bones"]){const r=Audio.recipe("finalAttack",{pattern});assert.ok(r);groups.add(r[0]);const b=fs.readFileSync(path.join(base,Audio.sfxPath(r[0])));assert.equal(b.subarray(0,4).toString(),"RIFF");}assert.equal(groups.size,5);
 for(const name of ["finalIntro","finalRoar","finalPhase","finalShieldBreak","finalBoneImpact"]){const r=Audio.recipe(name);assert.ok(r);assert.equal(fs.readFileSync(path.join(base,Audio.sfxPath(r[0]))).subarray(0,4).toString(),"RIFF");}
});
