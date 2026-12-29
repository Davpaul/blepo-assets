"""Builds esp32/keepout.json: a light collision model the ESP32 checks before every move.

Each part that the full collision sweep (check_all.py, cad/collisions_latest.json) found touching another part
becomes one or more capsules (a line segment with a radius) that wrap it. Each joint becomes a screw axis
(a rotation about a line, or a slide along a direction) taken from the CAD model, so the firmware can place the
capsules for any pose with the product of exponentials. A pose is refused when any listed pair of capsules
comes closer than the margin.

    python3 make_keepout.py            # writes ../esp32/keepout.json and checks it against the sweep
"""
import itertools, json, math, os, sys
import numpy as np
import trimesh
import assembly as A

D = 25.0
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'esp32', 'keepout.json')
SWEEP = os.path.join(HERE, 'collisions_latest.json')
IGNORE = (('twist_belt', 'twist_pulley'), ('pinion', 'rack'))
# parent before child, the order the joints are stacked in the rig
ORDER = ['yaw', 'lean_roll', 'lean_pitch', 'head_pitch', 'head_roll', 'head_yaw', 'jaw',
         'pan_l', 'tilt_l', 'ext_l', 'pan_r', 'tilt_r', 'ext_r']
SLIDES = {'ext_l', 'ext_r'}


def mats(pose):
    locs = {}
    A.build(D, pose, extras=True, locs=locs)
    out = {}
    for n, (s, loc, link) in locs.items():
        t = loc.wrapped.Transformation()
        M = np.eye(4)
        for i in range(3):
            for j in range(4):
                M[i, j] = t.Value(i + 1, j + 1)
        out[n] = M
    return out, locs


def screw_of(Mr, Mn, q, slide):
    """Space-frame screw (w, v) per unit of joint value, from a part's rest and moved transforms."""
    T = Mn @ np.linalg.inv(Mr)
    R, t = T[:3, :3], T[:3, 3]
    if slide:
        return np.zeros(3), t / q
    ang = math.acos(max(-1.0, min(1.0, (np.trace(R) - 1) / 2)))
    w = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]) / (2 * math.sin(ang))
    p = np.linalg.lstsq(np.eye(3) - R, t - w * (w @ t), rcond=None)[0]      # a point on the axis
    sign = math.radians(q) / ang                                            # joint units per radian, signed
    w = w * (1 if sign > 0 else -1)
    return w, -np.cross(w, p)


def exp_screw(w, v, th):
    """4x4 transform of moving th along screw (w, v). w is a unit vector or zero."""
    T = np.eye(4)
    if not w.any():
        T[:3, 3] = v * th
        return T
    K = np.array([[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]])
    R = np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * K @ K
    T[:3, :3] = R
    T[:3, 3] = (np.eye(3) * th + (1 - math.cos(th)) * K + (th - math.sin(th)) * K @ K) @ v
    return T


def capsules_of(mesh, max_pieces=6):
    """Capsules that together hold every point of the (rest-pose, world-frame) mesh."""
    pts = np.vstack([mesh.vertices, trimesh.sample.sample_surface(mesh, 4000, seed=1)[0]])
    c = pts.mean(0)
    _, s, vt = np.linalg.svd(pts - c, full_matrices=False)
    ax = vt[0]
    proj = (pts - c) @ ax
    lo, hi = proj.min(), proj.max()
    perp = np.linalg.norm((pts - c) - np.outer(proj, ax), axis=1)
    width = max(1.0, np.percentile(perp, 95))
    n = int(max(1, min(max_pieces, round((hi - lo) / (2.5 * width)))))
    caps = []
    edges = np.linspace(lo, hi, n + 1)
    for i in range(n):
        a, b = edges[i] - 0.5, edges[i + 1] + 0.5              # pieces overlap so faces across a cut are held
        sel = pts[(proj >= a) & (proj <= b)]
        if not len(sel):
            continue
        cc = sel.mean(0)
        pp = (sel - cc) @ ax
        p0, p1 = cc + ax * pp.min(), cc + ax * pp.max()
        for _ in range(3):                                     # pull the ends in by the radius where the points allow
            r = seg_dist_pts(sel, p0, p1).max()
            L = np.linalg.norm(p1 - p0)
            k = min(r, L / 2 - 1e-6)
            q0, q1 = p0 + ax * k, p1 - ax * k
            if seg_dist_pts(sel, q0, q1).max() <= r + 1e-6:
                p0, p1 = q0, q1
        r = seg_dist_pts(sel, p0, p1).max()
        caps.append((p0, p1, r))
    return caps


