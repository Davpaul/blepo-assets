"""Stronger lean parts L2n, L3n, L4n, rebuilt in this model (31 Dec).

Ported from the other chat's test-puppet/tools/strong.py. That script worked on the parts placed in a 3D Builds
copy of the assembly at d = 25 mm, which is this assembly at rest turned 180 degrees about z. So each part is
placed, turned, changed with the same numbers, turned back and unplaced. Changes from that script: the fills stop
at the servo cavity, which grew when the clearance went from 0.3 to 0.5 mm, and the lead channels are cut again
afterwards so the fills can't close them.
"""
import math
import cadquery as cq
import parts as P

_cache = {}


def _locs():
    if 'locs' not in _cache:
        import assembly
        locs = {}
        assembly.build(25.0, {}, extras=False, locs=locs, strong=False)
        _cache['locs'] = {n: locs[n][1] for n in ('lean_bracket_L', 'lean_roll_yoke', 'lean_pitch_yoke')}
    return _cache['locs']


def _to_script(shape, loc):
    return cq.Workplane().add(shape.moved(loc)).rotate((0, 0, 0), (0, 0, 1), 180)


def _to_local(wp, loc):
    v = wp.rotate((0, 0, 0), (0, 0, 1), -180).val()
    return v.moved(loc.inverse)


def box(x0, x1, y0, y1, z0, z1):
    return cq.Workplane().box(x1 - x0, y1 - y0, z1 - z0, centered=False).translate((x0, y0, z0))


def cy(r, y0, y1, x, z):
    return cq.Workplane('XZ', origin=(0, y0, 0)).center(x, z).circle(r).extrude(-(y1 - y0))


def cx(r, x0, x1, y, z):
    return cq.Workplane('YZ', origin=(x0, 0, 0)).center(y, z).circle(r).extrude(x1 - x0)


def slotpocket(c, axis, a0, a1, w=6.4):
    """Room for the horn screws' heads: a slot over each of the four horn slots, and the middle hole."""
    s = None
    for k in range(4):
        q = (cq.Workplane().center(7.75, 0).slot2D(3.5 + w, w).extrude(a1 - a0)).rotate((0, 0, 0), (0, 0, 1), 90 * k)
        s = q if s is None else s.union(q)
    s = s.union(cq.Workplane().circle(4.5).extrude(a1 - a0))
    if axis == 'y':
        s = s.rotate((0, 0, 0), (1, 0, 0), -90).translate((c[0], a0, c[1]))
    else:
        s = s.rotate((0, 0, 0), (0, 1, 0), 90).translate((a0, c[0], c[1]))
    return s


SEAT = 3.0      # extra plastic under the horn screws' heads, so those four are M3 x 12, not x 8


def hornslots(c, axis, a0, a1):
    return slotpocket(c, axis, a0, a1, w=3.4)


def roll_local(extra=8.0):
    loc = _locs()['lean_roll_yoke']
    y = _to_script(P.roll_yoke().val(), loc)
    f = 122.25
    arm = (cq.Workplane('YZ', origin=(-17, 0, 0)).polyline([(f - extra, 291), (f + .6, 291), (f + .6, 338), (137.9, 338),
                                                             (137.9, 359), (f - extra + 12, 359), (f - extra, 347)]).close().extrude(44))
    plan = (cy(17, f - extra - 1, 140, 0, 308).union(box(-17, 17, f - extra - 1, 140, 308, 340))
            .union(cq.Workplane('XZ', origin=(0, f - extra - 1, 0)).polyline([(-17, 334), (17, 334), (22, 339), (27, 339), (27, 360), (-17, 360)])
                   .close().extrude(-40)))
    s = y.union(arm.intersect(plan))
    s = s.cut(slotpocket((0, 308), 'y', f - extra - 1, f - SEAT)).cut(hornslots((0, 308), 'y', f - SEAT - .1, f + 1)).clean()
    out = cq.Workplane().add(_to_local(s, loc))
    return P.b_in_a_cut(out, P.lead_channel)          # keep the top cage's lead channel open


