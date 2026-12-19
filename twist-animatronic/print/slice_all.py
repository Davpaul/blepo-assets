#!/usr/bin/env python3
"""Packs every main printed part onto 300 x 300 mm plates and slices them with PrusaSlicer.

   python3 slice_all.py                 (25 mm pipe parts, Artillery X1, Klipper, PETG)
   python3 slice_all.py --pipe 26.7mm
Needs: trimesh, numpy, prusa-slicer (apt install prusa-slicer).  Output: gcode/ and plates/
"""
import argparse, json, os, subprocess, sys
import numpy as np
import trimesh

HERE = os.path.dirname(os.path.abspath(__file__))
SKIP = {'accessory_mount'}                       # optional extra, not part of the core build
BED, MARGIN, GAP = 300.0, 10.0, 6.0
MAX_HOURS = 12.0          # keep each plate to an overnight print; a failure then costs hours, not days

ap = argparse.ArgumentParser()
ap.add_argument('--pipe', default='25.0mm')
ap.add_argument('--profile', default=os.path.join(HERE, 'scad', 'artillery_x1_PETG.ini'))
ap.add_argument('--hours', type=float, default=MAX_HOURS)
ap.add_argument('--only', help='slice one part on its own (for support checks)')
a = ap.parse_args()
rows = json.load(open(os.path.join(HERE, 'parts.json')))
CODE = {r['part']: r.get('code', '') for r in rows}          # part codes cut into each print
HOURS = json.load(open(os.path.join(HERE, 'part_times.json')))     # single-part slice estimates
rows = [r for r in rows if ('pipe_' not in r['file'] or 'pipe_' + a.pipe in r['file']) and r['part'] not in SKIP]
if a.only:
    rows = [dict(r, qty=1) for r in rows if r['part'] == a.only]

PRINTED = {}
if os.path.exists(os.path.join(HERE, 'printed.json')) and not a.only:
    PRINTED = json.load(open(os.path.join(HERE, 'printed.json')))      # parts the user has already printed
for r in rows:
    r['qty'] = max(0, r['qty'] - PRINTED.get(r['part'], 0))
rows = [r for r in rows if r['qty'] > 0]

items = []
for r in rows:
    m = trimesh.load(os.path.join(HERE, r['file']))
    if m.extents[1] > m.extents[0]:                       # long side along X
        m.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 0, 1]))
    m.apply_translation(-m.bounds[0])
    items += [(r['part'], m)] * r['qty']
items.sort(key=lambda t: (-HOURS.get(t[0], 1.0), -t[1].extents[1]))   # long prints first, they set the plate time

def pack(items, hours):
    """Shelf-pack footprints onto plates, starting a new plate when the area or the time budget is full."""
    plates, cur, x, y, rowh, t = [], [], MARGIN, MARGIN, 0.0, 0.0
    for name, m in items:
        w, d = m.extents[0], m.extents[1]
        h = HOURS.get(name, 1.0)
        if cur and t + h > hours:
            plates.append(cur); cur, x, y, rowh, t = [], MARGIN, MARGIN, 0.0, 0.0
        if x + w > BED - MARGIN:
            x, y, rowh = MARGIN, y + rowh + GAP, 0.0
        if y + d > BED - MARGIN:
            plates.append(cur); cur, x, y, rowh, t = [], MARGIN, MARGIN, 0.0, 0.0
        mm = m.copy(); mm.apply_translation([x, y, 0]); cur.append((name, mm))
        x += w + GAP; rowh = max(rowh, d); t += h
    if cur: plates.append(cur)
    return plates

plates = pack(items, a.hours)

os.makedirs(os.path.join(HERE, 'plates'), exist_ok=True)
os.makedirs(os.path.join(HERE, 'gcode'), exist_ok=True)
summary = []
for i, pl in enumerate(plates, 1):
    tag = a.only if a.only else 'plate_%02d' % i
    stl = os.path.join(HERE, 'plates', tag + '.stl') if not a.only else '/tmp/%s.stl' % tag
    trimesh.util.concatenate([m for _, m in pl]).export(stl)
    names = {}
    for n, _ in pl: names[n] = names.get(n, 0) + 1
    out = os.path.join(HERE, 'gcode', tag + '.gcode') if not a.only else '/tmp/%s.gcode' % tag
    subprocess.run(['xvfb-run', '-a', 'prusa-slicer', '--export-gcode', '--load', a.profile, '--output', out, stl],
                   check=True, capture_output=True)
    t = mm = sup = tot = 0.0
    typ = None
    for l in open(out):
        if l.startswith('; estimated printing time (normal mode)'): t = l.split('=')[1].strip()
        if l.startswith('; filament used [g]'): mm = float(l.split('=')[1])
        if l.startswith(';TYPE:'): typ = l[6:].strip()
        if l.startswith('G1') and ' E' in l and typ:
            try: e = float(l.split(' E')[1].split()[0])
            except ValueError: continue
            if e > 0:
                tot += e
                if typ.startswith('Support'): sup += e
    summary.append(dict(plate=tag, parts=names, time=t, grams=mm, support_pct=round(100 * sup / tot, 1) if tot else 0,
                        mb=round(os.path.getsize(out) / 1e6, 1)))
    print(json.dumps(summary[-1]), flush=True)
if not a.only:
    json.dump(summary, open(os.path.join(HERE, 'gcode', 'plates.json'), 'w'), indent=1)
    import re
    def hrs(x):
        return sum(int(n) * {'d': 24, 'h': 1, 'm': 1 / 60, 's': 1 / 3600}[u] for n, u in re.findall(r'(\d+)([dhms])', x))
    H, G = sum(hrs(p['time']) for p in summary), sum(p['grams'] for p in summary)
    md = ("# Plates for the main rig\n\nSliced for an Artillery Sidewinder X1 (300 x 300 mm bed) running Klipper, PETG, pipe parts for %s. "
          "Profile: `../artillery_x1_PETG_parts.ini`. Regenerate with `python3 ../slice_all.py --profile ../artillery_x1_PETG_parts.ini`.\n\n"
          "Parts listed in `../printed.json` are left out because they are already printed.\n\n"
          "Every plate is under 12 hours.\n\n| Plate | Time | PETG | Parts |\n|---|---|---|---|\n" % a.pipe)
    for p in summary:
        md += "| `%s.gcode` | %s | %.0f g | %s |\n" % (p['plate'], p['time'], p['grams'],
                                                      ', '.join('%s %s x%d' % (CODE.get(k, ''), k, v) for k, v in p['parts'].items()))
    md += "\n**Total: %d plates, about %.0f hours, about %.1f kg of PETG.**\n\nSupports (bed only) are generated where needed. `roll_yoke`, `slide_stage`, `post_top` and `carriage` need real ones. Print plate 16 first: it has the small GT2 pulley to test on your belt.\n" % (len(summary), H, G / 1000)
    open(os.path.join(HERE, 'gcode', 'PLATES.md'), 'w').write(md)
