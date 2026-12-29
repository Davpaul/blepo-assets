"""Cutting and drilling templates for the two plywood boards, taken from the V3 assembly.

Every hole is found by slicing the printed parts where they touch a board, so the marks match the STLs.
Writes docs/boards/*.dxf, a full-size PDF of each board, and an A4 tiled PDF to print at 100%.
Run:  python3 boards.py
"""
import math
import os

import cadquery as cq
import ezdxf
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages

import assembly as A
import parts as P

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'docs', 'boards')
D = 25.0
CODES = {'tripod_foot': 'B1', 'twist_servo_mount': 'B2', 'twist_pulley_turn': 'B4', 'post_foot_r': 'B5',
         'post_foot_l': 'B5', 'post_foot_pole': 'B5'}

zdeck0 = P.EAR_Z + P.FLANGE_T
zdeck1 = zdeck0 + P.PLY
zturn0 = zdeck1 + P.LAZY_SUSAN_T
zturn1 = zturn0 + P.PLY

# board -> list of (part name, z of the face it touches, +1 if the part is above that face, -1 below)
BOARDS = {
    'fixed_plate': [('tripod_foot', zdeck0, -1), ('twist_servo_mount', zdeck1, 1), ('post_foot_r', zdeck1, 1),
                    ('post_foot_l', zdeck1, 1), ('lazy_susan', zdeck1, 1), ('esp32_board', zdeck1, 1), ('pca_board', zdeck1, 1), ('power_switch', zdeck1, 1)],
    'turning_beam': [('twist_pulley_turn', zturn1, 1), ('post_foot_pole', zturn1, 1), ('lazy_susan', zturn0, -1),
                     ('pole_support', zturn0, -1)],
}
BOARD_PART = {'fixed_plate': 'deck_fixed', 'turning_beam': 'turn_beam'}
NOTES = {
    'tripod_foot': 'B1 tripod_foot, UNDERSIDE: centre it on the pivot hole',
    'twist_servo_mount': 'B2 twist servo: screw mid-slot, slide out to tension the belt',
    'post_foot_r': 'B5 right arm post', 'post_foot_l': 'B5 left arm post', 'post_foot_pole': 'B5 pole',
    'lazy_susan': 'lazy susan: drill its holes to suit yours', 'esp32_board': 'ESP32 breakout: 4 standoffs', 'pca_board': 'PCA9685 servo board: 4 standoffs', 'power_switch': 'servo power switch',
    'twist_pulley_turn': 'B4 big pulley', 'pole_support': 'your bearing under the pole end',
}


def section(shape, z, side):
    """Faces of shape cut by a thin slab on the given side of plane z (in world coordinates)."""
    z0, z1 = (z, z + 0.3) if side > 0 else (z - 0.3, z)
    bb = shape.BoundingBox()
    slab = cq.Solid.makeBox(bb.xlen + 20, bb.ylen + 20, z1 - z0, cq.Vector(bb.xmin - 10, bb.ymin - 10, z0))
    cut = shape.intersect(slab)
    zf = z0 if side > 0 else z1
    return [f for f in cut.Faces() if abs(f.Center().z - zf) < 0.05 and abs(abs(f.normalAt().z) - 1) < 1e-3]


def wire_pts(w, n=72):
    pts = [w.positionAt(i / n) for i in range(n + 1)]
    return [(p.x, p.y) for p in pts]


def features(shape, z, side):
    """(outlines, holes): outlines as point lists, holes as (x, y, r) or slot point lists."""
    outl, holes = [], []
    for f in section(shape, z, side):
        outl.append(wire_pts(f.outerWire(), 2000))
        for w in f.innerWires():
            es = w.Edges()
            if len(es) <= 2 and all(e.geomType() == 'CIRCLE' for e in es):
                c, r = es[0].arcCenter(), es[0].radius()
                holes.append(('circle', c.x, c.y, r))
            else:
                holes.append(('slot', wire_pts(w, 60)))
    return outl, holes


