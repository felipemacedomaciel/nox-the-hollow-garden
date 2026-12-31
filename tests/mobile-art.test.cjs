const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'../src/mobile-art.js'),'utf8');
function boot(ua,map,query=''){
  const calls=[],scene={load:{image(...x){calls.push(['image',...x]);return this;},spritesheet(...x){calls.push(['sheet',...x]);return this;}}};
  const root={navigator:{userAgent:ua,platform:'',maxTouchPoints:0},location:{search:query},URLSearchParams,matchMedia:()=>({matches:false}),NoxCompactArtMap:map};
  vm.runInNewContext(src,root);root.NoxMobileArt.install(scene);return {api:root.NoxMobileArt,scene,calls};
}
test('iPhone automatically uses compact files and preserves atlas frames and logical sprite dimensions',()=>{
  const map={'assets/idle.png':2,'assets/enemy.png':4};
  const {api,scene,calls}=boot('iPhone',map);
  scene.load.spritesheet('idle','assets/idle.png',{frameWidth:320,frameHeight:350});
  scene.load.image('enemy','assets/enemy.png');
  assert.equal(calls[0][2],'mobile-art/assets/idle.png');
  assert.equal(calls[0][3].frameWidth,160);assert.equal(calls[0][3].frameHeight,175);
  assert.equal(calls[1][2],'mobile-art/assets/enemy.png');
  assert.equal(160*api.factor('idle'),320);assert.equal(128*api.factor('enemy'),512);
});
test('desktop, absent map, and incompatible frame grid keep original sources',()=>{
  for(const [ua,map] of [['Desktop',{'assets/idle.png':2}],['iPhone',{}]]){
    const {scene,calls,api}=boot(ua,map);scene.load.spritesheet('idle','assets/idle.png',{frameWidth:320,frameHeight:350});
    assert.equal(calls[0][2],'assets/idle.png');assert.equal(api.factor('idle'),1);
  }
  const {scene,calls,api}=boot('iPhone',{'assets/idle.png':4});
  scene.load.spritesheet('idle','assets/idle.png',{frameWidth:320,frameHeight:350});
  assert.equal(calls[0][2],'assets/idle.png');assert.equal(api.factor('idle'),1);
});
