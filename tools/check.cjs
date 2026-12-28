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
const scriptFiles = [
  "src/main.js", "src/game/lagoon.js", "src/game/model.js", "src/render/arena.js", "src/render/atmosphere.js", "src/render/boss.js", "src/render/blood.js", "src/render/lagoon.js", "src/render/journey.js", "src/render/title.js", "src/render/opening.js", "src/audio/sound.js", "src/audio/prepare.worker.js",
];
for (const file of scriptFiles) new vm.Script(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
for (const name of ["idle", "walk", "run", "jump"]) {
  const data = fs.readFileSync(path.join(root, `assets/personagens/nox/atual/nox-${name}.png`));
  if (data.readUInt32BE(16) !== 1280 || data.readUInt32BE(20) !== 350) throw new Error(`Tamanho inválido: ${name}`);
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
console.log(`OK: ${refs.length} referências HTML, ${scriptFiles.length} scripts, ${bossFrames} quadros do boss, ${bloodFrames} assets de sangue, ${Object.keys(lagoon.assets).length} assets da gruta, atlas dos inimigos, ${phase2Frames + reactiveFrames} quadros dos mobs da gruta, ${axoloteFrames} quadros e efeitos do axolote e ${openingFrames} quadros da abertura.`);
