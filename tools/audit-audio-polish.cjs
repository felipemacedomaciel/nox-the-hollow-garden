const {chromium}=require("playwright"),{createServer}=require("./serve.cjs"),assert=require("node:assert/strict");
(async()=>{
 const server=createServer();await new Promise((res,rej)=>{server.on("error",rej);server.listen(0,"127.0.0.1",res)});const base="http://127.0.0.1:"+server.address().port;
 let browser;try{
  browser=await chromium.launch({headless:true,executablePath:require("node:fs").existsSync("C:/Program Files/Google/Chrome/Application/chrome.exe")?"C:/Program Files/Google/Chrome/Application/chrome.exe":undefined,args:["--autoplay-policy=no-user-gesture-required"]});
  const page=await browser.newPage({viewport:{width:1440,height:1080}}),errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(r.url().includes("/assets/audio/"))requests.push(r.url())});
  async function open(path,normal=false){await page.goto(base+path);await page.waitForFunction(()=>!document.querySelector("#play").disabled);await page.locator("#play").click();if(normal){await page.locator("#tutorial-start").click();await page.locator("#opening-skip").click()}await page.waitForFunction(()=>window.__NOX_TEST__.state.mode==="playing"&&window.__NOX_TEST__.sound.context?.state==="running");}
  await open("/?test=1",true);await page.waitForFunction(()=>window.__NOX_TEST__.sound._moodTrack==="garden",{},{timeout:15000});assert(!requests.some(x=>x.includes("-variation.wav")));console.log("normal entry: garden Ogg, no alternate prefetched");
  await open("/?lagoon=1&test=1");await page.waitForFunction(()=>window.__NOX_TEST__.sound._moodTrack==="lagoon",{},{timeout:15000});
  await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;let an=a.context.createAnalyser();an.fftSize=1024;a.music.connect(an);window.scoreRms=()=>{const x=new Float32Array(an.fftSize);an.getFloatTimeDomainData(x);return Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)};a._nextVariationAt=a.context.currentTime+.25;a.setMood(a.mood)});
  await page.waitForFunction(()=>window.__NOX_TEST__.sound._playing?.variation===1,{},{timeout:18000});await page.waitForFunction(()=>window.scoreRms()>.002,{},{timeout:12000});
  const alt=await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;return {path:a._playing.path,duration:a._playing.source.buffer.duration,loop:a._playing.source.loop,moods:[...a._buffers.keys()].filter(x=>x.startsWith("music/")).length,rms:window.scoreRms()}});assert.equal(alt.path,"music/lagoon-variation.wav");assert(alt.duration>40&&alt.loop&&alt.moods<=2&&alt.rms>.002);console.log("alternate audible PCM",JSON.stringify(alt));
  await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;a._nextVariationAt=a.context.currentTime+.1;a.setMood(a.mood)});await page.waitForFunction(()=>window.__NOX_TEST__.sound._playing?.path==="music/lagoon.ogg");assert.equal(requests.filter(x=>x.includes("-variation.wav")&&!x.includes("lagoon-variation")).length,0);console.log("rotates back to original; no other alternative fetched");
  // Simulate a missing second movement; the current native source must survive.
  const fp=await browser.newPage();await fp.route("**/tower-variation.wav",r=>r.fulfill({status:404,body:"test unavailable"}));await fp.goto(base+"/?tower=1&test=1");await fp.waitForFunction(()=>!document.querySelector("#play").disabled);await fp.locator("#play").click();await fp.waitForFunction(()=>window.__NOX_TEST__.sound._moodTrack==="tower");
  await fp.evaluate(()=>{const a=window.__NOX_TEST__.sound;window.kept=a._playing.source;a._nextVariationAt=a.context.currentTime+.1;a.setMood(a.mood)});
  await fp.waitForFunction(()=>{const a=window.__NOX_TEST__.sound;return a._fetchFailures.has("music/tower-variation.wav")&&!a._pendingMood});
  const kept=await fp.evaluate(()=>{const a=window.__NOX_TEST__.sound;return a._playing.source===window.kept&&a._playing.source.loop&&a._moodTrack==="tower"&&a._nextVariationAt>a.context.currentTime});assert(kept);await fp.close();console.log("missing second movement: base source continues");
  await open("/?abyss=1&test=1");await page.waitForFunction(()=>window.__NOX_TEST__.sound._moodTrack==="abyss");
  // Verify independent priority output signal and a real controlled collision through the game model.
  const before=await page.evaluate(async()=>{const t=window.__NOX_TEST__,a=t.sound,an=a.context.createAnalyser();an.fftSize=512;a.priorityEffects.connect(an);window.hitRms=()=>{const x=new Float32Array(an.fftSize);an.getFloatTimeDomainData(x);return Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)};
    await Promise.all(["combat-hurt","combat-stomp","combat-clash","combat-blood","combat-break"].flatMap(g=>[1,2,3].map(i=>a._buffer("sfx/"+g+"-"+i+".wav"))));
    return {played:a._played,hits:t.state.hits};});
  await page.evaluate(()=>{const t=window.__NOX_TEST__,s=t.state,p=s.player;t.game.loop.sleep();p.invulnerable=0;p.parryTime=0;s.abyss.shots.push({kind:"ember",x:p.x,y:p.y-42,vx:0,vy:0,life:1,age:0});t.advanceKeyboard(2);t.game.loop.wake()});
  await page.waitForFunction(n=>window.__NOX_TEST__.state.hits>n,before.hits,{timeout:5000});await page.waitForFunction(n=>window.__NOX_TEST__.sound._played>n&&window.__NOX_TEST__.sound._cooldowns.has("combat-hurt"),before.played,{timeout:5000});
  console.log("actual collision: hurt cue played");
  const cues=[];
  for(const [event,group] of [["enemyStomp","combat-stomp"],["guard","combat-clash"],["bloodHit","combat-blood"],["bloodGuardBreak","combat-break"]]){
    const prev=await page.evaluate(()=>window.__NOX_TEST__.sound._played);
    await page.evaluate(e=>window.__NOX_TEST__.sound.play(e,{distance:0,pan:0,region:"abyss"}),event);
    await page.waitForFunction(n=>window.__NOX_TEST__.sound._played>n,prev,{timeout:3000});
    await page.waitForFunction(()=>window.hitRms()>.001,{},{timeout:3000});
    const result=await page.evaluate(g=>{const a=window.__NOX_TEST__.sound;return {group:g,route:[...a._voices].some(v=>[1,2,3].some(i=>v.buffer===a._buffers.get("sfx/"+g+"-"+i+".wav"))),rms:window.hitRms()}},group);
    assert(result.route);cues.push(result);await page.waitForTimeout(420);
  }
  console.log("distinct priority cue PCM",JSON.stringify(cues));
  // Actual second keyboard jump confirms the bell path still honors the quieter gain and slider values.
  await page.keyboard.down("Space");await page.waitForTimeout(240);await page.keyboard.up("Space");await page.waitForTimeout(40);await page.keyboard.press("Space");
  await page.waitForFunction(()=>window.__NOX_TEST__.sound._bellPlays>0,{},{timeout:5000});
  const mix=await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;return {master:a.masterVolume,music:a.musicVolume,effects:a.effectsVolume,bellPlays:a._bellPlays,buses:[a.master.gain.value,a.music.gain.value,a.effects.gain.value,a.priorityEffects.gain.value]}});
  assert.equal(mix.master,.65);assert.equal(mix.music,.35);assert.equal(mix.effects,.65);assert(mix.bellPlays>0);assert.deepEqual(errors,[]);console.log("bell/sliders retained",JSON.stringify(mix));console.log("OK: audio runtime validation, no unintentional page errors");
 }finally{await browser?.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})
