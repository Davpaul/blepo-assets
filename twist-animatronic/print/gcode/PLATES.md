# Plates for the main rig

Sliced for an Artillery Sidewinder X1 (300 x 300 mm bed) running Klipper, PETG, 25 mm pipe parts. Profile: `../artillery_x1_PETG_parts.ini`. Regenerate with `python3 ../slice_all.py --profile ../artillery_x1_PETG_parts.ini`.

Every plate is under 12 hours, so each is an overnight print and a failure costs hours, not days.

| Plate | Time | PETG | Parts |
|---|---|---|---|
| `plate_01.gcode` | 9h 40m 14s | 106 g | tripod_base x1 |
| `plate_02.gcode` | 11h 3m 52s | 114 g | pull_unit x2 |
| `plate_03.gcode` | 10h 40m 59s | 117 g | pull_unit x1, carriage x1 |
| `plate_04.gcode` | 9h 30m 1s | 103 g | slide_stage x2 |
| `plate_05.gcode` | 8h 46m 23s | 92 g | roll_yoke x1, head_frame2 x1 |
| `plate_06.gcode` | 7h 47m 5s | 81 g | neck_fork x1, knuckle x1 |
| `plate_07.gcode` | 7h 8m 27s | 90 g | knuckle x2 |
| `plate_08.gcode` | 7h 8m 27s | 90 g | knuckle x2 |
| `plate_09.gcode` | 7h 8m 26s | 90 g | knuckle x2 |
| `plate_10.gcode` | 7h 8m 27s | 90 g | knuckle x2 |
| `plate_11.gcode` | 10h 53m 41s | 119 g | knuckle x1, servo_base x2 |
| `plate_12.gcode` | 9h 57m 41s | 98 g | bracket_L x3 |
| `plate_13.gcode` | 9h 0m 3s | 76 g | tilt_yoke x2, neck_top x1 |
| `plate_14.gcode` | 9h 50m 54s | 110 g | pitch_yoke x1, pipe_saddle x2, rack x1 |
| `plate_15.gcode` | 9h 46m 52s | 102 g | rack x1, pinion x2, speaker_mount x1 |
| `plate_16.gcode` | 10h 25m 5s | 98 g | paddle x2, neck_leg x1, rack_guide x2, yaw_hub x1 |
| `plate_17.gcode` | 4h 41m 59s | 43 g | jaw_lever x1, drum x3, neck_cross x1, rod_cap x2 |

**Total: 17 plates, about 151 hours, about 1.6 kg of PETG.** Buy two 1 kg spools.

Supports (touching the bed only) are generated where the slicer needs them. `roll_yoke` needs real ones, as does `slide_stage`. Others get small ones round nut traps and bridges.

The G-code is plain Klipper-compatible G-code. If you have a `PRINT_START` macro, swap the start code in the profile for your call to it and re-slice.
