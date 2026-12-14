// Typed-answer path: second go, calibration feedback, trick tag, estimation round, pocket money.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((req, res) => { let f = req.url === '/' ? '/tests/harness.html' : req.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); res.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8768, r));
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' }), errs = [], saved = [];
  page.on('pageerror', e => errs.push(e.message));
  const money = { earned: 0, paid: 0, today: 0, cap: 30 };
  await page.route('**/wp-json/sats/v1/**', r => {
    const u = r.request().url();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { money_on: true, session_len: 2, daily_goal: 3, spot_warmup: false, strict_stage: 6, unlock_all: true }, mastery: {}, game: null, custom: [], stats: { today: 0 }, money } });
    if (u.endsWith('/attempt')) { const d = r.request().postDataJSON(); saved.push(d.attempt); if (d.attempt.correct && !d.attempt.hinted) { money.earned++; money.today++; } return r.fulfill({ json: { ok: true, money } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await page.goto('http://localhost:8768/'); await page.waitForSelector('.sr-launch');
  // put every skill at stage 3 so answers are typed
  await page.evaluate(() => { const S = window.SR_DEBUG().S; S.settings.disabled = S.templates.filter(t => { try { return !!SR.makeQuestion(t, 3).fmt; } catch (e) { return true; } }).map(t => t.id); S.templates.forEach(t => { S.mastery[t.id] = SR.newState(t, {}, []); S.mastery[t.id].stage = Math.max(3, SR.minStage(t)); S.mastery[t.id].att = 5; }); });
  await page.click('.sr-launch');
  // Q1: wrong, then right on second go
  await page.waitForSelector('.sr-qtext');
  const q1 = await page.evaluate(() => { const d = window.SR_DEBUG(); return { ans: d.qs.q.answer, est: !!d.qs.q.estimate, title: d.qs.tpl.title }; });
  await page.fill('.sr-input', '-1'); await page.click('text=Check');
  if (!(await page.locator('text=First say how sure you are.').count())) throw new Error('gate missing');
  await page.click('button:text-is("Certain")'); await page.click('text=Check');
  await page.waitForSelector('text=Have one more go');
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/second-go.png' });
  await page.fill('.sr-input', String(q1.ans)); await page.click('text=Check');
  await page.waitForSelector('text=second go');
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/trick.png', fullPage: true });
  const trick = await page.locator('.sr-trick').count();
  await page.click('text=Next question');
  // Q2: wrong twice, certain
  await page.waitForSelector('.sr-qtext');
  await page.click('button:text-is("Certain")'); await page.fill('.sr-input', '-1'); await page.click('text=Check'); await page.waitForSelector('text=Have one more go');
  await page.fill('.sr-input', '-2'); await page.click('text=Check'); await page.waitForSelector('text=You were certain');
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/certain-wrong.png', fullPage: true });
  await page.click('text=Next question');
  // Q3: right first time, guessing
  await page.waitForSelector('.sr-qtext');
  const q3 = await page.evaluate(() => window.SR_DEBUG().qs.q.answer);
  await page.click('button:text-is("Guessing")'); await page.fill('.sr-input', String(q3)); await page.click('text=Check');
  await page.waitForSelector('text=you were guessing'); await page.click('button:text-matches("Next question|Finish the lesson")');
  await page.waitForSelector('.sr-qtext'); if (!(await page.locator('text=to prove').count())) throw new Error('owed questions not shown'); console.log('lesson continues: nothing banked yet, helped/guessed/wrong answers are owed');
  console.log('first title:', q1.title, '| estimation:', q1.est, '| trick tag shown:', trick > 0);
  console.log('attempts:', saved.map(a => `conf${a.conf}/${a.correct ? 'right' : 'wrong'}/${a.hinted ? 'helped' : 'clean'}`).join(', '));
  console.log('first try recorded in working:', /first try/.test(saved[0].working), '| money earned:', money.earned);
  console.log('errors:', errs.length ? errs : 'none');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
