const fs=require("node:fs"),crypto=require("node:crypto"),{chromium}=require("playwright");
const mission=require("../tests/helpers/mission-controller.cjs"),boss=require("../tests/helpers/controller.cjs"),abyss=require("../tests/helpers/abyss-driver.cjs"),routes=require("../tests/helpers/route-2-3.json"),duel=require("../tests/helpers/final-duel-driver.cjs");
const files=["src/game/model.js","src/game/lagoon.js","src/game/tower.js","src/game/abyss.js","src/game/crab.js"];
const hashes=Object.fromEntries(files.map(f=>[f,crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")]));
const test=fs.readFileSync("tests/browser/journey.spec.cjs","utf8"),start=test.indexOf("({mission,boss,abyss,routes,duel})=>{"),end=test.indexOf("  },{mission:mission.toString()",start);
if(start<0||end<0)throw Error("journey test shape changed");
let fn=test.slice(start,end+3).replace("let ticks=0, checks=0;","let ticks=0, checks=0; const replay=[];")
.replace('for(const code of held)if(!next.has(code))','let mask=0; for(const [i,code] of ["ArrowLeft","ArrowRight","Space","ShiftLeft","KeyX","KeyC","ArrowDown"].entries())if(next.has(code))mask|=1<<i; replay.push(mask);\n      for(const code of held)if(!next.has(code))')
.replace("return {rooms:visited.size,checks,","return {replay,rooms:visited.size,checks,");
if(!fn.includes("replay.push(mask)")||!fn.includes("return {replay"))throw Error("recording anchors missing");
(async()=>{const b=await chromium.launch({executablePath:"C:/Program Files/Google/Chrome/Application/chrome.exe",headless:true,args:["--autoplay-policy=no-user-gesture-required"]});try{
const page=await b.newPage({viewport:{width:1440,height:810}});await page.goto("http://127.0.0.1:8799/?test=1");await page.locator("#play:enabled").click({timeout:40000});await page.locator("#tutorial-start").click();await page.locator("#opening-skip").click();
const result=await page.evaluate(eval("("+fn+")"),{mission:mission.toString(),boss:boss.toString(),abyss:abyss.toString(),routes,duel:duel.toString()});
if(result.rooms!==61||!result.reunion||!result.victory.defeated)throw Error("Recording failed "+JSON.stringify({rooms:result.rooms,victory:result.victory,reunion:result.reunion}));
const runs=[];for(const n of result.replay){const last=runs[runs.length-1];if(last&&last[0]===n)last[1]++;else runs.push([n,1]);}
fs.mkdirSync("assets/replay",{recursive:true});fs.writeFileSync("assets/replay/campaign.json",JSON.stringify({version:2,fps:120,ticks:result.replay.length,runs,rooms:result.rooms,victory:true,reunion:true,counts:result.counts,hashes}));
console.log("Recorded",result.replay.length,"ticks,",runs.length,"runs;",result.rooms,"rooms; victory and reunion confirmed.",JSON.stringify(result.counts));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
