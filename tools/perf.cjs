"use strict";
// Reproducible local measurements. Writes reports/profiles outside the repo.
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");
const { createServer } = require("./serve.cjs");
const { reach } = require("../tests/helpers/browser.cjs");

(async () => {
  const output = path.resolve(process.argv[2] || path.join(process.env.TEMP, "opencode", "nox-perf"));
  fs.mkdirSync(output, { recursive: true });
  const server = createServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch({
    executablePath: fs.existsSync("C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe")
      ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" : undefined,
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const reports = [];
  try {
    for (const scenario of ["menu", "boss", "room9", "lagoon"]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
      await page.goto(`http://127.0.0.1:${server.address().port}/?test=1${scenario === "boss" ? "&boss=1" : scenario === "lagoon" ? "&lagoon=1" : ""}`);
      await page.locator("#play:enabled").waitFor();
      const clickStart = Date.now();
      if (scenario === "menu") await page.locator("#menu-audio").click();
      else {
        await page.locator("#play").click();
        if (scenario === "room9") {
          await page.locator("#tutorial-start").click();
          await page.locator("#opening-skip").click();
          await reach(page, 8);
        }
      }
      const interactionMs = Date.now() - clickStart;
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.start");
      const result = await page.evaluate(async () => {
        const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
        const measured = {};
        function wrap(object, key, name) {
          if (!object || typeof object[key] !== "function") return;
          const original = object[key];
          measured[name] = { calls: 0, ms: 0 };
          object[key] = function (...args) {
            const start = performance.now();
            try { return original.apply(this, args); }
            finally { measured[name].calls++; measured[name].ms += performance.now() - start; }
          };
        }
        for (const key of ["paintVegetation", "paintMist"]) wrap(NoxArena, key, key);
        wrap(NoxJourney, "render", "journey");
        for (const key of ["vegetation", "mist", "titleVegetation"]) wrap(scene[key], "refresh", `${key}Upload`);
        if (scene.atmosphere) wrap(scene.atmosphere.atlas, "refresh", "vegetationUpload");
        const longTasks = [];
        const observer = new PerformanceObserver(list => longTasks.push(...list.getEntries().map(e => e.duration)));
        observer.observe({ type: "longtask" });
        const intervals = [], renderIntervals = [];
        let lastRender = 0;
        const trackRender = () => {
          const now = performance.now();
          if (lastRender) renderIntervals.push(now - lastRender);
          lastRender = now;
        };
        scene.events.on("postupdate", trackRender);
        const start = performance.now();
        await new Promise(resolve => {
          let last = 0;
          function sample(now) {
            if (last) intervals.push(now - last);
            last = now;
            if (now - start >= 5000) resolve();
            else requestAnimationFrame(sample);
          }
          requestAnimationFrame(sample);
        });
        observer.disconnect();
        scene.events.off("postupdate", trackRender);
        intervals.sort((a, b) => a - b);
        const at = p => intervals[Math.floor((intervals.length - 1) * p)];
        renderIntervals.sort((a, b) => a - b);
        return { renderer: t.game.renderer.type, mode: t.state.mode, frames: intervals.length,
          renderedFrames: renderIntervals.length,
          renderP95: renderIntervals[Math.floor((renderIntervals.length - 1) * 0.95)],
          p50: at(0.5), p95: at(0.95), p99: at(0.99), over25ms: intervals.filter(v => v > 25).length,
          longTasks, measured, heapMB: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null };
      });
      const { profile } = await cdp.send("Profiler.stop");
      fs.writeFileSync(path.join(output, `${scenario}.cpuprofile`), JSON.stringify(profile));
      result.cpu = profile.nodes.filter(n => n.hitCount && n.callFrame.url.includes("/src/"))
        .sort((a, b) => b.hitCount - a.hitCount).slice(0, 8)
        .map(n => ({ fn: n.callFrame.functionName, hits: n.hitCount, file: n.callFrame.url.split("/src/")[1] }));
      reports.push({ scenario, interactionMs, ...result });
      await page.close();
    }
    fs.writeFileSync(path.join(output, "report.json"), JSON.stringify(reports, null, 2));
    console.log(JSON.stringify(reports, null, 2));
    console.log(`Reports: ${output}`);
  } finally {
    await browser.close(); await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
