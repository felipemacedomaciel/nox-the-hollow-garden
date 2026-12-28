"use strict";
// Guided visual presentation using the test interface. This is not a playtest.
const { chromium } = require("@playwright/test");
const { createServer } = require("./serve.cjs");

(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch({
    headless: false, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: ["--start-maximized", "--autoplay-policy=no-user-gesture-required"],
  });
  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();
  const delay = ms => page.waitForTimeout(ms);
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/?lagoon=1&test=1`);
    await page.locator("#play:enabled").click();
    await page.evaluate(() => {
      const notice = document.createElement("div");
      notice.id = "demo-assistida";
      Object.assign(notice.style, {
        position: "fixed", top: "8px", left: "50%", transform: "translateX(-50%)",
        zIndex: "9999", background: "#09151fec", border: "1px solid #719b98",
        color: "#d5e6de", padding: "9px 18px", font: "14px sans-serif",
        borderRadius: "5px", pointerEvents: "none", textAlign: "center",
      });
      document.body.appendChild(notice);
      window.__NOX_TEST__.state.campaign = true;
    });
    async function show(text) {
      await page.evaluate(value => { document.getElementById("demo-assistida").textContent = value; }, text);
    }
    for (let room = 0; room < 17; room++) {
      if (room) await page.evaluate(index => window.NoxModel.LAGOON.enter(window.__NOX_TEST__.state, index), room);
      const name = await page.evaluate(() => window.NoxModel.LAGOON.room(window.__NOX_TEST__.state).name);
      await show(`APRESENTAÇÃO ASSISTIDA · ${room + 1}/17 · ${name} · posições e aberturas preparadas`);
      await delay(room === 16 ? 6000 : 2500);
      if (room === 16) {
        let guard = 0;
        while (guard++ < 20) {
          const result = await page.evaluate(() => {
            const t = window.__NOX_TEST__, s = t.state, q = s.lagoon, b = q.axolote, L = window.NoxModel.LAGOON;
            if (b.action === "defeated") return "defeated";
            if (b.action === "death") { t.advance({}, 300); return "death"; }
            if (b.phase === 2 && b.hp % 2 === 0) {
              b.shield = true; b.action = "recover";
              L.shootMob(s, () => true, { y: b.y - 70 });
            }
            Object.assign(b, { action: "recover", timer: 2, shield: false, hurt: 0, age: 0 });
            Object.assign(s.player, { x: b.x, y: b.y - L.AXO_HEAD - 4, previousY: b.y - L.AXO_HEAD - 4,
              vx: 0, vy: 500, grounded: false, invulnerable: 2, hp: 5 });
            t.advance({}, 2);
            return b.action;
          });
          await show(`APRESENTAÇÃO ASSISTIDA · chefe · ${result === "enrage" ? "segunda fase" : "brechas e golpes preparados"}`);
          if (result === "defeated") break;
          await delay(result === "enrage" ? 2300 : 950);
        }
        await page.evaluate(() => {
          const t = window.__NOX_TEST__, s = t.state;
          s.player.x = 1376; s.player.y = 660; s.player.invulnerable = 3;
          t.advance({}, 2);
        });
        await show("APRESENTAÇÃO ASSISTIDA · fim da fase · os combates foram preparados para a demonstração");
        await delay(5000);
        break;
      }
      let attacks = 0;
      while (attacks++ < 40) {
        const result = await page.evaluate(() => {
          const t = window.__NOX_TEST__, s = t.state, q = s.lagoon, L = window.NoxModel.LAGOON;
          const e = q.mobs.find(m => m.hp > 0);
          if (!e) return false;
          if (e.kind === "sentinel") e.armorBroken = true;
          const head = e.y - (e.kind === "sentinel" ? 115 : e.kind === "parasite" ? 90 :
            e.kind === "artillery" ? 78 : e.kind === "fungal-fish" ? 48 :
            e.kind === "armored-snail" ? 62 : 55);
          Object.assign(e, { action: "recover", timer: 2, hurt: 0, shielded: false });
          Object.assign(s.player, { x: e.x, y: head - 4, previousY: head - 4, vx: 0, vy: 500,
            grounded: false, invulnerable: 2, hp: 5 });
          t.advance({}, 2);
          return true;
        });
        if (!result) break;
        await delay(800);
      }
      await page.evaluate(() => {
        const s = window.__NOX_TEST__.state, q = s.lagoon, L = window.NoxModel.LAGOON;
        for (const valve of q.valves) if (!valve.active) L.shootValve(s, { x: valve.x, y: valve.y }, valve.x - 10);
        q.bubbleProgress = q.bubbles.length;
      });
      await show(`APRESENTAÇÃO ASSISTIDA · ${room + 1}/17 · passagem e mecanismos preparados`);
      await delay(1200);
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
