// Run: node tests/generate.test.js  (checks every template over many seeds)
require('../assets/sr-engine.js');
require('../assets/sr-templates.js');
require('../assets/sr-templates2.js');
require('../assets/sr-templates3.js');
require('../assets/sr-papers.js');
require('../assets/sr-tricks.js');
require('../assets/sr-meta.js');
const SR = globalThis.SR;
let bad = 0, n = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
for (const t of SR.templates) {
  for (let seed = 1; seed <= 400; seed++) {
    n++;
    let q;
    try { q = SR.makeQuestion(t, seed * 31); } catch (e) { fail(t.id + ' ' + seed + ' ' + e.message); continue; }
    if (q.kind === 'spot') { if (!q.pieces.some(x => x.rel) || !q.pieces.some(x => !x.rel)) fail(t.id + ' spot pieces'); continue; }
    if (!SR.check(SR.show(q).replace(/[^0-9:.\/\-−]/g, ''), q) && q.type !== 'frac' && !q.show) fail(t.id + ' own answer rejected: ' + SR.show(q));
    if (q.type === 'frac' && !SR.check(q.show, q)) fail(t.id + ' frac rejected ' + q.show);
    const o = SR.options(q, SR.rng(seed));
    if (new Set(o.opts).size !== o.opts.length) fail(t.id + ' dup options ' + o.opts);
    if (o.opts.length !== 4) fail(t.id + ' options ' + o.opts.length + ' seed ' + seed);
    if (o.opts[o.correct] !== SR.show(q)) fail(t.id + ' correct index');
    if (t.paper !== 'arith') {
      const p = SR.planOptions(q, SR.rng(seed));
      if (p.opts.length !== 4 || new Set(p.opts).size !== 4) fail(t.id + ' plan options');
    }
    const txt = JSON.stringify(q.text) + JSON.stringify(q.working);
    if (/NaN|undefined|Infinity|\[object/.test(txt)) fail(t.id + ' bad text: ' + q.text);
    (q.steps || []).forEach((s) => { if (!isFinite(s.a)) fail(t.id + ' step NaN'); });
    if (q.answer < 0 && !q.neg && !/−/.test(q.text)) fail(t.id + ' negative answer');
    if (!Number.isInteger(q.answer) && !q.money && !q.type && !q.dec && t.id !== 'ar_decimals' && t.id !== 'ar_percent') fail(t.id + ' non-integer answer ' + q.answer + ' :: ' + q.text);
  }
}
console.log(SR.templates.length + ' templates, ' + n + ' questions checked, ' + bad + ' failures');

// scoring model: lucky MC answers should not promote quickly; typed answers should
const tpl = SR.templates.find(t => t.id === 'money_change');
const st = SR.newState(tpl, {}, SR.templates);
let steps = 0, res;
st.stage = 1;
while (st.stage === 1 && steps < 20) { res = SR.update(st, tpl, { correct: true, inTime: true, hinted: false, secs: 20 }); steps++; }
console.log('correct answers needed to leave stage 1:', steps);
const st3 = SR.newState(tpl, {}, SR.templates); st3.stage = 3; steps = 0;
while (st3.stage === 3 && steps < 20) { SR.update(st3, tpl, { correct: true, inTime: true, hinted: false, secs: 20 }); steps++; }
console.log('correct answers needed to leave stage 3:', steps);
const lucky = SR.newState(tpl, {}, SR.templates); lucky.stage = 1;
SR.update(lucky, tpl, { correct: true, inTime: true, hinted: false, secs: 20 }); SR.update(lucky, tpl, { correct: false, inTime: true, hinted: false, secs: 20 });
console.log('after correct then wrong at stage 1: p =', lucky.p.toFixed(2), 'stage', lucky.stage);
const old = Object.assign({}, st3, { stage: 4, p: 0.95, last: Date.now() - 60 * 86400000 });
console.log('confidence of a skill unseen for 60 days:', SR.score(old));

// every family has a "trick" tag
SR.templates.filter(t => t.paper !== 'spot').forEach(t => { if (!SR.tricks[t.id]) { bad++; console.log('FAIL no trick for', t.id); } });
// confidence: a certain wrong answer hurts more, a guessed right answer helps less
const mk = () => { const s = SR.newState(tpl, {}, SR.templates); s.stage = 3; s.p = 0.8; return s; };
const a = mk(), b = mk(), c = mk(), d = mk();
SR.update(a, tpl, { correct: false, inTime: true, hinted: false, conf: 3, secs: 10 });
SR.update(b, tpl, { correct: false, inTime: true, hinted: false, conf: 2, secs: 10 });
SR.update(c, tpl, { correct: true, inTime: true, hinted: false, conf: 1, secs: 10 });
SR.update(d, tpl, { correct: true, inTime: true, hinted: false, conf: 3, secs: 10 });
console.log('wrong+certain p=' + a.p.toFixed(2) + ' vs wrong+think so p=' + b.p.toFixed(2) + ' | right+guess p=' + c.p.toFixed(2) + ' vs right+certain p=' + d.p.toFixed(2));
if (!(a.p < b.p && c.p < d.p)) { bad++; console.log('FAIL confidence weighting'); }
/* real paper items */
{
  const ids = new Set(SR.templates.map((t) => t.id));
  SR.paperItems.forEach((i) => { if (i.family && !ids.has(i.family)) fail('paper item ' + i.year + ' P' + i.paper + ' Q' + i.q + ' points at unknown family ' + i.family); });
  console.log('paper items: ' + SR.paperItems.length + ', with a family: ' + SR.paperItems.filter((i) => i.family).length);
}
/* coverage map */
{
  const codes = new Set(SR.coverage.map((c) => c[0]));
  SR.templates.forEach((t) => {
    const m = SR.meta[t.id];
    if (!m) { fail('no meta for ' + t.id); return; }
    m.codes.forEach((c) => { if (!codes.has(c)) fail(t.id + ' uses unknown code ' + c); });
  });
  SR.coverage.forEach((c) => {
    const n = SR.templates.filter((t) => SR.meta[t.id] && SR.meta[t.id].codes.indexOf(c[0]) >= 0).length;
    if (c[2] !== 'no' && n === 0) fail('code ' + c[0] + ' marked covered but no family');
    if (c[2] === 'no' && n > 0) fail('code ' + c[0] + ' marked not possible but has family');
  });
  console.log('coverage: ' + SR.coverage.filter((c) => c[2] === 'yes').length + ' yes, ' + SR.coverage.filter((c) => c[2] === 'part').length + ' part, ' + SR.coverage.filter((c) => c[2] === 'no').length + ' not possible, of ' + SR.coverage.length);
}
process.exit(bad ? 1 : 0);
