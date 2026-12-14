// Four wrong (two here) on one kind locks practice until a grown-up unlocks it. The lock survives a reload.
// After the unlock: the worked example line by line, a fresh one to try, and the kind becomes a weak area.
// "I don't know" still saves a question for a grown-up at the end of the lesson; once cleared, it is owed three clean answers.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const keep = 'num_roman', all = globalThis.SR.templates.map(t => t.id);
const srv = http.createServer((q, r) => { const f = q.url === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
const st3 = { stage: 3, p: 0.4, stAtt: 0, att: 2, ok: 1, recent: [], avg: 20, last: Date.now(), mastered: 0, v: 2 };
(async () => {
  await new Promise(r => srv.listen(8771, r));
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let help = [], cleared = false, lock = null, unlockedOk = false, game = null; const attempts = [];
  await pg.route('**/wp-json/sats/v1/**', async r => {
    const u = r.request().url(), m = r.request().method();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 2, daily_goal: 3, spot_warmup: false, unlock_all: true, strict_stage: 6, help_after: 2, disabled: all.filter(x => x !== keep) }, mastery: { [keep]: st3 }, game: null, custom: [], stats: {}, money: null, help: [], lock } });
    if (u.endsWith('/lock/clear')) { const d = r.request().postDataJSON(); if (d.pin !== '1234') return r.fulfill({ status: 403, json: { code: 'bad_pin', message: 'That code is not right.' } }); const tid = lock.tid; lock = null; unlockedOk = true; return r.fulfill({ json: { ok: true, tid } }); }
    if (u.endsWith('/lock') && m === 'POST') { lock = r.request().postDataJSON().lock; return r.fulfill({ json: { ok: true } }); }
    if (u.endsWith('/lock')) return r.fulfill({ json: { lock } });
    if (u.endsWith('/game')) { game = r.request().postDataJSON().game; return r.fulfill({ json: { ok: true } }); }
    if (u.endsWith('/help/clear')) { const d = r.request().postDataJSON(); if (d.pin !== '1234') return r.fulfill({ status: 403, json: { code: 'bad_pin', message: 'That code is not right.' } }); cleared = true; const tids = help.map(i => i.tid); help = []; return r.fulfill({ json: { ok: true, tids } }); }
    if (u.endsWith('/help') && m === 'POST') { help.push(r.request().postDataJSON().item); return r.fulfill({ json: { ok: true } }); }
    if (u.endsWith('/help')) return r.fulfill({ json: { items: help } });
    if (u.endsWith('/attempt')) { attempts.push(r.request().postDataJSON().attempt); return r.fulfill({ json: { ok: true } }); }
    return r.fulfill({ json: { ok: true } });
  });
  const answer = async (right) => {
    await pg.waitForSelector('.sr-act input.sr-input, .sr-planbox, .sr-act .sr-primary'); await pg.click('button:text-is("Certain")');
    if (await pg.locator('.sr-planbox').count()) {
      const i = await pg.evaluate(() => { const q = window.SR_DEBUG().qs.q; return Array.from(document.querySelectorAll('.sr-planbox .sr-choice')).findIndex(x => x.textContent === q.plan); });
      await pg.locator('.sr-planbox .sr-choice').nth(i).click(); await pg.waitForSelector('.sr-act input.sr-input');
    }
    if (await pg.locator('text=Show the choices').count()) throw new Error('dropped to stage 1');
    const val = await pg.evaluate(() => { const q = window.SR_DEBUG().qs.q; return SR.show(q).replace(/[^0-9.\-]/g, ''); });
    const steps = await pg.evaluate(() => window.SR_DEBUG().qs.stage === 4 ? window.SR_DEBUG().qs.steps.map(x => String(x.a)) : []);
    for (let k = 0; k < steps.length; k++) await pg.locator('.sr-step input').nth(k).fill(steps[k]);
    const inp = pg.locator('.sr-act input.sr-input').last();
    await inp.fill(right ? val : String(+val + 7)); await pg.click('.sr-act button:text-is("Check")');
    if (!right) { await pg.waitForSelector('text=Have one more go'); await inp.fill(String(+val + 9)); await pg.click('.sr-act button:text-is("Check")'); }
    await pg.waitForSelector(right ? '.sr-fb h3.sr-good' : '.sr-fb h3.sr-badt');
  };
  await pg.goto('http://localhost:8771/'); await pg.waitForSelector('.sr-launch'); await pg.click('.sr-launch');
  await answer(false); await pg.click('button:text-is("Next question")');
  await answer(false);
  await pg.click('.sr-fb button:text-is("Next")');
  await pg.waitForSelector('text=Time to get a grown-up');
  if (!lock || lock.tries.length !== 2) throw new Error('lock not posted with both answers');
  await pg.reload(); await pg.waitForSelector('.sr-banner');
  await pg.click('.sr-launch'); await pg.waitForSelector('text=Time to get a grown-up');
  const shownTries = await pg.locator('.sr-try').count();
  await pg.fill('input[type=password]', '0000'); await pg.click('text=Taught. Unlock'); await pg.waitForSelector('text=That code is not right');
  await pg.fill('input[type=password]', '1234'); await pg.click('text=Taught. Unlock');
  await pg.waitForSelector('text=Let’s go through one together');
  const weakSet = await pg.evaluate(() => Object.keys(window.SR_DEBUG().S.game.weak));
  while (await pg.locator('button:text-is("Next step")').count()) await pg.click('button:text-is("Next step")');
  const steps = await pg.locator('.sr-steps p').count();
  await pg.click('button:text-is("Now you try one")');
  await pg.waitForSelector('.sr-dk');
  await pg.click('.sr-dk'); await pg.waitForSelector('text=Tap again'); await pg.click('.sr-dk');
  await pg.waitForSelector('text=Saved for a grown-up');
  if (help.length !== 1) throw new Error('help not posted');
  await pg.click('.sr-fb button.sr-primary');
  await pg.waitForSelector('text=Time to go through these together');
  await pg.screenshot({ path: process.env.SHOT_DIR ? process.env.SHOT_DIR + '/grownup.png' : '/dev/null' }).catch(() => {});
  await pg.fill('input[type=password]', '0000'); await pg.click('text=We’ve been through them'); await pg.waitForSelector('text=That code is not right');
  await pg.fill('input[type=password]', '1234'); await pg.click('text=We’ve been through them');
  for (let i = 0; i < 3; i++) { await answer(true); await pg.click('.sr-fb button.sr-primary'); }
  await pg.waitForSelector('text=Lesson complete', { timeout: 8000 }).catch(async e => { console.log(JSON.stringify(attempts.slice(-5).map(a => [a.stage, a.correct, a.hinted, a.conf, a.given, a.expected]))); console.log(JSON.stringify(await pg.evaluate(() => { const d = window.SR_DEBUG(); return { ok: d.sess && d.sess.ok, open: d.S.game.open, weakQ: d.sess && d.sess.weakQ }; }))); throw e; });
  const dk = attempts.filter(a => a.given.indexOf('know') >= 0).length;
  console.log('lock tries shown:', shownTries, '| unlocked:', unlockedOk, '| weak:', weakSet.join(','), '| worked example steps:', steps, '| dk attempts:', dk, '| cleared:', cleared, '| attempts:', attempts.length, '| errors:', errs.length ? errs : 'none');
  if (errs.length || !cleared || !unlockedOk || dk !== 1 || steps < 1 || shownTries !== 2 || weakSet.indexOf(keep) < 0) process.exitCode = 1;
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
