/* Rags to Racks sound engine. Pure WebAudio, no files. One global: SFX.
   Everything tonal (music and effects) shares one key, so coins and bells always fit the beat.
   Signal path:  effects > fx bus ----------------------------\
                 beat > filter > volume > duck ---------------- > compressor > soft ceiling > speaker */
const SFX = (() => {
  let C = null, fx, music, musicLP, musicVol, duckG, echo, noiseBuf, stitchBuf, keysWave, bassWave;
  let key = 0, wokeAt = -1e9;                       // key: semitones above F major, fever lifts it
  const live = { fx: 0, beat: 0 }, last = {};       // voice counters, last time each effect played
  const CAP = { fx: 44, beat: 40 };
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, +x || 0));
  const hz = m => 440 * Math.pow(2, (m + key - 69) / 12);
  const safe = f => (...a) => { try { return f(...a); } catch (e) { } };
  // The flags live in other scripts and may not exist yet, so every read is guarded.
  const flag = f => { try { return !!f(); } catch (e) { return false; } };
  const muted = () => flag(() => typeof CFG !== 'undefined' && CFG.sound === false) || flag(() => typeof quiet !== 'undefined' && quiet);
  const noMusic = () => muted() || flag(() => typeof CFG !== 'undefined' && CFG.music === false);
  const ready = () => C && !muted() && !document.hidden && (C.state === 'running' || Date.now() - wokeAt < 600);
  const glide = (p, v, tc, t = C.currentTime) => { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, tc); };

  /* ---------- context ---------- */
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { } // mix with the player's own music
    C = new AC({ latencyHint: 'interactive' });
    const gain = (v, to) => { const g = C.createGain(); g.gain.value = v; g.connect(to); return g; };
    const shaper = C.createWaveShaper(), curve = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) {                // straight line up to .6, then bends and never passes .86
      const x = i / 1024 - 1, a = Math.abs(x);
      curve[i] = Math.sign(x) * (a < .6 ? a : .6 + .26 * Math.tanh((a - .6) / .26));
    }
    shaper.curve = curve; shaper.connect(C.destination);
    const comp = C.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16;
    comp.connect(gain(.8, shaper));
    fx = gain(.9, comp);
    duckG = gain(1, comp); musicVol = gain(0, duckG);
    musicLP = C.createBiquadFilter(); musicLP.type = 'lowpass'; musicLP.frequency.value = 15000; musicLP.connect(musicVol);
    music = gain(1, musicLP);
    echo = C.createGain();                          // one small shared echo, much cheaper than reverb
    const d = C.createDelay(1), lp = C.createBiquadFilter(), fb = C.createGain();
    d.delayTime.value = .21; lp.type = 'lowpass'; lp.frequency.value = 2600; fb.gain.value = .32;
    echo.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(gain(.3, comp));

    noiseBuf = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
    const n = noiseBuf.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    const wave = h => C.createPeriodicWave(new Float32Array(h.length), new Float32Array(h));
    keysWave = wave([0, 1, .28, .1, .13, .02, .03]); // soft electric piano
    bassWave = wave([0, .8, .6, .34, .16, .08]);       // upper harmonics so tiny phone speakers still show the bass
    buildStitch();
  }

  function unlock() {
    if (document.hidden) return;
    if (C && C.state === 'closed') { C = null; beat.reset(); live.fx = live.beat = 0; }
    if (!C) { if (muted()) return; build(); }
    if (!C) return;
    if (C.state !== 'running') { wokeAt = Date.now(); const p = C.resume(); if (p && p.catch) p.catch(() => { }); }
    beat.wake();
  }

  /* ---------- voices: every sound is made of these two ---------- */
  function voice(src, o, t, d, freq) {
    const bus = o.beat ? 'beat' : 'fx';
    if (live[bus] >= CAP[bus]) return;
    live[bus]++;
    const g = C.createGain(), nodes = [src, g], a = Math.min(o.a || .003, d * .8), pk = Math.max(.0002, o.g * (o.beat ? 1 : trim)), end = t + d;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + a);
    if (o.hold) g.gain.setValueAtTime(pk, t + Math.min(d * .9, a + o.hold));
    g.gain.exponentialRampToValueAtTime(.0001, end);
    if (o.to && !o.noise) { freq.setValueAtTime(o.f, t); freq.exponentialRampToValueAtTime(o.to, t + d * (o.sweep || 1)); }
    let node = src;
    const filter = (type, f, q, to) => {
      const b = C.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t);
      if (to) b.frequency.exponentialRampToValueAtTime(to, end);
      node.connect(b); node = b; nodes.push(b); return b;
    };
    if (o.noise) { const b = filter(o.type || 'bandpass', o.f, o.q || 1); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d * (o.sweep || 1)); }
    if (o.lp) filter('lowpass', o.lp, o.q || .7, o.lpTo);
    node.connect(g); g.connect(o.beat ? music : fx);
    if (o.echo) { const e = C.createGain(); e.gain.value = o.echo; g.connect(e); e.connect(echo); nodes.push(e); }
    src.onended = () => { live[bus]--; nodes.forEach(x => x.disconnect()); src.onended = null; };
    if (o.noise) src.start(t, Math.random() * 1.5); else src.start(t);
    src.stop(end + .02);
  }
  // tone: f from, to, g loudness, a attack, hold, lp lowpass, vib [rate, cents], echo
  function tone(t, d, o) {
    const s = C.createOscillator();
    if (typeof o.wave === 'object') s.setPeriodicWave(o.wave); else s.type = o.wave || 'sine';
    s.frequency.value = o.f; s.detune.value = o.cents || 0;
    if (o.vib) s.detune.setValueAtTime(0, t);
    if (o.vib) for (let i = 1, n = Math.ceil(d * o.vib[0] * 2); i <= n; i++) s.detune.linearRampToValueAtTime(i % 2 ? o.vib[1] : -o.vib[1], t + i / (o.vib[0] * 2));
    voice(s, o, t, d, s.frequency);
  }
  function hiss(t, d, o) {
    const s = C.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    voice(s, { ...o, noise: 1 }, t, d);
  }

  /* ---------- small instruments ---------- */
  const chime = (t, m, g, d = .5, e = .35) => { tone(t, d, { f: hz(m), g, echo: e }); tone(t, d * .35, { f: hz(m) * 2.76, g: g * .22 }); };
  const pluck = (t, m, g, d = .22) => tone(t, d, { f: hz(m), g, wave: 'triangle', lp: 3800, lpTo: 900, echo: .2 });
  const brass = (t, ms, d, g) => ms.forEach((m, i) => tone(t, d, { f: hz(m), g: g / Math.sqrt(ms.length), a: .02, hold: d * .45, wave: 'sawtooth', cents: i * 5 - 6, lp: 2600, lpTo: 700, echo: .25 }));
  const thud = (t, f, g, d = .16) => { tone(t, d, { f: f * 2.4, to: f, sweep: .5, g }); tone(t, d * .5, { f: f * 4, to: f * 2, g: g * .35, wave: 'triangle' }); };
  const knockWood = (t, f, g) => { tone(t, .07, { f, to: f * .8, g, wave: 'triangle' }); hiss(t, .03, { f: f * 2.5, q: 2, g: g * .8 }); };
  // Soft "aah": three slightly detuned voices per note through a vowel-like filter.
  const choir = (t, ms, d, g) => ms.forEach((m, i) => [-9, 8].forEach(c => tone(t + i * .03, d, { f: hz(m), g: g / ms.length, a: .22, hold: d * .45, wave: 'sawtooth', cents: c + i * 2, lp: 1500, lpTo: 700, q: 1.6, echo: .5 })));
  const run = (t, ms, gap, f) => ms.forEach((m, i) => f(t + i * gap, m, i));
  const duck = (t, to, d) => { glide(duckG.gain, to, .025, t); duckG.gain.setTargetAtTime(1, t + d, .22); };
  let coinRun = 0, trim = 1, upRun = 0, tillHot = 0, tillNote = 0;
  const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // F major pentatonic, two octaves
  // Loudness trims, measured through a phone speaker band so short noises are not lost under the beat.
  const TRIM = { tap: 1.3, card: 2.1, flip: 1.8, snip: 2, whoosh: 1.7, slam: 1.35, stamp: 1.35, knock: 1.3, tick: 1.35, tock: 1.35, print: 1.4, heartbeat: 1.5, thief: 1.35, phone: 1.4, crowd: 1.15, win: .85, soldout: .85, legendary: .9 };

  /* ---------- effects: (t = start time, a = amount 0..1) ---------- */
  const FX = {
    tap: t => { const f = rnd(560, 640); tone(t, .055, { f, to: f * .62, g: .3, wave: 'triangle' }); hiss(t, .014, { f: 3200, g: .14 }); },
    whoosh: t => { hiss(t, .15, { f: 420, to: 2300, g: .5, a: .09, q: 1.4 }); hiss(t + .1, .2, { f: 2300, to: 600, g: .4, a: .04, q: 1.4 }); },
    coin(t) {                                        // quick coins climb the scale, like a combo
      coinRun = t - (last.coinAt || -9) < .9 ? coinRun + 1 : 0; last.coinAt = t;
      const k = coinRun < 8 ? coinRun : [7, 5, 6, 4][coinRun % 4], g = .2 * Math.max(.45, 1 - coinRun * .06), m = 77 + LADDER[k]; // after eight it wanders softly instead of screaming
      tone(t, .07, { f: hz(m), g, wave: 'triangle' }); chime(t + .055, m + 5, g, .32);
    },
    cash(t, a) {
      hiss(t, .035, { f: 2600, g: .4 }); thud(t + .02, 130, .25 + a * .2, .1); hiss(t + .07, .05, { f: 4200, g: .25 });
      [89, 93].forEach(m => chime(t + .1, m, .15 + a * .06, .45 + a * .4));
      for (let i = 0, n = Math.round(a * 9); i < n; i++) chime(t + .2 + i * .05, 77 + [0, 4, 7, 12, 9, 16, 12, 19, 24][i], .1 + a * .05, .22);
      if (a > .6) { duck(t, .6, .4); hiss(t + .2, .5 * a, { f: 7000, type: 'highpass', g: .1, a: .05 }); }
    },
    // Every sale in the shop. Full "ching" when it is quiet, a small tick of a bell when sales pour in.
    till(t, a) {
      tillHot = Math.min(6, tillHot * Math.exp(-(t - (last.tillAt ?? -9)) / 1.4) + 1); last.tillAt = t;
      const g = (.2 + a * .06) / Math.sqrt(tillHot); tillNote = (tillNote + pick([1, 2, 3])) % 5;
      const m = 84 + [0, 5, 2, 9, 7][tillNote];
      if (tillHot < 2.2) { hiss(t, .022, { f: 3000, g: g * 1.1 }); thud(t, 150, g * .7, .06); }
      chime(t + .02, m, g, tillHot < 2.2 ? .42 : .2, .25); if (tillHot < 1.6) chime(t + .085, m + 5, g * .8, .45);
    },
    // Buying levels: quick repeats climb the ladder, a pause starts it again.
    upgrade(t, a) {
      upRun = t - (last.upAt ?? -9) < 1.1 ? upRun + 1 : 0; last.upAt = t;
      const k = upRun < 11 ? upRun : 8 + upRun % 3, m = 65 + LADDER[k], g = .34 - k * .012;
      thud(t, 118 + k * 5, .26, .08); pluck(t + .008, m, g, .2); pluck(t + .05, m + 7, g * .55, .22);
      chime(t + .05, m + 12, .07 + a * .05, .3, .4); if (k > 4) hiss(t + .03, .1, { f: 7000, type: 'highpass', g: .04 });
    },
    milestone(t) {
      duck(t, .45, .8); hiss(t, .2, { f: 700, to: 4500, g: .22, a: .16, q: 1.2 }); run(t, [65, 69, 72, 77], .05, (u, m) => pluck(u, m, .3, .14));
      brass(t + .22, [65, 72, 77, 81], .62, .4); thud(t + .22, 82, .55, .2); choir(t + .22, [77, 81], .7, .1);
      run(t + .28, [89, 93, 96, 101], .06, (u, m) => chime(u, m, .11, .5, .5));
    },
    hire(t) {
      const f = 340; tone(t, .08, { f, to: f * 2.5, g: .42 }); tone(t + .1, .09, { f: f * 1.25, to: f * 3.2, g: .38 });
      run(t + .2, [72, 77, 81], .075, (u, m) => pluck(u, m, .3, .22)); chime(t + .35, 89, .14, .5, .5); hiss(t + .2, .03, { f: 1500, g: .25 }); hiss(t + .28, .03, { f: 1650, g: .22 });
    },
    floor(t) {                                       // a storey drops in: rumble, four blocks, then light from above
      duck(t, .3, 1.8); hiss(t, .95, { f: 170, to: 320, type: 'lowpass', g: .75, a: .3, hold: .3 }); tone(t, .9, { f: 46, to: 62, g: .28, a: .25, hold: .3, wave: 'triangle' });
      [.16, .36, .54, .7].forEach((w, i) => { knockWood(t + w, 200 + i * 45, .22); thud(t + w, 78 + i * 12, .3, .1); });
      thud(t + .92, 62, .75, .3); hiss(t + .92, .16, { f: 900, type: 'lowpass', g: .7 });
      choir(t + .98, [65, 72, 77, 81], 1.5, .3); run(t + 1.05, [77, 81, 84, 89, 93], .08, (u, m) => chime(u, m, .12, .6, .6));
    },
    choir: t => { duck(t, .5, 1); choir(t, [65, 69, 72, 77], 1.5, .32); run(t + .1, [84, 89, 93], .12, (u, m) => chime(u, m, .1, .7, .6)); },
    rain: t => { hiss(t, 1.5, { f: 2600, q: .4, g: .075, a: .45, hold: .5 }); hiss(t, 1.4, { f: 6500, type: 'highpass', g: .02, a: .4, hold: .5 }); for (let i = 0; i < 4; i++) tone(t + rnd(.1, 1.2), .05, { f: rnd(900, 1700), to: rnd(500, 800), g: .035 }); },   // soft, for one second: play it again and again
    nope: t => { tone(t, .08, { f: hz(57), g: .3, wave: 'triangle' }); tone(t + .09, .13, { f: hz(54), g: .28, wave: 'triangle' }); },
    bubble: t => { tone(t, .05, { f: hz(72), to: hz(77), g: .22 }); tone(t + .07, .09, { f: hz(79), to: hz(84), g: .24 }); },
    trend: t => { [[0, 81], [.11, 81], [.22, 88]].forEach(([w, m], i) => { pluck(t + w, m, .3, i < 2 ? .1 : .4); pluck(t + w, m - 12, .16, .12); }); chime(t + .22, 93, .12, .6, .6); hiss(t, .24, { f: 900, to: 5200, g: .16, a: .18 }); },
    versus: t => { duck(t, .3, 1.2); hiss(t, .3, { f: 500, to: 3200, g: .4, a: .24 }); [0, .16].forEach(w => thud(t + w, 74, .55, .14)); brass(t + .34, [50, 57, 62, 65], .9, .5); thud(t + .34, 58, .75, .34); hiss(t + .34, .5, { f: 5200, type: 'highpass', g: .13 }); },
    honk: t => [[0, .12], [.17, .3]].forEach(([w, d]) => [65, 69].forEach(m => tone(t + w, d, { f: hz(m), g: .2, a: .012, hold: d * .6, wave: 'sawtooth', lp: 1700, lpTo: 1200 }))),
    engine: t => { for (let i = 0; i < 14; i++) thud(t + i * .085 * (1 - i * .012), 64 + i * 1.6, .24 * Math.min(1, i / 3 + .4), .07); hiss(t, 1.2, { f: 240, to: 420, type: 'lowpass', g: .4, a: .15, hold: .5 }); },
    perfect: t => { duck(t, .6, .3); run(t, [77, 81, 84, 89], .055, (u, m, i) => { chime(u, m, .2 + i * .02, .3 + i * .15, .5); pluck(u, m - 12, .14); }); hiss(t + .16, .4, { f: 8000, type: 'highpass', g: .09, a: .03 }); },
    deal: t => { thud(t, 120, .4, .1); pluck(t + .03, 72, .3, .16); pluck(t + .12, 77, .34, .3); chime(t + .12, 89, .1, .3); },
    angry: t => { [[0, 58, .16], [.17, 54, .32]].forEach(([w, m, d]) => { tone(t + w, d, { f: hz(m), to: hz(m - 3), g: .34, a: .015, hold: d * .5, wave: 'sawtooth', lp: 1100, lpTo: 420, q: 3, vib: [17, 45] }); }); thud(t + .17, 85, .35, .15); },
    slam(t) { duck(t, .4, .3); hiss(t, .14, { f: 1000, type: 'lowpass', g: .9 }); thud(t, 72, .75, .24); hiss(t, .03, { f: 2200, g: .4 }); [.13, .19, .24].forEach((w, i) => knockWood(t + w, 330, .16 - i * .04)); },
    stamp: t => { thud(t, 105, .7, .12); hiss(t, .045, { f: 1500, g: .55 }); tone(t + .11, .07, { f: 700, to: 1050, g: .07 }); },
    snip: t => [0, .075].forEach((w, i) => { hiss(t + w, .035, { f: 4200 + i * 1500, q: 2.5, g: .5 }); tone(t + w, .05, { f: 2700 + i * 500, g: .07 }); }),
    tick: t => knockWood(t, 1150, .22),
    tock: t => knockWood(t, 820, .24),
    bell: t => [[0, 88], [.13, 84]].forEach(([w, m]) => { chime(t + w, m, .22, .7); tone(t + w, .4, { f: hz(m) * 2.01, g: .05 }); }),
    soldout(t) {
      duck(t, .35, 1.1); [[0, .12], [.14, .12], [.28, .75]].forEach(([w, d], i) => { brass(t + w, i < 2 ? [65, 69, 72] : [65, 72, 77, 81], d, .42); thud(t + w, 95, .4, .13); });
      hiss(t + .28, .9, { f: 6500, type: 'highpass', g: .16 }); run(t + .4, [89, 93, 96, 101], .07, (u, m) => chime(u, m, .1)); crowd(t + .3, .7);
    },
    fever(t) {
      duck(t, .4, .7); hiss(t, .42, { f: 500, to: 6000, g: .3, a: .36, q: 1.2 }); tone(t, .4, { f: hz(60), to: hz(79), g: .16, a: .3, wave: 'triangle' });
      brass(t + .42, [67, 71, 74, 79], .6, .42); thud(t + .42, 80, .6, .2); run(t + .46, [91, 95, 98, 103], .05, (u, m) => chime(u, m, .1));
    },
    card: t => { hiss(t, .07, { f: 1800, to: 4200, g: .4, a: .02, q: 1.2 }); hiss(t + .055, .02, { f: 2600, g: .3 }); },
    flip: t => { hiss(t, .06, { f: 2600, g: .32, a: .015 }); tone(t + .03, .09, { f: 420, to: 900, g: .16 }); hiss(t + .1, .03, { f: 1500, g: .4 }); },
    rare: t => { duck(t, .6, .5); run(t, [72, 76, 79, 84, 88], .07, (u, m) => chime(u, m, .2, .5, .5)); },
    legendary(t) {
      duck(t, .25, 1.7); hiss(t, .5, { f: 300, to: 5000, g: .28, a: .42 }); tone(t, .48, { f: hz(41), to: hz(65), g: .28, a: .35, wave: 'triangle' });
      brass(t + .5, [53, 65, 69, 72, 76], 1.3, .5); thud(t + .5, 65, .75, .35); hiss(t + .5, 1.3, { f: 6000, type: 'highpass', g: .15 });
      run(t + .58, [77, 81, 84, 88, 89, 93, 96, 100, 101], .075, (u, m) => chime(u, m, .13, .6, .6));
    },
    lose: t => { duck(t, .35, 1); [[0, 65, .24], [.25, 64, .24], [.5, 60, .75]].forEach(([w, m, d], i) => { tone(t + w, d, { f: hz(m), to: hz(m - (i < 2 ? .3 : 3)), g: .3, a: .02, hold: d * .5, wave: 'sawtooth', lp: 1200, lpTo: 500, q: 2, vib: i < 2 ? 0 : [6, 30] }); tone(t + w, d, { f: hz(m - 12), g: .16, a: .02, wave: 'triangle' }); }); },
    win: t => { duck(t, .4, .9); [[0, [65, 69, 72], .11], [.12, [65, 69, 72], .11], [.24, [67, 72, 76], .2], [.46, [69, 72, 77, 84], .7]].forEach(([w, ms, d]) => { brass(t + w, ms, d, .4); pluck(t + w, ms[2] + 12, .16); }); thud(t + .46, 90, .45); hiss(t + .46, .7, { f: 6500, type: 'highpass', g: .13 }); },
    pop: t => { const f = rnd(330, 420); tone(t, .075, { f, to: f * 2.6, g: .42 }); },
    knock: t => [0, .17, .34].forEach((w, i) => { knockWood(t + w, 235, .5 + (i === 2) * .1); thud(t + w, 110, .35, .09); }),
    phone: t => [0, .34].forEach(w => { for (let i = 0; i < 6; i++) tone(t + w + i * .038, .045, { f: hz(i % 2 ? 84 : 81), g: .2, wave: 'triangle', echo: .1 }); }),
    heartbeat: t => { thud(t, 82, .6, .13); thud(t + .17, 70, .42, .16); },
    crowd: t => crowd(t, 1),
    thief: t => { run(t, [53, 56, 59, 62], .1, (u, m) => { pluck(u, m, .4, .09); hiss(u, .025, { f: 900, g: .15 }); }); hiss(t + .42, .24, { f: 700, to: 3800, g: .5, a: .12, q: 1.4 }); },
    levelup: t => { duck(t, .5, .6); run(t, [65, 69, 72, 77, 81, 84], .06, (u, m) => pluck(u, m, .3, .2)); brass(t + .36, [65, 72, 77], .5, .3); chime(t + .36, 89, .2, .8, .5); },
    print: t => { tone(t, .028, { f: rnd(700, 980), g: .11, wave: 'square', lp: 1900 }); hiss(t, .012, { f: 3600, g: .12 }); },
    // The date on the roof (date.js)
    slurp(t, a) {                                    // a wet slide upwards that ends in a tiny lip pop
      const d = .24 + a * .3, k = rnd(.92, 1.1);
      hiss(t, d, { f: 430 * k, to: 2500 * k, g: .55, a: d * .3, q: 5 }); tone(t, d, { f: 170 * k, to: 560 * k, g: .1, a: d * .4, wave: 'sawtooth', lp: 900, lpTo: 2200, q: 4, vib: [24, 80] });
      tone(t + d - .02, .06, { f: 480 * k, to: 1250 * k, g: .3 });
    },
    yarn: (t, a) => { const m = 65 + LADDER[Math.round(a * 10)]; [0, .07, .14].forEach((w, i) => { pluck(t + w, m + [0, 4, 7][i], .15, .09); hiss(t + w, .018, { f: 3400, q: 2, g: .12 }); }); },   // stitches running away, higher and higher
    boop: t => { tone(t, .1, { f: hz(77), to: hz(82), g: .4 }); chime(t + .03, 89, .16, .7, .6); },
    dome: t => { hiss(t, .16, { f: 900, to: 3200, g: .2, a: .1 }); [0, 7.02, 12.1].forEach((m, i) => tone(t + .06, 1.1 - i * .2, { f: hz(84 + m), g: .13 - i * .03, echo: .5 })); },
    purr: t => { for (let i = 0; i < 18; i++) { const g = .3 * Math.sin((i + 1) / 19 * Math.PI); thud(t + i * .055, 70 + i % 2 * 7, g, .045); } },
    boom: (t, a) => { hiss(t, .28, { f: 700, to: 2400, g: .1 + a * .06, a: .2, q: 3 }); thud(t + .3, 70, .25 + a * .25, .22); hiss(t + .3, .22, { f: 900, type: 'lowpass', g: .3 }); for (let i = 0; i < 9; i++) hiss(t + .42 + rnd(0, .5), .016, { f: rnd(3500, 7000), q: 2, g: rnd(.06, .16) }); }
  };
  function crowd(t, k) {                             // breathy roar, a few "woo" sweeps, scattered claps
    hiss(t, 1.3, { f: 750, to: 1050, g: .42 * k, a: .16, hold: .3, q: .9 }); hiss(t, 1.1, { f: 2300, g: .13 * k, a: .2, hold: .2 });
    for (let i = 0; i < 3; i++) { const f = rnd(620, 900); hiss(t + i * .09, rnd(.5, .8), { f, to: f * 1.7, sweep: .5, g: 1 * k, a: .1, q: 14 }); }
    for (let i = 0; i < 12; i++) hiss(t + .1 + rnd(0, .95), .03, { f: rnd(1000, 1700), q: 1.5, g: rnd(.12, .3) * k });
  }
  const GAP = { print: .035, crowd: .35, soldout: .5, fever: .5, legendary: .5, win: .5, lose: .5, cash: .06, phone: .3, rare: .2, till: .07, coin: .03, upgrade: .045, milestone: .25, floor: .8, choir: .5, versus: .5, engine: .5, trend: .4, hire: .12, nope: .15 };
  function play(name, amount) {
    if (!C && !muted() && navigator.userActivation && navigator.userActivation.isActive) unlock();
    if (!ready() || !Object.prototype.hasOwnProperty.call(FX, name)) return;
    const t = C.currentTime + .005;
    if (t - (last[name] ?? -9) < (GAP[name] || .025)) return;
    last[name] = t; trim = TRIM[name] || 1; FX[name](t, amount == null ? .4 : clamp(amount, 0, 1));
  }

  /* ---------- held sounds ---------- */
  const end = (h, fade) => { glide(h.out.gain, 0, fade / 4); h.src.forEach(s => s.stop(C.currentTime + fade * 1.8)); h.src[0].onended = () => h.all.forEach(n => n.disconnect()); };
  let R = null, St = null;
  const rise = {
    start() {
      rise.stop(); if (!ready()) return;
      const osc = (type, f) => { const o = C.createOscillator(); o.type = type; o.frequency.value = f; return o; };
      const G = v => { const g = C.createGain(); g.gain.value = v; return g; };
      const a = osc('triangle', 196), b = osc('sine', 294), lfo = osc('sine', 4), vib = G(3), trem = G(.02), amp = G(.9), out = G(0), bg = G(.45), lp = C.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .8;
      a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(amp); amp.connect(out); out.connect(fx);
      lfo.connect(vib); vib.connect(a.detune); vib.connect(b.detune); lfo.connect(trem); trem.connect(amp.gain);
      const src = [a, b, lfo]; src.forEach(s => s.start());
      R = { a, b, lfo, vib, trem, lp, out, src, all: [a, b, lfo, vib, trem, amp, out, bg, lp] };
      rise.set(0);
    },
    set(x) {
      if (!R) return; if (muted()) return rise.stop();
      x = clamp(x, 0, 1.05); const q = x * x, f = hz(55) * Math.pow(2, x * 1.6), s = .035;
      glide(R.a.frequency, f, s); glide(R.b.frequency, f * 1.5, s);   // a fifth on top keeps it sweet
      glide(R.lfo.frequency, 3.5 + 9 * q, .06); glide(R.vib.gain, 3 + 32 * q * x, s); glide(R.trem.gain, .03 + .4 * q * x, s);
      glide(R.lp.frequency, 700 + 1700 * x, s); glide(R.out.gain, .07 + .08 * x, .04);
      glide(musicLP.frequency, 15000 * Math.pow(.05, Math.min(1, x)), .06); // the beat goes underwater as tension climbs
    },
    stop() { if (!R) return; const h = R; R = null; end(h, .07); glide(musicLP.frequency, 15000, .05); }
  };

  function buildStitch() {                           // six "cha-chk" needle strokes; playback speed does the rest
    const sr = C.sampleRate, len = sr * .1 | 0; stitchBuf = C.createBuffer(1, len * 6, sr);
    const d = stitchBuf.getChannelData(0); let lpf = 0;
    for (let k = 0; k < 6; k++) for (let h = 0; h < 2; h++) {
      const at = k * len + (h ? len * .46 | 0 : 0), g = (h ? .55 : 1) * rnd(.85, 1), f = (h ? 310 : 190) * rnd(.96, 1.04);
      for (let i = 0; i < len * .45; i++) {
        const s = i / sr, on = Math.min(1, i / 30); lpf += .45 * (Math.random() * 2 - 1 - lpf);
        d[at + i] += g * on * (lpf * Math.exp(-s * 230) + .5 * Math.sin(6.283 * f * s) * Math.exp(-s * 110));
      }
    }
  }
  const stitch = {
    start() {
      stitch.stop(); if (!ready()) return;
      const s = C.createBufferSource(), out = C.createGain(); s.buffer = stitchBuf; s.loop = true; s.playbackRate.value = .5; out.gain.value = 0;
      s.connect(out); out.connect(fx); s.start(); St = { s, out, src: [s], all: [s, out] };
    },
    speed(x) {
      if (!St) return; if (muted()) return stitch.stop();
      x = clamp(x, 0, 1); glide(St.s.playbackRate, .45 + 1.35 * x, .06); glide(St.out.gain, x < .02 ? 0 : .3 + .3 * x, .04);
    },
    stop() { if (!St) return; const h = St; St = null; end(h, .08); }
  };

  /* ---------- the beat: written live, one 16th note at a time ---------- */
  const MAJ = [0, 2, 4, 7, 9];                       // F pentatonic (also D minor pentatonic), hard to play a wrong note
  // Each bar: [bass note, chord notes]. Moods share the key so the effects still fit.
  const MOODS = {
    home: { bpm: 86, swing: .18, vol: .4, bars: [[41, [57, 60, 64, 67]], [38, [53, 57, 60, 64]], [46, [53, 57, 62, 65]], [36, [55, 58, 62, 64]]] },
    drop: { bpm: 88, swing: .2, vol: .62, bars: [[43, [58, 62, 65, 69]], [36, [58, 62, 64, 69]], [41, [57, 60, 64, 67]], [38, [57, 60, 64, 65]]] },
    boss: { bpm: 104, swing: .1, vol: .62, bars: [[38, [57, 60, 64, 65]], [46, [57, 62, 65, 69]], [43, [58, 62, 65, 67]], [45, [55, 61, 64, 67]]] },
    date: { bpm: 72, swing: .14, vol: .42, bars: [[41, [57, 60, 64, 69]], [38, [53, 57, 64, 69]], [43, [58, 62, 65, 69]], [36, [58, 62, 64, 70]], [45, [55, 60, 64, 67]], [38, [54, 60, 64, 69]], [43, [58, 62, 65, 70]], [36, [58, 62, 65, 67]]] }
  };
  const drum = {
    kick: (t, g) => { tone(t, .2, { beat: 1, f: 165, to: 52, sweep: .35, g }); hiss(t, .012, { beat: 1, f: 1800, g: g * .3 }); },
    snare: (t, g) => { hiss(t, .13, { beat: 1, f: 1900, q: .7, g: g * .8 }); tone(t, .09, { beat: 1, f: 215, to: 170, g: g * .5, wave: 'triangle' }); },
    hat: (t, g, d = .035) => hiss(t, d, { beat: 1, f: 7200, type: 'highpass', g }),
    rim: (t, g) => tone(t, .03, { beat: 1, f: 1250, to: 900, g, wave: 'triangle' })
  };
  const beat = (() => {
    let mood = null, m, lvl = 1, hot = false, timer = 0, step = 0, next = 0, stopAt = Infinity, tune = [], hook = 0, volNow = -1;
    const setVol = (v, tc) => { if (v !== volNow) { volNow = v; glide(musicVol.gain, v, tc); } };

    function newTune() {                             // a small motif: a few hits and a wandering line
      const spots = pick([[0, 3, 6], [2, 6, 8, 11], [0, 6, 10], [4, 7, 10, 12], [0, 2, 6, 11]]);
      let deg = pick([2, 3, 4, 5]); tune = spots.map(s => (deg = clamp(deg + pick([-2, -1, -1, 1, 1, 2]), 0, 8), [s, deg]));
    }
    function melody(t, bar, s) {
      if (step % 128 === 0 || !tune.length) { newTune(); hook++; }
      if (hook % 4 === 3) return;                    // leave the tune out now and then so it stays fresh
      const part = bar % 4, home = mood === 'home';
      if (part === 1 && !home && Math.random() < .5 || home && part % 2) return;
      const hit = tune.find(n => n[0] === s); if (!hit || Math.random() < .12) return;
      let d = hit[1] + (part === 2 ? 1 : 0); if (part === 3 && hit === tune[tune.length - 1]) d = 5; // land on home
      const note = (mood === 'boss' ? 65 : 77) + MAJ[d % 5] + 12 * (d / 5 | 0) - (home ? 0 : 12);
      tone(t, home ? .9 : .42, { beat: 1, f: hz(note), g: home ? .13 : .17, a: .008, wave: mood === 'boss' ? 'triangle' : keysWave, lp: 3000, echo: .5, cents: rnd(-6, 6) });
      if (lvl >= 3) tone(t, .25, { beat: 1, f: hz(note + 12), g: .05, echo: .4 });
    }
    function chord(t, notes, g, d) { notes.forEach((n, i) => tone(t + i * .011, d, { beat: 1, f: hz(n), g: g * rnd(.9, 1.05), a: .008, wave: keysWave, lp: 2200, lpTo: 800, cents: rnd(-7, 7), echo: .15 })); }
    function bass(t, n, d, g) { tone(t, d, { beat: 1, f: hz(n), g, a: .01, hold: d * .5, wave: bassWave, lp: 900 }); }

    // The date: a slow ballad with a written tune on top. [step, note, length in steps] for each of the eight bars.
    const SONG = [[[0, 81, 7], [8, 79, 3], [12, 77, 4]], [[0, 76, 9], [10, 74, 2], [12, 77, 4]], [[0, 82, 7], [8, 81, 3], [12, 79, 4]], [[0, 76, 7], [8, 79, 3], [12, 82, 4]],
      [[0, 84, 7], [8, 81, 3], [12, 79, 4]], [[0, 78, 9], [10, 79, 2], [12, 81, 4]], [[0, 82, 5], [6, 81, 2], [8, 79, 3], [12, 77, 4]], [[0, 79, 12]]];
    function dateStep(t) {
      const bar = (step / 16 | 0) % 8, s = step % 16, [root, notes] = m.bars[bar], len = 15 / m.bpm;
      if (s === 0) { bass(t, root, len * 9, .2); notes.forEach((n, i) => tone(t + i * .03, len * 17, { beat: 1, f: hz(n), g: .026, a: .5, hold: len * 9, wave: 'sawtooth', lp: 900, cents: i % 2 ? 7 : -7, echo: .3 })); }   // strings
      if (s === 8) bass(t, root + 7, len * 5, .12);
      if (s % 2 === 0) { const i = [0, 1, 2, 3, 2, 3, 2, 1][s / 2]; tone(t, .7, { beat: 1, f: hz(notes[i] + (s === 6 || s === 10 ? 12 : 0)), g: s % 4 ? .06 : .08, a: .006, wave: keysWave, lp: 2400, lpTo: 900, echo: .35, cents: rnd(-5, 5) }); }   // broken chords
      const n = SONG[bar].find(x => x[0] === s);
      if (n) { tone(t, len * n[2] + .25, { beat: 1, f: hz(n[1]), g: .085, a: .09, hold: len * n[2] * .5, wave: 'triangle', vib: [5, 11], lp: 2600, echo: .55 }); tone(t, len * n[2], { beat: 1, f: hz(n[1] - 12), g: .03, a: .12, hold: len * n[2] * .4, wave: 'sawtooth', vib: [5, 11], lp: 1500, echo: .3 }); }
      if (s === 4 || s === 12) { hiss(t, .2, { beat: 1, f: 2600, q: .6, g: .035, a: .07 }); drum.rim(t, .03); }   // brushes
      if (s === 14 && bar % 2) [0, 4, 7].forEach((k, i) => tone(t + i * .07, .6, { beat: 1, f: hz(89 + k), g: .035, echo: .7 }));   // a little star
    }

    function playStep(t) {
      if (mood === 'date') return dateStep(t);
      const bar = step / 16 | 0, s = step % 16, [root, notes] = m.bars[bar % 4], nextRoot = m.bars[(bar + 1) % 4][0], half = 30 / m.bpm;
      let stab = false;
      if (s % 4 === 0 && key !== (hot ? 2 : 0)) { key = hot ? 2 : 0; stab = s % 8 !== 0; } // key change lands on a beat with a fresh chord
      melodyOn() && melody(t, bar, s);
      if (Math.random() < .1) hiss(t + rnd(0, .1), .006, { beat: 1, f: rnd(2500, 6000), g: rnd(.02, .06) }); // vinyl dust
      if (mood === 'home') {
        // A strolling groove: soft chords, a bass that walks, a shaker. Busy enough to smile, quiet enough for hours.
        if (s === 0) { chord(t, notes, .095, 1.9); bass(t, root, .55, .15); }
        if (s === 6) chord(t, notes.slice(1), .05, .4);
        if (s === 10) { bass(t, root + (bar % 2 ? 7 : 12), .3, .09); if (bar % 2) chord(t, notes.slice(1), .055, .9); }
        if (s === 14 && bar % 2) bass(t, nextRoot + pick([-2, 2]), .2, .08);
        if (s % 2 === 0) drum.hat(t, s % 4 ? .035 : .018, .03);
        if (s === 4 || s === 12) drum.rim(t, .05 + (lvl >= 1) * .02);
        if (bar % 8 >= 4 && s === 0) drum.kick(t, .16);
        if (lvl >= 2 && (s === 0 || s === 10)) drum.kick(t, .22);
        if (lvl >= 3 && s % 4 === 2) drum.hat(t, .05);
        return;
      }
      const boss = mood === 'boss', fill = bar % 8 === 7;
      const kicks = boss ? [0, 3, 8, 11] : bar % 2 ? [0, 7, 10] : [0, 10];
      if (kicks.includes(s) || lvl >= 3 && s === 14 && bar % 2) drum.kick(t, s ? .36 : .45);
      if (s === 4 || s === 12) drum.snare(t, .36);
      if (lvl >= 2 && (s === 9 || fill && s >= 13) && Math.random() < .6) drum.snare(t, .1);
      if (lvl >= 1 || hot) {
        if (s % 2 === 0) drum.hat(t, s % 4 ? .15 : .1); else if (hot || lvl >= 3 && Math.random() < .5) drum.hat(t, .07);
        if (hot && s % 2 === 0) drum.hat(t + half / 4, .05);
        if (lvl >= 2 && s === 14 && bar % 2) drum.hat(t, .11, .16);
      }
      if (s === 0 || stab) chord(t, notes, .125, boss ? .5 : 1.1);
      if (s === (boss ? 6 : 7) || lvl >= 2 && s === 11 && bar % 2) chord(t, notes, .085, .3);
      if (s === 0) bass(t, root, half * 1.5, .25);
      else if (s === (boss ? 3 : 7)) bass(t, root + (boss ? 0 : 12), half * .6, .17);
      else if (s === 10) bass(t, root + pick([0, 7, 7]), half * .9, .21);
      else if (s === 14 && lvl >= 1 && bar % 2) bass(t, nextRoot + pick([-2, 2]), half * .6, .17);
      if (boss && lvl >= 1 && s % 4 === 2) drum.rim(t, .08);
    }
    const melodyOn = () => mood === 'home' || lvl >= 2 || hot;

    function tick() {
      if (!C || !mood) return;
      const now = C.currentTime;
      if (now >= stopAt) { clearInterval(timer); timer = 0; mood = null; key = 0; return; }
      if (C.state !== 'running') return;
      const off = noMusic(), sixteenth = 15 / m.bpm;
      if (stopAt === Infinity) setVol(off ? 0 : m.vol, off ? .04 : .1);
      if (next < now) next = now + .05;              // the phone stalled: skip ahead, never machine-gun old notes
      while (next < now + .2 && next < stopAt) {
        if (!off) playStep(next + (step % 2 ? sixteenth * m.swing : 0) + rnd(0, .004));
        next += sixteenth; step++;
      }
    }
    const safeTick = safe(tick);
    return {
      wake() { if (mood && C && !timer && !document.hidden) { timer = setInterval(safeTick, 50); safeTick(); } },
      sleep() { clearInterval(timer); timer = 0; },
      reset() { beat.sleep(); volNow = -1; next = 0; },
      start(name) {
        name = MOODS[name] ? name : 'drop';
        const resume = mood === name; stopAt = Infinity; volNow = -1;
        if (!resume) { mood = name; m = MOODS[name]; step = 0; hook = 0; if (C) next = C.currentTime + .08; }
        beat.wake();
      },
      level(n) { lvl = clamp(Math.round(n), 0, 3); },
      fever(on) { hot = !!on; },
      stop(fade = .6) {
        hot = false; if (!mood) return;
        if (!C) { mood = null; return; }
        fade = clamp(fade, .03, 20); stopAt = C.currentTime + fade; setVol(0, fade / 5);
      }
    };
  })();

  function buzz(p) {
    if (flag(() => typeof CFG !== 'undefined' && CFG.haptics === false)) return;
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p == null ? 10 : p);
  }

  /* ---------- page life ---------- */
  const visibility = safe(() => {
    if (!C) return;
    if (document.hidden) { rise.stop(); stitch.stop(); beat.sleep(); C.suspend(); } else unlock();
  });
  document.addEventListener('visibilitychange', visibility);
  // Phones only allow sound after a touch, and may cut it after a call, so any touch wakes it up again.
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(e => window.addEventListener(e, safe(() => { if (!C || C.state !== 'running') unlock(); }), { passive: true, capture: true }));

  const wrap = (o, names) => Object.fromEntries(names.map(n => [n, safe(o[n])]));
  return {
    unlock: safe(unlock), play: safe(play), buzz: safe(buzz), names: Object.keys(FX),
    rise: wrap(rise, ['start', 'set', 'stop']), stitch: wrap(stitch, ['start', 'speed', 'stop']),
    beat: wrap(beat, ['start', 'level', 'fever', 'stop'])
  };
})();
