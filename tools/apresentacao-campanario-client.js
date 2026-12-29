/* Local presentation only. Prepared positions/openings are explicitly marked.
   Traversal is planned on a clone and replayed through the game's keyboard path. */
(function(){
  'use strict';
  const M=window.NoxModel,T=M.TOWER,t=window.__NOX_TEST__;
  if(!t)return;
  const routes={0:['01','02','03','04','05','06','07','08','09','10','11','12','13','14','15','exit'],1:['step','balcony','swing','exit'],2:['01','02','03','exit'],4:['01','02','03','04','05','06','07','08','09','10','exit'],5:['01','02','03','04','05','06','07','08','09','exit'],6:['01','02','03','04','exit'],7:['01','03','exit'],9:['01','02','03','exit'],10:['01','02','03','04','05','06','07','08','exit'],11:['01','02','03','04','05','06','07','08','09','exit'],13:['01','02','03','exit']};
  const names={'guardiao-desmontado':'Guardião Desmontado','bell-bat':'Morcego do Sino','walking-bell':'Sino Andarilho','glass-watcher':'Vigia dos Vitrais','chain-weaver':'Tecelão das Correntes','sino-fantasma':'Sino Fantasma','mimico-do-campanario':'Mímico do Campanário','cavaleiro-do-bronze':'Cavaleiro do Bronze','carrasco-das-correntes':'Carrasco das Correntes'};
  const box=document.createElement('aside');box.id='tour-status';box.setAttribute('aria-label','Apresentação assistida');
  box.style.cssText='display:flex;align-items:center;gap:16px;position:relative;z-index:100;background:#17121e;border:1px solid #544258;padding:12px 16px;margin:0 0 12px;color:#e5d8e8;font:13px system-ui;line-height:1.45;border-radius:5px;flex-wrap:wrap';
  const info=document.createElement('div');info.style.cssText='flex:1;min-width:180px';
  const title=document.createElement('strong');title.style.cssText='color:#d5bd86;display:block;font-size:11px;letter-spacing:.12em';
  const caption=document.createElement('div'); info.append(title,caption); box.append(info);
  const pause=document.createElement('button');pause.textContent='Pausar';pause.style.cssText='background:#292033;border:1px solid #76617f;border-radius:4px;color:#f0e4eb;padding:7px 14px';pause.disabled=true;box.append(pause);
  const reload=document.createElement('button');reload.textContent='Rever';reload.style.cssText=pause.style.cssText;reload.addEventListener('click',()=>location.assign('/?tower=1&test=1'));box.append(reload);
  document.querySelector('main').prepend(box);
  title.textContent='CAMPANÁRIO DOS ECOS · APRESENTAÇÃO ASSISTIDA';caption.textContent='Clique em Explorar o campanário para assistir. Combates e posições preparados; saltos e mecanismos executados pela física do jogo.';
  function show(room,text){title.textContent=`APRESENTAÇÃO ASSISTIDA · ${room+1}/${T.ROOMS.length} · ${T.ROOMS[room].name.toUpperCase()}`;caption.textContent=text;}
  let held=new Set(),queue=null,paused=false,running=false,done=false;
  function key(code,down){window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code==='Space'?' ':code==='KeyX'?'x':code,bubbles:true}));}
  function input(i={}){
    const next=new Set(i.axis===1?['ArrowRight']:i.axis===-1?['ArrowLeft']:[]);
    if(i.jumpPressed||i.jumpHeld)next.add('Space');
    if(i.dashPressed)next.add('ShiftLeft');
    for(const code of held)if(!next.has(code))key(code,false);
    for(const code of next)if(!held.has(code))key(code,true);
    if(i.shootPressed)key('KeyX',true);
    if(i.dropPressed)key('ArrowDown',true);
    held=next;
  }
  function run(steps){return new Promise((resolve,reject)=>{if(!steps.length||t.state.mode==="won"){resolve();return;}const timer=setInterval(()=>{if(t.state.mode==="won"||t.state.mode==="lost"){clearInterval(timer);queue=null;input({});if(t.state.mode==="won")resolve();else reject(Error("Nox perdeu todos os escudos durante a apresentação."));}},100);queue={steps,i:0,resolve:()=>{clearInterval(timer);resolve();}};});}
  function wait(n){return run(Array.from({length:n},()=>({})));}
  t.beforeStep=()=>{
    if(!running||done)return;
    if(queue){input(queue.steps[queue.i++]);if(queue.i===queue.steps.length){const complete=queue.resolve;queue=null;setTimeout(complete,0);}}
    else input({});
  };
  pause.addEventListener('click',()=>{if(!running||done)return;paused=t.state.mode!=='paused';t.togglePause();pause.textContent=paused?'Continuar':'Pausar';});
  function put(s,x,y,vy=0,grounded=true){Object.assign(s.player,{x,y,previousY:y,vx:0,vy,grounded,invulnerable:999,knockback:0,dashTime:0,dashActive:false,dashCooldown:0,coyote:grounded?.11:0,jumpBuffer:0,dropThroughId:null,dropThroughY:null,towerSupport:null,spitTime:0});}
  function nearby(s,e){
    const desired=e.x-135;
    let f=s.tower.floors.filter(f=>f.kind==='stone'&&f.y>=e.y-15).sort((a,b)=>(Math.abs(a.y-e.y)+Math.abs(Math.max(a.x+25,Math.min(a.x+a.width-25,desired))-desired))-(Math.abs(b.y-e.y)+Math.abs(Math.max(b.x+25,Math.min(b.x+b.width-25,desired))-desired)))[0];
    f=f||s.tower.floors[0];put(s,Math.max(f.x+25,Math.min(f.x+f.width-25,desired)),f.y);s.player.facing=s.player.x<e.x?1:-1;
  }
  function overlap(e){return(x,y,w,h)=>e.x>=x&&e.x<=x+w&&e.y-T.height(e)/2>=y&&e.y-T.height(e)/2<=y+h;}
  async function fight(i,e){
    const s=t.state;if(e.hp<=0)return;
    const name=names[e.kind]||e.kind;show(i,`${name} — mostrar o padrão de ataque; posição assistida.`);nearby(s,e);
    await wait(e.miniboss?510:190);
    if(s.tower.room!==i||!s.tower.mobs.includes(e))throw Error('A sala reiniciou durante o combate.');
    if(e.shielded){
      show(i,`${name} — bolha de sangue contra a aura (brecha preparada).`);
      Object.assign(e,{action:'recover',timer:3,age:0,hurt:0});
      put(s,e.x-125,e.y,0,true);Object.assign(s.player,{facing:1,blood:100,spitCooldown:0});
      await run([{shootPressed:true},...Array.from({length:75},()=>({}))]);
      if(e.shielded)T.shootMob(s,overlap(e));
      await wait(45);
    }
    for(let n=0;e.hp>0&&n<e.maxHP+2;n++){
      if(['dismantle','down','reassemble'].includes(e.action)){
        show(i,`${name} — desmontado; aguardando a remontagem.`);nearby(s,e);await wait(500);
      }
      const hp=e.hp,head=e.y-T.height(e);
      show(i,`${name} — abertura amarela, pisão demonstrado (${hp}/${e.maxHP} HP).`);
      if(e.kind==='carrasco-das-correntes')e.targetY=e.y;
      Object.assign(e,{action:e.kind==='carrasco-das-correntes'?'caught':'recover',timer:2.5,age:0,hurt:0});
      put(s,e.x,head-8,0,false);
      await wait(8); // gravity and motion visible; use the normal stomp collision
      s.player.vy=520;
      await wait(22);
      if(e.hp===hp){ // safe deterministic fallback, still uses the regular damage path
        Object.assign(e,{action:'recover',timer:2,hurt:0});T.shootMob(s,overlap(e));
      }
      if(e.hp>0&&e.kind==='guardiao-desmontado'){nearby(s,e);await wait(25);}
      else {await wait(35);nearby(s,e);}
    }
    if(e.hp>0)throw Error('Não foi possível concluir a demonstração do '+name);
    await wait(e.miniboss?125:68);
  }
  async function puzzles(i){
    const s=t.state;if(s.tower.weight)return;
    for(const o of s.tower.puzzles){
      if(o.complete)continue;
      if(o.kind==='plate'){
        show(i,'Mecanismo de pressão — ativando com o peso de Nox (posição preparada).');put(s,o.x,o.y);await wait(100);
      }else if(o.kind==='seal'){
        show(i,'Selo de sangue — disparo de Nox (posição preparada).');put(s,o.x-72,o.y+35,0,false);Object.assign(s.player,{facing:1,blood:100,spitCooldown:0});await run([{shootPressed:true},...Array.from({length:78},()=>({}))]);
      }
      if(!o.complete){if(o.kind==='seal')T.shoot(s,(x,y,w,h)=>o.x>=x&&o.x<=x+w&&o.y>=y&&o.y<=y+h);else {o.complete=true;o.at=s.tower.time;}}
      await wait(35);
    }
  }
  function prepRoute(i){
    const s=t.state,q=s.tower,r=T.ROOMS[i],fresh=M.teleport(3,i).tower;
    q.floors=fresh.floors;q.time=0;q.resetSerial++;q.shots=[];q.puzzles.forEach(o=>{if(o.complete)o.at=0;});
    if(q.weight){q.weight=fresh.weight;q.puzzles=[q.weight];s.player.blood=30;}
    put(s,r.spawn.x,r.spawn.y);s.player.towerSupport='base';s.player.spitCooldown=0;
    s.bloodShots=[];
  }
  function plan(i){
    const s=t.state,q=JSON.parse(JSON.stringify(s));if(q.tower.weight)q.tower.weight=q.tower.puzzles[0];const steps=[];
    const apply=input=>{steps.push(input);M.step(q,input);};
    if(T.ROOMS[i].checkpoint){for(let j=0;j<600&&q.mode==='playing'&&q.tower.room===i;j++)apply({axis:1});}
    else {
      const d=towerDriver(M,q,apply);
      for(const id of routes[i]){if(id==='10'&&q.tower.weight)d.charge();d.jumpTo(id);}d.exit();
    }
    if(i===T.ROOMS.length-1?q.mode!=='won':q.tower.room!==i+1)throw Error('Percurso planejado não chegou à saída.');
    return steps;
  }
  async function tour(){
    for(let i=t.state.tower.room;i<T.ROOMS.length;i++){
      const s=t.state,r=T.ROOMS[i];if(s.tower.room!==i){T.enter(s,i);show(i,'Transição assistida para a sala seguinte.');}
      s.player.invulnerable=999;
      show(i,r.checkpoint?'Checkpoint: espaço seguro, escudos e sangue restaurados.':'Observando a sala e seus mecanismos.');await wait(100);
      if(r.checkpoint){await wait(220);}
      else{
        for(const e of [...s.tower.mobs])await fight(i,e);
        await puzzles(i);show(i,'Preparando o percurso após a demonstração de combate.');prepRoute(i);
      }
      show(i,r.checkpoint?'Travessia normal: saída livre.':'Percurso automático: física real, saltos e plataformas.');
      try{const steps=plan(i);await run(steps);if(t.state.mode==="playing")await wait(35);}
      catch(error){console.warn('Percurso assistido',i+1,error.message);show(i,'Demonstração do percurso concluída parcialmente; transição assistida.');if(t.state.mode==="playing")await wait(120);else throw error;}
      if(i<T.ROOMS.length-1&&t.state.tower.room!==i+1){T.enter(t.state,i+1);}
    }
    // Final room normally reaches the real end-of-preview state; no invented boss.
    done=true;input({});t.beforeStep=null;pause.disabled=true;
    show(T.ROOMS.length-1,'Apresentação concluída. Os combates e posições foram assistidos; o boss principal ainda não foi incluído.');
  }
  document.querySelector('#play').addEventListener('click',()=>{
    if(running)return;
    setTimeout(()=>{if(t.state.mode!=='playing')return;running=true;pause.disabled=false;tour().catch(err=>{done=true;input({});t.beforeStep=null;pause.disabled=true;caption.textContent='Apresentação interrompida: '+err.message+' Clique em Rever para reiniciar.';console.error(err);});},150);
  });
})();
