/* SATs Reasoning Practice: sound.
 * Everything is synthesised in the browser (Web Audio), so there are no audio files to load or license.
 * Music: slow spacey pads, a low slow arpeggio and a rumbling bass, in D minor at 76 bpm. It is an original piece
 * in the dark, glassy synth style of the 80s film-score sound, not a copy of any track.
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
    calm:   { arp: 1,    arpGain: .5,  cutoff: 620,  pulse: 0,   hat: 0, pad: 1,   bass: 1 },
    tense:  { arp: 1,    arpGain: .7,  cutoff: 900,  pulse: .5,  hat: 0, pad: .9,  bass: 1.15 },
    alert:  { arp: 2,    arpGain: .8,  cutoff: 1300, pulse: 1,   hat: .5, pad: .8, bass: 1.3 },
    flight: { arp: 2,    arpGain: .8,  cutoff: 1500, pulse: 1,   hat: 1, pad: .7,  bass: 1.3 },
    win:    { arp: 1,    arpGain: .6,  cutoff: 1100, pulse: 0,   hat: 0, pad: 1.2, bass: 1 }
  };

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
    return { input: bus, rumble: rg, stop: function () { try { rumble.stop(); } catch (e) { /* already stopped */ } } };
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

  /* one bar of music starting at time t. barIndex counts bars from the start. */
  function scheduleBar(ctx, mb, out, t, barIndex, moodName) {
    var m = MOODS[moodName] || MOODS.calm, ch = CHORDS[Math.floor(barIndex / 2) % 4], first = barIndex % 2 === 0;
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
      scheduleBar(ctx, mb, musicOut, nextBar, barIndex, mood);
      nextBar += BAR; barIndex++;
    }
  }
  A.unlock = function () {
    if (started) { if (ctx && ctx.state === 'suspended') ctx.resume(); return; }
    if (!ctx && !build()) return;
    started = true;
    ctx.resume();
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
    if (mode === 'off' || !ctx || ctx.state !== 'running' || !FX[name]) return;
    try { FX[name](ctx, fxOut, ctx.currentTime + (delay || 0) + .005); } catch (e) { /* a missing sound must never break a question */ }
  };

  /* One delegated listener gives every button its sound: keys, confidence taps, Check, everything else. */
  A.bind = function (root) {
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
      if (document.hidden) ctx.suspend(); else if (started) ctx.resume();
    });
  };
  /* the small corner button */
  A.button = function (h) {
    var b = h('button', { class: 'sr-snd', type: 'button', 'aria-label': 'Sound' });
    function label() { b.textContent = mode === 'all' ? '♪ Music + effects' : (mode === 'fx' ? '♪ Effects only' : '♪ Off'); b.setAttribute('data-mode', mode); }
    label();
    b.addEventListener('click', function () { A.cycle(); label(); A.sfx('tap'); });
    return b;
  };

  /* ---------- offline render (used by the tests, and to preview the music) ---------- */
  A.render = function (OfflineCtx, seconds, moodName, cb) {
    var rate = 22050, oc = new OfflineCtx(2, Math.floor(seconds * rate), rate);
    var comp = oc.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(oc.destination);
    var out = oc.createGain(); out.gain.value = .62 * .85; out.connect(comp);
    var bus = musicBus(oc, out);
    var bars = Math.ceil(seconds / BAR), seq = Array.isArray(moodName) ? moodName : null;
    for (var i = 0; i < bars; i++) scheduleBar(oc, bus, out, i * BAR, i, seq ? seq[Math.min(seq.length - 1, Math.floor(i * seq.length / bars))] : moodName);
    oc.startRendering().then(function (buf) { cb(buf); });
  };
})();
