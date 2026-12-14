// A graduation mission end to end: the surprise alert, story with choices, maths consoles (a wrong answer too),
// both flights, both puzzles, a save-and-leave then resume, and the debrief that opens the next tier.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const SR = globalThis.SR, all = SR.templates.map(t => t.id);
const TIER = +(process.env.TIER || 1), BACK = TIER ? 'Back to the ship' : 'To the Academy';
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); r.end(fs.readFileSync(p)); });
const shots = '/tmp/claude-0/s/750673217794/scratchpad/shots';
(async () => {
  await new Promise(r => srv.listen(8793, r));
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const mastery = {}; SR.templates.filter(t => t.paper !== 'arith' && t.paper !== 'spot' && t.tier <= TIER).forEach(t => { mastery[t.id] = { stage: 4, p: .9, stAtt: 0, att: 8, ok: 7, recent: [], avg: 20, last: Date.now(), mastered: 1, v: 2 }; });
  const grad = {}; for (let t = 1; t < TIER; t++) grad[t] = 1;
  let game = null;
  await pg.route('**/wp-json/sats/v1/**', async r => {
    const u = r.request().url();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 2, daily_goal: 3, spot_warmup: false, strict_stage: 6, disabled: [], grad_gate: true }, mastery, game: { grad }, custom: [], stats: {}, money: null, help: [] } });
    if (u.endsWith('/game')) { game = r.request().postDataJSON().game; return r.fulfill({ json: { ok: true } }); }
    if (u.endsWith('/help')) return r.fulfill({ json: { items: [] } });
    return r.fulfill({ json: { ok: true } });
  });
  await pg.goto('http://localhost:8793/?god&fast' + (TIER === 0 ? '&intro' : '')); 
  await pg.waitForSelector('.sr-alert', { timeout: 15000 });
  const anim = await pg.evaluate(() => getComputedStyle(document.querySelector('.sr-alert')).animationName);
  await pg.screenshot({ path: shots + '/mission-alert.png' });
  console.log('alert up; animation:', anim, '| reduced motion:', !process.env.MOTION);
  await pg.click('.sr-alert-b');
  const modes = []; for (let k = 0; k < 3; k++) { await pg.click('.sr-snd'); modes.push(await pg.getAttribute('.sr-snd', 'data-mode')); }
  if (modes.join() !== 'fx,off,all') throw new Error('sound button should cycle: ' + modes);
  const log = []; let left = false, resumed = false, wrongTried = false, gridDone = false, roams = 0, scenes = 0, lastKey = '';
  for (let i = 0; i < 1600; i++) {
    await pg.waitForTimeout(60);
    if (await pg.locator('button:text-is("' + BACK + '")').count()) break;
    const st = await pg.evaluate(() => { const c = SR.mission._cur; if (!c) return null; return { i: c.ms.i, t: c.list[c.ms.i] && c.list[c.ms.i].t, id: c.list[c.ms.i] && c.list[c.ms.i].id }; });
    if (!st) continue;
    const key = st.i + ':' + st.t; if (key !== lastKey) { lastKey = key; log.push(st.id); scenes++; if (process.env.SHOTS && !['story'].includes(st.t)) await pg.waitForTimeout(500), await pg.screenshot({ path: shots + '/mission-' + TIER + '-' + st.id + '.png' }); }
    // save and leave once, three scenes in, then pick up from the banner
    if (st.i === 3 && !left && TIER > 0) { await pg.waitForTimeout(500); left = true; await pg.waitForTimeout(process.env.MOTION ? 2500 : 300);  await pg.click('.sr-mleave', { timeout: 4000 }); await pg.waitForSelector('.sr-msnban', { timeout: 8000 }).catch(async (e) => { await pg.screenshot({ path: shots + '/mission-leave-fail.png' }); console.log('body:', (await pg.locator('body').innerText()).slice(0, 300), '| cls:', await pg.evaluate(() => document.getElementById('sr-app').className)); throw e; }); const txt = await pg.locator('.sr-msnban').innerText(); if (!/where you left off/.test(txt)) throw new Error('banner should offer to resume: ' + txt); await pg.waitForTimeout(process.env.MOTION ? 2500 : 300); await pg.click('.sr-msnban', { timeout: 4000 }); await pg.waitForFunction(() => SR.mission._cur && SR.mission._cur.ms.i === 3); resumed = true; continue; }
    try {
      if (st.t === 'story') { const bt = pg.locator('.sr-mctl button').first(); if (await bt.count() && await bt.isEnabled()) await bt.click({ timeout: 800 }); }
      else if (st.t === 'math') {
        if (!(await pg.locator('.sr-minput').count())) { const nb = pg.locator('.sr-mfb .sr-btn.sr-primary, .sr-mcard .sr-btn.sr-primary'); if (await nb.count()) await nb.first().click({ timeout: 800 }); continue; }
        if (await pg.locator('.sr-minput:disabled').count()) { await pg.locator('.sr-mfb .sr-btn.sr-primary').first().click({ timeout: 800 }); continue; }
        const q = await pg.evaluate(() => { const q = SR.mission._cur.q; return { a: q.kind ? (q.type === 'time' ? SR.util.hhmm(q.answer) : String(q.answer)) : SR.show(q).replace(/[^0-9:.\/\-−]/g, ''), t: q.text }; });
        if (!wrongTried) { wrongTried = true; const armor0 = await pg.evaluate(() => SR.mission._cur.ms.perks.armor); await pg.fill('.sr-minput', '987654'); await pg.click('.sr-mcard .sr-btn.sr-primary'); await pg.waitForSelector('.sr-mbad'); const w = await pg.locator('.sr-mwork').count(); if (!w) throw new Error('no working shown after a wrong answer'); const after = await pg.evaluate(() => ({ h: SR.mission._cur.ms.hull, a: SR.mission._cur.ms.perks.armor })); if (after.h >= 100 && after.a >= armor0) throw new Error('a wrong answer should cost hull or armour'); continue; }
        await pg.fill('.sr-minput', q.a); await pg.click('.sr-mcard .sr-btn.sr-primary'); await pg.waitForSelector('.sr-mok', { timeout: 2000 });
      } else if (st.t === 'roam') {
        if (await pg.locator('.sr-flight-msg.on .sr-fgo').count()) { await pg.click('.sr-fgo'); await pg.waitForTimeout(400); roams++; }
        else if (await pg.locator('.sr-flight-msg.on .sr-btn').count()) await pg.click('.sr-flight-msg.on .sr-btn');
        else await pg.evaluate(() => SR.mission._cur.roam && SR.mission._cur.roam.warp());
      } else if (st.t === 'flight') {
        if (await pg.locator('.sr-fgo').count() && await pg.locator('.sr-flight-msg.on .sr-fgo').count()) await pg.click('.sr-fgo');
        else if (await pg.locator('.sr-flight-msg.on .sr-btn').count()) await pg.click('.sr-flight-msg.on .sr-btn');
      } else if (st.t === 'puzzle') {
        if (await pg.locator('.sr-fuse').count()) {
          if (gridDone === st.i) continue;
          const g = await pg.evaluate(() => { const gg = SR.mission._cur.puzzle.grid; return { hidden: gg.hidden, vals: gg.vals }; });
          for (const c of g.hidden) { const v = String(Math.round(g.vals[c] * 100) / 100); await pg.locator('.sr-chip-n', { hasText: new RegExp('^' + v.replace('.', '\\.') + '$') }).first().click(); await pg.locator('.sr-fcell.gap').nth(g.hidden.indexOf(c)).click(); }
          gridDone = st.i; await pg.waitForSelector('.sr-planok'); await pg.click('.sr-puz .sr-btn.sr-primary');
        } else if (await pg.locator('.sr-seqrow').count()) {
          const ans = await pg.evaluate(() => SR.mission._cur.puzzle.code.next);
          if (!(await pg.locator('.sr-seqin:disabled').count()) && !(await pg.locator('.sr-puz .sr-btn.sr-primary:text-is("Carry on")').count())) {
            await pg.fill('.sr-seqin >> nth=0', '1234567'); await pg.click('.sr-puz .sr-btn.sr-primary'); await pg.waitForTimeout(100); if (!(await pg.locator('.sr-puz .sr-plan-note').innerText()).match(/shut|Not yet/)) throw new Error('wrong code accepted');
            for (let k = 0; k < 3; k++) await pg.fill('.sr-seqin >> nth=' + k, String(ans[k]));
            await pg.click('.sr-puz .sr-btn.sr-primary'); await pg.waitForSelector('.sr-puz .sr-btn.sr-primary:text-is("Carry on")');
          }
          await pg.click('.sr-puz .sr-btn.sr-primary:text-is("Carry on")');
        }
      }
    } catch (e) { if (!/Timeout|detached|not attached|intercepts|not stable/.test(e.message)) throw e; }
  }
  await pg.waitForSelector('button:text-is("' + BACK + '")', { timeout: 5000 });
  await pg.screenshot({ path: shots + '/mission-debrief-' + TIER + '.png' });
  const promoted = await pg.locator('h2').allInnerTexts();
  await pg.click('button:text-is("' + BACK + '")'); await pg.waitForSelector('.sr-tiles');
  const res = await pg.evaluate(() => ({ grad: SR_DEBUG().S.game.grad, intro: SR_DEBUG().S.game.intro, tier: SR.tierProgress(SR_DEBUG().S.templates, SR_DEBUG().S.mastery, SR_DEBUG().S.settings).tier, banner: !!document.querySelector('.sr-msnban') }));
  if (roams !== (TIER ? 3 : 1)) throw new Error('expected three roam scenes, saw ' + roams);
  console.log('scenes:', log.join(' '), '| resumed:', resumed, '| promoted:', promoted.filter(x => /Promoted|Academy/.test(x)).join(), '| grad:', JSON.stringify(res.grad), '| tier now:', res.tier, '| banner left:', res.banner, '| saved to server:', !!(game && game.grad && game.grad[TIER]));
  if (TIER && !res.grad[TIER]) throw new Error('mission not recorded'); if (!TIER && (!res.intro || Object.keys(res.grad).length)) throw new Error('taster should set intro and graduate nothing'); if (TIER && TIER < 5 && res.tier !== TIER + 1) throw new Error('next tier did not open: ' + res.tier);
  console.log('errors:', errs.length ? errs : 'none');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
