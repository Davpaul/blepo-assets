# Plates for the main rig

Sliced for an Artillery Sidewinder X1 (300 x 300 mm bed) running Klipper, PETG, pipe parts for 25.0mm. Profile: `../artillery_x1_PETG_parts.ini`. Regenerate with `python3 ../slice_all.py --profile ../artillery_x1_PETG_parts.ini`.

Parts listed in `../printed.json` are left out because they are already printed.

Every plate is under 12 hours.

| Plate | Time | PETG | Parts |
|---|---|---|---|
| `plate_01.gcode` | 11h 39m 39s | 124 g | L6 pole_pull_mount x1 |
| `plate_02.gcode` | 6h 55m 9s | 78 g | L5 carriage x1 |
| `plate_03.gcode` | 11h 5m 39s | 114 g | L7 pull_unit x2 |
| `plate_04.gcode` | 10h 55m 9s | 113 g | L7 pull_unit x1, B1 tripod_foot x1 |
| `plate_05.gcode` | 9h 31m 4s | 103 g | A4 slide_stage x2 |
| `plate_06.gcode` | 9h 43m 41s | 96 g | L3 roll_yoke x1, B4 twist_pulley_turn x1 |
| `plate_07.gcode` | 9h 18m 28s | 114 g | A1 post_top x2 |
| `plate_08.gcode` | 8h 44m 42s | 99 g | L1 pole_cap x1, H6 head_frame2 x1 |
| `plate_09.gcode` | 8h 31m 19s | 84 g | H3 neck_fork x1, B5 post_foot x1 |
| `plate_10.gcode` | 8h 40m 12s | 97 g | B5 post_foot x2 |
| `plate_11.gcode` | 11h 3m 43s | 114 g | A2 servo_base x2, B2 twist_servo_mount x1 |
| `plate_12.gcode` | 10h 4m 15s | 98 g | L2 bracket_L x3 |
| `plate_13.gcode` | 9h 2m 37s | 77 g | A3 tilt_yoke x2, H5 neck_top x1 |
| `plate_14.gcode` | 10h 3m 33s | 103 g | L4 pitch_yoke x1, A6 rack x2, A7 pinion x1 |
| `plate_15.gcode` | 10h 34m 37s | 100 g | A7 pinion x1, S1 speaker_mount x1, H8 paddle x2, A5 rack_guide x1 |
| `plate_16.gcode` | 2h 5m 4s | 19 g | A5 rack_guide x1, B3 twist_pulley_servo x1 |

**Total: 16 plates, about 148 hours, about 1.5 kg of PETG.**

Supports (bed only) are generated where needed. `roll_yoke`, `slide_stage`, `post_top` and `carriage` need real ones. Print plate 16 first: it has the small GT2 pulley to test on your belt.
