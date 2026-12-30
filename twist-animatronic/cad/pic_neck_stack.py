import sys, os
sys.path.insert(0, os.getcwd())
import manual as M, assembly
from PIL import Image, ImageDraw
a = assembly.build(25.0)
want = {'neck_fork': 0, 'neck_cross': 45, 'neck_top': 95, 'servo_head_twist': 150, 'head_frame2': 150}
items = [(n, s.translate((0, 0, want[n])), c, l) for n, s, c, l in a if n in want]
sc = M.Scene(items)
names = [i[0] for i in items]
im, px = M.render_step(sc, names, [], (0, 0, 0), names, 'front', 1000, mark=names)
W = 1700
p = Image.new('RGB', (W, 1180), 'white'); p.paste(im, (0, 120))
d = ImageDraw.Draw(p)
d.text((40, 30), 'Step 21 and 22: how the head joins the neck (pulled apart, bottom to top)', font=M.font(34), fill=M.INK)
def pt(n, fx=0.5, fz=0.5):
    b = sc.bb[n]
    x, y = px((b[0] + (b[1] - b[0]) * fx, (b[2] + b[3]) / 2, b[4] + (b[5] - b[4]) * fz))
    return x, y + 120
rows = [  # (anchor, heading, text, colour)
    (pt('head_frame2', 0.9, 0.8), 'H6n head frame', 'The head twist servo sits in its cage, shaft pointing DOWN. 4 ear screws. That\'s all of step 21.', M.INK),
    (pt('servo_head_twist', 0.5, 0.05), 'Servo horn (black disc)', 'Pushed onto the servo\'s shaft, under the head frame.', M.INK),
    (pt('neck_top', 0.5, 0.95), '4x M3 x 6  (step 22)', 'Up through the round top of H5n into the servo horn. Now H6n + servo + H5n turn as one: the head twist.', (200, 30, 30)),
    (pt('neck_top', 0.5, 0.3), 'H5n neck top', 'Its two tabs hang down either side of the cube.', M.INK),
    (pt('neck_cross', 0.9, 0.5), 'M3 x 35 tilt pin  (step 22)', 'Front to back through H5n\'s tabs and the cube. Nyloc on the end.', (200, 30, 30)),
    (pt('neck_cross', 0.1, 0.5), 'H4 neck cross (the cube)', 'Sits down INSIDE the fork. It never touches H6n.', M.INK),
    (pt('neck_fork', 0.75, 0.75), 'M3 x 40 nod pin  (step 20)', 'Side to side through the fork\'s two uprights and the cube. Nyloc, then back off 1/4 turn.', (200, 30, 30)),
    (pt('neck_fork', 0.5, 0.2), 'H3n neck fork', 'Bolted on the neck leg (step 19).', M.INK),
]
ys = [190, 330, 470, 600, 720, 840, 960, 1080]
for (ax, ay), (k, (anc, h, t, col)) in zip([r[0] for r in rows], enumerate(rows)):
    ty = ys[k]
    d.line([ax, ay, 1010, ty + 14], fill=M.ORANGE, width=3)
    d.ellipse([ax - 7, ay - 7, ax + 7, ay + 7], fill=M.ORANGE)
    d.text((1020, ty), h, font=M.font(26), fill=col)
    yy = ty + 34
    for ln in M.wrap_px(d, t, M.font(21, False), W - 1040):
        d.text((1020, yy), ln, font=M.font(21, False), fill=M.INK); yy += 26
p.save(sys.argv[1])
