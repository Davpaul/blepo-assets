"""Picture: where the 4 M3 x 6 go up through H5 (neck top), and why the cube must not be fitted yet."""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manual as M, assembly
from PIL import Image, ImageDraw
a = assembly.build(25.0)
keep = {'neck_top', 'neck_cross'}
items = [(n, s, c, l) for n, s, c, l in a if n in keep]
sc = M.Scene(items)
bz = sc.bb['neck_top'][5]
cx, cy = (sc.bb['neck_top'][0] + sc.bb['neck_top'][1]) / 2, (sc.bb['neck_top'][2] + sc.bb['neck_top'][3]) / 2
r = 7.75
slots = [(cx + r * math.cos(math.radians(45 + 90 * k)), cy + r * math.sin(math.radians(45 + 90 * k))) for k in range(4)]
GREEN = (0.15, 0.62, 0.29)
drivers = [([(x, y, bz - 75), (x, y, bz - 3)], GREEN, 1.4) for x, y in slots]
# left: H5 alone, from below, with the 4 screwdriver paths
L, pxL = M.render_step(sc, ['neck_top'], [], (0, 0, 0), ['neck_top'], 'below', 820, mark=['neck_top'], tubes=drivers)
# right: H5 already on the cube, same view: paths blocked
R, pxR = M.render_step(sc, ['neck_top', 'neck_cross'], [], (0, 0, 0), ['neck_top'], 'below', 820, mark=['neck_top', 'neck_cross'],
                       tubes=[([(x, y, bz - 75), (x, y, bz - 3)], (0.8, 0.1, 0.1), 1.4) for x, y in slots])
W, H = 1700, 1060
p = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(p)
d.text((30, 20), 'Step 22: the 4 M3 x 6 through H5n, seen from underneath', font=M.font(34), fill=M.INK)
p.paste(L, (20, 110)); p.paste(R, (860, 110))
d.text((40, 80), 'DO THIS: H5n on its own', font=M.font(28), fill=(30, 140, 60))
d.text((880, 80), 'NOT THIS: H5n already on the cube', font=M.font(28), fill=(200, 30, 30))
d.line([860 + 410 - 150, 110 + 410 - 150, 860 + 410 + 150, 110 + 410 + 150], fill=(200, 30, 30), width=10)
d.line([860 + 410 - 150, 110 + 410 + 150, 860 + 410 + 150, 110 + 410 - 150], fill=(200, 30, 30), width=10)
txt = [('Green = your screwdriver',
        'Straight up the 4 diagonal gaps, between the two tabs and the four line posts. Nothing in the way.'),
       ('Order',
        'Head upside down, horn up. Sit H5n on the horn, line its 4 slots up with the horn\'s 4 holes, M3 x 6 down through each. Only THEN lower the head onto the cube and fit the tilt pin.'),
       ('Cube already in?', 'Take the tilt pin out, lift H5n off, screw it to the horn, put it back.')]
y = 950 - 20
for i, (h, t) in enumerate(txt):
    x = 40 + i * 560
    d.text((x, y - 0), h, font=M.font(22), fill=M.INK)
    yy = y + 28
    for ln in M.wrap_px(d, t, M.font(18, False), 520):
        d.text((x, yy), ln, font=M.font(18, False), fill=M.INK); yy += 23
p.save(sys.argv[1] if len(sys.argv) > 1 else '../docs/neck_top_screws.png')
