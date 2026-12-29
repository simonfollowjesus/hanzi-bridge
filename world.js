/* Hanzi Bridge · lesson trail: a side-scrolling world using Gate Keeper Quest's knight and Kenney's
   "Background Elements Remastered" (CC0). After a stop is cleared, the knight runs to the next one.
   World.mount(host, { stops:[{label, icon, state:"locked"|"open"|"done", stars}], from, to, onTap(i), onArrive(i) }) */
(function () {
  "use strict";
  const VW = 960, VH = 420, GY = 338, STOP0 = 230, GAP = 560, RUN = 200; // px/s (about 2.8 s from one stop to the next)
  const IMG = {};
  const img = n => { if (!IMG[n]) { const im = new Image(); im.src = "gk/" + n + ".png"; IMG[n] = im; } return IMG[n]; };
  const ok = im => im.complete && im.naturalWidth > 0;
  const HERO = { 0: [82, 96, 26], 1: [54, 94, 26], 2: [59, 94, 29], 3: [74, 94, 36], 4: [68, 90, 33], 8: [57, 109, 28], 9: [64, 96, 27] };
  Object.keys(HERO).forEach(k => img("h" + k));
  // tinted silhouettes (Kenney shapes are light blue; each world gets its own colour)
  const TC = {};
  function tinted(n, col, a) {
    const key = n + col + a; if (TC[key]) return TC[key]; const im = img(n); if (!ok(im)) return null;
    const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext("2d");
    x.drawImage(im, 0, 0); if (col) { x.globalCompositeOperation = "source-atop"; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); }
    return (TC[key] = c);
  }
  // one look per stretch of the trail: meadow, pine forest, autumn, village, sunset, Chinatown evening
  const THEMES = [
    { sky: ["#8ad0f2", "#d9f2ff"], clouds: "cloudLayerB1", mount: "#d5ecf7", hills: "#a9dfb2", far: ["tree"], farTint: "#8ccc9a", bush: "bush1" },
    { sky: ["#77c3e6", "#d3f0ee"], clouds: "cloudLayer1", mount: "#cfe6ee", hills: "#86d1bb", far: ["treePine"], farTint: "#62b9a3", bush: "bush2" },
    { sky: ["#9ad6f0", "#fde9cf"], clouds: "cloudLayerB1", mount: "#f4dcc4", hills: "#f6b56e", far: ["treeOrange"], farTint: "#f0a35a", bush: "bushOrange1" },
    { sky: ["#84c7ee", "#e4f5ff"], clouds: "cloudLayer1", mount: "#d9ecf6", hills: "#a3d8a8", far: ["house1", "houseSmall1", "tree", "castleSmall"], farTint: "#8fcf9b", bush: "bush1" },
    { sky: ["#6f8fd6", "#f9c79a"], clouds: "cloudLayerB1", mount: "#c9a3cc", hills: "#e29a86", far: ["treePineOrange"], farTint: "#8a6b9c", bush: "bush2" },
    { sky: ["#4b5aa8", "#f3a77f"], clouds: "cloudLayerB1", mount: "#9f86b8", hills: "#c77a76", far: ["house2", "houseSmall1"], farTint: "#6c4f78", bush: "bush2" }];
  const themeAt = (stopCount, wx) => { const seg = Math.max(0, Math.min(stopCount - 1, (wx - STOP0 + GAP / 2) / GAP)); return Math.min(THEMES.length - 1, Math.floor(seg * THEMES.length / stopCount)); };
  const mix = (a, b, f) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, "0")).join(""); };
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function mount(host, o) {
    const cv = document.createElement("canvas"); cv.width = VW; cv.height = VH; cv.className = "world"; host.append(cv);
    const cx = cv.getContext("2d"), N = o.stops.length, sx = i => STOP0 + i * GAP;
    let kx = sx(o.from), tgt = sx(o.to), running = o.from !== o.to, t = 0, last = performance.now(), anim = 0, hop = 0, arrived = !running, lastK = -1, gateT = -1;
    const opening = running && o.opening; // the stop we run to was a closed gate: it opens when the knight arrives
    const camOf = x => Math.max(0, Math.min(x - 300, sx(N - 1) - VW + 260));
    function strip(n, col, a, par, y, h, cam, alpha = 1) { const im = tinted(n, col, a); if (!im) return; const w = h * im.width / im.height, off = -((cam * par) % w);
      cx.globalAlpha = alpha; for (let x = off - w; x < VW + w; x += w) cx.drawImage(im, x, y, w, h); cx.globalAlpha = 1; }
    function frame(now) {
      if (!cv.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      if (running) { kx = Math.min(tgt, kx + RUN * dt); anim += dt * 11; if (kx >= tgt) { running = false; hop = .45; if (opening) { gateT = 0; o.onGate && o.onGate(); } } }
      if (gateT >= 0 && gateT < .9) gateT += dt;
      if (hop > 0) { hop -= dt; if (hop <= 0 && !arrived) { arrived = true; o.onArrive && o.onArrive(o.to); } }
      const cam = camOf(kx), mid = cam + VW / 2, segF = (mid - STOP0 + GAP / 2) / GAP * THEMES.length / N;
      const ti = Math.max(0, Math.min(THEMES.length - 1, Math.floor(segF))), f = Math.max(0, Math.min(1, (segF - ti - .7) / .3)), A = THEMES[ti], B = THEMES[Math.min(THEMES.length - 1, ti + 1)];
      // sky, sun, clouds, mountains, hills (blend into the next world near its border)
      const g = cx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, mix(A.sky[0], B.sky[0], f)); g.addColorStop(1, mix(A.sky[1], B.sky[1], f)); cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
      const sun = img("sun"); if (ok(sun)) cx.drawImage(sun, 760, 40, 76, 76);
      for (const [T, al] of [[A, 1], [B, f]]) { if (!al) continue;
        strip(T.clouds, null, 0, .05, 20 + Math.sin(t * .2) * 3, 150, cam + t * 8, .8 * al);
        strip("mountains", T.mount, .55, .12, 130, 210, cam, al);
        strip("hills", T.hills, .8, .28, 205, 150, cam, al); }
      // far trees / houses (parallax .5), each object takes the look of the world it stands in
      for (let u = Math.floor(cam * .5 / 120) - 1; u < (cam * .5 + VW) / 120 + 1; u++) {
        const wx = u * 120 / .5, T = THEMES[themeAt(N, wx)], n = T.far[Math.floor(rnd(u) * T.far.length)], im = tinted(n, T.farTint, .6); if (!im) continue;
        const h = (n.startsWith("house") || n.startsWith("castle") ? 70 : 96) * (.8 + rnd(u + 9) * .4), w = h * im.width / im.height, x = u * 120 - cam * .5 + rnd(u + 3) * 40;
        cx.drawImage(im, x, GY - h + 6, w, h); }
      // ground: grass on top, dirt below
      const gr = img("grass"), dr = img("dirt");
      if (ok(gr) && ok(dr)) for (let x = -Math.round(cam % 64) - 64; x < VW + 64; x += 64) { for (let y = GY + 62; y < VH; y += 62) cx.drawImage(dr, x, y, 67, 64); cx.drawImage(gr, x, GY, 67, 64); }
      // bushes and flowers along the path
      for (let u = Math.floor(cam / 170) - 1; u < (cam + VW) / 170 + 1; u++) { const wx = u * 170 + rnd(u) * 60, x = wx - cam, T = THEMES[themeAt(N, wx)];
        if (rnd(u + 5) < .45) { const im = img(T.bush); if (ok(im)) cx.drawImage(im, x, GY - 34, 68, 34); } else if (rnd(u + 7) < .5) { const im = img(rnd(u) < .5 ? "flower" : "flower2"); if (ok(im)) cx.drawImage(im, x, GY - 30, 30, 30); } }
      // stops
      o.stops.forEach((s, i) => { const x = sx(i) - cam; if (x < -200 || x > VW + 200) return;
        const fin = i === N - 1, closedNow = opening && i === o.to && gateT < 0; if (closedNow) s = Object.assign({}, s, { state: "locked" });
        if (fin) { const h2 = img("house2"); if (ok(h2)) cx.drawImage(h2, x - 70, GY - 150, 190, 147);
          [-60, 110].forEach(dx => { const l = img("lantern"); if (ok(l)) cx.drawImage(l, x + dx, GY - 172 + Math.sin(t * 2 + dx) * 3, 40, 40); });
          const ch = img(s.state === "done" ? "chestOpen" : "chest"); if (ok(ch)) cx.drawImage(ch, x + 130, GY - 44, 52, 46); }
        else { const im = img(s.state === "locked" ? "gate" : s.state === "done" ? "banner" : "sign"); if (ok(im)) { const h = 74, w = h * im.naturalWidth / im.naturalHeight; cx.drawImage(im, x - w / 2, GY - h + 4, w, h); }
          // the gate lifts away and fades while the knight hops in front of it
          if (opening && i === o.to && gateT >= 0 && gateT < .9) { const g = img("gate"), k2 = gateT / .9; if (ok(g)) { const h = 74, w = h * g.naturalWidth / g.naturalHeight; cx.globalAlpha = 1 - k2; cx.drawImage(g, x - w / 2 + 10, GY - h + 4 - k2 * 80, w, h); cx.globalAlpha = 1; } } }
        // label bubble
        const lab = (s.state === "locked" ? "🔒 " : s.icon + " ") + s.label, bob = s.state === "open" ? Math.sin(t * 3) * 3 : 0;
        cx.font = "700 20px 'Noto Sans SC','Fredoka',sans-serif"; const tw = cx.measureText(lab).width + 24, by = (fin ? GY - 212 : GY - 118) + bob;
        cx.fillStyle = s.state === "done" ? "#fff1cf" : s.state === "open" ? "#ffffff" : "rgba(255,255,255,.7)"; cx.strokeStyle = s.state === "open" ? "#d93a2b" : "#5b6f77"; cx.lineWidth = s.state === "open" ? 3 : 1.5;
        cx.beginPath(); cx.roundRect(x - tw / 2, by - 18, tw, 36, 12); cx.fill(); cx.stroke();
        cx.fillStyle = s.state === "locked" ? "#566b72" : "#1c2a30"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(lab, x, by + 1);
        if (s.state === "done" && s.stars) { cx.fillStyle = "#f2ad2e"; cx.font = "700 18px sans-serif"; cx.fillText("★".repeat(s.stars) + "☆".repeat(3 - s.stars), x, by + 30); } });
      // knight
      let k = 0; if (running) k = [1, 2, 3, 4][Math.floor(anim) % 4]; else if (hop > 0) k = hop > .22 ? 8 : 9;
      if (running && k !== lastK && (k === 1 || k === 3) && o.onStep) o.onStep(); lastK = k;
      const H = HERO[k], im = img("h" + k), s = .9, jy = hop > 0 ? -Math.sin((.45 - hop) / .45 * Math.PI) * 26 : 0, x = kx - cam;
      cx.fillStyle = "rgba(0,0,0,.2)"; cx.beginPath(); cx.ellipse(x, GY + 2, 20, 5, 0, 0, 7); cx.fill();
      if (ok(im)) cx.drawImage(im, x - H[2] * s, GY + 4 - H[1] * s + jy + (k === 0 ? Math.sin(t * 2.4) * 1.2 : 0), H[0] * s, H[1] * s);
      requestAnimationFrame(frame);
    }
    cv.addEventListener("click", e => { const r = cv.getBoundingClientRect(), wx = (e.clientX - r.left) / r.width * VW + camOf(kx);
      let best = -1, bd = 120; o.stops.forEach((s, i) => { const d = Math.abs(sx(i) - wx); if (d < bd) { bd = d; best = i; } }); if (best >= 0 && o.onTap) o.onTap(best); });
    if (running && o.onRunStart) o.onRunStart();
    requestAnimationFrame(frame);
    return { get running() { return running; } };
  }
  window.World = { mount };
})();
