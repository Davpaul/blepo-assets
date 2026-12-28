# Where we are (28 December 2026)

## Lean parts: reprint three before using 35 kg servos

The user has 2 x 35 kg servos for the two lean joints, so no side-lean lock is needed. A strength estimate with a stalled 35 kg servo (3.43 Nm) found the printed parts too weak. Target was a safety factor of 3, or 2 for the pole.

| Part | As printed | Stronger version |
|---|---|---|
| L3 roll_yoke | 0.19 | 4.1 |
| L4 pitch_yoke | 0.67 | 3.0 |
| L2 bracket_L (the lean one only) | 1.29 | 3.25 |
| PVC pole, grabbed at the top | 1.7 | not changed. A timber dowel inside should stiffen it |

- The stronger parts are drop-in. They must be printed at 8 walls and 100% infill.
- Screw changes: M3 x 12 horn screws on L3 and L4 (check they don't bottom out), M4 x 16 carriage bolts.
- These are estimates. Nothing has been load tested.
- The new STLs and G-code were sent to the user in chat and are **not in this repo yet**.

## Counterweight

A clamp-on cup with a lid is drawn and sliced. The amount of weight needs working out again once the test puppet's shape is settled.

## Test puppet

A light printed shell to test the rig before the real puppet. It is still an outside shape only, with no clips or print files.

- Agreed so far: floating look, two counter-rotating bands above a glowing ball, one motor between them, and an armour-style collar with overlapping plates.
- Eyes: small LCDs in swappable holders. Sizes are guesses until the screens are bought.
- Waiting on the user: neck and body changes.
- Keep both leans within 18 degrees with this shell.

## In progress

- Making every joint move in the 3D model, arms included.
- A route for the five PTFE tubes and the cables through the test puppet. The first shape left no room for them.

## Still to do

- Arm limits in the firmware, so the hands and rods can't hit the head.
- Holder for the bearing under the pole end (bearing type unknown).
- `lean_roll` needs a pin in `esp32/config.json`. Set `range_deg` to 270 if the 35 kg servos are the 270 degree type.
- The small parts plate in `print/scad/` is out of date. Only 12 M5 washers are needed.
