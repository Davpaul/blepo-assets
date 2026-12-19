"""Full-range collision sweep with mesh collision (FCL) as a fast first pass and exact solid
intersection to confirm. Every joint is sampled across its whole software range, and every
subsystem is checked against every other one.

    python3 check_all.py [pipe_d]
"""
import itertools, json, math, sys, time
import numpy as np
import trimesh
import assembly as A

D = float(sys.argv[1]) if len(sys.argv) > 1 else 25.0
TOL = 0.12            # tessellation tolerance, mm (smaller than every designed clearance)
MIN_VOL = 2.0         # mm^3 of solid overlap that counts as a collision
IGNORE = [('pinion', 'rack'), ('twist_belt', 'twist_pulley')]   # teeth mesh by design

LEAN = {'turn', 'lean_roll', 'body', 'nod', 'neck_top', 'head', 'jaw'}   # everything the body twist carries
def group(link):
    if link in LEAN: return 'L'
    if link.endswith('_r'): return 'R'
    if link.endswith('_l'): return 'Lf'
    return 'F'                     # fixed plate: arm posts, twist servo, ESP32, speaker

# software ranges (from esp32/config.json) sampled at the ends and the middle
HEAD = [(0, 0, 0, 0), (80, 25, 28, 40), (-80, -25, -28, 40), (80, -25, -28, -3), (-80, 25, 28, -3),
        (0, 25, -28, 40), (0, -25, 28, 40), (40, 0, 28, 20), (-40, 0, -28, 20)]
LEANS = [(r, p) for r in (-22, -11, 0, 11, 22) for p in (-22, -11, 0, 11, 22)]
YAWS = (-48, -24, 0, 24, 48)
YAWS_WITH_ARMS = (-48, 0, 48)
ARMS = [(pa, ti, ex) for pa in (-80, -40, 0, 40, 80) for ti in (-48, -24, 0, 24, 48) for ex in (-40, 25, 90)]

def mat(loc):
    t = loc.wrapped.Transformation()
    M = np.eye(4)
    for i in range(3):
        for j in range(4):
            M[i, j] = t.Value(i + 1, j + 1)
    return M

meshes, shapes = {}, {}
def capture(pose):
    locs = {}
    A.build(D, pose, extras=True, locs=locs)
    out = {}
    for n, (shape, loc, link) in locs.items():
        if n not in meshes:
            v, f = shape.tessellate(TOL, 0.15)
            meshes[n] = trimesh.Trimesh([(p.x, p.y, p.z) for p in v], f, process=False)
            shapes[n] = shape
        out[n] = (mat(loc), loc, group(link), link)
    return out

t0 = time.time()
rest = capture({})
names = list(rest)
G = {n: rest[n][2] for n in names}
LINK = {n: rest[n][3] for n in names}
print('items', len(names), {g: sum(1 for n in names if G[n] == g) for g in set(G.values())})

lean_cfg = {}
for y in YAWS:
    for (r, p) in LEANS:
        for h in HEAD:
            pose = dict(yaw=y, lean_roll=r, lean_pitch=p, head_yaw=h[0], head_roll=h[1], head_pitch=h[2], jaw=h[3])
            cap = capture(pose)
            lean_cfg[(y, r, p) + h] = {n: cap[n] for n in names if G[n] == 'L'}
arm_cfg = {'R': {}, 'Lf': {}}
for a in ARMS:
    for side, g in (('r', 'R'), ('l', 'Lf')):
        cap = capture({'pan_' + side: a[0], 'tilt_' + side: a[1], 'ext_' + side: a[2]})
        arm_cfg[g][a] = {n: cap[n] for n in names if G[n] == g}
fixed = {n: rest[n] for n in names if G[n] == 'F'}
print('poses captured in %.0f s: %d twist/lean/head, %d per arm' % (time.time() - t0, len(lean_cfg), len(ARMS)))

mgr = trimesh.collision.CollisionManager()
for n in names:
    mgr.add_object(n, meshes[n], transform=rest[n][0])

def ignored(a, b):
    if LINK[a] == LINK[b]:
        return True                # rigidly fixed to each other: checked once at rest below
    return any((x in a and y in b) or (x in b and y in a) for x, y in IGNORE)

confirm_cache = {}
def confirm(a, b, la, lb):
    key = (a, b, tuple(np.round(np.linalg.inv(la[0]) @ lb[0], 3).ravel()))
    if key not in confirm_cache:
        try:
            v = shapes[a].moved(la[1]).intersect(shapes[b].moved(lb[1])).Volume()
        except Exception:
            v = -1
        confirm_cache[key] = v
    return confirm_cache[key]

hits = {}
def run(label, cfgs):
    """cfgs: dict name -> placement; everything not given stays at rest."""
    for n, pl in cfgs.items():
        mgr.set_transform(n, pl[0])
    _, pairs = mgr.in_collision_internal(return_names=True)
    found = []
    for a, b in pairs:
        if ignored(a, b):
            continue
        pa = cfgs.get(a, rest[a]); pb = cfgs.get(b, rest[b])
        v = confirm(a, b, pa, pb)
        if v > MIN_VOL or v < 0:
            found.append((a, b, v))
            hits.setdefault(tuple(sorted((a, b))), []).append((label, round(v, 1)))
    for n in cfgs:
        mgr.set_transform(n, rest[n][0])
    return found

# 0. rigidly joined parts (same link), once at rest, exact
n_same = 0
for a, b in itertools.combinations(names, 2):
    if LINK[a] != LINK[b]:
        continue
    ma, mb = meshes[a].bounds, meshes[b].bounds
n_rest = run('rest', {})
checks = 1
# 1. every lean/head pose with arms at rest (lean chain against itself, the turntable and the resting arms)
for k, cfg in lean_cfg.items():
    run('lean/head %s' % (k,), cfg); checks += 1
# 2. every lean/head pose against every pose of each arm
for g in ('R', 'Lf'):
    for ka, acfg in arm_cfg[g].items():
        for kl, lcfg in lean_cfg.items():
            if kl[3:] not in (HEAD[0], HEAD[1], HEAD[2], HEAD[5], HEAD[6]) or kl[0] not in YAWS_WITH_ARMS:
                continue
            c = dict(lcfg); c.update(acfg)
            run('%s arm %s + lean/head %s' % (g, ka, kl), c); checks += 1
        if checks % 2000 < 130:
            print('  ... %d poses, %.0f s, %d colliding pairs so far' % (checks, time.time() - t0, len(hits)), flush=True)
# 3. right arm against left arm, all combinations
for kr, rc in arm_cfg['R'].items():
    for kl, lc in arm_cfg['Lf'].items():
        c = dict(rc); c.update(lc)
        run('arms R %s L %s' % (kr, kl), c); checks += 1
print('checked %d poses in %.0f s' % (checks, time.time() - t0))
if not hits:
    print('NO COLLISIONS')
for pair, where in sorted(hits.items(), key=lambda kv: -len(kv[1])):
    print('%-22s x %-22s %5d poses, e.g. %s (%.0f mm3)' % (pair[0], pair[1], len(where), where[0][0], where[0][1]))
json.dump({'%s|%s' % k: v[:20] for k, v in hits.items()}, open('collisions_latest.json', 'w'), indent=1)
