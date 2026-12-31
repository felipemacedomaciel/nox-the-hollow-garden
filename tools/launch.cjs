"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { createServer, ROOT } = require("./serve.cjs");

const host = "127.0.0.1";
const preferredPort = Number(process.env.PORT || 8799);
const noOpen = process.argv.includes("--no-open");
const fingerprints = ["index.html", "src/main.js", "assets/audio/sfx/ability-bell.wav", "assets/personagens/progressao/bell-spirit.svg"].map(file => ({
  file, bytes: fs.readFileSync(path.join(ROOT, file)),
}));

async function matchesCurrent(url) {
  try {
    for (const { file, bytes } of fingerprints) {
      const res = await fetch(url + "/" + file, { signal: AbortSignal.timeout(1200), redirect: "error", cache: "no-store" });
      if (!res.ok || !Buffer.from(await res.arrayBuffer()).equals(bytes)) return false;
    }
    return true;
  } catch { return false; }
}

function open(url) {
  console.log("Nox: The Hollow Garden - versao atual\n" + url);
  if (noOpen) return;
  const command = process.platform === "win32" ? "cmd.exe" : process.platform === "darwin" ? "open" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", () => console.log("Abra o endereco manualmente."));
  child.unref();
}

async function start() {
  const currentUrl = "http://" + host + ":" + preferredPort;
  if (await matchesCurrent(currentUrl)) {
    open(currentUrl);
    return;
  }
  const server = createServer();
  const listen = port => new Promise((resolve, reject) => {
    const onError = error => { server.off("listening", onListening); reject(error); };
    const onListening = () => { server.off("error", onError); resolve(); };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, host);
  });
  try { await listen(preferredPort); }
  catch (error) {
    if (error.code !== "EADDRINUSE") throw error;
    // Never launch a different checkout merely because its port is occupied.
    await listen(0);
  }
  const url = "http://" + host + ":" + server.address().port;
  open(url);
  console.log("Mantenha esta janela aberta enquanto joga. Ctrl+C encerra.");
}
start().catch(error => { console.error(error.message); process.exitCode = 1; });