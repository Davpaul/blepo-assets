// "To prove": a slipped kind needs two clean right answers, only a wrong answer resets the count, and a lesson
// ends eight questions after the target is banked even if something is still owed. What is left carries over.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const srv = http.createServer((q, r) => { const f = q.url.split('?')[0] === '/' ? '/tests/harness.html' : q.url.split('?')[0]; const p = path.join(root, f); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(fs.readFileSync(p)); });
(async () => {
  await new Promise(r => srv.listen(8783, r));
  const b = await chromium.launch(), out = {}, errs = [];
  async function lesson(plan) {
    const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })).newPage();
    pg.on('pageerror', e => errs.push(e.message));
    await pg.route('**/wp-json/sats/v1/**', r => { const u = r.request().url(); if (u.endsWith('/state')) return r.fulfill({ json: { settings: { session_len: 1, daily_goal: 3, spot_warmup: false, unlock_all: true, strict_stage: 6, help_after: 99 }, mastery: {}, game: { intro: 1 }, custom: [], stats: {}, money: null, help: [] } }); if (u.endsWith('/help')) return r.fulfill({ json: { items: [] } }); return r.fulfill({ json: { ok: true } }); });
    await pg.goto('http://localhost:8783/?fast'); await pg.waitForSelector('.sr-launch');
    await pg.evaluate(() => { const S = window.SR_DEBUG().S; S.settings.disabled = S.templates.filter(t => t.id !== 'ops_double_less').map(t => t.id); S.templates.forEach(t => { S.mastery[t.id] = SR.newState(t, {}, []); S.mastery[t.id].stage = 3; S.mastery[t.id].att = 5; }); S.templates.find(t => t.id === 'ops_double_less').fixedStage = 3; });
    await pg.click('.sr-launch');
    const trail = [];
    for (let i = 0; i < 30; i++) {
      if (await pg.locator('.sr-simcard, .sr-summary, h2[aria-label^="Lesson"]').count()) break;
      await pg.waitForSelector('.sr-qtext', { timeout: 8000 });
      const how = plan[i] || 'x';
      if (how === 'h') { await pg.click('button:text-is("Hint")').catch(() => {}); }
      await pg.click('button:text-is("Certain")');
      const ans = await pg.evaluate(() => window.SR_DEBUG().qs.q.answer);
      if (!(await pg.locator('.sr-input').count())) { await pg.screenshot({ path: '/tmp/claude-0/s/750673217794/scratchpad/owed.png' }); console.log('NOINPUT', i, how, trail.join(' '), (await pg.locator('body').innerText()).slice(0, 600)); }
      await pg.fill('.sr-input', how === 'x' ? '-7' : String(ans)); await pg.click('button:text-is("Check")');
      if (await pg.locator('text=/Have one more go/').count()) { await pg.fill('.sr-input', '-8'); await pg.click('button:text-is("Check")'); }
      await pg.waitForSelector('button:text-matches("Next question|Finish the lesson|^Next$")', { timeout: 8000 });
      trail.push(how + ':' + await pg.evaluate(() => { const o = window.SR_DEBUG().S.game.open.ops_double_less; return o ? o.clean : '-'; }));
      await pg.click('button:text-matches("Next question|Finish the lesson|^Next$")');
      await pg.waitForTimeout(150);
    }
    const text = await pg.locator('body').innerText();
    const res = { trail: trail.join(' '), asked: trail.length, carried: /still to prove/.test(text), owed: await pg.evaluate(() => !!window.SR_DEBUG().S.game.open.ops_double_less) };
    await pg.close(); return res;
  }
  out.clear = await lesson(['x', 'o', 'h', 'o']);           // wrong, clean, hinted (no reset), clean: cleared
  out.stuck = await lesson(['x', 'o', 'x', 'x', 'x', 'x', 'x', 'x', 'x', 'x', 'x', 'x', 'x']); // keeps slipping after the target
  const ok = !out.clear.owed && out.clear.asked === 4 && /h:1/.test(out.clear.trail) && out.stuck.carried && out.stuck.owed && out.stuck.asked <= 11 && !errs.length;
  console.log(JSON.stringify(out), '| errors:', errs.length ? errs : 'none', ok ? 'OK' : 'FAIL');
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
