# Assembly (version 3)

Allow a weekend once the parts are printed. The picture manual, [Twist_assembly_manual.pdf](Twist_assembly_manual.pdf), shows the same steps one per page.

**Tools:** 2, 2.5, 3 and 4 mm hex keys. 7, 8, 10 and 13 mm spanners. A drill with 2.5 mm and 8.5 mm bits. A jigsaw for the beam, a hacksaw for the conduit, a soldering iron and a multimeter.

Three habits that save grief:

- **Centre every servo before fitting its horn.** Wire the ESP32 first (stage 9), press **Home** on its panel and leave the servos powered while you fit horns. Each joint is then built in its middle position.
- **Take the rubber grommets off the servo ears.** The screws go straight through the ears into the printed cage for a rigid mount.
- **Don't overtighten pivots.** The M5 pivot bolts are hinges. Snug, then back off a quarter turn. The nyloc nut keeps them there.

The part codes (B1, L6 and so on) are cut into each part. [CHANGES_v3.md](CHANGES_v3.md) has the full list.

## How a joint goes together

Every moving joint is the same idea, so learn it once.

A servo sits in a printed **cage**, held by four 4.2 x 16 self-tapping screws through its ears into the plastic. No nuts. A **yoke** straddles the cage. One arm of the yoke bolts to the servo's disc horn with four M3 x 8. The other arm pivots on an M5 x 16 bolt into an M5 nyloc nut trapped in the back of the cage.

1. Press the M5 nyloc nut into the hex pocket inside the back of the cage, nylon end facing the servo.
2. Drop the servo in and fit its four self-tapping screws. Snug is enough. Crank them and the plastic strips.
3. Push the disc horn onto the spline (servo centred) and fit the horn's centre screw.
4. Spring the yoke over. On the pivot side put one M5 washer between yoke and cage and two under the bolt head, then fit the M5 x 16.
5. Fit the four M3 screws through the yoke's slots into the horn.

## Stage 1: Cut and drill the boards

Two pieces of 12 mm plywood, both from one 400 x 700 mm sheet.

| Board | Size | Template |
|---|---|---|
| Fixed plate | 380 x 370 mm rectangle | [fixed_plate_full_size.pdf](boards/fixed_plate_full_size.pdf) |
| Turning beam | 160 mm disc with an 80 mm wide strip, 284 mm long overall | [turning_beam_full_size.pdf](boards/turning_beam_full_size.pdf) |

1. Print [board_templates_A4_tiled.pdf](boards/board_templates_A4_tiled.pdf) at 100% (actual size, no "fit to page"). Measure the 50 mm bar with a ruler. If it's off, your printer scaled it.
2. Tape the pages together on the grey overlap edges and stick them to the ply.
3. Cut the beam out with a jigsaw.
4. Drill 8.5 mm through the pivot crosses, and 2.5 mm pilot holes 10 mm deep at the small red crosses.
5. The lazy susan and the ESP32 are drawn as outlines only. Drill those to suit the ones you have.

The DXF files in the same folder are for a laser or CNC.

## Stage 2: Base and body twist

![base](img/base.png)

1. Press the 1/4"-20 nut into the bottom of `tripod_foot` (B1) and an M8 nut into the pocket on top. Screw the foot under the fixed plate with four 3.5 x 16, centred on the pivot hole.
2. Twist servo into `twist_servo_mount` (B2), shaft up, four self-tapping screws. Screw the mount to the plate, front right, with four 3.5 x 12 in the middle of the slots.
3. Servo centred. Disc horn on, then `twist_pulley_servo` (B3, 40 teeth) on the horn with four M3 x 12.
4. Lazy susan on the plate, centred on the pivot hole, with 3.5 x 12 screws.
5. `twist_pulley_turn` (B4, 72 teeth) on the beam over its pivot hole, four 3.5 x 12.
6. Sit the beam on the lazy susan, pole end toward the back. Push the M8 x 100 down through a large washer, the pulley, the beam, the lazy susan and the plate, into the nut in the foot. Snug it, then check the beam still turns freely. Screw the bearing's top ring to the beam.
7. Cut about 40 cm of your 6 mm GT2 belt. Wrap it round both pulleys, teeth in. Push both ends into the two slots at the back of the big pulley and clamp them with an M3 x 20 across the slots. The twist never turns far enough to reach the ends.
8. Loosen the servo mount, slide it outward until the belt twangs when plucked, and tighten it.
9. **Your bearing under the pole end.** The beam's back end needs support on the plate. The gap between plate and beam is 8.5 mm. The holder isn't drawn yet, because I don't know your bearing's size. Tell me and I'll draw it.

Twist range is ±48° at the body. The belt gives 1.8 servo degrees per body degree, which the firmware handles (`gear` 1.8).

## Stage 3: Pole

![pole](img/pole.png)

Cut the 25 mm PVC electrical conduit with a hacksaw. Square the ends with a file.

| Pipe | Length |
|---|---|
| Pole | 22 cm |
| Arm posts | 2 x 22 cm |
| Entry pipe | 48 cm |

