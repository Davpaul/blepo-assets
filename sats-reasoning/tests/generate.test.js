// Run: node tests/generate.test.js  (checks every template over many seeds)
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5', 'tricks'].forEach((f) => require('../assets/sr-' + f + '.js'));
const SR = globalThis.SR;
let bad = 0, n = 0, fmtN = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
for (const t of SR.templates) {
  for (let seed = 1; seed <= 400; seed++) {
    n++;
    let q;
    try { q = SR.makeQuestion(t, seed * 31); } catch (e) { fail(t.id + ' ' + seed + ' ' + e.message); continue; }
    if (q.fmt) { checkFmt(t, q, seed); continue; }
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
/* the key for each answer format must be accepted, and an obviously wrong response refused */
function keyResp(q) {
  const f = q.fmt, d = q.draw || {};
  if (f === 'tick') return q.right.slice();
  if (f === 'match' || f === 'order') return q.key.slice();
  if (f === 'sort') return q.key.map((r) => r.slice());
  if (f === 'fill') return q.accept ? q.example.map(String) : q.blanks.map((b) => b.type === 'sym' ? b.answer : (b.show || String(b.answer)));
  if (f === 'explain') return { text: (q.keys || []).map((k) => k[0]).join(' ') + ' because of the numbers here' };
  if (f === 'draw') {
    if (d.mode === 'cells' || d.mode === 'points') return d.example ? d.example.map((c) => Array.isArray(c) ? c[0] + ',' + c[1] : c) : (d.key ? d.key.map((c) => c[0] + ',' + c[1]) : null);
    if (d.mode === 'bars') return d.key.slice();
    if (d.mode === 'mark' || d.mode === 'ray') return d.key;
    if (d.mode === 'sectors') return Array.from({ length: d.count }, (_, i) => i);
  }
  return null;
}

function checkFmt(t, q, seed) {
  fmtN++;
  const txt = JSON.stringify(q.text) + JSON.stringify(q.working) + JSON.stringify(q.show);
  if (/NaN|undefined|Infinity|\[object/.test(txt)) fail(t.id + ' bad text: ' + q.text);
  const k = keyResp(q);
  if (k === null) return;
  if (!SR.checkFmt(q, k)) fail(t.id + ' seed ' + seed + ' key refused: ' + JSON.stringify(k) + ' :: ' + q.text.slice(0, 80));
  if (q.fmt === 'explain' && q.keys && !SR.explainHas(q, k.text)) fail(t.id + ' explain keys');
  if (q.fmt === 'tick' && SR.checkFmt(q, [])) fail(t.id + ' empty tick accepted');
  if (q.wrongPlans && q.wrongPlans.length) { const p = SR.planOptions(q, SR.rng(seed)); if (new Set(p.opts).size !== p.opts.length) fail(t.id + ' plan options'); }
  if (!SR.familyType[t.id]) fail(t.id + ' has no paper type');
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
/* every type from the papers has practice, and every reasoning family has a type */
{
  const ids = new Set(SR.templates.map((t) => t.id));
  SR.types.forEach((ty) => { if (!SR.templates.some((t) => SR.familyType[t.id] === ty.id && !SR.retired[t.id])) fail('type ' + ty.id + ' has no family'); });
  SR.templates.forEach((t) => { if (t.paper !== 'spot' && t.paper !== 'arith' && !SR.retired[t.id] && !SR.familyType[t.id]) fail(t.id + ' has no type'); });
  Object.keys(SR.familyType).forEach((id) => { if (!ids.has(id)) fail('type map names unknown family ' + id); });
  SR.paperItems.forEach((i) => { if (!SR.typeById[i.type]) fail('paper item ' + i.year + ' P' + i.paper + ' Q' + i.q + ' has unknown type ' + i.type); });
  /* a tier opens only when the tier below is mastered */
{
  const T = SR.templates, st = (stage) => ({ stage, p: 0.6, att: 6, ok: 5, stAtt: 0, recent: [], avg: 20, last: Date.now() });
  const t1 = T.filter((t) => t.paper !== 'arith' && t.paper !== 'spot' && t.tier === 1), m = {};
  if (SR.unlockedTier(T, {}, {}) !== 1) fail('tier 1 should be the only tier at the start');
  t1.forEach((t) => { m[t.id] = st(3); });
  if (SR.unlockedTier(T, m, {}) !== 1) fail('stage 3 everywhere must not open tier 2');
  t1.forEach((t) => { m[t.id] = st(4); });
  if (SR.unlockedTier(T, m, {}) !== 2) fail('tier 1 mastered should open tier 2');
  console.log('tier rule: start 1, all at stage 3 stays 1, all at stage 4 opens 2');
}
console.log('paper items: ' + SR.paperItems.length + ', types: ' + SR.types.length + ', answer-format questions checked: ' + fmtN);
}
process.exit(bad ? 1 : 0);
