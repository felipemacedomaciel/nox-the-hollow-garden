"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const Audio=require("../src/audio/scene-audio.js"),base=path.resolve(__dirname,"../assets/audio");
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
function wav(name){const b=fs.readFileSync(path.join(base,name));assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");const ch=b.readUInt16LE(22),sr=b.readUInt32LE(24),bits=b.readUInt16LE(34),n=(b.length-44)/2;assert.equal(bits,16);let sum=0,peak=0,count=0;for(let i=44;i<b.length;i+=8){const v=b.readInt16LE(i)/32768;sum+=v*v;peak=Math.max(peak,Math.abs(v));count++;}return {ch,sr,duration:n/ch/sr,rms:Math.sqrt(sum/count),peak,hash:hash(b)};}
test("Audio V4: every original base remains independent and each authored alternate is a distinct bounded stereo movement",()=>{
 assert.equal(Audio.tracks.length,11);
 assert.equal(Audio.variationTracks.length,9);
 const hashes=new Set();
 for(const mood of Audio.variationTracks){const a=wav(Audio.trackPath(mood,true));assert.equal(a.ch,2);assert.equal(a.sr,22050);assert.ok(a.duration>40&&a.duration<85,mood);assert.ok(a.rms>=.065&&a.rms<=.135,mood);assert.ok(a.peak<.80,mood);assert.ok(!hashes.has(a.hash));hashes.add(a.hash);assert.notEqual(Audio.trackPath(mood,true),Audio.trackPath(mood));assert.ok(fs.existsSync(path.join(base,Audio.trackPath(mood))));}
 assert.equal(Audio.trackPath("vesper"),"music/vesper.wav");assert.equal(Audio.trackPath("menu",true),"music/menu.ogg");
});
test("Audio V4: 21 original combat cues cover contact, shield, blood, harm, death and spores without clipping",()=>{
 const families=["combat-stomp","combat-clash","combat-blood","combat-hurt","combat-break","combat-death","combat-spore"],hashes=new Set();
 for(const f of families){assert.equal(Audio.variants[f],3);for(let i=1;i<=3;i++){const a=wav(Audio.sfxPath(f+"-"+i));assert.equal(a.ch,1);assert.ok(a.duration>=.2&&a.duration<=.5);assert.ok(a.rms>.025&&a.peak<=.70);assert.ok(!hashes.has(a.hash));hashes.add(a.hash);}}
 const groups=["stomp","guard","bloodHit","hurt","bloodGuardBreak","enemyDeath","sporeImpact"].map(x=>Audio.recipe(x)[0]);assert.equal(new Set(groups).size,7);
 assert.equal(Audio.recipe("doubleJump")[0],"ability-bell");assert.equal(Audio.mix.music,.147);assert.equal(Audio.mix.effects,.4875);assert.equal(Audio.mix.master,.572);
});
test("Audio V4: alternate only prefetches the next movement of the current active region, and waits for natural loop end",()=>{
 const a=new Audio();a.enabled=true;a.active=true;a.context={currentTime:50};a.mood="lagoon";a._moodTrack="lagoon";a._playing={path:"music/lagoon.ogg"};a._nextVariationAt=55;a._musicVariation=0;let prefetch=[],rotate=0;a._buffer=p=>{prefetch.push(p);return Promise.resolve({})};a._scheduleMood=(r)=>{if(r)rotate++};
 a._maybeRotate();a._maybeRotate();assert.deepEqual(prefetch,["music/lagoon-variation.wav"]);assert.equal(rotate,0);
 a.context.currentTime=54.65;a._maybeRotate();assert.equal(rotate,1);
 a.active=false;a._maybeRotate();assert.equal(rotate,1);
 a.active=true;a.mood="tower";a._maybeRotate();assert.equal(rotate,1);
});
