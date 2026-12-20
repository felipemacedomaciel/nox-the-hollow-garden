"use strict";
// Input-only playtest controller. It reads telegraphs rather than changing
// health, positions or AI state; the boss has its own regression controller.
const puzzleStages = new WeakMap();
module.exports = function control(s) {
  const p = s.player;
  const broto = s.enemies.find(e => e.kind === "broto" && e.hp > 0);
  if (broto) {
    let target = broto.x - 250;
    if (broto.action === "windup" || broto.action === "charge") {
      const end = Math.max(160, Math.min(1250, broto.x + broto.facing * 470 * (broto.action === "windup" ? 0.5 : Math.max(0, broto.timer))));
      target = end + broto.facing * 95;
    }
    if (broto.action === "recover" || !p.grounded) target = broto.x;
    return {
      axis: Math.abs(target - p.x) > 6 ? Math.sign(target - p.x) : 0,
      jumpPressed: p.grounded && broto.action === "recover" && broto.timer > 0.65 && Math.abs(p.x - broto.x) < 180,
    };
  }
  const moth = s.enemies.find(e => e.hp > 0);
  if (moth) {
    const target = p.y > 552 ? 1050 : moth.x;
    return {
      axis: Math.abs(target - p.x) > 7 ? Math.sign(target - p.x) : 0,
      jumpPressed: p.grounded && (p.y === 552 || p.x > 1005 && p.x < 1170),
    };
  }
  if (s.room === 2 && !s.gateOpen) {
    let stage = puzzleStages.get(s) || 0;
    if (stage === 0 && p.grounded && p.y === 552) stage = 1;
    if (stage === 1 && p.grounded && p.y === 444) stage = 2;
    puzzleStages.set(s, stage);
    const target = stage === 0 ? 350 : stage === 1 ? (p.y === 552 && p.grounded ? 427 : 680) : 690;
    return {
      axis: Math.abs(target - p.x) > 5 ? Math.sign(target - p.x) : 0,
      jumpPressed: p.grounded && (stage === 0 && p.x > 275 || stage === 1 && p.y === 552 && p.x > 415 || stage === 2 && Math.abs(p.x - 690) < 18),
    };
  }
  return { axis: 1 };
};
