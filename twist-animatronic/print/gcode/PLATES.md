# Plates for the main rig

Sliced for an Artillery Sidewinder X1 (300 x 300 mm bed) running Klipper, PETG, pipe parts for 25.0mm. Profile: `../artillery_x1_PETG_parts.ini`. Regenerate with `python3 ../slice_all.py --profile ../artillery_x1_PETG_parts.ini`.

Parts listed in `../printed.json` are left out because they are already printed.

Every plate is under 12 hours.

| Plate | Time | PETG | Parts |
|---|---|---|---|
| `plate_01.gcode` | 11h 39m 21s | 124 g | pole_pull_mount x1 |
| `plate_02.gcode` | 6h 54m 53s | 78 g | carriage x1 |
| `plate_03.gcode` | 11h 5m 18s | 114 g | pull_unit x2 |
| `plate_04.gcode` | 10h 54m 35s | 113 g | pull_unit x1, tripod_foot x1 |
| `plate_05.gcode` | 9h 31m 8s | 103 g | slide_stage x2 |
| `plate_06.gcode` | 9h 43m 42s | 96 g | roll_yoke x1, twist_pulley_turn x1 |
| `plate_07.gcode` | 9h 16m 51s | 113 g | post_top x2 |
| `plate_08.gcode` | 8h 44m 3s | 98 g | pole_cap x1, head_frame2 x1 |
| `plate_09.gcode` | 8h 30m 29s | 84 g | neck_fork x1, post_foot x1 |
| `plate_10.gcode` | 8h 40m 12s | 97 g | post_foot x2 |
| `plate_11.gcode` | 11h 2m 47s | 114 g | servo_base x2, twist_servo_mount x1 |
| `plate_12.gcode` | 10h 3m 1s | 98 g | bracket_L x3 |
| `plate_13.gcode` | 8h 59m 49s | 76 g | tilt_yoke x2, neck_top x1 |
| `plate_14.gcode` | 10h 2m 17s | 103 g | pitch_yoke x1, rack x2, pinion x1 |
| `plate_15.gcode` | 10h 32m 37s | 100 g | pinion x1, speaker_mount x1, paddle x2, rack_guide x1 |
| `plate_16.gcode` | 2h 5m 22s | 19 g | rack_guide x1, twist_pulley_servo x1 |

**Total: 16 plates, about 148 hours, about 1.5 kg of PETG.**

Supports (bed only) are generated where needed. `roll_yoke`, `slide_stage`, `post_top` and `carriage` need real ones. Print plate 16 first: it has the small GT2 pulley to test on your belt.
