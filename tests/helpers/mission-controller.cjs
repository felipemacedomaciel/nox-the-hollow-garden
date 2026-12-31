"use strict";
// Input-only route controller. No edits to HP, coordinates, AI or puzzle state.
const navigation = new WeakMap();
module.exports = function control(s) {
  const p = s.player, axis = x => Math.abs(x - p.x) > 6 ? Math.sign(x - p.x) : 0;
  const groundEnemy = s.enemies.find(e => e.hp > 0 && e.kind !== "mariposa");
  if (groundEnemy) {
    const e = groundEnemy;
    let target = e.x - 250;
    if (e.kind === "broto" || e.kind === "larva") {
      const speed = e.kind === "larva" ? 620 : 470;
      const duration = e.kind === "larva" ? 0.32 : 0.5;
      if (["windup", "charge"].includes(e.action)) {
        const remaining = (e.action === "windup" ? duration : Math.max(0, e.timer)) +
          (e.kind === "larva" ? Math.max(0, e.bursts - 1) * duration : 0);
        const end = Math.max(160, Math.min(1250, e.x + e.facing * speed * remaining));
        target = end + e.facing * 95;
      }
    } else if (e.kind === "fungo") {
      if (e.action === "windup") target = e.x + Math.max(-206, Math.min(206, e.targetX - e.x)) - 105;
      if (e.action === "leap") {
        const remaining = Math.max(0, (-e.vy + Math.sqrt(e.vy * e.vy + 3200 * (660 - e.y))) / 1600);
        target = e.x + e.vx * remaining - 105;
      }
    } else target = e.x + (p.x < e.x ? -175 : 175);
    if (["recoil", "retreat"].includes(e.action)) target = e.x - e.escapeDirection * 185;
    const opening = e.action === "recover" || e.kind === "carcereiro" && e.action === "throw" && e.age >= 0.38;
    if (opening) target = e.x;
    return {
      axis: axis(target),
      jumpPressed: p.grounded && opening && (e.action === "throw" || e.timer > 0.65) && Math.abs(p.x - e.x) < 185,
    };
  }
  const moth = s.enemies.find(e => e.hp > 0);
  if (moth) return {
    dashPressed: p.dashCooldown <= 0 && Math.abs(p.x - moth.x) < 250 && Math.abs(p.y - moth.y) < 80 && (p.x < moth.x ? p.facing > 0 : p.facing < 0),
    axis: axis(p.y > 552 ? 1050 : moth.x),
    jumpPressed: p.grounded && (p.y === 552 || p.x > 1005 && p.x < 1170),
  };
  if (s.puzzle && !s.gateOpen) {
    if (s.puzzle.type === "counterweight") {
      const q = s.puzzle;
      let nav = navigation.get(s);
      if (!nav || nav.room !== s.room) { nav = { room: s.room, stage: 0 }; navigation.set(s, nav); }
      if (nav.stage === 0 && q.crateX >= 758) nav.stage = 1;
      if (nav.stage === 1 && p.grounded && p.y === 552) nav.stage = 2;
      if (nav.stage === 2 && p.grounded && Math.abs(p.y - q.liftY) < 0.1 && p.x > 850) nav.stage = 3;
      if (nav.stage === 3 && p.grounded && p.y === 390) nav.stage = 4;
      const target = nav.stage === 0 ? 1100 : nav.stage === 1 ? 745
        : nav.stage === 2 ? (p.grounded ? 790 : 960)
        : nav.stage === 3 ? (p.grounded ? 1000 : 1160) : 1160;
      return {
        axis: axis(target),
        jumpPressed: p.grounded && (nav.stage === 1 && p.y === 660 ||
          nav.stage === 2 && p.x > 780 || nav.stage === 3 && p.x > 985 && q.liftY <= 480.1 ||
          nav.stage === 4 && Math.abs(p.x - 1160) < 25),
      };
    }
    const index = s.puzzle.order[s.puzzle.progress];
    if (index !== 1) {
      const target = index === 0 ? 350 : 1090;
      return { axis: axis(target), jumpPressed: p.grounded && Math.abs(p.x - target) < 65 };
    }
    let nav = navigation.get(s);
    if (!nav || nav.room !== s.room || nav.progress !== s.puzzle.progress) {
      nav = { room: s.room, progress: s.puzzle.progress, stage: 0, right: p.x > 800 };
      navigation.set(s, nav);
    }
    if (p.grounded && p.y === 552) nav.stage = Math.max(nav.stage, 1);
    if (p.grounded && p.y === 444) nav.stage = 2;
    const target = nav.stage === 0 ? (nav.right ? 1160 : 420)
      : nav.stage === 1 ? (p.grounded ? (nav.right ? 1040 : 427) : nav.right ? 900 : 640)
      : 690;
    return {
      axis: axis(target),
      jumpPressed: p.grounded && (nav.stage === 0 && Math.abs(p.x - target) < 45 ||
        nav.stage === 1 && (nav.right ? p.x < 1050 : p.x > 415) ||
        nav.stage === 2 && Math.abs(p.x - 690) < 20),
    };
  }
  return { axis: 1 };
};
