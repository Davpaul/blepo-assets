// Answers a tick, match, order, fill, sort, explain or draw question through the screen, right or wrong.
// Drawing on an SVG grid is answered through the answer object, everything else by tapping and typing.
module.exports = async function solveFmt(page, right) {
  const q = await page.evaluate(() => { const x = window.SR_DEBUG().qs.q; return JSON.parse(JSON.stringify(x)); });
  const f = q.fmt;
  if (f === 'tick') {
    const n = q.opts.length, pick = right ? q.right : [q.right.length < n ? [...Array(n).keys()].find(i => q.right.indexOf(i) < 0) : 0];
    for (const i of pick) await page.locator('.sr-tick').nth(i).click();
  } else if (f === 'match') {
    const rows = page.locator('.sr-mrow');
    for (let i = 0; i < q.left.length; i++) {
      if (q.given && q.given.indexOf(i) >= 0) continue;
      const j = right ? q.key[i] : (q.key[i] + 1) % q.rightOpts.length;
      await rows.nth(i).locator('.sr-chipbtn').nth(j).click();
    }
  } else if (f === 'order') {
    const seq = right ? q.key : q.key.slice().reverse();
    for (const i of seq) await page.locator('.sr-pool .sr-chipbtn').nth(i).click();
  } else if (f === 'fill') {
    const vals = await page.evaluate(() => { const x = window.SR_DEBUG().qs.q; return x.accept ? x.example.map(String) : x.blanks.map(b => b.type === 'sym' ? b.answer : (b.show || String(b.answer))); });
    const rows = page.locator('.sr-blankrow');
    for (let i = 0; i < q.blanks.length; i++) {
      const b = q.blanks[i];
      if (b.type === 'sym') { const opts = b.opts || ['<', '>', '=']; const v = right ? vals[i] : opts.find(o => o !== vals[i]); await rows.nth(i).locator('.sr-chipbtn', { hasText: v }).first().click(); }
      else await rows.nth(i).locator('input').fill(right ? vals[i] : '99999');
    }
  } else if (f === 'sort') {
    const rows = page.locator('.sr-sort tbody tr');
    for (let i = 0; i < q.opts.length; i++) for (let j = 0; j < q.cats.length; j++) {
      const want = right ? !!q.key[i][j] : !q.key[i][j];
      if (want) await rows.nth(i).locator('.sr-cellbtn').nth(j).click();
    }
  } else if (f === 'explain') {
    const words = (q.keys || []).map(k => k[0]).join(' ');
    await page.fill('.sr-explain textarea', 'It is because ' + words + ' when you check the numbers');
    await page.locator('.sr-explain .sr-choice').nth(right ? q.rightReason : (q.rightReason + 1) % q.reasons.length).click();
  } else if (f === 'draw') {
    await page.evaluate((right) => {
      const d = window.SR_DEBUG().qs, x = d.q.draw;
      let r;
      if (x.mode === 'cells' || x.mode === 'points') r = x.example ? x.example.map(c => Array.isArray(c) ? c[0] + ',' + c[1] : c) : x.key.map(c => c[0] + ',' + c[1]);
      else if (x.mode === 'bars') r = x.key.slice();
      else if (x.mode === 'sectors') r = Array.from({ length: x.count }, (_, i) => i);
      else r = x.key;
      if (!right) r = Array.isArray(r) ? r.slice(1) : r + 37;
      d.ui.get = () => r; d.ui.empty = () => false;
    }, right);
  }
  if (f !== 'explain' && await page.locator('.sr-act .sr-work').count()) await page.fill('.sr-act .sr-work', 'first line\nsecond line');
  await page.click('.sr-act button:text-is("Check")');
};
