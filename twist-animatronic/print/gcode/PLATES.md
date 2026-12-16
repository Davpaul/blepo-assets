# Plates for the main rig

Sliced for an Artillery Sidewinder X1 (300 x 300 mm bed) running Klipper, PETG, pipe parts for 25.0mm. Profile: `../artillery_x1_PETG_parts.ini`. Regenerate with `python3 ../slice_all.py --profile ../artillery_x1_PETG_parts.ini`.

Parts listed in `../printed.json` are left out because they are already printed.

Every plate is under 12 hours.

| Plate | Time | PETG | Parts |
|---|---|---|---|
| `plate_01.gcode` | 9h 40m 57s | 106 g | tripod_base x1 |
| `plate_02.gcode` | 11h 5m 18s | 114 g | pull_unit x2 |
| `plate_03.gcode` | 10h 41m 16s | 117 g | pull_unit x1, carriage x1 |
| `plate_04.gcode` | 9h 31m 16s | 103 g | slide_stage x2 |
| `plate_05.gcode` | 8h 49m 7s | 92 g | roll_yoke x1, head_frame2 x1 |
| `plate_06.gcode` | 7h 47m 5s | 81 g | neck_fork x1, knuckle x1 |
| `plate_07.gcode` | 7h 8m 27s | 90 g | knuckle x2 |
| `plate_08.gcode` | 7h 8m 27s | 90 g | knuckle x2 |
| `plate_09.gcode` | 10h 51m 20s | 127 g | knuckle x2, servo_base x1 |
| `plate_10.gcode` | 10h 23m 1s | 103 g | servo_base x1, bracket_L x2 |
| `plate_11.gcode` | 9h 17m 17s | 88 g | bracket_L x1, tilt_yoke x2 |
| `plate_12.gcode` | 10h 20m 30s | 104 g | neck_top x1, pitch_yoke x1, pipe_saddle x2 |
| `plate_13.gcode` | 9h 59m 53s | 108 g | rack x2, pinion x2 |
| `plate_14.gcode` | 10h 45m 52s | 101 g | speaker_mount x1, paddle x2, rack_guide x2, yaw_hub x1 |

**Total: 14 plates, about 133 hours, about 1.4 kg of PETG.**

Supports (bed only) are generated where needed. `roll_yoke` and `slide_stage` need real ones.
