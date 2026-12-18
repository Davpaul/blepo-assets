// Warm-up: a short scene, tap only the facts needed, then work out the answer with them.
// A wrong tap gives a new set; a wrong answer shows the working and still lets him start. SHOT=dir saves screenshots.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8786, r));
  const b = await chromium.launch(), errs = [], out = [];
  for (const mode of ['right', 'wrong', 'decoy']) {
    const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })).newPage(); pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**/wp-json/sats/v1/**', r => { if (r.request().url().endsWith('/state')) return r.fulfill({ json: { settings: { spot_warmup: true, spot_every: 1 }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: null, help: [] } }); return r.fulfill({ json: { ok: true } }); });
    await pg.goto('http://localhost:8786/'); await pg.waitForSelector('.sr-launch'); await pg.click('.sr-launch'); await pg.waitForSelector('.sr-piece');
    const q = await pg.evaluate(() => ({ rel: window.SR_SPOT.pieces.map(p => p.rel), ans: window.SR_SPOT.answer, scene: window.SR_SPOT.scene, unit: window.SR_SPOT.unit }));
    const scene = await pg.locator('.sr-scene').innerText();
    if (mode === 'decoy') {
      const k = q.rel.indexOf(false); await pg.locator('.sr-piece').nth(k).click();
      out.push({ mode, msg: await pg.locator('.sr-fb p').first().innerText(), again: await pg.locator('button:text-is("Try another")').count() });
    } else {
      for (let i = 0; i < q.rel.length; i++) if (q.rel[i]) await pg.locator('.sr-piece').nth(i).click();
      await pg.waitForSelector('text=Now work it out');
      if (process.env.SHOT && mode === 'right') await pg.screenshot({ path: process.env.SHOT + '/spot-work.png' });
      await pg.fill('.sr-spotans .sr-input', mode === 'right' ? (q.unit === '£' ? '£' + q.ans.toFixed(2) : String(q.ans)) : '1');
      await pg.click('.sr-fb button:text-is("Check")');
      await pg.waitForSelector('text=/Spot on|Not quite/');
      if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT + '/spot-' + mode + '.png', fullPage: true });
      const verdict = await pg.locator('.sr-fb h3').last().innerText();
      await pg.click('button:text-is("Start the questions")'); await pg.waitForSelector('.sr-qtext', { timeout: 6000 });
      out.push({ mode, scene, verdict, started: true });
    }
    await pg.close();
  }
  const ok = out[0].verdict === 'Spot on' && out[1].verdict === 'Not quite' && /true/.test(out[2].msg) && out[2].again === 1 && out.every(o => o.mode === 'decoy' || o.scene) && !errs.length;
  console.log(JSON.stringify(out), '| errors:', errs.length ? errs : 'none', ok ? 'OK' : 'FAIL');
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