1. Screw a `post_foot` (B5) on the beam's pole end, four 3.5 x 16. Push the pole in and nip its M5 x 25 pinch bolt.
2. Slide `pole_pull_mount` (L6) down the pole onto the foot. Two M5 x 25 pinch bolts. The jaw pad faces the back.
3. `pole_cap` (L1) on top, flat face forward and level. One M5 x 25 pinch bolt.

## Stage 4: Body lean

1. Screw a `bracket_L` (L2) to the pole cap with four 3.5 x 16. Fit the side-lean servo, shaft pointing forward.
   **No side-lean servo yet?** Build the joint anyway and zip-tie the roll yoke to the cage so it can't swing. The firmware ignores a joint with no pin.
2. Build the joint with a `roll_yoke` (L3) over it. Fit the 25 kg servo in the cage on top of the roll yoke for forward lean.
3. Press four M4 nuts into the pockets under the top plate of the `pitch_yoke` (L4), then build that joint over the 25 kg servo.
4. Bolt the `carriage` (L5) on top with four M4 x 12. The angled clamp points forward and up.

## Stage 5: Entry pipe and counterweight

1. Slide the entry pipe through the carriage. It rises 30° into the hole in Twist's back. Two M5 x 25 pinch bolts, finger tight for now.
2. Put about 0.6 kg of steel on the back end: a bag of nuts or a stack of washers, taped or cable-tied. **The counterweight cup isn't drawn yet.**
3. One knuckle (H1) on the front end, M5 x 25 pinch bolt. Bolt `neck_leg` (H2) to it with an M6 x 35, nut in the hex pocket on the outside of the leg.

Balance it later, at stage 11, with the puppet on.

## Stage 6: Neck, head and jaw

![head](img/head.png)

The head carries one servo. A small two-way joint lets it nod and tilt, four lines pull it, and the servo above the joint twists it.

1. Press two M4 nuts into the pockets under the tab of `neck_leg`. Sit `neck_fork` (H3) on the tab and fix it with two M4 x 16 from above.
2. Drop `neck_cross` (H4) into the fork, low hole side to side. Push a 40 mm M3 pin through fork and cross, add a nyloc nut, snug it and back off a quarter turn. This is the nod pin.
3. Head-twist servo into the cage of `head_frame2` (H6), pushed in from below with its shaft pointing down. Fit a disc horn (servo centred).
4. Bolt `neck_top` (H5) to that horn from underneath with four M3 x 6, posts pointing down.
5. Lower `neck_top` over the cross so its tabs straddle it front and back. Push a 35 mm M3 pin through front to back. This is the tilt pin.
6. Hold `jaw_lever` (H7) under the front of `head_frame2`, cheeks outside the hinge block, lever on the same side as the small sheath block. A 45 mm M3 pin through as the hinge, nyloc nut, leave it free.
7. Bolt one `paddle` (H8) under the front of `head_frame2` and one on top of the jaw's tongue, two M4 x 16 each through the long slot, plain M4 nut and a dab of thread lock.

The head should now flop freely in every direction and the jaw should swing. If anything binds, loosen that pin a touch.

Size inside the puppet: 65 mm across at the neck joint, 41 mm across at the head (the paddles are 56), about 115 mm from the bottom of the fork to the top of the twist servo.

## Stage 7: Pull units and lines

![pull unit](img/pull_unit.png)

Do this once the ESP32 is wired, so you can centre the servos.

**Pull units.** Screw the three `pull_unit` parts (L7) to the pads of the pole mount, sheath sockets pointing up, four 3.5 x 12 each. Nod on the left pad, tilt on the right, jaw at the back. Drop a servo in each. With the servos at centre, fit a horn and bolt a `drum` (L8) to it with four M3 x 12, the slot in the drum's rim pointing away from the sockets.

**Sheaths.** Cut five lengths of PTFE tube with a sharp blade, square ends. Run each from its pull-unit socket up the pole, past the lean stack, along the entry pipe to the neck:

| Line | From | To |
|---|---|---|
| Nod, front | Nod unit, either socket | Front socket under `neck_fork` |
| Nod, back | Nod unit, other socket | Back socket |
| Tilt, left | Tilt unit | Left socket |
| Tilt, right | Tilt unit | Right socket |
| Jaw | Jaw unit, either socket | Block on the side of `head_frame2` |

The pull units twist with the pole but don't lean, so leave each sheath a loose loop where it passes the lean stack. A tight sheath shortens when the body leans and twitches the head about 1 to 3°. The jaw sheath needs a second loop at the neck, because the head turns 80° each way above it. Hold the sheaths to the pipes with the printed `sheath_clip` parts, snug but not crushing.

**Neck lines.** For each of the four:

1. Tie a fat knot (a doubled figure-eight) in the end of the braided line and add a drop of superglue.
2. Thread the other end down through the hole in the top of `neck_top` so the knot seats in its recess, down the post, into the hole in `neck_fork` below it, and on through the sheath to the pull unit.
3. At the drum, lay the line in the groove, round the back, up through the slot in the rim.

With the head held level and the servo at centre, pull both lines of a pair snug and trap them together under an M3 x 8 and washer in the drum's small hole. Snug means no slack, not guitar-string tight.

