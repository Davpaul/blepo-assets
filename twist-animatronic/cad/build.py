"""Exports every printable part as STL (already rotated into its print orientation) plus a STEP of the rig."""
import os, sys, json
import cadquery as cq
import parts as P
import strong as S
import assembly

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'print')
PIPES = {'26.7mm': 26.7, '25.0mm': 25.0}

RX = lambda a: ((1, 0, 0), a)
RY = lambda a: ((0, 1, 0), a)
# name: (builder, quantity, rotation into print orientation, supports?, note)
COMMON = {
    'tripod_foot': (P.tripod_foot, 1, RX(180), 'no', 'Flange on the bed. 5 walls, 40% infill. Press the 1/4-20 nut in from below.'),
    'twist_servo_mount': (P.twist_servo_mount, 1, None, 'no', 'Plate on the bed.'),
    'twist_pulley_servo': (P.twist_pulley_servo, 1, None, 'no', '40T GT2. 0.12 mm layers, 100% infill.'),
    'twist_pulley_turn': (P.twist_pulley_turn, 1, None, 'no', '72T GT2. Base disc on the bed. 0.12 mm layers for the teeth.'),
    'bracket_L': (P.bracket_L, 2, RX(90), 'no', 'Plate on the bed. Top wall is a 36 mm bridge. The two for the arms.'),
    'bracket_L_strong': (lambda: S.get('bracket_L_strong'), 1, RX(90), 'no', 'L2n, lean bracket on the pole cap. Plate on the bed. 8 walls, 100% infill.'),
    'roll_yoke': (lambda: S.get('roll_yoke_strong'), 1, RX(-90), 'yes, bed only', 'L3n. Servo cage on the bed, arms pointing up. 8 walls, 100% infill.'),
    'pitch_yoke': (lambda: S.get('pitch_yoke_strong'), 1, RX(-90), 'no', 'L4n. Top plate on the bed, arms pointing up. 8 walls, 100% infill.'),
    'tilt_yoke': (lambda: P.pitch_yoke(P.H_TILT), 2, RX(-90), 'no', 'Tall version of pitch_yoke for the arm units.'),
    'neck_fork': (P.neck_fork, 1, None, 'no', 'Disc on the bed, fork up.'),
    'neck_cross': (P.neck_cross, 1, None, 'no', '100% infill, it is tiny.'),
    'neck_top': (P.neck_top, 1, RX(180), 'no', 'Disc on the bed, posts up.'),
    'head_frame2': (P.head_frame2, 1, RY(-90), 'no', 'On its side. Top wall is a 24 mm bridge.'),
    'jaw_lever': (P.jaw_lever, 1, None, 'no', 'Tongue on the bed, lever up.'),
    'paddle': (P.paddle, 2, None, 'no', 'Or cut from 3 mm plywood or acrylic.'),
    'pull_unit': (P.pull_unit, 3, None, 'no', 'Flange on the bed.'),
    'drum': (P.drum, 3, None, 'no', '4 walls.'),
    'servo_base': (P.servo_base, 2, RX(90), 'no', 'Teeth facing up.'),
    'slide_stage': (P.slide_stage, 2, RX(180), 'no', 'Shelf on the bed.'),
    'rack_guide': (P.rack_guide, 2, RX(90), 'no', 'Standing on end.'),
    'rack': (P.rack, 2, None, 'no', '180 mm long: place diagonally on small beds.'),
    'rod_cap': (P.rod_cap, 2, RX(180), 'no', ''),
    'pinion': (P.pinion, 2, None, 'no', '4 walls.'),
    'speaker_mount': (P.speaker_mount, 1, None, 'no', 'Teeth facing up.'),
    'accessory_mount': (P.accessory_mount, 1, None, 'no', 'Optional. Camera, mic, light.'),
}
PER_PIPE = {
    'knuckle': (P.knuckle, 2, RY(-90), 'no', 'Bore vertical. 5 walls. Print one first and test it on your pipe.'),
    'neck_leg': (P.neck_leg, 1, RY(90), 'no', 'Teeth up.'),
    'carriage': (P.carriage, 1, RX(90), 'yes, bed only', 'Flange on the bed. 5 walls, 40% infill. Clamp holds the pipe at 30 deg.'),
    'post_foot': (P.post_foot, 3, None, 'no', 'Flange on the bed. Pole and both arm posts.'),
    'post_top': (P.post_top, 2, None, 'no', 'Socket opening on the bed, teeth up.'),
    'pole_cap': (P.pole_cap, 1, RX(-90), 'no', 'Plate on the bed, socket up.'),
    'pole_pull_mount': (P.pole_pull_mount, 1, None, 'no', 'Upright. 4 walls, 25% infill.'),
}


