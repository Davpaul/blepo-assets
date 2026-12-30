# Fix parts

| File | Part | Replaces | Print |
|---|---|---|---|
| `H5n_neck_top.stl`, `H5n_neck_top_PETG_X1.gcode.zip` | H5n neck top | H5 (broken, and its tilt pin couldn't go in) | Disc on the bed, posts up. 8 walls, 100 % infill, 6 top/bottom. About 2 h 40, about 23 g PETG |

## H5n changes (30 Dec)

- Front/back line posts end 4.6 mm above the tilt pin, so the M3 x 35 slides straight in.
- Side posts end 7 mm above it, so they clear the nod pin's head and nyloc at full tilt.
- Line holes 2.6 mm (were 1.6 mm and printed shut).
- Checked in CAD against the fork and both pins (with heads and nylocs) at nod -25 to 25 and tilt -28 to 28: no contact.
- Bolt H5n to the servo horn (4x M3 x 6) before it goes over the cube: the cube covers the screw holes.
