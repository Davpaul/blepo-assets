# Knuckle version (current design)

Replaces the pipe joints, wrist adapter and Hirth chain with 6 of the 7 spare Twist knuckles
(branch `claude/trusting-tesla-h52uux`, `twist-animatronic/print/stl/pipe_25.0mm/knuckle.stl`) on 25mm PVC conduit.

## Chain
leg clamp stub -> knuckle pair -> 150mm conduit -> knuckle pair -> 150mm conduit -> knuckle pair -> caddy spine stub

Each joint is two knuckles bolted teeth to teeth with an M6 bolt (15 degree steps, 24 teeth). A printed hand knob goes on each bolt.
Each knuckle also turns on its tube before its M5 pinch bolt is done up, so the screen can be set to most angles.

## Print
| Part | g | h | Status |
|---|---|---|---|
| knuckle x6 (+1 spare) | - | - | done (Twist spares) |
| hand_knob x4 (3 joints + clamp) | 13 each | 1 each | done |
| clamp_body_stub | 61 | 4.1 | to print |
| clamp_jaw (from ../stl) | 61 | 5.2 | to print |
| clamp_paddle (from ../stl) | 1.4 | 0.2 | to print |
| caddy_spine_stub | 101 | 7.5 | to print |
| caddy_top_bar, caddy_bottom_bar (from ../stl) | 36 each | 3 each | to print |

No longer needed: the four pipe joints, fit_test, wrist_adapter, the fifth knob.

## Buy / cut
- 2 x 150mm of 25mm PVC conduit
- 3 x M6 bolts + nuts for the knuckle joints (heads in the knobs), 6 x M5 pinch bolts + nuts for the knuckles
- Clamp: M6x80 + nut, M5x55 + nut (hinge pin)

## Notes
- The stubs are 25.0mm, same as the conduit, so the knuckles clamp them exactly like pipe.
- Single PVC conduit is springy. With 150mm arms expect a small bounce. Aluminium 25mm tube drops straight in if it bothers you.
- `assembled_views.png` and the assembled STL show one example pose. The grey slab is the 19" screen, the grey tube the tripod leg.
