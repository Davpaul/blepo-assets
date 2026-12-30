"""Picture: H3 neck fork, where its 4 line holes are."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manual as M, parts as P
from PIL import Image, ImageDraw
sc = M.Scene([('neck_fork', P.neck_fork().val(), (0.23, 0.48, 0.84), None)])
W = 1500; p = Image.new('RGB', (W, 820), 'white'); d = ImageDraw.Draw(p)
d.text((30, 20), 'H3 neck fork: the 4 line holes (red rings)', font=M.font(32), fill=M.INK)
for k, (view, title) in enumerate([('top', 'From above'), ('below', 'From below')]):
    im, px = M.render_step(sc, ['neck_fork'], [], (0, 0, 0), ['neck_fork'], view, 700, mark=['neck_fork'])
    dd = ImageDraw.Draw(im)
    z = P.SP_TOP if view == 'top' else P.SP_TOP - P.SP_T
    for x, y in ((0, P.RT), (0, -P.RT), (P.RT, 0), (-P.RT, 0)):
        u, v = px((x, y, z)); dd.ellipse([u - 16, v - 16, u + 16, v + 16], outline=(210, 20, 20), width=5)
    p.paste(im, (k * 740 + 20, 90)); d.text((k * 740 + 40, 75), title, font=M.font(24), fill=M.INK)
d.text((40, 780), 'Each hole is 1.6 mm. A line comes up from below through each one, to the H5 post above it. '
       'From below, the wider sockets are where the sheaths push in.', font=M.font(18, False), fill=M.INK)
p.save(sys.argv[1])
