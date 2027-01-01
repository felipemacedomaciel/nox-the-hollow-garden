(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const fail = message => {
    $("loading-error").hidden = false;
    $("loading-error").textContent = message;
    $("play-label").textContent = "Não foi possível iniciar";
    $("play").disabled = true;
  };
  if (location.protocol === "file:") {
    fail("Para jogar, abra INICIAR-JOGO.cmd ou execute npm start nesta pasta. Jogos Phaser precisam de um servidor HTTP. Para publicar, envie esta pasta a uma hospedagem estática.");
    return;
  }
  if (!window.Phaser || !window.NoxModel || !window.NoxLagoonModel || !window.NoxLagoon || !window.NoxTowerModel || !window.NoxTower || !window.NoxAbyss || !window.NoxAbyssModel || !window.NoxArena || !window.NoxBackdrop || !window.NoxAtmosphere || !window.NoxBoss || !window.NoxBlood || !window.NoxJourney || !window.NoxTitle || !window.NoxOpening || !window.NoxProgression || !window.NoxGamepad || !window.GardenSound) {
    fail("Um arquivo do jogo não carregou. Mantenha as pastas assets, src, styles e vendor junto de index.html e recarregue.");
    return;
  }

  const M = window.NoxModel, C = M.C, artScale = NoxMobileArt.factor;
  const runtime = window.NoxRuntime, query = new URLSearchParams(location.search), testMode = runtime.flag("test");
  const sound = new window.GardenSound();
  for(const [key,dflt,set] of [["master",65,"setMasterVolume"],["music",35,"setMusicVolume"],["effects",65,"setEffectsVolume"]]){
    const slider=$(key+"-volume"),label=$(key+"-volume-label"),storage="nox."+key+"Volume";let saved=dflt;
    try{const raw=localStorage.getItem(storage);if(raw!==null&&Number.isFinite(Number(raw)))saved=Math.max(0,Math.min(100,Number(raw)));}catch{}
    const change=(value,save=false)=>{const volume=Math.round(Math.max(0,Math.min(100,Number(value)||0)));slider.value=String(volume);label.textContent=volume+"%";sound[set]?.(volume/100);if(save){try{localStorage.setItem(storage,String(volume));}catch{}}};
    change(saved);slider.addEventListener("input",()=>change(slider.value,true));
  }
  // Fetch the first tracks and effects while the artwork is loading.
  const audioReady = GardenSound.prepare();
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedQuery.matches, scene, ready = false;
  const practicePreview = runtime.value("parry")==="1";
  const endingPreview = runtime.value("ending")==="1";
  const abyssPreview = endingPreview?String(M.ABYSS.ROOMS.length):runtime.value("abyss");
  const towerPreview = practicePreview?"4":runtime.value("tower");
  const lagoonValue=runtime.value("lagoon");
  const lagoonRoomPreview=runtime.dev&&Number.isInteger(Number(lagoonValue))&&Number(lagoonValue)>1&&Number(lagoonValue)<=M.LAGOON.ROOMS.length?Number(lagoonValue)-1:null;
  const lagoonPreview = lagoonValue === "1"||lagoonRoomPreview!==null;
  const chalicePreview = runtime.value("chalice") === "1";
  const bossPreview = runtime.value("boss") === "1" || chalicePreview || lagoonPreview || !!towerPreview || !!abyssPreview;
  let state = practicePreview?M.createParryPractice():abyssPreview ? M.teleport(4,Math.max(0,Math.min(M.ABYSS.ROOMS.length-1,(Number(abyssPreview)||1)-1))) : towerPreview ? M.teleport(3, Math.max(0, Math.min(M.TOWER.ROOMS.length-1, (Number(towerPreview)||1)-1))) : lagoonPreview ? (lagoonRoomPreview!==null?M.teleport(2,lagoonRoomPreview):M.createLagoonPreview()) : chalicePreview ? M.createRewardPreview() : bossPreview ? M.create() : M.createMission(), currentMode = "", lastHealth = -1;
  if (bossPreview) state.rewards = true;
  let animation = "", animationTime = 0, accumulator = 0;
  let messageTime = 0, encounterTime = 0, hitStop = 0;
  let lastDashPercent = -1, lastBossHP = -1, lastBossName = "", lastBossMax = -1;
  const effects = [], ghosts = [];
  const keys = new Set();
  const gamepad=NoxGamepad.create();
  let padFrame={connected:false,axis:0,down:{},pressed:{},released:{}},padUsed=false,padConnected=false,padNavTime=0,padNavDir=0;
  let jumpPressed = false, jumpReleased = false, dashPressed = false, dropPressed = false, shootPressed = false, parryPressed = false;
  const watchLocal=runtime.value("watch")==="1";
  const touchPanel=$("touch-controls"),modeButtons=[$("mode-desktop"),$("mode-mobile")];
  let mobileMode=false;
  // Preferences change only the painted controls, never their touch targets.
  for(const [name,min,max,dflt,apply] of [
    ["size",55,90,70,value=>{
      touchPanel.style.setProperty("--touch-art-inset",((100-value)/2)+"%");
      touchPanel.style.setProperty("--touch-art-size",String(value/100));
    }],
    ["opacity",15,75,35,value=>touchPanel.style.setProperty("--touch-art-opacity",String(value/100))]
  ]){
    const slider=$("touch-"+name),label=$("touch-"+name+"-label"),key="nox.touch."+name;
    let value=dflt;try{const raw=localStorage.getItem(key);if(raw!==null&&Number.isFinite(Number(raw)))value=Number(raw);}catch{}
    function update(raw,save=false){
      value=Math.max(min,Math.min(max,Math.round((Number(raw)||dflt)/5)*5));slider.value=String(value);label.textContent=value+"%";apply(value);
      if(save)try{localStorage.setItem(key,String(value));}catch{}
    }
    update(value);slider.addEventListener("input",()=>update(slider.value,true));
  }
  const touch=NoxTouch.create(touchPanel,(action,pressed)=>{
    if(state.mode!=="playing"||opening?.active)return;
    if(action==="jump"){
      if(pressed)jumpPressed=true;
      else if(![...jumpKeys].some(k=>keys.has(k))&&!padFrame.down.jump)jumpReleased=true;
    }else if(pressed){
      if(action==="dash")dashPressed=true;
      if(action==="down")dropPressed=true;
      if(action==="shoot")shootPressed=true;
      if(action==="parry")parryPressed=true;
    }
  });
  const touchButtons=Object.fromEntries([...touchPanel.querySelectorAll("[data-touch]")].map(b=>[b.dataset.touch,b]));
  function syncTouchUI(){
    const p=state.player;
    const show=mobileMode&&!watchLocal&&state.mode==="playing"&&!opening?.active&&!state.abyss?.ending&&!M.entranceActive(state)&&!(state.abyss?.final?.awake&&state.abyss.final.action==="intro");
    if(touchPanel.hidden===show){touchPanel.hidden=!show;if(!show)touch.reset();}
    if(touchButtons.shoot.hidden===p.bloodUnlocked)touchButtons.shoot.hidden=!p.bloodUnlocked;
    if(touchButtons.parry.hidden===p.parryUnlocked)touchButtons.parry.hidden=!p.parryUnlocked;
  }
  function setInputMode(useTouch){
    mobileMode=!!useTouch;clearInput();document.body.classList.toggle("mobile-selected",mobileMode);
    $("touch-preferences").hidden=!mobileMode;
    modeButtons[0].setAttribute("aria-pressed",String(!mobileMode));modeButtons[1].setAttribute("aria-pressed",String(mobileMode));
    $("game").setAttribute("aria-label",mobileMode?"Jogo. Use os botões de toque na tela.":"Jogo. A e D ou setas para andar, espaço para pular, Shift para dash, S ou seta para baixo para descer de plataformas, X para cuspir sangue após obter o cálice.");
    $("opening-next").textContent=mobileMode?"Continuar":padConnected?"Continuar · A / ×":"Continuar · Enter / Espaço";
    syncTouchUI();syncFullscreenUI();requestAnimationFrame(()=>scene?.scale?.refresh());
  }
  const playtestMode=new URLSearchParams(location.search).get("playtest")==="1"&&!bossPreview&&!watchLocal&&!testMode;
  const playtest=playtestMode?window.NoxPlaytest.create():null;
  const reportButton=$("playtest-export");
  reportButton.addEventListener("click",()=>{
    if(!playtest?.started)return;
    playtest.persist(sessionStorage,true);
    const url=URL.createObjectURL(new Blob([JSON.stringify(playtest.snapshot(),null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="nox-playtest.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  let testBeforeStep = null, testAfterStep=null, watchSpeed=1;
  let tutorialSeen = bossPreview, tutorialStart = false, tutorialResume = false, tutorialReturnFocus = null;
  let menuAudioUnlocked = false, audioObserved = false;
  let opening = null, openingSeen = false, openingPaused = false;
  let revisitSession=false,travelFromOptions=false,travelChosen=false;
  const saveTest=runtime.value("save-test")==="1";
  const saveEligible=!bossPreview&&!watchLocal&&!playtestMode&&(!testMode||saveTest);
  let saveStorage=null;try{saveStorage=localStorage;}catch{}
  let saveSlot=saveEligible?NoxSave.read(M,saveStorage):null,runSave=null,saveSeconds=0,saveRunEnabled=saveEligible,newRequested=false,newExpectedId=null,flashTimer=null,confirmAction=null,saveUnavailable=false;
  let roomsUnlocked=saveEligible&&NoxSave.roomsUnlocked(M,saveStorage,saveSlot);
  if(roomsUnlocked&&saveSlot?.completed)NoxSave.unlockRooms(M,saveStorage,saveSlot);
  const saveDialog=$("save-confirm"),newGameButton=$("new-game"),pauseMenuButton=$("pause-menu");
  function titleSaveUI(){
    if(!saveEligible)return;
    const show=!!saveSlot&&!newRequested;
    $("save-card").hidden=!show;newGameButton.hidden=!show||saveSlot.completed;
    if(show)$("save-summary").textContent=NoxSave.summary(saveSlot);
    if(state.mode==="title"&&ready)$("play-label").textContent=show&&!saveSlot.completed?"Continuar":"Novo jogo";
  }
  function pauseSaveUI(){
    pauseMenuButton.hidden=!saveEligible;
    const e=$("pause-save-status");e.hidden=!saveEligible;
    if(saveEligible)e.textContent=!saveRunEnabled?(revisitSession?"Revisita: sua campanha salva permanece intacta.":"Modo de teste: esta sessão não altera o save."):saveUnavailable?"O navegador não permitiu salvar.":runSave?"Salvo em: "+NoxSave.summary(runSave):"Progresso salvo nas fogueiras.";
  }
  function flashSave(message="Progresso salvo"){
    const e=$("save-flash");e.textContent=message;e.hidden=false;clearTimeout(flashTimer);flashTimer=setTimeout(()=>{e.hidden=true;},2200);
  }
  function persistSave(record,announce=false,replaceId=null){
    if(!saveRunEnabled||!record)return false;
    const result=NoxSave.write(M,saveStorage,record,replaceId);
    if(result.status==="conflict"){
      saveRunEnabled=false;saveSlot=result.record;flashSave("Save alterado em outra aba. Esta sessão não irá sobrescrevê-lo.");return false;
    }
    if(result.status==="invalid")return false;
    saveUnavailable=result.status==="unavailable";runSave=result.record;saveSlot=result.record;
    if(result.record?.completed){roomsUnlocked=true;NoxSave.unlockRooms(M,saveStorage,result.record);}
    if(announce||saveUnavailable)flashSave(saveUnavailable?"Não foi possível salvar neste navegador.":"Progresso salvo");
    return !saveUnavailable;
  }
  function flushSave(){if(runSave&&saveRunEnabled)persistSave(NoxSave.make(M,runSave.chapter,runSave.room,saveSeconds,runSave.id,runSave.completed));}
  function checkpointSave(event){
    if(!runSave||!saveRunEnabled)return;
    const point=NoxSave.milestone(M,state,event);if(!point)return;
    if(point.chapter<runSave.chapter||point.chapter===runSave.chapter&&point.room<runSave.room&&!point.completed)return;
    const changed=point.chapter!==runSave.chapter||point.room!==runSave.room||point.completed&&!runSave.completed;
    if(changed)persistSave(NoxSave.make(M,point.chapter,point.room,saveSeconds,runSave.id,!!point.completed),true);
  }
  function restoreTitle(){
    const title=$("overlay-title");title.classList.remove("result");title.replaceChildren();
    for(const [tag,copy] of [["span","NOX"],["small","THE HOLLOW GARDEN"]]){const e=document.createElement(tag);e.textContent=copy;title.append(e);}
    $("overlay-eyebrow").textContent="UMA LUZ ENTRE AS RAÍZES";$("overlay-copy").innerHTML="O jardim adoeceu.<br>Uma pequena luz ainda resiste.";$("overlay-note").textContent="ESCOLHA SEU MODO E COMECE A JORNADA";
  }
  function returnMenu(){
    flushSave();clearInput();clearEffects();state=M.createMission();currentMode="";accumulator=hitStop=0;encounterTime=messageTime=0;lastHealth=lastBossHP=-1;animation="";animationTime=0;
    $("message").textContent="";$("encounter").hidden=true;$("save-flash").hidden=true;clearTimeout(flashTimer);
    openingSeen=false;tutorialSeen=false;openingPaused=false;revisitSession=false;newRequested=false;newExpectedId=null;runSave=null;saveSeconds=0;saveRunEnabled=saveEligible;
    saveSlot=NoxSave.read(M,saveStorage)||saveSlot;roomsUnlocked=roomsUnlocked||NoxSave.roomsUnlocked(M,saveStorage,saveSlot);restoreTitle();titleSaveUI();syncMode();syncHUD();sound.setMood("menu");sound.setActive(audioCanPlay());$("play").focus({preventScroll:true});
  }
  function askSaveConfirm(action){
    if(saveDialog.open)return;confirmAction=action;
    $("save-confirm-title").textContent=action==="new"?"Começar novamente?":"Voltar ao menu?";
    $("save-confirm-copy").textContent=action==="new"?"O novo jogo substituirá o progresso da jornada anterior quando começar.":"O progresso salvo será mantido. Ao continuar, você voltará à última fogueira salva.";
    $("save-confirm-ok").firstElementChild.textContent=action==="new"?"Novo jogo":"Voltar ao menu";clearInput();saveDialog.showModal();$("save-cancel").focus({preventScroll:true});
  }
  $("save-cancel").addEventListener("click",()=>saveDialog.close());
  saveDialog.addEventListener("close",()=>{if(state.mode==="title")$("play").focus({preventScroll:true});else if(state.mode==="paused")pauseMenuButton.focus({preventScroll:true});});
  $("save-confirm-ok").addEventListener("click",()=>{
    const action=confirmAction;saveDialog.close();confirmAction=null;
    if(action==="menu"){returnMenu();return;}
    newExpectedId=saveSlot?.id||null;revisitSession=false;newRequested=true;runSave=null;saveSeconds=0;state=M.createMission();openingSeen=false;tutorialSeen=false;currentMode="";restoreTitle();titleSaveUI();syncMode();begin();
  });
  newGameButton.addEventListener("click",()=>askSaveConfirm("new"));pauseMenuButton.addEventListener("click",()=>askSaveConfirm("menu"));
  window.addEventListener("pagehide",flushSave);
  window.addEventListener("storage",event=>{if(event.key===NoxSave.KEY&&state.mode==="title"&&!newRequested&&!runSave&&saveEligible){saveSlot=NoxSave.read(M,saveStorage);titleSaveUI();}});


  function fillTravelRooms() {
    const chapter = Number($("travel-chapter").value);
    const rooms = chapter === 1 ? M.ROOMS : chapter === 2 ? M.LAGOON.ROOMS : chapter === 3 ? M.TOWER.ROOMS : M.ABYSS.ROOMS;
    $("travel-room").replaceChildren(...rooms.map((room, index) => {
      const option = document.createElement("option");
      option.value = String(index); option.textContent = `${index + 1} · ${room.crab==='lower'?'Caranguejo do Sino Partido (arena inferior)':room.name}${chapter >= 3 && room.checkpoint ? " (checkpoint)" : ""}`;
      return option;
    }));
  }

  function openTravel(diagnostic=false) {
    if(diagnostic?!(runtime.dev&&testMode):!saveEligible||!roomsUnlocked)return;
    travelFromOptions=!diagnostic;travelChosen=false;
    clearInput();
    if(diagnostic&&["playing","dying"].includes(state.mode)){M.pause(state);syncMode();}
    $("travel-title").textContent=diagnostic?"Navegação de diagnóstico":"Revisitar salas";
    $("travel-note").textContent=diagnostic?"Seleção exclusiva dos testes locais.":"Escolha uma sala. A revisita não altera a campanha salva.";
    $("travel-chapter").value="1";fillTravelRooms();
    if(!diagnostic&&optionsDialog.open)closeOptions();
    $("travel").showModal();$("travel-chapter").focus({preventScroll:true});
  }

  $("travel-chapter").addEventListener("change", fillTravelRooms);
  $("travel-cancel").addEventListener("click", () => $("travel").close());
  $("travel").addEventListener("close", () => {
    const back=travelFromOptions&&!travelChosen,diagnostic=!travelFromOptions&&!travelChosen;
    travelFromOptions=false;travelChosen=false;
    if(diagnostic&&state.mode==="paused")M.start(state);
    clearInput();syncMode();
    if(back&&["title","paused"].includes(state.mode)){showOptions();$("options-revisit").focus({preventScroll:true});}
    else if(state.mode==="playing")$("game").focus({preventScroll:true});
  });
  $("travel-form").addEventListener("submit", event => {
    event.preventDefault();
    const revisit=travelFromOptions&&saveEligible&&roomsUnlocked;
    if(!revisit&&!(runtime.dev&&testMode))return;
    const chapter=Number($("travel-chapter").value),room=Number($("travel-room").value);
    const list=[M.ROOMS,M.LAGOON.ROOMS,M.TOWER.ROOMS,M.ABYSS.ROOMS][chapter-1];
    if(!Number.isInteger(chapter)||!Number.isInteger(room)||!list?.[room])return;
    travelChosen=true;playtest?.invalidate();flushSave();saveRunEnabled=false;runSave=null;
    revisitSession=revisit;openingSeen=true;tutorialSeen=true;openingPaused=false;
    state = M.teleport(chapter,room);
    M.start(state);
    accumulator = hitStop = 0; clearEffects();
    encounterTime = 0;
    $("encounter").hidden = true;
    if(state.tower?.crab&&state.tower.crab.stage!=='chase')crabReveal();
    lastHealth = lastBossHP = -1; animation = ""; animationTime = 0;
    $("travel").close(); clearInput(); syncHUD(); syncMode();
    toast(revisit?"Revisita · campanha salva preservada.":"Sala carregada.", 2);
  });

  function audioCanPlay() {
    return !document.hidden && !openingPaused && ($("tutorial").open || opening?.active || state.mode === "title" && menuAudioUnlocked || ["playing", "dying"].includes(state.mode));
  }

  function syncSound() {
    $("sound").textContent = sound.enabled ? "SOM ON" : "SOM OFF";
    $("sound").setAttribute("aria-label", sound.enabled ? "Desativar som" : "Ativar som");
    $("tutorial-sound").checked = sound.enabled;
    $("pause-audio").firstChild.nodeValue = sound.enabled ? "Som ligado " : "Som desligado ";
    $("pause-audio").setAttribute("aria-pressed", String(sound.enabled));
    const unavailable = menuAudioUnlocked && !sound.context;
    const label = unavailable ? "Som indisponível" : !menuAudioUnlocked ? "Ouvir o jardim" : sound.enabled ? "Som ligado" : "Som desligado";
    $("menu-audio").firstChild.nodeValue = label + " ";
    $("menu-audio").setAttribute("aria-pressed", String(menuAudioUnlocked && sound.enabled));
    $("menu-audio").disabled = !ready || unavailable;
    $("menu-audio-note").textContent = unavailable ? "O jogo também funciona sem áudio."
      : !menuAudioUnlocked ? "Clique no cenário para ouvir a música."
      : !sound.enabled ? "Música e efeitos silenciados. M para ativar."
      : sound.context?.state === "running" ? "Uma luz entre raízes · tema da tela inicial"
      : "Clique em Ouvir o jardim para liberar o áudio.";
  }
  function unlockMenuAudio() {
    sound.setMood("menu");
    sound.unlock();
    menuAudioUnlocked = true;
    if (sound.context && !audioObserved) {
      sound.context.addEventListener("statechange", syncSound);
      audioObserved = true;
    }
    sound.setActive(audioCanPlay());
    syncSound();
  }
  function menuSound() {
    if (!menuAudioUnlocked) unlockMenuAudio();
    else toggleSound();
  }
  const optionsDialog=$("options-dialog");let optionsReturnFocus=null;
  function optionsChoices(){return [state.mode==="title"?$("menu-audio"):$("pause-audio"),$("master-volume"),$("music-volume"),$("effects-volume"),...modeButtons,$("pause-fullscreen"),...(mobileMode?[$("touch-size"),$("touch-opacity")]:[]),$("options-reduced"),$("options-revisit"),$("options-close")].filter(e=>!e.hidden&&!e.disabled);}
  function optionsMove(direction){const list=optionsChoices(),at=list.indexOf(document.activeElement);list[at<0?0:(at+direction+list.length)%list.length]?.focus({preventScroll:true});}
  function showOptions(){
    if(!ready||optionsDialog.open||!["title","paused"].includes(state.mode))return;
    optionsReturnFocus=document.activeElement;clearInput();
    $("options-mode-slot").append($("input-mode-selection"));
    const title=state.mode==="title";$("menu-audio").hidden=!title;$("menu-audio-note").hidden=!title;$("pause-audio").hidden=title;
    roomsUnlocked=roomsUnlocked||(saveEligible&&NoxSave.roomsUnlocked(M,saveStorage,saveSlot));$("options-revisit").hidden=!roomsUnlocked||!saveEligible;
    syncSound();syncReducedUI();optionsDialog.showModal();optionsChoices()[0]?.focus({preventScroll:true});
  }
  function closeOptions(){if(optionsDialog.open)optionsDialog.close();}
  optionsDialog.addEventListener("cancel",event=>{event.preventDefault();closeOptions();});
  optionsDialog.addEventListener("close",()=>{
    $("title-mode-slot").append($("input-mode-selection"));clearInput();sound.setActive(audioCanPlay());
    if(!$("travel").open)(optionsReturnFocus?.isConnected?optionsReturnFocus:$("play")).focus({preventScroll:true});
  });
  function showTutorial(startOnClose = false) {
    if (!ready || $("tutorial").open) return;
    tutorialReturnFocus = document.activeElement;
    tutorialStart = state.mode === "title" && startOnClose;
    tutorialResume = ["playing", "dying"].includes(state.mode);
    if (tutorialResume) M.pause(state);
    clearInput();
    syncMode();
    if (state.mode === "title") unlockMenuAudio();
    else sound.unlock();
    sound.setActive(!document.hidden);
    syncSound();
    $("tutorial-start").firstElementChild.textContent = tutorialStart ? "Começar jornada" : tutorialResume ? "Voltar ao jogo" : state.mode === "title" ? "Voltar ao menu" : "Voltar";
    $("tutorial-note").textContent = tutorialStart ? "Enter para começar · Esc para voltar ao menu"
      : state.mode === "title" ? "Enter ou Esc para voltar ao menu"
      : "Enter ou Esc para voltar · H ou ? para rever os controles";
    if(mobileMode)$("tutorial-note").textContent="Toque no botão abaixo para continuar.";
    $("tutorial").showModal();
    $("tutorial-start").focus({ preventScroll: true });
  }
  function closeTutorial(continueStart = true) {
    if (!$("tutorial").open) return;
    $("tutorial").close();
    if (tutorialStart && continueStart || tutorialResume) tutorialSeen = true;
    clearInput();
    if (tutorialStart && continueStart || tutorialResume) begin();
    else {
      if(newRequested&&state.mode==="title"){newRequested=false;newExpectedId=null;titleSaveUI();}
      sound.setActive(audioCanPlay());
      const target = tutorialReturnFocus?.isConnected ? tutorialReturnFocus : $("play");
      target.focus({ preventScroll: true });
    }
  }

  function clearInput() {
    keys.clear();
    touch.reset();
    gamepad.reset();padFrame={...padFrame,axis:0,down:{},pressed:{},released:{}};padNavDir=0;padNavTime=0;
    jumpPressed = jumpReleased = dashPressed = dropPressed = shootPressed = parryPressed = false;
    state.player.jumpBuffer = 0;
  }
  function toast(text, seconds = 2.8) {
    $("message").textContent = text;
    messageTime = seconds;
  }
  function syncMode() {
    syncTouchUI();
    if (currentMode === state.mode) return;
    currentMode = state.mode;
    document.body.dataset.gameMode = state.mode;
    const playing = state.mode === "playing";
    const cinematic = state.mode === "dying";
    const active = playing || cinematic;
    const title = state.mode === "title";
    reportButton.hidden=!(playtest?.started&&!title&&!active);
    if(reportButton.hidden===false)playtest.persist(sessionStorage,true);
    $("overlay").classList.toggle("title-screen", title);
    $("overlay").classList.toggle("paused-screen", state.mode === "paused");
    $("overlay").hidden = active;
    $("hud").hidden = title || M.entranceActive(state);
    const axo = state.lagoon?.axolote, mini = state.abyss ? M.ABYSS.miniBoss(state) : M.TOWER.miniBoss(state);
    visibility("boss-hud", bossHidden(mini, axo));
    $("pause").textContent = state.mode === "paused" ? "▷" : "Ⅱ";
    $("pause").setAttribute("aria-label", state.mode === "paused" ? "Continuar" : "Pausar");
    $("encounter").hidden = !playing || encounterTime <= 0;
    sound.setActive(audioCanPlay());
    if (cinematic) {
      clearInput();
      encounterTime = 0;
      $("encounter").hidden = true;
      toast("A corrupção se desfaz…", C.deathDuration);
      return;
    }
    if(title){titleSaveUI();return;}
    if(playing)return;
    if(state.mode==="paused"){flushSave();pauseSaveUI();}
    clearInput();
    $("overlay-title").classList.add("result");
    const data = {
      paused: ["O JARDIM ESPERA", "Pausa", "Respire. Sua jornada ainda não acabou.", "Continuar", "ESC OU P PARA VOLTAR"],
      lost: state.abyss ? ["O ABISMO CARMESIM","As cinzas esperam.","Você voltará a "+M.ABYSS.ROOMS[state.abyssCheckpoint ?? 0].name+", com sangue e escudos restaurados.","Voltar ao checkpoint","ENTER OU R PARA RECOMEÇAR"] : state.tower ? ["NEM TODA LUZ SE APAGA", "Tente mais uma vez.",
        `Você voltará a ${M.TOWER.ROOMS[state.towerCheckpoint ?? 0].name}, com os escudos e o sangue restaurados.`,
        "Voltar ao checkpoint", "ENTER OU R PARA RECOMEÇAR"] :
        ["NEM TODA LUZ SE APAGA", "Tente mais uma vez.", "Leia os movimentos. Encontre a abertura.", "Tentar novamente", "DICA: O DASH ATRAVESSA ATAQUES. PULE AS ONDAS NO CHÃO."],
      won: state.abyss?.ending?.done ? ["O JARDIM VOLTOU A RESPIRAR","Uma pequena luz.","Nox encontrou quem procurava.",saveEligible?"Menu principal":"Jogar novamente","FIM DA JORNADA"] : state.abyss ? ["O ABISMO CARMESIM","A escuridão continua.","A catedral aguarda. O confronto final ainda não começou.","Jogar novamente","FIM DO TRECHO DISPONÍVEL"] : state.tower ? ["O CAMPANÁRIO DOS ECOS", "O sino silenciou.", "Você derrotou o Caranguejo do Sino Partido.", "Jogar novamente", "FIM DO CAPÍTULO TRÊS · OBRIGADO POR JOGAR"] : state.lagoon
        ? ["A GRUTA FICOU PARA TRÁS", "O caminho continua.", "Você atravessou o trecho jogável da gruta.", "Jogar novamente", "FIM DO TRECHO DISPONÍVEL · OBRIGADO POR JOGAR"]
        : ["O JARDIM VOLTOU A RESPIRAR", "Uma pequena luz.", "O Jardineiro Oco encontrou seu descanso.", "Jogar novamente", "FIM DA DEMO 0.4.0 · OBRIGADO POR JOGAR"],
    }[state.mode];
    $("overlay-eyebrow").textContent = data[0];
    $("overlay-title").replaceChildren();
    const heading = document.createElement("span"), subtitle = document.createElement("small");
    heading.textContent = data[1];
    subtitle.textContent = "NOX · THE HOLLOW GARDEN";
    $("overlay-title").append(heading, subtitle);
    const seconds = Math.floor(state.elapsed);
    const activeRoom=state.abyss?M.ABYSS.ROOMS[state.abyss.room]:state.tower?M.TOWER.ROOMS[state.tower.room]:state.lagoon?M.LAGOON.ROOMS[state.lagoon.room]:state.journey?M.ROOMS[state.room]:null;
    $("overlay-copy").textContent = state.mode==="paused"&&activeRoom ? activeRoom.name : state.mode === "won" && !state.abyss?.ending?.done
      ? `${data[2]} ${state.stomps} acertos · ${Math.floor(seconds / 60)}min ${seconds % 60}s · ${state.hits} dano(s) recebido(s).`
      : data[2];
    $("play-label").textContent = data[3];
    $("overlay-note").textContent = data[4];
    $("play").focus({ preventScroll: true });
  }
  function visibility(id, hidden) {
    const element = $(id);
    if (element.hidden !== hidden) element.hidden = hidden;
  }
  function bossHidden(mini, axo) {
    if (state.mode !== "playing" && state.mode !== "dying") return true;
    if (mini) return mini.action === "intro" || mini.action === "chase" || (mini.hp <= 0 && mini.deathTime >= .8);
    if (axo) return axo.action === "intro" || axo.action === "defeated";
    return !M.inBossRoom(state) || M.entranceActive(state) || !!state.reward;
  }
  function syncHUD() {
    const p = state.player;
    const portrait = p.doubleJumpUnlocked ? "stage3" : p.parryUnlocked ? "stage2" : M.noxWorn(state) ? "worn" : "original";
    const portraitImage = $("nox-portrait-img");
    if (portraitImage.dataset.stage !== portrait) {
      portraitImage.dataset.stage = portrait;
      portraitImage.src = "assets/ui/nox-portrait-" + portrait + ".png";
    }
    window.NoxProgression?.hud(state);
    syncTouchUI();
    visibility("hud", state.mode === "title" || M.entranceActive(state) || !!state.abyss?.ending || !!(state.abyss?.final?.awake&&state.abyss.final.action==="intro"&&state.mode==="playing"));
    const axo = state.lagoon?.axolote, mini = state.abyss ? M.ABYSS.miniBoss(state) : M.TOWER.miniBoss(state);
    visibility("boss-hud", bossHidden(mini, axo));
    // The route and temporary notices use the same strip below the play area.
    scene?.routeLabel?.setVisible(!state.tower && !state.abyss && state.mode === "playing"
      && !$("message").textContent && $("reward-caption").hidden);
    const healthKey = `${p.hp}:${p.bloodUnlocked}:${p.extraShield}`;
    if (lastHealth !== healthKey) {
      lastHealth = healthKey;
      $("health").replaceChildren(...Array.from({ length: C.playerHP }, (_, i) => {
        const heart = document.createElement("span");
        heart.className = `heart${i >= p.hp ? " empty" : ""}`;
        heart.setAttribute("aria-hidden", "true");
        return heart;
      }));
      if (p.bloodUnlocked) {
        const shield = document.createElement("span");
        shield.className = `heart extra-shield${p.extraShield ? "" : " empty"}`;
        shield.title = p.extraShield ? "Escudo regenerável pronto" : "Escudo regenerável recarregando";
        shield.setAttribute("aria-hidden", "true");
        $("health").append(shield);
      }
      $("health").setAttribute("aria-label", `${p.hp} de ${C.playerHP} pontos de vida${p.bloodUnlocked ? `; escudo regenerável ${p.extraShield ? "pronto" : "recarregando"}` : ""}`);
    }
    const dashPercent = Math.round(Math.max(0, Math.min(100, (1 - p.dashCooldown / C.dashCooldown) * 100)));
    if (dashPercent !== lastDashPercent) {
      $("dash-meter").setAttribute("aria-valuenow", String(dashPercent));
      $("dash-meter").parentElement.classList.toggle("dash-ready", dashPercent===100);
      $("dash-meter").firstElementChild.style.width = `${dashPercent}%`;
      if (lastDashPercent === 100 || dashPercent === 100 || lastDashPercent < 0) {
        $("dash-label").textContent = dashPercent === 100 ? "DASH PRONTO" : "RECARREGANDO";
      }
      lastDashPercent = dashPercent;
    }
    const boss = mini || axo || state.boss, maxHP = mini ? mini.maxHP : axo ? axo.maxHP : C.bossHP;
    const name = mini ? mini.name : axo ? "Axolote Ancestral" : "O Jardineiro Oco";
    if (lastBossHP === boss.hp && lastBossName === name && lastBossMax === maxHP) return;
    lastBossName = name;
    lastBossMax = maxHP;
    $("boss-hud").querySelector("small").textContent = mini ? mini.kind==="sequestrador"?("CONFRONTO FINAL · "+["I","II","III"][Math.max(0,Math.min(2,(mini.phase||1)-1))]):state.abyss ? "GUARDIÃO DO ABISMO" : "GUARDIÃO DO CAMPANÁRIO" : axo ? "GUARDIÃO DO LAGO" : "GUARDIÃO DA ESTUFA";
    $("boss-hud").querySelector("strong").textContent = name;
    $("boss-fill").style.width = `${Math.max(0, boss.hp) / maxHP * 100}%`;
    $("boss-hud").setAttribute("aria-label", `${name}: ${boss.hp} de ${maxHP} pontos de vida`);
    lastBossHP = boss.hp;
  }
  function crabReveal(){
    encounterTime=2.3;$("encounter").classList.add("boss-reveal");
    $("encounter").firstElementChild.textContent="GUARDIÃO DO CAMPANÁRIO";
    $("encounter").lastElementChild.textContent=state.tower.crab.name;
  }
  function begin() {
    if (!ready) return;
    if (opening?.active) return;
    if ($("tutorial").open) { closeTutorial(); return; }
    if(saveDialog.open)return;
    if(state.mode==="title"&&saveEligible&&saveSlot&&!newRequested&&!runSave){
      if(saveSlot.completed){askSaveConfirm("new");return;}
      const restored=NoxSave.restore(M,saveSlot);
      if(restored){state=restored;runSave=saveSlot;saveSeconds=saveSlot.elapsed;openingSeen=true;tutorialSeen=true;lastHealth=lastBossHP=-1;}
    }
    if(state.mode==="won"&&saveEligible){returnMenu();return;}
    if (state.mode === "title" && !tutorialSeen) { showTutorial(true); return; }
    sound.unlock();
    syncSound();
    if (state.mode === "title" && state.journey && !openingSeen) {
      clearInput();
      accumulator = hitStop = 0;
      $("overlay").hidden = true;
      sound.setMood("silence");
      sound.setActive(audioCanPlay());
      openingPaused = false;
      opening.start();
      sound.setActive(audioCanPlay());
      return;
    }
    if (state.mode === "lost" || state.mode === "won") restart();
    else {
      M.start(state);
      if(saveRunEnabled&&!runSave&&state.campaign){const initial=NoxSave.make(M,1,0,0);persistSave(initial,true,newExpectedId);newRequested=false;newExpectedId=null;}
      if(endingPreview&&M.ABYSS.previewEnding(state))for(const event of state.events)processEvent(event);
      if(practicePreview)toast("C / LB: rebata no momento do projétil. R ou pausa reinicia.",5);
      encounterTime = 0;
      if(state.tower?.crab&&state.tower.crab.stage!=='chase')crabReveal();
      clearInput();
      syncMode();
      $("game").focus({ preventScroll: true });
    }
  }
  function restart() {
    if (!ready) return;
    if(state.mode==="won"&&saveEligible){returnMenu();return;}
    if (state.mode === "title" && !tutorialSeen) { showTutorial(true); return; }
    if(playtest?.completed)playtest.reset();else playtest?.retry(state);
    state = practicePreview?M.createParryPractice():endingPreview?M.teleport(4,M.ABYSS.ROOMS.length-1):chalicePreview && !state.lagoon && !state.tower && !state.abyss ? M.createRewardPreview() : M.retry(state);
    M.start(state);
    accumulator = hitStop = 0;
    clearEffects();
    encounterTime = 0;
    $("encounter").hidden = true;
    lastHealth = -1;
    animation = "";
    animationTime = 0;
    clearInput();
    if(endingPreview&&M.ABYSS.previewEnding(state)){for(const event of state.events)processEvent(event);toast("",0);syncMode();$("game").focus({preventScroll:true});return;}
    if(practicePreview){toast("C / LB: rebata no momento do projétil. R ou pausa reinicia.",5);syncMode();$("game").focus({preventScroll:true});return;}
    const retryMessage = state.abyss
      ? (M.ABYSS.ROOMS[state.abyss.room].checkpoint ? "Fogueira restaurada." : "De volta ao início do Abismo.")
      : state.tower ? (M.TOWER.ROOMS[state.tower.room].checkpoint ? "Checkpoint restaurado." : "De volta ao início do Campanário.")
      : state.lagoon ? (M.LAGOON.ROOMS[state.lagoon.room].checkpoint ? "Checkpoint restaurado." : "De volta à margem.")
      : state.checkpoint ? "Checkpoint restaurado." : state.restReached ? "Alento de seiva restaurado." : "Mais uma tentativa.";
    toast(retryMessage, 2);
    syncMode();
    $("game").focus({ preventScroll: true });
  }
  function togglePause() {
    if (!ready) return;
    if (state.mode === "playing" || state.mode === "dying") M.pause(state);
    else if (state.mode === "paused") M.start(state);
    clearInput();
    syncMode();
  }
  function toggleSound() {
    sound.toggle();
    syncSound();
    sound.setActive(audioCanPlay());
  }
  const appleMobile = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const installedMode = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches ||
    (!document.fullscreenElement && matchMedia("(display-mode: fullscreen)").matches);
  function syncFullscreenUI(){
    const installed=installedMode(), active=!!document.fullscreenElement;
    const native=!!document.fullscreenEnabled && typeof document.querySelector(".game-frame").requestFullscreen==="function";
    const mobile=mobileMode||NoxMobileArt.mobile;
    const label=installed?"Modo aplicativo ativo":active?"Sair da tela cheia":mobile&&(!native||appleMobile())?"Jogar como aplicativo":"Tela cheia";
    $("menu-fullscreen").setAttribute("aria-pressed",String(active||installed));
    $("menu-fullscreen").lastElementChild.textContent=mobile||active?label:"Recomendamos jogar em tela cheia.";
    $("pause-fullscreen").firstChild.nodeValue=label+" ";
    $("fullscreen").setAttribute("aria-label",label);
    $("menu-fullscreen").disabled=installed;$("pause-fullscreen").disabled=installed;
  }
  function showInstallHelp(){
    $("install-copy").textContent=appleMobile()?
      "Abra no Safari, toque em Compartilhar → Adicionar à Tela de Início. Se aparecer, ative Abrir como App Web. Abra o ícone do Nox e gire o celular.":
      "No menu do navegador, escolha Instalar app ou Adicionar à tela inicial, se disponível. Depois abra o ícone do Nox e gire o celular.";
    $("install-dialog").showModal();
  }
  async function fullscreen() {
    if(installedMode())return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if(appleMobile())showInstallHelp();
      else if(document.fullscreenEnabled && typeof document.querySelector(".game-frame").requestFullscreen==="function")
        await document.querySelector(".game-frame").requestFullscreen();
      else if(mobileMode||NoxMobileArt.mobile)showInstallHelp();
      else toast("Tela cheia indisponível neste navegador.");
    } catch {
      if(mobileMode||NoxMobileArt.mobile)showInstallHelp();
      else toast("Tela cheia indisponível neste navegador.");
    }
  }
  $("install-close").addEventListener("click",()=>$("install-dialog").close());
  // iOS may otherwise interpret very fast successive taps as page gestures.
  // Scrollable menus and range controls keep their normal touch behavior.
  touchPanel.addEventListener("touchend",event=>{
    if(mobileMode&&!touchPanel.hidden&&event.target.closest("[data-touch]")&&event.cancelable)event.preventDefault();
  },{passive:false});
  document.querySelector(".game-frame").addEventListener("dblclick",event=>{
    if(mobileMode&&event.cancelable)event.preventDefault();
  });
  for(const name of ["gesturestart","gesturechange"]){
    touchPanel.addEventListener(name,event=>{if(mobileMode&&event.cancelable)event.preventDefault();},{passive:false});
  }
  $("play").addEventListener("click", begin);
  modeButtons[0].addEventListener("click",()=>setInputMode(false));
  modeButtons[1].addEventListener("click",()=>setInputMode(true));
  const touchOrientation=matchMedia("(orientation: landscape)");
  touchOrientation.addEventListener?.("change",()=>{if(mobileMode)clearInput();});
  const inputQuery=new URLSearchParams(location.search).get("mobile");
  const autoMobile=matchMedia("(pointer: coarse)").matches||(navigator.maxTouchPoints>0&&innerWidth<=1024);
  setInputMode(inputQuery==="1"||(!watchLocal&&inputQuery!=="0"&&autoMobile));
  $("pause").addEventListener("click", togglePause);
  $("browser-pause").addEventListener("click", togglePause);
  $("sound").addEventListener("click", toggleSound);
  $("help").addEventListener("click", () => showTutorial());
  $("menu-controls").addEventListener("click", () => { sound.play("menuSelect"); showTutorial(); });
  $("menu-options").addEventListener("click",showOptions);$("pause-options").addEventListener("click",showOptions);$("options-close").addEventListener("click",closeOptions);$("options-revisit").addEventListener("click",()=>openTravel(false));
  $("menu-audio").addEventListener("click", menuSound);
  document.querySelector(".game-frame").addEventListener("pointerdown", event => {
    if (ready && state.mode === "title" && !menuAudioUnlocked && !$("tutorial").open && !event.target.closest("#menu-audio,#menu-options,#options-dialog")) unlockMenuAudio();
  });
  $("tutorial-start").addEventListener("click", () => closeTutorial());
  $("tutorial-sound").addEventListener("change", toggleSound);
  $("tutorial").addEventListener("cancel", event => {
    event.preventDefault();
    closeTutorial(false);
  });
  $("fullscreen").addEventListener("click", fullscreen);
  $("menu-fullscreen").addEventListener("click", fullscreen);
  $("pause-fullscreen").addEventListener("click", fullscreen);
  $("pause-controls").addEventListener("click", () => showTutorial());
  $("pause-restart").addEventListener("click", restart);
  $("pause-audio").addEventListener("click", toggleSound);
  document.addEventListener("fullscreenchange",()=>{
    syncFullscreenUI();requestAnimationFrame(()=>scene?.scale?.refresh());
  });
  for(const mode of ["standalone","fullscreen"]) matchMedia("(display-mode: "+mode+")").addEventListener?.("change",syncFullscreenUI);
  function syncReducedUI(){
    $("accessibility").textContent=reduced?"Efeitos reduzidos ✓":"Reduzir efeitos";
    $("options-reduced").setAttribute("aria-pressed",String(reduced));$("options-reduced").lastElementChild.textContent=reduced?"Ativado":"Desativado";
  }
  function toggleReduced(){reduced=!reduced;syncReducedUI();}
  $("accessibility").addEventListener("click",toggleReduced);$("options-reduced").addEventListener("click",toggleReduced);syncReducedUI();
  const jumpKeys = new Set(["Space", "KeyW", "ArrowUp"]);
  const dashKeys = new Set(["ShiftLeft", "ShiftRight"]);
  const motionKeys = new Set(["KeyA", "KeyD", "ArrowLeft", "ArrowRight", ...jumpKeys, ...dashKeys]);
  window.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || !ready) return;
    if($("install-dialog").open)return;
    if(optionsDialog.open){
      if(event.code==="Escape"){event.preventDefault();closeOptions();}
      else if(["ArrowUp","ArrowDown"].includes(event.code)){event.preventDefault();optionsMove(event.code==="ArrowDown"?1:-1);}
      return;
    }
    if (opening?.active) {
      if (event.code === "Tab") {
        event.preventDefault();
        const next = $("opening-next"), skip = $("opening-skip");
        (document.activeElement === next ? skip : next).focus();
      } else if (["Enter", "Space"].includes(event.code)) {
        event.preventDefault();
        if (!event.repeat) {
          if (document.activeElement === $("opening-skip")) opening.finish();
          else opening.advance();
        }
      } else if (event.code === "Escape") {
        event.preventDefault(); opening.escape(true);
      } else if (event.code === "KeyM" && !event.repeat) {
        event.preventDefault(); toggleSound();
      } else if (event.code.startsWith("Arrow")) event.preventDefault();
      return;
    }
    if ($("tutorial").open) {
      if (event.repeat) return;
      if (event.code === "Tab") {
        const first = $("tutorial-sound"), last = $("tutorial-start");
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      } else if (event.code === "KeyM") { event.preventDefault(); toggleSound(); }
      else if (event.code === "Enter") { event.preventDefault(); closeTutorial(); }
      return;
    }
    if(saveDialog.open){if(event.code==="Escape"){event.preventDefault();saveDialog.close();}else if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.code)){event.preventDefault();(document.activeElement===$("save-cancel")?$("save-confirm-ok"):$("save-cancel")).focus();}return;}
    if ($("travel").open) return;
    if (event.target?.matches?.(".audio-volumes input[type=range]")&&["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","PageUp","PageDown","Space","Enter"].includes(event.code)) return;
    if (state.mode === "title") {
      if (event.target.closest?.("a,button,input") && !event.target.closest(".game-frame")) return;
      if (event.repeat) { if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) event.preventDefault(); return; }
      const audioActivation = [$("menu-audio"),$("menu-options")].includes(document.activeElement) && ["Enter", "Space"].includes(event.code);
      if (!menuAudioUnlocked && !audioActivation && !["Tab", "Escape", "KeyM"].includes(event.code)) unlockMenuAudio();
      if (["ArrowUp", "ArrowDown"].includes(event.code)) {
        event.preventDefault();
        const buttons = [$("play"), $("menu-controls"), $("menu-options"), ...modeButtons,$("menu-fullscreen"),newGameButton].filter(button => !button.disabled&&!button.hidden);
        const current = buttons.indexOf(document.activeElement), direction = event.code === "ArrowDown" ? 1 : -1;
        buttons[(current + direction + buttons.length) % buttons.length].focus({ preventScroll: true });
      } else if (["Enter", "Space"].includes(event.code)) {
        event.preventDefault();
        if(modeButtons.includes(document.activeElement)||document.activeElement===newGameButton)document.activeElement.click();
        else if (document.activeElement === $("menu-controls")) showTutorial();
        else if (document.activeElement === $("menu-options")) showOptions();
        else if (document.activeElement === $("menu-fullscreen")) fullscreen();
        else { sound.play("menuSelect"); begin(); }
      } else if (event.code === "KeyM") {
        event.preventDefault();
        if (!menuAudioUnlocked) { sound.toggle(); unlockMenuAudio(); } else toggleSound();
      } else if (event.code === "KeyH") { event.preventDefault(); showTutorial(); }
      else if (event.code === "KeyF") { event.preventDefault(); fullscreen(); }
      return;
    }
    if (["ArrowDown", "KeyS"].includes(event.code) && state.mode === "playing") {
      event.preventDefault();
      if (!event.repeat) dropPressed = true;
      return;
    }
    if (event.code === "KeyC" && state.mode === "playing") {
      event.preventDefault(); if (!event.repeat) parryPressed = true; return;
    }
    if (event.code === "KeyX" && state.mode === "playing") {
      event.preventDefault();
      if (!event.repeat) shootPressed = true;
      return;
    }
    if (motionKeys.has(event.code) && state.mode === "playing") {
      event.preventDefault();
      if (!keys.has(event.code) && !event.repeat) {
        if (jumpKeys.has(event.code)) jumpPressed = true;
        if (dashKeys.has(event.code)) dashPressed = true;
      }
      keys.add(event.code);
      return;
    }
    if (event.repeat) return;
    if (state.mode === "paused" && ["ArrowUp", "ArrowDown"].includes(event.code)) {
      event.preventDefault();
      const buttons = [$("play"), $("pause-controls"), $("pause-restart"), $("pause-options"), reportButton,pauseMenuButton].filter(e=>!e.hidden);
      const i = buttons.indexOf(document.activeElement);
      buttons[(i + (event.code === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length].focus({ preventScroll: true });
      return;
    }
    if (!reportButton.hidden&&document.activeElement===reportButton&&["Enter","Space"].includes(event.code)){event.preventDefault();reportButton.click();return;}
    if (state.mode === "paused" && ["Enter", "Space"].includes(event.code) && (document.activeElement?.closest(".pause-only")||modeButtons.includes(document.activeElement))) {
      event.preventDefault(); document.activeElement.click(); return;
    }
    if (["Escape", "KeyP"].includes(event.code)) { event.preventDefault(); togglePause(); }
    else if (event.code === "KeyR") { event.preventDefault(); restart(); }
    else if (event.code === "KeyM") { event.preventDefault(); toggleSound(); }
    else if (event.code === "KeyF") { event.preventDefault(); fullscreen(); }
    else if (event.code === "KeyH") { event.preventDefault(); showTutorial(); }
    else if (event.code === "Enter" && state.mode !== "playing") { event.preventDefault(); begin(); }
  });
  window.addEventListener("keyup", event => {
    if (event.code === "Escape") opening?.escape(false);
    keys.delete(event.code);
    if (jumpKeys.has(event.code) && ![...jumpKeys].some(key => keys.has(key))&&!padFrame.down.jump&&!touch.held("jump")) jumpReleased = true;
  });
  const leave = () => {
    if (opening?.active) { openingPaused = true; opening.escape(false); sound.setActive(false); clearInput(); return; }
    M.pause(state);
    clearInput();
    syncMode();
    sound.setActive(false);
  };
  window.addEventListener("blur", leave);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) leave();
    else {
      openingPaused = false;
      if (state.mode === "title" || $("tutorial").open) sound.setActive(audioCanPlay());
    }
  });
  window.addEventListener("focus", () => {
    openingPaused = false;
    sound.setActive(audioCanPlay());
  });

  function clearEffects() {
    effects.length = 0;
    if(scene?.contactMarks)scene.contactMarks.length=0;
    window.NoxProgression?.clear(scene);
    for (const ghost of ghosts) ghost.image.destroy();
    ghosts.length = 0;
    scene?.impactMotes?.setVisible(false);
  }

  function burst(event) {
    const blood = event.type.startsWith("blood");
    const purple = ["stomp", "phase", "bossDying", "deathBurst", "slam", "guard"].includes(event.type);
    const color = event.type === "parryGuardBreak" ? 0x9bdad4 : event.type === "deathBurst" ? 0xd3e8c8 : purple ? 0xc4a0ed : event.type === "hurt" ? 0xf0dfce : 0xb8cec0;
    const amount = reduced ? 3 : event.type === "deathBurst" ? 65 : event.type === "stomp" ? 26 : 12;
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2, velocity = 35 + Math.random() * (purple ? 260 : 120);
      effects.push({ x: event.x, y: event.y, vx: Math.cos(a) * velocity, vy: Math.sin(a) * velocity - 50, life: 0.35 + Math.random() * 0.5, max: 0.85,
        color: blood ? i % 2 ? 0xb92b4e : 0x9650c5 : color, size: 1 + Math.random() * 3 });
    }
  }
  function processEvent(event) {
    // Creature-specific cues, with position attenuation. Render/audio only.
    const region = state.abyss ? "abyss" : state.tower ? "tower" : state.lagoon ? "lagoon" : "garden";
    const enemies = state.abyss?.mobs || state.tower?.mobs || state.lagoon?.mobs || state.enemies || [];
    const needsCreature = ["enemyWarning","enemyDeath","enemyRetreat","charge"].includes(event.type);
    const nearest = needsCreature && !event.kind && Number.isFinite(event.x) ? enemies.reduce((best, e) =>
      !best || Math.hypot(e.x-event.x,(e.y||0)-(event.y||0)) < Math.hypot(best.x-event.x,(best.y||0)-(event.y||0)) ? e : best, null) : null;
    const dx = Number.isFinite(event.x) ? event.x - state.player.x : 0;
    const finalActive=state.abyss?.final?.awake&&!state.abyss.final.defeated;
    if(!(finalActive&&["charge","spore","enemySlam"].includes(event.type)))sound.play(event.type, { region, creature: event.kind || nearest?.kind, distance: Math.hypot(dx,Number.isFinite(event.y)?event.y-state.player.y:0), pan: dx, pattern:event.pattern, phase:event.phase, combo:event.combo, ability:event.ability });
    if(event.type==="abyssRoom"){clearEffects();encounterTime=0;$("encounter").classList.remove("boss-reveal");const r=M.ABYSS.ROOMS[event.room];toast(r.checkpoint?"Fogueira acesa. Escudos e sangue restaurados.":event.room===0?"O Abismo Carmesim — a origem da corrupção":r.threshold?"A catedral aguarda.":r.name,3);if(event.room===0&&!reduced)scene.cameras.main.shake(480,.004,true);}
    if(event.type==="abyssFall")toast("De volta à margem. Escudo perdido.",2);
    if(event.type==="abyssSeal"){toast("Selo ativo! Atravesse depressa.",2.5);sound.play("bloodHit");}
    if(event.type==="abyssSolved")toast("Selo superado.",2);
    if(event.type==="abyssPlate"){toast("Os jatos cessaram! Atravesse depressa.",2.5);sound.play("relay");}
    if(event.type==="abyssPlateSolved"){toast("Ponte superada.",2);sound.play("checkpoint");}
    if(event.type==="abyssLocked")toast(state.abyss.echo&&!state.abyss.echo.complete?"Rebata o disparo azul na entrada.":state.abyss.mobs.some(e=>e.hp>0)?"Derrote os inimigos para liberar a passagem.":state.abyss.plate&&!state.abyss.plate.complete?"Ative o piso de pressão e atravesse.":"Ative o selo de sangue e atravesse.",3);
    if(event.type==="abyssShieldBreak"){toast("Proteção rompida. Ataque na abertura!",2);sound.play("bloodHit");burst(event);}
    if(event.type==="abyssMiniReveal"){encounterTime=2.2;$("encounter").classList.add("boss-reveal");$("encounter").firstElementChild.textContent="GUARDIÃO DO ABISMO";$("encounter").lastElementChild.textContent=event.name;sound.play("bossReveal");if(!reduced)scene.cameras.main.shake(280,.004,true);}
    if(event.type==="abyssMiniDefeated"){toast(event.name+" repousa nas cinzas.",3);sound.play("checkpoint");}
    if(event.type==="finalReveal"){encounterTime=event.duration||5.2;$("encounter").classList.add("boss-reveal");$("encounter").firstElementChild.textContent="O ÚLTIMO CONFRONTO";$("encounter").lastElementChild.textContent=event.name;messageTime=0;$("message").textContent="";sound.setMood("silence");sound.prepareMood?.("vesper");if(!reduced)scene.cameras.main.shake(350,.003,true);}
    if(event.type==="finalPhase"){sound.duckMusic?.(.85);if(!reduced)scene.cameras.main.shake(300,event.phase===3?.006:.004,true);}
    if(event.type==="finalRoar"){if(!reduced)scene.cameras.main.shake(420,.006,true);}
    if(event.type==="finalShieldBreak"){burst(event);if(!reduced)scene.cameras.main.shake(100,.002,true);}
    if(event.type==="finalAttack"&&!reduced&&["dive","wall","wave","bones"].includes(event.pattern))scene.cameras.main.shake(110,.0017,true);
    if(event.type==="finalRefill"){sound.play("bloodRestore");toast("Uma reserva de sangue despertou.",1.6);}
    window.NoxProgression?.event(scene,state,event,reduced,toast);
    if(event.type==="parrySuccess"){hitStop=Math.max(hitStop,.028);if(!reduced)scene.cameras.main.shake(85,.0014,true);}
    if(event.type==="parryGuardBreak"){burst(event);hitStop=Math.max(hitStop,.035);if(!reduced)scene.cameras.main.shake(105,.0019,true);}
    if(event.type==="finalReunion"){clearInput();clearEffects();encounterTime=0;messageTime=0;$("message").textContent="";$("encounter").hidden=true;}
    if(event.type==="finalDoor"){sound.play("openingRibbon");}
    if(event.type==="abyssComplete"){messageTime=0;$("message").textContent="";}
    /* Abyss hazard audio is handled by SceneAudio. */
    if (event.type === "towerRoom") { clearEffects(); encounterTime = 0; const room=M.TOWER.ROOMS[event.room];toast(room.name, 2);
      const mini=M.TOWER.miniBoss(state);if(mini && room.crab !== 'chase'){encounterTime=2; $("encounter").classList.add("boss-reveal");$("encounter").firstElementChild.textContent="GUARDIÃO DO CAMPANÁRIO";$("encounter").lastElementChild.textContent=mini.name;} }
    if (event.type === "towerCheckpoint") { toast("Checkpoint ativado. Escudos e sangue restaurados.", 3); burst(event); }
    if (event.type === "towerWeightOn") toast("Contrapeso energizado. Suba!", 2);
    if (event.type === "towerWeightSolved") toast("Contrapeso superado.", 2);
    if (event.type === "towerGateLocked") toast(state.tower.echo&&!state.tower.echo.complete&&state.tower.mobs.every(e=>!e.hp)?"Fique junto à porta e use a Contra-Maré.":"Derrote os inimigos e conclua os mecanismos.", 3);
    if(event.type==="echoSolved")toast("Eco devolvido.",1.2);
    if (event.type === "towerSeal") toast("Mecanismo ativado.", 1.3);
    if (event.type === "towerShieldBreak") {sound.play("bloodHit");burst(event);toast("Proteção rompida.",1.25);}
    if (event.type === "towerImpact") {sound.play("slam");burst(event);if(!reduced)scene.cameras.main.shake(180,.003,true);}
    if (event.type === "towerMimic") sound.play("enemyWarning");
    if (event.type === "crabArrival") { if(!reduced){scene.cameras.main.flash(350,155,82,121,true);scene.cameras.main.shake(1100,.008,true);} }
    if (event.type === "crabBell") {if(!reduced)scene.cameras.main.shake(500,.006,true);}
    if (event.type === "towerCrabChase") {toast("As correntes despertaram... Prepare-se para subir!",3.5);sound.play("slam");if(!reduced)scene.cameras.main.shake(850,.006,true);}
    if (event.type === "towerCrabCore") {toast("Rompa a aura do núcleo com sangue.",3);sound.play("checkpoint");}
    if (event.type === "towerCrabVictory") {toast("O Sino Partido silenciou.",3);sound.play("checkpoint");}
    if (event.type === "towerFall") toast("De volta ao início do trecho.", 2);
    if (event.type === "room" || event.type === "lagoonRoom") {
      if (event.type === "room" && M.entranceActive(state) && !state.entrance.revealed) sound.setMood("silence");
      clearEffects();
      encounterTime = 0;
      $("encounter").classList.remove("boss-reveal");
      toast(event.type === "lagoonRoom" ? M.LAGOON.ROOMS[event.room].checkpoint ? "Checkpoint ativado. Escudos e sangue restaurados." : M.LAGOON.PLAN[event.room].name :
        event.room === M.CHECKPOINT_ROOM ? "Checkpoint ativado. Vida restaurada." : M.ROOMS[event.room].name, 3);
    }
    if (event.type === "bossEntrance") {
      clearInput();
      sound.setMood("silence");
      toast("As raízes prenderam a saída…", 1.2);
    }
    if (event.type === "bossReveal") {
      sound.setMood("boss");
      encounterTime = state.entrance.duration - state.entrance.time + 0.7;
      $("encounter").classList.add("boss-reveal");
      $("encounter").firstElementChild.textContent = "RAIZ DA CORRUPÇÃO";
      $("encounter").lastElementChild.textContent = "O Jardineiro Oco";
      toast("O jardim inteiro respira através dele.", 3);
      if (!reduced) scene.cameras.main.shake(450, 0.005, true);
      burst(event);
    }
    if (event.type === "bossReady") clearInput();
    if (event.type === "axoloteReveal") {
      encounterTime = 3; $("encounter").classList.add("boss-reveal");
      $("encounter").firstElementChild.textContent = "CORAÇÃO DO LAGO";
      $("encounter").lastElementChild.textContent = "Axolote Ancestral";
      if (!reduced) scene.cameras.main.shake(280, .004, true);
    }
    if (event.type === "axoloteReady") clearInput();
    if (event.type === "checkpoint" && !state.abyss) toast("Checkpoint ativado. Vida restaurada.", 4);
    if (event.type === "rest") toast("Alento de seiva restaurado. Checkpoint ativado.", 4);
    if (event.type === "gate") toast("A comporta se abriu.", 2.5);
    if (event.type === "relay") toast("Um selo brilhou.", 1.2);
    if (event.type === "pressureOn") toast("O mecanismo despertou.", 2);
    if (event.type === "pressureOff") toast("O mecanismo silenciou.", 2);
    if (event.type === "coreBreak") toast("O núcleo se partiu.", 2.5);
    if (event.type === "puzzleReset") toast("A luz dos selos se apagou.", 2);
    if (["enemyStomp", "enemyDeath", "enemyRetreat", "enemySlam", "gate", "relay", "pressureOn", "coreBreak", "checkpoint", "rest", "sporeImpact"].includes(event.type)) burst(event);
    if (event.type === "enemyStomp") {
      hitStop = Math.max(hitStop,.045);
      if(!reduced)scene.cameras.main.shake(65,.0012,true);
    }
    if(event.type==="bloodHit")hitStop=Math.max(hitStop,.027);
    NoxCombatFX.contact(scene,event,state.player,reduced);
    if (["jump", "land", "dash", "stomp", "hurt", "slam", "phase", "bossDying", "deathBurst", "guard", "retreat", "lost"].includes(event.type)) burst(event);
    if (event.type === "stomp") {
      hitStop = 0.065;
      if (!reduced) scene.cameras.main.shake(110, 0.0028, true);
    }
    if (event.type === "hurt" && !reduced) scene.cameras.main.shake(160, 0.004, true);
    if (event.type === "slam" && !reduced) scene.cameras.main.shake(230, 0.005, true);
    if (event.type === "phase") toast("A corrupção desperta.", 2.5);
    if (event.type === "bossDying" && !reduced) scene.cameras.main.shake(250, 0.003, true);
    if (event.type === "won") {
      encounterTime = 0;
      $("message").textContent = "";
    }
    if (event.type === "chaliceDrop") { clearInput(); toast("O Jardineiro Oco encontrou seu descanso.", 3); }
    if (event.type === "chalicePickup") { clearInput(); $("message").textContent = ""; }
    if (event.type === "bloodAwaken") { clearInput(); burst(event); }
    if (event.type === "bloodLow") toast("O próximo cuspe consumirá um escudo.", 3);
    if (event.type === "bloodBlocked") {
      const needsBlood = state.lagoon && state.lagoon.valves.length > 0 && !state.lagoon.valveActive;
      toast(needsBlood ? "Sem sangue suficiente para o mecanismo. R retorna ao último abrigo." : "Seu último escudo está protegido.", needsBlood ? 4 : 2);
    }
    if (event.type === "bloodSacrifice") { toast("Escudo convertido em sangue: 100%.", 2); burst(event); }
    if (event.type === "waterValve") toast(event.total > 1 ? `Sifões despertos: ${event.progress}/${event.total}.` : "O reservatório despertou.", 2);
    if (event.type === "lagoonBubbleProgress") toast(`Bolha ${event.progress} despertou.`, 2);
    if (event.type === "waterRescue") { clearInput(); toast("De volta à margem.", 1.5); }
    if (event.type === "chapterEnter") toast("Capítulo dois · Gruta Fúngica do Lago Submerso", 4);
    if (event.type === "lagoonPreviewComplete") toast("O guardião do lago foi derrotado.", 7);
  }

  // Gamepad input uses the same fixed-step command queue as keyboard input.
  // Poll once per display frame, retain button edges until the next simulation step.
  function pollGamepad(dt){
    if(document.hidden||!document.hasFocus())return;
    let pads=[];try{pads=navigator.getGamepads?.()||[];}catch{}
    padFrame=gamepad.poll(pads);
    const {down,pressed,released}=padFrame;
    if(padConnected!==padFrame.connected){
      padConnected=padFrame.connected;$("gamepad-controls").hidden=!padConnected;$("gamepad-status").hidden=!padConnected;
      document.querySelector(".game-frame").classList.toggle("pad-active",padConnected);
      $("opening-next").textContent=padConnected?"Continuar · A / ×":"Continuar · Enter / Espaço";
      document.querySelector(".opening-actions small").textContent=padConnected?"Segure B / ○ para pular · Start avança":"Segure Esc para pular · M som";
      if(!padConnected&&padUsed&&state.mode==="playing"&&!opening?.active){togglePause();toast("Controle desconectado. Reconecte ou use o teclado.",3);}
      if(!padConnected){padUsed=false;opening?.escape(false);padNavDir=0;}
    }
    if(!padFrame.connected)return;
    if(Math.abs(padFrame.axis)>.05||Object.values(pressed).some(Boolean))padUsed=true;
    if(opening?.active){if(pressed.jump||pressed.pause)opening.advance();if(pressed.back)opening.escape(true);if(released.back)opening.escape(false);return;}
    if($("install-dialog").open){if(pressed.back||pressed.pause||pressed.jump)$("install-dialog").close();return;}
    if(optionsDialog.open){
      if(pressed.back||pressed.pause){closeOptions();return;}
      if(pressed.down||pressed.up)optionsMove(pressed.down?1:-1);
      const active=document.activeElement;
      if(active?.matches("input[type=range]")&&(pressed.left||pressed.right)){active.value=String(Math.max(0,Math.min(100,Number(active.value)+(pressed.right?5:-5))));active.dispatchEvent(new Event("input",{bubbles:true}));}
      else if(pressed.jump&&!active?.matches("input[type=range]"))active?.click();
      return;
    }
    if(saveDialog.open){if(pressed.back){saveDialog.close();return;}if(pressed.left||pressed.right||pressed.up||pressed.down)(document.activeElement===$("save-cancel")?$("save-confirm-ok"):$("save-cancel")).focus();if(pressed.jump||pressed.pause)document.activeElement?.click();return;}
    if($("travel").open){
      if(pressed.back||pressed.pause){$("travel").close();return;}
      const choices=[$("travel-chapter"),$("travel-room"),$("travel-cancel"),$("travel-form").querySelector('button[type="submit"]')];
      const active=document.activeElement,at=choices.indexOf(active);
      if(pressed.up||pressed.down){choices[((at<0?0:at)+(pressed.down?1:-1)+choices.length)%choices.length].focus({preventScroll:true});}
      else if(active?.tagName==="SELECT"&&(pressed.left||pressed.right)){active.selectedIndex=(active.selectedIndex+(pressed.right?1:-1)+active.options.length)%active.options.length;active.dispatchEvent(new Event("change",{bubbles:true}));}
      else if(pressed.jump){if(active?.tagName==="SELECT")choices[active===$("travel-chapter")?1:3].focus({preventScroll:true});else active?.click();}
      return;
    }
    if($("tutorial").open){
      if(pressed.back){closeTutorial(false);return;}
      if(pressed.up||pressed.down){const next=document.activeElement===$("tutorial-sound")?$("tutorial-start"):$("tutorial-sound");next.focus({preventScroll:true});}
      if(pressed.jump||pressed.pause){if(document.activeElement===$("tutorial-sound")&&!pressed.pause)$("tutorial-sound").click();else closeTutorial();}return;
    }
    if(state.mode==="title"||state.mode==="paused"||state.mode==="lost"||state.mode==="won"){
      const paused=state.mode==="paused",title=state.mode==="title";
      if((pressed.pause||pressed.back)&&paused){togglePause();return;}
      if(pressed.help){showTutorial();return;}
      const sliders=[$("master-volume"),$("music-volume"),$("effects-volume")];
      const choices=(title?[$("play"),$("menu-controls"),$("menu-options"),...modeButtons,$("menu-fullscreen"),newGameButton]:paused?[$("play"),$("pause-controls"),$("pause-restart"),$("pause-options"),reportButton,pauseMenuButton]:[$("play"),reportButton]).filter(e=>!e.disabled&&!e.hidden);
      const dir=Number(!!down.down)-Number(!!down.up);
      if(dir!==padNavDir){padNavDir=dir;padNavTime=0;}
      if(dir){padNavTime-=dt;if(padNavTime<=0){const at=choices.indexOf(document.activeElement);choices[at<0?(dir>0?0:choices.length-1):(at+dir+choices.length)%choices.length]?.focus({preventScroll:true});padNavTime=.28;}}
      const active=document.activeElement;
      if(sliders.includes(active)&&(pressed.left||pressed.right)){active.value=String(Math.max(0,Math.min(100,Number(active.value)+(pressed.right?5:-5))));active.dispatchEvent(new Event("input",{bubbles:true}));}
      if(pressed.jump||pressed.pause){if(!pressed.pause&&sliders.includes(active))return;const target=!pressed.pause&&choices.includes(active)?active:$("play");target.click();}
      return;
    }
    if(state.mode!=="playing")return;
    if(pressed.pause){togglePause();return;}
    if(pressed.help){showTutorial();return;}
    if(pressed.jump)jumpPressed=true;
    if(released.jump&&![...jumpKeys].some(key=>keys.has(key))&&!touch.held("jump"))jumpReleased=true;
    if(pressed.dash)dashPressed=true;
    if(pressed.down)dropPressed=true;
    if(pressed.shoot)shootPressed=true;
    if(pressed.parry)parryPressed=true;
  }

  // Same keyboard/controller-to-simulation path, shared by the live loop and test driver.
  // The callback is exposed only through the explicit ?test=1 interface.
  function keyboardStep() {
    if (testBeforeStep) testBeforeStep();
    const input = {
      axis: (Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft"))) || touch.axis || padFrame.axis,
      jumpPressed, jumpReleased, dashPressed, dropPressed, shootPressed, parryPressed,
    };
    const modeBefore=state.mode;
    M.step(state, input, 1 / 120);
    if(runSave&&saveRunEnabled&&["playing","dying"].includes(modeBefore)){saveSeconds+=1/120;for(const event of state.events)checkpointSave(event);}
    if(playtest){playtest.step(state,modeBefore);playtest.persist(sessionStorage);}
    jumpPressed = jumpReleased = dashPressed = dropPressed = shootPressed = parryPressed = false;
    for (const event of state.events) processEvent(event);
    if(testAfterStep)testAfterStep();
  }

  // Draw only a tiny changing mouth over the original idle art. No character repaint.
  // Cached once during load; both original palettes and all body pixels are retained.
  function createYawnTextures(scene) {
    if (runtime.flag("classic")) return;
    for (const variant of ["", "worn-", "stage2-", "stage3-"]) {
      const source = scene.textures.get(`nox-${variant}idle`).getSourceImage();
      const texture = scene.textures.createCanvas(`nox-${variant}yawn`, 960, 350);
      const c = texture.context;
      for (let i = 0; i < 3; i++) {
        c.save(); c.translate(i * 320, 0);
        const f=artScale(`nox-${variant}idle`);
        c.drawImage(source, 640/f, 0, 320/f, 350/f, 0, 0, 320, 350);
        // The mouth sits below the nose, inside the existing dark muzzle outline.
        const x = 226.5, y = 220, h = [4, 7, 10][i], w = [8, 10, 12][i];
        c.lineWidth = 3; c.strokeStyle = "#100c15"; c.fillStyle = "#20121d";
        c.beginPath(); c.ellipse(x, y, w, h, -.08, 0, Math.PI * 2); c.fill(); c.stroke();
        if (i > 0) {
          c.fillStyle = variant ? "#955860" : "#bd6674";
          c.beginPath(); c.ellipse(x+.8, y+h*.50, w*.48, h*.34, 0, 0, Math.PI * 2); c.fill();
        }
        if (!variant) {
          c.fillStyle = "#ebe4dc";
          for (const tx of [x-w*.56, x+w*.56]) {
            c.beginPath(); c.moveTo(tx-2.8, y-h+1); c.lineTo(tx+2.8, y-h+1);
            c.lineTo(tx, y-h+6); c.closePath(); c.fill();
          }
        }
        c.restore();
        texture.add(i, 0, i*320, 0, 320, 350);
      }
      texture.refresh();
    }
  }

  function visualPlayer(dt) {
    const p = state.player;
    const personality = !reduced && scene.textures.exists("nox-yawn") && state.mode === "playing" && !state.abyss?.ending;
    let next = p.dashTime > 0 ? "run" : !p.grounded ? "jump" : Math.abs(p.vx) > 25 ? "walk" : "idle";
    // A visual landing pose never delays the next movement or jump.
    if (personality && next === "idle" && (animation === "jump" || animation === "land" && animationTime < .135)) next = "land";
    if (animation !== next) { animation = next; animationTime = 0; }
    if (["playing", "title", "dying"].includes(state.mode)) animationTime += dt;
    let frame = 0;
    if (animation === "idle") {
      const durations = [1400, 700, 160, 700];
      let ms = (animationTime * 1000) % durations.reduce((sum, duration) => sum + duration, 0);
      while (frame < 3 && ms >= durations[frame]) { ms -= durations[frame]; frame++; }
    } else if (animation === "land") frame = 3;
    else if (animation === "jump") frame = p.vy < -280 ? 0 : p.vy < 70 ? 1 : 2;
    else frame = Math.floor(animationTime / (animation === "run" ? 0.07 : 0.11)) % 4;
    scene.nox.setVisible(true);
    if (window.NoxProgression.pose(scene,state,reduced)) { animation="";animationTime=0;return; }
    if (NoxBlood.pose(scene, state, reduced)) { animation = ""; animationTime = 0; return; }
    const variant = p.doubleJumpUnlocked ? "stage3-" : p.parryUnlocked ? "stage2-" : M.noxWorn(state) ? "worn-" : "";
    let texture = `nox-${variant}${animation === "land" ? "jump" : animation}`;
    // One quiet yawn after a long uninterrupted rest; never on every short stop.
    const idlePhase = animationTime % 30;
    const yawning = personality && animation === "idle" && p.invulnerable <= 0 &&
      p.knockback <= 0 && !state.reward && idlePhase >= 12 && idlePhase < 13.2;
    if (yawning) {
      const phase = idlePhase - 12;
      texture = `nox-${variant}yawn`;
      frame = phase < .20 ? 0 : phase < .38 ? 1 : phase < .82 ? 2 : phase < 1.03 ? 1 : 0;
    }
    scene.nox.setTexture(texture, frame).setScale(.34*artScale(texture));
    const feet = animation === "jump" ? [325, 269, 281, 325][frame] : 325;
    scene.nox.setOrigin(0.5, feet / 350).setPosition(p.x, p.y).setFlipX(p.facing < 0);
    const blink = p.invulnerable > 0 && Math.floor(p.invulnerable * 16) % 2 === 0;
    scene.nox.setAlpha(blink ? 0.4 : 1);
    if (p.dashTime > 0) scene.nox.setTint(0xd1ede1);
    else scene.nox.clearTint();
    // Gentle breathing, always anchored to the feet; no wing stretch or flourishes.
    const resting = personality && animation === "idle";
    const breath = resting ? Math.sin(animationTime * 2.25) * .009 : 0;
    if (resting) scene.nox.setScale(.34 * artScale(texture) * (1 - breath * .25), .34 * artScale(texture) * (1 + breath));
    scene.nox.setRotation(p.dashTime > 0 ? p.facing * .12 : 0);
    if (p.dashTime > 0 && !reduced && state.mode === "playing" && scene.visualTime - scene.lastGhost > 0.025) {
      // A dash ends before the next one can start. Reuse the slots in draw
      // order and release the whole trail on room changes and restarts.
      let ghost = ghosts.find(g => g.life <= 0);
      if (!ghost) {
        const image = scene.add.image(0, 0, texture, frame).setDepth(15).setTint(0xb6e2d5);
        scene.worldLayer.add(image);
        scene.worldLayer.sort("depth");
        ghost = { image, life: 0 };
        ghosts.push(ghost);
      }
      ghost.life = .24;
      ghost.image.setTexture(texture, frame).setPosition(p.x, p.y)
        .setOrigin(.5, feet / 350).setScale(.34*artScale(texture)).setFlipX(p.facing < 0)
        .setAlpha(.45).setVisible(true);
      scene.lastGhost = scene.visualTime;
    }
  }

  function renderEffects(dt) {
    const gfx = scene.effectsGraphics;
    gfx.clear();
    const marker = scene.headGraphics;
    marker.clear();
    const b = state.boss, p = state.player;
    NoxCombatFX.dash(gfx,p,scene.visualTime,reduced);
    window.NoxProgression?.render(scene,state,dt,reduced);
    // Grounded shadows preserve the sense of weight during jumps.
    gfx.fillStyle(0x040b11, 0.35);
    if (M.inBossRoom(state) && !state.reward) gfx.fillEllipse(b.x, C.ground + 3, 176, 16);
    if ((!state.tower && !state.abyss) || p.grounded) gfx.fillEllipse(p.x, p.grounded ? p.y + 3 : C.ground + 3, p.grounded ? 64 : 42, 10);
    if (M.inBossRoom(state) && b.hp > 0) {
      // The flower's shield/opening is communicated visually, not just by text.
      const open = M.headOpen(state);
      const headY = b.y - C.bossHead;
      if (open) NoxArena.openingRing(marker,b.x,headY,94,20);
      else NoxCombatFX.closed(marker,b.x,headY-4,96,36);
    } else if (M.inBossRoom(state) && b.deathTime > 0.7 && b.deathTime < C.deathDuration) {
      const progress = (b.deathTime - 0.7) / (C.deathDuration - 0.7);
      gfx.lineStyle(2, 0xc6dec3, (1 - progress) * 0.65);
      gfx.strokeEllipse(b.x, b.y - 60, 90 + progress * 300, 60 + progress * 160);
      if (!reduced) {
        for (let i = 0; i < 14; i++) {
          const angle = i * Math.PI * 2 / 14 + progress * 0.7;
          const radius = 35 + progress * 120;
          gfx.fillStyle(i % 2 ? 0xc6dec3 : 0xba8bdc, (1 - progress) * 0.85);
          gfx.fillEllipse(b.x + Math.cos(angle) * radius, b.y - 70 + Math.sin(angle) * radius * 0.5 - progress * 60, 5, 11);
        }
      }
    }
    const windup = ["chargeWindup", "leapWindup"].includes(b.action);
    if (windup && state.mode === "playing") {
      const pulse = reduced ? 0.65 : 0.45 + Math.sin(scene.visualTime * 14) * 0.2;
      gfx.lineStyle(2, 0xcc9ce4, pulse);
      gfx.strokeEllipse(b.x, b.y + 2, 210, 17);
      if (b.action === "chargeWindup") {
        gfx.lineStyle(1, 0xc7a6df, 0.22);
        NoxCombatFX.warn(gfx,b.x,C.ground-8,Phaser.Math.Clamp(b.x+b.facing*320,C.left,C.right),C.ground-8,pulse);
        const arrowX = b.x + b.facing * 280;
        gfx.fillStyle(0xceabe7, pulse);
        gfx.fillTriangle(arrowX, C.ground - 14, arrowX, C.ground - 2, arrowX + b.facing * 13, C.ground - 8);
      }
    }
    for (const wave of state.waves) {
      const alpha = Math.max(.65, Math.min(1, wave.life));
      gfx.fillStyle(0xad70dd, alpha * 0.15);
      if(NoxCombatFX.action(gfx,"wave",wave.x,C.ground-16,76,36,alpha,wave.direction<0)) continue;
      gfx.fillEllipse(wave.x, C.ground - 12, 70, 36);
      gfx.lineStyle(2, 0xc3a0e5, alpha * 0.9);
      gfx.beginPath();
      gfx.moveTo(wave.x - 17, C.ground);
      gfx.lineTo(wave.x - 8, C.ground - 20);
      gfx.lineTo(wave.x, C.ground - 9);
      gfx.lineTo(wave.x + 9, C.ground - 29);
      gfx.lineTo(wave.x + 20, C.ground);
      gfx.strokePath();
    }
    const motes = scene.impactMotes;
    let count = 0;
    for (let i = effects.length - 1; i >= 0; i--) {
      const effect = effects[i];
      if (state.mode !== "paused") {
        effect.life -= dt;
        effect.x += effect.vx * dt;
        effect.y += effect.vy * dt;
        effect.vy += 260 * dt;
      }
      if (effect.life <= 0) { effects.splice(i, 1); continue; }
      const opacity = Math.min(1, effect.life / effect.max);
      if (motes) {
        // Reuse the round white mote from the fog atlas. Its diameter is
        // four pixels. Canvas continues to use graphics for accurate color.
        if (count === motes.list.length) motes.add(scene.add.image(0, 0, "fog-atlas", "mote"));
        motes.list[count++].setPosition(effect.x, effect.y).setScale(effect.size / 2)
          .setTint(effect.color).setAlpha(opacity).setVisible(true);
      } else {
        gfx.fillStyle(effect.color, opacity);
        gfx.fillCircle(effect.x, effect.y, effect.size);
      }
    }
    if (motes) {
      motes.setVisible(count > 0);
      for (let i = count; i < motes.used; i++) motes.list[i].setVisible(false);
      motes.used = count;
    }
    NoxCombatFX.contactRender(marker,dt,state.mode==="paused");
    for (const ghost of ghosts) {
      if (ghost.life <= 0) continue;
      if (state.mode !== "paused") ghost.life -= dt;
      ghost.image.setAlpha(Math.max(0, ghost.life * 1.8)).setVisible(ghost.life > 0);
    }
  }

  class GardenScene extends Phaser.Scene {
    constructor() { super("Garden"); this.visualTime = 0; this.lastGhost = 0; this.lastMist = 0; }
    preload() {
      NoxMobileArt.install(this);
      this.load.on("loaderror", file => fail(`Não foi possível carregar ${file.src}. Verifique se todos os arquivos foram publicados e recarregue.`));
      let lastPercent = -1;
      this.load.on("progress", progress => {
        const percent = Math.round(progress * 100);
        if (percent !== lastPercent) $("play-label").textContent = `Preparando o jardim… ${percent}%`;
        lastPercent = percent;
      });
      for (const name of ["idle", "walk", "run", "jump"]) {
        this.load.spritesheet(`nox-${name}`, `assets/personagens/nox/original/nox-${name}.png`, { frameWidth: 320, frameHeight: 350 });
        this.load.spritesheet(`nox-worn-${name}`, `assets/personagens/nox/atual/nox-${name}.png`, { frameWidth: 320, frameHeight: 350 });
        for(const stage of [2,3])this.load.spritesheet(`nox-stage${stage}-${name}`, `assets/personagens/progressao/stage${stage}-${name}.png`, {frameWidth:320,frameHeight:350});
      }
      NoxProgression.preload(this);
      NoxCombatFX.preload(this);
      NoxProps.preload(this);
      NoxBackdrop.preload(this);
      NoxBoss.preload(this);
      NoxBlood.preload(this);
      NoxOpening.preload(this);
      NoxJourney.preload(this);
      NoxLagoon.preload(this);
      NoxTower.preload(this);
      NoxAbyss.preload(this);
    }
    create() {
      scene = this;
      if (!$("loading-error").hidden) return;
      try {
        createYawnTextures(this);
        NoxBackdrop.bake(this, "arena-background", C.width, C.height,
          c => NoxArena.paintBackground(c, { platforms: false, illustrated: NoxBackdrop.source(this,"garden") }));
        this.arenaBackground = this.add.image(0, 0, "arena-background").setOrigin(0).setDepth(0);
        this.effectsGraphics = this.add.graphics().setDepth(10);
        if (this.game.renderer.gl) {
          this.impactMotes = this.add.container(0, 0).setDepth(10);
          this.impactMotes.combatArt = true;
          this.impactMotes.used = 0;
        }
        this.headGraphics = this.add.graphics().setDepth(26);
        NoxAtmosphere.create(this);
        NoxAtmosphere.build(this, state);
        NoxJourney.create(this);
        this.bossSprite = NoxBoss.create(this);
        this.nox = this.add.sprite(state.player.x, C.ground, "nox-idle", 0)
          .setOrigin(0.5, 325 / 350).setScale(0.34*artScale("nox-idle")).setDepth(25);
        NoxBlood.create(this);
        NoxProgression.create(this);
        NoxLagoon.create(this);
        NoxTower.create(this);
        NoxAbyss.create(this);
        NoxBackdrop.bake(this, "arena-foreground", C.width, C.height, c => NoxArena.paintForeground(c));
        this.arenaForeground = this.add.image(0, 0, "arena-foreground").setOrigin(0).setDepth(40);
        this.worldLayer = this.add.container(0, 0);
        this.worldLayer.add(this.children.list.filter(object => object !== this.worldLayer));
        this.worldLayer.sort("depth");
        NoxStoryTrail.create(this);
        this.oldWorldObjects = this.worldLayer.list.filter(o => !o.combatArt && ![this.nox,this.bloodGraphics,this.effectsGraphics,this.headGraphics,this.towerArt.floor,this.towerArt.dust].includes(o));
        NoxTitle.create(this);
        opening = NoxOpening.create(this, sound, () => {
          openingSeen = true;
          openingPaused = false;
          clearInput();
          begin();
        });
        audioReady.then(() => {
          ready = true;
          $("play").disabled = false;
          $("play-label").textContent = practicePreview?"Treinar Contra-Maré":endingPreview?"Assistir ao reencontro":abyssPreview ? "Explorar o Abismo" : towerPreview ? "Explorar o campanário" : lagoonPreview ? "Explorar a gruta" : chalicePreview ? "Testar o cálice" : bossPreview ? "Enfrentar Jardineiro" : "Começar jornada";
          $("menu-controls").disabled = false;$("menu-options").disabled=false;
          titleSaveUI();syncSound(); syncHUD(); syncMode();
          $("play").focus({ preventScroll: true });
        }).catch(error => fail(`Erro ao preparar o áudio: ${error.message}`));
      } catch (error) {
        fail(`Erro ao preparar o cenário: ${error.message}`);
        console.error(error);
      }
    }
    update(_now, delta) {
      this.fpsElapsed = (this.fpsElapsed || 0) + Math.max(0, delta);
      this.fpsFrames = (this.fpsFrames || 0) + 1;
      if (this.fpsElapsed >= 500) {
        const fps = Math.round(this.fpsFrames * 1000 / this.fpsElapsed);
        const monitor = $("fps-monitor");
        monitor.textContent = `FPS ${fps}`;
        monitor.classList.toggle("fps-good", fps >= 58);
        monitor.classList.toggle("fps-warn", fps >= 55 && fps < 58);
        monitor.classList.toggle("fps-low", fps < 55);
        this.fpsElapsed = this.fpsFrames = 0;
      }
      if (!ready) return;
      const dt = Math.min(delta / 1000, 0.08)*(watchLocal&&!opening?.active?watchSpeed:1);
      pollGamepad(Math.min(delta/1000,.08));
      if (opening?.active) {
        this.worldLayer.setScale(1).setPosition(0,0).setVisible(false);
        this.titleLayer.setVisible(false);
        opening.update(dt, reduced, openingPaused || document.hidden);
        return;
      }
      if (state.mode !== "paused") this.visualTime += dt;
      const title = state.mode === "title";
      this.worldLayer.setVisible(!title);
      if (title) {
        this.worldLayer.setScale(1).setPosition(0,0);
        this.towerArt.label?.setVisible(false); this.towerArt.subtitle?.setVisible(false);
        this.abyssArt.label?.setVisible(false);this.abyssArt.objective?.setVisible(false);
        sound.setMood("menu");
        NoxTitle.render(this, state, reduced);
        return;
      }
      if (state.mode === "paused" && this.lastWorldMode === "paused" && this.lastReduced === reduced) return;
      this.lastWorldMode = state.mode;
      this.lastReduced = reduced;
      if (state.mode === "playing" || state.mode === "dying") {
        if (hitStop > 0) hitStop = Math.max(0, hitStop - dt);
        else {
          accumulator += dt;
          let steps = 0;
          while (accumulator >= 1 / 120 && ["playing", "dying"].includes(state.mode) && steps++ < (watchLocal?Math.max(10,10*watchSpeed):10)) {
            keyboardStep();
            accumulator -= 1 / 120;
            if (hitStop > 0) { accumulator = 0; break; }
          }
        }
        messageTime = Math.max(0, messageTime - dt);
        if (messageTime <= 0 && $("message").textContent) $("message").textContent = "";
        encounterTime = Math.max(0, encounterTime - dt);
        const finalIntro=!!(state.abyss?.final?.awake&&state.abyss.final.action==="intro");
        const encounter=$("encounter"),introAge=finalIntro?state.abyss.final.age:0,dialogue=finalIntro&&introAge>=.95&&introAge<3.35;
        if(!finalIntro&&(state.abyss?.final?.awake||encounter.classList.contains("final-reveal")))encounterTime=0;
        encounter.classList.toggle("final-reveal",finalIntro);
        encounter.classList.toggle("final-dialogue",dialogue);
        document.querySelector(".game-frame").classList.toggle("vesper-cinematic",finalIntro);
        if(finalIntro){
          const speaker=dialogue?"VESPER":"O ÚLTIMO CONFRONTO",line=dialogue?"Você veio longe demais.":state.abyss.final.name;
          if(encounter.firstElementChild.textContent!==speaker)encounter.firstElementChild.textContent=speaker;
          if(encounter.lastElementChild.textContent!==line)encounter.lastElementChild.textContent=line;
        }
        visibility("encounter",finalIntro?introAge<.95:encounterTime<=0);
      } else accumulator = 0;
      NoxCombatFX.begin(this);
      if(this.abyssActive && !state.abyss){this.abyssActive=false;NoxAbyss.hide(this);this.worldLayer.x=0;this.abyssPrevious.forEach(([o,v])=>{if(o.scene)o.setVisible(v)});this.abyssArt.key=-1;this.journeyRoom=null;if(state.lagoon)this.lagoonArt.key=null;}
      if (state.tower) {
        if (!this.towerActive) { this.towerActive = true; this.towerArt.serial=-1; this.oldWorldObjects = this.worldLayer.list.filter(o => !o.combatArt && ![this.nox,this.bloodGraphics,this.effectsGraphics,this.headGraphics,this.towerArt.floor,this.towerArt.dust,...this.towerArt.tiles,...this.bloodImages,...ghosts.map(g=>g.image)].includes(o)); this.oldVisibility = this.oldWorldObjects.map(o=>o.visible); this.oldWorldObjects.forEach(o=>o.setVisible(false)); }
        const mini=M.TOWER.miniBoss(state); const crab=state.tower.crab; sound.setMood(crab && !crab.complete ? (crab.stage==="chase" || crab.action==="pursuit" ? "chase" : "crab") : mini?.hp>0 ? "boss" : "tower");
        visualPlayer(dt); NoxBlood.render(this,state,reduced); NoxTitle.render(this,state,reduced);
        renderEffects(dt); NoxTower.render(this,state,dt,reduced); NoxStoryTrail.render(this,state); NoxCombatFX.debug(this,state); syncHUD(); syncMode(); return;
      }
      if (this.towerActive) {
        this.towerActive = false;
        this.towerArt.key = -1;
        this.journeyRoom = null;
        if (state.lagoon) this.lagoonArt.key = null;
        this.worldLayer.y=0; this.oldWorldObjects.forEach((o,i)=>{ if(o.scene) o.setVisible(this.oldVisibility[i]); });
        this.towerArt.tiles.forEach(o=>o.setVisible(false)); this.towerArt.floor.setVisible(false); this.towerArt.dust.setVisible(false); this.towerArt.label?.setVisible(false); this.towerArt.subtitle?.setVisible(false);
      }
      if(state.abyss){
        if(!this.abyssActive){this.abyssActive=true;this.abyssArt.key=-1;this.abyssArt.serial=-1;const keep=[this.nox,this.bloodGraphics,this.effectsGraphics,this.headGraphics,...this.bloodImages,...ghosts.map(g=>g.image)];this.abyssPrevious=this.worldLayer.list.filter(o=>!o.combatArt && !keep.includes(o)).map(o=>[o,o.visible]);this.abyssPrevious.forEach(([o])=>o.setVisible(false));}
        const final=state.abyss.final;sound.setMood(state.abyss.ending?(state.abyss.ending.doorOpen?"menu":"silence"):final?.awake?(final.action==="intro"||final.hp<=0?"silence":"vesper"):M.ABYSS.miniBoss(state)?.hp>0?"boss":"abyss");visualPlayer(dt);NoxBlood.render(this,state,reduced);NoxTitle.render(this,state,reduced);renderEffects(dt);NoxAbyss.render(this,state,dt,reduced);NoxStoryTrail.render(this,state);NoxCombatFX.debug(this,state);syncHUD();syncMode();return;
      }
      const b = state.boss;
      const entrance = M.entranceActive(state);
      sound.setMood(state.mode === "title" ? "menu" : state.reward?.stage === "absorbing" ? "silence" : state.reward ? "garden" : entrance && !state.entrance.revealed ? "silence"
        : state.lagoon?.axolote && !["death", "defeated"].includes(state.lagoon.axolote.action) ? (state.lagoon.axolote.action === "intro" && !state.lagoon.axolote.revealed ? "silence" : "axolote")
        : M.inBossRoom(state) && b.hp > 0 ? "boss"
        : state.lagoon ? "lagoon" : M.corruption(state) > 0.55 ? "corruption" : "garden");
      const dead = b.hp <= 0;
      NoxBoss.update(this, state, reduced);
      const death = b.deathTime;
      const collapse = dead ? Phaser.Math.Clamp((death - 0.3) / 0.7, 0, 1) : 0;
      const tremble = dead && !reduced && death < 0.7 ? Math.sin(death * 65) * (1 - death / 0.7) * 4 : 0;
      this.bossSprite.setPosition(b.x + tremble, b.y).setFlipX(b.facing > 0);
      {const f=artScale(this.bossSprite.texture.key);this.bossSprite.setScale((0.36 + collapse * 0.045)*f, (0.36 - collapse * 0.19)*f);}
      this.bossSprite.setRotation(dead && !reduced ? collapse * 0.07 : 0);
      this.bossSprite.setAlpha(dead ? 1 - Phaser.Math.Clamp((death - 0.85) / 1.1, 0, 1) : 1);
      if (entrance) {
        const progress = state.entrance.time / state.entrance.duration;
        {const f=artScale(this.bossSprite.texture.key);this.bossSprite.setScale((0.36 + (reduced ? 0 : (1 - progress) * 0.065))*f, 0.36*f);}
        this.bossSprite.setAlpha(state.entrance.revealed ? 1 : 0.45);
      }
      this.bossSprite.setVisible(M.inBossRoom(state) && state.mode !== "won");
      if (entrance && !state.entrance.revealed) this.bossSprite.setTint(0x10061c);
      else if (dead) this.bossSprite.setTint(0xccdfc5);
      else if (b.hurt > 0) this.bossSprite.setTint(0xf5d6dd);
      else if (b.phase === 2) this.bossSprite.setTint(0xe9c5ff);
      else this.bossSprite.clearTint();
      visualPlayer(dt);
      NoxLagoon.render(this, state, reduced);
      NoxJourney.render(this, state, reduced);
      NoxTitle.render(this, state, reduced);
      renderEffects(dt);
      NoxBlood.render(this, state, reduced);
      NoxAtmosphere.update(this, state, reduced);
      NoxStoryTrail.render(this,state);
      NoxCombatFX.debug(this,state);
      syncHUD();
      syncMode();
    }
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: "game", width: C.width, height: C.height,
    backgroundColor: "#0b161e", antialias: true, transparent: false,
    powerPreference: NoxMobileArt.mobile ? "low-power" : "high-performance", banner: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { roundPixels: false, pixelArt: false },
    loader: { imageLoadType: "HTMLImageElement", maxParallelDownloads: NoxMobileArt.mobile ? 4 : 32 },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    // Render on the display clock. The fixed 120 Hz simulation above owns gameplay time.
    fps: { target: NoxMobileArt.mobile ? 60 : 120, limit: NoxMobileArt.mobile ? 60 : 0, smoothStep: false },
    scene: GardenScene,
  });
  // Test hooks exist only when explicitly requested, never on the public page.
  if (testMode||watchLocal) {
    window.__NOX_TEST__ = {
      get state() { return state; }, get ready() { return ready; },
      get game() { return game; }, get reduced() { return reduced; },
      get sound() { return sound; },
      get opening() { return opening; },
      set beforeStep(callback) { testBeforeStep = typeof callback === "function" ? callback : null; },
      set afterStep(callback){if(watchLocal)testAfterStep=typeof callback==="function"?callback:null;},
      setWatchSpeed(speed){if(watchLocal)watchSpeed=Math.max(0,Math.min(8,Number(speed)||0));},
      advanceKeyboard(frames = 1) {
        for (let i = 0; i < frames && ["playing", "dying"].includes(state.mode); i++) keyboardStep();
        syncHUD(); syncMode();
      },
      diagnosticTravel(){openTravel(true);},
      restart, begin, togglePause, pollController(dt=1/60){pollGamepad(dt);},
      arena() { state = M.create(); currentMode = ""; syncHUD(); syncMode(); },
      advance(input, frames = 1) {
        for (let i = 0; i < frames && ["playing", "dying"].includes(state.mode); i++) {
          M.step(state, input, 1 / 120);
          for (const event of state.events) processEvent(event);
        }
        syncHUD(); syncMode();
      },
    };
  }
})();
