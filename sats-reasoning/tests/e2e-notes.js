// Screenshots of the space layer with motion on: home, panels, the frame transition, the notebook and the lock.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = process.env.OUT || '/tmp/shots';
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((req, res) => {
  let f = req.url === '/' || req.url.startsWith('/?') ? '/tests/harness.html' : req.url.split('?')[0];
  const p = path.join(root, f);
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html' });
  res.end(fs.readFileSync(p));
});
(async () => {
  await new Promise(r => srv.listen(8790, r));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const hist = Array.from({ length: 14 }, (_, i) => ({ d: new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10), n: 10, ok: (i * 7) % 11, met: false }));
  let lock = null;
  await pg.route('**/wp-json/sats/v1/**', async route => {
    const u = route.request().url();
    if (u.endsWith('/state')) {
      const SR = {}; // mastery is filled in the page
      return route.fulfill({ json: { settings: { money_on: true, session_len: 6, daily_goal: 10, spot_warmup: false, help_after: 2 }, mastery: {}, game: { xp: 140, img: 2, n: 63, facts: ['saturn-floats', 'venus-day'], open: { frac_of_amount: { clean: 1, wrong: 1, title: 'Fraction of an amount' } }, weak: { angles_triangle: { since: Date.now(), days: ['2026-12-01'], title: 'Missing angle in a triangle' } } }, custom: [], stats: { today: 4, ok: 4, streak: 5, history: hist }, money: { earned: 412, paid: 300, today: 4, cap: 30, per: 1, bonus: 50 }, help: [], lock } });
    }
    if (u.includes('/lock') && route.request().method() === 'POST') { lock = route.request().postDataJSON().lock; return route.fulfill({ json: { ok: true } }); }
    if (u.endsWith('/lock')) return route.fulfill({ json: { lock } });
    if (u.endsWith('/help')) return route.fulfill({ json: { items: [] } });
    return route.fulfill({ json: { ok: true } });
  });
  await pg.goto('http://localhost:8790/');
  await pg.waitForSelector('.sr-tiles'); await pg.waitForTimeout(2600);
  await pg.screenshot({ path: out + '/01-home.png' });
  console.log(await pg.evaluate(() => Array.from(document.querySelectorAll('.sr-tile')).map(t => t.textContent)));
  await pg.screenshot({ path: out + '/01b-home-full.png', fullPage: false });
  await pg.mouse.click(330, 160); await pg.waitForTimeout(300);
  await pg.screenshot({ path: out + '/02-ripple.png' });
  await pg.click('.sr-ticker'); await pg.waitForTimeout(1500);
  await pg.screenshot({ path: out + '/03-money.png' });
  await pg.click('.sr-x'); await pg.waitForTimeout(800);
  await pg.locator('.sr-solar .planet').nth(3).dispatchEvent('click'); await pg.waitForTimeout(1500);
  await pg.screenshot({ path: out + '/04-planet.png' });
  await pg.click('.sr-x'); await pg.waitForTimeout(800);
  await pg.locator('.sr-tile', { hasText: 'Space fact' }).click(); await pg.waitForTimeout(3200);
  await pg.screenshot({ path: out + '/05-fact.png' });
  await pg.click('.sr-x'); await pg.waitForTimeout(800);
  await pg.locator('.sr-tile', { hasText: 'Difficulty' }).click(); await pg.waitForTimeout(1500);
  await pg.screenshot({ path: out + '/06-tier.png' });
  await pg.click('.sr-x'); await pg.waitForTimeout(800);
  await pg.click('.sr-launch');
  for (const t of [500, 900, 1500, 2300]) { await pg.waitForTimeout(t === 500 ? 500 : t - [500, 900, 1500, 2300][[500, 900, 1500, 2300].indexOf(t) - 1]); await pg.screenshot({ path: out + '/07-frame-' + t + '.png' }); }
  await pg.waitForSelector('.sr-qtext'); await pg.waitForTimeout(2500);
  await pg.screenshot({ path: out + '/08-question.png' });
  await pg.click('.sr-nbtn'); await pg.waitForTimeout(800);
  const box = await pg.locator('.sr-nb-canvas').boundingBox();
  async function scribble(y) { await pg.mouse.move(box.x + 40, box.y + y); await pg.mouse.down(); for (let i = 0; i < 20; i++) await pg.mouse.move(box.x + 40 + i * 6, box.y + y + Math.sin(i / 3) * 10); await pg.mouse.up(); }
  const n = () => pg.evaluate(() => SR.ink.bookStrokes());
  await scribble(60); await scribble(160);
  const n2 = await n();
  await pg.click('.sr-nb-tools button:has-text("Eraser")');
  await pg.mouse.move(box.x + 100, box.y + 60); await pg.mouse.down(); await pg.mouse.move(box.x + 100, box.y + 70); await pg.mouse.up();
  const n1 = await n();
  await pg.click('.sr-nb-tools button:has-text("New page")');
  const n0 = await n(), p2 = await pg.evaluate(() => SR.ink.bookPages());
  await pg.click('.sr-nb-tools button:has-text("Back page")');
  const nb = await n(), p1 = await pg.evaluate(() => SR.ink.bookPages());
  await pg.click('.sr-nb-tools button:has-text("Next page")');
  const nf = await n();
  console.log('strokes', n2, '->', n1, '->', n0, '| back', nb, '| forward', nf, '|', p2, p1, errs.length ? errs : 'no errors');
  await b.close(); srv.close();
  process.exit(n2 === 2 && n1 === 1 && n0 === 0 && nb === 1 && nf === 0 && p2 === 'Page 2 of 2' && p1 === 'Page 1 of 2' && !errs.length ? 0 : 1);
})();
