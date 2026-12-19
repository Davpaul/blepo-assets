# Tripod monitor arm

Holds a 19" screen (about 800g) on one tube of a twin-tube tripod leg, near the top.
Hinged one-knob leg clamp -> knuckle joint -> 150mm conduit -> knuckle joint -> 150mm conduit -> knuckle joint -> screen caddy.

`tripod_monitor_arm_ASSEMBLED.stl` and `assembled_views.png` show the whole thing in one example pose.
The grey slab is the screen and the grey tube is the tripod leg; they are stand-ins, not parts.

## Already have (do not print)
| Part | Qty needed | Have | Notes |
|---|---|---|---|
| knuckle_25mm | 6 | 7 | Spares from the Twist animatronic. 1 left over as a spare. STL here for reference only |
| hand_knob | 4 | 4 | 3 on the knuckle joints, 1 on the clamp. Printed |

## To print
Artillery Sidewinder X1, Klipper, PETG 235/240C, 80C bed, 0.24mm layers, 0.4 nozzle. G-code in `gcode/` (PrusaSlicer 2.7).

| Part | g | h |
|---|---|---|
| clamp_body | 61 | 4.1 |
| clamp_jaw | 61 | 5.2 |
| clamp_paddle | 1.4 | 0.2 |
| caddy_spine | 101 | 7.5 |
| caddy_top_bar | 36 | 3.0 |
| caddy_bottom_bar | 36 | 3.0 |
| **Total** | **about 300** | **about 23** |

## To buy / cut
- 2 x 150mm of 25mm PVC conduit
- Knuckle joints: 3 x M6 bolt + nut (bolt heads sit in the hand knobs), 6 x M5 pinch bolt + nut
- Clamp: M6x80 bolt + nut (knob on the swing jaw, nut in the paddle), M5x55 bolt + nut for the hinge pin
- Caddy: M5 bolts + nuts for the two clamp bars

## Assembly
- Each joint is two knuckles bolted teeth to teeth (24 teeth, 15 degree steps).
- Each knuckle also turns on its tube before its M5 pinch bolt is tightened, so set the angle, then pinch.
- The clamp body and caddy spine each have a 25mm stub. A knuckle clamps on it like a piece of conduit.
- Clamp: pick the hinge-pin hole closest to the leg tube (about 23, 28 or 32.5mm). Loosen the knob two turns and the bolt slides out sideways to open it.
- Turn the clamp so the second leg tube sits behind the swing jaw (needs about 12mm gap; not yet checked on the real tripod).

## Source
`scad/clamp_stub.scad` (clamp body, jaw, paddle), `scad/spine_stub.scad` (caddy spine), `scad/tripod_caddy.scad` (original design: bars, knob).
`scad/asm.py` builds the assembled model (paths inside it point at the build folders, reference only).
