const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((req, res) => { let f = req.url.split('?')[0]; if (f === '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<div id="srp-admin"></div><script>window.SRP_ADMIN={rest:"/wp-json/sats/v1/",nonce:"x"}</script>' + ['sr-engine','sr-papers','sr-types','sr-templates','sr-templates2','sr-templates3','sr-templates4','sr-templates5','sr-tricks','sr-game','sr-custom','sr-admin'].map(n => '<script src="/assets/' + n + '.js"></script>').join('')); } const p = path.join(root, f); if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8767, r));
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 900 } }), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const posted = [];
  await page.route('**/wp-json/sats/v1/**', async r => {
    const u = r.request().url();
    if (u.includes('admin/overview')) return r.fulfill({ json: { user: 7, people: [{ id: 7, name: 'Alex' }, { id: 1, name: 'Parent' }], mastery: { money_change: { stage: 3, p: 0.7, att: 5, ok: 4, recent: [1, 1, 0, 1], avg: 30, last: Date.now() - 86400000, stAtt: 2, mastered: 0 } }, game: { xp: 20, n: 20, img: 0, solved: [], helpLog: [{ tid: 'money_change', title: 'Change from a note', at: Date.now() }] }, help: [{ id: 'x1', tid: 'num_roman', title: 'Roman numerals', seed: 5, text: 'Write MCMXC as a number.', show: '1990', working: ['M = 1000', 'CM = 900', 'XC = 90'], at: '2026-12-14 18:00' }], recent: [{ created: '2026-12-14 18:40:00', tid: 'money_change', topic: 'Money', stage: 3, correct: '1', in_time: '1', hinted: '0', secs: '31', limit_secs: '120', given: '2.2', expected: '£2.20', working: '' }], daily: [{ d: '2026-12-14', n: '10', ok: '8' }], streak: 3, money: { earned: 120, paid: 50, today: 12, lvl: 2, days: {}, events: [{ d: '2026-12-14', type: 'level', p: 50, note: 'Reached level 2' }] }, calib: [{ conf: '1', n: '4', ok: '1' }, { conf: '3', n: '10', ok: '9' }], settings: { money_on: true, money_per: 1, money_cap: 30, money_levelup: 50, learner_id: 7, session_len: 10, daily_goal: 10, time_factor: 1, strict_stage: 4, arith: 'auto', unlock_all: false, disabled: [], spot_warmup: true, spot_every: 1, review_rate: 0.15, long_login: true, ntfy_on: false, ntfy_server: 'https://ntfy.sh', ntfy_topic: '', ntfy_token: '', ntfy_time: '18:30', ntfy_until: '21:30', ntfy_repeat: 30, app_url: '', help_after: 4, has_pin: false }, custom: [], cron: { next: 0 }, version: '1.0.0' } });
    posted.push(u.split('/sats/v1/')[1]); if (u.includes('admin/attempts')) return r.fulfill({ json: [{ created: '2026-12-13 18:00:00', tid: 'money_change', topic: 'Money', stage: 3, correct: '1', in_time: '1', hinted: '0', secs: '20' }, { created: '2026-12-14 18:00:00', tid: 'money_change', topic: 'Money', stage: 3, correct: '1', in_time: '1', hinted: '0', secs: '18' }] }); return r.fulfill({ json: { ok: true, updated: 1, count: 1 } });
  });
  await page.goto('http://localhost:8767/'); await page.waitForSelector('text=Recent days');
  for (const t of ['Skills', 'All question types', 'Settings', 'Reminders', 'Custom questions', 'Help']) { await page.click('button:text-is("' + t + '")'); await page.waitForTimeout(150); }
  await page.click('button:text-is("Custom questions")');
  await page.fill('input[placeholder="bake_sale"]', 'bake'); await page.fill('textarea[placeholder^="{name} sells"]', '{name} sells {a} {thing} and {b} more. How many?');
  await page.fill('textarea[placeholder^="a = int"]', 'a = int 12 40\nb = int 12 40\nname = name\nthing = thing'); await page.fill('input[placeholder="a+b"]', 'a+b');
  await page.click('text=Test and add'); await page.waitForSelector('text=Saved.');
  await page.click('button:text-is("Progress")'); await page.waitForSelector('text=Saved for you'); await page.click('text=We have been through them, clear'); await page.waitForSelector('text=Each kind is now on his list'); await page.waitForSelector('text=Pocket money'); await page.waitForSelector('text=Owed to him'); await page.click('text=Mark paid'); await page.waitForSelector('text=Recorded'); await page.click('text=Recalculate scores');
  await page.waitForSelector('text=Recalculated');
  console.log('posted:', posted.join(', ')); console.log('errors:', errs.length ? errs : 'none');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
