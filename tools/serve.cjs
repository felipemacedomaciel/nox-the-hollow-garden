"use strict";
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { URL } = require("node:url");
const ROOT = path.resolve(__dirname, "..");
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon",
};
function createServer() {
  return http.createServer((req, res) => {
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      if (pathname.includes("\0") || pathname.includes("\\")) throw new Error("Invalid path");
    } catch { res.writeHead(400).end("Bad request"); return; }
    if (pathname.endsWith("/")) pathname += "index.html";
    const target = path.resolve(ROOT, "." + pathname);
    const relative = path.relative(ROOT, target);
    const publicPath = relative === "index.html" || ["assets", "src", "styles", "vendor"].includes(relative.split(path.sep)[0]);
    if (!target.startsWith(ROOT + path.sep) || !publicPath || !TYPES[path.extname(target)]) {
      res.writeHead(404).end("Not found");
      return;
    }
    fs.stat(target, (error, stat) => {
      if (error || !stat.isFile()) { res.writeHead(404).end("Not found"); return; }
      res.writeHead(200, {
        "Content-Type": TYPES[path.extname(target)], "Content-Length": stat.size,
        "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff",
      });
      if (req.method === "HEAD") res.end();
      else fs.createReadStream(target).on("error", () => res.destroy()).pipe(res);
    });
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 8787);
  const server = createServer();
  server.on("error", error => {
    console.error(error.code === "EADDRINUSE"
      ? `A porta ${port} está ocupada. Tente abrir http://localhost:${port} ou escolha outra com PORT.`
      : error.message);
    process.exitCode = 1;
  });
  server.listen(port, "127.0.0.1", () => {
    const url = `http://localhost:${port}`;
    console.log(`Nox: The Hollow Garden\nAbra ${url}\nCtrl+C para encerrar.`);
    if (process.argv.includes("--open")) {
      const { spawn } = require("node:child_process");
      const command = process.platform === "win32" ? "cmd.exe" : process.platform === "darwin" ? "open" : "xdg-open";
      const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
      const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
      child.on("error", () => console.log(`Abra manualmente: ${url}`));
      child.unref();
    }
  });
}
module.exports = { createServer, ROOT };