NUT = 375.4     # nuts sit 4 mm lower than before


def pitch_local(extra=7.0):
    loc = _locs()['lean_pitch_yoke']
    y = _to_script(P.pitch_yoke().val(), loc)
    x, c = -33.0, 155.25
    s = y.union(cx(16, x - extra, x + .6, c, 349).union(box(x - extra, x + .6, c - 16, c + 16, 349, 382)))
    rib = (cq.Workplane('YZ', origin=(-28.5, 0, 0)).polyline([(c - 15, 382), (c - 15, 373.6), (c - 1.5, 366.9), (c + 1.5, 366.9),
                                                              (c + 15, 373.6), (c + 15, 382)]).close().extrude(57))
    s = s.union(rib)
    for px in (-24, 24):
        for py in (c - 7, c + 7):
            s = (s.cut(cq.Workplane('XY', origin=(px, py, 360)).polygon(6, 7.2 / math.cos(math.pi / 6)).extrude(NUT - 360))
                  .cut(cq.Workplane('XY', origin=(px, py, 360)).circle(2.2).extrude(30)))
    s = s.cut(slotpocket((c, 349), 'x', x - extra - 1, x - SEAT)).cut(hornslots((c, 349), 'x', x - SEAT - .1, x + 1)).clean()
    return cq.Workplane().add(_to_local(s, loc))


def bracket_local(relief=5.0, top=3.5):
    loc = _locs()['lean_bracket_L']
    b = _to_script(P.bracket_L().val(), loc)
    xc, zc = -P.SX, 308.0                       # cage centre in this frame
    lo, hi = xc - P.CAV_HX, xc + P.CAV_HX        # servo cavity ends
    ztop = zc + P.CAV_HY
    # the corner that was cut back for a +-28 degree swing is filled in again, and the top wall is thicker
    fill = box(-38.25, lo, 145.75, 182.25, 308, 323).union(box(lo - 0.05, -20, 145.75, 182.25, ztop, 323))
    prism = (cq.Workplane('XZ', origin=(0, 145, 0)).polyline([(-39, 323 - relief - .75), (-39, 324), (-38.25 + relief, 324),
                                                              (-38.25 + relief, 323)]).close().extrude(-38))
    lid = (cq.Workplane('XZ', origin=(0, 145.75, 0)).polyline([(-30, 322), (17.75, 322), (17.75, 323 + top - 1.5), (15, 323 + top),
                                                               (-14, 323 + top), (-24, 323)]).close().extrude(-36.5))
    win = box(-39, lo, 150.35, 173.25, zc - P.CAV_HY, ztop)
    out = b.union(fill.cut(win)).cut(prism).union(lid)
    # deeper corners in the two end windows, above the lead's way out
    for x0, x1 in ((-38.25, lo), (hi, 17.75)):
        out = out.union(cq.Workplane('XY', origin=(0, 0, 296)).polyline([(x0, 150), (x1, 150), (x1, 159.5), (x0, 159.5)])
                        .close().extrude(24).cut(prism))
    out = cq.Workplane().add(_to_local(out.clean(), loc))
    return P.lead_channel(out)


def get(name):
    if name not in _cache:
        _cache[name] = {'bracket_L_strong': bracket_local, 'roll_yoke_strong': roll_local, 'pitch_yoke_strong': pitch_local}[name]()
    return _cache[name]


if __name__ == '__main__':
    for n in ('bracket_L_strong', 'roll_yoke_strong', 'pitch_yoke_strong'):
        v = get(n).val()
        b = v.BoundingBox()
        print(n, v.isValid(), round(v.Volume() / 1000, 1), [round(q, 1) for q in (b.xmin, b.xmax, b.ymin, b.ymax, b.zmin, b.zmax)])
