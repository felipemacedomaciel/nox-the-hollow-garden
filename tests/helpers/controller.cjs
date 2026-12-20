// A deliberate player: wait for openings, dodge charges, jump ground waves.
// Returns only normal inputs. Never modifies game state.
function control(s, options = {}) {
  const p = s.player, b = s.boss, distance = b.x - p.x;
  const open = b.hurt <= 0 && ["idle", "recover"].includes(b.action);
  const side = p.x < b.x ? -1 : 1;
  const anticipate = b.action === "leap" && b.vy > (options.anticipateVelocity ?? 400);
  const target = open || anticipate ? b.x : Math.max(90, Math.min(1350, b.x + side * (options.distance ?? 160)));
  let axis = Math.abs(target - p.x) > 12 ? Math.sign(target - p.x) : 0;
  const approachingCharge = b.action === "charge" && b.facing === side && Math.abs(distance) < (options.dashDistance ?? 120);
  const dashPressed = approachingCharge && p.dashCooldown <= 0 && p.grounded;
  if (approachingCharge) axis = -b.facing;
  const waveNear = s.waves.some(w => Math.abs(w.x - p.x) < 135 && (p.x - w.x) * w.direction > 0);
  return {
    axis,
    jumpPressed: p.grounded && (((open || anticipate) && (Math.abs(distance) < (options.jumpDistance ?? 170) || p.y === 552)) || waveNear),
    dashPressed,
  };
}
module.exports = control;
