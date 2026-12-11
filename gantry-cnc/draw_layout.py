"""Top-view layout of the 1000 x 1000mm tabletop gantry CNC.   python3 draw_layout.py -> layout.png"""
import os
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle

HERE = os.path.dirname(os.path.abspath(__file__))
STEEL, STEEL_E = "#c9ccd1", "#5a5f66"
ORANGE, ORANGE_E = "#f6b26b", "#b4641c"
BLUE, BLUE_E = "#8fb8e6", "#2f6aa8"
RED = "#d9541e"
GRID = "#2e7d32"


def dim(ax, p, q, text, off, horizontal=True, fs=10):
    (x0, y0), (x1, y1) = p, q
    if horizontal:
        y = y0 + off
        ax.annotate("", xy=(x1, y), xytext=(x0, y), arrowprops=dict(arrowstyle="<->", color="#333", lw=1))
        ax.plot([x0, x0], [y0, y], color="#999", lw=0.6); ax.plot([x1, x1], [y1, y], color="#999", lw=0.6)
        ax.text((x0 + x1) / 2, y + (28 if off > 0 else -28), text, ha="center", va="center", fontsize=fs, bbox=dict(fc="white", ec="none", pad=1))
    else:
        x = x0 + off
        ax.annotate("", xy=(x, y1), xytext=(x, y0), arrowprops=dict(arrowstyle="<->", color="#333", lw=1))
        ax.plot([x0, x], [y0, y0], color="#999", lw=0.6); ax.plot([x1, x], [y1, y1], color="#999", lw=0.6)
        ax.text(x + (-30 if off < 0 else 30), (y0 + y1) / 2, text, ha="center", va="center", rotation=90, fontsize=fs, bbox=dict(fc="white", ec="none", pad=1))


def main():
    fig, ax = plt.subplots(figsize=(11, 10.5), dpi=130)
    # Y rails (2040 V-slot) and cross ties
    for x in (0, 1200):
        ax.add_patch(Rectangle((x - 10, 0), 20, 1250, fc=STEEL, ec=STEEL_E, lw=1))
    for y in (0, 1230):
        ax.add_patch(Rectangle((10, y), 1180, 20, fc=STEEL, ec=STEEL_E, lw=1))
    # spoilboard and cut area
    ax.add_patch(Rectangle((40, 20), 1120, 1210, fc="#efe3c4", ec="#a8894f", lw=1, zorder=0))
    ax.text(1085, 60, "spoilboard", fontsize=9, color="#8a6d32", style="italic", ha="right")
    ax.add_patch(Rectangle((100, 35), 1000, 1000, fc="none", ec=GRID, lw=2, ls="--", zorder=3))
    ax.text(600, 1080, "1000 x 1000 cut area", ha="center", color=GRID, fontsize=12, weight="bold",
            bbox=dict(fc="white", ec=GRID, boxstyle="round,pad=0.25"))
    # gantry: beam, end plates, carriage, Z module and router
    gy = 600
    ax.add_patch(Rectangle((-50, gy - 20), 1300, 40, fc=ORANGE, ec=ORANGE_E, lw=1.3, zorder=5))
    for x0 in (-50, 1180):
        ax.add_patch(Rectangle((x0, gy - 70), 70, 140, fc="#ffd9a6", ec=ORANGE_E, lw=1.3, zorder=6))
    ax.add_patch(Rectangle((440, gy - 24), 120, 60, fc="#ffd9a6", ec=ORANGE_E, lw=1.3, zorder=6))
    ax.add_patch(Rectangle((430, gy - 170), 140, 146, fc=BLUE, ec=BLUE_E, lw=1.3, zorder=7))
    ax.add_patch(Circle((500, gy - 90), 32.5, fc="#e07a6a", ec="#8a2a1c", lw=1.2, zorder=8))
    ax.add_patch(Circle((500, gy - 90), 6, fc="#222", zorder=9))
    # motion arrows
    ax.annotate("", xy=(1380, gy + 160), xytext=(1380, gy - 160), arrowprops=dict(arrowstyle="<|-|>", color=RED, lw=2))
    ax.text(1410, gy, "gantry moves in Y", rotation=90, va="center", color=RED, fontsize=10, weight="bold")
    ax.annotate("", xy=(780, gy + 120), xytext=(260, gy + 120), arrowprops=dict(arrowstyle="<|-|>", color=RED, lw=2))
    ax.text(520, gy + 150, "carriage moves in X", ha="center", color=RED, fontsize=10, weight="bold")
    # dimensions
    dim(ax, (-10, 0), (1210, 0), "rails 1200 apart, centre to centre", -85)
    dim(ax, (-50, 0), (1250, 0), "X beam 1300 (4040)", -150)
    dim(ax, (0, 0), (0, 1250), "Y rails 1250 (2040)", -120, horizontal=False)
    # labels
    def label(xy, text, xytext, ha="left"):
        ax.annotate(text, xy=xy, xytext=xytext, ha=ha, va="center", fontsize=9.5,
                    arrowprops=dict(arrowstyle="-", color="#444", lw=0.9, shrinkA=0, shrinkB=2), zorder=20,
                    bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="#444", lw=0.8))
    label((1210, 900), "Y rail: 2040 V-slot,\nwheels ride on it", (1330, 1000), ha="left")
    label((1215, gy + 60), "gantry end plate:\n4 V-wheels each", (1330, 330), ha="left")
    label((820, gy + 20), "X beam: 4040 aluminium", (700, 800), ha="left")
    label((500, gy - 150), "Z module and router\n(reused from the belt design)", (-470, 330), ha="left")
    label((600, 1230), "cross tie: 2040", (300, 1330), ha="left")
    ax.text(600, -260, "FRONT: you stand here", ha="center", fontsize=10.5, weight="bold")
    ax.set_xlim(-560, 1700); ax.set_ylim(-320, 1400); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title("1 x 1 m tabletop gantry CNC, top view (motors and belts not shown yet)", fontsize=13, weight="bold", loc="left")
    fig.tight_layout(); fig.savefig(os.path.join(HERE, "layout.png"), facecolor="white"); print("ok")


if __name__ == "__main__":
    main()
