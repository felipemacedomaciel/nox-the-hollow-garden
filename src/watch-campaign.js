(()=>{
"use strict";
const local=["localhost","127.0.0.1","[::1]"].includes(location.hostname);
if(!local||new URLSearchParams(location.search).get("watch")!=="1")return;
const t=window.__NOX_TEST__;if(!t)return;
const frame=document.querySelector(".game-frame"),panel=document.createElement("aside");
panel.setAttribute("aria-label","Controles da simulação");
panel.className="watch-toolbar";document.body.classList.add("watching-campaign");
const label=document.createElement("span");label.textContent="Preparando simulação";panel.append(label);
let speed=4,paused=false,index=0,remaining=0,completed=0,data=null,held=new Set(),rng=Math.random,restore=false,lastMode="",failed=false,rebates=0,echoes=0,guards=0,bloodHits=0,doubles=0;
const buttons=[];
for(const n of [1,2,4,8]){const b=document.createElement("button");b.textContent=n+"×";b.style.cssText="color:#d4ddc7;border:1px solid #5c675b;background:#172522;padding:3px 6px;cursor:pointer";b.onclick=()=>{speed=n;paused=false;t.setWatchSpeed(speed);highlight();};panel.append(b);buttons.push([n,b]);}
const stop=document.createElement("button");stop.textContent="Pausar";stop.style.cssText="color:#d4ddc7;border:1px solid #5c675b;background:#172522;padding:3px 7px;cursor:pointer";
stop.onclick=()=>{paused=!paused;t.setWatchSpeed(paused?0:speed);highlight();};panel.append(stop);
const placePanel=()=>{if(document.fullscreenElement===frame)frame.append(panel);else frame.insertAdjacentElement("afterend",panel);};placePanel();document.addEventListener("fullscreenchange",placePanel);
function highlight(){for(const [n,b]of buttons)b.style.background=speed===n&&!paused?"#465c4d":"#172522";stop.textContent=paused?"Continuar":"Pausar";}highlight();
const codes=["ArrowLeft","ArrowRight","Space","ShiftLeft","KeyX","KeyC","ArrowDown"];
const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
const release=()=>{for(const code of held)key("keyup",code);held.clear();};
const clearEvents=new Set(["waterRescue","bossReady","axoloteReady","chaliceDrop","chalicePickup","bloodAwaken"]);
function report(){if(!data)return;label.title="Parries: "+rebates+" · mecanismos: "+echoes+" · guardas de inimigos rompidas: "+guards+" · golpes de sangue: "+bloodHits+" · saltos duplos: "+doubles;const s=t.state,q=s.abyss||s.tower||s.lagoon||s,phase=s.abyss?4:s.tower?3:s.lagoon?2:1;label.textContent=failed?"Simulação interrompida":s.mode==="won"?"Vitória · reencontro":t.opening?.active?"Abertura · simulação":s.mode==="title"?"Simulação pronta":"Fase "+phase+" · sala "+(q.room+1)+" · "+Math.min(100,Math.floor(completed/data.ticks*100))+"%";}
function before(){
 if(!data||failed||completed>=data.ticks)return;
 while(remaining<=0&&index<data.runs.length){remaining=data.runs[index][1];if(remaining>0)break;index++;}
 if(index>=data.runs.length)return;
 const bits=data.runs[index][0],next=new Set(codes.filter((_,i)=>bits&(1<<i)));
 for(const code of held)if(!next.has(code)){key("keyup",code);held.delete(code);}
 for(const code of next)if(!held.has(code)){key("keydown",code);held.add(code);}
 const crab=t.state.tower?.crab;if(crab?.action==="idle"&&crab.timer<=1/120){Math.random=()=>(crab.cycle*.373+.143)%1;restore=true;}
 remaining--;completed++;if(!remaining)index++;
}
function after(){
 if(restore){Math.random=rng;restore=false;}
 if(!data||failed)return;
 for(const e of t.state.events){if(clearEvents.has(e.type))held.clear();if(e.type==="parrySuccess")rebates++;if(e.type==="echoSolved")echoes++;if(e.type==="parryGuardBreak")guards++;if(e.type==="bloodHit")bloodHits++;if(e.type==="doubleJump")doubles++;}
 if(completed>=data.ticks||t.state.mode==="won"||t.state.mode==="lost"){
   release();t.beforeStep=null;t.afterStep=null;t.setWatchSpeed(1);
   if(t.state.mode!=="won"){failed=true;console.error("Replay ended before victory",completed,t.state.mode);}
   report();
 }
}
fetch("assets/replay/campaign.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Replay indisponível");return r.json();}).then(async value=>{
  if(value.version!==2||!value.hashes)throw Error("Rota aguardando nova gravação.");
  if(crypto.subtle){for(const [file,expected] of Object.entries(value.hashes)){const bytes=await fetch(file,{cache:"no-store"}).then(r=>r.arrayBuffer());const actual=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(actual!==expected)throw Error("A versão mudou. É necessário gravar a nova campanha.");}}
 data=value;t.setWatchSpeed(speed);t.beforeStep=before;t.afterStep=after;
 window.__NOX_WATCH__={get completed(){return completed},get total(){return data.ticks},get failed(){return failed},get speed(){return speed}};
 report();
 setInterval(()=>{const mode=t.state.mode;if(mode==="paused"&&lastMode!=="paused")held.clear();lastMode=mode;report();},250);
}).catch(e=>{label.textContent="Simulação aguardando a nova rota";console.error(e);});
})();
