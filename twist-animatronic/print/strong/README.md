# Stronger lean parts and counterweight

Print these before fitting the 35 kg servos. They bolt in place of the originals. PETG, Artillery Sidewinder X1 on Klipper.

| Plate | Parts | Time | Filament |
|---|---|---|---|
| `plate_1_lean_yokes` | L3 side-lean yoke, L4 forward-lean yoke | 11 h 12 min | 150 g |
| `plate_2_lean_bracket_and_weight_lid` | L2 lean bracket, counterweight lid | 6 h 53 min | 74 g |
| `plate_3_counterweight_cup` | Counterweight cup | 9 h 5 min | 119 g |

Unzip the G-code before printing.

- **Keep the lean parts solid.** 8 walls, 100% infill, same way up as on the plate. At 60% infill the bracket drops below target.
- Only the lean bracket needs replacing. The two L2 brackets in the arms can stay.
- The parts have no codes on them. The new yokes have one thicker arm. Mark them with a pen.
- Yoke horn screws become M3 x 12. Check they don't bottom out in the servo horn.
- The four carriage bolts become M4 x 16.
- Fit the counterweight's locking screw through the collar into the pipe, so it doesn't rely on the clamp alone.
- Don't fill the cup to 0.85 kg. That was for an earlier body shape and needs working out again.

## Estimated safety factor with a stalled 35 kg servo (3.43 Nm)

| Part | Original | Stronger |
|---|---|---|
| L3 | 0.19 | 4.1 |
| L4 | 0.67 | 3.0 |
| L2 | 1.29 | 3.25 |

Target was 3. These are calculations, not load tests. Have someone qualified check the lean parts and counterweight before using the rig around people.
