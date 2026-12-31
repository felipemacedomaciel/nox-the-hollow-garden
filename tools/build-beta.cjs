"use strict";
const fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto"), {spawnSync}=require("node:child_process");
const root=fs.realpathSync(path.resolve(__dirname,".."));
const target=path.resolve(root,"_site");
const marker=".nox-beta-build.json";
const version=require("../package.json").version;
const allowed=new Set([".png",".svg",".json",".wav",".ogg",".webp",".jpg",".jpeg",".gif",".ico",".js",".css",".webmanifest"]);
const excluded=new Set(["assets/pacotes","assets/replay","assets/cenarios/arquivos-originais","src/watch-campaign.js"]);
const staging=fs.mkdtempSync(path.join(root,".beta-build-"));
let count=0, bytes=0;
function copy(rel){
  const source=path.join(root,...rel.split("/"));
  if(excluded.has(rel))return;
  const stat=fs.lstatSync(source);
  if(stat.isSymbolicLink())throw Error("Link simbólico não permitido: "+rel);
  if(stat.isDirectory()){
    for(const name of fs.readdirSync(source).sort())if(!name.startsWith("."))copy(rel+"/"+name);
    return;
  }
  if(!stat.isFile()||(!allowed.has(path.extname(rel).toLowerCase())&&rel!=="vendor/PHASER-LICENSE.md"))return;
  const dest=path.join(staging,...rel.split("/"));
  fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(source,dest);count++;bytes+=stat.size;
}
function write(rel,text){fs.writeFileSync(path.join(staging,rel),text);count++;bytes+=Buffer.byteLength(text);}
try{
  for(const dir of ["assets","src","styles","vendor","manifest.webmanifest"])copy(dir);
  const compact=spawnSync(process.env.NOX_PYTHON || (process.platform==="win32"?"python":"python3"), [path.join(root,"tools/build-mobile-art.py"),staging], {stdio:"inherit"});
  if(compact.error||compact.status!==0)throw Error("Falha ao gerar arte mobile (Python 3 + Pillow necessários).");
  function tally(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())tally(file);else if(entry.isFile()){count++;bytes+=fs.statSync(file).size;}}}
  tally(path.join(staging,"mobile-art"));count++;bytes+=fs.statSync(path.join(staging,"src/mobile-art-map.js")).size;
  const assetRevision=crypto.createHash("sha256").update(fs.readFileSync(path.join(staging,"src/mobile-art-map.js"))).update(fs.readFileSync(path.join(staging,"src/main.js"))).update(fs.readFileSync(path.join(staging,"styles/mobile-experience.css"))).digest("hex").slice(0,12);
  const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
  if(!index.includes('name="nox-build" content="development"'))throw Error("Marcador de desenvolvimento ausente.");
  const html=index.replace('name="nox-build" content="development"','name="nox-build" content="beta"')
    .replace('<script src="src/mobile-art.js" defer></script>','<script src="src/mobile-art-map.js" defer></script>\n  <script src="src/mobile-art.js" defer></script>')
    .replace(/\s*<script src="src\/watch-campaign\.js" defer><\/script>/,"")
    .replace(/Demo 0\.4\.0/i,"Beta "+version).replace("> DEMO <span","> BETA <span")
    .replace(/src="(src\/[^"]+\.js)"/g,(_m,rel)=>'src="'+rel+'?v='+assetRevision+'"')
    .replace(/href="(styles\/[^"]+\.css)"/g,(_m,rel)=>'href="'+rel+'?v='+assetRevision+'"');
  write("index.html",html);write(".nojekyll","");
  // Every literal stylesheet, script and image preload in the entry point must exist.
  for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    const rel=match[1].split("?")[0];if(rel.startsWith("http")||rel==="."||rel==="./"||rel.startsWith("#"))continue;
    if(!fs.existsSync(path.join(staging,rel)))throw Error("Referência ausente na beta: "+rel);
  }
  // Preserve runtime manifests and original source assets; only explicit archives/debug are excluded.
  const manifest={format:1,generatedBy:"nox-build-beta",version,files:count,sizeBytes:bytes,indexSha256:crypto.createHash("sha256").update(html).digest("hex")};
  write(marker,JSON.stringify(manifest,null,2)+"\n");
  if(fs.existsSync(target)){
    const valid=path.dirname(target)===root && path.basename(target)==="_site" && !fs.lstatSync(target).isSymbolicLink() && fs.realpathSync(target)===target;
    if(!valid||!fs.existsSync(path.join(target,marker))||JSON.parse(fs.readFileSync(path.join(target,marker),"utf8")).generatedBy!=="nox-build-beta")throw Error("_site já existe e não foi criado por este gerador; preservado.");
    fs.rmSync(target,{recursive:true});
  }
  fs.renameSync(staging,target);
  console.log("Beta local "+version+": "+count+" arquivos, "+(bytes/1048576).toFixed(1)+" MiB. Sem publicação.");
}catch(err){
  if(path.dirname(staging)===root&&path.basename(staging).startsWith(".beta-build-")&&fs.existsSync(staging)&&!fs.lstatSync(staging).isSymbolicLink()&&fs.realpathSync(staging)===staging)fs.rmSync(staging,{recursive:true});
  console.error(err.message);process.exitCode=1;
}
