"""Top view of the fixed board with letters for the user to measure (their lazy susan is square and moved)."""
import sys, math
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, FancyArrowPatch
import parts as P
W, D, Y = 380.0, 370.0, -75.0
x0, x1, y0, y1 = -W / 2, W / 2, Y - D / 2, Y + D / 2
fig, ax = plt.subplots(figsize=(11, 10))
ax.add_patch(Rectangle((x0, y0), W, D, fc='#e8d2a8', ec='k', lw=2))
ax.add_patch(Rectangle((-75, -75), 150, 150, fc='#bbbbbb', ec='k', lw=1.5, ls='--'))
ax.add_patch(Circle((0, 0), 4, color='k'))
ax.text(0, -95, 'lazy susan (square)\ncentre = its pivot hole', ha='center', fontsize=11)
a = math.radians(60); sx, sy = P.TWIST_C * math.sin(a), P.TWIST_C * math.cos(a)
ax.add_patch(Rectangle((sx - 12, sy - 22), 24, 44, angle=0, fc='#333', ec='k')); ax.text(sx + 18, sy, 'twist servo\nshaft', fontsize=11, va='center')
ax.add_patch(Circle((sx, sy), 3, color='orange'))
for px in (-150, 150):
    ax.add_patch(Circle((px, -20), 16, fc='#3b7bd6', ec='k')); ax.text(px, -50, 'arm post', ha='center', fontsize=11)
def dim(p, q, lab, off=(0, 0), col='red'):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle='<->', mutation_scale=18, color=col, lw=2))
    ax.text((p[0] + q[0]) / 2 + off[0], (p[1] + q[1]) / 2 + off[1], lab, color=col, fontsize=20, weight='bold', ha='center', va='center')
dim((x0, y1 + 18), (x1, y1 + 18), 'A', (0, 12))
dim((x1 + 18, y0), (x1 + 18, y1), 'B', (14, 0))
dim((0, 0), (0, y1), 'C', (-14, 0))
dim((0, 0), (x1, 0), 'D', (0, 10))
dim((0, 0), (sx, sy), 'E', (-14, 10))
dim((sx, sy), (sx, y1), 'F', (14, 0))
dim((150, -20), (x1, -20), 'G', (0, -12), 'blue')
dim((150, -20), (150, y1), 'H', (14, 0), 'blue')
ax.text(0, y1 + 70, 'FRONT (where Twist faces)', ha='center', fontsize=14, weight='bold')
ax.set_xlim(x0 - 40, x1 + 60); ax.set_ylim(y0 - 30, y1 + 90); ax.set_aspect('equal'); ax.axis('off')
ax.set_title('Your board from above: measure A to H in mm (a phone photo from above helps too)', fontsize=15, weight='bold')
fig.text(0.06, 0.03, 'A, B board size.  C, D lazy susan pivot to the front edge and to the right edge.  E pivot to the twist servo shaft.\n'
         'F servo shaft to the front edge.  G, H arm post centre to the right edge and to the front edge (only if you\'ve fixed them).\n'
         'Also: lazy susan size (square side) and how thick it is.  Grey dashed square = guess, I don\'t know its size.', fontsize=11)
plt.savefig(sys.argv[1], dpi=110, bbox_inches='tight')