**Jaw line.** Knot the line through the small hole in the tip of the jaw lever, run it back through the sheath block and sheath to the jaw unit, and clamp it on the drum with the mouth shut and the servo at centre. Loop a rubber band from the lever's larger hole forward to the peg on the side of `head_frame2`. The band opens the mouth, the line closes it.

## Stage 8: Arm units (build two)

![arm unit](img/arm_unit.png)

The arms stand on the fixed plate. They don't twist or lean with the body.

1. Screw a `post_foot` to the plate at each arm position, four 3.5 x 16. Push in a 22 cm post and nip the pinch bolt.
2. `post_top` (A1) on each post, M5 x 25 pinch bolt. Turn it so its toothed boss sits on the side the template shows.
3. Pan servo into `servo_base` (A2). Horn on. Bolt the base to the post top with an M6 x 30 from underneath and an M6 nut.
4. `bracket_L` onto that horn (M3 x 6 from inside), tilt servo into it.
5. `tilt_yoke` (A3, four M4 nuts in first) over the tilt servo.
6. Bolt `slide_stage` (A4) on top with four M4 x 10. Two go in through the floor of the cage, two through the access holes in the shelf.
7. Piston servo into the stage, shaft up. Horn on, then `pinion` (A7) on the horn with four M3 x 12.
8. Slide two M4 nuts into the slots at the back of `rack_guide` (A5) and bolt it to the shelf from below with two M4 x 16.
9. Slide the `rack` (A6) into the guide from the front, teeth meshing with the pinion at about the middle. Fit an M3 x 16 and nut through the hole in the tail as an end stop. A dab of silicone grease in the guide helps.
10. Twist's arm rod lies in the V on the rack's front pad. `rod_cap` (A8) and two M3 x 16 clamp it. Rods from 2 to 8 mm fit.

You have servos for one piston at the moment. Build the right arm's piston anyway: the joint stays where it is until you add a servo.

## Stage 9: Speaker and electronics

1. A knuckle on the left arm post at about 15 cm, M5 x 25 pinch bolt. `speaker_mount` (S1) on its teeth with an M6 x 30 and nut. Screw the speaker to the cradle through the diagonal slots.
2. The ESP32 goes on the fixed plate, front left. The DevKitC has no mounting holes, so plug it into a screw-terminal breakout board and screw that down.
3. Wire it per [WIRING.md](WIRING.md), then install the firmware per [esp32/README.md](../esp32/README.md).

Leave the servo leads a loose loop across the turntable so the body can turn 48° each way without tugging them.

## Stage 10: Calibrate

Open the ESP32's panel and expand **Calibration**.

1. With every slider at 0, each joint should sit square. If one is a little off, nudge its "centre us" value (10 us is about 1°) until it is. Bigger errors: lift the horn off and move it one spline tooth, or for the cable joints re-clamp the lines.
2. Move each slider. If a joint goes the wrong way, tick **invert**. For nod and tilt you can also swap the two sheaths at the pull unit.
3. Check the head with the twist at 0 first: `head_pitch` should nod and `head_roll` should tilt. Then turn the head and nod again. The firmware blends the nod and tilt lines so the head still nods toward wherever it faces. If it nods sideways when turned, one of the three head joints needs **invert**.
4. Cable joints and the body twist have a `gear` number in `config.json`: servo degrees per joint degree. If a joint only reaches 20° when you ask for 28°, raise its `gear` in proportion.
5. Set the jaw: find where Twist's mouth is just shut and a natural wide-open with the jaw slider.
6. Press **Save calibration**.

The limits in `config.json` come from the collision sweep. Narrow them if the puppet's fabric binds earlier. Widen them only after checking by hand. The arms can still reach Twist's head when they swing inward, so try big arm moves slowly the first time.

## Stage 11: Dress the puppet

1. Feed the head in through the hole in Twist's back, paddles first, and up into the mouth: upper paddle above the top mouth plate where fingers go, lower paddle under the bottom plate where the thumb goes.
2. Loop a velcro strap or elastic through the paddles' side slots and round each mouth plate.
3. Line the jaw hinge up with his mouth hinge: slide the paddles in their slots, slide the entry pipe in the carriage, step the neck knuckle.
4. Balance: with the servos relaxed, slide the counterweight (or the entry pipe) until the lean stays put on its own. The lean servos then run cool.
5. Clamp the arm rods. Turn each post top on its post to choose where "rest" aims.
6. When it all sits right, tighten everything.

To take Twist off: undo the two straps and the rod clamps and lift him forward off the paddles. Nothing needs reprinting for another puppet unless its mouth wants wider or narrower paddles.

## Using it

- **Sliders** move each joint. Moves are eased and speed-limited so nothing snaps.
- **Poses** recall saved positions. Set the sliders, type a name, save.
- **Idle** gives him breathing and small glances so he never looks switched off.
- **Relax** cuts the servo drive so you can pose him by hand or carry the rig.
- **Speech and lip sync** aren't on the ESP32 yet. The Raspberry Pi version in `software/` has them.
