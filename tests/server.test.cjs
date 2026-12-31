"use strict";
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("../tools/serve.cjs");
let server, base;
before(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); });

test("serve HTML, scripts, PNG e SVG com tipos corretos", async () => {
  for (const [file, type] of [
    ["/", "text/html"], ["/manifest.webmanifest", "application/manifest+json"], ["/assets/ui/app-icon-192.png", "image/png"], ["/src/main.js", "text/javascript"],
    ["/styles/main.css", "text/css"], ["/assets/personagens/nox/atual/nox-idle.png", "image/png"],
    ["/assets/bosses/jardineiro-oco/arte-antiga/boss-idle.svg", "image/svg+xml"],
    ["/vendor/phaser-3.90.0.min.js", "text/javascript"],
  ]) {
    const response = await fetch(base + file);
    assert.equal(response.status, 200, file);
    assert.ok(response.headers.get("content-type").startsWith(type), file);
    assert.ok((await response.arrayBuffer()).byteLength > 50);
  }
});

test("404 para ausentes e arquivos internos, 405 para escrita, 400 para caminhos inválidos", async () => {
  for (const file of ["/missing.svg", "/tools/serve.cjs", "/README.md", "/node_modules/.package-lock.json/..\\package.json"]) {
    const response = await fetch(base + file);
    assert.ok([400, 404].includes(response.status), file);
    await response.text();
  }
  const write = await fetch(base + "/", { method: "POST", body: "no" });
  assert.equal(write.status, 405);
  const invalid = await fetch(base + "/%00");
  assert.equal(invalid.status, 400);
});

test("HEAD retorna metadados sem corpo", async () => {
  const response = await fetch(base + "/", { method: "HEAD" });
  assert.equal(response.status, 200);
  assert.ok(Number(response.headers.get("content-length")) > 100);
  assert.equal((await response.text()).length, 0);
});
