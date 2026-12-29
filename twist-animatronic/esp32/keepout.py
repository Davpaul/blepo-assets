# Pose checker: stops the arms, body and head driving into each other.
# Reads keepout.json (made by cad/make_keepout.py from the CAD model and the collision sweep).
# Plain Python, no numpy, so it runs in MicroPython on the ESP32 and in normal Python for tests.
import json
import math


def _mul(A, B):
    """3x4 transforms as (R 9-tuple row-major, t 3-tuple)."""
    a, s = A
    b, u = B
    R = (a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
         a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
         a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8])
    t = (a[0] * u[0] + a[1] * u[1] + a[2] * u[2] + s[0],
         a[3] * u[0] + a[4] * u[1] + a[5] * u[2] + s[1],
         a[6] * u[0] + a[7] * u[1] + a[8] * u[2] + s[2])
    return R, t


def _apply(T, p):
    R, t = T
    return (R[0] * p[0] + R[1] * p[1] + R[2] * p[2] + t[0],
            R[3] * p[0] + R[4] * p[1] + R[5] * p[2] + t[1],
            R[6] * p[0] + R[7] * p[1] + R[8] * p[2] + t[2])


_I = ((1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0), (0.0, 0.0, 0.0))


def _exp(w, v, th):
    """Moving th along the screw (w, v): rotation about a line (w unit) or a slide (w zero)."""
    if w[0] == 0 and w[1] == 0 and w[2] == 0:
        return (_I[0], (v[0] * th, v[1] * th, v[2] * th))
    x, y, z = w
    c, s = math.cos(th), math.sin(th)
    k = 1 - c
    R = (c + x * x * k, x * y * k - z * s, x * z * k + y * s,
         y * x * k + z * s, c + y * y * k, y * z * k - x * s,
         z * x * k - y * s, z * y * k + x * s, c + z * z * k)
    # t = (I th + (1-c) K + (th - s) K^2) v
    wv = x * v[0] + y * v[1] + z * v[2]
    cx = (y * v[2] - z * v[1], z * v[0] - x * v[2], x * v[1] - y * v[0])        # K v
    kk = (x * wv - v[0], y * wv - v[1], z * wv - v[2])                       # K^2 v (w unit)
    m = th - s
    t = (th * v[0] + k * cx[0] + m * kk[0], th * v[1] + k * cx[1] + m * kk[1], th * v[2] + k * cx[2] + m * kk[2])
    return (R, t)


def _seg(p1, q1, p2, q2):
    """Closest distance between segments p1q1 and p2q2."""
    d1 = (q1[0] - p1[0], q1[1] - p1[1], q1[2] - p1[2])
    d2 = (q2[0] - p2[0], q2[1] - p2[1], q2[2] - p2[2])
    r = (p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2])
    a = d1[0] * d1[0] + d1[1] * d1[1] + d1[2] * d1[2]
    e = d2[0] * d2[0] + d2[1] * d2[1] + d2[2] * d2[2]
    f = d2[0] * r[0] + d2[1] * r[1] + d2[2] * r[2]
    if a < 1e-9 and e < 1e-9:
        s = t = 0.0
    elif a < 1e-9:
        s, t = 0.0, min(1.0, max(0.0, f / e))
    else:
        c = d1[0] * r[0] + d1[1] * r[1] + d1[2] * r[2]
        if e < 1e-9:
            t, s = 0.0, min(1.0, max(0.0, -c / a))
        else:
            b = d1[0] * d2[0] + d1[1] * d2[1] + d1[2] * d2[2]
            den = a * e - b * b
            s = min(1.0, max(0.0, (b * f - c * e) / den)) if den > 1e-9 else 0.0
            t = (b * s + f) / e
            if t < 0:
                t, s = 0.0, min(1.0, max(0.0, -c / a))
            elif t > 1:
                t, s = 1.0, min(1.0, max(0.0, (b - c) / a))
    dx = r[0] + d1[0] * s - d2[0] * t
    dy = r[1] + d1[1] * s - d2[1] * t
    dz = r[2] + d1[2] * s - d2[2] * t
    return math.sqrt(dx * dx + dy * dy + dz * dz)


class Keepout:
    def __init__(self, data):
        if isinstance(data, str):
            with open(data) as f:
                data = json.load(f)
        self.margin = float(data.get('margin', 3.0))
        self.joints = {}
        for n, j in data['joints'].items():
            self.joints[n] = (tuple(j['w']), tuple(j['v']), 1.0 if j.get('slide') else math.pi / 180)
        self.names = list(data['parts'])
        self.chain = [tuple(data['parts'][p]['chain']) for p in self.names]
        self.caps = [[(tuple(c[0]), tuple(c[1]), float(c[2])) for c in data['parts'][p]['caps']] for p in self.names]
        # a sphere round each part's capsules, for a quick first test
        self.ball = []
        for cs in self.caps:
            pts = [c[0] for c in cs] + [c[1] for c in cs]
            cx = sum(p[0] for p in pts) / len(pts)
            cy = sum(p[1] for p in pts) / len(pts)
            cz = sum(p[2] for p in pts) / len(pts)
            rad = 0.0
            for c in cs:
                for p in (c[0], c[1]):
                    rad = max(rad, math.sqrt((p[0] - cx) ** 2 + (p[1] - cy) ** 2 + (p[2] - cz) ** 2) + c[2])
            self.ball.append(((cx, cy, cz), rad))
        idx = {p: i for i, p in enumerate(self.names)}
        self.pairs = [(idx[a], idx[b]) for a, b in data['pairs']]
        self.used = set(n for ch in self.chain for n in ch)

    def _place(self, pose):
        """Transform of every part for this pose. Chains share their first joints, so build them once."""
        cache = {(): _I}
        out = []
        for ch in self.chain:
            T = cache.get(ch)
            if T is None:
                k = len(ch)
                while ch[:k] not in cache:
                    k -= 1
                T = cache[ch[:k]]
                for i in range(k, len(ch)):
                    w, v, unit = self.joints[ch[i]]
                    T = _mul(T, _exp(w, v, pose.get(ch[i], 0.0) * unit))
                    cache[ch[:i + 1]] = T
            out.append(T)
        return out

    def gap(self, pose):
        """Smallest clearance left after the margin, mm, and the pair that has it. Below 0 means refused."""
        T = self._place(pose)
        worst, who = 1e9, None
        placed = {}
        for i, k in self.pairs:
            (ci, ri), (ck, rk) = self.ball[i], self.ball[k]
            a, b = _apply(T[i], ci), _apply(T[k], ck)
            d = math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) - ri - rk - self.margin
            if d >= worst:
                continue
            if d > 0:                       # spheres clear: the parts are at least this far apart
                worst, who = d, (i, k)
                continue
            for n in (i, k):
                if n not in placed:
                    placed[n] = [(_apply(T[n], c[0]), _apply(T[n], c[1]), c[2]) for c in self.caps[n]]
            for p0, p1, r0 in placed[i]:
                for q0, q1, r1 in placed[k]:
                    d = _seg(p0, p1, q0, q1) - r0 - r1 - self.margin
                    if d < worst:
                        worst, who = d, (i, k)
        name = None if who is None else '%s / %s' % (self.names[who[0]], self.names[who[1]])
        return worst, name
