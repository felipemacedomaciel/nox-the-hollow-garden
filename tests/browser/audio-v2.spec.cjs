const {test,expect}=require("@playwright/test");
for(const [param,mood] of [["lagoon=1","lagoon"],["tower=1","tower"],["abyss=1","abyss"]]){
 test("trilha original e audivel no "+mood, async({page})=>{
  const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().includes("/assets/audio/"))errors.push(r.url())});
  await page.goto("/?"+param+"&test=1");await expect(page.locator("#play")).toBeEnabled({timeout:30000});await page.locator("#play").click();
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._moodTrack),{timeout:15000}).toBe(mood);
  const data=await page.evaluate(()=>{const s=window.__NOX_TEST__.sound;const a=s.context.createAnalyser();a.fftSize=2048;s.music.connect(a);window.__SCORE_RMS__=()=>{const v=new Float32Array(a.fftSize);a.getFloatTimeDomainData(v);return Math.sqrt(v.reduce((z,n)=>z+n*n,0)/v.length);};return {duration:s._playing.source.buffer.duration,loop:s._playing.source.loop};});
  expect(data.duration).toBeGreaterThan(40);expect(data.loop).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.__SCORE_RMS__()),{timeout:10000}).toBeGreaterThan(.002);
  const played=await page.evaluate(()=>window.__NOX_TEST__.sound._played);
  await page.keyboard.press("Space");
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._played),{timeout:5000}).toBeGreaterThan(played);
  await page.keyboard.press("m");
  expect(await page.evaluate(()=>window.__NOX_TEST__.sound.enabled)).toBe(false);
  expect(errors).toEqual([]);
 });
}

test("Vesper encounter silences exploration, plays original roar and distinct attacks, then starts his own score",async({page})=>{
  test.setTimeout(90000);
  const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().includes("/assets/audio/"))errors.push(r.url())});
  await page.goto("/?abyss=13&test=1");
  await expect(page.locator("#play")).toBeEnabled({timeout:40000});await page.locator("#play").click();
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._moodTrack),{timeout:15000}).toBe("abyss");
  const before=await page.evaluate(async()=>{const t=window.__NOX_TEST__,a=t.sound;const paths=["vesper-approach","vesper-roar","vesper-slash","vesper-dive","vesper-fan","vesper-wall","vesper-bones","vesper-shield"];await Promise.all(paths.map(n=>a._buffer("sfx/"+n+".wav")));return {count:a._played,roars:a.roarCount};});
  await page.evaluate(()=>{const t=window.__NOX_TEST__;t.game.loop.sleep();window.dispatchEvent(new KeyboardEvent("keydown",{code:"ArrowRight",bubbles:true}));for(let i=0;i<1100&&!t.state.abyss.final.awake;i++)t.advanceKeyboard(1);window.dispatchEvent(new KeyboardEvent("keyup",{code:"ArrowRight",bubbles:true}));t.game.scene.scenes[0].update(0,16);t.game.loop.wake();});
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.mood)).toBe("silence");
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._moodTrack)).toBeNull();
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._played)).toBeGreaterThan(before.count);
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.roarCount),{timeout:12000}).toBeGreaterThan(before.roars);
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._moodTrack),{timeout:15000}).toBe("vesper");
  const info=await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;const b=a._playing.source.buffer;const an=a.context.createAnalyser();an.fftSize=2048;a.music.connect(an);window.__VESPER_RMS__=()=>{const v=new Float32Array(an.fftSize);an.getFloatTimeDomainData(v);return Math.sqrt(v.reduce((z,n)=>z+n*n,0)/v.length);};return {duration:b.duration,channels:b.numberOfChannels,loop:a._playing.source.loop};});
  expect(info).toEqual({duration:48,channels:2,loop:true});
  await expect.poll(()=>page.evaluate(()=>window.__VESPER_RMS__()),{timeout:8000}).toBeGreaterThan(.001);
  await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._cooldowns.has("vesper-slash")),{timeout:7000}).toBe(true);
  expect(errors).toEqual([]);
});
test("Salto do Sino triggers a clearly audible bell on the second real keyboard press",async({page})=>{
 test.setTimeout(60000);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().includes("ability-bell"))errors.push(r.url())});
 await page.goto("/?abyss=1&test=1");
 await expect(page.locator("#play")).toBeEnabled({timeout:40000});await page.locator("#play").click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.context?.state),{timeout:12000}).toBe("running");
 const spec=await page.evaluate(async()=>{const a=window.__NOX_TEST__.sound,b=await a._buffer("sfx/ability-bell.wav"),x=b.getChannelData(0);let peak=0,sum=0;for(let i=0;i<x.length;i++){peak=Math.max(peak,Math.abs(x[i]));if(i<4800)sum+=x[i]*x[i];}return {duration:b.duration,peak,rms:Math.sqrt(sum/4800)};});
 expect(spec.duration).toBeGreaterThan(.8);expect(spec.peak).toBeGreaterThan(.65);expect(spec.rms).toBeGreaterThan(.14);
 await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;window.__bellTestLoad__=Array.from({length:18},()=>({testOnly:true}));for(const voice of window.__bellTestLoad__)a._voices.add(voice);});
 await page.keyboard.down("Space");await page.waitForTimeout(270);await page.keyboard.up("Space");await page.waitForTimeout(30);await page.keyboard.press("Space");
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.player.airJumpUsed),{timeout:4000}).toBe(true);
 await expect.poll(()=>page.evaluate(()=>{const a=window.__NOX_TEST__.sound,b=a._buffers.get("sfx/ability-bell.wav");return [...a._voices].some(v=>v.buffer===b);}),{timeout:1500}).toBe(true);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound._bellPlays||0)).toBe(1);
 await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;for(const voice of window.__bellTestLoad__)a._voices.delete(voice);});
 expect(errors).toEqual([]);
});

