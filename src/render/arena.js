(function (global) {
  'use strict';

  // Native artwork coordinates. The caller owns scaling and canvas clearing.
  var W = 1440, H = 810, FLOOR = 660;
  var TAU = Math.PI * 2;

  function random(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  function path(c, points, fill, stroke, width) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width || 1; c.stroke(); }
  }

  function ellipse(c, x, y, rx, ry, fill, rotation) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rotation || 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }

  function glow(c, x, y, rx, ry, color) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(35,78,88,0)');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function arch(c, x, top, width, bottom) {
    var half = width / 2;
    c.beginPath();
    c.moveTo(x - half, bottom);
    c.lineTo(x - half, top + width * 0.63);
    c.bezierCurveTo(x - half, top + width * 0.31, x - width * 0.18, top + 13, x, top);
    c.bezierCurveTo(x + width * 0.18, top + 13, x + half, top + width * 0.31, x + half, top + width * 0.63);
    c.lineTo(x + half, bottom);
  }

  function root(c, x, y, length, direction, thickness, seed, color) {
    var r = random(seed);
    c.save();
    c.translate(x, y);
    c.scale(direction, 1);
    c.lineCap = 'round';
    var end = length * (0.16 + r() * 0.2);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(length * 0.32, length * 0.06, length * 0.1, end, length, end);
    c.strokeStyle = color;
    c.lineWidth = thickness;
    c.stroke();
    c.beginPath();
    c.moveTo(0, -thickness * 0.18);
    c.bezierCurveTo(length * 0.32, length * 0.06 - 2, length * 0.1, end - 2, length * 0.93, end - 1);
    c.strokeStyle = 'rgba(113,145,133,0.20)';
    c.lineWidth = Math.max(0.7, thickness * 0.14);
    c.stroke();
    for (var i = 0; i < 5; i++) {
      var t = 0.24 + i * 0.14;
      var px = length * t, py = end * Math.sqrt(t);
      c.beginPath();
      c.moveTo(px, py);
      c.bezierCurveTo(px - 10, py + 16, px + 18, py + 30, px + 32 + r() * 28, py + 36 + r() * 32);
      c.strokeStyle = color;
      c.lineWidth = thickness * (0.2 - i * 0.025);
      c.stroke();
    }
    c.restore();
  }

  function fern(c, x, y, height, lean, color) {
    c.save();
    c.translate(x, y);
    c.rotate(lean);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-height * 0.14, -height * 0.6, 0, -height);
    c.stroke();
    for (var i = 1; i < 10; i++) {
      var t = i / 10, yy = -height * t;
      var reach = Math.sin(t * Math.PI) * height * 0.25;
      var xx = -Math.sin(t * Math.PI) * height * 0.06;
      for (var side = -1; side <= 1; side += 2) {
        c.beginPath();
        c.moveTo(xx, yy);
        c.quadraticCurveTo(xx + side * reach * 0.5, yy - 4, xx + side * reach, yy - height * 0.12);
        c.quadraticCurveTo(xx + side * reach * 0.65, yy + 3, xx, yy + 2);
        c.fill();
      }
    }
    c.restore();
  }

  function mushroom(c, x, y, scale, purple) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.strokeStyle = purple ? '#77718d' : '#567773';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(3, -8, 0, -15);
    c.stroke();
    c.beginPath();
    c.moveTo(-10, -14);
    c.bezierCurveTo(-7, -28, 9, -28, 12, -14);
    c.quadraticCurveTo(1, -9, -10, -14);
    var g = c.createLinearGradient(0, -26, 0, -11);
    g.addColorStop(0, purple ? '#9c86b3' : '#79948c');
    g.addColorStop(1, purple ? '#443754' : '#243f40');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = purple ? '#bc9dc1' : '#8daaa0';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(-8, -14);
    c.quadraticCurveTo(0, -11, 10, -14);
    c.stroke();
    c.restore();
  }

  function windowBay(c, x, top, width, bottom, seed) {
    var r = random(seed);
    c.save();
    arch(c, x, top, width, bottom);
    c.closePath();
    c.fillStyle = '#0c202a';
    c.fill();
    c.save();
    c.clip();
    var g = c.createLinearGradient(x, top, x, bottom);
    g.addColorStop(0, '#264c58');
    g.addColorStop(0.52, '#183a46');
    g.addColorStop(1, '#10272e');
    c.fillStyle = g;
    c.fillRect(x - width / 2, top, width, bottom - top);
    // A garden beyond the panes: soft silhouettes, not another playable layer.
    glow(c, x + width * 0.18, top + 110, width * 0.8, 190, 'rgba(132,171,175,0.09)');
    for (var tree = 0; tree < 4; tree++) {
      var tx = x - width * 0.5 + tree * width * 0.34;
      var crown = top + 140 + r() * 95;
      c.beginPath(); c.moveTo(tx, bottom);
      c.bezierCurveTo(tx + 12, bottom - 110, tx - 14, crown + 90, tx + 7, crown);
      c.strokeStyle = '#142e37'; c.lineWidth = 5 + r() * 8; c.stroke();
      for (var branch = 0; branch < 3; branch++) {
        var by = crown + 40 + branch * 60, direction = branch % 2 ? 1 : -1;
        c.beginPath(); c.moveTo(tx, by + 50);
        c.quadraticCurveTo(tx + direction * 22, by + 12, tx + direction * 43, by);
        c.lineWidth = 2; c.stroke();
        ellipse(c, tx + direction * 35, by, 32, 12, '#17343a', direction * 0.35);
      }
    }
    var distance = c.createLinearGradient(0, top + 180, 0, bottom);
    distance.addColorStop(0, 'rgba(47,83,90,0)');
    distance.addColorStop(1, 'rgba(47,83,90,0.24)');
    c.fillStyle = distance;
    c.fillRect(x - width / 2, top, width, bottom - top);
    for (var row = 0; row < 8; row++) {
      for (var col = 0; col < 4; col++) {
        var px = x - width / 2 + col * width / 4;
        var py = top + row * 59;
        var tint = r();
        if (tint < 0.24) continue;
        path(c, [[px + 3, py + 27], [px + width / 8, py + 3],
          [px + width / 4 - 3, py + 27], [px + width / 8, py + 55]],
        tint > 0.83 ? 'rgba(120,116,148,0.16)' : 'rgba(101,163,164,0.10)',
        'rgba(96,138,143,0.18)', 0.8);
      }
    }
    c.strokeStyle = '#142c35';
    c.lineWidth = 4;
    for (var j = -1; j <= 1; j++) {
      c.beginPath();
      c.moveTo(x + j * width / 4, bottom);
      c.lineTo(x + j * width / 4, top + 55 + Math.abs(j) * 28);
      c.stroke();
    }
    // Angular holes in the old glass, rather than a pristine cathedral window.
    for (var k = 0; k < 7; k++) {
      var hx = x + (r() - 0.5) * width;
      var hy = top + 70 + r() * (bottom - top - 90);
      path(c, [[hx, hy], [hx + 12, hy - 22], [hx + 23, hy - 8],
        [hx + 17, hy + 28], [hx - 6, hy + 12]], '#0b2029');
      path(c, [[hx + 12, hy - 22], [hx + 23, hy - 8], [hx + 17, hy + 28]],
        null, 'rgba(130,166,164,0.22)', 0.7);
      path(c, [[hx + 12, hy - 22], [hx + 7, hy - 37], [hx + 12, hy - 49]],
        null, 'rgba(120,155,155,0.18)', 0.6);
    }
    // Condensation catches only a little light; avoid bright repeated stripes.
    for (var drip = 0; drip < 17; drip++) {
      var dx = x + (r() - 0.5) * width, dy = top + 80 + r() * (bottom - top - 100);
      var trail = 7 + r() * 27;
      path(c, [[dx, dy], [dx - 0.6, dy + trail]],
        null, 'rgba(151,184,179,0.09)', 0.7);
      ellipse(c, dx - 0.6, dy + trail, 0.8, 1.5, 'rgba(151,184,179,0.15)');
    }
    c.restore();
    arch(c, x, top, width, bottom);
    c.strokeStyle = '#29434b';
    c.lineWidth = 12;
    c.stroke();
    arch(c, x, top - 10, width + 23, bottom);
    c.strokeStyle = '#162e37';
    c.lineWidth = 5;
    c.stroke();
    arch(c, x, top + 2, width - 10, bottom);
    c.strokeStyle = 'rgba(100,139,141,0.30)';
    c.lineWidth = 1;
    c.stroke();
    c.restore();
  }

  function platform(c, x, seed) {
    var r = random(seed);
    // The lit top is exactly the collision surface at y=552.
    var g = c.createLinearGradient(0, 552, 0, 576);
    g.addColorStop(0, '#50666a');
    g.addColorStop(0.2, '#2d444a');
    g.addColorStop(1, '#142a32');
    path(c, [[x, 552], [x + 190, 552], [x + 188, 566], [x + 163, 570],
      [x + 24, 570], [x + 3, 565]], g, '#192e35');
    path(c, [[x + 2, 552.5], [x + 188, 552.5]], null, '#8ca49a', 1.4);
    for (var i = 0; i < 6; i++) {
      var px = x + 9 + i * 33;
      path(c, [[px, 554], [px + 4, 561], [px + 2, 569]], null, '#172c33', 1);
      ellipse(c, px + 8, 553, 5 + r() * 8, 1.5, '#526e60');
    }
    path(c, [[x + 36, 570], [x + 48, 585], [x + 63, 572]], '#1d353c');
    path(c, [[x + 129, 570], [x + 143, 585], [x + 155, 570]], '#1d353c');
    for (var j = 0; j < 5; j++) {
      var vx = x + 25 + r() * 140;
      c.beginPath();
      c.moveTo(vx, 569);
      c.bezierCurveTo(vx - 8, 582, vx + 8, 590, vx - 4, 600 + r() * 16);
      c.strokeStyle = '#35534c';
      c.lineWidth = 1;
      c.stroke();
    }
    // Broken masonry under a flat, unambiguous landing lip.
    path(c, [[x + 3, 560], [x + 187, 560], [x + 179, 577],
      [x + 154, 580], [x + 143, 589], [x + 115, 581],
      [x + 82, 585], [x + 57, 578], [x + 21, 580]], '#1a3037', '#10242c', 1.2);
    for (var block = 0; block < 5; block++) {
      var left = x + 7 + block * 36;
      path(c, [[left, 562], [left + 31, 562], [left + 28, 574],
        [left + 5, 576]], block % 2 ? '#30464a' : '#293e44', '#142b31', 1);
      path(c, [[left + 3, 563], [left + 27, 563]], null, '#48605c', 0.7);
    }
    for (var moss = 0; moss < 15; moss++) {
      var mx = x + 5 + r() * 180, my = 553 + r() * 5;
      ellipse(c, mx, my, 3 + r() * 8, 1 + r() * 2, moss % 3 ? '#3a5547' : '#61715a');
    }
    for (var vine = 0; vine < 4; vine++) {
      var ax = x + 18 + vine * 47, length = 24 + r() * 29;
      c.beginPath(); c.moveTo(ax, 573);
      c.bezierCurveTo(ax + 8, 583, ax - 8, 591, ax + 4, 573 + length);
      c.strokeStyle = '#354e40'; c.lineWidth = 1.2; c.stroke();
      for (var leaf = 0; leaf < 4; leaf++) {
        var ly = 580 + leaf * length / 5, direction = leaf % 2 ? 1 : -1;
        ellipse(c, ax + direction * 3, ly, 4.5, 1.8, '#405c48', direction * 0.65);
      }
    }
  }

  // Stable seeded clumps: no random allocations or changing blade layout per frame.
  var vegetation = [];
  (function () {
    var r = random(28183);
    function bed(x, y, width, count, height) {
      for (var i = 0; i < count; i++) {
        var cx = x + r() * width;
        for (var j = 0; j < 4 + Math.floor(r() * 4); j++) {
          vegetation.push({ x: cx + (r() - 0.5) * 14, y: y + r() * 2,
            height: height * (0.35 + r() * 0.8), lean: (r() - 0.5) * 19,
            phase: r() * TAU, width: 0.8 + r() * 1.5, leaf: r() > 0.86,
            color: ['#29483d', '#365546', '#46624c', '#536e53'][Math.floor(r() * 4)] });
        }
      }
    }
    bed(28, 660, 1380, 58, 27);
    bed(255, 552, 178, 12, 15);
    bed(1005, 552, 178, 12, 15);
    bed(0, 790, 1440, 23, 52);
  })();

  function paintPlatform(c, spec, seed) {
    c.save(); c.translate(spec.x, spec.y - 552);
    c.scale(spec.width / 190, 1); platform(c, 0, seed); c.restore();
  }

  function paintVegetation(c, time, reducedMotion, groundOnly, surfaces, platformOnly) {
    var t = reducedMotion ? 0 : time * 0.001;
    c.save();
    for (var i = 0; !platformOnly && i < vegetation.length; i++) {
      var b = vegetation[i];
      if (groundOnly && (b.y < 600 || b.y > 700)) continue;
      if (surfaces && b.y < 600) continue;
      // Coherent traveling wind, with a much smaller individual flutter.
      var wind = reducedMotion ? 0 : Math.sin(t * 1.35 - b.x * 0.006) * 3.2 +
        Math.sin(t * 2.1 + b.phase) * 0.8;
      var tip = b.lean + wind * b.height / 25;
      c.beginPath(); c.moveTo(b.x - b.width, b.y);
      c.bezierCurveTo(b.x + tip * 0.1, b.y - b.height * 0.45,
        b.x + tip * 0.65, b.y - b.height * 0.9, b.x + tip, b.y - b.height);
      c.bezierCurveTo(b.x + tip * 0.45, b.y - b.height * 0.65,
        b.x + b.width, b.y - b.height * 0.25, b.x + b.width, b.y);
      c.fillStyle = b.color; c.fill();
      if (b.leaf) {
        var lx = b.x + tip * 0.35, ly = b.y - b.height * 0.55;
        c.beginPath(); c.moveTo(lx, ly);
        c.quadraticCurveTo(lx - 12, ly - 10, lx - 13, ly - 5);
        c.quadraticCurveTo(lx - 8, ly + 2, lx, ly);
        c.fill();
      }
    }
    if (!groundOnly && surfaces) {
      for (var f = 0; f < surfaces.length; f++) {
        var surface = surfaces[f];
        for (var blade = 0; blade < 28; blade++) {
          var gx = surface.x + 5 + (blade * 37.13 % (surface.width - 10));
          var h = 5 + blade * 7.7 % 13;
          var bend = Math.sin(blade * 3.1) * 5 +
            (reducedMotion ? 0 : Math.sin(t * 1.35 - gx * 0.006) * 2);
          c.beginPath(); c.moveTo(gx - 1.3, surface.y);
          c.quadraticCurveTo(gx, surface.y - h * 0.6, gx + bend, surface.y - h);
          c.quadraticCurveTo(gx + 1, surface.y - h * 0.4, gx + 1.3, surface.y);
          c.fillStyle = blade % 3 ? '#365546' : '#536e53'; c.fill();
        }
      }
    }
    // Fine hanging shoots move at their tips, never at their attachment points.
    for (var platformIndex = 0; !groundOnly && platformIndex < (surfaces ? surfaces.length : 2); platformIndex++) {
      var baseX = surfaces ? surfaces[platformIndex].x : platformIndex ? 1000 : 250;
      var baseY = surfaces ? surfaces[platformIndex].y + 24 : 576;
      var spacing = surfaces ? surfaces[platformIndex].width / 3.4 : 57;
      for (var shoot = 0; shoot < 3; shoot++) {
        var anchorX = baseX + 18 + shoot * spacing;
        var drop = 34 + shoot * 11;
        var sway = reducedMotion ? 0 : Math.sin(t * 1.15 + shoot + platformIndex) * 4;
        c.beginPath(); c.moveTo(anchorX, baseY);
        c.bezierCurveTo(anchorX - 4, baseY + 13, anchorX + sway + 5, baseY + 21,
          anchorX + sway, baseY + drop);
        c.strokeStyle = '#3c5747'; c.lineWidth = 0.9; c.stroke();
        for (var n = 0; n < 3; n++) {
          var fraction = (n + 1) / 4, side = n % 2 ? 1 : -1;
          ellipse(c, anchorX + sway * fraction + side * 3,
            baseY + 2 + drop * fraction, 4, 1.6, '#426049', side * 0.8);
        }
      }
    }
    c.restore();
  }

  function paintBackground(c, options) {
    c.save();
    var r = random(74023);
    var base = c.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#061219');
    base.addColorStop(0.55, '#112d37');
    base.addColorStop(1, '#071519');
    c.fillStyle = base;
    c.fillRect(0, 0, W, H);

    // Layer one: a distant, half-submerged cloister.
    for (var i = 0; i < 10; i++) {
      arch(c, i * 172 - 35, 156 + (i % 2) * 19, 137, 668);
      c.strokeStyle = '#19323b';
      c.lineWidth = 15;
      c.stroke();
    }
    glow(c, 662, 325, 600, 380, 'rgba(68,112,124,0.16)');
    // Distant foliage is deliberately low contrast against the glasshouse.
    for (var distant = 0; distant < 24; distant++) {
      fern(c, 35 + distant * 61, 650, 45 + r() * 75,
        (r() - 0.5) * 0.8, '#173533');
    }
    // Layer two: the broken glass house and its slender stone ribs.
    [160, 440, 720, 1000, 1280].forEach(function (x, index) {
      windowBay(c, x, 47 + (index % 2) * 32, 196, 589, 100 + index);
    });
    for (i = 0; i < 6; i++) {
      var pillar = 20 + i * 280;
      var stone = c.createLinearGradient(pillar - 18, 0, pillar + 18, 0);
      stone.addColorStop(0, '#10242c');
      stone.addColorStop(0.45, '#2a434a');
      stone.addColorStop(1, '#122830');
      c.fillStyle = stone;
      c.fillRect(pillar - 16, 0, 32, 650);
      c.fillStyle = '#30484d';
      c.fillRect(pillar - 20, 208, 40, 7);
      c.fillRect(pillar - 22, 596, 44, 13);
      path(c, [[pillar - 23, 650], [pillar - 20, 609], [pillar + 20, 609], [pillar + 27, 650]], '#1c343c');
      for (var seam = 260; seam < 590; seam += 71) {
        path(c, [[pillar - 15, seam], [pillar + 15, seam - 2]], null, '#122930');
        path(c, [[pillar - 13, seam + 2], [pillar + 12, seam]],
          null, 'rgba(114,139,131,0.12)', 0.7);
      }
      c.beginPath();
      c.moveTo(pillar, 208);
      c.bezierCurveTo(pillar + 25, 98, pillar + 92, 32, pillar + 140, -18);
      c.strokeStyle = '#243d45';
      c.lineWidth = 9;
      c.stroke();
    }
    // Old overhead ironwork and sparse trailing ivy frame the upper glass.
    c.save();
    c.globalAlpha = 0.65;
    for (var hanger = 0; hanger < 4; hanger++) {
      var hookX = 300 + hanger * 280, dropY = 105 + hanger % 2 * 47;
      path(c, [[hookX, 0], [hookX, dropY - 16]], null, '#20383d', 1);
      path(c, [[hookX - 21, dropY - 14], [hookX + 21, dropY - 14],
        [hookX + 12, dropY + 7], [hookX - 12, dropY + 7]], '#142d31', '#2a4243', 1);
      for (var tendril = 0; tendril < 3; tendril++) {
        var ivyX = hookX - 14 + tendril * 14, ivyLength = 35 + r() * 65;
        c.beginPath(); c.moveTo(ivyX, dropY);
        c.bezierCurveTo(ivyX + 14, dropY + 25, ivyX - 16, dropY + 52,
          ivyX - 5, dropY + ivyLength);
        c.strokeStyle = '#274239'; c.lineWidth = 1.2; c.stroke();
        for (var ivyLeaf = 0; ivyLeaf < 5; ivyLeaf++) {
          var iy = dropY + 8 + ivyLeaf * ivyLength / 6;
          var side = ivyLeaf % 2 ? 1 : -1;
          ellipse(c, ivyX + side * 4, iy, 5, 2.7,
            ivyLeaf % 3 ? '#29463c' : '#385247', side * 0.7);
        }
      }
    }
    c.restore();
    // Moonlight is translucent and sits behind all walkable surfaces.
    c.save();
    c.globalCompositeOperation = 'screen';
    [[360, 32, 615, 660, 110], [711, -30, 815, 660, 145], [1065, 62, 1080, 660, 70]].forEach(function (b) {
      var light = c.createLinearGradient(b[0], b[1], b[2], b[3]);
      light.addColorStop(0, 'rgba(157,197,200,0.10)');
      light.addColorStop(0.6, 'rgba(97,150,160,0.035)');
      light.addColorStop(1, 'rgba(95,145,153,0)');
      path(c, [[b[0] - 15, b[1]], [b[0] + 22, b[1]],
        [b[2] + b[4], b[3]], [b[2] - b[4], b[3]]], light);
    });
    c.restore();

    // Replace only distant architecture; the ground and platform art remain precise.
    if (options && options.illustrated) c.drawImage(options.illustrated, 0, 0, W, H);
    // Layer three: roots, rubble and a receding garden bed.
    if (!options || !options.illustrated) {
    root(c, -30, 153, 365, 1, 19, 15, '#1a3439');
    root(c, 1470, 204, 347, -1, 22, 28, '#1b3239');
    root(c, 0, -21, 515, 1, 29, 42, '#14292e');
    root(c, 1440, -45, 490, -1, 32, 61, '#13292f');
    }
    for (i = 0; i < 58; i++) {
      var bx = r() * W, by = 622 + r() * 34, size = 7 + r() * 30;
      path(c, [[bx - size, by + 10], [bx - size * 0.65, by - 8],
        [bx + size * 0.3, by - size * 0.5], [bx + size, by + 10]], '#162e34', '#203a40');
      if (i % 2 === 0) fern(c, bx, 655, 22 + r() * 45, (r() - 0.5) * 1.1, '#25473f');
    }
    glow(c, 1160, 616, 175, 85, 'rgba(139,96,164,0.09)');
    for (i = 0; i < 36; i++) {
      var gx = 75 + r() * 1290;
      var gy = 652 + r() * 7;
      if (i % 3 === 0) mushroom(c, gx, gy, 0.35 + r() * 0.45, gx > 1020);
      if (gx > 1060) {
        var stem = 12 + r() * 19;
        path(c, [[gx, gy], [gx - 2, gy - stem]], null, '#5b5269');
        for (var petal = 0; petal < 5; petal++) {
          var angle = petal * TAU / 5;
          ellipse(c, gx - 2 + Math.cos(angle) * 3, gy - stem + Math.sin(angle) * 3,
            3.1, 1.5, '#8c789c', angle);
        }
        ellipse(c, gx - 2, gy - stem, 1.2, 1.2, '#baa9bd');
      }
    }

    // Continuous readable floor; neither texture nor vegetation alters its height.
    var earth = c.createLinearGradient(0, FLOOR, 0, H);
    earth.addColorStop(0, '#263b3d');
    earth.addColorStop(0.11, '#182b2e');
    earth.addColorStop(0.55, '#0e2026');
    earth.addColorStop(1, '#071419');
    c.fillStyle = earth;
    c.fillRect(0, FLOOR, W, H - FLOOR);
    if (options && options.illustrated) {
      // Weathered stonework below the unchanged landing edge.
      const stoneRandom = random(9203);
      for (let row=0; row<3; row++){
        let x=-(row%2)*45, y=FLOOR+6+row*43;
        while(x<W){const w=50+stoneRandom()*116, h=39+stoneRandom()*5;
          const fill=c.createLinearGradient(0,y,0,y+h);fill.addColorStop(0,row===0?'#34464a':'#22373a');fill.addColorStop(1,'#13272c');
          path(c,[[x+2,y+1],[x+w-3,y+2],[x+w-5,y+h-4],[x+9,y+h],[x+1,y+h*.53]],fill,'#101e24',1.6);
          path(c,[[x+6,y+3],[x+w*.46,y+3],[x+w-7,y+4]],null,'#71857a46',1);
          if(stoneRandom()>.55)path(c,[[x+w*.58,y+3],[x+w*.5,y+12],[x+w*.56,y+23],[x+w*.46,y+h]],null,'#10262b',1.2);
          x+=w;
        }
      }
      const fade=c.createLinearGradient(0,FLOOR+20,0,H);fade.addColorStop(0,'#07141900');fade.addColorStop(1,'#071419e6');c.fillStyle=fade;c.fillRect(0,FLOOR+20,W,H-FLOOR-20);
    }
    path(c, [[0, 660.5], [1440, 660.5]], null, '#728b80', 1.5);
    path(c, [[0, 664], [1440, 664]], null, '#101e24', 2);
    for (i = 0; i < 45; i++) {
      var sx = i * 33 + r() * 14;
      path(c, [[sx, 665], [sx + 6, 677], [sx + 2, 690 + r() * 16],
        [sx + 11, 711]], null, 'rgba(4,15,20,0.7)', 1);
      path(c, [[sx + 8, 670], [sx + 25, 669]], null, 'rgba(106,132,121,0.18)');
    }
    for (i = 0; i < 150; i++) {
      var pebbleX = r() * W, pebbleY = 674 + r() * 136;
      ellipse(c, pebbleX, pebbleY, 1 + r() * 5, 0.5 + r() * 1.6, 'rgba(68,91,87,0.23)');
    }
    if (!options || options.platforms !== false) {
      platform(c, 250, 34);
      platform(c, 1000, 56);
    }
    // Corner shading belongs to the static texture, not to a per-frame filter.
    var shade = c.createRadialGradient(720, 410, 260, 720, 410, 850);
    shade.addColorStop(0, 'rgba(0,5,10,0)');
    shade.addColorStop(1, 'rgba(0,5,10,0.56)');
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
    c.restore();
  }

  function paintForeground(c) {
    c.save();
    var r = random(8145);
    // Hard clipping guarantees decoration never covers the central combat space.
    c.beginPath();
    c.rect(0, 0, 60, H);
    c.rect(1380, 0, 60, H);
    c.rect(0, 704, W, 106);
    c.clip();
    for (var side = 0; side < 2; side++) {
      c.save();
      if (side) { c.translate(W, 0); c.scale(-1, 1); }
      path(c, [[0, 0], [48, 0], [35, 116], [43, 239], [24, 387],
        [37, 545], [58, 698], [0, 757]], '#07181e', '#23403f', 2);
      root(c, 7, 46, 150, 1, 19, 97 + side, '#10282b');
      root(c, 3, 405, 103, 1, 13, 17 + side, '#183331');
      for (var j = 0; j < 13; j++) {
        fern(c, 8 + r() * 30, 175 + j * 44, 25 + r() * 43,
          0.5 + r() * 0.9, j % 2 ? '#29473e' : '#19392f');
      }
      c.restore();
    }
    root(c, -55, 733, 670, 1, 32, 95, '#0a1b20');
    root(c, 1500, 743, 690, -1, 36, 75, '#0b1c21');
    for (var i = 0; i < 38; i++) {
      var x = r() * W, y = 784 + r() * 32;
      fern(c, x, y, 26 + r() * 63, (r() - 0.5) * 1.6, i % 3 ? '#112f2c' : '#25433b');
      if (i % 5 === 0) mushroom(c, x, y, 0.7 + r() * 0.5, x > 1050);
    }
    var fade = c.createLinearGradient(0, 748, 0, H);
    fade.addColorStop(0, 'rgba(3,12,17,0)');
    fade.addColorStop(1, 'rgba(3,12,17,0.85)');
    c.fillStyle = fade;
    c.fillRect(0, 748, W, 62);
    c.restore();
  }

  // Time is in milliseconds (Phaser's scene update clock). No per-frame RNG,
  // particles, filters or offscreen buffers; reduced motion freezes both layers.
  function paintMist(c, time, reducedMotion) {
    c.save();
    var t = reducedMotion ? 0 : (Number.isFinite(time) ? time : 0) * 0.00012;
    for (var i = 0; i < 4; i++) {
      var x = 190 + i * 360 + Math.sin(t + i * 2.3) * 65;
      var y = 624 + Math.sin(t * 0.7 + i) * 10;
      glow(c, x, y, 300, 34 + i * 3, 'rgba(110,160,162,0.035)');
    }
    for (var j = 0; j < 18; j++) {
      var px = 95 + ((j * 137.41) % 1250) + Math.sin(t * 1.5 + j * 7) * 9;
      var py = 170 + ((j * 81.73) % 450) + Math.cos(t + j * 2) * 12;
      ellipse(c, px, py, j % 3 ? 0.7 : 1.1, j % 3 ? 0.7 : 1.1,
        j > 14 ? 'rgba(175,145,193,0.24)' : 'rgba(164,198,193,0.20)');
    }
    c.restore();
  }

  // The ring follows the enemy surface. Collision also allows for Nox's feet.
  function openingRing(g, x, y, width, height = 13) {
    if (global.NoxCombatFX && global.NoxCombatFX.opening(g,x,y,width,height)) return;
    g.fillStyle(0xffdb70, .18);
    g.fillEllipse(x, y, width + 10, height + 9);
    g.lineStyle(6, 0x17121c, .94);
    g.strokeEllipse(x, y, width, height);
    g.lineStyle(3, 0xffd65e, 1);
    g.strokeEllipse(x, y, width, height);
  }
  global.NoxArena = {
    openingRing,
    paintBackground: paintBackground,
    paintForeground: paintForeground,
    paintMist: paintMist,
    paintVegetation: paintVegetation,
    paintWindowBay: windowBay,
    paintPlatform: paintPlatform
  };
})(globalThis);
