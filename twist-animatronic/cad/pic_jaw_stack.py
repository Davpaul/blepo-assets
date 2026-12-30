"""Picture: step 23, jaw and paddles pulled apart in the order they stack."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manual as M, assembly
from PIL import Image, ImageDraw
a = assembly.build(25.0)
off = {'head_frame2': 0, 'servo_head_twist': 0, 'paddle_upper': -22, 'paddle_lower': -58, 'jaw_lever': -118}
items = [(n, s.translate((0, 0, off[n])), c, l) for n, s, c, l in a if n in off]
sc = M.Scene(items)
names = [i[0] for i in items]
pu, pl, jl, hf = sc.bb['paddle_upper'], sc.bb['paddle_lower'], sc.bb['jaw_lever'], sc.bb['head_frame2']
y0 = pu[2] - 6                       # paddle starts at HINGE_Y + 6
hinge_y = y0
bolt_y = (hinge_y + 16, hinge_y + 28)
plate_top = pu[5] + 22 + 4.6          # top of head plate
GREY = (0.55, 0.57, 0.6)
tubes = []
for y in bolt_y:
    tubes.append(([(0, y, plate_top + 8), (0, y, pu[4] - 4)], GREY, 2.0))      # upper bolts, head inside the mouth
    tubes.append(([(0, y, jl[4] - 8), (0, y, pl[5] + 4)], GREY, 2.0))          # lower bolts
hz = jl[4] + 9.6 - 0                 # jaw hinge height on the exploded jaw
im, px = M.render_step(sc, names, [], (0, 0, 0), names, 'front', 1000, mark=names, tubes=tubes)
W = 1750
p = Image.new('RGB', (W, 1150), 'white'); p.paste(im, (0, 110))
d = ImageDraw.Draw(p)
d.text((30, 25), 'Step 23: jaw and paddles, pulled apart (top to bottom in the order they stack)', font=M.font(32), fill=M.INK)
def P(x, y, z):
    u, v = px((x, y, z)); return u, v + 110
rows = [
    (P(10, hinge_y + 40, hf[5] - 20), 'H6 head frame (with its servo)', 'Its flat plate sticks out forward. Two M4 holes in it.', M.INK),
    (P(20, (pu[2] + pu[3]) / 2, pu[5]), 'Upper paddle: UNDER the head plate', 'Hangs from the underside. 2x M4 x 16 pushed UP through the paddle slot and the plate. Nut on top of the plate.', M.INK),
    (P(0, bolt_y[1], pu[4] - 4), 'Bolt heads face INTO the mouth', 'Both paddles\' bolt heads point at each other. Nuts go on the outside. The closed mouth gap is about 11 mm, too tight for bolt tails.', (200, 30, 30)),
    (P(20, (pl[2] + pl[3]) / 2, pl[5]), 'Lower paddle: ON TOP of the jaw tongue', '2x M4 x 16 DOWN through the paddle slot and the jaw tongue, nut underneath.', M.INK),
    (P(18, hinge_y, hz), 'H7 jaw lever', 'Its two side cheeks go OUTSIDE the hinge block under H6. M3 x 45 hinge pin through cheek, block, cheek. Nyloc, loose: the jaw must drop free.', M.INK),
    (P(18, jl[2] + 3, jl[5] - 4), 'The angled arm', 'Points back and up. The jaw line ties to the hole at its tip (later, at the lines steps).', M.INK),
]
ys = [150, 310, 470, 640, 800, 980]
for (ax, ay), ty, (anc, h, t, col) in zip([r[0] for r in rows], ys, rows):
    d.line([ax, ay, 1030, ty + 14], fill=M.ORANGE, width=3)
    d.ellipse([ax - 7, ay - 7, ax + 7, ay + 7], fill=M.ORANGE)
    d.text((1040, ty), h, font=M.font(25), fill=col)
    yy = ty + 33
    for ln in M.wrap_px(d, t, M.font(20, False), W - 1060):
        d.text((1040, yy), ln, font=M.font(20, False), fill=M.INK); yy += 25
p.save(sys.argv[1])
