# What changed in version 3

Version 3 is the layout from the renders on 19 December 2026:

- The lean sits on top of a pole. The entry pipe rises 30 degrees into Twist's back, with a counterweight on its back end.
- The arm units stand on posts on a fixed plate. They don't twist or lean with the body.
- Body twist turns only a plywood beam carrying the pole. It is driven by a GT2 belt.
- The three pull units clamp upright on the pole, so the sheaths run straight up to the lean.

All the docs, the picture manual, the STEP file and the board templates (`docs/boards/`) now describe version 3.

## Part codes

Every STL now has its code cut 0.6 mm into a face you can see: the top face where there's room, else an outside wall. The letter is the area of the rig and the number is the part. The plate list in `print/gcode/PLATES.md` shows the codes too.

| Code | Part | Code | Part |
|---|---|---|---|
| **B: base** | | **H: neck and head** | |
| B1 | tripod_foot | H1 | knuckle |
| B2 | twist_servo_mount | H2 | neck_leg |
| B3 | twist_pulley_servo | H3 | neck_fork |
| B4 | twist_pulley_turn | H4 | neck_cross |
| B5 | post_foot | H5 | neck_top |
| **L: lean and pole** | | H6 | head_frame2 |
| L1 | pole_cap | H7 | jaw_lever |
| L2 | bracket_L (also used in the arms) | H8 | paddle |
| L3 | roll_yoke | **A: arms** | |
| L4 | pitch_yoke | A1 | post_top |
| L5 | carriage | A2 | servo_base |
| L6 | pole_pull_mount | A3 | tilt_yoke |
| L7 | pull_unit | A4 | slide_stage |
| L8 | drum | A5 | rack_guide |
| **S: speaker and extras** | | A6 | rack |
| S1 | speaker_mount | A7 | pinion |
| S2 | accessory_mount (optional) | A8 | rod_cap |

The parts you printed before the codes were added don't have them. Mark those with a pen: H7 jaw_lever, L8 drums, H4 neck_cross, A8 rod_caps, H1 knuckles and H2 neck_leg. The small parts (washers, knobs, standoffs, sheath clips) are too small for a code.

## Parts you've already printed

From the printer chat's log, now in `print/printed.json`.

| Part | Printed | Still used? |
|---|---|---|
| jaw_lever | 1 | Yes, unchanged |
| drum | 3 | Yes, unchanged |
| neck_cross | 1 | Yes, unchanged |
| rod_cap | 2 | Yes, unchanged |
| neck_leg | 1 | Yes, unchanged |
| servo_base | 2 | Yes, unchanged |
| bracket_L | 2 | Yes, 1 more to print |
| knuckle | 9 | 2 are needed (neck and speaker). 7 spare, about 315 g |

## Parts that changed

| Part | Qty | What changed |
|---|---|---|
| carriage | 1 | Holds the entry pipe at 30 degrees, front end up. The bore is 13 mm higher so the clamp clears the yoke. Prints with a little support under the tilted clamp. |

## New parts

| Part | Qty | Where it goes |
|---|---|---|
| post_foot | 3 | Stands the pole and the two arm posts on the plates. 4 wood screws and 1 M5 pinch bolt each. |
| post_top | 2 | Caps each arm post with a toothed boss. The arm unit bolts on as it did on a knuckle. |
| pole_cap | 1 | Top of the pole. The lean stack's bracket_L screws onto it. |
| pole_pull_mount | 1 | Clamps on the pole and holds the three pull units upright. About 11.5 hours on its own. |
| twist_servo_mount | 1 | Holds the twist servo on the fixed plate. Slotted holes so you can slide it to tension the belt. Plate widened 2 mm each side on 27 Dec so the slots don't break through the ends. |
| twist_pulley_servo | 1 | 40-tooth GT2 pulley on the twist servo horn. |
| twist_pulley_turn | 1 | 72-tooth GT2 pulley on the turning beam. Both belt ends clamp in its back slots. |
| tripod_foot | 1 | Under the fixed plate. Holds the 1/4-20 tripod nut and the M8 pivot nut. |

Print the small pulley first and check it on your belt. The tooth shape matches the 20-tooth pulley in the small parts set.

## Parts no longer needed

| Part | Why |
|---|---|
| tripod_base | The twist servo moved up onto the plate. Replaced by tripod_foot. |
| yaw_hub | The servo no longer turns the turntable directly. |
| pipe_saddle x2 | The boom and mast are gone. |
| 8 of the 10 knuckles | The boom, mast and outrigger are gone. |

## Unchanged and still to print

bracket_L x3, roll_yoke, pitch_yoke, tilt_yoke x2, neck_fork, neck_top, head_frame2, paddle x2, pull_unit x3, servo_base x2, slide_stage x2, rack_guide x2, rack x2, pinion x2, speaker_mount.

## Hardware changes (on top of the version 2 list)

| Add or drop | What | For |
|---|---|---|
| Add | M8 x 100 bolt, M8 nut, 2 large M8 washers | Turntable pivot through the beam, lazy susan and plate |
| Add | About 40 cm of your 6 mm GT2 belt | Body twist |
| Add | 25 mm PVC electrical conduit, one 2 m length | Pole 22 cm, arm posts 2 x 22 cm, entry pipe 48 cm |
| Add | About 0.6 kg of steel nuts or washers | Counterweight on the back of the entry pipe (the clamp cup isn't drawn yet) |
| Add | Your bearing | Under the pole end of the beam. The gap is 8.5 mm. The holder isn't drawn yet. |
| Change | Wood screws: 32 x 3.5 x 12 and 20 x 3.5 x 16 | See FASTENERS.md for where each goes |
| Change | M5 x 25 pinch bolts: 12 needed instead of 14 | Knuckles 2, carriage 2, post feet 3, post tops 2, pole cap 1, pole mount 2 |
| Drop | M6 x 50 bolts | No knuckle pairs left |
| Drop | The M3 screws for yaw_hub and the 3.5 x 20 screws | Part gone |
| Add | One M3 x 20 | Belt clamp in the big pulley |

## Limits from testing

| Joint | Old limit | New limit | Why |
|---|---|---|---|
| Body twist | +-80 | +-48 | At 60 degrees the pole and pull units hit the fixed arm posts. The firmware `gear` is now 1.8 for the belt. |
| Arm piston (both) | -70 to +90 mm | -40 to +90 mm | Below -40 the rack hits its own guide. |
| Lean | +-22 | +-22 | No collisions with the angled carriage. |

**Collision sweep (63,001 poses):**

- **Covered:** body twist at 5 angles across +-48, lean across +-22 both ways, head and jaw at their limits, and every arm at its pan, tilt and piston limits.
- **Clear:** no mechanical part touches another. The pole, pull units, beam and pulleys never reach the fixed arm posts, twist servo or speaker. The lean and the angled carriage are clear through their whole range.
- **Remaining hits:** all involve an arm rod or rack reaching Twist's head, the lean stack or the other arm, mostly when an arm swings inward across the body (637 of the 823 sampled hits). In the model the rods are 200 mm straight up, but in reality each rod ends at Twist's wrist. That's a software job: the firmware will check each move before it makes it.
- **Ignored by design:** the drawn belt sitting in the pulley teeth.

Full results are in `cad/collisions_latest.txt`.
