// Screenshots of mission scenes at phone and iPad sizes. Run: TIER=3 node tests/shots-mission.js  (writes to SHOTS_DIR)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const SR = globalThis.SR, TIER = +(process.env.TIER || 3), dir = process.env.SHOTS_DIR || '/tmp/claude-0/s/750673217794/scratchpad/shots';
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); r.end(fs.readFileSync(p)); });
const mastery = {}; SR.templates.filter(t => t.paper !== 'arith' && t.paper !== 'spot' && t.tier <= TIER).forEach(t => { mastery[t.id] = { stage: 4, p: .9, stAtt: 0, att: 8, ok: 7, recent: [], avg: 20, last: Date.now(), mastered: true }; });
const grad = {}; for (let t = 1; t < TIER; t++) grad[t] = 1;
const SIZES = process.env.ONLY ? { [process.env.ONLY]: { phone: { width: 390, height: 844 }, ipad: { width: 820, height: 1180 }, land: { width: 1180, height: 820 } }[process.env.ONLY] } : { phone: { width: 390, height: 844 }, ipad: { width: 820, height: 1180 } };
const SCENES = process.env.QUICK ? [[0, 'story'], [3, 'console']] : [[0, 'story'], [2, 'roam'], [3, 'console'], [5, 'flight'], [7, 'fuse'], [15, 'exam']];
(async () => {
  await new Promise(r => srv.listen(8797, r)); const b = await chromium.launch();
  for (const [sz, vp] of Object.entries(SIZES)) for (const [i, name] of SCENES) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' }), pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**/wp-json/sats/v1/**', async r => { const u = r.request().url();
      if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 2, daily_goal: 3, spot_warmup: false, strict_stage: 6, disabled: [], grad_gate: true }, mastery, game: { grad, msn: i ? { v: 2, tier: TIER, i, perks: {}, at: Date.now() } : null }, custom: [], stats: {}, money: null, help: [] } });
      return r.fulfill({ json: { ok: true, items: [] } }); });
    await pg.goto('http://localhost:8797/?god&fast'); 
    if (!i) { await pg.waitForSelector('.sr-alert'); await pg.screenshot({ path: `${dir}/${sz}-alert.png` }); await pg.click('.sr-alert-b'); }
    else { await pg.waitForSelector('.sr-msnban', { timeout: 15000 }).catch(() => {}); const a = await pg.locator('.sr-alert-b').count(); if (a) await pg.click('.sr-alert-b'); else await pg.click('.sr-msnban button, button.sr-msnban').catch(() => {}); }
    await pg.waitForTimeout(900);
    if (name === 'story') { for (let k = 0; k < 2; k++) { await pg.click('.sr-mctl button').catch(() => {}); await pg.waitForTimeout(200); } }
    if (name === 'roam') { await pg.click('.sr-fgo').catch(() => {}); await pg.waitForTimeout(1500); await pg.mouse.move(vp.width * .5 + 60, vp.height * .3); await pg.mouse.down(); await pg.waitForTimeout(1800); }
    if (name === 'flight') { await pg.click('.sr-fgo').catch(() => {}); await pg.waitForTimeout(2500); }
    if (name === 'console') { await pg.fill('.sr-minput', '1').catch(() => {}); await pg.click('.sr-mcard .sr-btn.sr-primary').catch(() => {}); await pg.waitForTimeout(300); }
    await pg.screenshot({ path: `${dir}/${sz}-${name}.png` });
    console.log(sz, name, errs.length ? errs : 'ok'); await ctx.close();
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
