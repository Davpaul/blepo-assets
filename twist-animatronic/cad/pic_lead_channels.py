"""Picture: cut-away of the new lead channels and wider servo pockets (L2n, L3n top cage, B2 twist servo mount)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manual as M, parts as P, strong as S, assembly as A
from parts import box
from PIL import Image, ImageDraw
OR, BL, GR, SV = (0.95, 0.55, 0.16), (0.23, 0.48, 0.84), (0.15, 0.62, 0.29), (0.17, 0.17, 0.19)
half = box(-80, 80, -80, 0, -80, 120)                       # keep y < 0: cut through the cage's middle
servo = A.part('servo')
lead = [(-P.SX - 2, 0, 3), (-P.SX - 2, 0, P.BACK1 - 1.5), (-P.CAGE_HX - 12, 0, P.BACK1 - 1.5)]   # bottom exit, out the end
panels = [('L2n lean bracket', S.get('bracket_L_strong'), lambda s: s, OR),
          ('B2 twist servo mount', P.twist_servo_mount(), lambda s: s, OR),
          ('L3n roll yoke, top cage', S.get('roll_yoke_strong'), P.b_in_a, BL)]
W = 1740; p = Image.new('RGB', (W, 780), 'white'); d = ImageDraw.Draw(p)
d.text((30, 18), 'Cut in half: lead channel in the cage floor, for a future print', font=M.font(30), fill=M.INK)
for k, (t, shp, place, col) in enumerate(panels):
    cutp = shp.cut(place(box(-80, 80, 0, 80, -80, 120)))
    sv = place(servo.cut(box(-80, 80, 0, 80, -80, 120)) if False else cq_servo) if False else None
    sc = M.Scene([('part', cutp.val(), col, None), ('servo', place(A.cq.Workplane().add(servo)).cut(place(box(-80, 80, 0, 80, -80, 120))).val(), SV, None)])
    pts = [tuple(place(A.cq.Workplane().add(A.cq.Vertex.makeVertex(*q))).val().toTuple()) for q in lead]
    im, _ = M.render_step(sc, ['part', 'servo'], [], (0, 0, 0), ['part'], 'front', 570, mark=['part', 'servo'],
                          tubes=[(pts, GR, 1.6)])
    p.paste(im, (k * 580, 70)); d.text((k * 580 + 20, 650), t, font=M.font(24), fill=M.INK)
d.text((30, 700), 'Green = a lead leaving the bottom of the servo: it runs along the 7 x 3 mm channel and out of the end. '
       'Same channel at both ends.', font=M.font(18, False), fill=M.INK)
d.text((30, 728), 'Pockets are now 0.5 mm clear each side (were 0.3), so a 25 kg servo or the twist servo slides in without forcing.',
       font=M.font(18, False), fill=M.INK)
p.save(sys.argv[1])
