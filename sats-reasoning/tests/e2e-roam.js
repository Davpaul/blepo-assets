// Free roam: the ship follows a dragged finger, FIRE breaks rocks, a beacon pays out when you linger, the gate ends the scene.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
['engine', 'papers', 'types', 'templates', 'templates2', 'templates3', 'templates4', 'templates5'].forEach(f => require(root + '/assets/sr-' + f + '.js'));
const SR = globalThis.SR;
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8798, r)); const b = await chromium.launch();
  const mastery = {}; SR.templates.filter(t => t.paper !== 'arith' && t.paper !== 'spot' && t.tier <= 3).forEach(t => { mastery[t.id] = { stage: 4, p: .9, stAtt: 0, att: 8, ok: 7, recent: [], avg: 20, last: Date.now(), mastered: true }; });
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: false })).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => { const u = r.request().url(); if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 2, daily_goal: 3, spot_warmup: false, strict_stage: 6, disabled: [], grad_gate: true }, mastery, game: { grad: { 1: 1, 2: 1 }, msn: { v: 2, tier: 3, i: 2, perks: {}, at: Date.now() } }, custom: [], stats: {}, money: null, help: [] } }); return r.fulfill({ json: { ok: true, items: [] } }); });
  await pg.goto('http://localhost:8798/?god'); await pg.waitForSelector('.sr-alert-b'); await pg.click('.sr-alert-b');
  await pg.waitForSelector('.sr-flight-msg.on .sr-fgo'); await pg.click('.sr-fgo'); await pg.waitForTimeout(300);
  const st = () => pg.evaluate(() => { const s = SR.mission._cur.roam.state(); return { x: s.x, y: s.y, a: s.a, rocks: s.rocks.length, shots: s.shots.length, ore: s.got, scanned: s.scanned, perks: s.perks, bump: s.t }; });
  const s0 = await st();
  const box = await pg.locator('.sr-flight-cv').boundingBox();
  await pg.mouse.move(box.x + box.width * .85, box.y + box.height * .15); await pg.mouse.down(); await pg.waitForTimeout(2200); await pg.mouse.up();
  const s1 = await st(); const moved = Math.hypot(s1.x - s0.x, s1.y - s0.y);
  if (moved < 120) throw new Error('the ship barely moved: ' + moved); if (!(s1.x > s0.x && s1.y < s0.y)) throw new Error('the ship should head up and right');
  /* fire at a rock placed right in front of the nose */
  await pg.evaluate(() => { const s = SR.mission._cur.roam.state(); s.vx = s.vy = 0; s.a = 0; s.rocks = []; s.rocks.push({ x: s.x, y: s.y - 120, size: 1, r: 10, vx: 0, vy: 0, a: 0, va: 0, hp: 1, rk: SR.ship.makeRock(10, (a, b) => a + (b - a) / 2) }); });
  const rocksBefore = (await st()).rocks;
  const fb = await pg.locator('.sr-fire').boundingBox(); await pg.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await pg.mouse.down(); await pg.waitForTimeout(900); const mid = await st(); await pg.mouse.up();
  const after = await st(); if (mid.shots === 0 && after.rocks >= rocksBefore) throw new Error('FIRE did nothing'); if (after.ore < 1 && after.rocks >= rocksBefore) throw new Error('the rock in front should have broken');
  /* park beside a beacon */
  await pg.evaluate(() => { const s = SR.mission._cur.roam.state(); const bc = s.beacons[0]; s.x = bc.x + 20; s.y = bc.y; s.vx = s.vy = 0; });
  await pg.waitForTimeout(1900); const sc = await st(); if (sc.scanned !== 1) throw new Error('beacon not scanned'); if (sc.perks.token + sc.perks.shield < 1) throw new Error('beacon gave nothing');
  const dark = await pg.evaluate(() => { const c = document.querySelector('.sr-flight-cv'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 40) if (d[i] > 150) n++; return n; });
  if (dark < 20) throw new Error('canvas looks empty');
  await pg.evaluate(() => SR.mission._cur.roam.warp()); await pg.waitForSelector('.sr-flight-msg.on .sr-btn:text-is("Carry on")');
  const before = await pg.evaluate(() => Object.assign({}, SR.mission._cur.ms.perks)); await pg.click('.sr-flight-msg.on .sr-btn');
  await pg.waitForFunction(() => SR.mission._cur.ms.i === 3); const afterP = await pg.evaluate(() => Object.assign({}, SR.mission._cur.ms.perks));
  if (afterP.token + afterP.shield <= before.token + before.shield) throw new Error('perks not carried into the mission: ' + JSON.stringify([before, afterP]));
  console.log('roam: moved', Math.round(moved), 'px | fire ok | beacon paid', JSON.stringify(sc.perks), '| perks carried', JSON.stringify(afterP), '| errors:', errs.length ? errs : 'none');
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
