// The hangar: credits show on the home tile, a part can be tried on, bought and fitted, a dear one cannot be bought,
// and the fitted look is saved and used by the flying. SHOT=dir saves phone and iPad screenshots.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8777, r));
  const b = await chromium.launch(); let fail = 0;
  for (const vp of [{ n: 'phone', w: 390, h: 844 }, { n: 'ipad', w: 820, h: 1180 }]) {
    const pg = await (await b.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: 1, reducedMotion: 'reduce' })).newPage(), errs = [], saved = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**/wp-json/sats/v1/**', r => { const u = r.request().url(); if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 3 }, mastery: {}, game: { intro: 1, credits: 300 }, custom: [], stats: {}, money: null, help: [] } }); if (u.endsWith('/game')) saved.push(r.request().postDataJSON().game); return r.fulfill({ json: { ok: true } }); });
    await pg.goto('http://localhost:8777/'); await pg.waitForSelector('.sr-tiles');
    const tile = await pg.locator('.sr-tile', { hasText: 'Hangar' }).innerText();
    await pg.locator('.sr-tile', { hasText: 'Hangar' }).click(); await pg.waitForSelector('.sr-hangar'); await pg.waitForTimeout(500);
    const lit = await pg.evaluate(() => { const c = document.querySelector('.sr-hprev'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 200) n++; return n; });
    await pg.locator('.sr-hitem', { hasText: 'Dart' }).click();
    const label = await pg.locator('.sr-hact').innerText();
    await pg.click('.sr-hact'); await pg.waitForTimeout(200);
    const after = await pg.evaluate(() => { const S = window.SR_DEBUG().S; return { credits: S.game.credits, frame: S.game.ship && S.game.ship.frame, look: SR.ship.look.frame }; });
    await pg.locator('.sr-hitem', { hasText: 'Saucer' }).click();
    const dear = await pg.locator('.sr-hact').isDisabled();
    await pg.locator('.sr-htab', { hasText: 'Paint' }).click(); await pg.locator('.sr-hitem', { hasText: 'Crimson' }).click(); await pg.click('.sr-hact');
    if (process.env.SHOT) console.log('scroll', await pg.evaluate(() => [scrollY, document.querySelector('.sr-hangar').getBoundingClientRect().top, getComputedStyle(document.querySelector('.sr-hud'), '::before').height]));
    if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT + '/hangar-' + vp.n + '.png', fullPage: !process.env.VIEW });
    await pg.click('.sr-mleave'); await pg.waitForSelector('.sr-tiles');
    const last = saved[saved.length - 1] || {};
    const ok = /Hangar\s*300/i.test(tile.replace(/\s+/g, ' ')) && lit > 50 && /Buy for 180/i.test(label) && after.credits === 120 && after.frame === 'dart' && after.look === 'dart' && dear && last.ship && last.ship.paint === 'crimson' && last.credits === 40 && !errs.length;
    console.log(vp.n, '| tile', JSON.stringify(tile.replace(/\s+/g, ' ')), '| preview lit', lit, '| button', JSON.stringify(label), '| after buy', JSON.stringify(after), '| dear disabled', dear, '| saved', JSON.stringify({ ship: last.ship, credits: last.credits, owned: last.owned }), '| errors', errs.length ? errs : 'none', ok ? 'OK' : 'FAIL');
    if (!ok) fail = 1;
  }
  await b.close(); srv.close(); process.exit(fail);
})().catch(e => { console.error(e); process.exit(1); });
