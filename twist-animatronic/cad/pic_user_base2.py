"""User's board (31 Dec), front at the bottom of their 2nd photo. Estimates from the tape in the photos."""
import sys, math
import numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, Polygon
XL, XR, YF, YB = -82.0, 243.0, 226.0, -209.0
DISC, SW, SL, TW = 84.0, 92.0, 240.0, 48.0
def rot(p, a):
    a = math.radians(a); c, s = math.cos(a), math.sin(a)
    return [(x * c - y * s, x * s + y * c) for x, y in p]
beam = lambda a: rot([(-SW / 2, 0), (SW / 2, 0), (SW / 2, -SL), (-SW / 2, -SL)], a)
fig, ax = plt.subplots(figsize=(9, 11))
ax.add_patch(Rectangle((XL, YB), XR - XL, YF - YB, fc='#e8d2a8', ec='k', lw=2))
ax.add_patch(Rectangle((-82, -80), 160, 160, fc='#c8c8c8', ec='#777'))
for a in np.linspace(-TW, TW, 9):
    ax.add_patch(Polygon(beam(a), fc=(0.2, 0.45, 0.85, 0.08), ec=(0.2, 0.45, 0.85, 0.25)))
for a in (-TW, TW):
    ax.add_patch(Polygon(beam(a), fc='none', ec='#1f4fa8', lw=2, ls='--'))
ax.add_patch(Polygon(beam(0), fc=(0.85, 0.85, 0.9), ec='k')); ax.add_patch(Circle((0, 0), DISC, fc=(0.85, 0.85, 0.9), ec='k'))
a = math.radians(38); cx, cy = 140 * math.sin(a), 140 * math.cos(a)
ax.add_patch(Polygon(rot([(-28, -15), (28, -15), (28, 15), (-28, 15)], -38 + 90), closed=True, fc='#2a2a2a', ec='k',
                     transform=ax.transData + matplotlib.transforms.Affine2D().translate(0, 0)))
ax.patches[-1].set_xy(np.array(rot([(-28, -15), (28, -15), (28, 15), (-28, 15)], 90 - 38)) + (cx + 10 * math.sin(a), cy + 10 * math.cos(a)))
ax.add_patch(Circle((cx, cy), 12.7, fc='orange', ec='k'))
ax.text(cx + 30, cy + 25, 'twist servo: OK\nbeam never reaches it', color='#1b7a2a', fontsize=12, weight='bold')
ax.add_patch(Rectangle((150 - 32, -20 - 32), 64, 64, fc='#3b7bd6', ec='k', alpha=0.8)); ax.text(150, -70, 'right arm post\nfits', ha='center', fontsize=12, color='#1b7a2a', weight='bold')
ax.add_patch(Rectangle((-150 - 32, -20 - 32), 64, 64, fc='none', ec='#c62828', lw=2.5, ls='--')); ax.text(-150, 0, 'left arm post\nOFF THE BOARD', ha='center', fontsize=12, color='#c62828', weight='bold')
ax.annotate('', (-82, 110), (-182, 110), arrowprops=dict(arrowstyle='<->', color='#c62828', lw=2))
ax.text(-132, 122, 'about 100 mm short', ha='center', color='#c62828', fontsize=11)
ax.text((XL + XR) / 2, YF + 15, 'FRONT (bottom of your 2nd photo)', ha='center', fontsize=13, weight='bold')
ax.text(XL - 8, 0, "Twist's\nleft", ha='right', va='center', fontsize=12); ax.text(XR + 8, 0, "Twist's\nright", ha='left', va='center', fontsize=12)
from matplotlib.patches import Arc
ax.add_patch(Arc((0, 0), 328, 328, theta1=270 - TW, theta2=270 + TW, color='#c62828', lw=3))
for a0 in (-TW, TW):
    px, py = rot([(0, -164)], a0)[0]
    ax.add_patch(Circle((px, py), 14, fc='white', ec='#c62828', lw=2))
ax.text(-150, -150, 'pole bearing runs\noff the edge here\n(full twist left)', ha='center', color='#c62828', fontsize=11, weight='bold')
ax.add_patch(Rectangle((-192, -209), 110, 300, fc='none', ec='#1b7a2a', lw=2, ls=':'))
ax.text(-137, 60, 'add an OSB\nstrip here\n~110 x 300', ha='center', color='#1b7a2a', fontsize=11, weight='bold')
ax.set_xlim(-240, 320); ax.set_ylim(YB - 20, YF + 40); ax.set_aspect('equal'); ax.axis('off')
ax.set_title('Your board from above, the right way round this time', fontsize=14, weight='bold')
fig.text(0.05, 0.03, 'Guessed from the tape in your photos: board about 325 wide x 435 deep, pivot about 80 mm from the left edge.\n'
         'Blue = beam swinging 48 deg each way. Post squares are the B5 template squares.', fontsize=10)
plt.savefig(sys.argv[1], dpi=100, bbox_inches='tight')
