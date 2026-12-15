/* SATs Reasoning Practice: the hangar, where space credits from the simulator and the missions buy parts for the ship.
 * Every part is looks only. Tap a part to try it on the big ship, then buy it or fit it. The fitted ship is the one
 * that flies in the simulator, the missions and open space, and shows in the headers. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var HG = SR.hangar = {};

  HG.owned = function (S, cat, id) {
    var first = SR.ship.CATS.filter(function (c) { return c.k === cat; })[0];
    if (first && first.items[0][0] === id) return true;   /* the first of each kind comes with the ship */
    return (S.game.owned || []).indexOf(cat + ':' + id) >= 0;
  };
  HG.buy = function (S, cat, id) {
    var c = SR.ship.CATS.filter(function (x) { return x.k === cat; })[0], it = c && c.items.filter(function (x) { return x[0] === id; })[0];
    if (!it || HG.owned(S, cat, id) || (S.game.credits || 0) < it[2]) return false;
    S.game.credits -= it[2]; S.game.owned = (S.game.owned || []).concat(cat + ':' + id);
    return true;
  };
  HG.fit = function (S, cat, id) {
    if (!HG.owned(S, cat, id)) return false;
    S.game.ship = SR.ship.clean(Object.assign({}, S.game.ship || {}, (function () { var o = {}; o[cat] = id; return o; })()));
    SR.ship.setLook(S.game.ship); return true;
  };

  /* env: {h, S, root, mount, save, exit, calm} */
  HG.open = function (env) {
    var h = env.h, S = env.S, SH = SR.ship, snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    var chrome = SR.mission && SR.mission.chrome ? SR.mission.chrome(h, env.root, env.calm) : { stop: function () {} };
    if (SR.audio) SR.audio.mood('explore');
    var fitted = SH.clean(S.game.ship), cat = SH.CATS[0].k, pick = fitted[cat], raf = 0, alive = true;
    function credits() { return S.game.credits || 0; }

    var cred = h('span', { class: 'sr-hcred' }), icon = h('span', { class: 'sr-mship' });
    var leave = h('button', { class: 'sr-mleave', type: 'button' }, 'Leave');
    leave.addEventListener('click', close);
    var cv = h('canvas', { class: 'sr-hprev', width: 10, height: 10, role: 'img', 'aria-label': 'Your ship' });
    var pname = h('p', { class: 'sr-hpname' }), act = h('button', { class: 'sr-btn sr-primary sr-hact', type: 'button' }), why = h('p', { class: 'sr-sub sr-hwhy' });
    var tabs = h('div', { class: 'sr-htabs', role: 'tablist' }), grid = h('div', { class: 'sr-hgrid' });
    var node = h('div', { class: 'sr-wrap sr-msc sr-hangar' },
      h('div', { class: 'sr-mhead' }, h('div', { class: 'sr-mrow' }, icon, h('span', { class: 'sr-mrank' }, 'Hangar'), cred, leave), h('h2', { class: 'sr-mname' }, 'Ship builder')),
      h('div', { class: 'sr-hbay' }, cv, h('div', { class: 'sr-hside2' }, pname, act, why)),
      tabs, grid,
      h('p', { class: 'sr-sub sr-hfoot' }, 'Earn space credits in the simulator after each lesson, and more for every mission you complete. Parts change how the ship looks, not how it flies.'));
    env.mount(node, 'Hangar');

    function look() { var l = Object.assign({}, fitted); l[cat] = pick; return l; }
    function item(c, id) { var C = SH.CATS.filter(function (x) { return x.k === c; })[0]; return C.items.filter(function (x) { return x[0] === id; })[0]; }
    function head() {
      cred.textContent = credits() + ' credits';
      icon.innerHTML = SH.svg(24);
    }
    function panel() {
      var it = item(cat, pick), own = HG.owned(S, cat, pick), on = fitted[cat] === pick;
      pname.textContent = it[1];
      act.disabled = false; why.textContent = '';
      if (on) { act.textContent = 'Fitted'; act.disabled = true; }
      else if (own) act.textContent = 'Fit it';
      else if (credits() >= it[2]) act.textContent = 'Buy for ' + it[2];
      else { act.textContent = it[2] + ' credits'; act.disabled = true; why.textContent = (it[2] - credits()) + ' more to go. A good simulator run earns about 60.'; }
    }
    act.addEventListener('click', function () {
      if (!HG.owned(S, cat, pick)) { if (!HG.buy(S, cat, pick)) return; snd('unlock'); }
      else snd('confirm');
      HG.fit(S, cat, pick); fitted = SH.clean(S.game.ship); env.save();
      act.classList.remove('sr-hpop'); void act.offsetWidth; act.classList.add('sr-hpop');
      head(); panel(); drawGrid();
    });
    function drawTabs() {
      tabs.innerHTML = '';
      SH.CATS.forEach(function (c) {
        var b = h('button', { class: 'sr-htab' + (c.k === cat ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': c.k === cat ? 'true' : 'false' }, c.name);
        b.addEventListener('click', function () { cat = c.k; pick = fitted[cat]; drawTabs(); drawGrid(); panel(); snd('tap'); });
        tabs.appendChild(b);
      });
    }
    function swatch(c, id) {
      if (c === 'paint') return SH.PAINT[id]; if (c === 'trim') return SH.TRIM[id]; if (c === 'flame') return SH.FLAME[id][1]; return null;
    }
    function drawGrid() {
      grid.innerHTML = '';
      SH.CATS.filter(function (c) { return c.k === cat; })[0].items.forEach(function (it) {
        var id = it[0], own = HG.owned(S, cat, id), on = fitted[cat] === id, l = Object.assign({}, fitted); l[cat] = id;
        var pic = h('span', { class: 'sr-hpic' }); pic.innerHTML = SH.svg(56, l);
        var sw = swatch(cat, id);
        var b = h('button', { class: 'sr-hitem' + (id === pick ? ' sel' : '') + (on ? ' on' : '') + (!own && credits() < it[2] ? ' dear' : ''), type: 'button', 'aria-label': it[1] + (on ? ', fitted' : (own ? ', owned' : ', ' + it[2] + ' credits')) },
          pic, sw ? h('i', { class: 'sr-hsw', style: 'background:' + sw }) : null,
          h('span', { class: 'sr-hin' }, it[1]), h('span', { class: 'sr-hst' }, on ? 'Fitted' : (own ? 'Owned' : it[2] + ' cr')));
        b.addEventListener('click', function () { pick = id; panel(); drawGrid(); snd('select'); });
        grid.appendChild(b);
      });
    }
    /* the big preview: the ship idling in a slow drift with stars going by */
    var stars = []; for (var i = 0; i < 46; i++) stars.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 });
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      var t = now / 1000, w = cv.clientWidth || 280, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); }
      var ctx = cv.getContext('2d'), k = cv.width / 300; ctx.setTransform(k, 0, 0, k, 0, 0);
      var g = ctx.createRadialGradient(150, 160, 10, 150, 150, 200); g.addColorStop(0, '#111a2a'); g.addColorStop(1, '#05070d'); ctx.fillStyle = g; ctx.fillRect(0, 0, 300, 300);
      stars.forEach(function (s) { s.y += .0015 * s.z; if (s.y > 1) { s.y = 0; s.x = Math.random(); } ctx.fillStyle = 'rgba(232,238,245,' + (.2 + s.z * .5) + ')'; ctx.fillRect(s.x * 300, s.y * 300, s.z * 2, s.z * 2 + 3 * s.z); });
      ctx.strokeStyle = 'rgba(232,238,245,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(150, 262, 90, 12, 0, 0, 6.283); ctx.stroke();
      SH.draw(ctx, 150, 140 + Math.sin(t * 1.3) * 5, 190, Math.sin(t * .6) * .06, { look: look(), flame: .7 + Math.sin(t * 3) * .15, t: t });
    }
    function close() { alive = false; cancelAnimationFrame(raf); chrome.stop(); if (SR.audio) SR.audio.mood('calm'); env.exit(); }
    head(); drawTabs(); drawGrid(); panel();
    raf = requestAnimationFrame(frame);
    return { close: close };
  };
})();
