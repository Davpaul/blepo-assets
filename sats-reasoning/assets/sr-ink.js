/* SATs Reasoning Practice: pencil and notebook.
 * On the question screen an Apple Pencil writes straight onto the page, like jotting on the paper. Fingers still
 * tap and scroll as normal, and the Pencil still writes into answer boxes (iPad Scribble).
 * The notebook is a sheet of working-out paper for pen or finger. It shrinks into a thumbnail in the corner so
 * he can read the question and type his answer, then opens again with a tap. */
(function () {
  'use strict';
  var SR = window.SR, ink = SR.ink = {};
  var INK = '#f2f2f2', RED = '#e10600';
  /* the Pencil still presses buttons, taps grid squares and writes into answer boxes; it only inks on bare page */
  function isField(el) { return !!(el && el.closest && el.closest('input, textarea, select, button, a, label, summary, .sr-svg.live, .sr-inktools, [contenteditable="true"]')); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  /* ---------- a drawing surface: strokes kept as points so they can be redrawn, undone and resized ---------- */
  function Surface(canvas, opts) {
    var S = { canvas: canvas, strokes: [], cur: null, opts: opts || {} };
    var ctx = canvas.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    S.size = function (w, h) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      S.redraw();
    };
    function seg(s, a, b) {
      ctx.strokeStyle = s.col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = s.w * (0.55 + (b[2] || 0.5) * 0.9) * dpr;
      ctx.beginPath(); ctx.moveTo(a[0] * dpr, a[1] * dpr); ctx.lineTo(b[0] * dpr, b[1] * dpr); ctx.stroke();
    }
    S.redraw = function () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      S.strokes.forEach(function (s) {
        if (s.pts.length === 1) { var p = s.pts[0]; ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(p[0] * dpr, p[1] * dpr, s.w * dpr / 1.4, 0, 6.3); ctx.fill(); }
        for (var i = 1; i < s.pts.length; i++) seg(s, s.pts[i - 1], s.pts[i]);
      });
    };
    S.begin = function (x, y, p, col) { S.cur = { col: col || INK, w: S.opts.w || 2.2, pts: [[x, y, p]] }; S.strokes.push(S.cur); S.redraw(); };
    S.move = function (x, y, p) { if (!S.cur) return; var last = S.cur.pts[S.cur.pts.length - 1]; if (Math.abs(last[0] - x) + Math.abs(last[1] - y) < 0.8) return; S.cur.pts.push([x, y, p]); seg(S.cur, last, [x, y, p]); };
    S.end = function () { S.cur = null; if (S.opts.onChange) S.opts.onChange(); };
    S.undo = function () { S.strokes.pop(); S.redraw(); if (S.opts.onChange) S.opts.onChange(); };
    /* stroke eraser: drops any stroke with a point within r of (x, y) */
    S.erase = function (x, y, r) {
      var n = S.strokes.length;
      S.strokes = S.strokes.filter(function (s) {
        for (var i = 0; i < s.pts.length; i++) { var dx = s.pts[i][0] - x, dy = s.pts[i][1] - y; if (dx * dx + dy * dy < r * r) return false; }
        for (var j = 1; j < s.pts.length; j++) { var a = s.pts[j - 1], b = s.pts[j], mx = (a[0] + b[0]) / 2 - x, my = (a[1] + b[1]) / 2 - y; if (mx * mx + my * my < r * r) return false; }
        return true;
      });
      if (S.strokes.length !== n) { S.redraw(); if (S.opts.onChange) S.opts.onChange(); }
    };
    S.clear = function () { S.strokes = []; S.redraw(); if (S.opts.onChange) S.opts.onChange(); };
    return S;
  }
  ink.Surface = Surface;

  /* ---------- Pencil ink across the whole question ---------- */
  var page = null;
  ink.attach = function (node) {
    ink.detach();
    var cv = el('canvas', 'sr-inklayer'); cv.setAttribute('aria-hidden', 'true');
    var tools = el('div', 'sr-inktools'), clr = el('button', 'sr-link', 'Clear ink'), und = el('button', 'sr-link', 'Undo');
    clr.type = und.type = 'button';
    tools.appendChild(und); tools.appendChild(clr);
    node.appendChild(cv); node.appendChild(tools);
    var surf = Surface(cv, { w: 1.8, onChange: function () { tools.classList.toggle('on', surf.strokes.length > 0); } });
    function fit() { surf.size(node.scrollWidth, node.scrollHeight); }
    fit();
    var ro = window.ResizeObserver ? new ResizeObserver(fit) : null; if (ro) ro.observe(node);
    clr.addEventListener('click', function () { surf.clear(); });
    und.addEventListener('click', function () { surf.undo(); });
    var penId = null;
    function pos(e) { var r = node.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pressure || 0.5]; }
    function down(e) {
      if (e.pointerType !== 'pen' || isField(e.target)) return;
      e.preventDefault();
      penId = e.pointerId;
      try { node.setPointerCapture(e.pointerId); } catch (x) { /* older Safari */ }
      var p = pos(e); surf.begin(p[0], p[1], p[2]);
    }
    function move(e) { if (e.pointerId !== penId) return; e.preventDefault(); var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; list.forEach(function (ce) { var p = pos(ce); surf.move(p[0], p[1], p[2]); }); }
    function up(e) { if (e.pointerId !== penId) return; penId = null; surf.end(); }
    /* stop the page scrolling under the Pencil, but not under a finger */
    function touch(e) { var t = e.touches && e.touches[0]; if (t && t.touchType === 'stylus' && !isField(e.target)) e.preventDefault(); }
    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    node.addEventListener('touchstart', touch, { passive: false });
    node.addEventListener('touchmove', touch, { passive: false });
    node.classList.add('sr-inkable');
    page = { node: node, surf: surf, off: function () {
      if (ro) ro.disconnect();
      node.removeEventListener('pointerdown', down); node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up);
      node.removeEventListener('touchstart', touch); node.removeEventListener('touchmove', touch);
    } };
    return page;
  };
  ink.detach = function () { if (page) { page.off(); page = null; } };
  ink.used = function () { return !!(page && page.surf.strokes.length) || !!(book && book.surf.strokes.length); };

  /* ---------- the notebook ---------- */
  var book = null, host = null;
  ink.init = function (root) { host = root; };
  ink.notebookButton = function () {
    var b = el('button', 'sr-btn sr-nbtn', 'Notebook'); b.type = 'button';
    b.addEventListener('click', function () { ink.open(b); });
    return b;
  };
  function build() {
    var wrap = el('div', 'sr-notebook'), pad = el('div', 'sr-nb-paper'), cv = el('canvas', 'sr-nb-canvas');
    var bar = el('div', 'sr-nb-bar'), title = el('span', 'sr-label', 'Working out');
    var und = el('button', 'sr-link', 'Undo'), clr = el('button', 'sr-link', 'New page'), bk = el('button', 'sr-link', 'Back page'), fw = el('button', 'sr-link', 'Next page'), pg = el('span', 'sr-nb-pg', 'Page 1'), ers = el('button', 'sr-link', 'Eraser'), pen = el('button', 'sr-link on', 'White'), red = el('button', 'sr-link', 'Red'), fix = el('button', 'sr-link sr-nb-fix', 'Reset pen'), shrink = el('button', 'sr-btn sr-primary', 'Shrink');
    [und, clr, bk, fw, ers, pen, red, fix, shrink].forEach(function (x) { x.type = 'button'; });
    var tools = el('span', 'sr-nb-tools'); [pen, red, ers, und, bk, pg, fw, clr, fix].forEach(function (x) { tools.appendChild(x); });
    bar.appendChild(title); bar.appendChild(tools); bar.appendChild(shrink);
    pad.appendChild(cv); wrap.appendChild(bar); wrap.appendChild(pad); wrap.appendChild(el('span', 'sr-nb-tag', 'Notes'));
    wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-label', 'Working-out notebook');
    var surf = Surface(cv, { w: 2.4 }), col = INK, id = null, erasing = false;
    function setTool(t) { erasing = t === 'e'; ers.classList.toggle('on', erasing); pen.classList.toggle('on', t === 'w'); red.classList.toggle('on', t === 'r'); cv.classList.toggle('erasing', erasing); }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === 'pen' ? (e.pressure || 0.5) : 0.5]; }
    /* one stroke at a time. A second touch (a resting palm, a thumb) no longer steals the stroke in progress,
       and for a moment after the Pencil touches the paper, finger touches are treated as the palm and ignored. */
    var penAt = -1e9, idType = '', lastAt = 0;
    cv.addEventListener('pointerdown', function (e) {
      if (wrap.classList.contains('mini')) return;
      e.preventDefault();
      var now = Date.now();
      sizeIfNeeded();
      /* a stroke whose finger-up never arrived (iPadOS can swallow it) would block every later touch: drop it */
      if (e.pointerType === 'pen') penAt = now;
      else if (e.pointerType === 'touch' && now - penAt < 2500) return;
      if (id !== null && now - lastAt > 700) { var stuck = id; id = null; surf.end(); try { cv.releasePointerCapture(stuck); } catch (x) { /* gone */ } }
      if (id !== null) {
        if (e.pointerType !== 'pen') return;
        var palm = idType === 'touch' && !erasing; up({ pointerId: id });
        if (palm) { surf.strokes.pop(); surf.redraw(); }   /* the palm got there first: drop its mark */
      }
      idType = e.pointerType; lastAt = now;
      id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) { /* ignore */ }
      var p = pos(e); if (erasing) surf.erase(p[0], p[1], 16); else surf.begin(p[0], p[1], p[2], col);
    });
    cv.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; lastAt = Date.now(); if (e.pointerType === 'pen') penAt = lastAt; var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; list.forEach(function (ce) { var p = pos(ce); if (erasing) surf.erase(p[0], p[1], 16); else surf.move(p[0], p[1], p[2]); }); });
    function up(e) { if (e.pointerId !== id) return; id = null; if (!erasing) surf.end(); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    /* the paper must match its box, or strokes land in the wrong place or not at all */
    function sizeIfNeeded() { var r = pad.getBoundingClientRect(); if (r.width && r.height && (Math.abs(cv.clientWidth - r.width) > 2 || Math.abs(cv.clientHeight - r.height) > 2)) { surf.size(r.width, r.height); } }
    /* Reset pen: forget any half-finished stroke and the Pencil's palm guard, and re-fit the paper. The writing stays. */
    function resetPen() {
      if (id !== null) { try { cv.releasePointerCapture(id); } catch (x) { /* gone */ } }
      id = null; idType = ''; penAt = -1e9; lastAt = 0; surf.cur = null;
      var r = pad.getBoundingClientRect(); if (r.width && r.height) surf.size(r.width, r.height); else surf.redraw();
      fix.textContent = 'Pen reset'; setTimeout(function () { fix.textContent = 'Reset pen'; }, 1400);
    }
    fix.addEventListener('click', resetPen);
    und.addEventListener('click', function () { surf.undo(); });
    /* pages: New page keeps the old one, Back page and Next page flip between them */
    var pages = [[]], at = 0;
    function show() {
      surf.strokes = pages[at]; surf.redraw();
      pg.textContent = 'Page ' + (at + 1) + (pages.length > 1 ? ' of ' + pages.length : '');
      bk.disabled = at === 0; fw.disabled = at === pages.length - 1;
    }
    function flip(to) { pages[at] = surf.strokes; at = to; show(); }
    bk.addEventListener('click', function () { if (at > 0) flip(at - 1); });
    fw.addEventListener('click', function () { if (at < pages.length - 1) flip(at + 1); });
    clr.addEventListener('click', function () {
      pages[at] = surf.strokes;
      if (!surf.strokes.length) return;                     /* a blank page is already a new page */
      pages.splice(at + 1, 0, []); at++; col = INK; setTool('w'); show();
    });
    show();
    pen.addEventListener('click', function () { col = INK; setTool('w'); });
    ers.addEventListener('click', function () { setTool('e'); });
    red.addEventListener('click', function () { col = RED; setTool('r'); });
    shrink.addEventListener('click', function () { ink.shrink(); });
    wrap.addEventListener('click', function (e) { if (wrap.classList.contains('mini')) { e.stopPropagation(); ink.grow(); } }, true);
    document.body.appendChild(wrap);
    return { wrap: wrap, cv: cv, pad: pad, surf: surf, resetPen: resetPen, state: function () { return { id: id, w: cv.clientWidth, h: cv.clientHeight }; }, reset: function () { pages = [[]]; at = 0; surf.strokes = pages[0]; show(); } };
  }
  function sizeBook() {
    var r = book.pad.getBoundingClientRect();
    if (r.width && r.height && (Math.abs(r.width - (book.w || 0)) > 2 || Math.abs(r.height - (book.h || 0)) > 2)) { book.w = r.width; book.h = r.height; book.surf.size(r.width, r.height); }
  }
  function speed() { return SR.fx && !SR.fx.calm ? SR.fx.speed : 0; }
  /* keep the paper the right size when the screen turns or the window changes */
  window.addEventListener('resize', function () { if (book && book.wrap.classList.contains('open') && !book.wrap.classList.contains('mini')) sizeBook(); });
  ink.open = function (from) {
    if (!book) book = build();
    var w = book.wrap; w.classList.remove('mini'); w.classList.add('open'); document.body.classList.remove('sr-nbmini');
    sizeBook();
    var r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    if (r && speed()) {
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      w.animate([{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(150% at ' + x + 'px ' + y + 'px)' }], { duration: 560 * speed(), easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  };
  /* shrink: the whole page, ink and all, scales down into a thumbnail in the corner. Tap it to bring it back. */
  ink.shrink = function () {
    if (!book) return;
    book.wrap.style.setProperty('--nb-d', Math.round(520 * speed()) + 'ms');
    book.wrap.classList.add('mini'); document.body.classList.add('sr-nbmini');
  };
  ink.grow = function () {
    if (!book) return;
    book.wrap.style.setProperty('--nb-d', Math.round(520 * speed()) + 'ms');
    book.wrap.classList.remove('mini'); document.body.classList.remove('sr-nbmini');
    setTimeout(function () { if (book && !book.wrap.classList.contains('mini')) sizeBook(); }, 560);
  };
  /* a fresh page for each question */
  ink.closeBook = function () { if (book) { book.reset(); book.surf.clear(); book.wrap.classList.remove('open', 'mini'); } document.body.classList.remove('sr-nbmini'); };
  ink.bookStrokes = function () { return book ? book.surf.strokes.length : 0; };
  ink.bookPages = function () { return book ? book.wrap.querySelector('.sr-nb-pg').textContent : ''; };
  ink.resetPen = function () { if (book) book.resetPen(); };
  ink.bookState = function () { return book ? book.state() : null; };
  ink.bookOpen = function () { return !!(book && book.wrap.classList.contains('open')); };
  void host;
})();