def merge_slots(holes):
    """A slot cut as box + two end circles comes back as one wire: report its centre and length."""
    out = []
    for h in holes:
        if h[0] == 'slot':
            xs, ys = [p[0] for p in h[1]], [p[1] for p in h[1]]
            out.append(('slot', (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, h[1]))
        else:
            out.append(h)
    return out


def collect():
    shapes = {n: s for n, s, c, l in A.build(D)}
    res = {}
    for board, items in BOARDS.items():
        bshape = shapes[BOARD_PART[board]]
        zb = zdeck1 if board == 'fixed_plate' else zturn1
        bo, bh = features(bshape, zb, -1)
        parts = []
        for name, z, side in items:
            o, h = features(shapes[name], z, side)
            if name in ('lazy_susan', 'pole_support', 'power_switch'):
                h = []                                     # not ours to drill: just the outline
            parts.append((name, o, merge_slots(h)))
        res[board] = (bo, bh, parts)
    return res


DRILL = {2.3: 'pilot 2.5 mm, 3.5 mm wood screw', 4.2: 'drill 8.5 mm, M8 pivot bolt'}


def drill_note(r):
    for k, v in DRILL.items():
        if abs(r - k) < 0.15:
            return v
    return 'drill %.1f mm' % (2 * r)


def write_dxf(board, data, path):
    bo, bh, parts = data
    doc = ezdxf.new('R2010', setup=True)
    doc.units = ezdxf.units.MM
    msp = doc.modelspace()
    for name, col in (('BOARD', 7), ('PARTS', 8), ('HOLES', 1), ('TEXT', 5)):
        doc.layers.add(name, color=col)
    for o in bo:
        msp.add_lwpolyline(o, close=True, dxfattribs={'layer': 'BOARD'})
    for h in bh:
        msp.add_circle(h[1:3], h[3], dxfattribs={'layer': 'HOLES'})
    for name, outl, holes in parts:
        for o in outl:
            msp.add_lwpolyline(o, close=True, dxfattribs={'layer': 'PARTS', 'linetype': 'DASHED'})
        for h in holes:
            if h[0] == 'circle':
                msp.add_circle(h[1:3], h[3], dxfattribs={'layer': 'HOLES'})
            else:
                msp.add_lwpolyline(h[3], close=True, dxfattribs={'layer': 'HOLES'})
    doc.saveas(path)


def draw(ax, board, data, title):
    bo, bh, parts = data
    for o in bo:
        ax.plot(*zip(*o), color='black', lw=1.2)
    cols = ['#d4600b', '#1f6fb4', '#2f8f3a', '#8a3fa0', '#a07a10', '#b02e4c']
    for i, (name, outl, holes) in enumerate(parts):
        c = cols[i % len(cols)]
        for o in outl:
            ax.plot(*zip(*o), color=c, lw=0.8, ls=(0, (4, 2)))
        xs = [p[0] for o in outl for p in o]
        ys = [p[1] for o in outl for p in o]
        if xs and name == 'lazy_susan':
            ax.text((min(xs) + max(xs)) / 2, min(ys) + 4, NOTES[name], color=c, fontsize=6.5, ha='center')
        elif xs:
            ax.text((min(xs) + max(xs)) / 2, max(ys) + 3, NOTES.get(name, name), color=c, fontsize=6.5,
                    ha='center', va='bottom')
        for h in holes:
            x, y = h[1], h[2]
            if h[0] == 'slot':
                ax.plot(*zip(*h[3]), color=c, lw=0.6)
            ax.plot([x - 4, x + 4], [y, y], color='red', lw=0.5)
            ax.plot([x, x], [y - 4, y + 4], color='red', lw=0.5)
            ax.add_patch(plt.Circle((x, y), 1.25, fill=False, color='red', lw=0.5))
    for h in bh:
        x, y, r = h[1], h[2], h[3]
        ax.add_patch(plt.Circle((x, y), r, fill=False, color='red', lw=0.8))
        ax.plot([x - 8, x + 8], [y, y], color='red', lw=0.5)
        ax.plot([x, x], [y - 8, y + 8], color='red', lw=0.5)
        ax.text(x + 6, y - 9, 'pivot: drill 8.5 mm', color='red', fontsize=6.5)
    xs = [p[0] for o in bo for p in o]
    ys = [p[1] for o in bo for p in o]
    ax.text((min(xs) + max(xs)) / 2, max(ys) + 14, 'FRONT (Twist faces this way)', ha='center', fontsize=8,
            weight='bold')
    ax.text(min(xs), min(ys) - 12, title, fontsize=9, weight='bold')
    ax.text(min(xs), min(ys) - 20, 'Seen from the top. Red cross = pilot 2.5 mm for a 3.5 mm wood screw. '
            '12 mm plywood.', fontsize=6)
    # 50 mm check bar
    bx, by = min(xs), min(ys) - 30
    ax.plot([bx, bx + 50], [by, by], color='black', lw=1.5)
    ax.text(bx + 25, by + 2, '50 mm: measure me', ha='center', fontsize=6)


def bounds(data, pad=12):
    """Board and parts, plus room for the heading above and the notes below."""
    xs = [p[0] for o in data[0] for p in o]
    ys = [p[1] for o in data[0] for p in o]
    for _, outl, _ in data[2]:
        xs += [p[0] for o in outl for p in o]
        ys += [p[1] for o in outl for p in o]
    return min(xs) - pad, max(max(xs) + pad, min(xs) + 200), min(ys) - pad - 30, max(ys) + pad + 14


def page(x0, x1, y0, y1):
    w, h = x1 - x0, y1 - y0
    fig = plt.figure(figsize=(w / 25.4, h / 25.4))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_aspect('equal')
    ax.axis('off')
    return fig, ax


def tiled(pdf, board, data, title):
    """A4 portrait pages, 190 x 277 mm printable, 10 mm overlap, with join marks."""
    x0, x1, y0, y1 = bounds(data)
    TW, TH, OV = 190.0, 277.0, 10.0
    nx = max(1, math.ceil((x1 - x0 - OV) / (TW - OV)))
    ny = max(1, math.ceil((y1 - y0 - OV) / (TH - OV)))
    for j in range(ny):
        for i in range(nx):
            fig = plt.figure(figsize=(210 / 25.4, 297 / 25.4))
            ax = fig.add_axes([10 / 210, 10 / 297, TW / 210, TH / 297])
            px0, py1 = x0 + i * (TW - OV), y1 - j * (TH - OV)
            ax.set_xlim(px0, px0 + TW)
            ax.set_ylim(py1 - TH, py1)
            ax.set_aspect('equal')
            ax.axis('off')
            draw(ax, board, data, title)
            ax.add_patch(plt.Rectangle((px0, py1 - TH), TW, TH, fill=False, lw=0.3, color='grey'))
            fig.text(0.5, 0.012, '%s  page %d of %d  (row %d, column %d). Print at 100%% / actual size. '
                     'Overlap pages 10 mm on the grey edge.' % (title, j * nx + i + 1, nx * ny, j + 1, i + 1),
                     ha='center', fontsize=7)
            pdf.savefig(fig)
            plt.close(fig)


def main():
    os.makedirs(OUT, exist_ok=True)
    data = collect()
    titles = {'fixed_plate': 'Fixed plate, 380 x 370 mm', 'turning_beam': 'Turning beam'}
    with PdfPages(os.path.join(OUT, 'board_templates_A4_tiled.pdf')) as tp:
        for board, d in data.items():
            write_dxf(board, d, os.path.join(OUT, board + '.dxf'))
            fig, ax = page(*bounds(d))
            draw(ax, board, d, titles[board])
            fig.savefig(os.path.join(OUT, board + '_full_size.pdf'))
            fig.savefig(os.path.join(OUT, board + '.png'), dpi=60)
            plt.close(fig)
            tiled(tp, board, d, titles[board])
            n = sum(len(h) for _, _, h in d[2])
            print(board, 'holes:', n, 'board holes:', len(d[1]))
            for name, o, h in d[2]:
                for x in h:
                    print('   %-18s %-6s x %7.1f  y %7.1f  %s' % (name, x[0], x[1], x[2],
                                                                   drill_note(x[3]) if x[0] == 'circle' else 'slot'))


if __name__ == '__main__':
    main()
