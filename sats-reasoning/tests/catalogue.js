// Regenerates docs/question-catalogue.md from the live templates.
require('../assets/sr-engine.js'); require('../assets/sr-templates.js'); require('../assets/sr-templates2.js'); require('../assets/sr-templates3.js'); require('../assets/sr-papers.js'); require('../assets/sr-meta.js');
const SR = globalThis.SR, fs = require('fs');
const by = {};
SR.templates.forEach(t => (by[t.topic] = by[t.topic] || []).push(t));
let md = `# Question catalogue

Generated from \`assets/sr-templates.js\` and \`assets/sr-templates2.js\` by \`node tests/catalogue.js\`. Every entry is a *family*: names, objects, numbers and contexts are drawn at random from a seed, so the same family produces a different question each time.

**Where these types come from.** The question styles follow the KS2 maths test framework for the reasoning papers (Papers 2 and 3): multi-step word problems, money and measures, time, fractions and percentages, ratio and proportion, simple algebra and sequences, data in tables, charts and pictograms, geometry, mean, rounding, and logic. The framework's content domain codes were read from the official DfE Key stage 2 mathematics test framework (2016). The past paper PDFs were not read, so no paper's wording has been copied and coverage is measured against the framework, not a list of past questions. Add anything missing with the Custom questions tab.

Tier is difficulty (1 easy to 5 hard). Stage 1 to 5 is the support ladder every family climbs: pick the answer, pick the plan, work it out, step by step, show working.

`;
for (const topic of Object.keys(by)) {
  md += `## ${topic}\n\n| Family | Tier | Sample question |\n|---|---|---|\n`;
  for (const t of by[topic]) {
    const q = SR.makeQuestion(t, 4242);
    const sample = q.kind === 'spot' ? q.pieces.map(p => (p.rel ? '**' + p.t + '**' : p.t)).join(' ') + ' ' + q.ask : q.text;
    md += `| ${t.title} (${(SR.meta[t.id]||{codes:[]}).codes.join(', ')}) | ${t.paper === 'spot' ? 'warm-up' : t.tier} | ${sample.replace(/\|/g, '/')} |\n`;
  }
  md += '\n';
}
md += `## Coverage against the Year 6 content domain\n\n| Code | What it asks for | Status | Families |\n|---|---|---|---|\n`;
SR.coverage.forEach(c => {
  const fam = SR.templates.filter(t => SR.meta[t.id] && SR.meta[t.id].codes.indexOf(c[0]) >= 0).map(t => t.title).join('; ') || '-';
  md += `| ${c[0]} | ${c[1]} | ${c[2] === 'yes' ? 'Covered' : c[2] === 'part' ? 'Partly' : 'Not possible on a phone'} | ${fam} |\n`;
});
md += '\n' + SR.notPossible.map(x => '- ' + x).join('\n') + '\n\n';
md += `## What the real papers ask\n\nEvery item in the 2024, 2025 and 2026 KS2 maths Paper 2 and Paper 3, read from the official PDFs on gov.uk. Summaries are paraphrased. Gov.uk only keeps three years of papers online. 2024 Paper 2 question 1 and Paper 3 question 1 could not be read from the PDF text.\n\n| Paper | Q | Codes | Answered by | What it asks | Practised by |\n|---|---|---|---|---|---|\n`;
SR.paperItems.forEach(i => { const t = SR.templates.find(x => x.id === i.family); md += `| ${i.year} P${i.paper} | ${i.q} | ${i.codes} | ${i.format} | ${i.text} | ${t ? t.title : '-'} |\n`; });
md += '\n';
md += `Total families: ${SR.templates.length}.\n`;
fs.writeFileSync(__dirname + '/../docs/question-catalogue.md', md);
console.log('wrote', SR.templates.length, 'families');
