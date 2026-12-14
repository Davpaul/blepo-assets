/* Custom question builder. Parents can add their own question families from
 * the admin screen. A custom definition looks like:
 *   { id, title, topic, tier, text, vars:"a = int 3 9\nname = name", answer:"a*b",
 *     require:"a*b < 100", plan:"...", wrongPlans:"one per line", wrong:"expr per line",
 *     steps:"question | expression per line", working:"line per step", prefix, suffix, money } */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};

  function evalExpr(expr, scope) {
    var names = Object.keys(scope), vals = names.map(function (k) { return scope[k]; });
    return Function.apply(null, names.concat('Math', '"use strict"; return (' + expr + ');')).apply(null, vals.concat(Math));
  }
  function fill(str, scope) {
    return String(str || '').replace(/\{=([^}]+)\}/g, function (m, e) { return fmt(evalExpr(e, scope)); })
      .replace(/\{([a-zA-Z_]\w*(?:\.[sp])?)\}/g, function (m, k) {
        var p = k.split('.'), v = scope[p[0]];
        if (v && typeof v === 'object') return p[1] ? v[p[1]] : v.p;
        return v === undefined ? m : fmt(v);
      });
  }
  function fmt(v) { return typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v); }
  function lines(s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }

  function buildScope(defn, r) {
    var scope = {};
    lines(defn.vars).forEach(function (ln) {
      var m = ln.match(/^(\w+)\s*=\s*(\w+)\s*(.*)$/);
      if (!m) return;
      var a = m[3].trim().split(/\s+/).filter(Boolean).map(Number);
      switch (m[2]) {
        case 'int': scope[m[1]] = a.length > 2 ? r.step(a[0], a[1], a[2]) : r.int(a[0], a[1]); break;
        case 'name': scope[m[1]] = r.name(); break;
        case 'thing': scope[m[1]] = r.thing(); break;
        case 'container': scope[m[1]] = r.container(); break;
        case 'pick': scope[m[1]] = r.pick(m[3].split('|').map(function (x) { return x.trim(); })); break;
        default: break;
      }
    });
    return scope;
  }

  SR.customTemplate = function (defn) {
    return {
      id: 'c_' + defn.id, topic: defn.topic || 'My questions', tier: Math.min(5, Math.max(1, +defn.tier || 2)), title: defn.title || 'Custom', paper: 'reasoning', custom: true,
      minStage: +defn.minStage || 1,
      gen: function (r) {
        var scope, tries = 0;
        do {
          scope = buildScope(defn, r); tries++;
          if (!defn.require || evalExpr(defn.require, scope)) break;
        } while (tries < 60);
        var answer = evalExpr(defn.answer, scope);
        var steps = lines(defn.steps).map(function (ln) {
          var p = ln.split('|'); return { q: fill(p[0], scope), a: evalExpr(p[1], scope), prefix: defn.prefix, suffix: defn.suffix, money: !!defn.money };
        });
        return {
          text: fill(defn.text, scope), answer: Math.round(answer * 1e6) / 1e6, prefix: defn.prefix || '', suffix: defn.suffix || '', money: !!defn.money,
          plan: fill(defn.plan || 'Work out each part, then combine them', scope),
          wrongPlans: lines(defn.wrongPlans).map(function (x) { return fill(x, scope); }),
          wrong: lines(defn.wrong).map(function (x) { return Math.round(evalExpr(x, scope) * 1e6) / 1e6; }),
          steps: steps,
          working: lines(defn.working).map(function (x) { return fill(x, scope); })
        };
      }
    };
  };
  /* returns '' if the definition works, otherwise an error message */
  SR.testCustom = function (defn) {
    try {
      var t = SR.customTemplate(defn);
      for (var s = 1; s <= 25; s++) { var q = SR.makeQuestion(t, s * 97); if (!isFinite(q.answer)) throw new Error('Answer is not a number'); }
      return '';
    } catch (e) { return String(e.message || e); }
  };
})();
