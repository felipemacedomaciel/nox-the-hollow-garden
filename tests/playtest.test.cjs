const test=require("node:test"),assert=require("node:assert/strict"),P=require("../src/playtest.js");
const base=()=>({campaign:true,room:0,mode:"playing",events:[]});
test("opt-in telemetry uses simulation time and counts actual events, not retries as wins",()=>{
 const q=P.create(),s=base();for(let i=0;i<120;i++)q.step(s,"playing");
 s.lagoon={room:3};s.events=[{type:"bloodSpit"},{type:"bloodGuardBreak"}];q.step(s,"playing");
 s.events=[];q.retry(s);s.tower={room:2};s.events=[{type:"parry"},{type:"parrySuccess"},{type:"parryGuardBreak"}];q.step(s,"playing");
 s.abyss={room:5,ending:{done:true}};s.events=[{type:"doubleJump"}];s.mode="won";q.step(s,"playing");
 assert.equal(q.snapshot().activeSeconds,1);assert.equal(q.snapshot().completed,true);assert.equal(q.snapshot().retries,1);assert.equal(q.snapshot().counts.parryGuards,1);assert.equal(q.snapshot().counts.bloodGuards,1);assert.equal(q.snapshot().counts.doubleJumps,1);assert.deepEqual(q.snapshot().rooms.map(x=>[x.phase,x.room]),[[1,1],[2,4],[3,3],[4,6]]);
 q.step(s,"playing");assert.equal(q.snapshot().counts.doubleJumps,1);q.reset();assert.equal(q.started,false);
});
test("paused, noncampaign and teleported sessions do not masquerade as a completed playtest",()=>{
 const q=P.create(),s=base();q.step(s,"paused");s.campaign=false;q.step(s,"playing");assert.equal(q.started,false);
 s.campaign=true;q.step(s,"playing");q.invalidate();s.abyss={room:9,ending:{done:true}};s.mode="won";q.step(s,"playing");assert.equal(q.snapshot().invalid,true);assert.equal(q.snapshot().completed,false);
 const mem={setItem(k,v){this[k]=v}};q.persist(mem,true);assert.equal(JSON.parse(mem["nox.playtest.last"]).invalid,true);
});

test("combat feedback is bounded, expires, and does not change player mechanics",()=>{
 const vm=require("node:vm"),fs=require("node:fs"),c={location:{search:"",hostname:"localhost"},document:{querySelector(){return {content:"development"}}},URLSearchParams};vm.createContext(c);vm.runInContext(fs.readFileSync(require("node:path").join(__dirname,"../src/runtime.js"),"utf8"),c);vm.runInContext(fs.readFileSync(require("node:path").join(__dirname,"../src/render/combat.js"),"utf8"),c);
 const fx=c.NoxCombatFX,scene={},p={facing:1,dashActive:true,x:0,y:0},original=JSON.stringify(p),g={scene,lineStyle(){},lineBetween(){},fillStyle(){},fillCircle(){}};
 assert.equal(fx.contact(scene,{type:"enemyStomp",x:10,y:10},p,false),true);
 assert.equal(fx.contact(scene,{type:"enemyStomp",x:11,y:10},p,false),false);
 assert.equal(fx.contact(scene,{type:"bloodHit",x:NaN,y:0},p,false),false);
 for(let i=0;i<25;i++)fx.contact(scene,{type:"bloodHit",x:i*40,y:100},p,false);
 assert.equal(scene.contactMarks.length,12);fx.contactRender(g,.5,true);assert.equal(scene.contactMarks.length,12);
 fx.contactRender(g,.5,false);assert.equal(scene.contactMarks.length,0);assert.equal(JSON.stringify(p),original);
});

test("atalhos existem só no checkout em loopback, nunca na distribuição beta",()=>{
 const vm=require("node:vm"),source=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/runtime.js"),"utf8");
 for(const [content,hostname,expected] of [["development","localhost",true],["development","example.org",false],["beta","localhost",false],["beta","example.org",false]]){const c={URLSearchParams,location:{search:"?test=1&abyss=13",hostname},document:{querySelector(){return {content}}}};vm.createContext(c);vm.runInContext(source,c);assert.equal(c.NoxRuntime.dev,expected);assert.equal(c.NoxRuntime.flag("test"),expected);assert.equal(c.NoxRuntime.value("abyss"),expected?"13":null);}
});
