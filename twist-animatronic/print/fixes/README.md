# Fix parts

| File | Part | Replaces | Print |
|---|---|---|---|
| `H5n_neck_top.stl`, `H5n_neck_top_PETG_X1.gcode.zip` | H5n neck top | H5 (broken, and its tilt pin couldn't go in) | Disc on the bed, posts up. 8 walls, 100 % infill, 6 top/bottom. About 2 h 40, about 23 g PETG |

## H5n changes (30 Dec)

- Front/back line posts end 4.6 mm above the tilt pin, so the M3 x 35 slides straight in.
- Side posts end 7 mm above it, so they clear the nod pin's head and nyloc at full tilt.
- Line holes 3.5 mm (were 1.6 mm and printed shut). Checked in the G-code: every layer leaves the holes open, about 3.4 mm.
- Checked in CAD against the fork and both pins (with heads and nylocs) at nod -25 to 25 and tilt -28 to 28: no contact.
- Bolt H5n to the servo horn (4x M3 x 6) before it goes over the cube: the cube covers the screw holes.

## Slicing note: keep the line holes open

If you re-slice it yourself in PrusaSlicer:
- **Slice gap closing radius** (Print settings > Advanced) set to 0.01. The default can fill small holes.
- **Don't use XY size compensation** above 0, it shrinks holes.
- Check the preview: scroll through the layers and look for the 4 small round holes near the edge, open from bottom to top.
- PETG strings across small holes. If one comes out webbed, run a 3.5 mm drill bit through by hand.
