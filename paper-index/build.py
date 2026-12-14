#!/usr/bin/env python3
"""Builds index.json from the Key stage 2 maths test papers (Paper 2 and Paper 3, 2016-2019, 2024-2026).
Input: a folder of pdftotext -layout output named YYYY_p2.txt, YYYY_p3.txt, YYYY_ms.txt.
The papers are Crown copyright, published by the Standards and Testing Agency under the Open Government Licence v3.0."""
import re, json, sys, os
src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'index.json'
YEARS = [2016, 2017, 2018, 2019, 2024, 2025, 2026]
junk = re.compile(r'(Page \d+ of \d+|^\s*M\d{5,}|KS2 item template|F\d{5}[A-Z]\d{4}|^\s*\d[A-Z]\d+[a-z]?(\s+\d[A-Z]\d+[a-z]?)*\s+\S+\s+M\d+|Please turn over|\bDo not write|©|National curriculum tests)')
def clean(lines):
    keep = [l.rstrip() for l in lines if not junk.search(l)]
    t = '\n'.join(keep); t = re.sub(r'\n{3,}', '\n\n', t); return t.strip()
def split_q(text, pat, maxn=40, nums=None, ms=False):
    a = _split_q(text, pat, maxn, nums, ms, False); b = _split_q(text, pat, maxn, nums, ms, True)
    return b if len(b) > len(a) else a

def _split_q(text, pat, maxn, nums, ms, usecap):
    """Find each question header in order. nums = the question numbers the paper is known to contain.
    In a mark scheme the number starts the line and the requirement sits in a column after it."""
    lines = text.split('\n'); heads = {}; pos = 0; nums = list(nums or range(1, maxn + 1))
    first = {}
    for n in nums:
        rx0 = re.compile((r'^ {0,3}' + str(n) + r'\s{3,}\S') if ms else (r'^\s{0,16}' + str(n) + r'(?![\d.,%£:/])\s{1,}\S'))
        first[n] = next((i for i, l in enumerate(lines) if rx0.match(l)), None)
    for n in nums:
        cap = len(lines) if not usecap else min([first[m] for m in nums if m > n and first[m] is not None] or [len(lines)])
        rx = re.compile((r'^ {0,3}' + str(n) + r'\s{3,}\S') if ms else (r'^\s{0,16}' + str(n) + r'(?![\d.,%£:/])\s{1,}\S'))
        for i in range(pos, cap if not ms else len(lines)):
            if rx.match(lines[i]) and not re.match(r'^\s*\d+\s+(mark|marks)\b', lines[i]):
                heads[n] = i; pos = i + 1; break
    if not ms:      # a header that sits alone on its line (the question starts below it) */
        for k, n in enumerate(nums):
            if n in heads: continue
            lo = max([heads[m] for m in nums[:k] if m in heads] or [0]); hi = min([heads[m] for m in nums[k + 1:] if m in heads] or [len(lines)])
            for i in range(lo + 1, hi):
                if re.match(r'^\s{0,16}' + str(n) + r'\s*$', lines[i]): heads[n] = i; break
    order = sorted(heads.items(), key=lambda x: x[1]); res = {}
    for k, (n, i) in enumerate(order):
        j = order[k + 1][1] if k + 1 < len(order) else len(lines)
        res[n] = lines[i:j]
    return res
def ms_sections(text):
    lines = text.split('\n'); idx = [i for i, l in enumerate(lines) if re.match(r'\s*\d\. Mark schemes for Paper [123]', l)]
    # the contents page also lists them; the real sections are the later hits
    marks = [(i, re.search(r'Paper (\d)', lines[i]).group(1)) for i in idx]
    secs = {}
    last = {}
    for i, p in marks: last[p] = i  # last hit is the body heading
    order = sorted(last.items(), key=lambda x: x[1])
    for k, (p, i) in enumerate(order):
        j = order[k + 1][1] if k + 1 < len(order) else len(lines)
        secs[p] = '\n'.join(lines[i:j])
    return secs
TAGS = {
 'time-units': r'\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\b.*\b(=|how many|in a|in an|convert)',
 'time-conversion': r'\b(\d[\d,]*)\s*(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\s*=',
 'clock': r'\b(am|pm|o.clock|24-hour|clock|timetable|arrive|leaves?|depart)',
 'money': r'£|\bpence?\b|\bp\b\s', 'fractions': r'\d/\d|fraction|\bhalf\b|quarter|third|fifth|tenth', 'percentage': r'%|percent',
 'ratio': r'ratio|for every|in the ratio|\bproportion', 'algebra': r'formula|\bunknown\b|\bletter\b|\bn\b\s*[+×-]|expression|sequence|rule',
 'measures': r'\b(kg|g|mm|cm|km|ml|litres?|metres?|grams?|kilograms?|miles?)\b', 'geometry': r'angle|triangle|quadrilateral|polygon|symmetry|coordinates?|reflect|translat|perimeter|area|volume|circle|diameter|radius',
 'statistics': r'mean|average|table|bar chart|pie chart|line graph|pictogram|chart|graph', 'place-value': r'place value|digit|round|nearest|Roman|negative|order of size|ascending',
 'division': r'÷|divide|share|remainder', 'multiplication': r'×|multipl|times', 'estimate': r'estimate|approximately|roughly',
}
EXPECT = {}
cat = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sats-reasoning', 'assets', 'sr-papers.js')).read()
for yy, pp, qq in re.findall(r"'(\d{4})\|(\d)\|(\d+)[a-z]?\|", cat): EXPECT.setdefault((int(yy), int(pp)), set()).add(int(qq))
EXPECT = {k: sorted(v) for k, v in EXPECT.items()}
recs = []
for y in YEARS:
    ms = open(f'{src}/{y}_ms.txt', errors='ignore').read(); secs = ms_sections(ms)
    for p in ('2', '3'):
        qt = open(f'{src}/{y}_p{p}.txt', errors='ignore').read()
        nums = EXPECT.get((y, int(p))); qs = split_q(qt, None, nums=nums)
        ms_q = split_q(secs.get(p, ''), None, nums=nums, ms=True)
        for n, lines in sorted(qs.items()):
            body = clean(lines); mbody = clean(ms_q.get(n, []))
            marks = sum(int(x) for x in re.findall(r'(\d)\s+marks?\b', body)) or None
            if marks is None:
                m = re.search(r'Up to\s*(\d)m|\b(\d)m\b', mbody)
                marks = int(m.group(1) or m.group(2)) if m else None
            low = body.lower(); tags = [t for t, rx in TAGS.items() if re.search(rx, body, re.I | re.S)]
            nums = sorted(set(re.findall(r'(?<![\w.])\d[\d,]*(?:\.\d+)?', body)), key=lambda s: float(s.replace(',', '')) if s.replace(',', '').replace('.', '', 1).isdigit() else 0)
            recs.append({'id': f'{y}-p{p}-q{n}', 'year': y, 'paper': int(p), 'q': n, 'marks': marks, 'tags': tags, 'numbers': nums[:40], 'question': body, 'mark_scheme': mbody})
json.dump(recs, open(out, 'w'), indent=1, ensure_ascii=False)
print(len(recs), 'questions;', sum(1 for r in recs if r['mark_scheme']), 'with a mark scheme;', sum(1 for r in recs if r['marks']), 'with marks')
from collections import Counter
print(Counter((r['year'], r['paper']) for r in recs))
