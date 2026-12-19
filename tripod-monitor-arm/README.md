# Tripod monitor arm

**Current design: see `knuckle-version/`.** The pipe version below is kept for reference.

## Pipe version (superseded)

Arm that clamps to one tube of a twin-tube tripod leg and holds a 19" screen (about 800g).
The arm beams are Floplast "32mm" push-fit waste pipe (real OD about 34.5mm): 3 pipes in a triangle
for the lower arm, 2 side by side for the upper arm. Only the joints, clamp and screen caddy are printed.

`tripod_monitor_arm_ASSEMBLED.stl` is a viewing model only. The grey leg tube and screen slab in it are stand-ins.

## Printer
Artillery Sidewinder X1, Klipper, PETG 235/240C nozzle, 80C bed, 0.24mm layers, 0.4 nozzle.
G-code was sliced in PrusaSlicer 2.7 with relative E and a plain start routine (no Klipper macros).
Check the first layer on the first print.

## Print order
1. `fit_test` first (about 45 min). Push a cut end of pipe onto it. It should go on firmly by hand and not pull off.
   Too loose or too tight: change `PIPE_ID` in `scad/pipe_joints.scad` and re-export the four arm joints.
2. Clamp: `clamp_body`, `clamp_jaw`, `clamp_paddle`
3. Arm joints: `lower_clamp_end_3`, `lower_far_end_3`, `upper_near_end_2`, `upper_far_end_2`
4. Screen caddy: `wrist_adapter`, `caddy_spine`, `caddy_top_bar`, `caddy_bottom_bar`
5. `hand_knob` x5 (4 joints + clamp). **Status: 4 printed (done), 1 to go**

| Part | g | h | Status |
|---|---|---|---|
| fit_test | 11 | 0.7 |
| clamp_body | 67 | 5.4 |
| clamp_jaw | 61 | 5.2 |
| clamp_paddle | 1.4 | 0.2 |
| lower_clamp_end_3 | 59 | 4.3 |
| lower_far_end_3 | 52 | 3.8 |
| upper_near_end_2 | 44 | 3.3 |
| upper_far_end_2 | 39 | 2.7 |
| wrist_adapter | 43 | 3.6 |
| caddy_spine | 84 | 6.4 |
| caddy_top_bar | 36 | 3.0 |
| caddy_bottom_bar | 36 | 3.0 |
| hand_knob (each) | 13 | 1.0 | 4 of 5 done |

## Pipe
Arm length is joint centre to joint centre. Cut pipe 56mm shorter than the arm.
Assembly model uses lower 200mm (3 pipes at 144mm) and upper 180mm (2 pipes at 124mm).
Zip tie the bundle every 50-60mm. A zip tie or hose clip over each pipe end locks it onto the spigot ribs.

## Hardware
- Clamp: M6x80 bolt + nut (knob on the swing jaw, nut in the paddle), M5x55 bolt + nut as the hinge pin
- Joints: M6 bolts + nuts as in the original design, heads in the printed knobs
- Caddy: M5 bolts + nuts for the clamp bars

## Clamp
Hinge pin goes in one of three fork holes, for tubes of about 23, 28 or 32.5mm. Pick the closest.
Loosen the knob two turns, slide the bolt out sideways, swing the jaw open.
The second tube of the leg must sit behind the swing jaw and needs about 12mm gap. Not yet checked on the real tripod.

## Source
`scad/assembly.scad` builds the full model. `scad/pipe_joints.scad`, `scad/hinged_clamp.scad` hold the new parts.
`scad/tripod_caddy.scad` is the original design (Hirth joints, wrist, caddy).
