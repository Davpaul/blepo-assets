# Fixes found while building (30 Dec)

Each problem found on the first build. **Fixed in CAD** means the files in `print/stl/` and the STEP are already corrected for a future build. **On a part you've printed** says how to deal with it without reprinting.

| # | Part / step | Problem | Fixed in CAD? | On a part you've printed |
|---|---|---|---|---|
| 1 | L6 pull-unit mount, step 10 ("bolt can't get past the lip") | The M5 pinch bolts can't slide in past the side pads (0.8 mm clash on the thread, 2.5 mm on the head) | **Yes, L6n**: notches in both pads at each bolt | File a 3 x 10 mm notch on the pad corner at each bolt (`docs/L6_pinch_fix.png`) |
| 2 | Lean pivots, steps 13 and 15 | Washers weren't on the shopping list. No room for one between yoke and cage | Manual and FASTENERS fixed | Print 14 M5 washers (`print/scad/stl/washer_m5.stl`). Three under each pivot bolt head, none inside (`docs/pivot_washers_assembled.png`) |
| 3 | Lean yokes, steps 13 and 15 | Yoke springs on very tight | No: tight is the design (1 mm play) | Normal. Sand the inside of the plain arm only if it won't swing freely |
| 4 | L2n, L3n (strong parts), every servo cage | The servo lead can't get out: the strong cages closed walls the originals left open, and a lead leaving the bottom face had nowhere to go | **Yes**: a 7 x 3 mm channel in every cage floor, end to end past the nut pocket (`docs/lead_channels.png`). In L3n's top cage only the end away from the shaft is open | File a 4 mm slot where the lead exits and round its edges. Don't cut the pivot boss, ear holes or yoke arms |
| 5 | L2n, L3n, L4n | Not in the CAD, so the manual showed the original L2, L3, L4 | **Yes**: rebuilt in the model from the other chat's script (`cad/strong.py`), exported with the main set, in every manual picture. No clashes across the lean range | |
| 5b | Servo pockets, every cage | The 25 kg servo and the twist servo (B2, the one with the pulley) went in too tight | **Yes**: 0.5 mm clearance each side (was 0.3) | Sand or file the inside of the pocket's long walls |
| 6 | L2n, L3n | Nyloc sits proud of its pocket | No | Pull it home with an M5 bolt and a washer from outside |
| 7 | H5 neck top, step 22 | The tilt pin (M3 x 35) can't go in: the front and back line posts are in its way | **Yes, H5n** (`print/fixes/`) | Cut 12 mm off the bottom of both posts (`docs/H5_tilt_pin_fix.png`) |
| 8 | H5 neck top | Side posts hit the nod pin's nut past about 20 degrees of tilt | **Yes, H5n**: side posts 7 mm shorter. Checked at nod -25 to 25, tilt -28 to 28 | Trim the nod pin (row 9). Shorten the side posts if they still catch |
| 9 | Nod pin, step 20 | A long tail past the nyloc can catch H5 | Manual fixed | Cut to 2 threads past the nyloc |
| 10 | H5 neck top, steps 21 and 22 | Manual didn't say the 4 horn screws go in before H5 goes on the cube. The cube covers them | Manual fixed (`docs/neck_top_screws.png`, `docs/neck_head_stack.png`) | Take the tilt pin out, screw H5 to the horn, refit |
| 11 | All line holes (H3, H5, H6, H7 jaw tip, L8 drums) | 1.6 mm holes printed shut | **Yes**: 3 mm everywhere, 3.5 mm in H5n | Hot paperclip or a small drill bit by hand. Or screw small hooks onto the posts |
| 12 | Step 23 jaw | Not clear which way the bolts go | Manual fixed (`docs/jaw_side.png`, `docs/jaw_stack.png`) | Paddle bolts vertical, heads inside the mouth. Hinge pin sideways |
| 13 | Step 15 | An M5 nyloc was counted twice | FASTENERS and manual fixed | One spare |
| 14 | Manual | Didn't say where each screw goes, or which servo horns | Manual fixed: "where each one goes" strip, horn section | |
| 15 | Wiring pages, `cad/electronics.py`, `docs/WIRING.md` | Still show the old screw-terminal ESP32 breakout, not the box | **Not yet** | Use the box pages (steps 2 and 3) |

## New part codes

Changed parts have **n** on the end, cut into the part: L2n, L3n, L4n, L6n, L8n, H3n, H5n, H6n, H7n (only line holes changed on L8n, H3n, H6n, H7n). Every servo cage also has the lead channel and wider pocket, whatever its code. Only **H5n** needs printing now. The rest are for a future build.

All pinch bolts were checked in the CAD by sliding a bolt head along each one: only L6 was blocked.

## Slicing small holes

PrusaSlicer, Print Settings > Advanced: **Slice gap closing radius 0.01**, XY size compensation 0. Check the layer preview shows the line holes open from bottom to top.
