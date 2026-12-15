// The bar chart in a question must lay out as rows with visible bars (the HUD's .sr-bars rule once squashed it).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((req, res) => {
  const f = req.url === '/' || req.url.startsWith('/?') ? '/tests/harness.html' : req.url.split('?')[0], p = path.join(root, f);
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); res.end(fs.readFileSync(p));
});
(async () => {
  await new Promise(r => srv.listen(8798, r));
  const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => r.fulfill({ json: r.request().url().endsWith('/state') ? { settings: { session_len: 6 }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: {}, help: [] } : { ok: true } }));
  await pg.goto('http://localhost:8798/?intro=0'); await pg.waitForSelector('.sr-tiles'); await pg.waitForTimeout(800);
  // build the real question markup with the app's own code path
  const r = await pg.evaluate(() => {
    const tpl = SR.templates.find(t => t.id === 'stats_bars'), q = SR.makeQuestion(tpl, 7);
    const host = document.querySelector('.sr-app') || document.body;
    const box = document.createElement('div'); box.className = 'sr-bars';
    q.bars.labels.forEach((l, i) => { const row = document.createElement('div'); row.className = 'sr-barrow'; row.innerHTML = '<span class="sr-barlab">' + l + '</span><span class="sr-bar-fill" style="width:' + (q.bars.values[i] / q.bars.max * 100) + '%"></span><span class="sr-barval">' + q.bars.values[i] + '</span>'; box.appendChild(row); });
    host.appendChild(box);
    const cs = getComputedStyle(box), fills = [...box.querySelectorAll('.sr-bar-fill')].map(f => Math.round(f.getBoundingClientRect().width));
    return { display: cs.display, height: Math.round(box.getBoundingClientRect().height), fills };
  });
  console.log(JSON.stringify(r), errs.length ? errs : 'no errors');
  await b.close(); srv.close();
  process.exit(r.display === 'block' && r.height > 60 && r.fills.every(w => w > 10) && !errs.length ? 0 : 1);
})();
