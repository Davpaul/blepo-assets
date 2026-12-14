// A kind of question missed again and again locks the lesson until a grown-up clears it.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'templates', 'templates2', 'templates3'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const all = globalThis.SR.templates.map(t => t.id), keep = 'num_roman';
const srv = http.createServer((q, r) => { const f = q.url === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8771, r));
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  let stuckPosted = null, cleared = false;
  await pg.route('**/wp-json/sats/v1/**', async r => {
    const u = r.request().url();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 3, daily_goal: 3, spot_warmup: false, unlock_all: true, strict_stage: 6, stuck_after: 3, disabled: all.filter(x => x !== keep) }, mastery: {}, game: null, custom: [], stats: {}, money: null, stuck: cleared ? null : (stuckPosted ? { tid: keep, title: 'Roman numerals', wrong: 3 } : null) } });
    if (u.endsWith('/stuck/clear')) { const d = r.request().postDataJSON(); if (d.pin !== '1234') return r.fulfill({ status: 403, json: { code: 'bad_pin' } }); cleared = true; return r.fulfill({ json: { ok: true, tid: keep } }); }
    if (u.endsWith('/stuck')) { stuckPosted = r.request().postDataJSON(); return r.fulfill({ json: { ok: true } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await pg.goto('http://localhost:8771/'); await pg.waitForSelector('.sr-launch'); await pg.click('.sr-launch');
  for (let i = 0; i < 3; i++) {
    await pg.waitForSelector('.sr-qtext'); await pg.click('button:text-is("Certain")');
    await pg.click('text=Show the choices'); await pg.waitForTimeout(4200);
    const idx = await pg.evaluate(() => { const d = window.SR_DEBUG(); const a = SR.show(d.qs.q); return Array.from(document.querySelectorAll('.sr-choice')).findIndex(x => x.textContent.replace(/\s/g, '') === a.replace(/\s/g, '')); });
    await pg.locator('.sr-choice').nth((idx + 1) % 4).click();
    await pg.waitForSelector('text=/Not quite|Time is up/');
    await pg.click('button:text-matches("Next question|Continue|Finish the lesson")');
  }
  await pg.waitForSelector('text=Time to ask for help');
  if (!stuckPosted) throw new Error('server was not told');
  await pg.fill('input[type=password]', '0000'); await pg.click('text=Clear'); await pg.waitForSelector('text=did not work');
  await pg.fill('input[type=password]', '1234'); await pg.click('text=Clear'); await pg.waitForSelector('.sr-launch');
  const label = await pg.locator('.sr-launch').innerText();
  console.log('stuck posted:', JSON.stringify(stuckPosted), '| after clear button reads:', label, '| errors:', errs.length ? errs : 'none');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