def seg_dist_pts(P, a, b):
    ab = b - a
    L2 = ab @ ab
    t = np.clip(((P - a) @ ab) / L2, 0, 1) if L2 > 1e-12 else np.zeros(len(P))
    return np.linalg.norm(P - (a + np.outer(t, ab)), axis=1)


def seg_seg(p1, q1, p2, q2):
    """Closest distance between segments p1q1 and p2q2 (same maths as the firmware)."""
    d1, d2, r = q1 - p1, q2 - p2, p1 - p2
    a, e, f = d1 @ d1, d2 @ d2, d2 @ r
    if a < 1e-9 and e < 1e-9:
        return np.linalg.norm(r)
    if a < 1e-9:
        s, t = 0.0, min(1, max(0, f / e))
    else:
        c = d1 @ r
        if e < 1e-9:
            t, s = 0.0, min(1, max(0, -c / a))
        else:
            b = d1 @ d2
            den = a * e - b * b
            s = min(1, max(0, (b * f - c * e) / den)) if den > 1e-9 else 0.0
            t = (b * s + f) / e
            if t < 0:
                t, s = 0.0, min(1, max(0, -c / a))
            elif t > 1:
                t, s = 1.0, min(1, max(0, (b - c) / a))
    return np.linalg.norm(p1 + d1 * s - (p2 + d2 * t))


def main():
    sweep = json.load(open(SWEEP))
    pairs = sorted({tuple(sorted(k.split('|'))) for k in sweep
                    if not any((x in k and y in k) for x, y in IGNORE)})
    parts = sorted({p for pr in pairs for p in pr})
    rest, locs = mats({})
    # ---- joints: screw axes and which parts each one carries
    screws, moves = {}, {}
    for j in ORDER:
        q = 10.0
        cur, _ = mats({j: q})
        moved = [n for n in rest if not np.allclose(cur[n], rest[n], atol=1e-6)]
        moves[j] = set(moved)
        ref = sorted(moved)[0]
        screws[j] = screw_of(rest[ref], cur[ref], q, j in SLIDES)
    chain = {p: [j for j in ORDER if p in moves[j]] for p in parts}
    # ---- capsules in the rest pose, world frame
    caps = {}
    for p in parts:
        shape = locs[p][0].moved(locs[p][1])
        v, f = shape.tessellate(0.1, 0.15)
        mesh = trimesh.Trimesh([(x.x, x.y, x.z) for x in v], f, process=False)
        caps[p] = capsules_of(mesh)
    # ---- check the screw model reproduces the CAD placements
    rng = np.random.default_rng(3)
    cfg = json.load(open(os.path.join(HERE, '..', 'esp32', 'config.json')))['joints']
    worst = 0.0
    for _ in range(6):
        pose = {j: float(rng.uniform(cfg[j]['min'], cfg[j]['max'])) for j in ORDER}
        cad, _ = mats(pose)
        for p in parts:
            T = place(screws, chain[p], pose)
            for p0, p1, r in caps[p]:
                for pt in (p0, p1):
                    a = (T @ np.r_[pt, 1])[:3]
                    b = (cad[p] @ np.linalg.inv(rest[p]) @ np.r_[pt, 1])[:3]
                    worst = max(worst, np.linalg.norm(a - b))
    print('screw model vs CAD: worst point error %.4f mm over 6 random poses' % worst)
    assert worst < 0.05, worst
    data = {
        '_help': 'Made by cad/make_keepout.py from the CAD model and the collision sweep. Do not edit by hand: '
                 'rerun the script after any change to the rig. Units: mm, joint values as in config.json.',
        'margin': 3.0,
        'order': ORDER,
        'joints': {j: {'w': [round(x, 6) for x in screws[j][0]], 'v': [round(x, 5) for x in screws[j][1]],
                       'slide': j in SLIDES} for j in ORDER},
        'parts': {p: {'chain': chain[p], 'caps': [[[round(x, 2) for x in c0], [round(x, 2) for x in c1], round(r, 2)]
                                                  for c0, c1, r in caps[p]]} for p in parts},
        'pairs': [list(pr) for pr in pairs],
    }
    with open(OUT, 'w') as f:
        json.dump(data, f, separators=(',', ':'))
    print('wrote %s: %d parts, %d capsules, %d pairs, %d bytes' % (
        OUT, len(parts), sum(len(c) for c in caps.values()), len(pairs), os.path.getsize(OUT)))


def place(screws, ch, pose):
    T = np.eye(4)
    for j in ch:
        w, v = screws[j]
        th = pose.get(j, 0.0) * (1.0 if not w.any() else math.radians(1))
        T = T @ exp_screw(np.array(w), np.array(v), th)
    return T


if __name__ == '__main__':
    main()
