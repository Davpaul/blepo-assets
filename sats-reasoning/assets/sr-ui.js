/* SATs Reasoning Practice: pictures and answer formats (tick, match, order, fill, sort, draw, explain).
 * Pictures are drawn with hairline SVG so they read like the diagrams in the papers. */
(function () {
  'use strict';
  var SR = window.SR;
  var NS = 'http://www.w3.org/2000/svg';

  function h(tag, attrs) {
    var e = document.createElement(tag), i, c;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    });
    for (i = 2; i < arguments.length; i++) {
      c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) { c.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); continue; }
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return e;
  }
  function s(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]);
    return e;
  }
  function txt(x, y, t, cls, anchor) {
    var e = s('text', { x: x, y: y, class: cls || 'lbl', 'text-anchor': anchor || 'middle' });
    e.textContent = t; return e;
  }
  function svgBox(w, hh, cls, label) {
    return s('svg', { viewBox: '0 0 ' + w + ' ' + hh, class: 'sr-svg ' + (cls || ''), role: 'img', 'aria-label': label || 'Diagram' });
  }
  function rich(str) {
    var frag = document.createDocumentFragment(), re = /(\d+)\/(\d+)/g, last = 0, m;
    str = String(str);
    while ((m = re.exec(str))) {
      frag.appendChild(document.createTextNode(str.slice(last, m.index)));
      frag.appendChild(h('span', { class: 'sr-fr' }, h('span', null, m[1]), h('span', null, m[2])));
      last = m.index + m[0].length;
    }
    frag.appendChild(document.createTextNode(str.slice(last)));
    return frag;
  }

  /* ---------------- pictures ---------------- */
  var P = {};
  P.clock = function (o) {
    var g = svgBox(100, 100, 'sr-clock', 'Clock face');
    g.appendChild(s('circle', { cx: 50, cy: 50, r: 46, class: 'ln' }));
    for (var i = 0; i < 60; i++) {
      var a = i * Math.PI / 30, r1 = i % 5 ? 43 : 40;
      g.appendChild(s('line', { x1: 50 + 46 * Math.sin(a), y1: 50 - 46 * Math.cos(a), x2: 50 + r1 * Math.sin(a), y2: 50 - r1 * Math.cos(a), class: i % 5 ? 'tk' : 'ln' }));
    }
    for (var n = 1; n <= 12; n++) { var b = n * Math.PI / 6; g.appendChild(txt(50 + 33 * Math.sin(b), 50 - 33 * Math.cos(b) + 3.5, String(n), 'lbl sm')); }
    var mA = o.m * Math.PI / 30, hA = ((o.h % 12) + o.m / 60) * Math.PI / 6;
    g.appendChild(s('line', { x1: 50, y1: 50, x2: 50 + 22 * Math.sin(hA), y2: 50 - 22 * Math.cos(hA), class: 'hand' }));
    g.appendChild(s('line', { x1: 50, y1: 50, x2: 50 + 36 * Math.sin(mA), y2: 50 - 36 * Math.cos(mA), class: 'hand thin' }));
    g.appendChild(s('circle', { cx: 50, cy: 50, r: 2, class: 'dot' }));
    return g;
  };
  P.angle = function (o) {
    var g = svgBox(100, 70, 'sr-angle', 'Angle'), rot = o.rot || 0, d = o.deg;
    var vx = 50 + (o.dx || 0), vy = 55;
    var a1 = -rot * Math.PI / 180, a2 = -(rot + d) * Math.PI / 180;
    g.appendChild(s('line', { x1: vx, y1: vy, x2: vx + 40 * Math.cos(a1), y2: vy + 40 * Math.sin(a1), class: 'ln' }));
    g.appendChild(s('line', { x1: vx, y1: vy, x2: vx + 40 * Math.cos(a2), y2: vy + 40 * Math.sin(a2), class: 'ln' }));
    var r = 9, big = d > 180 ? 1 : 0;
    g.appendChild(s('path', { d: 'M' + (vx + r * Math.cos(a1)) + ' ' + (vy + r * Math.sin(a1)) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + (vx + r * Math.cos(a2)) + ' ' + (vy + r * Math.sin(a2)), class: 'acc' }));
    if (o.label) g.appendChild(txt(vx - 14, vy + 4, o.label, 'lbl'));
    return g;
  };
  P.poly = function (o) {
    var pts = o.pts, xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var mx = Math.min.apply(null, xs), Mx = Math.max.apply(null, xs), my = Math.min.apply(null, ys), My = Math.max.apply(null, ys);
    var k = 76 / Math.max(Mx - mx, My - my, 1), W = 100, H = Math.max(40, (My - my) * k + 24);
    var g = svgBox(W, H, 'sr-poly', o.name || 'Shape');
    var ox = (W - (Mx - mx) * k) / 2, oy = 12;
    var P2 = pts.map(function (p) { return [ox + (p[0] - mx) * k, oy + (My - p[1]) * k]; });
    g.appendChild(s('polygon', { points: P2.map(function (p) { return p.join(','); }).join(' '), class: o.fill ? 'shp fill' : 'shp' }));
    if (o.diag && P2.length === 4) {
      g.appendChild(s('line', { x1: P2[0][0], y1: P2[0][1], x2: P2[2][0], y2: P2[2][1], class: 'tk dash' }));
      g.appendChild(s('line', { x1: P2[1][0], y1: P2[1][1], x2: P2[3][0], y2: P2[3][1], class: 'tk dash' }));
    }
    return g;
  };
  /* letters drawn from strokes so line properties are exact */
  var LETTERS = { A: [[[0, 0], [2, 4]], [[2, 4], [4, 0]], [[1, 2], [3, 2]]], E: [[[0, 0], [0, 4]], [[0, 4], [3, 4]], [[0, 2], [2.4, 2]], [[0, 0], [3, 0]]],
    F: [[[0, 0], [0, 4]], [[0, 4], [3, 4]], [[0, 2], [2.4, 2]]], H: [[[0, 0], [0, 4]], [[3, 0], [3, 4]], [[0, 2], [3, 2]]], L: [[[0, 0], [0, 4]], [[0, 0], [3, 0]]],
    T: [[[0, 4], [4, 4]], [[2, 4], [2, 0]]], V: [[[0, 4], [2, 0]], [[2, 0], [4, 4]]], W: [[[0, 4], [1, 0]], [[1, 0], [2, 3]], [[2, 3], [3, 0]], [[3, 0], [4, 4]]],
    Z: [[[0, 4], [4, 4]], [[4, 4], [0, 0]], [[0, 0], [4, 0]]], N: [[[0, 0], [0, 4]], [[0, 4], [3, 0]], [[3, 0], [3, 4]]], K: [[[0, 0], [0, 4]], [[0, 2], [3, 4]], [[0, 2], [3, 0]]],
    I: [[[2, 0], [2, 4]]], X: [[[0, 0], [4, 4]], [[0, 4], [4, 0]]], Y: [[[0, 4], [2, 2]], [[4, 4], [2, 2]], [[2, 2], [2, 0]]], M: [[[0, 0], [0, 4]], [[0, 4], [2, 1.5]], [[2, 1.5], [4, 4]], [[4, 4], [4, 0]]] };
  SR.LETTERS = LETTERS;
  P.letter = function (o) {
    var g = svgBox(60, 70, 'sr-letter', 'Letter ' + o.ch);
    (LETTERS[o.ch] || []).forEach(function (seg) {
      g.appendChild(s('line', { x1: 10 + seg[0][0] * 10, y1: 60 - seg[0][1] * 12.5, x2: 10 + seg[1][0] * 10, y2: 60 - seg[1][1] * 12.5, class: 'ln thick' }));
    });
    return g;
  };
  P.frac = function (o) {
    var g;
    if (o.shape === 'circle') {
      g = svgBox(100, 100, 'sr-frac', 'Circle in ' + o.n + ' equal parts');
      for (var i = 0; i < o.n; i++) {
        var a0 = i / o.n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / o.n * 2 * Math.PI - Math.PI / 2, on = o.cells ? o.cells.indexOf(i) >= 0 : i < o.k;
        g.appendChild(s('path', { d: 'M50 50 L' + (50 + 44 * Math.cos(a0)) + ' ' + (50 + 44 * Math.sin(a0)) + ' A44 44 0 0 1 ' + (50 + 44 * Math.cos(a1)) + ' ' + (50 + 44 * Math.sin(a1)) + ' Z', class: on ? 'cell on' : 'cell' }));
      }
      return g;
    }
    var R = o.rows || 1, C = o.cols || o.n, cw = 90 / C, ch = Math.min(90 / R, 26), H = ch * R + 10;
    g = svgBox(100, H, 'sr-frac', 'Rectangle in ' + (R * C) + ' equal parts');
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      var idx = r * C + c, on2 = o.cells ? o.cells.indexOf(idx) >= 0 : idx < o.k;
      g.appendChild(s('rect', { x: 5 + c * cw, y: 5 + r * ch, width: cw, height: ch, class: on2 ? 'cell on' : 'cell' }));
    }
    return g;
  };
  /* a ruler-like scale. o: min, max, minor, major, value (arrow), unit, marks:[{v,t}] */
  P.scale = function (o) {
    var W = 320, H = 62, x0 = 16, x1 = W - 16, span = o.max - o.min;
    var g = svgBox(W, H, 'sr-scale', 'Scale from ' + o.min + ' to ' + o.max + (o.unit ? ' ' + o.unit : ''));
    var X = function (v) { return x0 + (v - o.min) / span * (x1 - x0); };
    g.appendChild(s('line', { x1: x0, y1: 30, x2: x1, y2: 30, class: 'ln' }));
    var n = Math.round(span / o.minor);
    for (var i = 0; i <= n; i++) {
      var v = o.min + i * o.minor, maj = Math.abs((v - o.min) / o.major - Math.round((v - o.min) / o.major)) < 1e-6;
      g.appendChild(s('line', { x1: X(v), y1: 30, x2: X(v), y2: maj ? 16 : 23, class: maj ? 'ln' : 'tk' }));
      if (maj && !o.hideLabels) g.appendChild(txt(X(v), 46, fmtN(v), 'lbl sm'));
    }
    if (o.unit) g.appendChild(txt(x1, 60, o.unit, 'lbl sm', 'end'));
    if (o.value !== undefined && o.value !== null) g.appendChild(s('path', { d: 'M' + X(o.value) + ' 14 l-5 -9 h10 z', class: 'accf' }));
    (o.marks || []).forEach(function (m) {
      g.appendChild(s('path', { d: 'M' + X(m.v) + ' 14 l-4 -8 h8 z', class: 'accf' }));
      g.appendChild(txt(X(m.v), 4.5, m.t, 'lbl sm'));
    });
    g.X = X; g.x0 = x0; g.x1 = x1;
    return g;
  };
  function fmtN(v) { var r = Math.round(v * 1000) / 1000; return (r < 0 ? '−' + Math.abs(r) : String(r)).replace(/^(\d)(\d{3})$/, '$1,$2'); }
  P.net = function (o) {
    var g = svgBox(o.w * 30 + 10, o.h * 30 + 10, 'sr-net', 'Net of a cube');
    o.cells.forEach(function (c) {
      g.appendChild(s('rect', { x: 5 + c[0] * 30, y: 5 + c[1] * 30, width: 30, height: 30, class: 'cell' }));
      if (c[2] !== undefined) g.appendChild(txt(20 + c[0] * 30, 25 + c[1] * 30, String(c[2]), c[3] ? 'lbl acc' : 'lbl'));
    });
    return g;
  };
  P.protractor = function (o) {
    var g = svgBox(220, 124, 'sr-prot', 'Protractor'), cx = 110, cy = 112, R = 100;
    g.appendChild(s('path', { d: 'M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z', class: 'shp' }));
    for (var d = 0; d <= 180; d += 5) {
      var a = d * Math.PI / 180, r1 = d % 10 ? R - 5 : R - 9;
      g.appendChild(s('line', { x1: cx + R * Math.cos(a), y1: cy - R * Math.sin(a), x2: cx + r1 * Math.cos(a), y2: cy - r1 * Math.sin(a), class: d % 10 ? 'tk' : 'ln' }));
      if (d % 30 === 0) g.appendChild(txt(cx + (R - 20) * Math.cos(a), cy - (R - 20) * Math.sin(a) + 3, String(d), 'lbl xs'));
    }
    g.appendChild(s('line', { x1: cx, y1: cy, x2: cx + R + 6, y2: cy, class: 'ln thick' }));
    if (o.deg !== undefined) {
      var b = o.deg * Math.PI / 180;
      g.appendChild(s('line', { x1: cx, y1: cy, x2: cx + (R + 6) * Math.cos(b), y2: cy - (R + 6) * Math.sin(b), class: 'ln thick acc' }));
    }
    g.cx = cx; g.cy = cy; g.R = R;
    return g;
  };
  P.cuboid = function (o) {
    var g = svgBox(160, 110, 'sr-cuboid', 'Cuboid ' + o.l + ' by ' + o.w + ' by ' + o.h);
    var L = 70, Hh = 50, D = 24;
    var a = [20, 95], b = [20 + L, 95], c = [20 + L, 95 - Hh], d = [20, 95 - Hh];
    var e = [a[0] + D, a[1] - D * 0.6], f = [b[0] + D, b[1] - D * 0.6], gg = [c[0] + D, c[1] - D * 0.6], hh = [d[0] + D, d[1] - D * 0.6];
    [[a, b], [b, c], [c, d], [d, a], [b, f], [f, gg], [gg, c], [d, hh], [hh, gg]].forEach(function (p) { g.appendChild(s('line', { x1: p[0][0], y1: p[0][1], x2: p[1][0], y2: p[1][1], class: 'ln' })); });
    g.appendChild(txt((a[0] + b[0]) / 2, 107, o.l + ' ' + (o.unit || 'cm'), 'lbl sm'));
    g.appendChild(txt(b[0] + D / 2 + 14, b[1] - D * 0.3 + 2, o.w + ' ' + (o.unit || 'cm'), 'lbl sm', 'start'));
    g.appendChild(txt(a[0] - 4, (a[1] + d[1]) / 2 + 3, o.h + ' ' + (o.unit || 'cm'), 'lbl sm', 'end'));
    return g;
  };
  /* a square grid with optional shaded cells and a mirror line (display only) */
  P.grid = function (o) {
    var c = 22, g = svgBox(o.w * c + 4, o.h * c + 4, 'sr-grid', 'Grid');
    drawGrid(g, o, c);
    (o.cells || []).forEach(function (p) { g.appendChild(s('rect', { x: 2 + p[0] * c, y: 2 + (o.h - 1 - p[1]) * c, width: c, height: c, class: 'cell on' })); });
    (o.polys || []).forEach(function (pl) { g.appendChild(s('polygon', { points: pl.map(function (p) { return (2 + p[0] * c) + ',' + (2 + (o.h - p[1]) * c); }).join(' '), class: 'shp fill' })); });
    return g;
  };
  function drawGrid(g, o, c) {
    for (var x = 0; x <= o.w; x++) g.appendChild(s('line', { x1: 2 + x * c, y1: 2, x2: 2 + x * c, y2: 2 + o.h * c, class: 'gr' }));
    for (var y = 0; y <= o.h; y++) g.appendChild(s('line', { x1: 2, y1: 2 + y * c, x2: 2 + o.w * c, y2: 2 + y * c, class: 'gr' }));
    if (o.mirror) {
      var m = o.mirror;
      if (m.axis === 'v') g.appendChild(s('line', { x1: 2 + m.at * c, y1: -2, x2: 2 + m.at * c, y2: 6 + o.h * c, class: 'mirror' }));
      else g.appendChild(s('line', { x1: -2, y1: 2 + (o.h - m.at) * c, x2: 6 + o.w * c, y2: 2 + (o.h - m.at) * c, class: 'mirror' }));
    }
  }
  /* coordinate axes. o: xmin,xmax,ymin,ymax, polys:[{pts,label,cls}], points:[{x,y,t}] */
  P.coord = function (o) {
    var c = 300 / Math.max(o.xmax - o.xmin, o.ymax - o.ymin) * 0.9, W = (o.xmax - o.xmin) * c + 40, H = (o.ymax - o.ymin) * c + 40;
    var g = svgBox(W, H, 'sr-coord', 'Coordinate grid');
    var X = function (x) { return 24 + (x - o.xmin) * c; }, Y = function (y) { return H - 24 - (y - o.ymin) * c; };
    for (var x = o.xmin; x <= o.xmax; x++) g.appendChild(s('line', { x1: X(x), y1: Y(o.ymin), x2: X(x), y2: Y(o.ymax), class: x === 0 ? 'ln' : 'gr' }));
    for (var y = o.ymin; y <= o.ymax; y++) g.appendChild(s('line', { x1: X(o.xmin), y1: Y(y), x2: X(o.xmax), y2: Y(y), class: y === 0 ? 'ln' : 'gr' }));
    var lab = o.labelEvery || 1;
    for (x = o.xmin; x <= o.xmax; x++) if (x % lab === 0) g.appendChild(txt(X(x), Y(Math.max(o.ymin, 0)) + 12, fmtN(x), 'lbl xs'));
    for (y = o.ymin; y <= o.ymax; y++) if (y % lab === 0 && y !== 0) g.appendChild(txt(X(Math.max(o.xmin, 0)) - 5, Y(y) + 3, fmtN(y), 'lbl xs', 'end'));
    g.appendChild(txt(X(o.xmax) + 8, Y(Math.max(o.ymin, 0)) + 4, 'x', 'lbl sm'));
    g.appendChild(txt(X(Math.max(o.xmin, 0)), Y(o.ymax) - 8, 'y', 'lbl sm'));
    (o.polys || []).forEach(function (pl) {
      g.appendChild(s(pl.open ? 'polyline' : 'polygon', { points: pl.pts.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' '), class: pl.cls || 'shp fill' }));
      if (pl.label) { var cx = pl.pts.reduce(function (a, p) { return a + p[0]; }, 0) / pl.pts.length, cy = pl.pts.reduce(function (a, p) { return a + p[1]; }, 0) / pl.pts.length; g.appendChild(txt(X(cx), Y(cy) + 4, pl.label, 'lbl')); }
    });
    (o.points || []).forEach(function (p) { g.appendChild(s('circle', { cx: X(p.x), cy: Y(p.y), r: 3, class: 'dot acc' })); if (p.t) g.appendChild(txt(X(p.x) + 6, Y(p.y) - 6, p.t, 'lbl sm', 'start')); });
    g.X = X; g.Y = Y; g.c = c;
    return g;
  };
  /* written calculation laid out in columns. lines: arrays of cells; a cell is a digit, a sign, '' or {b:'A'} */
  P.column = function (o) {
    var t = h('table', { class: 'sr-column', 'aria-label': 'Written calculation' });
    o.lines.forEach(function (row, i) {
      var tr = h('tr', { class: o.rule && o.rule.indexOf(i) >= 0 ? 'rule' : '' });
      row.forEach(function (c) { tr.appendChild(h('td', null, c && c.b ? h('span', { class: 'sr-blank' }, c.b) : String(c === undefined ? '' : c))); });
      t.appendChild(tr);
    });
    return t;
  };
  P.numline = function (o) { return P.scale(o); };
  SR.pic = function (spec) { return P[spec.kind] ? P[spec.kind](spec) : h('span'); };

  /* ---------------- answer formats ---------------- */
  /* Returns {el, get(), reveal(), lock()} */
  SR.answerUI = function (q, onChange) {
    var f = q.fmt, ch = onChange || function () {};
    return (UI[f] || UI.fill)(q, ch);
  };
  var UI = {};
  function optContent(o) {
    if (typeof o === 'string') return h('span', null, rich(o));
    return h('span', { class: 'sr-optpic' }, o.pic ? SR.pic(o.pic) : null, o.t ? h('span', null, rich(o.t)) : null);
  }
  UI.tick = function (q, ch) {
    var sel = [], box = h('div', { class: 'sr-ticks-opts' + (q.opts.some(function (o) { return o.pic; }) ? ' pics' : '') }), btns = [];
    q.opts.forEach(function (o, i) {
      var b = h('button', { class: 'sr-tick', type: 'button', 'aria-pressed': 'false' }, h('i', { class: 'sr-box' }), optContent(o));
      b.addEventListener('click', function () {
        if (b.disabled) return;
        var k = sel.indexOf(i);
        if (k >= 0) sel.splice(k, 1); else { if (q.pickOne) { sel.length = 0; btns.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); } sel.push(i); }
        b.classList.toggle('on', sel.indexOf(i) >= 0); b.setAttribute('aria-pressed', String(sel.indexOf(i) >= 0));
        ch();
      });
      btns.push(b); box.appendChild(b);
    });
    return { el: box, get: function () { return sel.slice(); }, empty: function () { return !sel.length; },
      reveal: function () { btns.forEach(function (b, i) { var key = q.right.indexOf(i) >= 0, on = sel.indexOf(i) >= 0; if (key) b.classList.add('key'); if (on && !key) b.classList.add('miss'); }); },
      lock: function () { btns.forEach(function (b) { b.disabled = true; }); } };
  };
  UI.match = function (q, ch) {
    var pick = q.key.map(function (k, i) { return q.given && q.given.indexOf(i) >= 0 ? k : -1; }), rows = [], box = h('div', { class: 'sr-match' });
    q.left.forEach(function (l, i) {
      var chips = h('div', { class: 'sr-mchips' }), btns = [];
      q.rightOpts.forEach(function (r, j) {
        var b = h('button', { class: 'sr-chipbtn' + (pick[i] === j ? ' on' : ''), type: 'button' }, optContent(r));
        b.addEventListener('click', function () {
          if (b.disabled || (q.given && q.given.indexOf(i) >= 0)) return;
          pick[i] = pick[i] === j ? -1 : j;
          btns.forEach(function (x, k) { x.classList.toggle('on', pick[i] === k); });
          ch();
        });
        btns.push(b); chips.appendChild(b);
      });
      var row = h('div', { class: 'sr-mrow' + (q.given && q.given.indexOf(i) >= 0 ? ' given' : '') }, h('div', { class: 'sr-mleft' }, optContent(l)), chips);
      rows.push(btns); box.appendChild(row);
    });
    return { el: box, get: function () { return pick.slice(); }, empty: function () { return pick.indexOf(-1) >= 0; },
      reveal: function () { rows.forEach(function (btns, i) { btns.forEach(function (b, j) { if (q.key[i] === j) b.classList.add('key'); else if (pick[i] === j) b.classList.add('miss'); }); }); },
      lock: function () { rows.forEach(function (btns) { btns.forEach(function (b) { b.disabled = true; }); }); } };
  };
  UI.order = function (q, ch) {
    var seq = [], pool = h('div', { class: 'sr-pool' }), line = h('div', { class: 'sr-orderline' }), btns = [], locked = false;
    function draw() {
      line.innerHTML = '';
      seq.forEach(function (i, k) {
        line.appendChild(h('button', { class: 'sr-chipbtn on', type: 'button', onclick: function () { if (locked) return; seq.splice(k, 1); btns[i].classList.remove('used'); draw(); ch(); } }, h('small', null, String(k + 1)), optContent(q.opts[i])));
      });
      if (!seq.length) line.appendChild(h('span', { class: 'sr-sub' }, 'Tap the ' + (q.dir || 'smallest') + ' first'));
    }
    q.opts.forEach(function (o, i) {
      var b = h('button', { class: 'sr-chipbtn', type: 'button' }, optContent(o));
      b.addEventListener('click', function () { if (locked || seq.indexOf(i) >= 0) return; seq.push(i); b.classList.add('used'); draw(); ch(); });
      btns.push(b); pool.appendChild(b);
    });
    draw();
    var box = h('div', { class: 'sr-order' }, h('p', { class: 'sr-label' }, 'Your order'), line, h('p', { class: 'sr-label' }, 'Numbers'), pool);
    return { el: box, get: function () { return seq.slice(); }, empty: function () { return seq.length < q.opts.length; },
      reveal: function () { box.appendChild(h('div', { class: 'sr-orderkey' }, h('p', { class: 'sr-label' }, 'Correct order'), h('div', { class: 'sr-orderline' }, q.key.map(function (i) { return h('span', { class: 'sr-chipbtn key' }, optContent(q.opts[i])); })))); },
      lock: function () { locked = true; btns.forEach(function (b) { b.disabled = true; }); } };
  };
  UI.fill = function (q, ch) {
    var box = h('div', { class: 'sr-fill' }), inputs = [];
    q.blanks.forEach(function (b) {
      var inp;
      if (b.type === 'sym') {
        var val = '', bs = [], wrap = h('div', { class: 'sr-symrow' });
        (b.opts || ['<', '>', '=']).forEach(function (o) {
          var bt = h('button', { class: 'sr-chipbtn sym', type: 'button' }, o);
          bt.addEventListener('click', function () { if (bt.disabled) return; val = o; bs.forEach(function (x) { x.classList.toggle('on', x === bt); }); ch(); });
          bs.push(bt); wrap.appendChild(bt);
        });
        inp = { el: wrap, get value() { return val; }, disable: function () { bs.forEach(function (x) { x.disabled = true; }); } };
      } else {
        var mode = b.type === 'time' || b.type === 'frac' || b.neg ? 'text' : 'decimal';
        var el = h('input', { type: 'text', inputmode: mode, class: 'sr-input sm', autocomplete: 'off', autocapitalize: 'none', 'aria-label': b.label || 'Answer' });
        el.addEventListener('input', ch);
        inp = { el: el, get value() { return el.value; }, disable: function () { el.disabled = true; } };
      }
      inputs.push(inp);
      box.appendChild(h('label', { class: 'sr-blankrow' }, h('span', { class: 'sr-blanklab' }, rich(b.label || '')),
        h('span', { class: 'sr-ans' }, b.prefix ? h('span', { class: 'sr-aff' }, b.prefix) : null, inp.el, b.suffix ? h('span', { class: 'sr-aff' }, b.suffix) : null)));
    });
    return { el: box, get: function () { return inputs.map(function (i) { return i.value; }); }, empty: function () { return inputs.some(function (i) { return !String(i.value).trim(); }); },
      focus: function () { var e = box.querySelector('input'); if (e) e.focus(); },
      reveal: function () {}, lock: function () { inputs.forEach(function (i) { i.disable(); }); } };
  };
  UI.sort = function (q, ch) {
    var m = q.opts.map(function () { return q.cats.map(function () { return false; }); }), cells = [];
    var t = h('table', { class: 'sr-sort' }, h('thead', null, h('tr', null, h('th', null, ''), q.cats.map(function (c) { return h('th', null, rich(c)); }))));
    var tb = h('tbody');
    q.opts.forEach(function (o, i) {
      var tr = h('tr', null, h('th', null, rich(String(o)))), row = [];
      q.cats.forEach(function (c, j) {
        var b = h('button', { class: 'sr-cellbtn', type: 'button', 'aria-label': o + ' is ' + c }, '');
        b.addEventListener('click', function () { if (b.disabled) return; m[i][j] = !m[i][j]; b.classList.toggle('on', m[i][j]); b.textContent = m[i][j] ? '✓' : ''; ch(); });
        row.push(b); tr.appendChild(h('td', null, b));
      });
      cells.push(row); tb.appendChild(tr);
    });
    t.appendChild(tb);
    return { el: h('div', { class: 'sr-sortwrap' }, h('p', { class: 'sr-sub' }, 'Tick every box that is true. A number can go in more than one column, or none.'), t),
      get: function () { return m.map(function (r) { return r.slice(); }); }, empty: function () { return false; },
      reveal: function () { cells.forEach(function (row, i) { row.forEach(function (b, j) { if (q.key[i][j]) b.classList.add('key'); else if (m[i][j]) b.classList.add('miss'); }); }); },
      lock: function () { cells.forEach(function (row) { row.forEach(function (b) { b.disabled = true; }); }); } };
  };
  UI.explain = function (q, ch) {
    var ta = h('textarea', { class: 'sr-work', rows: 3, placeholder: 'Explain in your own words. Use numbers.' }), pick = -1, btns = [];
    ta.addEventListener('input', ch);
    var reasons = h('div', { class: 'sr-choices' });
    q.reasons.forEach(function (r, i) {
      var b = h('button', { class: 'sr-choice', type: 'button' }, rich(r));
      b.addEventListener('click', function () { if (b.disabled) return; if (ta.value.trim().split(/\s+/).length < 5) { ta.focus(); ta.classList.add('want'); return; } pick = i; btns.forEach(function (x, k) { x.classList.toggle('on', k === i); }); ch(); });
      btns.push(b); reasons.appendChild(b);
    });
    var box = h('div', { class: 'sr-explain' }, h('p', { class: 'sr-label' }, 'Write your explanation first'), ta,
      h('p', { class: 'sr-label' }, 'Then pick the reason that matches yours'), reasons);
    return { el: box, get: function () { return { reason: pick, text: ta.value.trim() }; }, empty: function () { return pick < 0 || ta.value.trim().split(/\s+/).length < 5; },
      reveal: function () { btns.forEach(function (b, i) { if (i === q.rightReason) b.classList.add('key'); else if (i === pick) b.classList.add('miss'); }); },
      lock: function () { ta.disabled = true; btns.forEach(function (b) { b.disabled = true; }); } };
  };

  /* ---------------- drawing ---------------- */
  UI.draw = function (q, ch) {
    var d = q.draw;
    return (DRAW[d.mode] || DRAW.cells)(q, d, ch);
  };
  var DRAW = {};
  DRAW.cells = function (q, d, ch) {
    var c = Math.min(30, Math.floor(320 / d.w)), g = svgBox(d.w * c + 4, d.h * c + 4, 'sr-grid live', 'Tap squares to shade them');
    var on = {}, rects = {}, locked = false, given = {};
    (d.given || []).forEach(function (p) { given[p[0] + ',' + p[1]] = 1; });
    for (var x = 0; x < d.w; x++) for (var y = 0; y < d.h; y++) {
      (function (x, y) {
        var k = x + ',' + y, r = s('rect', { x: 2 + x * c, y: 2 + (d.h - 1 - y) * c, width: c, height: c, class: given[k] ? 'cell given' : 'cell tap' });
        if (!given[k] && !(d.region && !d.region(x, y))) r.addEventListener('click', function () { if (locked) return; on[k] = !on[k]; r.classList.toggle('on', !!on[k]); ch(); });
        if (d.region && !d.region(x, y)) r.setAttribute('class', 'cell off');
        rects[k] = r; g.appendChild(r);
      })(x, y);
    }
    drawGrid(g, d, c);
    (d.outline || []).forEach(function (pl) { g.appendChild(s('polygon', { points: pl.map(function (p) { return (2 + p[0] * c) + ',' + (2 + (d.h - p[1]) * c); }).join(' '), class: 'shp' })); });
    var get = function () { return Object.keys(on).filter(function (k) { return on[k]; }); };
    return { el: h('div', { class: 'sr-drawwrap' }, g, h('p', { class: 'sr-sub' }, d.hint || 'Tap a square to shade it. Tap again to clear it.')), get: get, empty: function () { return !get().length; },
      reveal: function () { if (d.key) d.key.forEach(function (p) { var r = rects[p[0] + ',' + p[1]]; if (r) r.classList.add('key'); }); Object.keys(on).forEach(function (k) { if (on[k] && d.key && !d.key.some(function (p) { return p[0] + ',' + p[1] === k; })) rects[k].classList.add('miss'); }); },
      lock: function () { locked = true; } };
  };
  DRAW.points = function (q, d, ch) {
    var g = P.coord(d), pts = [], locked = false, layer = s('g', {}), hit = s('rect', { x: 0, y: 0, width: '100%', height: '100%', class: 'hit' });
    g.insertBefore(hit, g.firstChild); g.appendChild(layer); g.classList.add('live');
    var need = d.need || (d.key ? d.key.length : 1);
    function redraw() {
      layer.innerHTML = '';
      var all = (d.join || []).concat(pts);
      if (all.length > 1) layer.appendChild(s(all.length >= 3 && d.close !== false ? 'polygon' : 'polyline', { points: all.map(function (p) { return g.X(p[0]) + ',' + g.Y(p[1]); }).join(' '), class: 'shp user' }));
      pts.forEach(function (p) { layer.appendChild(s('circle', { cx: g.X(p[0]), cy: g.Y(p[1]), r: 4.5, class: 'dot user' })); });
    }
    g.addEventListener('click', function (e) {
      if (locked) return;
      var pt = g.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var m = g.getScreenCTM(); if (!m) return;
      var p = pt.matrixTransform(m.inverse());
      var x = Math.round((p.x - g.X(0)) / g.c), y = Math.round((g.Y(0) - p.y) / g.c);
      if (x < d.xmin || x > d.xmax || y < d.ymin || y > d.ymax) return;
      var k = pts.findIndex(function (q2) { return q2[0] === x && q2[1] === y; });
      if (k >= 0) pts.splice(k, 1); else if (pts.length < need) pts.push([x, y]);
      redraw(); ch();
    });
    var get = function () { return pts.map(function (p) { return p[0] + ',' + p[1]; }); };
    return { el: h('div', { class: 'sr-drawwrap' }, g, h('p', { class: 'sr-sub' }, d.hint || ('Tap where the corners go. You need ' + need + ' point' + (need === 1 ? '' : 's') + '. Tap a point again to remove it.'))), get: get, empty: function () { return pts.length < need; },
      reveal: function () { if (d.key) { var all = (d.join || []).concat(d.key); layer.appendChild(s('polygon', { points: all.map(function (p) { return g.X(p[0]) + ',' + g.Y(p[1]); }).join(' '), class: 'shp keyline' })); } },
      lock: function () { locked = true; } };
  };
  DRAW.bars = function (q, d, ch) {
    var W = 320, H = 200, ml = 34, mb = 28, pw = W - ml - 10, ph = H - mb - 10, n = d.labels.length, bw = pw / n;
    var g = svgBox(W, H, 'sr-barsvg live', 'Bar chart'), vals = d.labels.map(function (l, i) { return d.given && d.given[i] !== null && d.given[i] !== undefined ? d.given[i] : 0; }), bars = [], locked = false;
    var Y = function (v) { return 10 + ph - v / d.max * ph; };
    for (var v = 0; v <= d.max; v += d.step) {
      g.appendChild(s('line', { x1: ml, y1: Y(v), x2: ml + pw, y2: Y(v), class: v === 0 ? 'ln' : 'gr' }));
      if (v % (d.labelStep || d.step) === 0) g.appendChild(txt(ml - 5, Y(v) + 3, String(v), 'lbl xs', 'end'));
    }
    d.labels.forEach(function (l, i) {
      var fixed = d.given && d.given[i] !== null && d.given[i] !== undefined;
      var r = s('rect', { x: ml + i * bw + bw * 0.2, width: bw * 0.6, class: fixed ? 'bar given' : 'bar' });
      bars.push(r); g.appendChild(r);
      g.appendChild(txt(ml + i * bw + bw / 2, H - 12, l, 'lbl xs'));
      if (!fixed) {
        var hitR = s('rect', { x: ml + i * bw, y: 0, width: bw, height: 10 + ph, class: 'hit' });
        hitR.addEventListener('click', function (e) {
          if (locked) return;
          var pt = g.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(g.getScreenCTM().inverse());
          var val = Math.round(((10 + ph - p.y) / ph * d.max) / d.step) * d.step;
          vals[i] = Math.max(0, Math.min(d.max, val)); place(i); ch();
        });
        g.appendChild(hitR);
      }
    });
    function place(i) { bars[i].setAttribute('y', Y(vals[i])); bars[i].setAttribute('height', Math.max(0, Y(0) - Y(vals[i]))); }
    vals.forEach(function (v, i) { place(i); });
    return { el: h('div', { class: 'sr-drawwrap' }, g, h('p', { class: 'sr-sub' }, 'Tap a column at the height you want. Each line is ' + d.step + '.')), get: function () { return vals.slice(); }, empty: function () { return false; },
      reveal: function () { d.key.forEach(function (v, i) { g.appendChild(s('line', { x1: ml + i * bw + bw * 0.12, x2: ml + i * bw + bw * 0.88, y1: Y(v), y2: Y(v), class: 'keyline' })); }); },
      lock: function () { locked = true; } };
  };
  DRAW.mark = function (q, d, ch) {
    var g = P.scale(d), val = null, locked = false, mk = s('g', {});
    g.classList.add('live');
    g.appendChild(s('rect', { x: 0, y: 0, width: '100%', height: '100%', class: 'hit' }));
    g.appendChild(mk);
    g.addEventListener('click', function (e) {
      if (locked) return;
      var pt = g.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(g.getScreenCTM().inverse());
      var res = d.snap || d.minor / 2, v = d.min + (p.x - g.x0) / (g.x1 - g.x0) * (d.max - d.min);
      val = Math.max(d.min, Math.min(d.max, Math.round(v / res) * res));
      val = Math.round(val * 1000) / 1000;
      mk.innerHTML = ''; mk.appendChild(s('line', { x1: g.X(val), x2: g.X(val), y1: 8, y2: 34, class: 'ln thick acc' }));
      ch();
    });
    return { el: h('div', { class: 'sr-drawwrap' }, g, h('p', { class: 'sr-sub' }, 'Tap the scale to mark it. Tap again to move the mark.')), get: function () { return val; }, empty: function () { return val === null; },
      reveal: function () { g.appendChild(s('path', { d: 'M' + g.X(d.key) + ' 36 l-5 9 h10 z', class: 'accf' })); }, lock: function () { locked = true; } };
  };
  DRAW.sectors = function (q, d, ch) {
    var g = svgBox(200, 200, 'sr-frac live', 'Circle in ' + d.n + ' equal parts'), on = {}, locked = false, paths = [];
    for (var i = 0; i < d.n; i++) {
      (function (i) {
        var a0 = i / d.n * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / d.n * 2 * Math.PI - Math.PI / 2, given = d.given && d.given.indexOf(i) >= 0;
        var p = s('path', { d: 'M100 100 L' + (100 + 90 * Math.cos(a0)) + ' ' + (100 + 90 * Math.sin(a0)) + ' A90 90 0 0 1 ' + (100 + 90 * Math.cos(a1)) + ' ' + (100 + 90 * Math.sin(a1)) + ' Z', class: given ? 'cell given' : 'cell tap' });
        if (!given) p.addEventListener('click', function () { if (locked) return; on[i] = !on[i]; p.classList.toggle('on', !!on[i]); ch(); });
        paths.push(p); g.appendChild(p);
      })(i);
    }
    (d.labels || []).forEach(function (l) { g.appendChild(txt(100 + 55 * Math.cos(l.a), 100 + 55 * Math.sin(l.a) + 4, l.t, 'lbl sm')); });
    var get = function () { return Object.keys(on).filter(function (k) { return on[k]; }); };
    return { el: h('div', { class: 'sr-drawwrap' }, g, h('p', { class: 'sr-sub' }, d.hint || 'Tap the parts to shade them.')), get: get, empty: function () { return !get().length; }, reveal: function () {}, lock: function () { locked = true; } };
  };
  DRAW.ray = function (q, d, ch) {
    var g = P.protractor({}), val = null, locked = false, mk = s('g', {});
    g.classList.add('live'); g.appendChild(s('rect', { x: 0, y: 0, width: '100%', height: '100%', class: 'hit' })); g.appendChild(mk);
    g.addEventListener('click', function (e) {
      if (locked) return;
      var pt = g.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; var p = pt.matrixTransform(g.getScreenCTM().inverse());
      var a = Math.atan2(g.cy - p.y, p.x - g.cx) * 180 / Math.PI;
      if (a < 0) a = a < -90 ? 180 : 0;
      val = Math.round(a);
      mk.innerHTML = '';
      var b = val * Math.PI / 180;
      mk.appendChild(s('line', { x1: g.cx, y1: g.cy, x2: g.cx + (g.R + 6) * Math.cos(b), y2: g.cy - (g.R + 6) * Math.sin(b), class: 'ln thick acc' }));
      ch();
    });
    return { el: h('div', { class: 'sr-drawwrap' }, g, h('p', { class: 'sr-sub' }, 'Tap the edge of the protractor to draw the line. Read the scale carefully.')), get: function () { return val; }, empty: function () { return val === null; },
      reveal: function () { var b = d.key * Math.PI / 180; g.appendChild(s('line', { x1: g.cx, y1: g.cy, x2: g.cx + (g.R + 6) * Math.cos(b), y2: g.cy - (g.R + 6) * Math.sin(b), class: 'keyline' })); }, lock: function () { locked = true; } };
  };

  SR.ui = { h: h, s: s, rich: rich, pic: SR.pic };
})();
