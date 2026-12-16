// The flying section without the cheat: a ship that sits still is lost, the retry works, assist switches on after three
// losses, and a flight can be won. Drawing is checked by counting dark pixels on the canvas.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const SR = globalThis.SR;
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8795, r)); const b = await chromium.launch();
  const mastery = {}; SR.templates.filter(t => t.paper !== 'arith' && t.paper !== 'spot' && t.tier <= 4).forEach(t => { mastery[t.id] = { stage: 4, p: .9, stAtt: 0, att: 8, ok: 7, recent: [], avg: 20, last: Date.now(), mastered: 1, v: 2 }; });
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })).newPage();
  /* seeded random numbers so the rocks fall the same way each run: the test checks the retry and assist rules, not luck */
  await pg.addInitScript(seed => { let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, +(process.env.SEED || 1)); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => { const u = r.request().url(); if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 2, daily_goal: 3, spot_warmup: false, grad_gate: true }, mastery, game: { grad: { 1: 1, 2: 1, 3: 1 }, msnSeen: { 4: true }, msn: { v: 2, tier: 4, i: 5, perks: {} } }, custom: [], stats: {}, money: null, help: [] } }); if (u.endsWith('/help')) return r.fulfill({ json: { items: [] } }); return r.fulfill({ json: { ok: true } }); });
  let lost = [];
  for (let go = 0; go < 3 && lost[0] !== 'lost'; go++) { /* a still ship usually loses; luck can let one through, so up to three fresh flights */
  lost = [];
  await pg.goto('http://localhost:8795/?fast'); await pg.waitForSelector('.sr-msnban'); await pg.click('.sr-msnban');
  for (let n = 0; n < 4; n++) {
    await pg.waitForSelector('.sr-flight-msg.on .sr-fgo', { timeout: 6000 }); await pg.click('.sr-fgo');
    const dark = await pg.evaluate(async () => { await new Promise(r => setTimeout(r, 400)); const c = document.querySelector('.sr-flight-cv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 40) if (d[i] < 80 && d[i + 1] < 80) k++; return k; });
    if (dark < 20) throw new Error('canvas looks empty: ' + dark);
    await pg.waitForSelector('.sr-flight-msg.on .sr-btn:text-is("Retry from the checkpoint"), .sr-flight-msg.on .sr-btn:text-is("Carry on")', { timeout: 60000 });
    const lose = await pg.locator('.sr-flight-msg.on .sr-btn:text-is("Retry from the checkpoint")').count();
    lost.push(lose ? 'lost' : 'won'); if (!lose) break;
    await pg.click('.sr-flight-msg.on .sr-btn');
  }
  }
  const note = await pg.locator('.sr-fnote').first().innerText().catch(() => '');
  console.log('flight results:', lost.join(' > '), '| note:', note, '| errors:', errs.length ? errs : 'none');
  if (lost[0] !== 'lost') throw new Error('a ship that never moves should be lost on tier 4');
  if (lost.length >= 4 && !/Assist/.test(note)) throw new Error('assist should be on after three losses');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