# Part codes cut into every print: letter = area of the rig, number = part. B base, L lean and pole,
# H neck and head, A arms, S speaker and extras.
CODES = {
    'tripod_foot': 'B1', 'twist_servo_mount': 'B2', 'twist_pulley_servo': 'B3', 'twist_pulley_turn': 'B4', 'post_foot': 'B5',
    'pole_cap': 'L1', 'bracket_L': 'L2', 'bracket_L_strong': 'L2n', 'roll_yoke': 'L3n', 'pitch_yoke': 'L4n', 'carriage': 'L5',
    'pole_pull_mount': 'L6n', 'pull_unit': 'L7', 'drum': 'L8n',
    'knuckle': 'H1', 'neck_leg': 'H2', 'neck_fork': 'H3n', 'neck_cross': 'H4', 'neck_top': 'H5n',
    'head_frame2': 'H6n', 'jaw_lever': 'H7n', 'paddle': 'H8',
    'post_top': 'A1', 'servo_base': 'A2', 'tilt_yoke': 'A3', 'slide_stage': 'A4', 'rack_guide': 'A5',
    'rack': 'A6', 'pinion': 'A7', 'rod_cap': 'A8',
    'speaker_mount': 'S1', 'accessory_mount': 'S2',
}
LABEL_DEPTH = 0.6
SIDE_FIRST = {'pull_unit', 'twist_servo_mount', 'servo_base', 'bracket_L', 'bracket_L_strong', 'slide_stage', 'roll_yoke', 'head_frame2'}   # hold a servo: label the outside wall
FONT = 'DejaVu Sans'


