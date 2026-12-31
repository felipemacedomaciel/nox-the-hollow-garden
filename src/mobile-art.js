(function(root) {
  "use strict";
  const map = root.NoxCompactArtMap || {};
  const ua = navigator.userAgent || "";
  const mobile = /iPhone|iPad|iPod|Android/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ||
    !!root.matchMedia?.("(pointer: coarse)").matches ||
    new URLSearchParams(location.search).get("mobile") === "1";
  const compact = mobile && Object.keys(map).length > 0;
  const factors = new Map();
  function install(scene) {
    if (!compact) return;
    for (const method of ["image", "spritesheet"]) {
      const original = scene.load[method];
      scene.load[method] = function(key, url, ...args) {
        const factor = typeof url === "string" && map[url] || 1;
        if (factor > 1 && typeof key === "string") {
          if (method === "spritesheet") {
            const config = args[0];
            if (!config || ["frameWidth", "frameHeight", "margin", "spacing"].some(name =>
              config[name] != null && config[name] % factor !== 0))
              return original.call(this, key, url, ...args);
            args[0] = {...config};
            for (const name of ["frameWidth", "frameHeight", "margin", "spacing"])
              if (args[0][name] != null) args[0][name] /= factor;
          }
          factors.set(key, factor);
          url = "mobile-art/" + url;
        }
        return original.call(this, key, url, ...args);
      };
    }
  }
  const factor = key => factors.get(key) || 1;
  root.NoxMobileArt = Object.freeze({mobile, compact, install, factor});
})(globalThis);
