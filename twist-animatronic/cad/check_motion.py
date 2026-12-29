"""Checks that every joint moves exactly the parts it should, about the right axis, by the right amount."""
import math, sys
import numpy as np
import assembly as A
import parts as P

D = 25.0
def mats(pose):
    locs = {}
    A.build(D, pose, extras=True, locs=locs)
    out = {}
    for n, (s, loc, link) in locs.items():
        t = loc.wrapped.Transformation(); M = np.eye(4)
        for i in range(3):
            for j in range(4):
                M[i, j] = t.Value(i + 1, j + 1)
        out[n] = M
    return out, locs

rest, rlocs = mats({})
names = list(rest)
HEAD = {'head_frame2', 'servo_head_twist', 'paddle_upper', 'jaw_lever', 'paddle_lower'}
NECK_TOP = HEAD | {'neck_top'}
NOD = NECK_TOP | {'neck_cross'}
PITCH = NOD | {'lean_pitch_yoke', 'carriage', 'pipe_entry', 'knuckle_5', 'neck_leg', 'neck_fork', 'counterweight'}
ROLL = PITCH | {'lean_roll_yoke', 'servo_lean_pitch'}
BASE = {'tripod_foot', 'servo_yaw', 'deck_fixed', 'lazy_susan', 'twist_servo_mount', 'twist_pulley_servo', 'pivot_bolt', 'twist_belt'}
ARMS_FIXED = {p + s for s in ('_r', '_l') for p in ('post_foot', 'pipe_post', 'post_top', 'arm_base', 'servo_pan',
               'arm_bracket_L', 'servo_tilt', 'arm_tilt_yoke', 'arm_slide_stage', 'servo_ext', 'arm_rack_guide',
               'arm_pinion', 'arm_rack', 'arm_rod_cap', 'arm_rod')}
BASE = BASE | ARMS_FIXED | {'esp32_board', 'esp32_terminals', 'esp32_devkit', 'esp32_module', 'pca_board', 'pca_headers', 'pca_pins', 'pca_terminal', 'pca_cap', 'wago_pos', 'wago_pos_levers', 'wago_neg', 'wago_neg_levers', 'power_fuse', 'power_fuse_blade', 'power_switch', 'power_switch_rocker', 'knuckle_speaker', 'speaker_mount'}   # do not turn with the body
def arm(s, level):
    ext = {'arm_rack_' + s, 'arm_rod_cap_' + s, 'arm_rod_' + s}
    tilt = ext | {'arm_tilt_yoke_' + s, 'arm_slide_stage_' + s, 'servo_ext_' + s, 'arm_rack_guide_' + s, 'arm_pinion_' + s}
    pan = tilt | {'arm_bracket_L_' + s, 'servo_tilt_' + s}
    return {'pan': pan, 'tilt': tilt, 'ext': ext}[level]
EXPECT = {'yaw': set(names) - BASE, 'lean_roll': ROLL, 'lean_pitch': PITCH, 'head_pitch': NOD, 'head_roll': NECK_TOP,
          'head_yaw': HEAD, 'jaw': {'jaw_lever', 'paddle_lower'}}
for s in 'rl':
    for lv in ('pan', 'tilt', 'ext'):
        EXPECT['%s_%s' % (lv, s)] = arm(s, lv)

def pt(M, p):
    return (M @ np.array([p[0], p[1], p[2], 1.0]))[:3]
def servo_axis(name):                     # shaft line of a servo, in world coordinates at rest
    M = rest[name]
    if name == 'pivot_bolt':              # belt drive: the turntable turns on the pivot bolt
        return pt(M, (0, 0, 0)), pt(M, (0, 0, 1)) - pt(M, (0, 0, 0))
    if name == 'servo_head_twist':        # this one is modelled pre-rotated inside the head frame
        return pt(M, (0, 0, 0)), pt(M, (0, 0, 1)) - pt(M, (0, 0, 0))
    a, b = pt(M, (P.SX, 0, 0)), pt(M, (P.SX, 0, 1))
    return a, b - a
DRIVER = {'yaw': 'pivot_bolt', 'lean_roll': 'servo_lean_roll', 'lean_pitch': 'servo_lean_pitch',
          'head_yaw': 'servo_head_twist', 'pan_r': 'servo_pan_r', 'tilt_r': 'servo_tilt_r', 'pan_l': 'servo_pan_l', 'tilt_l': 'servo_tilt_l'}

def axis_of(Mr, Mn):
    """Rotation axis (point, direction) and angle of the move taking Mr to Mn."""
    T = Mn @ np.linalg.inv(Mr)
    Rm, t = T[:3, :3], T[:3, 3]
    ang = math.degrees(math.acos(max(-1, min(1, (np.trace(Rm) - 1) / 2))))
    w, v = np.linalg.eig(Rm)
    k = np.real(v[:, np.argmin(abs(w - 1))]); k /= np.linalg.norm(k)
    p = np.linalg.lstsq(np.eye(3) - Rm, t - k * (k @ t), rcond=None)[0]   # a point on the axis
    return p, k, ang, t

bad = 0
STEP = 10.0
for j, exp in EXPECT.items():
    cur, _ = mats({j: STEP})
    moved = {n for n in names if not np.allclose(cur[n], rest[n], atol=1e-6)}
    ok = moved == exp
    msg = ''
    if not ok:
        bad += 1
        msg = ' WRONG: extra %s missing %s' % (sorted(moved - exp), sorted(exp - moved))
    # every moved part must move the same way, about the joint's axis
    ref = sorted(moved)[0]
    p, k, ang, t = axis_of(rest[ref], cur[ref])
    same = all(np.allclose(cur[n] @ np.linalg.inv(rest[n]), cur[ref] @ np.linalg.inv(rest[ref]), atol=1e-6) for n in moved)
    if not same:
        bad += 1; msg += ' parts move differently'
    if j.startswith('ext'):
        detail = 'slides %.1f mm' % np.linalg.norm(t)
        if abs(np.linalg.norm(t) - STEP) > 1e-6 or ang > 1e-6:
            bad += 1; msg += ' wrong slide'
    else:
        detail = 'turns %.1f deg' % ang
        if abs(ang - STEP) > 1e-4:
            bad += 1; msg += ' wrong angle'
        if j in DRIVER:
            a, d = servo_axis(DRIVER[j]); d = d / np.linalg.norm(d)
            off = np.linalg.norm(np.cross(p - a, d)); par = abs(abs(k @ d) - 1)
            detail += ', on %s shaft (offset %.3f mm)' % (DRIVER[j], off)
            if off > 0.01 or par > 1e-6:
                bad += 1; msg += ' NOT ON THE SERVO SHAFT'
        else:
            detail += ', axis through (%.0f, %.0f, %.0f) along (%.2f, %.2f, %.2f)' % (*p, *k)
    print('%-11s %2d parts %s  %s%s' % (j, len(moved), 'OK ' if ok else '', detail, msg))
print('PROBLEMS:', bad)
