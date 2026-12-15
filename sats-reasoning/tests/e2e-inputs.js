// Every typed-answer family, two seeds each, answered with the controls on screen:
// the phone number pad for digits and the point, the minus button for below zero, and the fraction and time keys.
// Fails if a right answer cannot be entered, or is not marked Correct.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const SR = globalThis.SR, all = SR.templates.map(t => t.id);
const fams = SR.templates.filter(t => { try { return !SR.makeQuestion(t, 5).fmt && t.paper !== 'arith' && t.paper !== 'spot' && !(SR.retired && SR.retired[t.id]); } catch (e) { return false; } }).map(t => t.id).filter(id => !process.env.ONLY || id.indexOf(process.env.ONLY) >= 0);
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8774, r));
  const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' })).newPage(), errs = [], bad = [];
  pg.on('pageerror', e => errs.push(e.message));
  let keep = null;
  await pg.route('**/wp-json/sats/v1/**', async r => {
    const u = r.request().url();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 3, daily_goal: 3, spot_warmup: false, unlock_all: true, strict_stage: 6, disabled: all.filter(x => x !== keep) }, mastery: { [keep]: { stage: 3, p: 0.4, stAtt: 0, att: 2, ok: 1, recent: [], avg: 20, last: Date.now(), mastered: 0, v: 2 } }, game: null, custom: [], stats: {}, money: null, help: [] } });
    if (u.endsWith('/help')) return r.fulfill({ json: { items: [] } });
    return r.fulfill({ json: { ok: true } });
  });
  let n = 0, kinds = { frac: 0, time: 0, neg: 0, num: 0 };
  for (const id of fams) {
    keep = id;
    await pg.goto('http://localhost:8774/?' + id); await pg.waitForSelector('.sr-launch'); await pg.click('.sr-launch');
    for (let k = 0; k < 2; k++) {
      try {
        await pg.waitForSelector('.sr-qtext', { timeout: 4000 }); await pg.click('button:text-is("Certain")');
        if (await pg.locator('.sr-planbox').count()) { const i = await pg.evaluate(() => { const q = window.SR_DEBUG().qs.q; return Array.from(document.querySelectorAll('.sr-planbox .sr-choice')).findIndex(x => x.textContent === q.plan); }); await pg.locator('.sr-planbox .sr-choice').nth(i).click(); }
        await pg.waitForSelector('.sr-act input.sr-input', { timeout: 4000 });
        const q = await pg.evaluate(() => { const x = window.SR_DEBUG().qs.q; return { answer: x.answer, type: x.type || 'num', show: x.show, text: x.text }; });
        const inp = pg.locator('.sr-act input.sr-input').last();
        let s = q.type === 'frac' ? String(q.show) : (q.type === 'time' ? String(Math.floor(q.answer / 60)).padStart(2, '0') + ':' + String(q.answer % 60).padStart(2, '0') : String(Math.abs(q.answer)));
        if (q.type === 'num') {
          const neg = q.answer < 0, hasMinus = await pg.locator('.sr-minus').count();
          if (neg) { kinds.neg++; if (!hasMinus) throw new Error('negative answer ' + q.answer + ' but no minus button'); await pg.click('.sr-minus'); }
          // digits and the point come from the phone's own number pad, so typing stands in for it
          await inp.pressSequentially(s); kinds.num++;
        } else {
          kinds[q.type]++;
          if (!(await pg.locator('.sr-fpad').count())) throw new Error(q.type + ' answer but no on-screen keys');
          for (const ch of s) { const key = ch === '/' ? 'Fraction line' : (ch === ':' ? 'Colon' : ch); await pg.locator('.sr-fpad button[aria-label="' + key + '"]').click(); }
        }
        await pg.click('.sr-act .sr-primary:text-is("Check")');
        await pg.waitForSelector('.sr-fb h3', { timeout: 4000 });
        const head = await pg.locator('.sr-fb h3').first().getAttribute('aria-label');
        if (head !== 'Correct') throw new Error('marked ' + head + ' for ' + JSON.stringify(q.show || q.answer) + ' (' + q.type + ')');
        const nx = pg.locator('.sr-fb .sr-primary, .sr-next, button:text-matches("Next|Keep going|Continue")').first();
        if (k < 1) { await nx.click({ timeout: 3000 }); }
      } catch (e) { bad.push(id + ': ' + e.message.split('\n')[0] + ' [k=' + k + ']'); await pg.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/inp-' + id + '.png', fullPage: true }); break; }
    }
    n++;
  }
  console.log('families checked:', n, kinds, '| failed:', bad.length ? bad : 'none', '| page errors:', errs.length ? errs.slice(0, 5) : 'none');
  if (bad.length || errs.length) process.exitCode = 1;
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
