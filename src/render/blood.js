(function (root) {
  "use strict";
  const base = "assets/habilidades/sangue-corrompido/";
  function preload(scene) {
    for(const stage of [2,3])for(let i=1;i<=4;i++)scene.load.image(`nox-stage${stage}-spit-${i}`,`assets/personagens/progressao/stage${stage}-spit-${String(i).padStart(2,"0")}.png`);
    scene.load.json("blood-manifest", `${base}manifest.json`);
    scene.load.once("filecomplete-json-blood-manifest", (_key, _type, manifest) => {
      const frames = Object.values(manifest.sequences).flatMap(s => s.frames).concat(Object.values(manifest.props));
      for (const frame of frames) scene.load.image(frame.key, base + frame.path);
    });
  }
  function create(scene) {
    scene.bloodManifest = scene.cache.json.get("blood-manifest");
    const prop = scene.bloodManifest.props.full;
    scene.chalice = scene.add.image(0, 0, prop.key).setOrigin(prop.origin.x, prop.origin.y)
      .setScale(0.25*root.NoxMobileArt.factor(prop.key)).setDepth(21).setVisible(false);
    scene.bloodGraphics = scene.add.graphics().setDepth(19);
    scene.rewardBars = scene.add.graphics().setDepth(46);
    scene.bloodImages = [];
    scene.bloodHudValue = "";
    scene.rewardCaption = "";
  }
  function pose(scene, state, reduced) {
    const p = state.player;
    if (p.spitTime <= 0) return false;
    const seq = scene.bloodManifest.sequences["nox-spit"];
    const frame = reduced ? 2 : Math.min(3, Math.floor((root.NoxModel.BLOOD.cast - p.spitTime + 1e-8) * seq.fps));
    const stage=p.doubleJumpUnlocked?3:p.parryUnlocked?2:0;
    scene.nox.setTexture(stage?`nox-stage${stage}-spit-${frame+1}`:seq.frames[frame].key).setPosition(p.x, p.y)
      .setOrigin(p.spitFacing > 0 ? seq.origin.x : 1 - seq.origin.x, seq.origin.y)
      .setFlipX(p.spitFacing < 0).setScale(.34*root.NoxMobileArt.factor(scene.nox.texture.key)).setRotation(0).clearTint()
      .setAlpha(p.invulnerable > 0 && Math.floor(p.invulnerable * 16) % 2 === 0 ? 0.4 : 1);
    return true;
  }
  function render(scene, state, reduced) {
    const p = state.player, q = state.reward, g = scene.bloodGraphics;
    g.clear(); scene.rewardBars.clear();
    const absorbing = q?.stage === "absorbing";
    scene.chalice.setVisible(!!q);
    if (q) {
      if (q.stage === "claimed") scene.exitDoor.setVisible(true).setTexture("journey-door-open");
      const prop = scene.bloodManifest.props[q.stage === "claimed" ? "empty" : "full"];
      const rise = absorbing ? Math.min(1, q.time / 0.6) * 40 : 0;
      scene.chalice.setTexture(prop.key).setScale(.25*root.NoxMobileArt.factor(prop.key)).setPosition(q.x, q.y - rise);
      const pulse = reduced ? 0.7 : 0.65 + Math.sin(state.time * 4) * 0.15;
      if (q.stage !== "claimed") {
        g.fillStyle(0x9c274e, 0.12 * pulse); g.fillEllipse(q.x, q.y - 18 - rise, 104, 80);
        g.lineStyle(2, 0xa06acb, pulse);
        g.strokeEllipse(q.x, q.y + 1, 64, 12);
      }
      if (absorbing) {
        scene.rewardBars.fillStyle(0x04080f, 0.95);
        scene.rewardBars.fillRect(0, 0, 1440, 84);
        scene.rewardBars.fillRect(0, 710, 1440, 100);
        for (let i = 0; i < 12; i++) {
          const t = reduced ? i / 12 : (q.time * 0.65 + i / 12) % 1;
          const x = q.x + (p.x - q.x) * t;
          const y = q.y - 45 - Math.sin(t * Math.PI) * 52;
          g.fillStyle(i % 2 ? 0xbc2349 : 0x9a51ca, 0.8);
          g.fillCircle(x + Math.sin(i * 3 + t * 5) * 5, y, 2.5);
        }
      }
      for (const target of q.targets) {
        if (target.hp <= 0) continue;
        root.NoxProps.conduit(g,[[target.x,660],[target.x,target.y+20]],false,.7);
        root.NoxProps.draw(g,"target",target.x,target.y,45,65,{depth:20,tint:target.hurt>0?0xf4d6df:0xffffff});
        for (let h = 0; h < target.hp; h++) {
          g.fillStyle(0xcda0bd, 1); g.fillCircle(target.x - 8 + h * 8, target.y - 42, 2);
        }
      }
    }
    const shots = state.bloodShots;
    while (scene.bloodImages.length < shots.length) {
      const image = scene.add.image(0, 0, "blood-projectile.flight-01").setDepth(23);
      scene.bloodImages.push(image); scene.worldLayer.add(image); scene.worldLayer.sort("depth");
    }
    scene.bloodImages.forEach((image, index) => {
      const shot = shots[index];
      image.setVisible(!!shot);
      if (!shot) return;
      const seq = scene.bloodManifest.sequences[shot.impact > 0 ? "blood-impact" : "blood-projectile"];
      const age = shot.impact > 0 ? shot.impact : shot.age;
      const frame = reduced ? 0 : Math.min(seq.frames.length - 1,
        seq.repeat === -1 ? Math.floor(age * seq.fps) % seq.frames.length : Math.floor(age * seq.fps));
      image.setTexture(seq.frames[frame].key).setPosition(shot.x, shot.y).setScale(0.32*root.NoxMobileArt.factor(seq.frames[frame].key))
        .setOrigin(shot.facing > 0 ? seq.origin.x : 1 - seq.origin.x, seq.origin.y).setFlipX(shot.facing < 0).setRotation(0);
    });
    // The simulation retains full precision; only the HUD displays whole percent.
    const percent = Math.round(Math.max(0, Math.min(100, p.blood)));
    const low = p.blood <= root.NoxModel.BLOOD.cost;
    const mobile=document.body.classList.contains("mobile-selected");
    const value = `${percent}:${low}:${p.hp}:${p.bloodUnlocked}:${p.extraShield}:${mobile}`;
    if (scene.bloodHudValue !== value) {
      scene.bloodHudValue = value;
      const meter = document.getElementById("blood-status");
      meter.hidden = !p.bloodUnlocked;
      document.getElementById("blood-fill").style.width = `${percent}%`;
      meter.classList.toggle("blood-low", low);
      const bar = document.getElementById("blood-meter");
      bar.setAttribute("aria-valuenow", String(percent));
      bar.setAttribute("aria-valuetext", String(percent) + "% de sangue");
      bar.querySelectorAll(".blood-drop").forEach((drop,i)=>{
        const fill = Math.max(0, Math.min(100, (percent - i * 25) * 4));
        drop.dataset.fill = String(fill);
        const liquid = drop.querySelector(".drop-liquid");
        liquid.setAttribute("y", String(33 - 31 * fill / 100));
        liquid.setAttribute("height", String(31 * fill / 100));
      });
      document.getElementById("blood-warning").textContent = low
        ? p.hp <= 1 && !p.extraShield ? "Último escudo protegido" : "Próximo cuspe: −1 escudo" : mobile ? "Toque em Sangue" : "X · Cuspir sangue";
    }
    const lessonAge = state.bloodLessonStart == null ? Infinity : state.time - state.bloodLessonStart;
    const caption = absorbing ? "A corrupção agora corre em mim…"
      : lessonAge < 4 ? (mobile?"SANGUE CORROMPIDO · TOQUE EM SANGUE":"SANGUE CORROMPIDO · X PARA CUSPIR")
      : lessonAge < 14 ? "Aura violeta? Rompa com sangue. Depois, ataque na brecha amarela."
      : q && q.stage !== "claimed" ? "Um cálice pulsa entre as raízes." : "";
    if (scene.rewardCaption !== caption) {
      scene.rewardCaption = caption;
      const element = document.getElementById("reward-caption");
      element.textContent = caption; element.hidden = !caption;
    }
  }
  root.NoxBlood = { preload, create, pose, render };
})(globalThis);
