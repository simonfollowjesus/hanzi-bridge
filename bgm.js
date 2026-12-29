/* Hanzi Bridge · running music for the lesson trail. Four synthesized options (Web Audio, no files, no licences).
   BGM.start(id) loops the chosen track, BGM.stop() fades it out. ids: "chip", "zheng", "lofi", "dash", "off". */
(function () {
  "use strict";
  let AC = null, out = null, timer = 0, next = 0, step = 0, eng = null, cur = null;
  const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { } return AC; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let NB = null; const noise = c => { if (!NB) { NB = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NB; };
  function tone(c, dst, type, m, t, len, vol, opt = {}) {
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(hz(m), t); if (opt.slide) o.frequency.exponentialRampToValueAtTime(hz(m + opt.slide), t + len);
    let node = o; if (opt.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(opt.lp, t); if (opt.lpEnd) f.frequency.exponentialRampToValueAtTime(opt.lpEnd, t + len); o.connect(f); node = f; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (opt.a || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    node.connect(g).connect(dst); o.start(t); o.stop(t + len + .05);
  }
  function hit(c, dst, t, v, type, freq, len, q = .7) { const s = c.createBufferSource(); s.buffer = noise(c); const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(dst); s.start(t, Math.random() * .5); s.stop(t + len + .02); }
  function kick(c, dst, t, v) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + .14);
    g.gain.setValueAtTime(.7 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.connect(g).connect(dst); o.start(t); o.stop(t + .3); }

  // each track: bpm, steps per loop (16ths), and play(c, dst, stepIndex, time, stepLen)
  const TRACKS = {
    // 1. 8-bit adventure march: square-wave lead, triangle bass, noise hats (C major, 150 bpm)
    chip: { bpm: 150, len: 64, play(c, d, s, t, sl) {
      const chords = [[48, 64, 67], [53, 65, 69], [55, 67, 71], [48, 64, 67]], ch = chords[(s >> 4) % 4];
      const mel = [72, 76, 79, 76, 77, 81, 84, 81, 79, 83, 86, 83, 84, 79, 76, 72];
      if (s % 4 === 0) { const m = mel[((s >> 2) % 16)]; tone(c, d, "square", m, t, sl * 3.2, .07, { lp: 3200 }); }
      if (s % 4 === 2) tone(c, d, "square", ch[1 + ((s >> 2) % 2)] + 12, t, sl * 1.2, .035, { lp: 2400 });
      if (s % 4 === 0) tone(c, d, "triangle", ch[0] - 12 + ((s >> 3) % 2 ? 7 : 0), t, sl * 3.5, .22);
      if (s % 2 === 1) hit(c, d, t, .05, "highpass", 7000, .04); if (s % 8 === 4) hit(c, d, t, .12, "bandpass", 1800, .12); } },
    // 2. Chinese pentatonic trot: plucked "zheng" runs, woodblock and small drum (D pentatonic, 132 bpm)
    zheng: { bpm: 132, len: 64, play(c, d, s, t, sl) {
      const pent = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83], run = [0, 2, 4, 5, 7, 6, 4, 3, 5, 7, 9, 8, 6, 4, 2, 1];
      if (s % 2 === 0) { const m = pent[run[(s >> 1) % 16] % pent.length]; tone(c, d, "sawtooth", m, t, .45, .06, { lp: 2600, lpEnd: 500 }); tone(c, d, "triangle", m + 12, t, .3, .025); }
      if (s % 8 === 0) tone(c, d, "triangle", [50, 45, 47, 43][(s >> 4) % 4], t, sl * 7, .2);
      if (s % 4 === 0) tone(c, d, "sine", 84, t, .05, .12, { slide: -5 }); if (s % 4 === 2) tone(c, d, "sine", 89, t, .04, .07, { slide: -5 });
      if (s % 16 === 0) kick(c, d, t, .6); if (s % 16 === 10) hit(c, d, t, .07, "bandpass", 900, .15); } },
    // 3. Gate Keeper Quest lo-fi: warm keys and soft beat (same style as the Gate Keeper Quest game, 92 bpm)
    lofi: { bpm: 92, len: 64, play(c, d, s, t, sl) {
      const prog = [[62, 66, 69, 73], [57, 61, 64, 67], [59, 62, 66, 69], [55, 59, 62, 66]], ch = prog[(s >> 4) % 4];
      if (s % 16 === 0) ch.forEach((m, i) => tone(c, d, "triangle", m, t + i * .015, sl * 15, .045, { a: .25, lp: 1400 }));
      if ([0, 6, 10].includes(s % 16)) tone(c, d, "sine", ch[(s >> 1) % 4] + 12, t, .6, .06);
      if (s % 8 === 0) tone(c, d, "triangle", ch[0] - 24, t, sl * 6, .2, { lp: 500 });
      if (s % 16 === 0 || s % 16 === 9) kick(c, d, t, .7); if (s % 8 === 4) hit(c, d, t, .1, "bandpass", 1700, .18); if (s % 2 === 1) hit(c, d, t, .025, "highpass", 8500, .05); } },
    // 5. Beach (Bali trip): ukulele strums, steel-drum melody, shaker (C major, 112 bpm)
    beach: { bpm: 112, len: 64, play(c, d, s, t, sl) {
      const chords = [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]], ch = chords[(s >> 4) % 4];
      if ([0, 3, 6, 8, 10, 13].includes(s % 16)) ch.forEach((m, i) => tone(c, d, "triangle", m, t + i * .012, .32, .045, { lp: 2600 }));
      const mel = [76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 76, 79, 0, 72, 74, 0];
      if (s % 2 === 0) { const m = mel[(s >> 1) % 16]; if (m) { tone(c, d, "sine", m, t, .5, .07); tone(c, d, "sine", m + 19, t, .25, .015); } }
      if (s % 8 === 0) tone(c, d, "sine", ch[0] - 24, t, sl * 6, .18);
      hit(c, d, t, s % 2 ? .02 : .035, "highpass", 6500, .06); } },
    // 6. Snow (Japan trip): koto-like plucks in the yo pentatonic scale, soft bells and a light shaker (88 bpm)
    snow: { bpm: 88, len: 64, play(c, d, s, t, sl) {
      const yo = [62, 64, 67, 69, 71, 74, 76, 79, 81], run = [4, 3, 2, 0, 1, 2, 4, 5, 7, 6, 4, 3, 2, 3, 1, 0];
      if (s % 2 === 0) { const m = yo[run[(s >> 1) % 16]]; tone(c, d, "sawtooth", m, t, .7, .045, { lp: 2200, lpEnd: 400 }); }
      if (s % 8 === 4) tone(c, d, "sine", yo[(s >> 3) % yo.length] + 24, t, 1.2, .03);
      if (s % 16 === 0) { tone(c, d, "triangle", 50, t, sl * 14, .16); tone(c, d, "triangle", 57, t, sl * 14, .08); }
      if (s % 4 === 0) hit(c, d, t, .03, "highpass", 9000, .12); } },
    // 4. Drum dash: four-on-the-floor drums, driving bass and a rising synth arpeggio (160 bpm)
    dash: { bpm: 160, len: 64, play(c, d, s, t, sl) {
      const roots = [45, 45, 48, 50], r = roots[(s >> 4) % 4];
      if (s % 4 === 0) kick(c, d, t, 1); if (s % 8 === 4) hit(c, d, t, .18, "bandpass", 2000, .14); hit(c, d, t, s % 2 ? .03 : .05, "highpass", 9000, .04);
      if (s % 2 === 0) tone(c, d, "sawtooth", r - 12 + (s % 4 === 2 ? 12 : 0), t, sl * 1.8, .08, { lp: 700 });
      const arp = [0, 3, 7, 10, 12, 15, 19, 22]; tone(c, d, "square", r + 24 + arp[s % 8], t, sl * .9, .03, { lp: 3000 }); } }
  };
  function start(id) {
    if (!id || id === "off" || !TRACKS[id]) return stop(true);
    const c = ac(); if (!c) return; if (cur === id && eng) return; stop(true);
    cur = id; eng = TRACKS[id]; out = c.createGain(); out.gain.setValueAtTime(.0001, c.currentTime); out.gain.exponentialRampToValueAtTime(.5, c.currentTime + .25); out.connect(c.destination);
    const sl = 60 / eng.bpm / 4, dst = out; step = 0; next = c.currentTime + .05;
    const tick = () => { if (!eng || dst !== out) return; while (next < c.currentTime + .25) { eng.play(c, dst, step % eng.len, next, sl); step++; next += sl; } };
    timer = setInterval(tick, 50); tick();
  }
  function stop(now) {
    clearInterval(timer); timer = 0; eng = null; cur = null; const g = out; out = null;
    if (g && AC) { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(.0001, g.gain.value), t); g.gain.exponentialRampToValueAtTime(.0001, t + (now ? .05 : .7)); setTimeout(() => g.disconnect(), now ? 100 : 900); }
  }
  // sound effects for the trail: the knight's footsteps (with a little armour clink) and an iron gate opening
  const FX = {
    step() { const c = ac(); if (!c) return; const t = c.currentTime + .005, d = c.destination, p = .9 + Math.random() * .2;
      hit(c, d, t, .22, "lowpass", 650 * p, .07, .5);
      const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(95 * p, t); o.frequency.exponentialRampToValueAtTime(48, t + .06);
      g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.0001, t + .08); o.connect(g).connect(d); o.start(t); o.stop(t + .1);
      if (Math.random() < .5) hit(c, d, t + .01, .035, "bandpass", 5200 + Math.random() * 1500, .05, 6); },
    gate() { const c = ac(); if (!c) return; const t = c.currentTime + .01, d = c.destination;
      // latch click, chain rattle while the bars lift, a creak, then a soft clunk at the top
      hit(c, d, t, .18, "bandpass", 3000, .05, 4);
      for (let i = 0; i < 7; i++) hit(c, d, t + .08 + i * .075 + Math.random() * .02, .07, "bandpass", 2400 + Math.random() * 1600, .06, 8);
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(150, t + .05); o.frequency.exponentialRampToValueAtTime(95, t + .7); lfo.frequency.value = 13; lg.gain.value = 9; lfo.connect(lg).connect(o.frequency);
      f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 3; g.gain.setValueAtTime(0, t + .05); g.gain.linearRampToValueAtTime(.06, t + .15); g.gain.exponentialRampToValueAtTime(.0001, t + .72);
      o.connect(f).connect(g).connect(d); o.start(t + .05); lfo.start(t + .05); o.stop(t + .75); lfo.stop(t + .75);
      kick(c, d, t + .72, .45); hit(c, d, t + .72, .1, "lowpass", 900, .18); } };
  window.BGM = { start, stop, ids: Object.keys(TRACKS), fx: FX };
})();
