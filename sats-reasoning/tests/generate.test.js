// Run: node tests/generate.test.js  (checks every template over many seeds)
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5', 'tricks', 'plan', 'puzzle', 'missions-data'].forEach((f) => require('../assets/sr-' + f + '.js'));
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
/* the plan builder: judges the calculation, never hands over the answer */
{
  const P = SR.plan, n = (v, src) => ({ k: 'n', v, s: String(v), src: src || 'q' }), op = (v) => ({ k: 'op', v });
  let planable = 0, okd = 0;
  SR.templates.forEach((t) => {
    for (let i = 0; i < 6; i++) {
      const q = t.gen(SR.rng(9000 + i * 31));
      if (!P.planable(q, t.id)) continue;
      planable++;
      const qn = P.questionNumbers(q), a = qn.length ? qn[0] : 1, d = +(q.answer - a).toFixed(6);
      const plan = [[n(a, qn.length ? 'q' : 'k'), op('+'), n(d, 'k')]];
      const j = P.judge(q, plan);
      if (j.ok || (j.problem === 'answer')) okd++; else fail(t.id + ' plan ' + a + '+' + d + ' should reach ' + target + ': ' + JSON.stringify(j));
      if (P.judge(q, [[n(q.answer, 'k')]]).problem !== 'nosign') fail(t.id + ' bare answer not refused');
      if (P.judge(q, [[n(1, 'k'), op('×'), n(q.answer, 'k')]]).ok) fail(t.id + ' typed answer accepted');
    }
  });
  const tq = { text: 'A film starts at 18:45 and lasts 2.5 hours. When does it end?', answer: 21 * 60 + 15, type: 'time', working: ['2.5 × 60 = 150', '18:45 + 150 min = 21:15'] };
  const tl = [[n(2.5), op('×'), n(60, 'k')], [n(18 * 60 + 45), op('+'), { k: 'ref' }]];
  if (!P.judge(tq, tl).ok) fail('time plan with "then" should work: ' + JSON.stringify(P.judge(tq, tl)));
  if (P.judge(tq, [[n(2.5), op('×'), n(60, 'k')]]).ok) fail('half a time plan accepted');
  const rq = { text: '45 children go on a trip. Each minibus holds 8. How many minibuses?', answer: 6, working: ['45 ÷ 8 = 5.625', 'round up to 6'] };
  if (!P.judge(rq, [[n(45), op('÷'), n(8), { k: 'round', v: 'up' }]]).ok) fail('round up plan should work');
  if (P.judge(rq, [[n(45), op('÷'), n(8), { k: 'round', v: 'down' }]]).ok) fail('round down plan accepted');
  if (P.judge(rq, [[n(45), op('÷'), n(8), op('+'), n(1, 'k')]]).ok) fail('45 ÷ 8 + 1 is not 6');
  const bq = SR.templates.find((t) => t.id === 'stats_bars').gen(SR.rng(9000)), bv = bq.bars.values;
  if (P.judge(bq, [[n(bv[0], 'k'), op('+'), n(bv[1], 'k')]]).problem === 'noquestion') fail('typed chart values should count as from the question');
  /* different routes and different orders reach the same answer */
  const sh = { text: 'A shop sells pens in packs of 6 for 4 pounds. Mia buys 7 packs and pays with 50 pounds. How much change?', answer: 22, working: ['7 × 4 = 28', '50 − 28 = 22'] };
  const ref = { k: 'ref' };
  [[[n(7), op('×'), n(4)], [n(50), op('−'), ref]], [[n(50), op('−'), n(7), op('×'), n(4)], ], [[n(4), op('×'), n(7)], [n(50), op('−'), ref]], [[n(50), op('−'), n(4), op('×'), n(7)]], [[n(7), op('×'), n(4)], [n(50), op('−'), ref], [ref, op('+'), n(0, 'k')]]].forEach((p, i) => { if (!P.judge(sh, p).ok) fail('route ' + i + ' of the change question should be accepted: ' + JSON.stringify(P.judge(sh, p))); });
  if (P.judge(sh, [[n(50), op('−'), n(7)], [ref, op('×'), n(4)]]).ok) fail('a wrong order should not be accepted');
  console.log('plan builder: ' + planable + ' planable questions, ' + okd + ' judged by value; time, round up checks done');
}
/* graduation missions: the gate on the tiers, the mission maths, and the two puzzles */
{
  const T = SR.templates, st4 = { stage: 4, p: .9, stAtt: 0, att: 8, ok: 7, recent: [], avg: 20, last: Date.now() }, m = {};
  T.filter((t) => t.paper !== 'arith' && t.paper !== 'spot' && t.tier === 1).forEach((t) => { m[t.id] = st4; });
  if (SR.unlockedTier(T, m, {}) !== 2) fail('without grads tier 1 mastered should open tier 2');
  if (SR.unlockedTier(T, m, { grads: {} }) !== 1) fail('tier 2 must stay shut until the tier 1 mission is cleared');
  if (SR.unlockedTier(T, m, { grads: { 1: 1 } }) !== 2) fail('clearing the mission should open tier 2');
  if (SR.unlockedTier(T, m, { grads: {}, grad_gate: false }) !== 2) fail('the gate can be switched off');
  const D = SR.missionData; let n = 0;
  for (let t = 1; t <= 5; t++) for (const k of Object.keys(D.KINDS)) for (let i = 0; i < 300; i++) {
    const q = D.make(k, D.level(t), SR.rng(i * 13 + t)); n++;
    if (!isFinite(q.answer) || q.answer <= 0 || /NaN|undefined|Infinity/.test(q.text + q.working.join(''))) fail('mission maths ' + k + ' tier ' + t + ': ' + q.text);
    if (!q.working.length) fail('mission maths ' + k + ' has no working');
    if (!SR.check(q.type === 'time' ? SR.util.hhmm(q.answer) : String(q.answer), q)) fail('mission answer not accepted: ' + k + ' tier ' + t + ' ' + q.answer);
    const last = q.working[q.working.length - 1].match(/= ([\d,.]+)[^=]*$/);
    if (last && q.type !== 'time' && Math.abs(parseFloat(last[1].replace(/,/g, '')) - q.answer) > 1e-6) fail('mission working disagrees with the answer: ' + q.text + ' | ' + q.working.join(' ; '));
  }
  for (let t = 1; t <= 5; t++) { const M = D.missions[t]; ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'c1', 'c2', 'c3', 'p1', 'p2'].forEach((k) => { if (!M[k] || !M[k].length) fail('mission ' + t + ' has no ' + k); });
    ['c1', 'c2', 'c3'].forEach((k) => { if (!M.kinds[k] || M.kinds[k].length !== 2 || M.kinds[k].some((x) => !D.KINDS[x])) fail('mission ' + t + ' bad kinds ' + k); });
    [M.choiceA, M.choiceB, M.choiceD, M.choiceF].forEach((c) => { if (!c || c.opts.length < 2) fail('mission ' + t + ' choice missing'); }); }
  for (let t = 1; t <= 5; t++) for (let i = 0; i < 200; i++) {
    const g = SR.puzzle.grid(SR.rng(i * 7 + t), t), placed = {}; g.hidden.forEach((c) => { placed[c] = g.vals[c]; });
    if (!SR.puzzle.gridOK(g, placed).ok) fail('fuse board unsolvable at tier ' + t);
    const alt = {}; g.hidden.forEach((c) => { alt[c] = g.vals[c] + 1; }); if (SR.puzzle.gridOK(g, alt).ok) fail('a wrong fuse board was accepted');
    const c = SR.puzzle.code(SR.rng(i + t * 99), t); if (c.next.length !== 3 || c.next.some((x) => !isFinite(x))) fail('bad code puzzle tier ' + t);
  }
  /* the consoles run a level above the tier, and the systems check spans the whole bank up to that level */
  [2, 3, 4, 5, 5].forEach((lv, i) => { if (D.level(i + 1) !== lv) fail('mission level for tier ' + (i + 1) + ' should be ' + lv); });
  for (let t = 1; t <= 5; t++) {
    const pool = D.examPool(t); if (pool.some((x) => x.tier > D.level(t))) fail('exam pool for tier ' + t + ' reaches past its level');
    const topics = new Set(pool.map((x) => D.labelFor(x.topic))); if (topics.size < (t === 1 ? 4 : 7)) fail('exam pool for tier ' + t + ' is too narrow: ' + topics.size);
    for (let i = 0; i < 60; i++) {
      const ex = D.exam(t, SR.rng(i * 11 + t), 5);
      if (ex.length !== 5 || new Set(ex.map((e) => e.label)).size !== 5) fail('exam should be five distinct topics at tier ' + t);
      ex.forEach((e) => { const ans = SR.show(e.q).replace(/[^0-9:.\/\-−]/g, ''); if (!SR.check(ans, e.q)) fail('exam answer not accepted: ' + e.tpl.id + ' ' + SR.show(e.q)); if (typeof e.q.answer !== 'number') fail('exam answer is not typed: ' + e.tpl.id); });
    }
  }
  console.log('missions: ' + n + ' maths questions, 5 stories, puzzles solvable, tier gate holds');
}
/* a fraction's top and bottom count as question numbers: 1/4 = ?/16 worked as 16 ÷ 4, then × 1 */
{
  const q = { text: 'Archie says that 1/4 = ?/16. What number goes in place of the question mark?', answer: 4 };
  const n = (v, src) => ({ k: 'n', v, s: String(v), src }), op = (v) => ({ k: 'op', v });
  const good = SR.plan.judge(q, [[n(16, 'q'), op('÷'), n(4, 'k')], [n(4, 'k'), op('×'), n(1, 'k')]]);
  const bare = SR.plan.judge(q, [[n(4, 'k'), op('×'), n(1, 'k')]]);
  if (!good.ok) { bad++; console.log('FAIL fraction parts: 16 ÷ 4 then 4 × 1 was refused', JSON.stringify(good)); }
  if (bare.problem !== 'answer') { bad++; console.log('FAIL fraction parts: 4 × 1 alone should still count as typing the answer'); }
  console.log('fraction parts: 16 ÷ 4 accepted, 4 × 1 alone refused');
}
/* every number he can read counts as his: percentages, clock times, pence and number words, in every type */
{
  const close = (a, b) => Math.abs(a - b) < 1e-9, WORDS = { half: 2, third: 3, quarter: 4, two: 2, three: 3, four: 4, five: 5, double: 2, twice: 2, dozen: 12 };
  const n = (v) => ({ k: 'n', v, s: String(v), src: 'k' }), op = (v) => ({ k: 'op', v });
  let unseen = 0, typed = 0, eg = '';
  for (const t of SR.templates) {
    if (t.paper === 'arith' || t.paper === 'spot') continue;
    for (let seed = 1; seed <= 40; seed++) {
      let q; try { q = SR.makeQuestion(t, seed); } catch (e) { continue; }
      if (!q || q.kind === 'spot' || typeof q.answer !== 'number') continue;
      const qn = SR.plan.questionNumbers(q), text = String(q.text);
      const seen = (text.match(/\d[\d,]*(\.\d+)?/g) || []).map(x => +x.replace(/,/g, '')).concat((text.toLowerCase().match(/[a-z]+/g) || []).filter(w => WORDS[w]).map(w => WORDS[w]));
      const miss = seen.filter(v => !qn.some(x => close(x, v)));
      if (miss.length) { unseen++; if (!eg) eg = t.id + ': ' + text.slice(0, 80) + ' | ' + miss.join(','); }
      for (const [o, x] of [['×', 1], ['+', 0]]) { if (SR.plan.judge(q, [[n(q.answer), op(o), n(x)]]).ok) { typed++; if (!eg) eg = t.id + ' accepts the bare answer'; } }
    }
  }
  if (unseen || typed) { bad++; console.log('FAIL readable numbers:', unseen, 'questions with unseen numbers,', typed, 'bare answers accepted |', eg); }
  const cases = [
    [{ text: 'Swimming is 20% of the pie, and 4 children chose swimming. How many children were asked?', answer: 20 }, [[n(100), op('÷'), n(20)], [{ k: 'ref' }, op('×'), n(4)]]],
    [{ text: 'A school bag costs £100. In a sale there is 50% off. What is the sale price?', answer: 50 }, [[n(100), op('−'), n(50)]]],
    [{ text: 'The bus leaves at 07:30 and arrives at 08:15. How many minutes is the journey?', answer: 45 }, [[n(60), op('−'), n(30)], [{ k: 'ref' }, op('+'), n(15)]]],
    [{ text: 'Tom buys a pen for £1.45 and pays with £2. How much change in pence?', answer: 55 }, [[n(200), op('−'), n(145)]]]];
  cases.forEach(([q, plan]) => { if (!SR.plan.judge(q, plan).ok) { bad++; console.log('FAIL readable numbers: refused', SR.plan.text(plan), 'for', q.text.slice(0, 50)); } });
  console.log('readable numbers: percentages, times, pence and words count in every type; bare answers still refused');
}
/* hangar: the original parts stay open to buy; the showroom parts unlock at milestones first */
{
  require('../assets/sr-ship.js'); require('../assets/sr-hangar.js');
  const HG = SR.hangar, S = { game: { credits: 99999, lessons: 0 }, mastery: {}, stats: {} };
  const old = HG.buy(S, 'frame', 'dart'), early = HG.buy(S, 'frame', 'manta');
  S.game.lessons = 15; const late = HG.buy(S, 'frame', 'manta');
  const lk = HG.lock({ game: { lessons: 3 }, mastery: {}, stats: {} }, 'frame', 'manta');
  if (!old || early || !late) { bad++; console.log('FAIL hangar locks: original', old, 'locked bought early', early, 'after milestone', late); }
  if (lk.have !== 3 || lk.need !== 15 || !/15 lessons/.test(lk.text)) { bad++; console.log('FAIL hangar lock text', JSON.stringify(lk)); }
  const legacy = SR.ship.CATS.reduce((n, c) => n + c.items.filter(i => !i[3]).length, 0), show = SR.ship.CATS.reduce((n, c) => n + c.items.filter(i => i[3]).length, 0);
  console.log('hangar: ' + legacy + ' original parts open, ' + show + ' showroom parts behind milestones');
}
process.exit(bad ? 1 : 0);
