// Saving when things go wrong: an expired nonce is refreshed and the save retried, a game save that fails offline
// stays on the device and wins over an older server copy on the next load, and it is sent once the line is back.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8796, r)); const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  let mode = 'expired', posts = [], server = { intro: 1, credits: 10, at: 1000 };
  await pg.route('**/wp-admin/admin-ajax.php*', r => r.fulfill({ body: 'abc123def0' }));
  await pg.route('**/wp-json/sats/v1/**', r => {
    const u = r.request().url(), nonce = r.request().headers()['x-wp-nonce'];
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { spot_warmup: false, session_len: 4 }, mastery: {}, game: server, custom: [], stats: {}, money: null, help: [] } });
    if (u.endsWith('/game')) {
      if (mode === 'offline') return r.abort();
      if (mode === 'expired' && nonce !== 'abc123def0') return r.fulfill({ status: 403, json: { code: 'rest_cookie_invalid_nonce', message: 'Cookie check failed' } });
      const g = JSON.parse(r.request().postData()).game; posts.push({ nonce, credits: g.credits }); server = g; return r.fulfill({ json: { ok: true } });
    }
    return r.fulfill({ json: { ok: true, items: [] } });
  });
  const res = {};
  await pg.goto('http://localhost:8796/'); await pg.waitForSelector('.sr-tiles');
  /* 1: expired nonce */
  await pg.evaluate(() => { const d = SR_DEBUG(); d.S.game.credits = 50; });
  await pg.evaluate(() => SR_DEBUG().save());
  await pg.waitForTimeout(300);
  res.expired = posts.slice(-1)[0];
  /* 2: offline save stays on the device */
  mode = 'offline';
  await pg.evaluate(() => { const d = SR_DEBUG(); d.S.game.credits = 75; return d.save(); });
  await pg.waitForTimeout(300);
  res.kept = await pg.evaluate(() => JSON.parse(localStorage.getItem('sr_game_7') || 'null'));
  /* 3: reload with the server behind: the device copy wins, and is sent */
  mode = 'ok'; server = { intro: 1, credits: 50, at: 2000 };
  await pg.reload(); await pg.waitForSelector('.sr-tiles'); await pg.waitForTimeout(400);
  res.afterReload = await pg.evaluate(() => SR_DEBUG().S.game.credits);
  res.sent = posts.slice(-1)[0];
  res.cleared = await pg.evaluate(() => localStorage.getItem('sr_game_7') === null);
  /* 4: a reload mid-lesson offers to carry on, with the lesson so far */
  await pg.click('.sr-launch'); await pg.waitForSelector('.sr-q');
  await pg.evaluate(() => { const d = SR_DEBUG(); d.sess.ok = 2; d.sess.i = 3; });
  await pg.evaluate(() => SR_DEBUG().next());
  await pg.reload(); await pg.waitForSelector('.sr-tiles');
  res.button = (await pg.locator('.sr-launch').innerText()).replace(/\s+/g, ' ');
  await pg.click('.sr-launch'); await pg.waitForSelector('.sr-q');
  res.resumed = await pg.evaluate(() => { const d = SR_DEBUG(); return { ok: d.sess.ok, i: d.sess.i, open: d.sess.open === d.S.game.open }; });
  await pg.evaluate(() => SR_DEBUG().home());
  res.afterStop = await pg.evaluate(() => localStorage.getItem('sr_sess_7') === null);
  console.log(JSON.stringify(res), '| errors:', errs.length ? errs : 'none');
  if (!res.expired || res.expired.nonce !== 'abc123def0' || res.expired.credits !== 50) throw new Error('expired nonce was not refreshed and retried');
  if (!res.kept || res.kept.credits !== 75) throw new Error('offline game save was not kept on the device');
  if (res.afterReload !== 75 || !res.sent || res.sent.credits !== 75 || !res.cleared) throw new Error('device copy did not win or was not sent');
  if (!/Carry on your lesson/.test(res.button) || res.resumed.ok !== 2 || !res.resumed.open || !res.afterStop) throw new Error('lesson did not resume after a reload');
  if (errs.length) throw new Error('page errors');
  console.log('OK'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
