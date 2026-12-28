# Stronger lean parts, counterweight and A3 reprint

Print these before fitting the 35 kg servos. They bolt in place of the originals. PETG, Artillery Sidewinder X1 on Klipper.

| Plate | Parts | Time | Filament |
|---|---|---|---|
| `plate_1_lean_yokes` | L3n side-lean yoke, L4n forward-lean yoke | 11 h 13 min | 150 g |
| `plate_2_lean_bracket_lid_A3` | L2n lean bracket, L10n counterweight lid, A3 tilt yoke (reprint) | 9 h 52 min | 104 g |
| `plate_3_counterweight_cup` | L9n counterweight cup | 9 h 3 min | 119 g |

## Codes

The new parts have their code cut in, with **n** for new, so you can tell them from the first prints.

| Code | Part | Replaces |
|---|---|---|
| L2n | Lean bracket (on the pole cap) | The L2 on the pole cap. The two arm L2s stay |
| L3n | Side-lean yoke | L3 |
| L4n | Forward-lean yoke | L4 |
| L9n | Counterweight cup (code on the outside wall) | New |
| L10n | Counterweight lid | New |
| A3 | Arm tilt yoke, a straight reprint | **One of the two A3s printed weak and rough.** Bin that one. Same shape, but printed solid this time (8 walls, 100% infill) |

Unzip the G-code before printing.

- **Keep the lean parts solid.** 8 walls, 100% infill, same way up as on the plate. At 60% infill the bracket drops below target.
- Only the lean bracket needs replacing. The two L2 brackets in the arms can stay.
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
