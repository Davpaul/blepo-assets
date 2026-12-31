"""
Places every part of the Twist animatronic core in its working position for a given pose.
Used for collision checks, renders and the STEP export of the whole rig.

Global frame of the rig: X = puppet's left/right, Y = forward (nose), Z = up.
"""
import math
import cadquery as cq
from cadquery import Location as L, Plane, Vector as V
import parts as P
from parts import SX, YC, HORN_Z

PRINT = (0.95, 0.55, 0.15)
PRINT2 = (0.25, 0.55, 0.85)
SERVO = (0.2, 0.2, 0.22)
PIPE = (0.92, 0.92, 0.9)
WOOD = (0.82, 0.68, 0.45)
METAL = (0.6, 0.62, 0.65)
ELEC = (0.15, 0.5, 0.25)


def frame(origin, xdir, normal):
    return L(Plane(origin=origin, xDir=xdir, normal=normal))


def rot(point, axis, deg):
    p = V(*point)
    return L(p) * L(V(0, 0, 0), V(*axis), deg) * L(-p)


def shaft_rot(deg):
    """Rotation about the servo shaft of a cage frame."""
    return rot((SX, 0, 0), (0, 0, 1), deg)


A_ON_HORN = frame((SX + YC, SX, HORN_Z + 16), (0, -1, 0), (-1, 0, 0))     # bracket_L on a horn
B_IN_A = L(V(SX + YC, P.PITCH_UP, YC - SX)) * L(V(0, 0, 0), V(0, 1, 0), -90)
FLIP = L(V(0, 0, 0), V(1, 0, 0), 180)

_cache = {}


def part(name, *a):
    key = (name,) + a
    if key not in _cache:
        _cache[key] = getattr(P, name)(*a).val()
    return _cache[key]


def spart(name, strong=True):
    """The lean parts: the strong n versions (cad/strong.py) unless strong=False."""
    if not strong:
        return part(name)
    import strong as S
    return S.get(name + '_strong').val()


def pipe(d, length):
    key = ('pipe', d, round(length, 1))
    if key not in _cache:
        _cache[key] = (cq.Workplane().circle(d / 2).circle(d / 2 - 2.6).extrude(length)
                       .rotate((0, 0, 0), (0, 1, 0), 90).val())      # along +x from origin
    return _cache[key]


def knuckle_mate(d, phi):
    """Frame of the second knuckle of a pair, relative to the first, at joint angle phi."""
    c, zt = P.boss_c(d), P.ring_ro(d) + 0.25
    return rot((0, c, 0), (0, 0, 1), phi) * L(V(0, 2 * c, 2 * zt + P.TOOTH_SEP)) * FLIP


def device_mate(d, phi):
    """Frame of a toothed-boss device (tooth base plane z=0) mated to a knuckle."""
    c, zt = P.boss_c(d), P.ring_ro(d) + 0.25
    return L(V(0, c, zt + P.TOOTH_SEP)) * FLIP * L(V(0, 0, 0), V(0, 0, 1), phi)


# layout of the turntable (arms below the lean)
ARM_POST_X, ARM_POST_Y, ARM_POST_LEN = 150.0, -20.0, 200.0
BOSS_DIR = {'r': -90.0, 'l': -90.0}       # both bosses point +x, so the two (handed) arm units end up mirror-placed
PAN_DIR = {'r': (0.0, 1.0, 0.0), 'l': (0.0, 1.0, 0.0)}
ROD_LEN = 200.0
# pull units: (x, y, sheath direction). The sheath exits face the pole, so each sheath makes one
# gentle bend up the pole to the lean instead of a U-turn.
PULL_POS = {'nod': (-134.0, -164.0, (1, 0, 0)), 'tilt': (154.0, -164.0, (-1, 0, 0)), 'jaw': (10.0, -20.0, (0, -1, 0))}
ESP_POS = (-115.0, 65.0)                            # fixed plate, front left, clear of the turning beam
DECK_W, DECK_D, DECK_Y = 380.0, 370.0, -75.0
POLE_X, POLE_Y, POLE_PLATE_Z = SX, -164.0, 292.0   # pole axis; top face of pole_cap
ENTRY_BACK, ENTRY_FWD = 260.0, 200.0               # entry pipe either side of the carriage (the back end carries the counterweight)
CW_Y, CW_LEN, CW_R = -235.0, 50.0, 30.0            # sliding counterweight on the back of the entry pipe (rig frame)
SPEAKER_Z = 150.0                                   # on the left arm post (fixed)
BEAM_W, BEAM_DISC_R = 80.0, 80.0
TWIST_DIR = 60.0                                    # twist servo direction from the centre, degrees from +y towards +x                   # turning beam: a disc over the lazy susan and a strip back to the pole