test("independent general, music and effects levels start lower and persist after reload",async({page})=>{
 await page.goto("/?abyss=1&test=1");await expect(page.locator("#play")).toBeEnabled({timeout:40000});
 for(const [key,value] of [["music","35"],["master","65"],["effects","65"]])await expect(page.locator("#"+key+"-volume")).toHaveValue(value);
 await page.locator("#play").click();
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.music?.gain.value)).toBeCloseTo(.147,2);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.master.gain.value)).toBeCloseTo(.572,2);
 expect(await page.evaluate(()=>window.__NOX_TEST__.sound.effects.gain.value)).toBeCloseTo(.4875,2);
 await page.keyboard.press("Escape");await expect(page.locator("#music-volume")).toBeHidden();await page.locator("#pause-options").click();await expect(page.locator("#music-volume")).toBeVisible();
 for(const [key,value] of [["music","15"],["master","30"],["effects","40"]])await page.locator("#"+key+"-volume").fill(value);
 const settings=await page.evaluate(()=>{const a=window.__NOX_TEST__.sound;return [a.musicVolume,a.masterVolume,a.effectsVolume]});expect(settings).toEqual([.15,.3,.4]);
 await page.keyboard.press("Escape");await expect(page.locator("#options-dialog")).toBeHidden();await page.keyboard.press("Escape");
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.music.gain.value)).toBeCloseTo(.063,2);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.master.gain.value)).toBeCloseTo(.264,2);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.effects.gain.value)).toBeCloseTo(.3,2);
 await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.sound.priorityEffects.gain.value)).toBeCloseTo(.384,2);
 await page.reload();for(const [key,value] of [["music","15"],["master","30"],["effects","40"]]){await expect(page.locator("#"+key+"-volume")).toHaveValue(value,{timeout:40000});await expect(page.locator("#"+key+"-volume-label")).toHaveText(value+"%");}
});
