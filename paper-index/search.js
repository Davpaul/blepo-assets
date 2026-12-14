#!/usr/bin/env node
// Usage: node search.js <word or regex> [--tag time-units] [--year 2017] [--paper 2] [--ms]
const fs = require('fs'), path = require('path');
const idx = JSON.parse(fs.readFileSync(path.join(__dirname, 'index.json'), 'utf8'));
const a = process.argv.slice(2), opt = {}, words = [];
for (let i = 0; i < a.length; i++) {
  if (a[i].startsWith('--')) { const k = a[i].slice(2); opt[k] = (k === 'ms') ? true : a[++i]; } else words.push(a[i]);
}
const rx = words.length ? new RegExp(words.join(' '), 'i') : null;
const hits = idx.filter(q =>
  (!opt.tag || (q.tags || []).includes(opt.tag)) && (!opt.year || String(q.year) === opt.year) &&
  (!opt.paper || String(q.paper) === opt.paper) &&
  (!rx || rx.test(q.question + (opt.ms ? ' ' + (q.mark_scheme || '') : ''))));
for (const q of hits) {
  console.log(`\n== ${q.id}  (${q.marks || '?'} marks)  [${(q.tags || []).join(', ')}]`);
  console.log(q.question.replace(/\n{2,}/g, '\n').slice(0, 700));
  if (q.mark_scheme) console.log('-- mark scheme:\n' + q.mark_scheme.replace(/\n{2,}/g, '\n').slice(0, 500));
}
console.log(`\n${hits.length} match(es) of ${idx.length}`);
