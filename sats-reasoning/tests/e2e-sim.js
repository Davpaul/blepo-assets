// End of a lesson offers "Time in the simulator": one short flight, then back to the ship. Nothing in it touches mastery.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8776, r));
  const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })).newPage(), errs = [], saved = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/wp-json/sats/v1/**', r => {
    const u = r.request().url();
    if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 1, daily_goal: 3, spot_warmup: false, unlock_all: true, strict_stage: 6 }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: null, help: [] } });
    if (u.endsWith('/game')) saved.push(r.request().postDataJSON());
    return r.fulfill({ json: { ok: true } });
  });
  await pg.goto('http://localhost:8776/?fast'); await pg.waitForSelector('.sr-launch');
  await pg.evaluate(() => { const S = window.SR_DEBUG().S; S.settings.disabled = S.templates.filter(t => t.id !== 'ops_double_less').map(t => t.id); S.templates.forEach(t => { S.mastery[t.id] = SR.newState(t, {}, []); S.mastery[t.id].stage = 3; S.mastery[t.id].att = 5; }); });
  await pg.click('.sr-launch'); await pg.waitForSelector('.sr-qtext'); await pg.click('button:text-is("Certain")');
  const ans = await pg.evaluate(() => window.SR_DEBUG().qs.q.answer);
  await pg.fill('.sr-input', String(ans)); await pg.click('button:text-is("Check")');
  await pg.click('button:text-matches("Next question|Finish the lesson")');
  await pg.waitForSelector('.sr-simcard', { timeout: 8000 });
  await pg.click('button:text-is("Start the simulator")');
  await pg.waitForSelector('.sr-flight-msg.on .sr-fgo', { timeout: 6000 }); if (process.env.SHOT) await pg.screenshot({ path: process.env.SHOT + '/sim-card.png' }); await pg.click('.sr-fgo'); if (process.env.SHOT) { await pg.waitForTimeout(1500); await pg.screenshot({ path: process.env.SHOT + '/sim-fly.png' }); }
  await pg.waitForSelector('.sr-flight-msg.on .sr-btn:text-is("Back to the ship")', { timeout: 90000 });
  const msg = await pg.locator('.sr-flight-msg.on').innerText();
  await pg.click('.sr-flight-msg.on .sr-btn');
  await pg.waitForSelector('.sr-tiles', { timeout: 6000 });
  const sim = await pg.evaluate(() => Object.assign({ credits: window.SR_DEBUG().S.game.credits }, window.SR_DEBUG().S.game.sim));
  console.log('end panel:', JSON.stringify(msg.replace(/\s+/g, ' ')), '| sim saved:', JSON.stringify(sim), '| errors:', errs.length ? errs : 'none');
  await b.close(); srv.close();
  process.exit(sim && sim.runs === 1 && sim.credits > 0 && /space credits/.test(msg) && /Score/.test(msg) && !errs.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
