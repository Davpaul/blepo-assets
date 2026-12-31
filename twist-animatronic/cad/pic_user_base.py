"""Top view of the user's board as estimated from their photo (31 Dec), with the beam's twist sweep."""
import sys, math
import numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, Polygon, Wedge
W, FRONT, BACK = 435.0, 79.0, 246.0          # board width; pivot to front and back edges (estimates)
DISC, STRIP_W, STRIP_L, TW = 84.0, 92.0, 240.0, 48.0
def rot(pts, a):
    a = math.radians(a); c, s = math.cos(a), math.sin(a)
    return [(x * c - y * s, x * s + y * c) for x, y in pts]
def beam(a):
    return rot([(-STRIP_W / 2, 0), (STRIP_W / 2, 0), (STRIP_W / 2, -STRIP_L), (-STRIP_W / 2, -STRIP_L)], a)
def mount(r, ang_from_front_cw):
    a = math.radians(ang_from_front_cw); cx, cy = r * math.sin(a), r * math.cos(a)
    ux, uy = -math.sin(a), -math.cos(a)            # local x points at the centre
    vx, vy = -uy, ux
    shaft_off = 10.25                              # body centre sits 10 mm beyond the shaft, away from the centre
    bx, by = cx - ux * shaft_off, cy - uy * shaft_off
    f = lambda P: [(bx + ux * p + vx * q, by + uy * p + vy * q) for p, q in P]
    return f(((-42, -24), (42, -24), (42, 24), (-42, 24))), f(((-28, -15), (28, -15), (28, 15), (-28, 15))), (cx, cy)
fig, axs = plt.subplots(1, 2, figsize=(16, 8.5))
for ax, (title, r, ang, ok) in zip(axs, (('Where it is now (my estimate from the photo)', 128, 137, False),
                                         ('Move it here', 112, 72, True))):
    ax.add_patch(Rectangle((-W / 2, -BACK), W, FRONT + BACK, fc='#e8d2a8', ec='k', lw=2))
    ax.add_patch(Rectangle((-80, FRONT - 160), 160, 160, fc='#c8c8c8', ec='#777'))
    for a in np.linspace(-TW, TW, 9):
        ax.add_patch(Polygon(beam(a), fc=(0.2, 0.45, 0.85, 0.08), ec=(0.2, 0.45, 0.85, 0.25)))
    ax.add_patch(Polygon(beam(TW), fc='none', ec='#1f4fa8', lw=2, ls='--'))
    ax.add_patch(Polygon(beam(-TW), fc='none', ec='#1f4fa8', lw=2, ls='--'))
    ax.add_patch(Polygon(beam(0), fc=(0.85, 0.85, 0.9), ec='k'))
    ax.add_patch(Circle((0, 0), DISC, fc=(0.85, 0.85, 0.9), ec='k'))
    flange, body, c = mount(r, ang)
    ax.add_patch(Polygon(flange, fc='none', ec='k', lw=1, ls=':'))
    ax.add_patch(Polygon(body, fc='#2a2a2a' if ok else '#c62828', ec='k', alpha=0.95))
    ax.add_patch(Circle(c, 12.7, fc='orange', ec='k'))
    ax.plot([0, c[0]], [0, c[1]], 'k:', lw=1)
    ax.text(c[0] + 18, c[1] + 30, '' if ok else '%d mm' % r, fontsize=12)
    for px in ((-150, 160) if ok else (-150, 150)):
        ax.add_patch(Rectangle((px - 32, -52), 64, 64, fc='#3b7bd6', ec='k', alpha=0.8))
    if ok:
        ax.annotate('', (0, -75), (160, -75), arrowprops=dict(arrowstyle='<->', color='#1f4fa8', lw=1.5))
        ax.text(80, -88, 'right post centre 160', ha='center', color='#1f4fa8', fontsize=10)
        ax.annotate('', (0, 35), (107, 35), arrowprops=dict(arrowstyle='<->', color='k', lw=1.5))
        ax.text(150, 58, 'shaft: 107 right,\n35 in front of the pivot', fontsize=10)
    ax.text(0, FRONT + 18, 'FRONT', ha='center', fontsize=14, weight='bold')
    ax.text(-W / 2 + 8, -BACK + 10, 'blue dashed = beam at full twist (48 deg each way)', fontsize=10, color='#1f4fa8')
    if not ok:
        ax.text(c[0] + 40, c[1] - 95, 'beam hits the servo\nwhen he twists ~40 deg right', ha='center', color='#c62828', fontsize=12, weight='bold')
    else:
        ax.text(150, -200, 'clear at full twist\nbelt as the manual', ha='center', color='#1b7a2a', fontsize=12, weight='bold')
    ax.set_title(title, fontsize=14, weight='bold'); ax.set_aspect('equal'); ax.axis('off')
    ax.set_xlim(-W / 2 - 15, W / 2 + 15); ax.set_ylim(-BACK - 15, FRONT + 40)
fig.text(0.02, 0.01, 'Sizes guessed from the tape in your photos: board about 435 x 325 mm, pivot about 80 mm from the front edge. '
         'Blue squares = arm post feet (B5), centres 20 mm behind the pivot. Right one moved out 10 mm to clear the servo.\nDark box = servo cage (the part that stands up). Dotted = its flat base, which sits under the beam and is fine.', fontsize=11)
plt.savefig(sys.argv[1], dpi=100, bbox_inches='tight')
