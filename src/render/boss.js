(function (root) {
  "use strict";
  const base = "assets/bosses/jardineiro-oco/animacoes/";

  function preload(scene) {
    scene.load.json("boss-manifest", `${base}manifest.json`);
    scene.load.once("filecomplete-json-boss-manifest", (_key, _type, manifest) => {
      for (const sequence of Object.values(manifest.sequences)) {
        for (const frame of sequence.frames) scene.load.image(frame.key, base + frame.path);
      }
    });
  }

  function create(scene) {
    const manifest = scene.cache.json.get("boss-manifest");
    scene.bossManifest = manifest;
    scene.bossClosedFrames = manifest.sequences["charge-prepare"].frames.filter(frame => frame.flowerVisual === "closed");
    scene.bossVisualAction = null;
    scene.bossVisualStart = scene.bossVisualTime = 0;
    return scene.add.image(0, 0, manifest.sequences.idle.frames[0].key)
      .setOrigin(manifest.origin.x, manifest.origin.y).setScale(0.36*root.NoxMobileArt.factor(manifest.sequences.idle.frames[0].key)).setDepth(20);
  }

  function update(scene, state, reduced) {
    const b = state.boss, sequences = scene.bossManifest.sequences;
    if (scene.bossVisualAction !== b.action || state.time < scene.bossVisualTime) {
      scene.bossVisualAction = b.action;
      scene.bossVisualStart = state.time;
    }
    scene.bossVisualTime = state.time;
    const elapsed = Math.max(0, state.time - scene.bossVisualStart);
    const name = b.action === "idle" ? "idle" : b.action === "recover" || b.hp <= 0 ? "recovery"
      : b.action === "charge" ? "charge" : "charge-prepare";
    const sequence = sequences[name];
    // The first preparation drawing still has an open flower. Combat already
    // protects it at windup start, so only use the two closed-flower drawings.
    const frames = name === "charge-prepare" ? scene.bossClosedFrames : sequence.frames;
    let index = reduced ? 0 : Math.floor(elapsed * sequence.fps);
    index = sequence.repeat === -1 ? index % frames.length : Math.min(index, frames.length - 1);
    if (b.action === "leap" || b.hp <= 0) index = frames.length - 1;
    scene.bossSprite.setTexture(frames[index].key);
  }

  root.NoxBoss = { preload, create, update };
})(globalThis);
