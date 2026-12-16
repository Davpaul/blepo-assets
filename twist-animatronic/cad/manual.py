"""Builds docs/Twist_assembly_manual.pdf: an IKEA-style, one-step-per-page assembly manual.

Every picture is rendered from the same CAD model the STLs come from, so the manual cannot drift from the parts.
Run:  xvfb-run -a python3 manual.py
"""
import math
import os
import sys

import matplotlib
import vtk
from PIL import Image, ImageDraw, ImageFont

import assembly
from render import polydata

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, '..', 'docs')
OUT = os.path.join(DOCS, 'Twist_assembly_manual.pdf')
FONT_B = os.path.join(matplotlib.get_data_path(), 'fonts/ttf/DejaVuSans-Bold.ttf')
FONT_R = os.path.join(matplotlib.get_data_path(), 'fonts/ttf/DejaVuSans.ttf')
PW, PH = 1240, 1754                       # A4 portrait at 150 dpi
INK, GREY, ORANGE = (20, 20, 20), (205, 205, 205), (242, 140, 40)


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


# ---------------------------------------------------------------- the step list
SERVO = {'servo_yaw': 'MG996R', 'servo_lean_roll': 'DS3218', 'servo_lean_pitch': 'DS3218', 'servo_head_twist': 'MG996R',
         'servo_nod': 'MG996R', 'servo_tilt': 'MG996R', 'servo_jaw': 'MG996R'}
F = lambda kind, size, qty, note='': (kind, size, qty, note)

