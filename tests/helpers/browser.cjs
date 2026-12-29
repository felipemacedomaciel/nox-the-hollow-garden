async function start(page) {
  const { expect } = require("@playwright/test");
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled({timeout:30000});
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
}

async function reach(page, room, finishEntrance = true) {
  await page.evaluate(({ target, finish }) => {
    const t = window.__NOX_TEST__, M = window.NoxModel, s = t.state;
    for (let safety = 0; s.room < target && safety < M.ROOMS.length; safety++) {
      for (const e of s.enemies) {
        for (let hit = 0; e.hp > 0 && hit < 8; hit++) {
          e.hurt = e.vy = 0; e.action = "recover"; e.timer = 2;
          Object.assign(s.player, { x: e.x, y: e.y - M.ENEMIES[e.kind].head - 3, vy: 500, vx: 0, grounded: false, dashTime: 0, knockback: 0 });
          t.advance({});
        }
        if (e.hp > 0) throw new Error(`Falha ao preparar sala: ${e.kind}`);
      }
      if (s.puzzle?.type === "counterweight") {
        s.puzzle.crateX = M.COUNTERWEIGHT.plateX;
        t.advance({}, 240);
        const b = M.COUNTERWEIGHT.core;
        Object.assign(s.player, { x: b.x, y: b.y - 3, vy: 500, vx: 0, grounded: false, dashTime: 0, knockback: 0 });
        t.advance({});
      } else if (s.puzzle) for (const i of s.puzzle.order) {
        s.puzzle.cooldown = 0;
        const b = M.BULBS[i];
        Object.assign(s.player, { x: b.x, y: b.y - 3, vy: 500, vx: 0, grounded: false, dashTime: 0, knockback: 0 });
        t.advance({});
      }
      s.player.x = M.C.right;
      t.advance({});
    }
    if (s.room !== target) throw new Error(`Sala ${s.room}, esperada ${target}`);
    if (finish && M.entranceActive(s)) t.advance({}, Math.ceil(s.entrance.duration * 120) + 1);
  }, { target: room, finish: finishEntrance });
}
module.exports = { start, reach };
