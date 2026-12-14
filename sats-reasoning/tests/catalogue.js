// Regenerates docs/question-catalogue.md from the live templates.
require('../assets/sr-engine.js'); require('../assets/sr-templates.js');
const SR = globalThis.SR, fs = require('fs');
const by = {};
SR.templates.forEach(t => (by[t.topic] = by[t.topic] || []).push(t));
let md = `# Question catalogue

Generated from \`assets/sr-templates.js\` by \`node tests/catalogue.js\`. Every entry is a *family*: names, objects, numbers and contexts are drawn at random from a seed, so the same family produces a different question each time.

**Where these types come from.** The question styles follow the KS2 maths test framework for the reasoning papers (Papers 2 and 3): multi-step word problems, money and measures, time, fractions and percentages, ratio and proportion, simple algebra and sequences, data in tables, charts and pictograms, geometry, mean, rounding, and logic. The official past papers on gov.uk could not be reached from the build environment, so no paper's wording has been copied. Check this list against the 2016 to 2024 papers and add anything missing with the Custom questions tab.

Tier is difficulty (1 easy to 5 hard). Stage 1 to 5 is the support ladder every family climbs: pick the answer, pick the plan, work it out, step by step, show working.

`;
for (const topic of Object.keys(by)) {
  md += `## ${topic}\n\n| Family | Tier | Sample question |\n|---|---|---|\n`;
  for (const t of by[topic]) {
    const q = SR.makeQuestion(t, 4242);
    const sample = q.kind === 'spot' ? q.pieces.map(p => (p.rel ? '**' + p.t + '**' : p.t)).join(' ') + ' ' + q.ask : q.text;
    md += `| ${t.title} | ${t.paper === 'spot' ? 'warm-up' : t.tier} | ${sample.replace(/\|/g, '/')} |\n`;
  }
  md += '\n';
}
md += `Total families: ${SR.templates.length}.\n`;
fs.writeFileSync(__dirname + '/../docs/question-catalogue.md', md);
console.log('wrote', SR.templates.length, 'families');