DEFAULT_POSE = dict(yaw=0, lean_roll=0, lean_pitch=0, head_yaw=0, head_roll=0, head_pitch=0, jaw=0,
                    pan_l=0, tilt_l=0, ext_l=0, pan_r=0, tilt_r=0, ext_r=0)


def build(d=26.7, pose=None, extras=True, locs=None, strong=True):
    """Returns a list of (name, located shape, colour, link id)."""
    q = dict(DEFAULT_POSE)
    q.update(pose or {})
    out = []

    def add(name, shape, loc, col, link):
        out.append((name, shape.moved(loc), col, link))
        if locs is not None:                     # unplaced shape + placement, for fast mesh collision checks
            locs[name] = (shape, loc, link)

    sv = part('servo')
    # ---------------------------------------------------------------- base
    zdeck0 = P.EAR_Z + P.FLANGE_T
    zdeck1 = zdeck0 + P.PLY
    zturn0 = zdeck1 + P.LAZY_SUSAN_T
    zturn1 = zturn0 + P.PLY
    add('tripod_foot', part('tripod_foot'), L(V(0, 0, zdeck0)), PRINT, 'base')
    # body-twist servo on the fixed plate, front right; belt to the 72T pulley on the beam
    u = (math.sin(math.radians(TWIST_DIR)), math.cos(math.radians(TWIST_DIR)), 0.0)
    so = tuple(u[i] * (P.TWIST_C + SX) for i in range(3))
    TS = frame((so[0], so[1], zdeck1 - P.BACK0), tuple(-v for v in u), (0, 0, 1))   # local x points at the centre
    add('twist_servo_mount', part('twist_servo_mount'), TS, PRINT2, 'base')
    add('servo_yaw', sv, TS, SERVO, 'base')
    add('twist_pulley_servo', part('twist_pulley_servo'), TS * L(V(SX, 0, HORN_Z)), PRINT, 'base')
    if extras:
        deck = (cq.Workplane().box(DECK_W, DECK_D, P.PLY, centered=(True, True, False))
                .translate((0, DECK_Y, 0)).faces('>Z').workplane().circle(4.2).cutThruAll()
                .translate((0, 0, zdeck0)).val())
        add('deck_fixed', deck, L(), WOOD, 'base')
        ls = (cq.Workplane().circle(75).circle(52).extrude(P.LAZY_SUSAN_T).translate((0, 0, zdeck1)).val())
        add('lazy_susan', ls, L(), METAL, 'base')
    YAW = L(V(0, 0, 0), V(0, 0, 1), q['yaw'])
    add('twist_pulley_turn', part('twist_pulley_turn'), YAW * L(V(0, 0, zturn1)), PRINT, 'turn')
    if extras:
        bolt = (cq.Workplane().circle(4).extrude(zturn1 + P.TWIST_HUB_H + 3 - (zdeck0 - 14))
                .translate((0, 0, zdeck0 - 14)).val())
        add('pivot_bolt', bolt, L(), METAL, 'base')        # M8 x 100 bolt: the turntable's pivot
        belt = _belt(d, zturn1 + P.TWIST_HUB_H + 2 + P.BELT_W / 2 - P.BELT_W / 2, so)
        add('twist_belt', belt, L(), METAL, 'base')
    if extras:
        beam = (cq.Workplane().circle(BEAM_DISC_R).extrude(P.PLY)
                .union(cq.Workplane().center(POLE_X, POLE_Y / 2).rect(BEAM_W, -POLE_Y + BEAM_W).extrude(P.PLY))
                .faces('>Z').workplane().circle(4.2).cutThruAll()
                .translate((0, 0, zturn0)).val())
        add('turn_beam', beam, YAW, WOOD, 'turn')
        glide = cq.Workplane().circle(14).extrude(zturn0 - zdeck1).translate((POLE_X, POLE_Y, zdeck1)).val()
        add('pole_support', glide, YAW, METAL, 'turn')   # placeholder: the user's bearing under the pole end
    # ---------------------------------- pole: stands on the turntable behind Twist, the lean sits on top
    sh = (POLE_X - SX, POLE_Y - (-YC + (P.BACK0 + P.EAR_Z) / 2), POLE_PLATE_Z - zturn1)
    A = YAW * L(V(*sh)) * frame((SX, -YC, zturn1 + 16), (-1, 0, 0), (0, 1, 0))
    z_bore = tp(A, (0, -24, 0))[2]
    add('post_foot_pole', part('post_foot', d), YAW * L(V(POLE_X, POLE_Y, zturn1)), PRINT2, 'turn')
    add('pipe_pole', pipe(d, z_bore - (zturn1 + 2)), YAW * frame((POLE_X, POLE_Y, zturn1 + 2), (0, 0, 1), (0, 1, 0)), PIPE, 'turn')
    add('pole_cap', part('pole_cap', d), A, PRINT2, 'turn')
    # ---------------------------------------------------------- lean gimbal (top of the pole)
    add('lean_bracket_L', spart('bracket_L', strong), A, PRINT, 'turn')
    add('servo_lean_roll', sv, A, SERVO, 'turn')
    G3 = A * shaft_rot(q['lean_roll'])
    add('lean_roll_yoke', spart('roll_yoke', strong), G3, PRINT2, 'lean_roll')
    B = G3 * B_IN_A
    add('servo_lean_pitch', sv, B, SERVO, 'lean_roll')
    G4 = B * shaft_rot(q['lean_pitch'])
    add('lean_pitch_yoke', spart('pitch_yoke', strong), G4, PRINT, 'body')
    add('carriage', part('carriage', d), G4, PRINT2, 'body')
    # rig frame: X right, Y forward, Z up, origin on the carriage (entry pipe) axis
    yb = P.carriage_axis_y(d)
    RN = G4 * frame((SX, yb, YC), (0, 0, 1), (0, 1, 0))         # level rig frame (gives 'up' for the neck)
    R = G4 * rot((SX, yb, 0), (0, 0, 1), P.CARRIAGE_ANG) * frame((SX, yb, YC), (0, 0, 1), (0, 1, 0))  # along the pipe
    c = P.boss_c(d)
    kn = part('knuckle', d)
    # entry pipe: straight from the carriage, through the hole in Twist's back, to the neck knuckle
    add('pipe_entry', pipe(d, ENTRY_FWD + 20 + ENTRY_BACK), R * frame((0, -ENTRY_BACK, 0), (0, 1, 0), (0, 0, 1)), PIPE, 'body')
    K5 = R * frame((0, ENTRY_FWD, 0), (0, 1, 0), (1, 0, 0))     # boss faces +X, the neck leg hangs beside the pipe
    if extras:   # stand-in for the counterweight: steel nuts or washers in a cup clamped to the pipe, slid to balance
        cw = (cq.Workplane().circle(CW_R).circle(P.ring_ro(d) - 6).extrude(CW_LEN)
              .rotate((0, 0, 0), (1, 0, 0), -90).translate((0, CW_Y, 0)).val())
        add('counterweight', cw, R, METAL, 'body')
    add('knuckle_5', kn, K5, PRINT, 'body')
    # ------------------------------------------------------- neck and head (cable driven)
    n = vsub(tp(K5, (0, 0, 1)), tp(K5, (0, 0, 0)))            # K5 boss face normal (global)
    up = vsub(tp(RN, (0, 0, 1)), tp(RN, (0, 0, 0)))
    fwd = cross(up, n)
    yb0 = P.ring_ro(d) + 0.25 + P.TOOTH_SEP
    bolt = tp(K5, (0, c, yb0))                                  # bolt axis, on the neck tooth plane
    o = tuple(bolt[i] - yb0 * n[i] - P.LEG_Y * fwd[i] - P.NECK_BOLT_Z * up[i] for i in range(3))
    N = frame(o, n, up)
    add('neck_leg', part('neck_leg', d), N, PRINT, 'body')
    add('neck_fork', part('neck_fork'), N, PRINT2, 'body')
    NOD = N * rot((0, 0, P.ZJ), (1, 0, 0), q['head_pitch'])
    add('neck_cross', part('neck_cross'), NOD, PRINT, 'nod')
    TOP = NOD * rot((0, 0, P.ZR), (0, 1, 0), q['head_roll'])
    add('neck_top', part('neck_top'), TOP, PRINT, 'neck_top')
    H = TOP * L(V(0, 0, 0), V(0, 0, 1), q['head_yaw'])
    add('head_frame2', part('head_frame2'), H, PRINT2, 'head')
    if 'servo_head' not in _cache:
        _cache['servo_head'] = P.servo_in_head(P.servo()).val()
    add('servo_head_twist', _cache['servo_head'], H, SERVO, 'head')
    add('paddle_upper', part('paddle'), H * frame((0, P.HINGE_Y + 6, P.PLATE_Z0), (0, 1, 0), (0, 0, -1)), PRINT, 'head')
    J = H * rot((0, P.HINGE_Y, P.HINGE_Z), (1, 0, 0), -q['jaw'])
    add('jaw_lever', part('jaw_lever'), J, PRINT, 'jaw')
    add('paddle_lower', part('paddle'), J * frame((0, P.HINGE_Y + 6, P.HINGE_Z - 5), (0, 1, 0), (0, 0, 1)), PRINT2, 'jaw')
    # ------------------------------------- arm units: on posts on the turntable (they twist, they do not lean)
    for side, sgn in (('r', 1), ('l', -1)):
        px, py = sgn * ARM_POST_X, ARM_POST_Y
        z0 = zdeck1 + 2                                          # post sits on the floor of its foot
        ztop = zturn1 + 2 + ARM_POST_LEN              # same height as before; the post is longer
        add('post_foot_' + side, part('post_foot', d), L(V(px, py, zdeck1)) * L(V(0, 0, 0), V(0, 0, 1), 90 * sgn), PRINT2, 'base')
        add('pipe_post_' + side, pipe(d, ztop - z0), frame((px, py, z0), (0, 0, 1), (0, 1, 0)), PIPE, 'base')
        PT = L(V(px, py, ztop - P.POST_SOCK)) * L(V(0, 0, 0), V(0, 0, 1), BOSS_DIR[side])
        add('post_top_' + side, part('post_top', d), PT, PRINT, 'base')
        bolt8 = tp(PT, (0, c, P.post_top_h() + P.TOOTH_SEP))
        yl = (0.0, 0.0, -1.0)                                    # servo_base boss faces down onto the post top
        pd = PAN_DIR[side]
        zl = tuple(float(v) for v in pd)               # pan axis, horizontal
        xl = cross(yl, zl)
        zc = (P.BACK0 + P.EAR_Z) / 2
        o8 = tuple(bolt8[i] - (P.CAGE_HY + P.BOSS_T) * yl[i] - zc * zl[i] for i in range(3))
        SB = frame(o8, xl, zl)
        add('arm_base_' + side, part('servo_base'), SB, PRINT2, 'base')
        add('servo_pan_' + side, sv, SB, SERVO, 'base')
        Am = SB * shaft_rot(q['pan_' + side]) * A_ON_HORN
        add('arm_bracket_L_' + side, part('bracket_L'), Am, PRINT, 'pan_' + side)
        add('servo_tilt_' + side, sv, Am, SERVO, 'pan_' + side)
        T = Am * shaft_rot(q['tilt_' + side])
        add('arm_tilt_yoke_' + side, part('pitch_yoke', P.H_TILT), T, PRINT2, 'tilt_' + side)
        D = T * frame((SX, P.H_TILT + P.WEB4 - P.BACK0, YC - P.ST_DX), (0, 0, 1), (0, 1, 0))
        add('arm_slide_stage_' + side, part('slide_stage'), D, PRINT, 'tilt_' + side)
        add('servo_ext_' + side, sv, D, SERVO, 'tilt_' + side)
        add('arm_rack_guide_' + side, part('rack_guide'), D, PRINT2, 'tilt_' + side)
        add('arm_pinion_' + side, part('pinion'), D * L(V(SX, 0, HORN_Z)), PRINT2, 'tilt_' + side)
        E = D * L(V(0, q['ext_' + side], 0))
        add('arm_rack_' + side, part('rack'), E, PRINT, 'ext_' + side)
        add('arm_rod_cap_' + side, part('rod_cap'), E, PRINT2, 'ext_' + side)
        if extras:
            rod = cq.Workplane().circle(1.5).extrude(ROD_LEN).rotate((0, 0, 0), (1, 0, 0), -90).val()
            add('arm_rod_' + side, rod, E * L(V(P.ROD_X, P.PAD_Y0, HORN_Z + P.GEAR_T - 1.8)), METAL, 'ext_' + side)
    # -------------------------------- pull units and ESP32 on the turntable deck (no electronics board)
    zm = zturn1 + P.POST_SOCK + 4                               # pull-unit mount, just above the pole foot
    add('pole_pull_mount', part('pole_pull_mount', d), YAW * L(V(POLE_X, POLE_Y, zm)), PRINT, 'turn')
    for nm, (nx, ny) in P.PPM_DIRS.items():
        rr = P.ppm_pad_r(d) - P.BACK0
        U = YAW * frame((POLE_X + nx * rr, POLE_Y + ny * rr, zm + P.PPM_Z0), (0, 0, 1), (nx, ny, 0))
        add('pull_unit_' + nm, part('pull_unit'), U, PRINT, 'turn')
        add('servo_' + nm, sv, U, SERVO, 'turn')
        add('drum_' + nm, part('drum'), U * L(V(SX, 0, HORN_Z)), PRINT2, 'turn')
    if extras:
        import electronics as EL
        for nm, shp, col in EL.parts(zdeck1):
            add(nm, shp, L(), col, 'base')
    # -------------------------------------------------------------- speaker (on the pole, does not lean)
    K9 = frame((-ARM_POST_X, ARM_POST_Y, SPEAKER_Z), (0, 0, -1), (0, 1, 0))   # faces forward, sticks out to the left
    add('knuckle_speaker', kn, K9, PRINT, 'base')
    add('speaker_mount', part('speaker_mount'), K9 * device_mate(d, 180), PRINT2, 'base')
    return out


