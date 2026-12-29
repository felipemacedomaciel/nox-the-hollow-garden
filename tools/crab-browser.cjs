const {chromium}=require('playwright');const driver=require('../tests/helpers/tower-driver.cjs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const page=await browser.newPage({viewport:{width:1440,height:810}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});await page.goto('http://localhost:8796/?tower=15&test=1&crabDebug=1');await page.waitForFunction(()=>window.__NOX_TEST__?.ready);await page.locator('#play').click();await page.waitForFunction(()=>window.__NOX_TEST__.state.mode==='playing');
const init=()=>{const t=window.__NOX_TEST__,M=window.NoxModel,C=window.NoxCrab;const held=new Set();const ev=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code==='Space'?' ':code==='KeyX'?'x':code,bubbles:true}));const key=(code,want)=>{if(want&&!held.has(code)){held.add(code);ev('keydown',code);}else if(!want&&held.has(code)){held.delete(code);ev('keyup',code);}};
window.crabTest={t,M,C,apply(i={}){const p=t.state.player;key('ArrowLeft',i.axis===-1);key('ArrowRight',i.axis===1);if(i.jumpPressed){key('Space',true);}else if(i.jumpReleased||p.vy>=0)key('Space',false);if(i.shootPressed){ev('keydown','KeyX');ev('keyup','KeyX');}t.advanceKeyboard(1);},clear(){for(const k of [...held])key(k,false);},move(x){const p=t.state.player,d=x-p.x-p.vx*Math.abs(p.vx)/(2*(p.grounded?3400:2400));return Math.abs(d)>8?Math.sign(d):0;}};
};await page.evaluate(init);
const read=()=>page.evaluate(()=>{let s=window.__NOX_TEST__.state;return {room:s.tower.room,action:s.tower.crab?.action,hp:s.tower.crab?.hp,player:s.player.hp,blood:s.player.blood,mode:s.mode,stomps:s.stomps,hits:s.hits};});
await page.evaluate(()=>{const {t,apply,clear}=window.crabTest;for(let i=0;i<600&&t.state.tower.room===14;i++)apply({axis:1});clear();});console.log('normal entry',await read());await page.waitForTimeout(350);await page.screenshot({path:'artifacts/crab-lower.png'});
const fight=()=>{const {t,C,apply,move,clear}=window.crabTest;const s=t.state;let last=s.tower.crab.hp;
 for(let i=0;i<18000&&s.mode==='playing';i++){
  const b=s.tower.crab;if(!b||b.stage==='chase'||b.complete)break;
  const p=s.player;
  if(b.action==='core'||b.action==='coreOpen'){
    if(b.action==='core'){
      let x=p.blood<=25?(p.x<720?170:1250):(p.x<720?450:990);
      if(Math.abs(p.x-x)>15)apply({axis:move(x)});
      else if(p.grounded){if(p.blood<=25)apply({});else apply({axis:p.x<720?1:-1,shootPressed:p.spitCooldown<=0});}
      else apply({});
    }else apply({axis:move(720),jumpPressed:p.grounded,jumpHeld:true});
    continue;
  }
  if(b.action==='pursuit'){apply({});continue;}
  const target=b.target||b.legs.find((l,j)=>l.hp>0&&(b.stage==='lower'?j<2:j>=2))?.id;
  const q={...b,action:'recover',target},g=C.geometry(q),surf=g.surfaces;
  const x=surf.length?surf[Math.floor(surf.length/2)].x:target?.endsWith('left')?580:860;
  let safe=x+(target?.endsWith('left')?-100:100);
  const jump=b.action==='recover'&&p.grounded;
  if(b.action==='recover'||jump||!p.grounded)apply({axis:move(x),jumpPressed:jump,jumpHeld:true});
  else apply({axis:move(safe)});
  if(b.hp!==last){last=b.hp;console.log('hit',last);}
 }
 clear();
};
await page.evaluate(fight);console.log('phase1',await read());await page.waitForTimeout(250);await page.screenshot({path:'artifacts/crab-chase.png'});
await page.evaluate(src=>{const {t,M,apply,clear}=window.crabTest;const d=eval('('+src+')')(M,t.state,apply);for(const id of t.state.tower.floors.slice(1).map(f=>f.id))d.jumpTo(id);d.exit();clear();},driver.toString());console.log('chase passed',await read());await page.waitForTimeout(300);await page.screenshot({path:'artifacts/crab-upper.png'});
await page.evaluate(fight);console.log('phase2',await read());await page.waitForTimeout(250);await page.screenshot({path:'artifacts/crab-defeated.png'});await page.evaluate(()=>{const {t,apply,clear}=window.crabTest;for(let i=0;i<600&&t.state.mode==='playing';i++)apply({axis:1});clear();});console.log('exit',await read(),'errors',errors);
await browser.close();if(errors.length)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
