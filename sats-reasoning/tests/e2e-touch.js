// Touch: Nova fires from a second finger while the first steers, the notebook keeps one stroke at a time
// and drops the palm's mark when the Pencil lands, and the page refuses pinch zoom.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8781, r));
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const pg = await ctx.newPage(), errs = [], out = {};
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => { const u = r.request().url(); if (u.endsWith('/state')) return r.fulfill({ json: { settings: { spot_warmup: false }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: null, help: [] } }); return r.fulfill({ json: { ok: true } }); });
  await pg.goto('http://localhost:8781/?god'); await pg.waitForSelector('.sr-tiles');
  const cdp = await ctx.newCDPSession(pg);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p[0], y: p[1], id: p[2] !== undefined ? p[2] : i })) });

  // 1. Nova with a second finger while the first is steering
  await pg.evaluate(() => window.SR_DEBUG().sim({ nova: 2, spread: 1 }));
  await pg.waitForSelector('.sr-fgo'); await pg.click('.sr-fgo'); await pg.waitForTimeout(1500);
  const cv = await pg.locator('.sr-flight-cv').boundingBox(), nb = await pg.locator('.sr-nova').boundingBox();
  const steer = [cv.x + cv.width / 2, cv.y + cv.height * 0.7, 1];
  await touch('touchStart', [steer]); await touch('touchMove', [[steer[0] + 30, steer[1], 1]]);
  await touch('touchStart', [[steer[0] + 30, steer[1], 1], [nb.x + nb.width / 2, nb.y + nb.height / 2, 2]]);
  await pg.waitForTimeout(150);
  out.novaLeft = await pg.evaluate(() => SR.mission._simInst.state().nova);
  await touch('touchEnd', []);
  out.spreadShots = await pg.evaluate(() => SR.mission._simInst.state().shots.filter(s => s.vx).length);
  await pg.click('.sr-mleave').catch(() => {}); await pg.evaluate(() => SR.mission._simInst.skip()).catch(() => {});
  await pg.goto('http://localhost:8781/?god'); await pg.waitForSelector('.sr-tiles');

  // 2. Notebook: synthetic pointer events with pen and touch types
  await pg.evaluate(() => SR.ink.open()); await pg.waitForSelector('.sr-notebook.open');
  out.book = await pg.evaluate(() => {
    const cv = document.querySelector('.sr-nb-canvas'), r = cv.getBoundingClientRect(), res = {};
    const ev = (t, id, type, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: type, clientX: r.left + x, clientY: r.top + y, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1 }));
    // palm lands first, then the Pencil: the palm's mark goes, the Pencil's stays
    ev('pointerdown', 5, 'touch', 200, 300); ev('pointermove', 5, 'touch', 220, 320);
    ev('pointerdown', 6, 'pen', 40, 40); ev('pointermove', 6, 'pen', 90, 60); ev('pointermove', 5, 'touch', 260, 360);
    ev('pointerup', 6, 'pen', 90, 60); ev('pointerup', 5, 'touch', 260, 360);
    res.afterPalm = SR.ink.bookStrokes();
    // a finger straight after the Pencil is the palm: ignored
    ev('pointerdown', 7, 'touch', 100, 200); ev('pointermove', 7, 'touch', 150, 220); ev('pointerup', 7, 'touch', 150, 220);
    res.afterFinger = SR.ink.bookStrokes();
    // a second pen-down during a stroke does not split it
    ev('pointerdown', 8, 'pen', 40, 120); ev('pointermove', 8, 'pen', 80, 140); ev('pointerdown', 9, 'touch', 300, 400); ev('pointermove', 8, 'pen', 120, 150); ev('pointerup', 8, 'pen', 120, 150);
    res.afterTwo = SR.ink.bookStrokes();
    return res;
  });
  // 3. Zoom guards
  out.gesture = await pg.evaluate(() => { const e = new Event('gesturestart', { cancelable: true }); document.dispatchEvent(e); return e.defaultPrevented; });
  const ok = out.novaLeft === 1 && out.book.afterPalm === 1 && out.book.afterFinger === 1 && out.book.afterTwo === 2 && out.gesture && !errs.length;
  console.log(JSON.stringify(out), '| errors:', errs.length ? errs : 'none', ok ? 'OK' : 'FAIL');
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
