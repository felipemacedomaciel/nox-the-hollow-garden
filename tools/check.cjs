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
  "src/main.js", "src/game/model.js", "src/render/arena.js", "src/render/journey.js", "src/render/title.js", "src/audio/sound.js",
];
for (const file of scriptFiles) new vm.Script(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
for (const name of ["idle", "walk", "run", "jump"]) {
  const data = fs.readFileSync(path.join(root, `assets/nox/nox-${name}.png`));
  if (data.readUInt32BE(16) !== 1280 || data.readUInt32BE(20) !== 350) throw new Error(`Tamanho inválido: ${name}`);
}
for (const name of ["idle", "attack", "hurt"]) {
  const svg = fs.readFileSync(path.join(root, `assets/boss/boss-${name}.svg`), "utf8");
  if (!svg.includes('viewBox="0 0 360 300"')) throw new Error(`Boss inválido: ${name}`);
}
const enemies = JSON.parse(fs.readFileSync(path.join(root, "assets/enemies/manifest.json"), "utf8"));
for (const [name, spec] of Object.entries(enemies)) {
  const data = fs.readFileSync(path.join(root, "assets/enemies", spec.atlas));
  const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
  if (width % spec.frameWidth || height % spec.frameHeight ||
      width / spec.frameWidth * (height / spec.frameHeight) !== spec.frameCount) throw new Error(`Atlas inválido: ${name}`);
}
console.log(`OK: ${refs.length} referências HTML, ${scriptFiles.length} scripts, sprites do boss e atlas dos inimigos.`);