def _belt(d, z0, so):
    """Open-ended belt drawn as a closed band around both pulleys (ends meet in the big pulley's slots)."""
    r1, r2 = P.gt2_r(P.GT2_BIG), P.gt2_r(P.GT2_SMALL)
    cx, cy = so[0] - so[0] / math.hypot(so[0], so[1]) * SX * 0, so[1]
    sx_, sy_ = [so[i] - SX * so[i] / math.hypot(so[0], so[1]) for i in (0, 1)]   # servo shaft (x, y)
    hull = (cq.Workplane().circle(r1 + 0.7).extrude(P.BELT_W)
            .union(cq.Workplane().center(sx_, sy_).circle(r2 + 0.7).extrude(P.BELT_W)))
    cdist = math.hypot(sx_, sy_)
    ang = math.degrees(math.atan2(sy_, sx_))
    band = (cq.Workplane().polyline([(0, r1 + 0.7), (cdist, r2 + 0.7), (cdist, -r2 - 0.7), (0, -r1 - 0.7)]).close()
            .extrude(P.BELT_W).rotate((0, 0, 0), (0, 0, 1), ang))
    outer = hull.union(band)
    inner = (cq.Workplane().circle(r1 - 0.7).extrude(P.BELT_W)
             .union(cq.Workplane().center(sx_, sy_).circle(r2 - 0.7).extrude(P.BELT_W))
             .union(cq.Workplane().polyline([(0, r1 - 0.7), (cdist, r2 - 0.7), (cdist, -r2 + 0.7), (0, -r1 + 0.7)]).close()
                    .extrude(P.BELT_W).rotate((0, 0, 0), (0, 0, 1), ang)))
    return outer.cut(inner).translate((0, 0, z0)).val()


def tp(loc, pt):
    return cq.Vertex.makeVertex(*pt).moved(loc).toTuple()


def vsub(a, b):
    return tuple(a[i] - b[i] for i in range(3))


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


if __name__ == '__main__':
    items = build()
    print(len(items), 'items')
    for n, s, _, _ in items:
        bb = s.BoundingBox()
        print(f'{n:22s} x[{bb.xmin:7.1f},{bb.xmax:7.1f}] y[{bb.ymin:7.1f},{bb.ymax:7.1f}] z[{bb.zmin:7.1f},{bb.zmax:7.1f}]')
