// In the set-up step, tapping an earlier line's number uses that line's answer again.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8775, r));
  const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => { const u = r.request().url(); if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 3, daily_goal: 3, spot_warmup: false, unlock_all: true, disabled: [] }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: null, help: [] } }); return r.fulfill({ json: { ok: true } }); });
  await pg.goto('http://localhost:8775/'); await pg.waitForSelector('.sr-launch');
  await pg.evaluate(() => { const S = window.SR_DEBUG().S; S.settings.disabled = S.templates.filter(t => t.id !== 'ops_groups_left').map(t => t.id); });
  await pg.click('.sr-launch'); await pg.waitForSelector('.sr-qtext'); await pg.click('button:text-is("Certain")');
  await pg.waitForSelector('.sr-keys');
  const k = t => pg.locator('.sr-keys button:text-is("' + t + '")').first().click();
  await k('1'); await k('+'); await k('2'); await k('Then ↵');
  await k('3'); await k('+'); await k('4'); await k('Then ↵');
  await pg.locator('.sr-nref').first().click();          // use line 1 (3)
  await k('+'); await pg.locator('.sr-nref').nth(1).click(); // use line 2 (7)
  const text = await pg.locator('.sr-tape').innerText();
  console.log(JSON.stringify(text.replace(/\s+/g, ' ')), errs.length ? errs : 'no errors');
  await b.close(); srv.close();
  process.exit(/line 1/.test(text) && /line 2/.test(text) && !errs.length ? 0 : 1);
})();
