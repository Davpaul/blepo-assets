"""Picture: H5 (old) next to H5n (new), each fitted on the cube with both pins, head tilted 28 degrees."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manual as M, parts as P
from parts import cyl, ZJ, ZR
from PIL import Image, ImageDraw
sys.path.insert(0, '/tmp/claude-0/s/493723884497/scratchpad')
import h5test as T
old, _ = T.h5(-26, -19)
new = P.neck_top()
tp, npn = T.pins()
def scene(h, tilt):
    r = lambda s: s.rotate((0, 0, ZR), (0, 1, ZR), tilt).val()
    v = lambda s: s.val()
    return M.Scene([('neck_fork', v(P.neck_fork()), (0.23, 0.48, 0.84), None), ('neck_cross', v(P.neck_cross()), (0.85, 0.5, 0.17), None),
                    ('neck_top', r(h), (0.95, 0.55, 0.16), None), ('tilt_pin', r(tp), (0.6, 0.62, 0.65), None),
                    ('nod_pin', v(npn), (0.35, 0.36, 0.38), None)])
old = T.h5(-26, -19)[0]
for x, y in ((0, P.RT), (0, -P.RT), (P.RT, 0), (-P.RT, 0)):
    old = old.cut(P.cylz(0.8, ZJ - 1, 1, x, y))
old = old.cut(P.to_axis(P.horn_cut(6, cb=3.0, cbw=6.0, rot=45), '-z', (0, 0, 0)))
W = 1720; p = Image.new('RGB', (W, 760), 'white'); d = ImageDraw.Draw(p)
OR = (0.95, 0.55, 0.16)
panels = [
    (M.Scene([('neck_top', old.val(), OR, None)]), 'below', 'OLD H5', (200, 30, 30),
     ['Front/back posts block the tilt pin.', 'Side posts hit the nod pin nut', 'past about 20 deg of tilt.', 'Line holes 1.6 mm: printed shut.']),
    (M.Scene([('neck_top', new.val(), OR, None)]), 'below', 'NEW H5n', (30, 140, 60),
     ['Front/back posts 12 mm shorter.', 'Side posts 7 mm shorter.', 'Line holes 2.6 mm.', 'Everything else the same.']),
    (scene(new, 28), 'front', 'H5n fitted, tilted 28 deg', (30, 140, 60),
     ['Both pins in, nothing touching', '(checked at nod -25 to 25 and', 'tilt -28 to 28).']),
]
for k, (sc, view, title, col, lines) in enumerate(panels):
    n = list(sc.pd)
    im, _ = M.render_step(sc, n, [], (0, 0, 0), n, view, 560, mark=n)
    p.paste(im, (k * 575, 60))
    d.text((k * 575 + 20, 15), title, font=M.font(28), fill=col)
    for j, ln in enumerate(lines):
        d.text((k * 575 + 25, 630 + j * 26), ln, font=M.font(19, False), fill=M.INK)
p.save(sys.argv[1])
