(function(root){
  "use strict";
  const Legacy = typeof module==="object" && module.exports ? require("./sound.js") : root.GardenSound;
  const BASE="assets/audio/";
  const TRACKS=Object.freeze(["menu","garden","corruption","lagoon","tower","abyss","boss","axolote","crab","chase","vesper"]);
  const VARIATION_TRACKS=Object.freeze(["garden","corruption","lagoon","tower","abyss","boss","axolote","crab","vesper"]);
  const trackPath=(mood,variation=false)=>"music/"+mood+(variation&&VARIATION_TRACKS.includes(mood)?"-variation.wav":mood==="vesper"?".wav":".ogg");
  const sfxPath=name=>"sfx/"+name+((name.startsWith("vesper-")||name.startsWith("ability-")||name.startsWith("combat-"))?".wav":".ogg");
  const VARIANTS={foot:4,"water-step":3,jump:3,bat:3,bone:3,creature:3,fungal:3,metal:3,"combat-stomp":3,"combat-clash":3,"combat-blood":3,"combat-hurt":3,"combat-break":3,"combat-death":3,"combat-spore":3};
  const CRITICAL=new Set(["combat-stomp","combat-clash","combat-blood","combat-hurt","combat-break"]);
  const FIXED=["wing","dash","land","stomp","hurt","blood-spit","blood-impact","enemy-death","boss-roar","axolote-roar","crab-bell","lava-jet","meteor-impact","crack","checkpoint","seal","gate","victory","lost","menu","spore","dagger","vesper-approach","vesper-roar","vesper-slash","vesper-dive","vesper-fan","vesper-wall","vesper-bones","vesper-shield","ability-bell","ability-tide","ability-counter"];
  const dataCache=new Map();
  function bytes(path){
    if(!dataCache.has(path)){
      const promise=fetch(BASE+path).then(r=>{if(!r.ok)throw new Error("Audio asset: "+path+" ("+r.status+")");return r.arrayBuffer();});
      dataCache.set(path,promise);
      promise.catch(()=>dataCache.delete(path));
    }
    return dataCache.get(path);
  }
  function smoothLoop(buffer){
    // Remove the end-to-start discontinuity without changing tempo or loop length.
    const n=Math.min(Math.round(buffer.sampleRate*.002),Math.floor(buffer.length/2));
    for(let ch=0;ch<buffer.numberOfChannels;ch++){
      const pcm=buffer.getChannelData(ch);
      for(let i=0;i<n;i++){
        const gain=.5-.5*Math.cos(Math.PI*i/n);
        pcm[i]*=gain;pcm[pcm.length-1-i]*=gain;
      }
    }
  }
  function creatureGroup(kind,region){
    const k=String(kind||"").toLowerCase();
    if(/bat|morcego|fly|flying|moth|mariposa|asas|spore-wing|voador|guardian-fly/.test(k))return "bat";
    if(/skeleton|bone|guardiao|guardian|skull/.test(k)&&region==="tower")return "bone";
    if(/bell|chain|golem|armor|sentin|quitina|shard|crystal|knight|vitra/.test(k)||region==="tower")return "metal";
    if(region==="lagoon" || /mushroom|fung|spore|slime|plant|moss/.test(k))return "fungal";
    return "creature";
  }
  function recipe(type,info={}){
    const reg=info.region,creature=creatureGroup(info.creature,reg);
    if(type==="finalAttack"){const group=({dash:"slash",combo:"slash",cross:"slash",feint:"slash",rush:"slash",dive:"dive",pounce:"dive",wave:"dive",fan:"fan",barrage:"fan",wall:"wall",bones:"bones"})[info.pattern]||"slash";return ["vesper-"+group,.88,"boss"];}
    if(type==="abilityAwaken")return [info.ability==="parry"?"ability-counter":"ability-bell",info.ability==="parry"?.78:.38,"player"];
    const map={
      parry:["ability-tide",.65,"player"],parrySuccess:["ability-counter",.89,"player"],parryGuardBreak:["combat-break",.56,"player"],doubleJump:["ability-bell",1.10,"player"],abilityChaliceDrop:["seal",.55,"player"],abilityChalicePickup:["checkpoint",.65,"player"],
      finalIntro:["vesper-approach",.87,"boss"],finalRoar:["vesper-roar",1,"boss"],finalPhase:["vesper-roar",.91,"boss"],finalShieldBreak:["vesper-shield",.83,"boss"],finalBoneImpact:["vesper-bones",.43,"world"],
      footstep:["foot",.31,"player"],waterStep:["water-step",.36,"player"],jump:["jump",.46,"player"],land:["land",.46,"player"],dash:["dash",.59,"player"],stomp:["combat-stomp",.69,"player"],enemyStomp:["combat-stomp",.72,"player"],hurt:["combat-hurt",.67,"player"],
      waterSplash:["water-step",.52,"player"],waterRescue:["water-step",.44,"player"],bloodSpit:["blood-spit",.65,"player"],bloodHit:["combat-blood",.68,"player"],bloodImpact:["combat-blood",.55,"world"],bloodLow:["lost",.35,"player"],bloodBlocked:["combat-clash",.53,"player"],bloodGuardBreak:["combat-break",.68,"player"],bloodRestore:["seal",.18,"player"],bloodSacrifice:["combat-hurt",.60,"player"],
      enemyWarning:[creature,.56,"world"],enemyGuard:["combat-clash",.52,"world"],guard:["combat-clash",.56,"player"],enemyDeath:["combat-death",.67,"world"],enemyRetreat:[creature,.38,"world"],enemySlam:["land",.67,"world"],spore:["spore",.47,"world"],sporeImpact:["combat-spore",.52,"world"],dagger:["dagger",.47,"world"],
      bossEntrance:["boss-roar",.65,"world"],bossReveal:["boss-roar",.92,"boss"],bossGrowl:["boss-roar",.52,"boss"],charge:["creature",.65,"world"],bossJump:["land",.55,"world"],slam:["combat-stomp",.65,"world"],phase:["boss-roar",.88,"boss"],bossDying:["boss-roar",.65,"boss"],deathBurst:["crack",.85,"boss"],
      axoloteReveal:["axolote-roar",.88,"boss"],axoloteEmerge:["water-step",.69,"world"],axoloteTail:["stomp",.64,"world"],axoloteBubbles:["water-step",.48,"world"],axoloteEnrage:["axolote-roar",.89,"boss"],crabArrival:["crab-bell",.91,"boss"],crabBell:["crab-bell",.92,"boss"],towerImpact:["crack",.64,"world"],towerMimic:["metal",.55,"world"],towerCrabChase:["crab-bell",.81,"boss"],towerCrabCore:["seal",.63,"boss"],towerCrabVictory:["victory",.75,"boss"],
      abyssJet:["lava-jet",.60,"world"],abyssBreak:["meteor-impact",.7,"world"],abyssFall:["lava-jet",.48,"player"],abyssMeteor:["meteor-impact",.65,"world"],abyssSeal:["seal",.65,"player"],abyssSolved:["checkpoint",.58,"player"],abyssLocked:["metal",.24,"player"],
      gate:["gate",.62,"world"],checkpoint:["checkpoint",.67,"player"],rest:["checkpoint",.67,"player"],towerCheckpoint:["checkpoint",.67,"player"],lagoonCheckpoint:["checkpoint",.67,"player"],relay:["seal",.52,"world"],pressureOn:["seal",.50,"world"],pressureOff:["gate",.30,"world"],puzzleReset:["gate",.34,"world"],coreBreak:["combat-break",.70,"world"],towerSeal:["seal",.53,"world"],towerWeightOn:["gate",.55,"world"],towerWeightSolved:["checkpoint",.53,"world"],towerShieldBreak:["combat-break",.68,"world"],echoSolved:["checkpoint",.54,"player"],extraShieldReady:["seal",.35,"player"],waterValve:["seal",.58,"world"],lagoonBubbleProgress:["seal",.54,"world"],
      won:["victory",.82,"player"],lost:["lost",.74,"player"],chaliceDrop:["seal",.55,"player"],chalicePickup:["checkpoint",.75,"player"],bloodAwaken:["checkpoint",.84,"player"],menuSelect:["menu",.41,"player"],openingWind:["wing",.30,"world"],openingClick:["metal",.30,"world"],openingSnatch:["dash",.80,"player"],openingRibbon:["checkpoint",.50,"player"],
      telegraph:["creature",.38,"world"],push:["land",.29,"world"]
    };
    return map[type]||null;
  }
  class SceneAudio extends Legacy {
    constructor(){
      super();this._buffers=new Map();this._loading=new Map();this._cooldowns=new Map();this._serial=0;this._lastVariant=new Map();this._playing=null;this._voices=new Set();this._moodTrack=null;this._pendingMood=null;this._musicVariation=0;this._nextVariationAt=Infinity;this._prefetchedPath=null;
      this._fetchFailures=new Set();this._played=0;this.musicVolume=.35;this.masterVolume=.65;this.effectsVolume=.65;
    }
    static prepare(){
      if(!root.AudioContext&&!root.webkitAudioContext)return Promise.resolve();
      if(!SceneAudio._prepare){
        // Fetch small SFX and initial tracks without delaying the game's loading screen.
        const paths=[...FIXED.map(sfxPath),...Object.entries(VARIANTS).flatMap(([s,n])=>Array.from({length:n},(_,i)=>sfxPath(s+"-"+(i+1)))),"music/menu.ogg","music/garden.ogg"];
        SceneAudio._prepare=Promise.allSettled(paths.map(bytes));
      }
      return Promise.resolve();
    }
    unlock(){
      if(!this.context){
        const Audio=root.AudioContext||root.webkitAudioContext;
        if(!Audio){this.enabled=false;return false;}
        try{
          const c=this.context=new Audio();
          this.master=c.createGain();this.master.gain.value=0;
          this.limiter=c.createDynamicsCompressor();this.limiter.threshold.value=-6;this.limiter.knee.value=8;this.limiter.ratio.value=8;this.limiter.attack.value=.006;this.limiter.release.value=.2;
          this.master.connect(this.limiter);this.limiter.connect(c.destination);
          this.effects=c.createGain();this.effects.gain.value=.75*this.effectsVolume;this.effects.connect(this.master);
          this.priorityEffects=c.createGain();this.priorityEffects.gain.value=.96*this.effectsVolume;this.priorityEffects.connect(this.master);
          this.music=c.createGain();this.music.gain.value=this.musicLevel();this.music.connect(this.master);
          this.tension=this.bossMusic=this.axoloteMusic=this.menuMusic=null;
          this._musicFilter=c.createBiquadFilter();this._musicFilter.type="lowpass";this._musicFilter.frequency.value=14000;
          this._musicFilter.connect(this.music);
          // Decode small frequently-used effects before the first interaction where possible.
          ["jump-1","foot-1","land","dash","stomp","hurt","blood-spit","menu"].forEach(s=>this._buffer("sfx/"+s+".ogg").catch(()=>{}));
          ["ability-bell","ability-tide","ability-counter",...Object.keys(VARIANTS).filter(n=>n.startsWith("combat-")).flatMap(n=>Array.from({length:VARIANTS[n]},(_,i)=>n+"-"+(i+1)))].forEach(s=>this._buffer(sfxPath(s)).catch(()=>{}));
        }catch(e){this.enabled=false;this.context?.close().catch(()=>{});this.context=null;return false;}
      }
      this.context.resume().catch(()=>{});this.applyMix();this._scheduleMood();return true;
    }
    _buffer(path){
      if(this._buffers.has(path))return Promise.resolve(this._buffers.get(path));
      if(!this._loading.has(path)){
        const p=bytes(path).then(a=>this.context.decodeAudioData(a.slice(0))).then(b=>{
          this._buffers.set(path,b);this._loading.delete(path);
          // Keep the active track and one alternative for crossfades / retries.
          if(path.startsWith("music/")){
            smoothLoop(b);
            const recent=[...this._buffers.keys()].filter(x=>x.startsWith("music/"));
            const keep=new Set([this._playing?.path,path]);
            while(recent.length>2){const old=recent.find(x=>!keep.has(x));if(!old)break;this._buffers.delete(old);recent.splice(recent.indexOf(old),1);}
            // Decoded audio retains its own PCM; avoid keeping every large WAV fetch in RAM.
            dataCache.delete(path);
          }
          return b;
        }).catch(e=>{this._loading.delete(path);this._fetchFailures.add(path);throw e;});
        this._loading.set(path,p);
      }
      return this._loading.get(path);
    }
    musicLevel(){return .42*this.musicVolume;}
    setMusicVolume(value){this.musicVolume=Math.max(0,Math.min(1,Number.isFinite(value)?value:.35));if(this.music&&this.context){const g=this.music.gain,now=this.context.currentTime;g.cancelScheduledValues(now);g.setTargetAtTime(this.musicLevel(),now,.035);}return this.musicVolume;}
    setMasterVolume(value){this.masterVolume=Math.max(0,Math.min(1,Number.isFinite(value)?value:.65));this.applyMix();return this.masterVolume;}
    setEffectsVolume(value){this.effectsVolume=Math.max(0,Math.min(1,Number.isFinite(value)?value:.65));if(this.context&&this.effects){const t=this.context.currentTime;this.effects.gain.setTargetAtTime(.75*this.effectsVolume,t,.035);this.priorityEffects?.gain.setTargetAtTime(.96*this.effectsVolume,t,.035);}return this.effectsVolume;}
    applyMix(){
      if(!this.context||!this.master)return;
      this.master.gain.setTargetAtTime(this.enabled && this.active ? .88*this.masterVolume : 0,this.context.currentTime,.07);
    }
    toggle(){this.enabled=!this.enabled;if(!this.unlock())return false;return this.enabled;}
    setActive(v){this.active=!!v;this.applyMix();this._scheduleMood();this._maybeRotate();}
    setMood(mood){
      if(this.mood===mood){this._maybeRotate();return;}
      this.mood=mood;this._scheduleMood();
    }
    _maybeRotate(){
      // Poll only from the existing scene mood updates. Native sources keep looping
      // until the next movement decodes; there is no JS timer or silent gap.
      const mood=this._moodTrack;if(!this.enabled||!this.active||!this.context||!this._playing||this._pendingMood||mood!==this.mood||!VARIATION_TRACKS.includes(mood))return;
      const path=trackPath(mood,!this._musicVariation),remaining=this._nextVariationAt-this.context.currentTime;
      if(remaining<=6&&remaining>0&&this._prefetchedPath!==path){this._prefetchedPath=path;this._buffer(path).catch(()=>{});}
      if(remaining<=.40)this._scheduleMood(true);
    }
    prepareMood(mood){if(this.context&&TRACKS.includes(mood))this._buffer(trackPath(mood)).catch(()=>{});}
    duckMusic(seconds=.65){if(!this.context||!this.music)return;const now=this.context.currentTime,g=this.music.gain,base=this.musicLevel();g.cancelScheduledValues(now);g.setTargetAtTime(base*.24,now,.055);g.setTargetAtTime(base,now+seconds,.20);}
    _fadeOut(fade=.6){
      if(!this._playing||!this.context)return;
      const {source,gain}=this._playing,t=this.context.currentTime;
      gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,fade/4);
      try{source.stop(t+fade+.1)}catch{}
      this._playing=null;this._moodTrack=null;this._nextVariationAt=Infinity;this._prefetchedPath=null;
    }
    _scheduleMood(rotate=false){
      if(!this.context||!this.music)return;
      if(!this.enabled||!this.active){
        if(this._pendingMood){this._pendingMood=null;++this._serial;}
        return;
      }
      const mood=this.mood==="silence"?"silence":TRACKS.includes(this.mood)?this.mood:"garden";
      if(mood==="silence"){this._pendingMood=null;++this._serial;this._fadeOut(.25);return;}
      // A -> B -> A while B still decodes must leave A playing.
      if(this._moodTrack===mood&&!rotate){
        if(this._pendingMood&&this._pendingMood!==mood){this._pendingMood=null;++this._serial;}
        return;
      }
      if(this._pendingMood===mood)return;
      const variation=rotate&&VARIATION_TRACKS.includes(mood)?Number(!this._musicVariation):0;
      const path=trackPath(mood,!!variation),serial=++this._serial;this._pendingMood=mood;
      this._buffer(path).then(buffer=>{
        if(serial!==this._serial||!this.context)return;
        this._pendingMood=null;
        this._fadeOut(.68);
        const c=this.context,now=c.currentTime,source=c.createBufferSource(),gain=c.createGain();
        source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(this._musicFilter);
        const target=["boss","axolote","crab","chase","vesper"].includes(mood) ? .73 : mood==="menu" ? .65 : .55;
        gain.gain.setTargetAtTime(target,now,.24);
        source.start(now+.01);this._playing={source,gain,path,variation};this._moodTrack=mood;this._musicVariation=variation;this._nextVariationAt=now+.01+buffer.duration;this._prefetchedPath=null;this.sources.push(source);
        source.onended=()=>{source.disconnect();gain.disconnect();this.sources=this.sources.filter(s=>s!==source);};
      }).catch(()=>{
        if(serial!==this._serial)return;
        this._pendingMood=null;
        // Missing alternate: continue the current native loop and try again next cycle.
        if(rotate&&this._playing){this._nextVariationAt=this.context.currentTime+this._playing.source.buffer.duration;this._prefetchedPath=null;return;}
        // Missing asset must never prevent gameplay. Loop original procedural music as emergency fallback.
        if(!this._playing){
          try{
            const c=this.context,pcm=Legacy.renderScore(22050,mood==="menu"?"menu":mood==="axolote"?"axolote":["boss","crab","chase","vesper"].includes(mood)?"boss":false);
            const buffer=c.createBuffer(1,pcm.length,22050);buffer.copyToChannel(pcm,0);
            const source=c.createBufferSource(),gain=c.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=.45;source.connect(gain);gain.connect(this.music);source.start();
            this._playing={source,gain,path,variation:0};this._moodTrack=mood;this._musicVariation=0;this._nextVariationAt=this.context.currentTime+buffer.duration;this._prefetchedPath=null;this.sources.push(source);source.onended=()=>{source.disconnect();gain.disconnect();this.sources=this.sources.filter(s=>s!==source)};
          }catch{}
        }
      });
    }
    growl(rate=1,volume=1){this.play("bossGrowl",{volume:Math.min(1,volume),rate});}
    playJumpBell(info={}){
      const c=this.context;if(!this.enabled||!this.active||!c)return;
      // A player-earned cue is important even during a busy firefight. Route
      // it directly to the master/limiter, independently of SFX polyphony.
      const fire=(buffer,rate=1)=>{
        if(!this.enabled||!this.active||c.state!=="running")return;
        const now=c.currentTime,src=c.createBufferSource(),gain=c.createGain();
        src.buffer=buffer;src.playbackRate.value=rate;
        gain.gain.value=.38;src.connect(gain);gain.connect(this.priorityEffects||this.effects);
        this._voices.add(src);this._played++;this._bellPlays=(this._bellPlays||0)+1;
        this._cooldowns.set("ability-bell",now);
        src.onended=()=>{this._voices.delete(src);src.disconnect();gain.disconnect();};
        const base=this.musicLevel();if(base>0&&this.music.gain.value>base*.7){const g=this.music.gain;g.cancelScheduledValues(now);g.setTargetAtTime(base*.78,now,.035);g.setTargetAtTime(base,now+.24,.15);}
        src.start();
      };
      const invoke=()=>{
        const cached=this._buffers.get(sfxPath("ability-bell"));
        if(cached){fire(cached);return;}
        this._buffer(sfxPath("ability-bell")).then(b=>fire(b)).catch(()=>this._buffer(sfxPath("crab-bell")).then(b=>fire(b,1.55)).catch(()=>{}));
      };
      if(c.state==="running")invoke();else c.resume().then(invoke).catch(()=>{});
    }
    play(event,info={}){
      if(event==="doubleJump"){this.playJumpBell(info);return;}
      if(!this.enabled||!this.active||!this.context||this.context.state!=="running")return;
      const r=recipe(event,info);if(!r)return;
      const [group,baseVolume,loc]=r,now=this.context.currentTime,dist=loc==="world"?Math.abs(Number(info.distance)||0):0;
      if(dist>950)return;
      const cd=loc==="player" ? .045 : loc==="boss" ? .2 : .11;
      if(now-(this._cooldowns.get(group)??-10)<cd)return;
      this._cooldowns.set(group,now);
      let name=group;
      if(VARIANTS[group]){const count=VARIANTS[group];const last=this._lastVariant.get(group)||0;const ix=1+((last+Math.floor(Math.random()*(count-1)))%count);this._lastVariant.set(group,ix);name=group+"-"+ix;}
      const vol=baseVolume*Math.max(.18,1-dist/1150)*(typeof info.volume==="number"?info.volume:1);
      const path=sfxPath(name);
      const t0=this.context.currentTime;
      if(["bossReveal","bossGrowl","phase","bossDying","axoloteReveal","axoloteEnrage","finalRoar","finalPhase"].includes(event))this.roarCount++;
      this._buffer(path).then(buffer=>{
        const c=this.context;if(!c||!this.enabled||!this.active||c.state!=="running"||c.currentTime-t0>(loc==="boss"?.9:.35))return;
        // Polyphony cap keeps bursts readable and prevents overwhelming the audio graph.
        const critical=CRITICAL.has(group);
        if(this._voices.size>=(critical?22:18))return;
        const src=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner?c.createStereoPanner():null;
        src.buffer=buffer;src.playbackRate.value=(info.rate||1)*(.93+Math.random()*.14);gain.gain.value=vol;
        const bus=critical?(this.priorityEffects||this.effects):this.effects;
        src.connect(gain);if(pan){pan.pan.value=Math.max(-.75,Math.min(.75,(Number(info.pan)||0)/600));gain.connect(pan);pan.connect(bus);}else gain.connect(bus);
        this._voices.add(src);this._played++;if(group==="boss-roar"||group==="axolote-roar"||group==="vesper-roar"){this.roarBuffer=buffer;this.roarVoice=src;}src.onended=()=>{this._voices.delete(src);if(this.roarVoice===src)this.roarVoice=null;src.disconnect();gain.disconnect();pan?.disconnect();};src.start();
      }).catch(()=>{});
    }
  }
  SceneAudio.tracks=TRACKS;SceneAudio.variationTracks=VARIATION_TRACKS;SceneAudio.variants=VARIANTS;SceneAudio.trackPath=trackPath;SceneAudio.sfxPath=sfxPath;SceneAudio.recipe=recipe;SceneAudio.creatureGroup=creatureGroup;SceneAudio.mix=Object.freeze({master:.572,masterMax:.88,effects:.4875,effectsMax:.75,music:.147,musicMax:.42,effectPeak:.55});
  if(typeof module==="object"&&module.exports)module.exports=SceneAudio;else root.GardenSound=SceneAudio;
})(globalThis);
