"""Documentation renders (run with: xvfb-run -a python3 render.py)."""
import json, math, os
import cadquery as cq
import vtk
import assembly
import parts as P

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'img')


def polydata(shape, tol=0.25):
    verts, tris = shape.tessellate(tol, 0.25)
    pts = vtk.vtkPoints()
    for v in verts:
        pts.InsertNextPoint(v.x, v.y, v.z)
    cells = vtk.vtkCellArray()
    for t in tris:
        cells.InsertNextCell(3, t)
    pd = vtk.vtkPolyData()
    pd.SetPoints(pts)
    pd.SetPolys(cells)
    n = vtk.vtkPolyDataNormals()
    n.SetInputData(pd)
    n.SetFeatureAngle(40)
    n.Update()
    return n.GetOutput()


def render(items, name, view, size=(1800, 1400), zoom=1.0, labels=(), scale=1.0, auto=False):
    """items: (name, shape, colour[, opacity]); labels: (text, item name or xyz, text offset xyz)."""
    ren = vtk.vtkRenderer()
    ren.SetBackground(1, 1, 1)
    centres = {}
    for it in items:
        nm, shape, col = it[0], it[1], it[2]
        op = it[4] if len(it) > 4 else 1.0
        bb = shape.BoundingBox()
        centres[nm] = ((bb.xmin + bb.xmax) / 2, (bb.ymin + bb.ymax) / 2, (bb.zmin + bb.zmax) / 2)
        pd = polydata(shape)
        m = vtk.vtkPolyDataMapper()
        m.SetInputData(pd)
        a = vtk.vtkActor()
        a.SetMapper(m)
        p = a.GetProperty()
        p.SetColor(*col); p.SetAmbient(0.3); p.SetDiffuse(0.7); p.SetOpacity(op)
        ren.AddActor(a)
        if op < 1:
            continue
        e = vtk.vtkFeatureEdges()
        e.SetInputData(pd)
        e.BoundaryEdgesOff(); e.NonManifoldEdgesOff(); e.ManifoldEdgesOff(); e.FeatureEdgesOn()
        e.SetFeatureAngle(35)
        em = vtk.vtkPolyDataMapper()
        em.SetInputConnection(e.GetOutputPort())
        em.ScalarVisibilityOff()
        ea = vtk.vtkActor()
        ea.SetMapper(em)
        ea.GetProperty().SetColor(0.12, 0.12, 0.12)
        ea.GetProperty().SetLineWidth(1.3)
        ren.AddActor(ea)
    win = vtk.vtkRenderWindow()
    win.SetOffScreenRendering(1)
    win.SetSize(*size)
    win.SetMultiSamples(8)
    win.AddRenderer(ren)
    cam = ren.GetActiveCamera()
    cam.SetPosition(*view); cam.SetFocalPoint(0, 0, 0); cam.SetViewUp(0, 0, 1)
    cam.ParallelProjectionOn()
    ren.ResetCamera()
    cam.Zoom(zoom)
    ren.ResetCameraClippingRange()
    win.Render()
    w2i = vtk.vtkWindowToImageFilter()
    w2i.SetInput(win)
    w2i.Update()
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + '.png')
    wr = vtk.vtkPNGWriter()
    wr.SetFileName(path)
    wr.SetInputConnection(w2i.GetOutputPort())
    wr.Write()

    def px(p):
        c = vtk.vtkCoordinate()
        c.SetCoordinateSystemToWorld()
        c.SetValue(*p)
        x, y = c.GetComputedDisplayValue(ren)
        return x, size[1] - y

    pts = []
    if auto:
        anc = [(t, px(centres[a] if isinstance(a, str) else a)) for t, a, _ in labels]
        mid = sorted(p[0] for _, p in anc)[len(anc) // 2]
        xs = [p[0] for _, p in anc]
        for col, x in ((0, min(xs) - 330), (1, max(xs) + 330)):
            grp = sorted([a for a in anc if (a[1][0] >= mid) == bool(col)], key=lambda a: a[1][1])
            for i, (t, p) in enumerate(grp):
                pts.append((t, p, (x, size[1] * (0.12 + 0.76 * (i + 0.5) / len(grp)))))
    else:
        for text, anchor, off in labels:
            a0 = px(centres[anchor] if isinstance(anchor, str) else anchor)
            pts.append((text, a0, (min(size[0] - 150, max(150, a0[0] + off[0])), min(size[1] - 40, max(40, a0[1] + off[1])))))
    annotate(path, pts, int(30 * scale))
    print('wrote', name)


def annotate(path, pts, fs=30):
    from PIL import Image, ImageDraw, ImageFont
    import matplotlib
    font = ImageFont.truetype(os.path.join(matplotlib.get_data_path(), 'fonts/ttf/DejaVuSans-Bold.ttf'), fs)
    im = Image.open(path).convert('RGB')
    d = ImageDraw.Draw(im)
    for text, a, t in pts:
        d.line([a, t], fill=(0, 0, 0), width=3)
        d.ellipse([a[0] - 6, a[1] - 6, a[0] + 6, a[1] + 6], fill=(0, 0, 0))
    for text, a, t in pts:
        box = d.multiline_textbbox(t, text, font=font, anchor='mm', align='center')
        d.rectangle([box[0] - 8, box[1] - 6, box[2] + 8, box[3] + 6], fill=(255, 255, 255), outline=(0, 0, 0), width=2)
        d.multiline_text(t, text, font=font, fill=(0, 0, 0), anchor='mm', align='center')
    # crop to content
    from PIL import ImageChops
    bg = Image.new('RGB', im.size, (255, 255, 255))
    bb = ImageChops.difference(im, bg).getbbox()
    if bb:
        im = im.crop((max(0, bb[0] - 30), max(0, bb[1] - 30), min(im.size[0], bb[2] + 30), min(im.size[1], bb[3] + 30)))
    im.save(path, optimize=True)


def render_sheet(sheet, labels):
    ren = vtk.vtkRenderer()
    ren.SetBackground(1, 1, 1)
    for i, (nm, pd, pos) in enumerate(sheet):
        n = vtk.vtkPolyDataNormals()
        n.SetInputData(pd); n.SetFeatureAngle(40); n.Update()
        m = vtk.vtkPolyDataMapper()
        m.SetInputData(n.GetOutput())
        a = vtk.vtkActor()
        a.SetMapper(m); a.SetPosition(*pos)
        a.GetProperty().SetColor(*(assembly.PRINT if i % 2 == 0 else assembly.PRINT2)); a.GetProperty().SetAmbient(0.3)
        ren.AddActor(a)
        e = vtk.vtkFeatureEdges()
        e.SetInputData(pd)
        e.BoundaryEdgesOff(); e.NonManifoldEdgesOff(); e.ManifoldEdgesOff(); e.FeatureEdgesOn(); e.SetFeatureAngle(35)
        em = vtk.vtkPolyDataMapper()
        em.SetInputConnection(e.GetOutputPort()); em.ScalarVisibilityOff()
        ea = vtk.vtkActor()
        ea.SetMapper(em); ea.SetPosition(*pos); ea.GetProperty().SetColor(0.12, 0.12, 0.12)
        ren.AddActor(ea)
    win = vtk.vtkRenderWindow()
    win.SetOffScreenRendering(1); win.SetSize(2000, 1500); win.SetMultiSamples(8); win.AddRenderer(ren)
    cam = ren.GetActiveCamera()
    cam.SetPosition(0, -600, 1000); cam.SetFocalPoint(0, 0, 0); cam.SetViewUp(0, 0, 1); cam.ParallelProjectionOn()
    ren.ResetCamera(); cam.Zoom(1.5); ren.ResetCameraClippingRange()
    win.Render()
    w2i = vtk.vtkWindowToImageFilter()
    w2i.SetInput(win); w2i.Update()
    wr = vtk.vtkPNGWriter()
    path = os.path.join(OUT, 'printed_parts.png')
    wr.SetFileName(path); wr.SetInputConnection(w2i.GetOutputPort()); wr.Write()
    pts = []
    for text, p, _ in labels:
        c = vtk.vtkCoordinate()
        c.SetCoordinateSystemToWorld(); c.SetValue(*p)
        x, y = c.GetComputedDisplayValue(ren)
        pts.append((text, (x, 1500 - y), (x, 1500 - y)))
    annotate(path, pts, 24)
    print('wrote printed_parts')


def ghost_puppet(items):
    """Very rough stand-in for the puppet so the overview shows where he sits."""
    c = {n: s.BoundingBox() for n, s, *_ in items}
    hf, nb = c['head_frame2'], c['neck_fork']
    head = (cq.Workplane().sphere(1).val().scale(1.0)
            .transformGeometry(cq.Matrix([[95, 0, 0, 0], [0, 125, 0, hf.ymax - 95], [0, 0, 85, hf.zmax - 10]])))
    body = (cq.Workplane().circle(105).workplane(offset=250).circle(70).loft()
            .translate((0, (nb.ymin + nb.ymax) / 2 - 15, nb.zmin - 235)).val())
    return [('ghost_head', head, (0.55, 0.3, 0.75), 'g', 0.13), ('ghost_body', body, (0.55, 0.3, 0.75), 'g', 0.13)]


def pick(items, *keys, exclude=()):
    return [it for it in items if any(k in it[0] for k in keys) and not any(x in it[0] for x in exclude)]


if __name__ == '__main__':
    D = 25.0
    pose = dict(jaw=22, head_yaw=-20, head_roll=6, tilt_r=10, ext_r=30, ext_l=-10, pan_l=10)
    items = assembly.build(D, pose)
    g = ghost_puppet(items)
    render(items + g, 'overview', (1000, 1100, 600), size=(1800, 1800), zoom=0.8, auto=True, labels=[
        ('arm posts\n(fixed plate)', 'pipe_post_r', (300, 120)), ('arm unit', 'arm_tilt_yoke_l', (-330, 40)),
        ('pull units\non the pole', 'pull_unit_tilt', (330, 200)), ('ESP32', 'esp32_board', (-300, 200)),
        ('lean stack', 'lean_pitch_yoke', (-330, 140)), ('pole', 'pipe_pole', (-300, -60)),
        ('counterweight', 'counterweight', (330, -200)), ('turning beam', 'turn_beam', (330, 280)),
        ('twist servo + belt', 'twist_pulley_servo', (330, 120)), ('speaker', 'speaker_mount', (-330, 60)),
        ('neck and head', 'neck_top', (-330, -200)), ('arm rods', 'arm_rod_r', (330, -40))])
    render(items + g, 'overview_side', (2000, 0, 0), size=(1600, 1600), zoom=1.05)
    render(assembly.build(D, dict(yaw=40, lean_roll=-12, lean_pitch=10, head_yaw=35, head_pitch=-12, jaw=30,
                                  pan_r=-20, tilt_r=20, ext_r=60, pan_l=25, tilt_l=-15, ext_l=0)),
           'overview_posed', (1000, -1100, 900), size=(1600, 1600), zoom=1.0)
    rest = assembly.build(D)
    base = pick(rest, 'tripod_foot', 'twist_', 'servo_yaw', 'deck', 'lazy', 'pivot', 'turn_beam', 'pole_support',
                'post_foot', 'esp32')
    base = [(n, s, c, l, 0.45) if n == 'deck_fixed' else (n, s, c, l) for n, s, c, l in base]
    render(base, 'base', (900, 1200, 700), zoom=0.8, auto=True, labels=[
        ('fixed plate (ply)', 'deck_fixed', (520, 60)), ('turning beam (ply)', 'turn_beam', (-520, -60)),
        ('lazy susan', 'lazy_susan', (-560, 60)), ('twist servo\n(twist_servo_mount)', 'twist_servo_mount', (420, -120)),
        ('40T pulley', 'twist_pulley_servo', (420, -260)), ('72T pulley\n+ M8 pivot', 'twist_pulley_turn', (-420, -260)),
        ('GT2 belt', 'twist_belt', (330, -330)), ('post_foot x3', 'post_foot_pole', (-480, 160)),
        ('ESP32', 'esp32_board', (430, 160))])
    pole = pick(rest, 'post_foot_pole', 'pipe_pole', 'pole_', 'lean_', 'carriage', 'pipe_entry', 'counterweight',
                'pull_unit', 'servo_nod', 'servo_tilt', 'servo_jaw', 'drum', 'servo_lean', exclude=('servo_tilt_',))
    render(pole, 'pole', (1000, -1100, 600), size=(1800, 1800), zoom=0.8, auto=True, labels=[
        ('pole', 'pipe_pole', (-420, -60)), ('pole_cap', 'pole_cap', (-430, 120)),
        ('bracket_L + roll servo', 'lean_bracket_L', (430, 160)), ('roll_yoke', 'lean_roll_yoke', (430, 60)),
        ('pitch_yoke', 'lean_pitch_yoke', (-430, 230)), ('carriage (30 deg)', 'carriage', (380, 280)),
        ('entry pipe', 'pipe_entry', (-300, 330)), ('counterweight', 'counterweight', (380, -40)),
        ('pole_pull_mount', 'pole_pull_mount', (430, -160)), ('pull units: nod, tilt, jaw', 'pull_unit_jaw', (-430, -200))])
    head = pick(assembly.build(D, dict(jaw=30)), 'neck_', 'head', 'jaw_lever', 'paddle', 'knuckle_5', 'pipe_entry')
    render(head, 'head', (1300, 800, 350), zoom=0.8, auto=True, labels=[
        ('neck_leg', 'neck_leg', 0), ('knuckle', 'knuckle_5', 0), ('neck_fork\n(4 sheath sockets under)', 'neck_fork', 0),
        ('neck_cross', 'neck_cross', 0), ('neck_top\n(4 lines tie off here)', 'neck_top', 0),
        ('head_frame2', 'head_frame2', 0), ('head twist servo', 'servo_head_twist', 0),
        ('jaw_lever', 'jaw_lever', 0), ('upper paddle\n(fixed)', 'paddle_upper', 0),
        ('lower paddle\n(jaw)', 'paddle_lower', 0), ('entry pipe', 'pipe_entry', 0)])
    render(head, 'head_side', (2000, 0, 0), zoom=0.9)
    pu = pick(rest, 'pull_unit_tilt', 'servo_tilt', 'drum_tilt')
    pu = [it for it in pu if '_l' not in it[0][-2:] and '_r' not in it[0][-2:]]
    render(pu, 'pull_unit', (700, -1300, 900), zoom=0.8, auto=True, labels=[
        ('pull_unit', 'pull_unit_tilt', 0), ('drum', 'drum_tilt', 0), ('servo', 'servo_tilt', 0)])
    arm = [it for it in assembly.build(D, dict(ext_r=20)) if it[0].endswith('_r') and 'rod_r' not in it[0]]
    render(arm, 'arm_unit', (900, 1100, 500), zoom=0.8, auto=True, labels=[
        ('post_foot', 'post_foot_r', (330, -160)), ('arm post (PVC)', 'pipe_post_r', (-330, -100)),
        ('post_top', 'post_top_r', (380, -40)), ('servo_base\n(pan servo)', 'arm_base_r', (420, 40)),
        ('bracket_L\n(tilt servo)', 'arm_bracket_L_r', (330, 230)), ('tilt_yoke', 'arm_tilt_yoke_r', (-60, 330)),
        ('slide_stage\n(piston servo)', 'arm_slide_stage_r', (-420, 230)), ('pinion', 'arm_pinion_r', (-420, 0)),
        ('rack', 'arm_rack_r', (-380, 60)), ('rack_guide', 'arm_rack_guide_r', (-430, 110)),
        ('rod_cap\n(clamps the arm rod)', 'arm_rod_cap_r', (-330, -30))])
    # contact sheet of every printed part, in print orientation
    rows = json.load(open(os.path.join(OUT, '..', '..', 'print', 'parts.json')))
    rows = [r for r in rows if '26.7mm' not in r['file']]
    sheet, labels, x, y, rowh = [], [], 0.0, 0.0, 0.0
    for r in rows:
        rd = vtk.vtkSTLReader()
        rd.SetFileName(os.path.join(OUT, '..', '..', 'print', r['file']))
        rd.Update()
        if x + r['x'] > 620:
            x, y, rowh = 0.0, y - rowh - 55, 0.0
        sheet.append((r['part'], rd.GetOutput(), (x + r['x'] / 2, y - r['y'] / 2, 0)))
        labels.append(('%s  x%d' % (r['part'], r['qty']), (x + r['x'] / 2, y - r['y'] - 16, 0), (0, 0, 0)))
        x += r['x'] + 35
        rowh = max(rowh, r['y'])
    render_sheet(sheet, labels)
