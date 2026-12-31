(function (root) {
  "use strict";
  // Rasterize plants only when the room changes. Wind transforms small cached
  // strips on the GPU instead of uploading a full-screen canvas every frame.
  function create(scene) {
    const atlas = scene.textures.createCanvas("wind-atlas", 2048, 352);
    const wind = scene.add.container(0, 0).setDepth(12);
    const data = { atlas, wind, plants: [], room: null, reduced: null };
    scene.atmosphere = data;
    for (let i = 0; i < 18; i++) {
      atlas.add(`ground-${i}`, 0, i * 80, 0, 80, 90);
      atlas.add(`lower-${i}`, 0, i * 80, 90, 80, 120);
    }
    const fog = scene.textures.createCanvas("fog-atlas", 264, 64);
    const c = fog.context, gradient = c.createRadialGradient(128, 32, 0, 128, 32, 128);
    gradient.addColorStop(0, "#ffffff"); gradient.addColorStop(1, "#ffffff00");
    c.save(); c.translate(0, 24); c.scale(1, 0.25);
    c.fillStyle = gradient; c.fillRect(0, -96, 256, 256); c.restore();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(260, 4, 2, 0, Math.PI * 2); c.fill();
    fog.add("haze", 0, 0, 0, 256, 64);
    fog.add("mote", 0, 256, 0, 8, 8); fog.refresh();
    data.fog = scene.add.container(0, 0).setDepth(30);
    data.clouds = Array.from({ length: 4 }, (_, i) => {
      const image = scene.add.image(0, 0, "fog-atlas", "haze")
        .setDisplaySize(600, 68 + i * 6).setTint(0x6ea0a2).setAlpha(0.023);
      data.fog.add(image); return image;
    });
    data.motes = Array.from({ length: 18 }, (_, i) => {
      const image = scene.add.image(0, 0, "fog-atlas", "mote")
        .setDisplaySize(i % 3 ? 2.8 : 4.4, i % 3 ? 2.8 : 4.4)
        .setTint(i > 14 ? 0xaf91c1 : 0xa4c6c1).setAlpha(i > 14 ? 0.156 : 0.13);
      data.fog.add(image); return image;
    });
  }

  function addPlant(scene, container, list, frame, x, y, anchor, phase) {
    const sprite = scene.add.image(x, y, "wind-atlas", frame).setOrigin(0.5, anchor);
    container.add(sprite); list.push({ sprite, phase });
  }

  function build(scene, state) {
    const data = scene.atmosphere, room = state.lagoon ? `lagoon:${state.lagoon.room}` : state.journey ? state.room : "arena";
    if (data.room === room) return false;
    data.room = room; data.reduced = null;
    data.wind.removeAll(true); data.plants.length = 0;
    const c = data.atlas.context;
    c.clearRect(0, 210, 2048, 142);
    // The lagoon paints its own aquatic growth with its cached terrain.
    // Do not reuse the garden's grass strips and hanging ivy here.
    if (state.lagoon) return true;
    // The first two rows (ground and lower ivy) are identical in every room.
    if (!data.basePainted) {
      data.basePainted = true;
      c.save(); c.beginPath(); c.rect(0, 0, 1440, 90); c.clip();
      c.translate(0, -600); root.NoxArena.paintVegetation(c, 0, true, true); c.restore();
      c.save(); c.beginPath(); c.rect(0, 90, 1440, 120); c.clip();
      c.translate(0, -610); root.NoxArena.paintVegetation(c, 0, true, false, []); c.restore();
    }
    for (let i = 0; i < 18; i++) {
      addPlant(scene, data.wind, data.plants, `ground-${i}`, i * 80 + 40, 660, 60 / 90, i * 0.48);
      addPlant(scene, data.wind, data.plants, `lower-${i}`, i * 80 + 40, 790, 90 / 120, i * 0.48 + 1);
    }
    let packedX = 0, id = 0;
    for (const p of root.NoxModel.roomPlatforms(state)) {
      const width = p.width + 24;
      c.save(); c.beginPath(); c.rect(packedX, 210, width, 140); c.clip();
      c.translate(packedX - p.x + 12, 210 - p.y + 40);
      root.NoxArena.paintVegetation(c, 0, true, false, [p], true);
      c.restore();
      for (let x = 0; x < width; x += 70) {
        const w = Math.min(70, width - x), name = `platform-${id++}`;
        if (data.atlas.has(name)) data.atlas.get(name).setSize(w, 140, packedX + x, 210);
        else data.atlas.add(name, 0, packedX + x, 210, w, 140);
        addPlant(scene, data.wind, data.plants, name, p.x - 12 + x + w / 2, p.y, 40 / 140, p.x * 0.006 + x * 0.006);
      }
      packedX += width;
    }
    data.atlas.refresh();
    return true;
  }

  function sway(plants, time, reduced) {
    for (const { sprite, phase } of plants) {
      sprite.setRotation(reduced ? 0 : Math.sin(time * 1.35 - phase) * 0.045 +
        Math.sin(time * 2.1 + phase * 2) * 0.01);
    }
  }

  function update(scene, state, reduced) {
    const data = scene.atmosphere;
    const changed = build(scene, state);
    if (!changed && reduced && data.reduced === true) return;
    data.reduced = reduced;
    sway(data.plants, scene.visualTime, reduced);
    const t = reduced ? 0 : scene.visualTime * 0.12;
    data.clouds.forEach((image, i) => image.setPosition(
      190 + i * 360 + Math.sin(t + i * 2.3) * 65,
      (state.lagoon ? root.NoxModel.LAGOON.waterY(state) - 18 : 624) + Math.sin(t * 0.7 + i) * 10));
    data.motes.forEach((image, i) => image.setPosition(
      95 + (i * 137.41 % 1250) + Math.sin(t * 1.5 + i * 7) * 9,
      170 + (i * 81.73 % 450) + Math.cos(t + i * 2) * 12));
  }

  function title(scene) {
    const group = scene.add.container(0, 0), plants = [];
    for (let i = 11; i < 17; i++) {
      addPlant(scene, group, plants, `ground-${i}`, i * 80 + 40, 670, 60 / 90, i * 0.48);
    }
    return { group, plants };
  }

  root.NoxAtmosphere = { create, build, update, title, sway };
})(globalThis);
