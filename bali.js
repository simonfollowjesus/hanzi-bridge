/* Hanzi Bridge · pet shop experience: a 10-second trip to Bali to go surfing.
   BaliTrip.play({ img: {main, happy}, lang, onVoice(key) }) -> Promise (resolves when the overlay closes).
   0–2.6 s flight · 2.6–8.4 s surfing at a Bali beach · 8.4–10 s relaxing on the sand. Drawn on canvas, no image files except the pet. */
(function () {
  "use strict";
  const W = 960, H = 540, DUR = 10;
  const load = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const TEXTS = {
    bali: { fly: ["Off to Bali!", "飞往巴厘岛！"], surf: ["Surfing in Bali!", "在巴厘岛冲浪！"], rest: ["Bali was so much fun!", "巴厘岛真好玩！"], vFly: "fly", vRest: "bali" },
    japan: { fly: ["Off to Japan!", "飞往日本！"], surf: ["Skiing in Japan!", "在日本滑雪！"], rest: ["Japan was so much fun!", "日本真好玩！"], vFly: "flyjp", vRest: "japan" } };
  const SKIP = ["Skip", "跳过"];
  // ---- Japan: Mount Fuji, a snowy slope with pines, falling snow; then a hot spring under a red torii at dusk
  const snow = (c, t, n, sp) => { c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < n; i++) { const x = ((i * 97.3 + Math.sin(t + i) * 20 - t * 30) % W + W) % W, y = ((i * 53.7 + t * sp * (40 + i % 5 * 8)) % H); c.beginPath(); c.arc(x, y, 1.5 + i % 3, 0, 7); c.fill(); } };
  function fuji(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = "#6f8fb8"; c.beginPath(); c.moveTo(-260, 0); c.lineTo(-50, -170); c.lineTo(50, -170); c.lineTo(260, 0); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-90, -138); c.lineTo(-50, -170); c.lineTo(50, -170); c.lineTo(90, -138); c.lineTo(62, -128); c.lineTo(40, -142); c.lineTo(18, -122); c.lineTo(-6, -140); c.lineTo(-30, -120); c.lineTo(-52, -136); c.lineTo(-70, -124); c.fill(); c.restore(); }
  function snowPine(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#6b4a2b"; c.fillRect(-5, -14, 10, 16);
    [[0, -14, 34], [0, -40, 28], [0, -62, 20]].forEach(([dx, dy, r]) => { c.fillStyle = "#2f6f55"; c.beginPath(); c.moveTo(-r, dy); c.lineTo(0, dy - r * 1.1); c.lineTo(r, dy); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-r * .55, dy - r * .5); c.lineTo(0, dy - r * 1.1); c.lineTo(r * .55, dy - r * .5); c.quadraticCurveTo(0, dy - r * .35, -r * .55, dy - r * .5); c.fill(); }); c.restore(); }
  const slopeY = x => 150 + x * .38; // the ski run goes down from left to right
  function sceneSki(c, s, t, pet, st) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7fbbe8"); g.addColorStop(1, "#e8f6ff"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    fuji(c, 640, 330, 1.25);
    c.fillStyle = "#dbe9f5"; c.beginPath(); c.moveTo(0, 260); c.quadraticCurveTo(480, 200, W, 300); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    [[620, 300, .7], [700, 318, .6], [860, 330, .75]].forEach(a => snowPine(c, ...a));
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(0, slopeY(0)); c.lineTo(W, slopeY(W)); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.strokeStyle = "#c9dcee"; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, slopeY(0) + 40 + i * 40); c.lineTo(W, slopeY(W) + 40 + i * 40); c.stroke(); }
    [[120, slopeY(120) + 70, .9], [380, slopeY(380) + 110, 1.1], [860, slopeY(860) + 40, .8]].forEach(a => snowPine(c, ...a));
    // skier: down the slope with two little jumps over moguls
    const x = -40 + (s / 5.8) * (W + 60), hopY = Math.max(0, Math.sin((s - 1.6) * 3)) * (s > 1.6 && s < 2.65 || s > 3.7 && s < 4.75 ? 40 : 0), y = slopeY(x) - hopY, ang = Math.atan(.38);
    if (Math.random() < .7) st.drops.push({ x: x - 30, y: slopeY(x - 30), vx: -40 - Math.random() * 70, vy: -60 - Math.random() * 60, l: .6 });
    st.drops = st.drops.filter(d => (d.l -= 1 / 60) > 0); c.fillStyle = "rgba(230,242,252,.95)"; st.drops.forEach(d => { d.x += d.vx / 60; d.y += d.vy / 60; d.vy += 240 / 60; c.beginPath(); c.arc(d.x, d.y, 4 * d.l + 1, 0, 7); c.fill(); });
    c.save(); c.translate(x, y); c.rotate(ang);
    c.strokeStyle = "#d93a2b"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(-60, 2); c.lineTo(58, 2); c.moveTo(-50, 8); c.lineTo(66, 8); c.stroke();
    if (pet) { const h = 112, w = h * pet.width / pet.height; c.drawImage(pet, -w / 2, -h + 2, w, h); }
    c.strokeStyle = "#566b72"; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -40); c.lineTo(-40, 6); c.moveTo(14, -38); c.lineTo(-18, 8); c.stroke();
    c.restore();
    snow(c, t, 60, 1.6);
  }
  function sceneOnsen(c, t, pet) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2b3f7a"); g.addColorStop(.6, "#8a7fb8"); g.addColorStop(.61, "#eef4fb"); g.addColorStop(1, "#d6e3f1"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    fuji(c, 220, 330, .9);
    // red torii
    c.save(); c.translate(760, 440); c.fillStyle = "#d93a2b"; c.fillRect(-90, -200, 22, 200); c.fillRect(68, -200, 22, 200); c.fillRect(-110, -170, 220, 18);
    c.fillStyle = "#2b2b2b"; c.beginPath(); c.moveTo(-135, -205); c.quadraticCurveTo(0, -222, 135, -205); c.lineTo(130, -188); c.quadraticCurveTo(0, -204, -130, -188); c.fill(); c.restore();
    // hot spring pool with steam
    c.fillStyle = "#9a948c"; c.beginPath(); c.ellipse(430, 470, 230, 52, 0, 0, 7); c.fill(); c.fillStyle = "#5fc3c9"; c.beginPath(); c.ellipse(430, 468, 205, 40, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 5; for (let i = 0; i < 6; i++) { const x = 290 + i * 55, ph = t * 1.5 + i; c.beginPath(); c.moveTo(x, 455);
      c.bezierCurveTo(x - 16, 425 - Math.sin(ph) * 6, x + 16, 405, x + Math.sin(ph) * 8, 375); c.stroke(); }
    if (pet) { const h = 170, w = h * pet.width / pet.height; c.drawImage(pet, 150 - w / 2, 470 - h, w, h); }
    snow(c, t, 45, 1);
  }

  function palm(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = "#8a5a2b"; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -90, 6, -180); c.stroke();
    c.translate(6, -180); c.rotate(Math.sin(t * 1.4) * .05);
    c.fillStyle = "#2f9a5d";
    for (let i = 0; i < 7; i++) { c.save(); c.rotate(-Math.PI + i * Math.PI / 6 + .1); c.beginPath(); c.ellipse(55, 0, 60, 13, .25, 0, Math.PI * 2); c.fill(); c.restore(); }
    c.fillStyle = "#7a4a24"; [[-8, 8], [6, 10], [0, 18]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 8, 0, 7); c.fill(); });
    c.restore();
  }
  // Balinese split gate (candi bentar) silhouette on the headland
  function gate(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "rgba(60,70,90,.55)";
    [-1, 1].forEach(side => { c.beginPath(); const L = side * 10; c.moveTo(L, 0);
      [[0, -30], [8, -30], [8, -55], [16, -55], [16, -78], [22, -78], [22, -100], [28, -100], [28, -118], [34, -118]].forEach(([dx, dy]) => c.lineTo(L + side * dx, dy));
      c.lineTo(L + side * 34, 0); c.closePath(); c.fill(); });
    c.restore();
  }
  function plane(c, x, y, pet, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * .03);
    c.fillStyle = "#e8eef2"; c.beginPath(); c.moveTo(-150, 6); c.quadraticCurveTo(-170, -20, -120, -26); c.lineTo(110, -26); c.quadraticCurveTo(170, -20, 170, 2); c.quadraticCurveTo(160, 26, 110, 26); c.lineTo(-120, 26); c.closePath(); c.fill();
    c.fillStyle = "#d93a2b"; c.fillRect(-140, 2, 290, 8); c.beginPath(); c.moveTo(-150, -20); c.lineTo(-175, -80); c.lineTo(-130, -80); c.lineTo(-100, -24); c.fill();
    c.fillStyle = "#c9d4da"; c.beginPath(); c.moveTo(-20, 10); c.lineTo(-70, 70); c.lineTo(-30, 70); c.lineTo(40, 12); c.fill();
    c.fillStyle = "#4f78b8"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-80 + i * 34, -8, 9, 0, 7); c.fill(); }
    c.fillStyle = "#bfe6ff"; c.beginPath(); c.arc(70, -6, 26, 0, 7); c.fill();
    c.strokeStyle = "#9fb0ba"; c.lineWidth = 4; c.beginPath(); c.arc(70, -6, 26, 0, 7); c.stroke();
    // the pet rides on top of the plane, ears in the wind
    if (pet) { const h = 96, w = h * pet.width / pet.height; c.save(); c.translate(0, -24); c.rotate(-.04 + Math.sin(t * 9) * .02); c.drawImage(pet, -w / 2 + 10, -h + 6, w, h); c.restore(); }
    c.restore();
  }
  const waveY = (x, t, k) => 330 + k * 24 + Math.sin(x * .012 + t * 2.2 + k) * (14 - k * 3) + Math.sin(x * .031 - t * 1.3) * 5;

  function play(o) {
    const trip = o.trip === "japan" ? "japan" : "bali", TXT = TEXTS[trip];
    return Promise.all([load(o.img.main), load(o.img.happy)]).then(([main, happy]) => new Promise(done => {
      const ov = document.createElement("div"); ov.className = "bali";
      ov.innerHTML = `<canvas width="${W}" height="${H}"></canvas><button class="btn ghost bali-skip" type="button">${SKIP[o.lang === "zh" ? 1 : 0]} ✕</button>`;
      document.body.append(ov); const cv = ov.querySelector("canvas"), c = cv.getContext("2d"), L = o.lang === "zh" ? 1 : 0;
      let t0 = performance.now(), ended = false, said = {}, drops = []; const st = { drops: [] };
      const finish = () => { if (ended) return; ended = true; ov.classList.add("out"); setTimeout(() => { ov.remove(); done(); }, 400); o.onEnd && o.onEnd(); };
      ov.querySelector(".bali-skip").onclick = finish;
      const banner = (text, a) => { c.globalAlpha = a; c.font = "700 34px 'Noto Sans SC','Fredoka',sans-serif"; const w = c.measureText(text).width + 40;
        c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.roundRect(W / 2 - w / 2, 26, w, 56, 18); c.fill(); c.fillStyle = "#1c2a30"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, W / 2, 55); c.globalAlpha = 1; };
      function frame(now) {
        if (ended) return; const t = (now - t0) / 1000; if (t >= DUR) { finish(); return; }
        if (t < 2.6) {
          if (!said.fly) { said.fly = 1; o.onVoice && o.onVoice(TXT.vFly); }
          const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5fb4f0"); g.addColorStop(1, "#d9f2ff"); c.fillStyle = g; c.fillRect(0, 0, W, H);
          c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 7; i++) { const x = ((i * 190 - t * 420) % 1300 + 1300) % 1300 - 150, y = 90 + (i * 67) % 330; c.beginPath(); c.ellipse(x, y, 70, 22, 0, 0, 7); c.ellipse(x + 40, y - 12, 45, 20, 0, 0, 7); c.fill(); }
          c.fillStyle = "#2f9a6e"; c.beginPath(); c.ellipse(W / 2 + 200 - t * 60, H + 40, 500, 90, 0, 0, 7); c.fill();
          plane(c, -220 + ease(t / 2.5) * 1300, 250 - t * 18, main, t);
          banner(TXT.fly[L], Math.min(1, t * 3));
        } else if (t < 8.4) {
          const s = t - 2.6;
          if (!said.surf) { said.surf = 1; o.onSurf && o.onSurf(); }
          if (trip === "japan") { st.drops = drops; sceneSki(c, s, t, happy || main, st); drops = st.drops; banner(TXT.surf[L], Math.min(1, s * 3)); } else {
          const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, "#3aa7e8"); g.addColorStop(1, "#bfeaff"); c.fillStyle = g; c.fillRect(0, 0, W, H);
          c.fillStyle = "#fff4c2"; c.beginPath(); c.arc(820, 90, 46, 0, 7); c.fill();
          c.fillStyle = "#6fae8a"; c.beginPath(); c.moveTo(-20, 330); c.quadraticCurveTo(120, 220, 300, 300); c.lineTo(300, 340); c.lineTo(-20, 340); c.fill(); gate(c, 150, 262, .55);
          // sea: three moving layers, the surfer rides the middle one
          const cols = ["#1d7fd1", "#2a9be0", "#41c0e8"];
          cols.forEach((col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, waveY(x, s, k)); c.lineTo(W, H); c.fill();
            c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 16) { const y = waveY(x, s, k); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
          c.fillStyle = "#f4dfae"; c.beginPath(); c.moveTo(W - 230, H); c.quadraticCurveTo(W - 120, 380, W, 370); c.lineTo(W, H); c.fill();
          palm(c, W - 90, 420, .9, t); palm(c, W - 190, 470, .7, t + 1);
          const sx = 160 + Math.sin(s * .9) * 120 + s * 55, sy = waveY(sx, s, 1) - 6, slope = Math.atan2(waveY(sx + 10, s, 1) - waveY(sx - 10, s, 1), 20);
          if (Math.random() < .5) drops.push({ x: sx - 50, y: sy + 4, vx: -60 - Math.random() * 80, vy: -80 - Math.random() * 90, l: .7 });
          drops = drops.filter(d => (d.l -= 1 / 60) > 0); c.fillStyle = "rgba(255,255,255,.85)";
          drops.forEach(d => { d.x += d.vx / 60; d.y += d.vy / 60; d.vy += 300 / 60; c.beginPath(); c.arc(d.x, d.y, 3.5 * d.l + 1, 0, 7); c.fill(); });
          c.save(); c.translate(sx, sy); c.rotate(slope + Math.sin(s * 4) * .06);
          c.fillStyle = "#ff7043"; c.beginPath(); c.ellipse(0, 0, 78, 13, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(-70, -2, 140, 4);
          const pi = happy || main; if (pi) { const h = 120, w = h * pi.width / pi.height; c.drawImage(pi, -w / 2, -h - 6, w, h); }
          c.restore();
          banner(TXT.surf[L], Math.min(1, s * 3)); }
        } else {
          const r = t - 8.4;
          if (!said.rest) { said.rest = 1; o.onVoice && o.onVoice(TXT.vRest); }
          if (trip === "japan") { sceneOnsen(c, t, main); banner(TXT.rest[L], Math.min(1, r * 3)); } else {
          const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ff9e6b"); g.addColorStop(.55, "#ffd8a0"); g.addColorStop(.56, "#2a9be0"); g.addColorStop(.7, "#41c0e8"); g.addColorStop(.71, "#f4dfae"); g.addColorStop(1, "#ecd29a");
          c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = "#fff0b8"; c.beginPath(); c.arc(W / 2, 300, 60, Math.PI, 0); c.fill();
          palm(c, 120, 470, 1, t); palm(c, W - 110, 480, .9, t + 2);
          if (main) { const h = 190, w = h * main.width / main.height; c.drawImage(main, W / 2 - w / 2 - 40, 500 - h, w, h); }
          c.fillStyle = "#7a4a24"; c.beginPath(); c.arc(W / 2 + 120, 452, 26, 0, 7); c.fill(); c.fillStyle = "#f4f0e0"; c.beginPath(); c.ellipse(W / 2 + 120, 432, 18, 6, 0, 0, 7); c.fill();
          c.strokeStyle = "#ff5f8f"; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2 + 125, 432); c.lineTo(W / 2 + 140, 396); c.stroke();
          c.fillStyle = "#ff7043"; c.save(); c.translate(W / 2 + 230, 400); c.rotate(.25); c.beginPath(); c.ellipse(0, 0, 18, 80, 0, 0, 7); c.fill(); c.restore();
          banner(TXT.rest[L], Math.min(1, r * 3)); }
        }
        if (t > 2.3 && t < 2.9) { c.fillStyle = `rgba(255,255,255,${1 - Math.abs(t - 2.6) / .3})`; c.fillRect(0, 0, W, H); }
        if (t > 8.1 && t < 8.7) { c.fillStyle = `rgba(255,255,255,${1 - Math.abs(t - 8.4) / .3})`; c.fillRect(0, 0, W, H); }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }));
  }
  window.BaliTrip = window.Trips = { play };
})();
