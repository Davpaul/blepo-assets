/* SATs Reasoning Practice: the space layer.
 * A star field with desaturated film grain behind everything, glassy shock waves on every tap, "rope" borders that
 * drift slightly out of square, a gentle push on floating elements, and the frame transition: the red border
 * shrinks to a block cursor, blinks, types where he is going, then opens out again.
 * Motion is slow at first and quickens as his level rises. Everything stops for reduced motion. */
(function () {
  'use strict';
  var SR = window.SR, fx = SR.fx = {};
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  fx.calm = calm;
  fx.speed = 1.3;
  /* level 1 is slowest; by level 15 motion runs at about half the time */
  fx.setLevel = function (level) { fx.speed = Math.max(0.5, 1.3 - 0.055 * Math.max(0, (level || 1) - 1)); };
  fx.d = function (ms) { return calm ? 0 : Math.round(ms * fx.speed); };
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  fx.wait = function (ms) { return wait(fx.d(ms)); };

  /* ---------------- star field, grain and shock waves ---------------- */
  var cv, ctx, W = 0, H = 0, stars = [], tiles = [], waves = [], running = false, last = 0, host;
  function makeTiles() {
    for (var k = 0; k < 4; k++) {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d'), img = x.createImageData(128, 128), d = img.data;
      for (var i = 0; i < d.length; i += 4) { var v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      x.putImageData(img, 0, 0);
      tiles.push(c);
    }
  }
  function makeStars() {
    stars = [];
    var n = Math.round(W * H / 2600);
    for (var i = 0; i < n; i++) {
      var z = Math.random();
      stars.push({ x: Math.random() * W, y: Math.random() * H, z: z, r: z > 0.93 ? 1.3 : (z > 0.6 ? 0.9 : 0.6), tw: Math.random() * 6.28, dx: 0, dy: 0 });
    }
  }
  function size() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W; cv.height = H;
    makeStars();
  }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (now - last < 33) return;
    var dt = Math.min(100, now - last); last = now;
    draw(now, dt);
  }
  function draw(now, dt) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    /* a faint haze, grey with the slightest warmth */
    var g = ctx.createRadialGradient(W * 0.75, H * 0.2, 10, W * 0.75, H * 0.2, Math.max(W, H) * 0.8);
    g.addColorStop(0, 'rgba(70,64,64,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    /* stars drift slowly, nearer ones faster; waves push them as they pass */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!calm) { s.x -= dt * 0.004 * (0.3 + s.z); if (s.x < -2) s.x = W + 2; }
      var ox = 0, oy = 0;
      for (var k = 0; k < waves.length; k++) {
        var w = waves[k], vx = s.x - w.x, vy = s.y - w.y, dist = Math.sqrt(vx * vx + vy * vy) || 1, band = dist - w.r;
        if (band > -40 && band < 10) { var f = Math.exp(-(band * band) / 240) * w.a * 7; ox += vx / dist * f; oy += vy / dist * f; }
      }
      var a = 0.35 + 0.5 * s.z + (calm ? 0 : 0.15 * Math.sin(now * 0.0016 + s.tw));
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.fillStyle = '#e8e8e8';
      ctx.fillRect(s.x + ox, s.y + oy, s.r, s.r);
    }
    /* desaturated grain over everything */
    var t = tiles[(Math.random() * tiles.length) | 0], px = (Math.random() * 128) | 0, py = (Math.random() * 128) | 0;
    ctx.globalAlpha = 0.075;
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = ctx.createPattern(t, 'repeat');
    ctx.save(); ctx.translate(-px, -py); ctx.fillRect(px, py, W, H); ctx.restore();
    /* shock waves: a thin glassy ring, a soft refraction band, and the grain stirred up inside it */
    ctx.globalCompositeOperation = 'source-over';
    for (var j = waves.length - 1; j >= 0; j--) {
      var wv = waves[j], k2 = (now - wv.t0) / wv.dur;
      if (k2 >= 1) { waves.splice(j, 1); continue; }
      var e = 1 - Math.pow(1 - k2, 3);
      wv.r = e * wv.max; wv.a = 1 - k2;
      /* the grain is stirred up in a narrow band just behind the front */
      ctx.save();
      ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(0, wv.r + 1), 0, 6.2832); ctx.arc(wv.x, wv.y, Math.max(0, wv.r - 9), 0, 6.2832, true); ctx.clip();
      ctx.globalAlpha = 0.12 * wv.a; ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = ctx.createPattern(tiles[(j + 1) % tiles.length], 'repeat'); ctx.fillRect(0, 0, W, H);
      ctx.restore();
      /* a thin glassy edge: one bright hairline with a faint echo inside it */
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#fff';
      ctx.globalAlpha = 0.05 * wv.a; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(0, wv.r - 3), 0, 6.2832); ctx.stroke();
      ctx.globalAlpha = 0.5 * wv.a; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(0, wv.r), 0, 6.2832); ctx.stroke();
      ctx.globalAlpha = 0.14 * wv.a; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(0, wv.r - 9), 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  fx.init = function (root) {
    host = root;
    if (cv || !root.classList.contains('sr-full')) return;
    cv = document.createElement('canvas'); cv.className = 'sr-space-bg'; cv.setAttribute('aria-hidden', 'true');
    ctx = cv.getContext('2d');
    root.parentNode.insertBefore(cv, root);
    makeTiles(); size();
    window.addEventListener('resize', size);
    frameEl = document.createElement('div'); frameEl.className = 'sr-frame'; frameEl.setAttribute('aria-hidden', 'true');
    root.parentNode.insertBefore(frameEl, root.nextSibling);
    if (calm) { draw(0, 0); return; }
    running = true; requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false; else if (!running) { running = true; last = 0; requestAnimationFrame(frame); }
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen' && e.target.closest && e.target.closest('.sr-inkable, .sr-notebook')) return;
      fx.ripple(e.clientX, e.clientY);
      fx.push(e.clientX, e.clientY);
    }, true);
  };
  fx.ripple = function (x, y) {
    if (calm || !cv) return;
    waves.push({ x: x, y: y, t0: performance.now(), dur: 1400, max: Math.max(W, H) * 0.75, r: 0, a: 1 });
    if (waves.length > 4) waves.shift();
  };

  /* ---------------- weightless elements ---------------- */
  /* elements that stay get nudged away from the tap, then drift back */
  fx.push = function (x, y) {
    if (calm || !host) return;
    Array.prototype.forEach.call(document.querySelectorAll('.sr-float'), function (el) {
      var r = el.getBoundingClientRect(); if (!r.width) return;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, vx = cx - x, vy = cy - y, dist = Math.sqrt(vx * vx + vy * vy) || 1;
      if (dist > 700) return;
      var f = 9 * Math.exp(-dist / 260), delay = dist / 1.1;
      el.animate([{ translate: '0 0' }, { translate: (vx / dist * f).toFixed(1) + 'px ' + (vy / dist * f).toFixed(1) + 'px' }, { translate: '0 0' }],
        { duration: 1500, delay: delay, easing: 'cubic-bezier(.2,.7,.3,1)' });
    });
  };
  /* elements that go get pushed out along the wave and fade away */
  fx.leave = function (x, y) {
    if (calm || !host || !host.firstChild) return Promise.resolve();
    if (x === undefined) { x = window.innerWidth / 2; y = window.innerHeight / 2; }
    var longest = 0;
    Array.prototype.forEach.call(host.querySelectorAll('.sr-wrap > *'), function (el) {
      var r = el.getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > window.innerHeight) { el.style.opacity = 0; return; }
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2, vx = cx - x, vy = cy - y, dist = Math.sqrt(vx * vx + vy * vy) || 1;
      var delay = dist / 2.2, dur = fx.d(520), f = 40 + 30 * Math.random();
      longest = Math.max(longest, delay + dur);
      el.animate([{ translate: '0 0', opacity: 1, filter: 'blur(0)' }, { translate: (vx / dist * f).toFixed(1) + 'px ' + (vy / dist * f).toFixed(1) + 'px', opacity: 0, filter: 'blur(6px)' }],
        { duration: dur, delay: delay, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' });
    });
    return wait(Math.min(900, longest));
  };
  /* new content opens out from a point: nearer elements first */
  fx.enter = function (node, x, y) {
    if (calm) return;
    var kids = node.querySelectorAll(':scope > *');
    if (x === undefined) { x = window.innerWidth / 2; y = window.innerHeight * 0.4; }
    Array.prototype.forEach.call(kids, function (el, i) {
      var r = el.getBoundingClientRect(), cy = r.top + Math.min(r.height, 200) / 2, dist = Math.abs(cy - y) + i * 8;
      el.animate([{ opacity: 0, transform: 'scale(.94)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: fx.d(560), delay: fx.d(dist / 3), easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    });
  };

  /* rope borders: a hairline square whose corners and edges drift a pixel or two, like a rope floating in space */
  var ropes = [], ropeLoop = false;
  fx.rope = function (el, opts) {
    opts = opts || {};
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'sr-rope' + (opts.red ? ' red' : '')); svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(path); el.appendChild(svg); el.classList.add('sr-roped');
    var R = { el: el, svg: svg, path: path, w: 0, h: 0, seed: Math.random() * 100, amp: opts.amp || 1.6 };
    function measure() { R.w = el.offsetWidth; R.h = el.offsetHeight; svg.setAttribute('viewBox', '-4 -4 ' + (R.w + 8) + ' ' + (R.h + 8)); ropePath(R, performance.now()); }
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(el);
    ropes.push(R);
    ropePath(R, 0);
    if (!ropeLoop && !calm) { ropeLoop = true; requestAnimationFrame(ropeTick); }
    return el;
  };
  function ropePath(R, t) {
    var w = R.w, hh = R.h, A = R.amp, s = R.seed;
    function o(i, k) { return A * Math.sin(t * (0.00045 + 0.00011 * ((i * 7 + k) % 5)) + s + i * 1.7 + k * 2.3); }
    var pts = [[0, 0], [w, 0], [w, hh], [0, hh]].map(function (p, i) { return [p[0] + o(i, 0), p[1] + o(i, 1)]; });
    var d = 'M' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2);
    for (var i = 0; i < 4; i++) {
      var a = pts[i], b = pts[(i + 1) % 4], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var bow = (A * 1.6 + len * 0.004) * Math.sin(t * 0.0006 + s * 3 + i * 2.1), nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
      d += ' Q' + (mx + nx * bow).toFixed(2) + ' ' + (my + ny * bow).toFixed(2) + ' ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2);
    }
    R.path.setAttribute('d', d + 'Z');
  }
  var ropeLast = 0;
  function ropeTick(now) {
    ropes = ropes.filter(function (R) { return R.el.isConnected; });
    if (!ropes.length) { ropeLoop = false; return; }
    requestAnimationFrame(ropeTick);
    if (now - ropeLast < 40) return;
    ropeLast = now;
    ropes.forEach(function (R) { ropePath(R, now); });
  }

  /* ---------------- the frame transition ---------------- */
  var frameEl = null;
  fx.frame = function (label) {
    if (calm || !frameEl) return Promise.resolve();
    var vw = window.innerWidth, vh = window.innerHeight, m = 10;
    var full = { left: m + 'px', top: m + 'px', width: (vw - 2 * m) + 'px', height: (vh - 2 * m) + 'px' };
    var bw = 11, bh = 20, box = { left: (vw / 2 - bw / 2) + 'px', top: (vh / 2 - bh / 2) + 'px', width: bw + 'px', height: bh + 'px' };
    var line = document.createElement('div'); line.className = 'sr-frameline';
    var txt = document.createElement('span'), cur = document.createElement('span');
    cur.className = 'sr-framecur'; line.appendChild(txt); line.appendChild(cur);
    document.body.appendChild(line);
    frameEl.classList.add('busy');
    var shrink = frameEl.animate([Object.assign({ background: 'rgba(225,6,0,0)' }, full), Object.assign({ background: 'rgba(225,6,0,1)' }, box)],
      { duration: fx.d(480), easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    return shrink.finished.then(function () {
      frameEl.style.opacity = 0; line.style.opacity = 1;
      return wait(fx.d(80));
    }).then(function () {
      cur.classList.add('blink');
      return wait(fx.d(440));
    }).then(function () {
      cur.classList.remove('blink');
      return new Promise(function (res) {
        var i = 0, step = Math.max(14, fx.d(30));
        (function go() { i++; txt.textContent = label.slice(0, i); if (i < label.length) setTimeout(go, step); else res(); })();
      });
    }).then(function () { return wait(fx.d(240)); }).then(function () {
      var r = cur.getBoundingClientRect();
      var from = { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' };
      frameEl.style.opacity = 1;
      line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fx.d(260), fill: 'forwards' });
      var grow = frameEl.animate([Object.assign({ background: 'rgba(225,6,0,1)' }, from), Object.assign({ background: 'rgba(225,6,0,0)' }, full)],
        { duration: fx.d(520), easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
      shrink.cancel();
      return grow.finished.then(function () { grow.cancel(); frameEl.classList.remove('busy'); line.remove(); });
    });
  };
})();
