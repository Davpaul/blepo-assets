// Drives the learner app in a phone sized browser against a mock REST server.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const solveFmt = require('./fmt-helper');
const srv = http.createServer((req, res) => {
  let f = req.url === '/' ? '/tests/harness.html' : req.url.split('?')[0];
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' });
  res.end(fs.readFileSync(p));
});
/* build a plan the way he would: tap a number in the question, then a sign, then type the rest on the keys */
async function buildPlan(page, wrong) {
  await page.click('.sr-pk.clear');
  const qn = await page.locator('.sr-qnum').count();
  const a = qn ? await page.evaluate(() => { const b = document.querySelector('.sr-qnum'); b.click(); return null; }) : null;
  const info = await page.evaluate((wrong) => {
    const d = window.SR_DEBUG(), q = d.qs.q, l = d.qs.builder.lines()[0];
    const data = SR.plan.dataNumbers(q).filter((v) => Math.abs(v - q.answer) > 1e-9 && Math.abs(v - 2 * q.answer) > 1e-9 && v > 0 && Number.isInteger(v));
    const first = l.length ? l[0].v : (data[0] || 1), diff = q.answer - first + (wrong ? 7 : 0);
    return { first, diff, has: l.length };
  }, wrong);
  const keys = async (str) => { for (const ch of str) await page.click('.sr-keys button:text-is("' + ch + '")'); };
  if (!info.has) await keys(String(info.first));
  const r = Math.round(Math.abs(info.diff) * 1e4) / 1e4;
  if (r === 0) { await keys('+5−5'); }
  else if (Math.abs(r - Math.abs(info.diff)) < 1e-9) {
    await keys(info.diff < 0 ? '−' : '+'); await keys(String(r));
  } else {
    // an awkward fraction: set the line directly so the run can carry on
    await page.evaluate(({ diff }) => { const b = window.SR_DEBUG().qs.builder, l = b.lines(); l[0].push({ k: 'op', v: '+' }, { k: 'n', v: diff, s: String(diff), src: 'k' }); b.set(l); }, { diff: info.diff });
  }
}
(async () => {
  await new Promise(r => srv.listen(8765, r));
  const attempts = [];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const mastery = {}; const money = { earned: 0, paid: 0, today: 0, cap: 30 };
  await page.route('**/wp-json/sats/v1/**', async route => {
    const u = route.request().url();
    if (u.endsWith('/state')) return route.fulfill({ json: { settings: { money_on: true, session_len: 6, daily_goal: 6, time_factor: 1, strict_stage: 4, arith: 'auto', disabled: [], spot_warmup: true, spot_every: 1, review_rate: 0.15 }, mastery, game: null, custom: [], stats: { today: 0, ok: 0, streak: 3, history: Array.from({length:14},(_,i)=>({d:new Date(Date.now()-(13-i)*864e5).toISOString().slice(0,10),n:i%3?8:0,ok:i%3?(i%5)+4:0,met:i%3&&((i%5)+4)>=6})) }, money: { earned: 0, paid: 0, today: 0, cap: 30 } } });
    if (u.endsWith('/attempt')) { const b = route.request().postDataJSON(); attempts.push(b.attempt); mastery[b.tid] = b.mastery; money.earned += b.attempt.correct && !b.attempt.hinted ? 1 : 0; money.today = money.earned; return route.fulfill({ json: { ok: true, money } }); }
    return route.fulfill({ json: { ok: true } });
  });
  await page.goto('http://localhost:8765/');
  await page.waitForSelector('.sr-tiles');
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/home.png' });
  await page.click('.sr-launch');
  // spot warm-up: click pieces until a clean round
  let spotTries = 0;
  for (;;) {
    await page.waitForFunction(() => !document.querySelector('.sr-leaving'), null, { timeout: 15000 });
    await page.waitForSelector('.sr-piece');
    const n = await page.locator('.sr-piece').count();
    let done = false;
    for (let i = 0; i < n && !done; i++) {
      await page.locator('.sr-piece').nth(i).click();
      if (await page.locator('text=Try another').count()) { spotTries++; await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/spot-wrong.png' }); await page.click('text=Try another'); break; }
      if (await page.locator('text=Now work it out').count()) { // a clean round: now answer with the facts picked
        const a = await page.evaluate(() => window.SR_SPOT.answer);
        await page.fill('.sr-spotans .sr-input', String(a)); await page.click('.sr-fb button:text-is("Check")');
        await page.waitForSelector('text=Spot on', { timeout: 4000 });
      }
      if (await page.locator('text=Start the questions').count()) { done = true; }
    }
    if (done) break;
    if (spotTries > 60) throw new Error('spot gate never passed');
  }
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/spot-ok.png' });
  await page.click('text=Start the questions');
  const seen = [];
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(700); if (await page.locator('h2[aria-label^="Lesson"]').count()) break;
    await page.waitForFunction(() => !document.querySelector('.sr-leaving'), null, { timeout: 15000 });
    if (await page.locator('h2[aria-label^="Lesson"]').count()) break;
    await page.waitForSelector('.sr-qtext', {timeout: 5000}).catch(async e => { await page.waitForTimeout(1100); await page.screenshot({path:'/tmp/claude-0/s/750673217794/scratchpad/fail.png'}); console.log('failed at q', i, (await page.locator('body').innerText()).slice(0,300)); throw e; });
    const info = await page.evaluate(() => { const d = window.SR_DEBUG(); return { fmt: d.qs.q.fmt, stage: d.qs.stage, title: d.qs.tpl.title, ans: SR.show(d.qs.q), plain: d.qs.q.answer, steps: d.qs.steps.map(s => s.a), type: d.qs.q.type }; });
    seen.push(info.stage + ':' + info.title);
    if (i === 0) await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/q1.png' });
    const wrong = i === 1; // answer one wrong on purpose
    if (info.fmt) {
      seen[seen.length - 1] += ' [' + info.fmt + ']';
      await page.click('button:text-is("Certain")');
      if (await page.locator('.sr-planbox').count()) { const k = await page.evaluate(() => { const q = window.SR_DEBUG().qs.q; return Array.from(document.querySelectorAll('.sr-planbox .sr-choice')).findIndex(x => x.textContent === q.plan); }); await page.locator('.sr-planbox .sr-choice').nth(k).click(); }
      await solveFmt(page, true);
      if (await page.locator('text=/Mine showed these steps|Mine says the same/').count()) await page.click('text=/Mine showed these steps|Mine says the same/');
      await page.waitForSelector('.sr-fb h3');
      await page.click('button:text-matches("Next question|Finish the lesson")');
      continue;
    }
    if (i === 0) { // answering without saying how sure must be blocked
      if (!(await page.locator('.sr-planner').count())) await page.locator('.sr-input').first().fill(String(info.plain != null ? info.plain : info.ans)).catch(() => {});
      await page.locator('button:text-matches("^Check")').first().click().catch(() => {});
      if (!(await page.locator('text=First say how sure you are.').count())) { await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/gate.png' }); throw new Error('confidence gate missing: ' + JSON.stringify(info)); };
    }
    await page.click('button:text-is("Certain")');
    const planning = await page.locator('.sr-planner').count();
    if (planning) {
      seen[seen.length - 1] += ' [plan]';
      const tries = wrong ? 2 : 1;
      for (let t = 0; t < tries; t++) {
        await buildPlan(page, wrong);
        if (i === 0 && t === 0) await page.waitForTimeout(400), await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/plan.png' });
        await page.click('button:text-matches("^Check my (calculation|plan)")');
        await page.waitForTimeout(250);
        if (!(await page.locator('.sr-planner:not(.locked)').count())) break;
      }
      if (!wrong && !(await page.locator('text=/That plan works|It works out at|Correct/').count())) {
        await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/plan-fail.png' });
        const dbg = await page.evaluate(() => { const d = window.SR_DEBUG(); return JSON.stringify({ text: d.qs.q.text, ans: d.qs.q.answer, lines: d.qs.builder.lines(), qn: SR.plan.questionNumbers(d.qs.q) }); });
        throw new Error('a right plan was not accepted: ' + info.title + ' ' + (await page.locator('.sr-plan-note').first().innerText({timeout: 2000}).catch(() => '(no note)')) + ' ' + dbg);
      }
    }
    if (info.stage >= 2 || !planning) {
      const inputs = page.locator('.sr-input');
      const cnt = await inputs.count();
      if (info.stage === 4 && info.steps.length) for (let j = 0; j < info.steps.length; j++) await inputs.nth(j).fill(String(info.steps[j]));
      if (await page.locator('.sr-work').count()) await page.fill('.sr-work', 'step one\nstep two');
      await inputs.nth(cnt - 1).fill(wrong ? '-1' : String(info.plain));
      await page.click('button:text-is("Check")');
      if (await page.locator('text=/Mine showed these steps|Mine says the same/').count()) await page.click('text=/Mine showed these steps|Mine says the same/');
      if (await page.locator('text=/Have one more go/').count()) { // stage 1 typed questions allow a second try
        await page.locator('.sr-input').last().fill('-2');
        await page.click('button:text-is("Check")');
      }
    }
    await page.waitForSelector('text=/Correct|Not quite|Time is up/');
    if (i === 1) await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/feedback.png' });
    await page.click('button:text-matches("Next question|Finish the lesson")', {timeout: 8000}).catch(async e => { await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/nonext.png', fullPage: true }); console.log('NONEXT', JSON.stringify(info), wrong, (await page.locator('body').innerText()).slice(0, 900)); throw e; });
  }
  await page.waitForSelector('h2[aria-label^="Lesson"]', {timeout: 5000}).catch(async e => { await page.waitForTimeout(1100); await page.screenshot({path:'/tmp/claude-0/s/750673217794/scratchpad/fail2.png'}); console.log('stuck:', seen.join(' | '), (await page.locator('body').innerText()).slice(0,500)); throw e; });
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/summary.png' });
  await page.click('button:text-is("Home")');
  await page.waitForSelector('text=Hello');
  await page.waitForTimeout(1100); await page.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/home2.png', fullPage: true });
  console.log('questions asked:', seen.length);
  console.log('stages seen:', seen.join(' | '));
  console.log('attempts saved:', attempts.length, 'correct:', attempts.filter(a => a.correct).length, 'spot tries:', spotTries);
  console.log('errors:', errors.length ? errors : 'none');
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