def _fits(face, origin, xd, yd, w, h):
    """True if a w x h rectangle centred at origin (in the face plane) lies wholly on the face."""
    o, x, y = cq.Vector(*origin), cq.Vector(*xd), cq.Vector(*yd)
    pts = [o + x * sx * (w / 2) + y * sy * (h / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    rect = cq.Face.makeFromWires(cq.Wire.makePolygon(pts, close=True))
    try:
        return abs(face.intersect(rect).Area() - rect.Area()) < 0.01 * rect.Area()
    except Exception:
        return False


def _open(s, origin, xd, yd, n, w, h, reach=25.0):
    """True if nothing of the part sits in front of the label (so it can be seen, not hidden under a servo)."""
    o, x, y, nn = cq.Vector(*origin), cq.Vector(*xd), cq.Vector(*yd), cq.Vector(*n)
    pts = [o + nn * 0.05 + x * sx * (w / 2) + y * sy * (h / 2) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    prism = cq.Solid.extrudeLinear(cq.Face.makeFromWires(cq.Wire.makePolygon(pts, close=True)), nn * reach)
    try:
        return s.intersect(prism).Volume() < 0.5
    except Exception:
        return False


def add_label(s, code, side_first=False, reach=25.0):
    """Cut the part code into a flat face of the part in its print orientation: an upward face if one is
    big enough, else a side wall. Returns (shape, where) or (shape, None) if nothing fits."""
    for size in (6.0, 4.5, 3.5):
        t = cq.Workplane().text(code, size, 1, kind='bold', font=FONT).val().BoundingBox()
        w, h = t.xlen + 2.0, t.ylen + 2.0
        cands = []
        for f in s.Faces():
            if f.geomType() != 'PLANE':
                continue
            n = f.normalAt()
            if n.z > 0.999:
                cands.append((0, -f.Area(), f, (1, 0, 0), (0, 1, 0), n))
            elif abs(n.z) < 1e-6:
                xd = (-n.y, n.x, 0.0)
                cands.append((1, -f.Area(), f, xd, (0, 0, 1), n))
        cands.sort(key=lambda c: ((1 - c[0]) if side_first else c[0], c[1]))
        for kind, _, f, xd, yd, n in cands[:12]:
            if f.Area() < w * h:
                continue
            c = f.Center()
            bb = f.BoundingBox()
            span = max(bb.xlen, bb.ylen, bb.zlen)
            steps = [i * 1.5 for i in range(int(span / 3) + 1)]
            offs = sorted({(a, b2) for a in steps + [-v for v in steps] for b2 in steps + [-v for v in steps]},
                          key=lambda p: p[0] ** 2 + p[1] ** 2)[:150]
            for rot in ((xd, yd), (yd, tuple(-v for v in xd))) if kind == 0 else ((xd, yd),):
                X, Y = rot
                for ox, oy in offs:
                    o = (c.x + X[0] * ox + Y[0] * oy, c.y + X[1] * ox + Y[1] * oy, c.z + X[2] * ox + Y[2] * oy)
                    if _fits(f, o, X, Y, w, h) and _open(s, o, X, Y, (n.x, n.y, n.z), w, h, reach):
                        pl = cq.Plane(origin=o, xDir=X, normal=(n.x, n.y, n.z))
                        txt = cq.Workplane(pl).text(code, size, -LABEL_DEPTH, combine=False, kind='bold', font=FONT,
                                                    halign='center', valign='center').val()
                        return s.cut(txt), ('top' if kind == 0 else 'side') + ' %.1f mm' % size
    return s, None


def oriented(wp, rot):
    s = wp.val()
    if rot:
        s = s.rotate(cq.Vector(0, 0, 0), cq.Vector(*rot[0]), rot[1])
    bb = s.BoundingBox()
    return s.translate(cq.Vector(-(bb.xmin + bb.xmax) / 2, -(bb.ymin + bb.ymax) / 2, -bb.zmin))


def export(name, builder, qty, rot, sup, note, folder, rows):
    s = oriented(builder(), rot)
    s0 = s
    s, where = add_label(s0, CODES[name], name in SIDE_FIRST)
    if where is None:
        s, where = add_label(s0, CODES[name], name in SIDE_FIRST, reach=4.0)
    if where is None:
        print('  !! no room for the label on', name)
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, name + '.stl')
    s.exportStl(path, tolerance=0.02, angularTolerance=0.15)
    bb = s.BoundingBox()
    rows.append(dict(part=name, code=CODES[name], label=where, qty=qty, x=round(bb.xlen, 1), y=round(bb.ylen, 1), z=round(bb.zlen, 1),
                     volume_cm3=round(s.Volume() / 1000, 1), supports=sup, note=note,
                     file=os.path.relpath(path, OUT), valid=bool(s.isValid())))
    print(f'{CODES[name]} {name:16s} {str(where):12s} x{qty:<2d} {bb.xlen:6.1f} x {bb.ylen:6.1f} x {bb.zlen:6.1f}  {s.Volume() / 1000:6.1f} cm3')


if __name__ == '__main__':
    rows = []
    for name, (b, q, r, sup, note) in COMMON.items():
        export(name, b, q, r, sup, note, os.path.join(OUT, 'stl'), rows)
    for label, d in PIPES.items():
        for name, (b, q, r, sup, note) in PER_PIPE.items():
            export(name, (lambda b=b, d=d: b(d)), q, r, sup, note, os.path.join(OUT, 'stl', 'pipe_' + label), rows)
    json.dump(rows, open(os.path.join(OUT, 'parts.json'), 'w'), indent=1)
    if '--step' in sys.argv:
        asm = cq.Assembly()
        for name, shape, col, link in assembly.build(25.0):          # 25 mm conduit, rest pose
            asm.add(shape, name=name, color=cq.Color(*col))
        step = os.path.join(OUT, 'twist_core_assembly.step')
        asm.save(step)
        import zipfile
        with zipfile.ZipFile(step + '.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            z.write(step, os.path.basename(step))
        os.remove(step)
        print('STEP written')
