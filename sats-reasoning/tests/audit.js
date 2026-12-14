/* Audit every question family over many seeds:
 *  - numbers stay inside Year 6 limits (whole numbers to 10 million, at most 3 decimal places,
 *    no multiplying or dividing by a number with more digits than KS2 uses)
 *  - common wording slips
 *  - with PAPERS=dir set to a folder of the official papers as text, no run of 8 words is copied
 *    from a real paper. */
global.window = global;
const path = require('path'), fs = require('fs');
const A = path.join(__dirname, '..', 'assets') + '/';
const SR = require(A + 'sr-engine.js');
['sr-papers.js', 'sr-types.js', 'sr-templates.js', 'sr-templates2.js', 'sr-templates3.js', 'sr-templates4.js', 'sr-templates5.js'].forEach(f => require(A + f));
const N = +process.env.N || 400, problems = {};
function flag(id, msg, text) { const k = id + ': ' + msg; if (!problems[k]) problems[k] = text.slice(0, 160); }
let shingles = null;
if (process.env.PAPERS) {
  shingles = new Set();
  fs.readdirSync(process.env.PAPERS).filter(f => /_p[23]\.txt$/.test(f)).forEach(f => {
    const w = fs.readFileSync(path.join(process.env.PAPERS, f), 'utf8').toLowerCase().replace(/[^a-z0-9£%. ]+/g, ' ').split(/\s+/).filter(Boolean);
    for (let i = 0; i + 8 <= w.length; i++) shingles.add(w.slice(i, i + 8).join(' '));
  });
}
const BAD = [[/\b(flashe|loave|boxs|bunchs|leave the station)\b/i, 'misspelt word'], [/(^|[^.\d])1 (minutes|hours|days|boxes|pieces|coins|weeks|metres|years)\b/, '"1 things"'], [/\ba (8|11|18|80|8[0-9])\b/, '"a 8"'],
  [/\ba (octagonal|equilateral|isosceles|eight|octagon|apple|orange|egg|hour|irregular)\b/i, '"a" before a vowel'], [/\b([a-z]+) \1\b/i, 'repeated word'], [/(heav|mass|weigh)[^.?]*\blitres\b/i, 'mass in litres'], [/\bfive ten thousand\b/i, 'odd place value wording']];
let qn = 0;
SR.templates.forEach(t => {
  if (SR.retired[t.id]) return;
  for (let s = 1; s <= N; s++) {
    const q = SR.makeQuestion(t, s * 7919 + 101); qn++;
    const all = [q.text, (q.working || []).join(' '), q.fmt ? q.show : SR.show(q)].concat((q.opts || []).map(o => typeof o === 'string' ? o : (o.t || ''))).join(' | ');
    BAD.forEach(b => { if (b[0].test(q.text)) flag(t.id, b[1], q.text); });
    const nums = (q.text + ' ' + (q.fmt ? q.show : SR.show(q))).replace(/(\d),(\d{3})/g, '$1$2').replace(/(\d),(\d{3})/g, '$1$2').match(/\d+(\.\d+)?/g) || [];
    nums.forEach(n => {
      if (n.indexOf('.') >= 0 && n.split('.')[1].length > 3) flag(t.id, 'more than 3 decimal places', all);
      if (+n > 10000000) flag(t.id, 'number above 10 million', all);
    });
    if (/\b\d{5,}\b/.test(q.text.replace(/\b(19|20)\d\d\b/g, ''))) flag(t.id, 'big number without commas', q.text);
    if (!q.fmt && typeof q.answer === 'number' && !q.money && !q.dec && t.paper !== 'arith' && q.type !== 'frac' && Math.abs(q.answer - Math.round(q.answer)) > 1e-9 && !/\d\.\d/.test(q.text)) flag(t.id, 'decimal answer from whole numbers', all);
    (q.working || []).forEach(l => {
      const m = l.replace(/,(\d{3})/g, '$1').match(/(\d+(?:\.\d+)?) [×÷] (\d+(?:\.\d+)?)/);
      if (m) {
        const sig = x => x.replace('.', '').replace(/^0+/, '').replace(/0+$/, '').length;
        const a = sig(m[1]), b = sig(m[2]);
        if (Math.min(a, b) > 2 && /×/.test(l) && !/10|100|1000/.test(m[2]) && !/10|100|1000/.test(m[1])) flag(t.id, 'multiplication beyond 4-digit by 2-digit', l);
      }
    });
    if (shingles) {
      /* the standard instruction lines the papers use are allowed; stories and numbers are not */
      const w = q.text.toLowerCase().replace(/[^a-z0-9£%. ]+/g, ' ').split(/\s+/).filter(Boolean);
      for (let i = 0; i + 8 <= w.length; i++) if (shingles.has(w.slice(i, i + 8).join(' '))) { flag(t.id, 'copies 8 words from a paper: "' + w.slice(i, i + 8).join(' ') + '"', q.text); break; }
    }
  }
});
const keys = Object.keys(problems);
console.log('audit: ' + qn + ' questions, ' + keys.length + ' problem kinds' + (shingles ? ', checked against ' + shingles.size + ' paper phrases' : ''));
keys.forEach(k => console.log('  ' + k + '\n      ' + problems[k]));
process.exitCode = keys.length ? 1 : 0;
