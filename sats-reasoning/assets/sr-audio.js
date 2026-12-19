/* SATs Reasoning Practice: sound.
 * Everything is synthesised in the browser (Web Audio), so there are no audio files to load or license.
 * Music: slow spacey pads, a low slow arpeggio and a rumbling bass, in D minor at 76 bpm. It is an original piece
 * in the dark, glassy synth style of the 80s film-score sound, not a copy of any track.
 * The mission moods use a second, faster score: a choir-like pad, a driving string ostinato, taiko and a rising
 * heroic theme in D minor, in the sweep of big adventure TV scores. It is original, not a copy of any tune.
 * Effects: soft blips for taps, keys and buttons, and bigger sounds for the mission.
 * Nothing plays until his first tap (browsers insist), and he can switch sound off from the corner button. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var A = SR.audio = {};

  var BPM = 76, BEAT = 60 / BPM, BAR = BEAT * 4;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* two bars per chord: Dm9, Bbmaj7, Gm9, Asus4 */
  var CHORDS = [
    { root: 38, pad: [50, 57, 60, 64, 65], arp: [50, 57, 60, 62, 64, 65, 69] },
    { root: 34, pad: [46, 53, 57, 62, 65], arp: [46, 53, 58, 62, 65, 69, 70] },
    { root: 31, pad: [43, 55, 58, 62, 65], arp: [43, 50, 55, 58, 62, 65, 69] },
    { root: 33, pad: [45, 52, 57, 62, 64], arp: [45, 52, 57, 62, 64, 67, 69] }
  ];
  var ARP_PATTERN = [0, 2, 4, 6, 4, 2, 3, 5];     /* indexes into the chord's arp notes, one per eighth note */
  var MOODS = {
    calm:    { arp: 1,    arpGain: .5,  cutoff: 620,  pulse: 0,   hat: 0, pad: 1,   bass: 1 },
    explore: { epic: 1, bpm: 100, ost: 1, ostG: .55, choir: .9, lead: 0,  kick: [0],       snare: 0, hat: .3, drive: 0, riser: 0, bass: .8 },
    tense:   { epic: 1, bpm: 104, ost: 1, ostG: .75, choir: 1,  lead: .5, kick: [0, 2],    snare: 0, hat: .5, drive: 0, riser: 1, bass: 1 },
    alert:   { epic: 1, bpm: 112, ost: 2, ostG: .85, choir: 1,  lead: .9, kick: [0, 2, 3], snare: 1, hat: .8, drive: 1, riser: 1, bass: 1.1 },
    flight:  { epic: 1, bpm: 124, ost: 2, ostG: .95, choir: .8, lead: 1,  kick: [0, 1, 2, 3], snare: 1, hat: 1, drive: 1, riser: 1, bass: 1.1 },
    win:     { epic: 1, bpm: 92,  ost: 1, ostG: .5,  choir: 1.3, lead: 1, kick: [0],       snare: 0, hat: 0, drive: 0, riser: 0, bass: .9 }
  };
  /* the adventure score: one bar per chord, eight bars to the cycle. lead phrases are [beat, midi note, beats long] */
  var EPIC = [
    { root: 38, tri: [62, 65, 69], ost: [50, 57, 62, 57], lead: [[0, 69, 2], [2, 74, 1], [3, 72, 1]] },
    { root: 34, tri: [62, 65, 70], ost: [46, 53, 58, 53], lead: [[0, 74, 2], [2, 72, 1], [3, 70, 1]] },
    { root: 41, tri: [60, 65, 69], ost: [53, 60, 65, 60], lead: [[0, 69, 1.5], [1.5, 72, .5], [2, 77, 2]] },
    { root: 36, tri: [60, 64, 67], ost: [48, 55, 60, 55], lead: [[0, 76, 2], [2, 74, 1], [3, 72, 1]] },
    { root: 38, tri: [62, 65, 69], ost: [50, 57, 62, 57], lead: [[0, 74, 1], [1, 77, 1], [2, 81, 2]] },
    { root: 34, tri: [62, 65, 70], ost: [46, 53, 58, 53], lead: [[0, 79, 1.5], [1.5, 77, .5], [2, 74, 2]] },
    { root: 31, tri: [58, 62, 67], ost: [43, 50, 55, 50], lead: [[0, 77, 1], [1, 74, 1], [2, 70, 2]] },
    { root: 33, tri: [61, 64, 69], ost: [45, 52, 57, 52], lead: [[0, 76, 2], [2, 73, 2]] }
  ];

  /* ---------- building blocks, shared by the live player and the offline renderer ---------- */
  function noiseBuffer(ctx, secs, brown) {
    var n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), last = 0;
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }
  function impulse(ctx, secs, decay) {
    var n = Math.floor(ctx.sampleRate * secs), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function env(g, t, a, peak, d, sus, r, len) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.linearRampToValueAtTime(peak * sus, t + a + d);
    g.gain.setValueAtTime(peak * sus, t + len);
    g.gain.linearRampToValueAtTime(0.0001, t + len + r);
  }
  function osc(ctx, type, freq, t, stop, detune) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (detune) o.detune.value = detune;
    o.start(t); o.stop(stop); return o;
  }

  /* the music bus: pad/arp/bass -> dry + echo + reverb -> out */
  function musicBus(ctx, out) {
    var bus = ctx.createGain(); bus.gain.value = 1;
    var verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 3.2, 2.6);
    var wet = ctx.createGain(); wet.gain.value = .55;
    var echo = ctx.createDelay(2); echo.delayTime.value = BEAT * .75;
    var fb = ctx.createGain(); fb.gain.value = .38;
    var echoLp = ctx.createBiquadFilter(); echoLp.type = 'lowpass'; echoLp.frequency.value = 1800;
    var echoOut = ctx.createGain(); echoOut.gain.value = .32;
    bus.connect(out);
    bus.connect(wet); wet.connect(verb); verb.connect(out);
    bus.connect(echo); echo.connect(echoLp); echoLp.connect(fb); fb.connect(echo); echoLp.connect(echoOut); echoOut.connect(verb); echoOut.connect(out);
    var rumble = ctx.createBufferSource(); rumble.buffer = noiseBuffer(ctx, 6, true); rumble.loop = true;
    var rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 85;
    var rg = ctx.createGain(); rg.gain.value = .05;
    rumble.connect(rlp); rlp.connect(rg); rg.connect(out); rumble.start();
    return { input: bus, echo: echo, rumble: rg, stop: function () { try { rumble.stop(); } catch (e) { /* already stopped */ } } };
  }

  function pad(ctx, bus, t, len, notes, level) {
    notes.forEach(function (m, i) {
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .6;
      lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1100, t + len * .5); lp.frequency.linearRampToValueAtTime(600, t + len + 1.5);
      var g = ctx.createGain(); env(g, t, 2.2, .045 * level, .5, .85, 2.4, len);
      [-7, 7].forEach(function (d) { osc(ctx, 'sawtooth', hz(m), t, t + len + 3, d + i).connect(lp); });
      osc(ctx, 'sine', hz(m - 12), t, t + len + 3).connect(lp);
      lp.connect(g); g.connect(bus);
    });
  }
  function bass(ctx, bus, t, len, root, level) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 1.2;
    var g = ctx.createGain(); env(g, t, .06, .2 * level, .5, .8, .8, len);
    osc(ctx, 'sine', hz(root), t, t + len + 1).connect(g);
    osc(ctx, 'sawtooth', hz(root), t, t + len + 1, 3).connect(lp); lp.connect(g);
    osc(ctx, 'sine', hz(root + 12), t, t + len + 1).connect(g);
    g.connect(bus);
  }
  function pluck(ctx, bus, t, m, level, cutoff) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3.5;
    lp.frequency.setValueAtTime(cutoff * 1.7, t); lp.frequency.exponentialRampToValueAtTime(Math.max(200, cutoff * .35), t + .42);
    var g = ctx.createGain(); env(g, t, .008, .1 * level, .35, .0001, .1, .08);
    osc(ctx, 'sawtooth', hz(m), t, t + .75, -5).connect(lp);
    osc(ctx, 'square', hz(m), t, t + .75, 6).connect(lp);
    lp.connect(g); g.connect(bus);
  }
  function thump(ctx, out, t, level) {
    var o = osc(ctx, 'sine', 120, t, t + .35); o.frequency.exponentialRampToValueAtTime(40, t + .25);
    var g = ctx.createGain(); env(g, t, .004, .32 * level, .2, .001, .12, .02); o.connect(g); g.connect(out);
  }
  function tick(ctx, out, t, level) {
    var n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, .06); var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000;
    var g = ctx.createGain(); env(g, t, .002, .05 * level, .03, .001, .02, .01); n.connect(hp); hp.connect(g); g.connect(out); n.start(t); n.stop(t + .08);
  }

  /* ---------- the adventure score ---------- */
  function choir(ctx, bus, t, len, notes, level) {
    notes.forEach(function (m, i) {
      [m, m + 12].forEach(function (mm, j) {
        var g = ctx.createGain(); env(g, t, .16, .03 * level * (j ? .6 : 1), .3, .9, .5, len);
        [-9, 9].forEach(function (d) {
          var o = osc(ctx, 'sawtooth', hz(mm), t, t + len + 1, d + i * 2);
          [[760, 5], [1250, 6]].forEach(function (f) { var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f[0]; bp.Q.value = f[1]; o.connect(bp); bp.connect(g); });
        });
        g.connect(bus);
      });
    });
  }
  function strings(ctx, bus, t, m, level, dur) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2;
    lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(900, t + dur * 1.4);
    var g = ctx.createGain(); env(g, t, .004, .07 * level, dur, .0001, .05, dur * .5);
    osc(ctx, 'sawtooth', hz(m), t, t + dur * 2 + .1, -6).connect(lp); osc(ctx, 'sawtooth', hz(m), t, t + dur * 2 + .1, 6).connect(lp);
    lp.connect(g); g.connect(bus);
  }
  function lead(ctx, bus, t, m, beats, beat, level) {
    var len = beats * beat * .94, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2100; lp.Q.value = .8;
    var g = ctx.createGain(); env(g, t, .05, .08 * level, .15, .8, .35, len);
    var vib = ctx.createOscillator(); vib.frequency.value = 5.2; var vg = ctx.createGain(); vg.gain.value = 7; vib.connect(vg);
    [-5, 5].forEach(function (d) { var o = osc(ctx, 'sawtooth', hz(m), t, t + len + .5, d); vg.connect(o.detune); o.connect(lp); });
    osc(ctx, 'sine', hz(m - 12), t, t + len + .5).connect(lp);
    vib.start(t + .25); vib.stop(t + len + .5);
    lp.connect(g); g.connect(bus);
  }
  function taiko(ctx, out, t, level) {
    var o = osc(ctx, 'sine', 118, t, t + .6); o.frequency.exponentialRampToValueAtTime(46, t + .22);
    var g = ctx.createGain(); env(g, t, .004, .42 * level, .3, .001, .25, .02); o.connect(g); g.connect(out);
    var n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, .12); var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    var g2 = ctx.createGain(); env(g2, t, .002, .12 * level, .05, .001, .05, .01); n.connect(lp); lp.connect(g2); g2.connect(out); n.start(t); n.stop(t + .15);
  }
  function snare(ctx, out, t, level) {
    var n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, .25); var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = .7;
    var g = ctx.createGain(); env(g, t, .002, .16 * level, .09, .001, .08, .02); n.connect(bp); bp.connect(g); g.connect(out); n.start(t); n.stop(t + .3);
    var o = osc(ctx, 'triangle', 220, t, t + .15); o.frequency.exponentialRampToValueAtTime(140, t + .08); var g2 = ctx.createGain(); env(g2, t, .002, .1 * level, .06, .001, .05, .01); o.connect(g2); g2.connect(out);
  }
  function tom(ctx, out, t, f, level) {
    var o = osc(ctx, 'sine', f, t, t + .4); o.frequency.exponentialRampToValueAtTime(f * .55, t + .2);
    var g = ctx.createGain(); env(g, t, .003, .26 * level, .2, .001, .15, .02); o.connect(g); g.connect(out);
  }
  function crash(ctx, out, t, level) {
    var n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, 2); var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4800;
    var g = ctx.createGain(); env(g, t, .004, .09 * level, .9, .001, .8, .02); n.connect(hp); hp.connect(g); g.connect(out); n.start(t); n.stop(t + 2);
  }
  function riser(ctx, out, t, len, level) {
    var n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx, len + .2); var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(7000, t + len);
    var g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.1 * level, t + len); g.gain.linearRampToValueAtTime(.0001, t + len + .08);
    n.connect(bp); bp.connect(g); g.connect(out); n.start(t); n.stop(t + len + .2);
  }
  function epicBar(ctx, mb, out, t, barIndex, m) {
    var beat = 60 / m.bpm, bar = beat * 4, ch = EPIC[barIndex % 8], phrase = Math.floor(barIndex / 8);
    try { mb.echo.delayTime.setValueAtTime(beat * .75, t); } catch (e) { /* ignore */ }
    choir(ctx, mb.input, t, bar * .98, ch.tri, m.choir);
    bass(ctx, mb.input, t, bar * .96, ch.root, m.bass);
    /* the ostinato: eighths or sixteenths, the root note of the chord on top of the pulse */
    var per = m.ost === 2 ? 16 : 8, step = bar / per;
    for (var i = 0; i < per; i++) {
      var note = ch.ost[(m.ost === 2 ? Math.floor(i / 2) : i) % 4] + (i % 4 === 2 ? 12 : 0);
      strings(ctx, mb.input, t + i * step, note, m.ostG * (i % 4 === 0 ? 1.2 : .8), step * .8);
    }
    if (m.drive) for (var k = 0; k < 8; k++) { var bl = ctx.createBiquadFilter(); bl.type = 'lowpass'; bl.frequency.value = 340; var bg = ctx.createGain(); env(bg, t + k * beat / 2, .006, .15 * m.bass, .12, .3, .08, .1); osc(ctx, 'sawtooth', hz(ch.root), t + k * beat / 2, t + k * beat / 2 + .4).connect(bl); bl.connect(bg); bg.connect(out); }
    m.kick.forEach(function (b) { taiko(ctx, out, t + b * beat, b === 0 ? 1 : .7); });
    if (m.snare) { snare(ctx, out, t + beat, m.snare); snare(ctx, out, t + beat * 3, m.snare); }
    if (m.hat) for (var h = 0; h < 8; h++) tick(ctx, out, t + h * beat / 2 + beat / 4, m.hat);
    /* the theme: it sings on the second half of each eight-bar cycle, and on every bar when the mood is full on */
    if (m.lead && (m.lead >= .9 || (barIndex % 8) >= 4)) ch.lead.forEach(function (nt) { lead(ctx, mb.input, t + nt[0] * beat, nt[1], nt[2], beat, m.lead); });
    if (barIndex % 8 === 0 && barIndex > 0 && m.riser) crash(ctx, out, t, m.riser);
    if (barIndex % 8 === 7 && m.riser) { riser(ctx, out, t, bar, m.riser); for (var f = 0; f < 4; f++) tom(ctx, out, t + beat * 3 + f * beat / 4, 190 - f * 22, .8); }
    return bar;
  }

  /* one bar of music starting at time t. barIndex counts bars from the start. */
  function scheduleBar(ctx, mb, out, t, barIndex, moodName) {
    var m = MOODS[moodName] || MOODS.calm;
    if (m.epic) return epicBar(ctx, mb, out, t, barIndex, m);
    var ch = CHORDS[Math.floor(barIndex / 2) % 4], first = barIndex % 2 === 0;
    try { mb.echo.delayTime.setValueAtTime(BEAT * .75, t); } catch (e) { /* ignore */ }
    if (first) pad(ctx, mb.input, t, BAR * 2, ch.pad, m.pad);
    bass(ctx, mb.input, t, BAR * .96, ch.root, m.bass);
    var per = m.arp === 2 ? 16 : 8, step = BAR / per;
    for (var i = 0; i < per; i++) {
      var idx = ARP_PATTERN[(m.arp === 2 ? Math.floor(i / 2) : i) % 8], note = ch.arp[idx % ch.arp.length];
      if (m.arp === 2 && i % 2) note += 12;
      if (barIndex % 4 === 3 && i >= per - 2 && m.arp === 1) continue;       /* a breath at the end of the phrase */
      pluck(ctx, mb.input, t + i * step, note, m.arpGain, m.cutoff);
    }
    if (m.pulse) for (var b = 0; b < 4; b++) thump(ctx, out, t + b * BEAT, m.pulse * (b === 0 ? 1 : .55));
    if (m.hat) for (var k = 0; k < 8; k++) tick(ctx, out, t + k * BEAT / 2 + BEAT / 4, m.hat);
    return BAR;
  }
  A._scheduleBar = scheduleBar; A._musicBus = musicBus; A.BAR = BAR;

  /* ---------- sound effects ---------- */
  function sfxOut(ctx, out) { return out; }
  var FX = {
    tap: function (c, o, t) { var g = c.createGain(); env(g, t, .004, .09, .03, .3, .05, .02); osc(c, 'triangle', 660, t, t + .12).connect(g); g.connect(o); },
    key: function (c, o, t) { var g = c.createGain(); env(g, t, .002, .06, .02, .2, .03, .01); osc(c, 'square', 1250, t, t + .08).connect(g); g.connect(o); },
    select: function (c, o, t) { [392, 587].forEach(function (f, i) { var g = c.createGain(); env(g, t + i * .06, .004, .09, .05, .3, .08, .03); osc(c, 'triangle', f, t + i * .06, t + i * .06 + .2).connect(g); g.connect(o); }); },
    confirm: function (c, o, t) {
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.connect(o);
      [262, 330, 392, 523].forEach(function (f, i) { var g = c.createGain(); env(g, t + i * .05, .004, .08, .05, .3, .12, .04); osc(c, 'sawtooth', f, t + i * .05, t + i * .05 + .3).connect(g); g.connect(lp); });
    },
    good: function (c, o, t) {
      [523, 659, 784, 1047].forEach(function (f, i) { var g = c.createGain(); env(g, t + i * .07, .01, .09, .1, .4, .5, .15); osc(c, 'triangle', f, t + i * .07, t + i * .07 + 1).connect(g); g.connect(o); });
    },
    bad: function (c, o, t) {
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.connect(o);
      [0, 7].forEach(function (d) { var s = osc(c, 'sawtooth', 130, t, t + .5, d); s.frequency.exponentialRampToValueAtTime(70, t + .4); var g = c.createGain(); env(g, t, .01, .12, .1, .4, .2, .2); s.connect(g); g.connect(lp); });
    },
    whoosh: function (c, o, t) {
      var n = c.createBufferSource(); n.buffer = noiseBuffer(c, .8); var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.5;
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(3200, t + .45);
      var g = c.createGain(); env(g, t, .12, .1, .2, .3, .3, .1); n.connect(bp); bp.connect(g); g.connect(o); n.start(t); n.stop(t + .9);
    },
    alert: function (c, o, t) {
      for (var i = 0; i < 6; i++) { var g = c.createGain(), f = i % 2 ? 660 : 880; env(g, t + i * .32, .01, .12, .05, .8, .05, .22); var s = osc(c, 'square', f, t + i * .32, t + i * .32 + .34); var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; s.connect(lp); lp.connect(g); g.connect(o); }
    },
    laser: function (c, o, t) { var s = osc(c, 'sawtooth', 1500, t, t + .2); s.frequency.exponentialRampToValueAtTime(180, t + .15); var g = c.createGain(); env(g, t, .002, .05, .06, .2, .08, .04); s.connect(g); g.connect(o); },
    boom: function (c, o, t) {
      var n = c.createBufferSource(); n.buffer = noiseBuffer(c, 1.2); var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(80, t + .8);
      var g = c.createGain(); env(g, t, .004, .35, .3, .2, .6, .1); n.connect(lp); lp.connect(g); g.connect(o); n.start(t); n.stop(t + 1.3);
      var s = osc(c, 'sine', 90, t, t + .8); s.frequency.exponentialRampToValueAtTime(28, t + .6); var g2 = c.createGain(); env(g2, t, .004, .3, .3, .1, .4, .2); s.connect(g2); g2.connect(o);
    },
    hit: function (c, o, t) {
      var n = c.createBufferSource(); n.buffer = noiseBuffer(c, .4); var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = .8;
      var g = c.createGain(); env(g, t, .002, .3, .1, .1, .2, .05); n.connect(bp); bp.connect(g); g.connect(o); n.start(t); n.stop(t + .5);
      var s = osc(c, 'square', 160, t, t + .3); s.frequency.exponentialRampToValueAtTime(50, t + .25); var g2 = c.createGain(); env(g2, t, .002, .14, .1, .1, .1, .1); s.connect(g2); g2.connect(o);
    },
    pickup: function (c, o, t) { [660, 880, 1320].forEach(function (f, i) { var g = c.createGain(); env(g, t + i * .05, .004, .08, .05, .3, .1, .04); osc(c, 'triangle', f, t + i * .05, t + i * .05 + .25).connect(g); g.connect(o); }); },
    unlock: function (c, o, t) { [262, 330, 392, 494, 523, 659, 784].forEach(function (f, i) { var g = c.createGain(); env(g, t + i * .09, .01, .09, .1, .4, .6, .2); osc(c, 'sawtooth', f, t + i * .09, t + i * .09 + 1).connect(g); var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2000; g.connect(lp); lp.connect(o); }); },
    fail: function (c, o, t) { [392, 330, 262, 196].forEach(function (f, i) { var g = c.createGain(); env(g, t + i * .18, .01, .12, .1, .5, .3, .15); var s = osc(c, 'sawtooth', f, t + i * .18, t + i * .18 + .6); var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; s.connect(lp); lp.connect(g); g.connect(o); }); }
  };
  A._fx = FX;

  /* ---------- live player ---------- */
  var ctx = null, master = null, musicOut = null, fxOut = null, mb = null;
  var mode = 'all';              /* all | fx | off */
  var mood = 'calm', nextBar = 0, barIndex = 0, timer = null, started = false;
  try { var saved = localStorage.getItem('sr_sound'); if (saved === 'all' || saved === 'fx' || saved === 'off') mode = saved; } catch (e) { /* private mode */ }

  function build() {
    var AC = G.AudioContext || G.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = .85;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    musicOut = ctx.createGain(); musicOut.gain.value = mode === 'all' ? .62 : 0; musicOut.connect(master);
    fxOut = ctx.createGain(); fxOut.gain.value = mode === 'off' ? 0 : 2; fxOut.connect(master);
    mb = musicBus(ctx, musicOut);
    return true;
  }
  function tickMusic() {
    if (!ctx || ctx.state !== 'running') return;
    while (nextBar < ctx.currentTime + 1.6) {
      nextBar += scheduleBar(ctx, mb, musicOut, nextBar, barIndex, mood); barIndex++;
    }
  }
  /* Safari quirks: it only honours resume() inside a click/touchend/keydown (not pointerdown), it can leave the
   * context 'interrupted' after a call or a lock, and the iPhone silent switch mutes Web Audio unless the page
   * asks for the 'playback' audio session. */
  function wake() {
    if (!ctx || ctx.state === 'running') return;
    try { var p = ctx.resume(); if (p && p.catch) p.catch(function () { /* needs a gesture; the next tap tries again */ }); } catch (e) { /* ignore */ }
  }
  function playback() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
  }
  A.unlock = function () {
    playback();
    if (started) { wake(); return; }
    if (!ctx && !build()) return;
    started = true;
    wake();
    /* a one-sample buffer played inside the gesture finishes the unlock on older iOS */
    try { var b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.start(0); } catch (e) { /* ignore */ }
    ctx.onstatechange = function () { if (ctx.state === 'running') tickMusic(); };
    nextBar = ctx.currentTime + .15; barIndex = 0;
    timer = setInterval(tickMusic, 300); tickMusic();
  };
  A.mood = function (name) { if (MOODS[name]) mood = name; };
  A.mode = function () { return mode; };
  A.setMode = function (m) {
    mode = m;
    try { localStorage.setItem('sr_sound', m); } catch (e) { /* ignore */ }
    if (musicOut) { musicOut.gain.setTargetAtTime(m === 'all' ? .62 : 0, ctx.currentTime, .2); fxOut.gain.setTargetAtTime(m === 'off' ? 0 : 2, ctx.currentTime, .05); }
    if (m !== 'off') A.unlock();
  };
  A.cycle = function () { var next = mode === 'all' ? 'fx' : (mode === 'fx' ? 'off' : 'all'); A.setMode(next); return next; };
  A.sfx = function (name, delay) {
    if (mode === 'off' || !ctx || !FX[name]) return;
    function go() { try { FX[name](ctx, fxOut, ctx.currentTime + (delay || 0) + .005); } catch (e) { /* a missing sound must never break a question */ } }
    if (ctx.state === 'running') return go();
    /* still waking up (first tap, or back from a lock): play as soon as it is running */
    try { var p = ctx.resume(); if (p && p.then) p.then(function () { if (ctx.state === 'running') go(); }, function () { /* ignore */ }); } catch (e) { /* ignore */ }
  };

  /* One delegated listener gives every button its sound: keys, confidence taps, Check, everything else. */
  A.bind = function (root) {
    /* Safari counts click, touchend and keydown as a user gesture, so unlock on those as well as pointerdown */
    ['click', 'touchend', 'keydown'].forEach(function (t) { root.addEventListener(t, function () { A.unlock(); }, true); });
    root.addEventListener('pointerdown', function (e) {
      A.unlock();
      var b = e.target.closest && e.target.closest('button, .sr-tile, a');
      if (!b || b.disabled || b.classList.contains('sr-snd')) return;
      if (b.classList.contains('sr-pk')) A.sfx('key');
      else if (b.classList.contains('sr-conf-b')) A.sfx('select');
      else if (b.classList.contains('sr-primary')) A.sfx('confirm');
      else A.sfx('tap');
    }, true);
    document.addEventListener('visibilitychange', function () {
      if (!ctx) return;
      if (document.hidden) { try { ctx.suspend(); } catch (e) { /* ignore */ } } else if (started) wake();
    });
    window.addEventListener('pageshow', function () { if (started) wake(); });
    window.addEventListener('focus', function () { if (started) wake(); });
    root.addEventListener('touchstart', function () { if (started && ctx && ctx.state !== 'running') wake(); }, { passive: true, capture: true });
  };
  /* the small corner button */
  A.button = function (h) {
    /* a small icon that stays out of the keypad's way. It spells out the new mode for a moment after each tap. */
    var b = h('button', { class: 'sr-snd', type: 'button' }), shut = 0;
    function words() { return mode === 'all' ? 'Music + effects' : (mode === 'fx' ? 'Effects only' : 'Sound off'); }
    function label(say) {
      b.textContent = '♪' + (say ? ' ' + words() : ''); b.setAttribute('data-mode', mode); b.setAttribute('aria-label', 'Sound: ' + words()); b.title = words();
      b.classList.toggle('say', !!say);
    }
    label(false);
    b.addEventListener('click', function () { A.cycle(); label(true); A.sfx('tap'); clearTimeout(shut); shut = setTimeout(function () { label(false); }, 1600); });
    return b;
  };

  /* ---------- offline render (used by the tests, and to preview the music) ---------- */
  A.render = function (OfflineCtx, seconds, moodName, cb) {
    var rate = 22050, oc = new OfflineCtx(2, Math.floor(seconds * rate), rate);
    var comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(oc.destination);
    var out = oc.createGain(); out.gain.value = .62 * .85; out.connect(comp);
    var bus = musicBus(oc, out);
    var seq = Array.isArray(moodName) ? moodName : null, t = 0.05, i = 0;
    while (t < seconds) { t += scheduleBar(oc, bus, out, t, i, seq ? seq[Math.min(seq.length - 1, Math.floor(t * seq.length / seconds))] : moodName); i++; }
    oc.startRendering().then(function (buf) { cb(buf); });
  };
})();
