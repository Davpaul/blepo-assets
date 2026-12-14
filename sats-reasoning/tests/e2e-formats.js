// Every family that is answered by ticking, matching, ordering, filling blanks, sorting, explaining or drawing
// is shown on a phone-sized screen, answered right through the screen, and must be marked Correct.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const solveFmt = require('./fmt-helper');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const SR = globalThis.SR, all = SR.templates.map(t => t.id);
const fams = SR.templates.filter(t => { try { return !!SR.makeQuestion(t, 5).fmt; } catch (e) { return false; } }).map(t => t.id).filter(id => !process.env.ONLY || id.indexOf(process.env.ONLY) >= 0);
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8772, r));
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 390, height: 820 }, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let keep = null; const bad = [];
  await pg.route('**/wp-json/sats/v1/**', async r => {
    const u = r.request().url();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 1, daily_goal: 3, spot_warmup: false, unlock_all: true, strict_stage: 6, disabled: all.filter(x => x !== keep) }, mastery: { [keep]: { stage: +(process.env.STAGE || 3), p: 0.4, stAtt: 0, att: 2, ok: 1, recent: [], avg: 20, last: Date.now(), mastered: 0, v: 2 } }, game: null, custom: [], stats: {}, money: null, help: [] } });
    if (u.endsWith('/help')) return r.fulfill({ json: { items: [] } });
    return r.fulfill({ json: { ok: true } });
  });
  let n = 0;
  for (const id of fams) {
    keep = id;
    await pg.goto('http://localhost:8772/?' + id); await pg.waitForSelector('.sr-launch'); await pg.click('.sr-launch');
    await pg.waitForSelector('.sr-qtext'); await pg.click('button:text-is("Certain")');
    if (await pg.locator('.sr-planbox').count()) {
      const i = await pg.evaluate(() => { const q = window.SR_DEBUG().qs.q; return Array.from(document.querySelectorAll('.sr-planbox .sr-choice')).findIndex(x => x.textContent === q.plan); });
      await pg.locator('.sr-planbox .sr-choice').nth(i).click();
    }
    const wrongFirst = n % 3 === 0;
    try {
      if (wrongFirst) { await solveFmt(pg, false); await pg.waitForSelector('text=Have one more go', { timeout: 3000 }); await pg.reload(); await pg.waitForSelector('.sr-launch'); await pg.click('.sr-launch'); await pg.waitForSelector('.sr-qtext'); await pg.click('button:text-is("Certain")');
        if (await pg.locator('.sr-planbox').count()) { const i = await pg.evaluate(() => { const q = window.SR_DEBUG().qs.q; return Array.from(document.querySelectorAll('.sr-planbox .sr-choice')).findIndex(x => x.textContent === q.plan); }); await pg.locator('.sr-planbox .sr-choice').nth(i).click(); } }
      await solveFmt(pg, true);
      if (await pg.locator('text=/Mine showed these steps|Mine says the same/').count()) await pg.click('text=/Mine showed these steps|Mine says the same/');
      await pg.waitForSelector('.sr-fb h3', { timeout: 3000 });
      const head = await pg.locator('.sr-fb h3').first().getAttribute('aria-label');
      if (head !== 'Correct') { bad.push(id + ': ' + head); await pg.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/fmt-' + id + '.png', fullPage: true }); }
    } catch (e) { bad.push(id + ': ' + e.message.split('\n')[0]); await pg.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/fmt-' + id + '.png', fullPage: true }); }
    if (process.env.SHOTS) await pg.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/shot-' + id + '.png', fullPage: true });
    n++;
  }
  console.log('format families checked:', n, '| failed:', bad.length ? bad : 'none', '| page errors:', errs.length ? errs.slice(0, 5) : 'none');
  if (bad.length || errs.length) process.exitCode = 1;
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