STEPS = [
    # (stage, title, new items, fasteners, note, options)
    ('1  BASE', 'Tripod base and body twist servo', ['tripod_base', 'servo_yaw'],
     [F('nut', '1/4"-20', 1, 'press into the floor first'), F('wood', 'ST4.2 x 16', 4, 'servo ears, no nut')],
     'Servo shaft toward the middle of the square flange. Rubber grommets off.', {}),
    ('1  BASE', 'Fixed deck on top of the base', ['deck_fixed'], [F('wood', '3.5 x 16', 4)],
     'Plywood 12 mm. Hole 70 mm for the servo.', {}),
    ('1  BASE', 'Lazy susan bearing', ['lazy_susan'], [F('wood', '3.5 x 10', 4)], 'Centre it on the servo shaft.', {}),
    ('1  BASE', 'Yaw hub on the servo horn', ['yaw_hub'], [F('bolt', 'M3 x 8', 4)],
     'Servo at centre. Disc horn goes on first.', {}),
    ('1  BASE', 'Turntable deck', ['deck_turntable'], [F('wood', '3.5 x 10', 4), F('wood', '3.5 x 20', 4)],
     'Short screws fix the bearing. Long screws go down into the hub.', {}),
    ('2  LEAN', 'Bracket and first lean servo', ['lean_bracket_L', 'servo_lean_roll'],
     [F('wood', '3.5 x 16', 4), F('wood', 'ST4.2 x 16', 4, 'servo ears'), F('nyloc', 'M5', 1)],
     'Press the M5 nyloc nut into the hex pocket inside the back of the cage first.', {}),
    ('2  LEAN', 'Roll yoke', ['lean_roll_yoke'],
     [F('bolt', 'M5 x 16', 1), F('nyloc', 'M5', 1), F('washer', 'M5', 3), F('bolt', 'M3 x 8', 4)],
     'Servo centred. One washer between yoke and cage, two under the bolt head.', {}),
    ('2  LEAN', 'Second lean servo', ['servo_lean_pitch'], [F('wood', 'ST4.2 x 16', 4, 'servo ears')],
     'Shaft toward the front.', {}),
    ('2  LEAN', 'Pitch yoke', ['lean_pitch_yoke'],
     [F('nut', 'M4', 4), F('bolt', 'M5 x 16', 1), F('nyloc', 'M5', 1), F('washer', 'M5', 3), F('bolt', 'M3 x 8', 4)],
     'Press four M4 nuts into the pockets under the top plate first.', {}),
    ('2  LEAN', 'Carriage', ['carriage'], [F('bolt', 'M4 x 12', 4)], 'It holds the boom pipe.', {}),
    ('3  FRAME', 'Boom pipe', ['pipe_boom'], [F('bolt', 'M5 x 25', 2), F('nyloc', 'M5', 2)],
     'Slide it through. You can move it later to balance the rig.', {}),
    ('3  FRAME', 'Knuckle pair at the back of the boom', ['knuckle_1', 'knuckle_2'],
     [F('bolt', 'M6 x 50', 1), F('knob', 'knob_m6', 1), F('bolt', 'M5 x 25', 2), F('nyloc', 'M5', 2)],
     'Teeth face each other. They lock every 15 degrees.', {}),
    ('3  FRAME', 'Mast pipe', ['pipe_mast'], [], 'Stands straight up.', {}),
    ('3  FRAME', 'Knuckle pair at the top of the mast', ['knuckle_3', 'knuckle_4'],
     [F('bolt', 'M6 x 50', 1), F('knob', 'knob_m6', 1), F('bolt', 'M5 x 25', 2), F('nyloc', 'M5', 2)],
     'Angle the second knuckle so the entry pipe points forward and up about 30 degrees.', {}),
    ('3  FRAME', 'Entry pipe', ['pipe_entry'], [], 'This is the part that goes through the hole in his back.', {}),
    ('3  FRAME', 'Knuckle on the end of the entry pipe', ['knuckle_5'], [F('bolt', 'M5 x 25', 1), F('nyloc', 'M5', 1)], '', {}),
    ('3  FRAME', 'Neck leg', ['neck_leg'], [F('bolt', 'M6 x 35', 1), F('nut', 'M6', 1)],
     'Nut goes in the hex pocket on the outside of the leg.', {}),
    ('3  FRAME', 'Electronics board on the mast',
     ['pipe_saddle_1', 'pipe_saddle_2', 'electronics_board'],
     [F('wood', '3.5 x 12', 4), F('bolt', 'M5 x 25', 2), F('nyloc', 'M5', 2)], 'Board faces the back.', {'view': 'back'}),
    ('3  FRAME', 'Outrigger pipe and its knuckles', ['knuckle_6', 'knuckle_7', 'pipe_outrigger'],
     [F('bolt', 'M6 x 50', 1), F('knob', 'knob_m6', 1), F('bolt', 'M5 x 25', 2), F('nyloc', 'M5', 2)],
     'Carries the two arm units.', {}),
    ('4  HEAD', 'Neck fork', ['neck_fork'], [F('nut', 'M4', 2), F('bolt', 'M4 x 16', 2)],
     'Press the M4 nuts into the leg first. Fork sockets face down.', {}),
    ('4  HEAD', 'Neck cross', ['neck_cross'], [F('bolt', 'M3 x 40', 1), F('nyloc', 'M3', 1)],
     'This is the nod pin. Snug, then back off a quarter turn.', {}),
    ('4  HEAD', 'Head frame and head twist servo', ['head_frame2', 'servo_head_twist'],
     [F('wood', 'ST4.2 x 16', 4, 'servo ears')], 'Servo from below, shaft pointing down.', {}),
    ('4  HEAD', 'Neck top', ['neck_top'], [F('bolt', 'M3 x 6', 4), F('bolt', 'M3 x 35', 1), F('nyloc', 'M3', 1)],
     'Bolts onto the servo horn. M3 x 35 is the tilt pin.', {}),
    ('4  HEAD', 'Jaw and paddles', ['jaw_lever', 'paddle_upper', 'paddle_lower'],
     [F('bolt', 'M3 x 45', 1), F('nyloc', 'M3', 1), F('bolt', 'M4 x 16', 4), F('nut', 'M4', 4)],
     'Hinge pin leaves the jaw free to swing.', {}),
    ('5  LINES', 'Pull units on the electronics board',
     ['pull_unit_nod', 'pull_unit_tilt', 'pull_unit_jaw', 'servo_nod', 'servo_tilt', 'servo_jaw',
      'drum_nod', 'drum_tilt', 'drum_jaw'],
     [F('wood', '3.5 x 12', 12), F('wood', 'ST4.2 x 16', 12, 'servo ears'), F('bolt', 'M3 x 12', 12)],
     'Nod, tilt, jaw from left to right. Servos at centre before the drums go on.', {'view': 'back'}),
    ('5  LINES', 'Run the five lines',
     [], [],
     'PTFE sheath from each pull-unit socket to its socket on the neck. Fishing line through the sheath, '
     'knot at the neck, clamp at the drum. Nod: 2 lines, tilt: 2 lines, jaw: 1 line and a rubber band. Route is schematic: keep curves gentle.',
     {'view': 'back', 'mark': ['pull_unit_nod', 'pull_unit_tilt', 'pull_unit_jaw', 'neck_top', 'neck_fork',
                               'jaw_lever', 'head_frame2'], 'lines': True}),
    ('6  ARMS', 'Right arm: base on the outrigger', ['knuckle_arm_r', 'arm_base_r', 'servo_pan_r'],
     [F('bolt', 'M6 x 30', 1), F('nut', 'M6', 1), F('wood', 'ST4.2 x 16', 4, 'servo ears')], '', {}),
    ('6  ARMS', 'Right arm: tilt servo', ['arm_bracket_L_r', 'servo_tilt_r'],
     [F('bolt', 'M3 x 6', 4), F('wood', 'ST4.2 x 16', 4, 'servo ears')], 'Bracket bolts to the pan servo horn.', {}),
    ('6  ARMS', 'Right arm: tilt yoke', ['arm_tilt_yoke_r'],
     [F('nut', 'M4', 4), F('bolt', 'M5 x 16', 1), F('nyloc', 'M5', 1), F('washer', 'M5', 3), F('bolt', 'M3 x 8', 4)], '', {}),
    ('6  ARMS', 'Right arm: piston stage and servo', ['arm_slide_stage_r', 'servo_ext_r'],
     [F('bolt', 'M4 x 10', 4), F('wood', 'ST4.2 x 16', 4, 'servo ears')], '', {}),
    ('6  ARMS', 'Right arm: pinion', ['arm_pinion_r'], [F('bolt', 'M3 x 12', 4)], 'Servo at centre first.', {}),
    ('6  ARMS', 'Right arm: rack and guide', ['arm_rack_guide_r', 'arm_rack_r'],
     [F('nut', 'M4', 2), F('bolt', 'M4 x 16', 2), F('bolt', 'M3 x 16', 1), F('nut', 'M3', 1)],
     'Rack teeth mesh with the pinion at mid travel. M3 bolt in the tail is the end stop.', {'frame': ['arm_rack_guide_r', 'arm_pinion_r', 'arm_rack_r']}),
    ('6  ARMS', 'Right arm: clamp the puppet arm rod', ['arm_rod_cap_r', 'arm_rod_r'],
     [F('bolt', 'M3 x 16', 2), F('nut', 'M3', 2)], 'Rods from 2 to 8 mm fit the V.', {'frame': ['arm_rod_cap_r']}),
    ('6  ARMS', 'Left arm: build it the same way', [n for n in [
        'knuckle_arm_l', 'arm_base_l', 'servo_pan_l', 'arm_bracket_L_l', 'servo_tilt_l', 'arm_tilt_yoke_l',
        'arm_slide_stage_l', 'servo_ext_l', 'arm_rack_guide_l', 'arm_pinion_l', 'arm_rack_l', 'arm_rod_cap_l',
        'arm_rod_l']], [], 'Repeat the seven right arm steps, mirrored.',
     {'noexplode': True, 'frame': ['arm_base_l', 'arm_slide_stage_l', 'arm_rack_l']}),
    ('7  SPEAKER AND BOARD', 'Speaker', ['knuckle_speaker', 'speaker_mount'],
     [F('bolt', 'M6 x 30', 1), F('nut', 'M6', 1), F('bolt', 'M5 x 25', 1), F('nyloc', 'M5', 1)],
     'Screw the speaker to the cradle through the diagonal slots.', {'view': 'back'}),
    ('7  SPEAKER AND BOARD', 'Pi, servo boards, converter and amplifier',
     ['raspberry_pi', 'servo_driver_1', 'servo_driver_2', 'buck_converter', 'amp'],
     [F('standoff', 'M2.5 x 8', 20)], 'Wire it up using the wiring guide before you power it.', {'view': 'back'}),
]

