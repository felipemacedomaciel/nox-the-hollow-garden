"use strict";
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1]).filter(ref => ref !== "./");
for (const reference of refs) {
  if (!fs.existsSync(path.join(root, reference))) throw new Error(`Arquivo ausente: ${reference}`);
}
// Discover every source module, including new chapters and rendering/audio helpers.
function collectJS(dir){
  return fs.readdirSync(path.join(root,dir),{withFileTypes:true}).flatMap(e=>{
    const rel=path.posix.join(dir,e.name);return e.isDirectory()?collectJS(rel):e.isFile()&&e.name.endsWith(".js")?[rel]:[];
  });
}
const scriptFiles=collectJS("src").sort();
for (const file of scriptFiles) new vm.Script(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
for (const variant of ["original", "atual"]) for (const name of ["idle", "walk", "run", "jump"]) {
  const data = fs.readFileSync(path.join(root, `assets/personagens/nox/${variant}/nox-${name}.png`));
  if (data.readUInt32BE(16) !== 1280 || data.readUInt32BE(20) !== 350) throw new Error(`Tamanho inválido: ${name}`);
}
// New progression sheets use the exact original pixel grid and full-body anchor.
for(const stage of [2,3])for(const name of ["idle","walk","run","jump","spit-01","spit-02","spit-03","spit-04"]){
  const png=fs.readFileSync(path.join(root,"assets/personagens/progressao",`stage${stage}-${name}.png`));
  const width=name.startsWith("spit")?320:1280;
  if(png.readUInt32BE(16)!==width||png.readUInt32BE(20)!==350||png[25]!==6)throw Error("Sprite de progressão inválido: "+name);
}
for(const stage of [2,3]){const png=fs.readFileSync(path.join(root,"assets/personagens/progressao","stage"+stage+"-parry.png"));if(png.readUInt32BE(16)!==1280||png.readUInt32BE(20)!==350||png[25]!==6)throw Error("Parry sprite dimensions");}
{const png=fs.readFileSync(path.join(root,"assets/personagens/progressao","parry-water.png"));if(png.readUInt32BE(16)!==1024||png.readUInt32BE(20)!==256||png[25]!==6)throw Error("Parry water dimensions");}
for(const name of ["stage3","stage2","restored"]){
  const png=fs.readFileSync(path.join(root,"assets/personagens/progressao","hug-"+name+".png"));
  if(png.readUInt32BE(16)!==768||png.readUInt32BE(20)!==640||png[25]!==6)throw Error("Abraço inválido: "+name);
}
for (const name of ["idle", "attack", "hurt"]) {
  const svg = fs.readFileSync(path.join(root, `assets/bosses/jardineiro-oco/arte-antiga/boss-${name}.svg`), "utf8");
  if (!svg.includes('viewBox="0 0 360 300"')) throw new Error(`Boss inválido: ${name}`);
}
const enemies = JSON.parse(fs.readFileSync(path.join(root, "assets/mobs/fase-1/manifest.json"), "utf8"));
for (const [name, spec] of Object.entries(enemies)) {
  const data = fs.readFileSync(path.join(root, "assets/mobs/fase-1", spec.atlas));
  const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
  if (width % spec.frameWidth || height % spec.frameHeight ||
      width / spec.frameWidth * (height / spec.frameHeight) !== spec.frameCount) throw new Error(`Atlas inválido: ${name}`);
}
const opening = JSON.parse(fs.readFileSync(path.join(root, "assets/personagens/abertura/manifest.json"), "utf8"));
const bossBase = path.join(root, "assets/bosses/jardineiro-oco/animacoes");
const boss = JSON.parse(fs.readFileSync(path.join(bossBase, "manifest.json"), "utf8"));
let bossFrames = 0;
for (const sequence of Object.values(boss.sequences)) {
  for (const frame of sequence.frames) {
    const data = fs.readFileSync(path.join(bossBase, frame.path));
    if (data.readUInt32BE(16) !== boss.width || data.readUInt32BE(20) !== boss.height) {
      throw new Error(`Dimensão inválida no boss: ${frame.path}`);
    }
    bossFrames++;
  }
}
if (bossFrames !== boss.frameCount) throw new Error("Contagem de quadros do boss inválida");
const bloodBase = path.join(root, "assets/habilidades/sangue-corrompido");
const blood = JSON.parse(fs.readFileSync(path.join(bloodBase, "manifest.json"), "utf8"));
let bloodFrames = 0;
for (const spec of [...Object.values(blood.sequences), ...Object.values(blood.props)]) {
  for (const frame of spec.frames || [spec]) {
    const data = fs.readFileSync(path.join(bloodBase, frame.path));
    if (data.readUInt32BE(16) !== spec.width || data.readUInt32BE(20) !== spec.height) {
      throw new Error(`Dimensão inválida no sangue: ${frame.path}`);
    }
    bloodFrames++;
  }
}
if (bloodFrames !== blood.frameCount) throw new Error("Contagem de assets de sangue inválida");
// Illustrated V5 mechanisms preserve the old dimensions and target anchors.
for(const [name,w,h] of [["siphon-dormant",315,313],["siphon-active",315,313],["echo-dormant",256,289],["echo-active",256,289]]) {
  const b=fs.readFileSync(path.join(root,"assets/cenarios/mecanismos-v5",name+".png"));
  if(b.readUInt32BE(16)!==w||b.readUInt32BE(20)!==h||b[25]!==6)throw Error("Invalid mechanism sprite: "+name);
}
{ const b=fs.readFileSync(path.join(root,"assets/cenarios/polimento/lagoon-background-v3.png"));if(b.readUInt32BE(16)!==1440||b.readUInt32BE(20)!==810)throw Error("Invalid lagoon background."); }
const lagoonBase = path.join(root, "assets/cenarios/gruta-fungica/kit");
const lagoon = JSON.parse(fs.readFileSync(path.join(lagoonBase, "manifest.json"), "utf8"));
for (const [name, spec] of Object.entries(lagoon.assets)) {
  const file = path.join(lagoonBase, spec.path);
  if (!fs.existsSync(file)) throw new Error(`Asset da gruta ausente: ${name}`);
  const data = fs.readFileSync(file);
  if (data.toString("ascii", 1, 4) !== "PNG" ||
      data.readUInt32BE(16) !== spec.width || data.readUInt32BE(20) !== spec.height) {
    throw new Error(`Dimensão/PNG inválido na gruta: ${name}`);
  }
}
const decorBase = path.join(root, "assets/cenarios/gruta-fungica/decoracao");
const decor = JSON.parse(fs.readFileSync(path.join(decorBase, "manifest.json"), "utf8"));
for (const spec of decor.assets) {
  const data = fs.readFileSync(path.join(decorBase, spec.path));
  if (data.toString("ascii", 1, 4) !== "PNG" ||
      data.readUInt32BE(16) !== spec.width || data.readUInt32BE(20) !== spec.height ||
      require("node:crypto").createHash("sha256").update(data).digest("hex") !== spec.sha256) {
    throw new Error("Asset decorativo invalido: " + spec.key);
  }
}
// Verify every phase-two mob frame after moving the original kit.
const phase2Base = path.join(root, "assets/mobs/fase-2");
const phase2 = JSON.parse(fs.readFileSync(path.join(phase2Base, "manifest.json"), "utf8"));
let phase2Frames = 0;
for (const mob of Object.values(phase2.mobs)) {
  for (const frame of Object.values(mob.frames)) {
    const data = fs.readFileSync(path.join(phase2Base, frame.path));
    if (data.toString("ascii", 1, 4) !== "PNG" ||
        data.readUInt32BE(16) !== phase2.canvas.width || data.readUInt32BE(20) !== phase2.canvas.height ||
        require("node:crypto").createHash("sha256").update(data).digest("hex") !== frame.sha256) {
      throw new Error("Quadro de mob da gruta inválido: " + frame.path);
    }
    phase2Frames++;
  }
}
const batBase = path.join(root, "assets/mobs/fase-2/morcego-esporos");
const batManifest = JSON.parse(fs.readFileSync(path.join(batBase, "manifest.json"), "utf8"));
for (const frame of Object.values(batManifest.frames)) {
  const data = fs.readFileSync(path.join(batBase, frame.path));
  if (data.readUInt32BE(16) !== batManifest.width || data.readUInt32BE(20) !== batManifest.height ||
      require("node:crypto").createHash("sha256").update(data).digest("hex") !== frame.sha256) {
    throw new Error("Quadro do morcego inválido: " + frame.path);
  }
}
const spiderToad = JSON.parse(fs.readFileSync(path.join(phase2Base, "fontes/aranha-sapo-v1/manifest.json"), "utf8"));
for (const mob of Object.values(spiderToad.mobs)) for (const frame of Object.values(mob.frames)) {
  const data = fs.readFileSync(path.join(phase2Base, frame.path));
  if (data.readUInt32BE(16) !== spiderToad.canvas.width || data.readUInt32BE(20) !== spiderToad.canvas.height ||
      require("node:crypto").createHash("sha256").update(data).digest("hex") !== frame.sha256) {
    throw new Error("Quadro da aranha ou sapo inválido: " + frame.path);
  }
}
const reactiveManifest = JSON.parse(fs.readFileSync(path.join(phase2Base, "fontes/sangue-v1/manifest.json"), "utf8"));
let reactiveFrames = 0;
for (const mob of Object.values(reactiveManifest.mobs)) for (const frame of Object.values(mob.frames)) {
  const data = fs.readFileSync(path.join(phase2Base, frame.path));
  if (data.readUInt32BE(16) !== reactiveManifest.width || data.readUInt32BE(20) !== reactiveManifest.height ||
      require("node:crypto").createHash("sha256").update(data).digest("hex") !== frame.sha256) {
    throw new Error("Quadro de mob reativo invalido: " + frame.path);
  }
  reactiveFrames++;
}
const axoloteBase = path.join(root, "assets/bosses/axolote/Nox-Axolote-Boss-V1");
const axoloteManifest = JSON.parse(fs.readFileSync(path.join(axoloteBase, "manifest.json"), "utf8"));
let axoloteFrames = 0;
for (const [groupName, group] of Object.entries({ animations: axoloteManifest.animations, effects: axoloteManifest.effects })) {
  for (const sequence of Object.values(group)) for (const frame of sequence.frames) {
    const data = fs.readFileSync(path.join(axoloteBase, frame.path));
    if (data.toString("ascii", 1, 4) !== "PNG" ||
        require("node:crypto").createHash("sha256").update(data).digest("hex") !== frame.sha256 ||
        groupName === "animations" && (data.readUInt32BE(16) !== 1024 || data.readUInt32BE(20) !== 512)) {
      throw new Error("Quadro do axolote inválido: " + frame.path);
    }
    axoloteFrames++;
  }
}
let openingFrames = 0;
for (const group of Object.values(opening.sequences)) {
  for (const sequence of Object.values(group)) {
    for (const frame of sequence.frames) {
      const file = path.join(root, "assets/personagens/abertura", frame.path);
      if (!fs.existsSync(file)) throw new Error(`Quadro de abertura ausente: ${frame.path}`);
      const data = fs.readFileSync(file);
      if (data.readUInt32BE(16) !== sequence.width || data.readUInt32BE(20) !== sequence.height) {
        throw new Error(`Dimensão inválida no quadro de abertura: ${frame.path}`);
      }
      openingFrames++;
    }
  }
}
for (const prop of Object.values(opening.props)) {
  const file = path.join(root, "assets/personagens/abertura", prop.path);
  if (!fs.existsSync(file)) throw new Error(`Prop de abertura ausente: ${prop.path}`);
}
const towerRoot = path.join(root, "assets/cenarios/campanario-dos-ecos");
const tower = JSON.parse(fs.readFileSync(path.join(towerRoot, "manifest.json"), "utf8"));
if (tower.assets.length !== 18 || new Set(tower.assets.map(a => a.file)).size !== 18) throw new Error("Kit do campanario incompleto");
for (const asset of tower.assets) {
  const data = fs.readFileSync(path.join(towerRoot, asset.file));
  if (data.readUInt32BE(16) !== asset.png_size[0] || data.readUInt32BE(20) !== asset.png_size[1] || data[25] !== 6) throw new Error("PNG do campanario invalido: " + asset.file);
  if (asset.display_size.some((v,i)=>v*2!==asset.png_size[i])) throw new Error("Escala do campanario invalida: " + asset.file);
  if (asset.surface_y_px != null && (asset.surface_y_px < 0 || asset.surface_y_px >= asset.png_size[1])) throw new Error("Superficie do campanario invalida: " + asset.file);
}
for (const name of ["door-open.png", "door-closed.png"]) {
  const data = fs.readFileSync(path.join(towerRoot, "decoracao", name));
  if (data.readUInt32BE(16) !== 160 || data.readUInt32BE(20) !== 224 || data[25] !== 6) throw new Error("Porta do campanario invalida: " + name);
}
const towerV2 = JSON.parse(fs.readFileSync(path.join(root, "assets/mobs/fase-3/manifest-v2.json"), "utf8"));
let towerV2Frames=0;
for(const [name,sequences] of Object.entries(towerV2.characters)){
  for(const frames of Object.values(sequences))for(const f of frames){
    const file=fs.readFileSync(path.join(root,f.path)),[x1,y1,x2,y2]=f.bounds;
    if(file.readUInt32BE(16)!==f.size||file.readUInt32BE(20)!==f.size||file[25]!==6||
       x1<0||y1<0||x2>f.size||y2>f.size||x1>=x2||y1>=y2)throw new Error("Frame V2 inválido: "+f.path);
    towerV2Frames++;
  }
}
for(const file of Object.values(towerV2.effects)){const data=fs.readFileSync(path.join(root,file));if(data.readUInt32BE(16)!==256||data.readUInt32BE(20)!==256||data[25]!==6)throw new Error("Efeito V2 inválido: "+file);}
if(towerV2Frames!==72)throw new Error("Quadros V2 incompletos");
const crabRoot=path.join(root,"assets/bosses/campanario/caranguejo-do-sino");
const crabManifest=JSON.parse(fs.readFileSync(path.join(crabRoot,"manifest.json"),"utf8"));
for(const [file,frame] of Object.entries(crabManifest.frames)){
  const data=fs.readFileSync(path.join(crabRoot,file));
  if(data.readUInt32BE(16)!==frame.canvas[0]||data.readUInt32BE(20)!==frame.canvas[1]||data[25]!==6)throw new Error("PNG do Caranguejo inválido: "+file);
}
console.log("Caranguejo: "+Object.keys(crabManifest.frames).length+" PNGs de produção validados.");
console.log(`OK: ${refs.length} referências HTML, ${scriptFiles.length} scripts, ${bossFrames} quadros do boss, ${bloodFrames} assets de sangue, ${Object.keys(lagoon.assets).length} assets da gruta, atlas dos inimigos, ${phase2Frames + reactiveFrames} quadros dos mobs da gruta, ${axoloteFrames} quadros e efeitos do axolote e ${openingFrames} quadros da abertura e ${tower.assets.length} assets do campanario; ${towerV2Frames} quadros e ${Object.keys(towerV2.effects).length} efeitos V2.`);

// Verify every actual Abismo mob frame and the shared bonfire.
const abyssMobRoot=path.join(root,"assets/personagens/abismo-carmesim");
const abyssMobs=JSON.parse(fs.readFileSync(path.join(abyssMobRoot,"manifest.json"),"utf8"));
let abyssFrames=0;
for(const [name,mob] of Object.entries(abyssMobs.mobs)){
 if(Object.keys(mob.frames).length!==16)throw Error("Mob do Abismo incompleto: "+name);
 for(const key of abyssMobs.frameOrder){const f=mob.frames[key],data=fs.readFileSync(path.join(abyssMobRoot,f.file));
  if(data.toString("ascii",1,4)!=="PNG"||data.readUInt32BE(16)!==320||data.readUInt32BE(20)!==320||data[25]!==6||require("node:crypto").createHash("sha256").update(data).digest("hex")!==f.sha256)throw Error("Frame do Abismo invalido: "+f.file);
  const [x1,y1,x2,y2]=f.alphaBounds;if(x1<0||y1<0||x2>320||y2>320||x1>=x2||y1>=y2)throw Error("Limites alfa invalidos: "+f.file);abyssFrames++;
 }
}
if(abyssFrames!==112)throw Error("Abismo: quadros incompletos");
const bonfire=fs.readFileSync(path.join(root,"assets/cenarios/checkpoint-bonfire.png"));if(bonfire.toString("ascii",1,4)!=="PNG"||bonfire[25]!==6)throw Error("Fogueira invalida");
console.log("Abismo: "+abyssFrames+" quadros PNG autorais e fogueira compartilhada verificados.");
