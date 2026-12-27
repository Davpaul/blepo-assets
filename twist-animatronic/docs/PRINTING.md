# Printing (version 3)

![all printed parts](img/printed_parts.png)

Every STL in `print/stl/` is already the right way up. Drop it on the bed and slice. Each part has its code (B1, L6 and so on) cut into a face you can see.

Your plates are in `print/gcode/PLATES.md`, sliced for the Sidewinder X1 under Klipper. They leave out the parts you've already printed (`print/printed.json`): 14 plates, about 134 hours and 1.4 kg of PETG.

## Settings

| Setting | Value |
|---|---|
| Material | PETG. PLA creeps under clamp load and softens under stage lights |
| Nozzle / layer | 0.4 mm / 0.2 mm (0.12 mm for the two pulleys) |
| Walls | 4 (5 where the notes say so) |
| Infill | 30% gyroid (40% where noted) |
| Top / bottom | 5 layers |
| Profile | `print/artillery_x1_PETG_parts.ini` |

## Print these first

1. **`twist_pulley_servo` (B3).** Wrap your belt round it. The teeth should sit fully in the grooves with no riding up. If they don't, the big pulley won't either, so tell me before printing it.
2. **One `bracket_L` (L2).** Drop a servo in. It should slide in with a hair of clearance and the ear holes should line up.
3. **One `knuckle` (H1)** (you have 9). Push it onto your conduit and nip up the M5 bolt. It should grip hard before the slot closes. The post feet, post tops, pole cap and pole mount use the same clamp.
4. **`neck_fork` (H3).** Push a piece of PTFE tube into a socket underneath. It should press in by hand and stay.

If something is off, change the numbers at the top of `cad/parts.py` (`SL`, `SW`, `EAR_Z`, `HORN_Z` for the servo, `SHEATH_R` and `LINE_R` for the cable, the pipe size in `cad/build.py`) and run `python3 cad/build.py`. Everything regenerates to match.

## Parts (25 mm conduit)

| Code | Part | Qty | Size on bed (mm) | Supports | Notes |
|---|---|---|---|---|---|
| B1 | `tripod_foot` | 1 | 80 x 80 x 30 | no | Flange on the bed. 5 walls, 40% infill |
| B2 | `twist_servo_mount` | 1 | 88 x 48 x 37 | no | Plate on the bed |
| B3 | `twist_pulley_servo` | 1 | 31 x 31 x 10 | no | 40 teeth. 0.12 mm layers, 100% infill |
| B4 | `twist_pulley_turn` | 1 | 72 x 72 x 45 | no | 72 teeth. Base disc on the bed. 0.12 mm layers |
| B5 | `post_foot` | 3 | 64 x 65 x 40 | no | Pole and both arm posts |
| L1 | `pole_cap` | 1 | 84 x 56 x 48 | no | Plate on the bed, socket up |
| L2 | `bracket_L` | 3 | 80 x 37 x 31 | no | One on the pole, one per arm |
| L3 | `roll_yoke` | 1 | 40 x 71 x 69 | bed only | |
| L4 | `pitch_yoke` | 1 | 30 x 66 x 46 | no | |
| L5 | `carriage` | 1 | 78 x 66 x 76 | bed only | 5 walls, 40% infill. Holds the entry pipe at 30° |
| L6 | `pole_pull_mount` | 1 | 48 x 57 x 88 | no | 4 walls, 25% infill. About 11.7 hours |
| L7 | `pull_unit` | 3 | 82 x 48 x 67 | no | |
| L8 | `drum` | 3 | 34 x 34 x 10 | no | |
| H1 | `knuckle` | 2 | 39 x 84 x 36 | no | Neck and speaker |
| H2 | `neck_leg` | 1 | 46 x 36 x 28 | no | |
| H3 | `neck_fork` | 1 | 65 x 71 x 42 | no | |
| H4 | `neck_cross` | 1 | 20 x 20 x 17 | no | 100% infill |
| H5 | `neck_top` | 1 | 60 x 60 x 26 | no | |
| H6 | `head_frame2` | 1 | 54 x 120 x 37 | no | On its side |
| H7 | `jaw_lever` | 1 | 41 x 56 x 30 | no | |
| H8 | `paddle` | 2 | 115 x 56 x 3 | no | Or cut from 3 mm ply |
| A1 | `post_top` | 2 | 37 x 84 x 44 | no | |
| A2 | `servo_base` | 2 | 56 x 37 x 43 | no | |
| A3 | `tilt_yoke` | 2 | 30 x 66 x 61 | no | |
| A4 | `slide_stage` | 2 | 89 x 44 x 37 | no | |
| A5 | `rack_guide` | 2 | 15 x 32 x 40 | no | |
| A6 | `rack` | 2 | 28 x 180 x 10 | no | |
| A7 | `pinion` | 2 | 69 x 69 x 10 | no | |
| A8 | `rod_cap` | 2 | 25 x 20 x 5 | no | |
| S1 | `speaker_mount` | 1 | 62 x 94 x 13 | no | |
| S2 | `accessory_mount` | 1 | 44 x 108 x 13 | no | Optional |

48 pieces, 49 with the accessory mount.

## What you've printed already

From the printer chat's log (`print/printed.json`):

| Part | Printed | Needed | Spare |
|---|---|---|---|
| knuckle | 9 | 2 | 7 |
| servo_base | 2 | 2 | 0 |
| bracket_L | 2 | 3 | still need 1 |
| drum | 3 | 3 | 0 |
| jaw_lever, neck_cross, neck_leg | 1 each | 1 each | 0 |
| rod_cap | 2 | 2 | 0 |

They were printed before the codes were added, so mark them with a pen.

## Source and whole-rig model

- `cad/parts.py` holds every part as parametric CadQuery code. `cad/assembly.py` puts them together.
- `cad/check_motion.py` and `cad/check_all.py` check every joint moves the right parts and sweep the limits for collisions.
- `cad/boards.py` makes the board templates in `docs/boards/`.
- `print/twist_core_assembly.step.zip` is the whole rig (version 3, 25 mm conduit) for Fusion, FreeCAD or Onshape.
