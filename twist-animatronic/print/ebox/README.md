# Electronics box, PSU clamps and spare-lead box

From the 3D Builds design "Twist electronics box". Every STL is already laid flat the way it prints.

**Fit sizes come from photos: sand or hot glue to suit.** The Molex windows, the standby plug window and collar, and the switch hole are the ones most likely to need it.

## Plates

Sliced with `artillery_x1_PETG_box.ini` (PrusaSlicer 2.7). Each plate is under 12 hours.

| Plate | File | Parts | PETG | Time |
|---|---|---|---|---|
| 1 | `plate1_tray_bottom.3mf` | Box tray, bottom 0 to 15 mm only, plus the 16 wire clips in a row in front of it (1 Jan). The ring (15 to 39 mm) and lid already printed still fit | 128 g | 8 h 53 m |
| 2 | `plate2_lids_collar.3mf` | Box lid, lead-box lid, standby collar | 99 g, 32.3 m | 6 h 51 m |
| 3 | `plate3_leadbox_clamps.3mf` | Lead box, 2 PSU clamps | 155 g, 50.8 m | 10 h 19 m |
| | | **Total** | **431 g, 141 m** | **about 29 h** |

## Parts

| Part | STL | Count | PETG | Time alone | Way up | Supports |
|---|---|---|---|---|---|---|
| Box tray | `ebox_tray.stl` | 1 | 176 g | 11 h 41 m | Floor on the bed | None |
| Box lid | `ebox_lid.stl` | 1 | about 77 g | about 5 h 20 m | Top face on the bed, snap tabs up | None |
| Standby plug collar | `standby_collar.stl` | 1 | under 1 g | about 6 m | As laid out | None |
| PSU U clamp | `psu_clamp.stl` | **2** | about 20 g each | about 1 h 30 m each | On its side | None |
| Spare-lead box | `lead_box.stl` | 1 | about 115 g | about 7 h 44 m | Floor on the bed | None |
| Lead-box lid | `lead_box_lid.stl` | 1 | about 21 g | about 2 h 40 m | Flat, labels up | None |

Times for single parts with an "about" were sliced at the parts profile's speeds or estimated; the plate times are the ones to go by.

## Settings

- PETG, 240 C hot end (stock limit), bed as you normally run PETG.
- Glue stick on the glass. Let the bed cool before you take the parts off.
- `artillery_x1_PETG_box.ini` is `../artillery_x1_PETG_parts.ini` with 3 walls, 15 % gyroid, 4 top and bottom layers, supports off, and a little faster (walls 60, infill 100, solid 80 mm/s). The box doesn't need the rig's strong settings. With the parts profile the tray alone takes about 22 hours.
- Supports: none needed on any part, checked in the design with each part the way up shown.
- Screws: 10 wood screws 3.5 x 16 mm for the PSU clamps and lead box. No threads, nuts or inserts in any part.

## Tray refit (31 Dec)

Only the tray changed. The printed lid and standby collar still fit. Picture: `../../docs/ebox_refit.png`.

| What | Change |
|---|---|
| Servo board | Drawn the right way round (cap and 6-pin header at the right end), moved 27 mm left so its I2C DuPonts clear the GND Wago |
| USB-C breakout | Long side on the left wall, socket through 5V OUT |
| ESP32 | 6 mm further back to make room |
| STANDBY | Pocket for two single male DuPonts, thin plate the pins poke through, slot at the back for the wires. 1 mm side walls with 0.15 mm click lips hold them down (`../../docs/ebox_standby_clip.png`) |
| PSU IN windows | 21.5 mm wide |
| Fuse | Cradle gone: open bay. Holder measured from the photo against the 50 mm bolt: 43.5 across the ears, 36 long (`../../docs/ebox_fuse_measured.png`). Ears toward the Wagos |
| Rocker | OFF and ON under it. Fit the rocker with its I side over ON |
| Wagos, outline | Unchanged |

Checked: no parts collide with the lid on (exact check), 3 mm between the ESP32's DuPont wires and the lid. Not checked: the fuse holder thickness (guessed 15 mm), the USB-C pad order, and the DuPont click lips (worked out by hand at about 1% bend, not printed yet: shave them if tight, glue if loose).

## Checks done (30 Dec)

| Check | Result |
|---|---|
| Parts colliding, as assembled | Pass |
| Supports, each part as laid out | None needed |
| Fits a 300 x 300 bed | Yes, all six, and all three plates |
| Thinnest walls | Clamps 2.1 mm. The box walls are 2 to 2.4 mm. A few slivers under 1 mm where features meet (lettering on the lid, the lead-box lid groove corners, the lid's click groove at its very end, one spot in the tray floor channels). They may print thin or drop out; none holds anything up |
| Snap, slide and click fits | Not tested. Sand or glue to suit |

The design is untested in use. Have someone qualified look it over before it goes into service: it carries 5 V at up to 10 A.

## Bottom only (31 Dec)

The ring from the failed print (15 to 39 mm) is kept. Above 15 mm the refit tray is the same shape as the old one, apart from the "ESP32" and "5V OUT" words on the left side, which on the ring sit about 12 mm behind the new holes. So print `ebox_tray_bottom.stl` (the refit tray cut at 15 mm) and glue the ring on. `ebox_tray.stl` is the full-height tray, for a fresh box.

The ring's 11 locating tabs were checked against the old bottom only. Their positions aren't in the repo. Three new parts touch the inside of the wall between 10 and 15 mm, where a tab might land: the STANDBY pin plate at the front, and the two ESP32 fence rails at the left wall (`../../docs/ebox_bottom_only.png`). If a tab hits one, snip it off.

## PSU IN tails (1 Jan)

Measured by Dave: each box tail is 21 mm long with a collar 15 mm across, 11 mm behind the collar and 10 mm in front of it. The tails push in from outside, wire end first, until the collar sits on the wall, and the PSU plug goes into the 10 mm front (`../../docs/ebox_psu_in.png`). The yellow pegs moved 6.7 mm forward to meet the tails' backs. Windows unchanged at 21.5 mm. Nothing holds a tail in except its fit, so a dab of hot glue under the collar if it pulls out. The collar may touch the bottom of the raised PSU IN letters on the ring; shave them if so.

## Wire clips (1 Jan)

No tape and no bars. Lay the wires in the floor channels, then push a yellow clip over them: a strip 0.8 mm thick with a 1.6 mm square leg at each end that goes into a 1.7 mm square hole either side of the channel (`../../docs/ebox_wire_clips.png`). There are 16 clips, on the same plate as the bottom, printed upside down, legs up; `wire_clips.stl` has them on their own. There are none under the servo board, which covers those wires, or where a wire lifts out of its channel. The fit isn't tested: a dab of glue if a clip is loose, file the legs if it's tight.
