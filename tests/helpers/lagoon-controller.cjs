"use strict";
// Input-only route through the three-room prototype.
module.exports = function control(s) {
  const p = s.player, q = s.lagoon;
  if (q.room === 0 || q.room === 1) {
    const shelves = q.surfaces.filter(f => f.id.includes("shelf"));
    const shelf = shelves.find(f => p.grounded && p.y === f.y && p.x > f.x && p.x < f.x + f.width);
    const target = shelves.find(f => f.y < p.y && f.x + f.width / 2 > p.x + 30);
    const jump = p.grounded && (p.y === 660 && p.x > 250 || shelf && p.x > shelf.x + shelf.width - 105);
    return { axis: !p.grounded && target && p.x > target.x + target.width / 2 - 35 ? 0 : 1, jumpPressed: !!jump };
  }
  if (q.room === 3) {
    const shelves = q.surfaces.filter(f => f.id.includes("shelf"));
    const shelf = shelves.find(f => p.grounded && Math.abs(p.y - f.y) < 1 && p.x > f.x && p.x < f.x + f.width);
    if (!p.grounded) {
      const target = q.bubbleProgress === 0 ? (p.x < 400 ? 440 : 565) : q.bubbleProgress === 1 ? (p.x < 650 ? 720 : 855) : p.x < 940 ? 1000 : 1450;
      return { axis: p.x < target - 8 ? 1 : p.x > target + 8 ? -1 : 0 };
    }
    if (!shelf) return { axis: 1, jumpPressed: p.x > 250 && p.y === 660 };
    if (shelf.id.endsWith("a")) return { axis: 1, jumpPressed: p.x > 460 };
    if (shelf.id.endsWith("b")) return { axis: 1, jumpPressed: p.x > 740 };
    return { axis: 1, jumpPressed: p.x > 1000 };
  }
  if (q.room === 4) {
    if (!q.valves[0].active) return { axis: p.x < 250 ? 1 : 0, shootPressed: p.x >= 250 && p.spitCooldown <= 0 };
    const shelves = q.surfaces.filter(f => f.id.includes("shelf"));
    const shelf = shelves.find(f => p.grounded && Math.abs(p.y - f.y) < 1 && p.x > f.x && p.x < f.x + f.width);
    if (shelf?.id.endsWith("c") && !q.valves[1].active)
      return { axis: 0, shootPressed: p.spitCooldown <= 0 };
    const target = shelves.find(f => f.y < p.y && f.x + f.width / 2 > p.x + 30);
    const jump = p.grounded && (p.y === 660 && p.x > 250 && p.x < 315 || shelf && p.x > shelf.x + shelf.width - 105);
    return { axis: !p.grounded && target && p.x > target.x + target.width / 2 - 35 ? 0 : 1, jumpPressed: !!jump };
  }
  if (q.room === 5) return { axis: 1, jumpPressed: p.grounded && (p.x > 355 && p.x < 440 || p.y === 600 && p.x > 555 && p.x < 890) };
  if (q.room >= 8) {
    const sentinel = q.mobs.find(e => e.kind === "sentinel" && e.hp > 0);
    const parasite = q.mobs.find(e => e.kind === "parasite" && !e.reacted);
    const artillery = q.mobs.find(e => e.kind === "artillery" && !e.reacted);
    if (p.x >= 790 && (sentinel || parasite || artillery)) {
      const target = parasite || sentinel || artillery;
      const dx = target.x - p.x, direction = Math.sign(dx) || 1;
      if (target.kind === "sentinel" && target.armorBroken) {
        const head = target.y - 115;
        if (!p.grounded) {
          return { axis: Math.abs(dx) > 15 ? direction : 0 };
        }
        if (target.action === "recover" && Math.abs(dx) < 175)
          return { axis: direction, jumpPressed: true };
        if (Math.abs(dx) < 120 && target.action !== "recover")
          return { axis: -direction, dashPressed: target.action === "leap" && p.dashCooldown <= 0 };
        return { axis: Math.abs(dx) > 105 ? direction : 0 };
      }
      const threat = sentinel && sentinel.action === "leap" && Math.abs(sentinel.x - p.x) < 180;
      return { axis: p.facing === direction ? 0 : direction, jumpPressed: !!threat && p.grounded,
        shootPressed: p.grounded && p.facing === direction && p.spitCooldown <= 0 &&
          Math.abs(dx) < 330 && (target.kind !== "artillery" || target.action === "windup") };
    }
    if (p.x >= 790) return { axis: 1, dashPressed: p.grounded && p.dashCooldown <= 0,
      jumpPressed: p.grounded };
    const shelves = q.surfaces.filter(f => f.id.includes("shelf"));
    const shelf = shelves.find(f => p.grounded && p.y === f.y && p.x > f.x && p.x < f.x + f.width);
    const target = shelves.find(f => f.y < p.y && f.x + f.width / 2 > p.x + 30);
    const jump = p.grounded && (p.y === 660 && p.x > 250 && p.x < 315 || shelf && p.x > shelf.x + shelf.width - 105);
    return { axis: !p.grounded && target && p.x > target.x + target.width / 2 - 35 ? 0 : 1, jumpPressed: !!jump };
  }
  if (q.room === 6 || q.room === 7) {
    const shelves = q.surfaces.filter(f => f.id.includes("shelf"));
    const shelf = shelves.find(f => p.grounded && p.y === f.y && p.x > f.x && p.x < f.x + f.width);
    const target = shelves.find(f => f.y < p.y && f.x + f.width / 2 > p.x + 30);
    const jump = p.grounded && (p.y === 660 && p.x > 250 && p.x < 315 || shelf && p.x > shelf.x + shelf.width - 105);
    return { axis: !p.grounded && target && p.x > target.x + target.width / 2 - 35 ? 0 : 1, jumpPressed: !!jump };
  }
  if (!q.valveActive) {
    if (p.grounded && p.y === 560) return { axis: 0, shootPressed: p.spitCooldown <= 0 };
    return { axis: 1, jumpPressed: p.grounded && p.y === 660 && p.x > 270 };
  }
  const float = q.floats[0];
  if (p.grounded && Math.abs(p.y - float.y) < 0.5) {
    if (q.level > q.target + 1) return { axis: 0 };
    return { axis: 1, jumpPressed: p.x > float.x + float.width - 40 };
  }
  return { axis: 1, jumpPressed: p.grounded && p.y === 560 && p.x > 450 };
};