HARDWARE = [  # (kind, size, total, where). Counts for the whole build; FASTENERS.md has the buying counts with spares
    ('wood', 'ST4.2 x 16', 52, 'servo ears, no nut'), ('bolt', 'M4 x 16', 10, 'paddles, rack guides, fork'),
    ('nut', 'M4', 22, 'pressed into parts'), ('bolt', 'M4 x 10', 8, 'slide stages'), ('bolt', 'M4 x 12', 4, 'carriage'),
    ('bolt', 'M3 x 6', 12, 'brackets, neck top'), ('bolt', 'M3 x 8', 20, 'yokes, hub, clamps'),
    ('bolt', 'M3 x 12', 20, 'drums, pinions'), ('bolt', 'M3 x 16', 6, 'rod clamps, stops'),
    ('bolt', 'M3 rod', 3, 'pins 35, 40, 45 mm'), ('nut', 'M3', 6, 'rod clamps, stops'), ('nyloc', 'M3', 3, 'pins'),
    ('bolt', 'M5 x 16', 4, 'yoke pivots'), ('bolt', 'M5 x 25', 14, 'clamp pinch bolts'), ('nyloc', 'M5', 18, ''),
    ('washer', 'M5', 40, 'print them'), ('bolt', 'M6 x 30', 3, 'arm bases, speaker'), ('bolt', 'M6 x 35', 1, 'neck leg'),
    ('bolt', 'M6 x 50', 3, 'knuckle pairs'), ('nut', 'M6', 7, 'knobs, bases, neck leg'), ('knob', 'knob_m6', 3, 'print them'),
    ('wood', '3.5 x 10', 8, 'bearing, deck'), ('wood', '3.5 x 12', 16, 'board, pull units'),
    ('wood', '3.5 x 16', 8, 'base, bracket'), ('wood', '3.5 x 20', 4, 'hub'), ('standoff', 'M2.5 x 8', 20, 'print them'),
]


