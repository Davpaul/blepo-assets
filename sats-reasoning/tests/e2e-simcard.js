// The simulator button on the lesson summary, tapped on a touch iPad: it says it is starting, the simulator opens
// (not the home screen), and Go starts the flight.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8799, r)); const b = await chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => r.request().url().endsWith('/state') ? r.fulfill({ json: { settings: { spot_warmup: false, session_len: 2 }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: null, help: [] } }) : r.fulfill({ json: { ok: true, items: [] } }));
  await pg.goto('http://localhost:8799/'); await pg.waitForSelector('.sr-tiles');
  await pg.tap('.sr-launch'); await pg.waitForSelector('.sr-q');
  await pg.evaluate(() => { const d = SR_DEBUG(), r = (t, c) => ({ title: t, correct: c, dk: false, inTime: true, secs: 20, hinted: false, conf: 2 });
    d.sess.ok = 2; d.sess.i = 3; d.sess.results = [r('Fraction of an amount', false), r('Fraction of an amount', true), r('Ratio', true)]; d.sess.weakQ = []; d.S.game.open = {}; d.sess.open = d.S.game.open; d.next(); });
  await pg.waitForSelector('.sr-simgo'); await pg.waitForTimeout(3500);
  await pg.locator('.sr-simgo').scrollIntoViewIfNeeded(); await pg.tap('.sr-simgo');
  const said = await pg.locator('.sr-simgo').innerText().catch(() => '');
  await pg.waitForSelector('.sr-simwrap .sr-fgo', { timeout: 8000 });
  const home = await pg.locator('.sr-tiles').count();
  await pg.tap('.sr-fgo'); await pg.waitForTimeout(1200);
  const flying = await pg.evaluate(() => !document.querySelector('.sr-flight-msg.on') && !!document.querySelector('.sr-simwrap'));
  console.log('button said:', JSON.stringify(said), '| home shown:', home, '| flying:', flying, '| errors:', errs.length ? errs : 'none');
  if (!/starting/i.test(said) || home || !flying || errs.length) throw new Error('simulator did not start from the summary');
  console.log('OK'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