# ------------------------------------------------------------------- icons
def icon(kind, w=110):
    im = Image.new('RGBA', (w, w), (255, 255, 255, 0))
    d = ImageDraw.Draw(im)
    L, fill = max(3, w // 30), (235, 235, 235)
    cx = w // 2
    if kind in ('bolt', 'wood'):
        d.rounded_rectangle([cx - w * .28, w * .08, cx + w * .28, w * .24], 4, fill=fill, outline=INK, width=L)
        d.rectangle([cx - w * .11, w * .24, cx + w * .11, w * .9], fill=fill, outline=INK, width=L)
        for y in range(int(w * .32), int(w * .88), max(6, w // 11)):
            d.line([cx - w * .11, y, cx + w * .11, y + w // 18], fill=INK, width=max(2, L - 1))
        if kind == 'wood':
            d.polygon([(cx - w * .11, w * .9), (cx + w * .11, w * .9), (cx, w * .99)], fill=fill, outline=INK)
    elif kind in ('nut', 'nyloc', 'standoff'):
        if kind == 'standoff':
            d.rounded_rectangle([cx - w * .2, w * .12, cx + w * .2, w * .88], 6, fill=fill, outline=INK, width=L)
            d.ellipse([cx - w * .07, w * .12 - 5, cx + w * .07, w * .12 + 7], fill=(120, 120, 120), outline=INK)
        else:
            r = w * .36
            pts = [(cx + r * math.cos(math.radians(60 * i)), w * .5 + r * math.sin(math.radians(60 * i))) for i in range(6)]
            d.polygon(pts, fill=fill, outline=INK)
            d.line(pts + [pts[0]], fill=INK, width=L)
            d.ellipse([cx - w * .14, w * .36, cx + w * .14, w * .64], fill=(255, 255, 255), outline=INK, width=L)
            if kind == 'nyloc':
                d.arc([cx - w * .3, w * .12, cx + w * .3, w * .52], 180, 360, fill=INK, width=L)
    elif kind == 'washer':
        d.ellipse([cx - w * .38, w * .12, cx + w * .38, w * .88], fill=fill, outline=INK, width=L)
        d.ellipse([cx - w * .16, w * .34, cx + w * .16, w * .66], fill=(255, 255, 255), outline=INK, width=L)
    elif kind == 'knob':
        for i in range(8):
            a = math.radians(45 * i + 22)
            x, y = cx + w * .3 * math.cos(a), w * .5 + w * .3 * math.sin(a)
            d.ellipse([x - w * .1, y - w * .1, x + w * .1, y + w * .1], fill=fill, outline=INK, width=L - 1)
        d.ellipse([cx - w * .3, w * .2, cx + w * .3, w * .8], fill=fill)
        d.line([cx - w * .16, w * .5, cx + w * .16, w * .5], fill=INK, width=L)
        d.line([cx, w * .34, cx, w * .66], fill=INK, width=L)
    return im


def callout(page, x, y, f, w=170):
    kind, size, qty, note = f
    d = ImageDraw.Draw(page)
    d.rounded_rectangle([x, y, x + w, y + 215], 14, fill=(255, 255, 255), outline=INK, width=3)
    page.paste(icon(kind, 100), (x + (w - 100) // 2, y + 8), icon(kind, 100))
    d.text((x + w // 2, y + 140), '%dx' % qty, font=font(44), fill=INK, anchor='mm')
    sz = size.replace('knob_m6', 'knob')
    d.text((x + w // 2, y + 190), sz, font=font(25 if len(sz) < 9 else 21), fill=INK, anchor='mm')
    if note:
        d.text((x + w // 2, y + 228), note, font=font(17, False), fill=(90, 90, 90), anchor='mm')


# ------------------------------------------------------------------ rendering
class Scene:
    def __init__(self, a):
        self.items = a
        self.names = [i[0] for i in a]
        self.pd = {}
        self.bb = {}
        for n, s, c, l in a:
            self.pd[n] = polydata(s, 0.4)
            b = s.BoundingBox()
            self.bb[n] = (b.xmin, b.xmax, b.ymin, b.ymax, b.zmin, b.zmax)
        self.col = {n: c for n, s, c, l in a}

    def centre(self, names):
        xs = [self.bb[n] for n in names]
        return tuple((min(b[2 * k] for b in xs) + max(b[2 * k + 1] for b in xs)) / 2 for k in range(3))

    def extent(self, names):
        xs = [self.bb[n] for n in names]
        return max(max(b[2 * k + 1] for b in xs) - min(b[2 * k] for b in xs) for k in range(3))


def make_actor(pd, col, edges=True, opacity=1.0, pos=(0, 0, 0)):
    out = []
    m = vtk.vtkPolyDataMapper()
    m.SetInputData(pd)
    m.ScalarVisibilityOff()
    a = vtk.vtkActor()
    a.SetMapper(m)
    p = a.GetProperty()
    p.SetColor(*col); p.SetAmbient(0.35); p.SetDiffuse(0.7); p.SetOpacity(opacity)
    a.SetPosition(*pos)
    out.append(a)
    if edges:
        e = vtk.vtkFeatureEdges()
        e.SetInputData(pd)
        e.BoundaryEdgesOff(); e.NonManifoldEdgesOff(); e.ManifoldEdgesOff(); e.FeatureEdgesOn(); e.SetFeatureAngle(35)
        em = vtk.vtkPolyDataMapper()
        em.SetInputConnection(e.GetOutputPort())
        em.ScalarVisibilityOff()
        ea = vtk.vtkActor()
        ea.SetMapper(em)
        ea.GetProperty().SetColor(0.1, 0.1, 0.1)
        ea.GetProperty().SetLineWidth(1.6)
        ea.SetPosition(*pos)
        out.append(ea)
    return out


VIEWS = {'front': (1.0, 1.1, 0.62), 'back': (0.95, -1.1, 0.62)}


def render_step(sc, shown_old, new, explode_vec, frame, view, size=1100, mark=None, lines=False, tubes=()):
    ren = vtk.vtkRenderer()
    ren.SetBackground(1, 1, 1)
    for n in shown_old:
        hot = mark and n in mark
        col = sc.col[n] if hot else (0.80, 0.80, 0.80)
        for a in make_actor(sc.pd[n], col, edges=True):
            if not hot:
                a.GetProperty().SetOpacity(1.0)
            ren.AddActor(a)
    for n in new:
        for a in make_actor(sc.pd[n], sc.col[n], edges=True, pos=explode_vec):
            ren.AddActor(a)
    for pts, col in tubes:
        vp = vtk.vtkPoints(); cells = vtk.vtkCellArray(); cells.InsertNextCell(len(pts))
        for i, q in enumerate(pts):
            vp.InsertNextPoint(*q); cells.InsertCellPoint(i)
        pl = vtk.vtkPolyData(); pl.SetPoints(vp); pl.SetLines(cells)
        tf = vtk.vtkTubeFilter(); tf.SetInputData(pl); tf.SetRadius(4.5); tf.SetNumberOfSides(12); tf.Update()
        for a in make_actor(tf.GetOutput(), col, edges=False):
            ren.AddActor(a)
    lo, hi = [1e9] * 3, [-1e9] * 3
    for n in frame:
        b = sc.bb[n]
        for e in ((0, 0, 0), explode_vec):
            for k in range(3):
                lo[k] = min(lo[k], b[2 * k] + e[k]); hi[k] = max(hi[k], b[2 * k + 1] + e[k])
    c = tuple((lo[k] + hi[k]) / 2 for k in range(3))
    diag = math.sqrt(sum((hi[k] - lo[k]) ** 2 for k in range(3)))
    d = max(diag, 120) / 1.25 / 1.15
    v = VIEWS[view]
    nrm = math.sqrt(sum(t * t for t in v))
    cam = ren.GetActiveCamera()
    cam.SetFocalPoint(*c)
    cam.SetPosition(*(c[k] + v[k] / nrm * 3000 for k in range(3)))
    cam.SetViewUp(0, 0, 1)
    cam.ParallelProjectionOn()
    cam.SetParallelScale(d / 2 * 1.25 * 1.12)
    ren.ResetCameraClippingRange()
    win = vtk.vtkRenderWindow()
    win.SetOffScreenRendering(1)
    win.SetSize(size, size)
    win.SetMultiSamples(8)
    win.AddRenderer(ren)
    win.Render()
    w2i = vtk.vtkWindowToImageFilter()
    w2i.SetInput(win)
    w2i.Update()
    wr = vtk.vtkPNGWriter()
    wr.SetWriteToMemory(1)
    wr.SetInputConnection(w2i.GetOutputPort())
    wr.Write()
    import io
    im = Image.open(io.BytesIO(bytes(memoryview(wr.GetResult())))).convert('RGB')

    def px(p):
        co = vtk.vtkCoordinate()
        co.SetCoordinateSystemToWorld()
        co.SetValue(*p)
        x, y = co.GetComputedDisplayValue(ren)
        return x, size - y
    return im, px


def arrow(d, a, b, col=INK, w=7):
    """Dashed line from a to b with an arrowhead at b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy)
    if n < 30:
        return
    ux, uy = dx / n, dy / n
    t = 0
    while t < n - 36:
        d.line([a[0] + ux * t, a[1] + uy * t, a[0] + ux * min(t + 22, n - 36), a[1] + uy * min(t + 22, n - 36)], fill=col, width=w)
        t += 36
    h = 34
    tip = b
    base = (b[0] - ux * h, b[1] - uy * h)
    d.polygon([tip, (base[0] - uy * h * .5, base[1] + ux * h * .5), (base[0] + uy * h * .5, base[1] - ux * h * .5)], fill=col)


def line_tubes(sc):
    """Five lines from the three drums up the mast and entry pipe to the neck (schematic routing)."""
    out = []
    spec = [('drum_nod', (0.95, 0.35, 0.10), (-5, 5)), ('drum_tilt', (0.10, 0.55, 0.95), (-5, 5)), ('drum_jaw', (0.15, 0.7, 0.25), (0,))]
    for dn, col, offs in spec:
        c = sc.centre([dn])
        for o in offs:
            pts = [(c[0] + o, c[1] - 6, c[2] + o), (c[0] + o, c[1] - 26, c[2] + 34), (c[0] + o, c[1] - 26, 430),
                   (o, -178, 432), (o, -30, 492), (o, 12, 542), (o * 3, 18, 562)]
            out.append((pts, col))
    return out


def pick_axis(sc, new, old):
    cn = sc.centre(new)
    near = [n for n in old if sum((sc.centre([n])[k] - cn[k]) ** 2 for k in range(3)) < 260 ** 2]
    co = sc.centre(near) if near else (0, 0, 0)
    v = [cn[k] - co[k] for k in range(3)]
    k = max(range(3), key=lambda i: abs(v[i]))
    # prefer a vertical or horizontal pull that reads well in the iso view
    out = [0, 0, 0]
    out[k] = 1 if v[k] >= 0 else -1
    return out


# ---------------------------------------------------------------------- pages
def blank():
    return Image.new('RGB', (PW, PH), (255, 255, 255))


def header(page, big, small):
    d = ImageDraw.Draw(page)
    d.text((60, 40), big, font=font(190), fill=INK)
    d.text((60 + len(big) * 118 + 40, 90), small, font=font(30), fill=(110, 110, 110))


def page_cover(sc):
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((PW // 2, 150), 'TWIST', font=font(170), fill=INK, anchor='mm')
    d.text((PW // 2, 290), 'animatronic core', font=font(64, False), fill=INK, anchor='mm')
    names = [n for n in sc.names]
    im, _ = render_step(sc, names, [], (0, 0, 0), ['tripod_base', 'head_frame2', 'arm_rod_l', 'arm_rod_r'], 'front', 1150)
    p.paste(im, (45, 380))
    d.text((PW // 2, 1600), 'Assembly instructions', font=font(46), fill=INK, anchor='mm')
    d.text((PW // 2, 1665), 'about 150 hours of printing, 1 weekend to build', font=font(28, False), fill=(110, 110, 110), anchor='mm')
    return p


def page_text(title, lines, extra=None):
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), title, font=font(70), fill=INK)
    y = 200
    for h, body in lines:
        d.text((60, y), h, font=font(36), fill=ORANGE)
        y += 56
        for para in body:
            words, line = para.split(' '), ''
            for w in words:
                if d.textlength(line + ' ' + w, font=font(30, False)) > PW - 180:
                    d.text((90, y), line, font=font(30, False), fill=INK); y += 44; line = w
                else:
                    line = (line + ' ' + w).strip()
            d.text((90, y), line, font=font(30, False), fill=INK); y += 46
        y += 30
    return p


def page_parts():
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), 'Printed parts', font=font(70), fill=INK)
    d.text((60, 155), 'All 50 pieces. Quantities are on the plate list. Print the four test parts first.', font=font(28, False), fill=(90, 90, 90))
    img = Image.open(os.path.join(DOCS, 'img', 'printed_parts.png')).convert('RGB')
    r = min((PW - 100) / img.width, (PH - 300) / img.height)
    img = img.resize((int(img.width * r), int(img.height * r)))
    p.paste(img, (50, 230))
    return p


def page_hardware():
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), 'Hardware', font=font(70), fill=INK)
    d.text((60, 155), 'Counts for the whole build, no spares. FASTENERS.md has the buying list.', font=font(28, False), fill=(90, 90, 90))
    cols, cw, ch = 5, 232, 238
    for i, (k, size, n, where) in enumerate(HARDWARE):
        x, y = 55 + (i % cols) * cw, 230 + (i // cols) * ch
        d.rounded_rectangle([x, y, x + cw - 16, y + ch - 25], 14, outline=INK, width=2)
        ic = icon(k, 90)
        p.paste(ic, (x + 10, y + 12), ic)
        d.text((x + 115, y + 50), '%dx' % n, font=font(40), fill=INK, anchor='lm')
        d.text((x + 12, y + 135), size.replace('knob_m6', 'knob'), font=font(23 if len(size) < 12 else 18), fill=INK)
        if where:
            d.text((x + 12, y + 178), where, font=font(17, False), fill=(100, 100, 100))
    return p


def page_step(sc, idx, total, stage, title, new, fast, note, opt, shown_old, all_old):
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((55, 25), str(idx), font=font(210), fill=INK)
    d.text((55 + 130 * len(str(idx)) + 70, 60), stage, font=font(30), fill=ORANGE)
    d.text((55 + 130 * len(str(idx)) + 70, 105), title, font=font(34 if len(title) > 34 else 40), fill=INK)
    cw = 170 if len(fast) <= 4 else 138
    x = PW - 50 - (cw + 10) * len(fast)
    for f in fast[:5]:
        callout(p, x, 175, f, cw)
        x += cw + 10
    view = opt.get('view', 'front')
    frame = opt.get('frame') or new or opt.get('mark') or ['tripod_base']
    mark = opt.get('mark')
    explode = (0, 0, 0)
    if new and not opt.get('noexplode'):
        ax = pick_axis(sc, new, all_old)
        dist = max(sc.extent(frame), 90) * 0.55
        explode = tuple(a * dist for a in ax)
    tubes = line_tubes(sc) if opt.get('lines') else ()
    im, px = render_step(sc, shown_old, new, explode, frame, view, 1100, mark, tubes=tubes)
    d2 = ImageDraw.Draw(im)
    if explode != (0, 0, 0):
        for n in new[:6]:
            if sc.extent([n]) > 260 and n not in frame:
                continue
            c0 = sc.centre([n])
            a = px(tuple(c0[k] + explode[k] for k in range(3)))
            b = px(tuple(c0[k] + explode[k] * 0.12 for k in range(3)))
            arrow(d2, a, b)
    p.paste(im, (70, 440))
    if opt.get('lines'):
        for k, (lab, col) in enumerate((('nod: 2 lines', (242, 90, 25)), ('tilt: 2 lines', (25, 140, 242)), ('jaw: 1 line + rubber band', (38, 178, 64)))):
            d.rounded_rectangle([70 + k * 330, 1500, 100 + k * 330, 1530], 6, fill=col)
            d.text((110 + k * 330, 1515), lab, font=font(24), fill=INK, anchor='lm')
    # parts list
    y = 1560
    names = []
    for n in new:
        names.append(n.replace('_', ' ') + (' (%s)' % SERVO[n] if n in SERVO else ''))
    if names:
        txt = 'New: ' + ', '.join(names)
        words, line, lines = txt.split(' '), '', []
        for w in words:
            if d.textlength(line + ' ' + w, font=font(22, False)) > PW - 130:
                lines.append(line); line = w
            else:
                line = (line + ' ' + w).strip()
        lines.append(line)
        for ln in lines[:3]:
            d.text((60, y), ln, font=font(22, False), fill=(90, 90, 90)); y += 30
    if note:
        words, line, lines = note.split(' '), '', []
        for w in words:
            if d.textlength(line + ' ' + w, font=font(27, False)) > PW - 130:
                lines.append(line); line = w
            else:
                line = (line + ' ' + w).strip()
        lines.append(line)
        y = max(y, 1620)
        for ln in lines[:3]:
            d.text((60, y), ln, font=font(27, False), fill=INK); y += 38
    d.text((PW - 60, PH - 40), '%d / %d' % (idx, total), font=font(24, False), fill=(130, 130, 130), anchor='rm')
    return p


def main():
    a = assembly.build(25.0)
    sc = Scene(a)
    pages = [page_cover(sc),
             page_text('Before you start', [
                 ('Tools', ['2, 2.5, 3, 4 mm hex keys.  7, 8, 10 mm spanners.  Drill with 3 and 4.5 mm bits.',
                            'Hole saw or jigsaw (70 mm).  Hacksaw.  Soldering iron.  Multimeter.']),
                 ('Three habits', ['1. Centre every servo before fitting its horn (run center.py).',
                                   '2. Take the rubber grommets off the servo ears.',
                                   '3. Pivot bolts are hinges: snug, then back off a quarter turn.']),
                 ('Before printing everything', ['Print a bracket_L, a knuckle, a tilt_yoke and a neck_fork first.',
                                                 'Check them against your servos, your pipe and your PTFE tube.']),
                 ('Servos', ['MG996R: body twist, head twist, nod, tilt, jaw, all six arm servos.',
                             'DS3218: the two body-lean servos.']),
                 ('Colour code', ['Orange and blue pieces: printed.  Black: servos.  White: pipe.  Wood colour: plywood.',
                                  'New parts are shown in colour. Everything already built is grey.'])]),
             page_parts(), page_hardware()]
    done = []
    total = len(STEPS)
    for i, (stage, title, new, fast, note, opt) in enumerate(STEPS, 1):
        shown_old = [n for n in done]
        pages.append(page_step(sc, i, total, stage, title, new, fast, note, opt, shown_old, done))
        done += new
        print('step', i, title, flush=True)
    # final page
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((PW // 2, 130), 'Done', font=font(150), fill=INK, anchor='mm')
    im, _ = render_step(sc, sc.names, [], (0, 0, 0), ['tripod_base', 'head_frame2', 'arm_rod_l', 'arm_rod_r'], 'front', 1150)
    p.paste(im, (45, 230))
    for k, t in enumerate(['Next: wiring, then the software, then calibrate.',
                           'See WIRING.md and the Stage 6 and 7 sections of BUILD.md.',
                           'Fit it to the puppet last: paddles in the mouth, rods in the arm clamps.']):
        d.text((PW // 2, 1480 + k * 55), t, font=font(32, False), fill=INK, anchor='mm')
    pages.append(p)
    pages[0].save(OUT, save_all=True, append_images=pages[1:], resolution=150, quality=85)
    print('wrote', OUT, len(pages), 'pages', round(os.path.getsize(OUT) / 1e6, 1), 'MB')


if __name__ == '__main__':
    main()
