# Where we are (28 December 2026)

## Ready to print

Three plates in `print/strong/`: stronger lean parts (L2n, L3n, L4n), the counterweight (L9n cup, L10n lid) and a reprint of one A3 tilt yoke. See the README there for settings and screws.

- One of the two printed A3 tilt yokes is weak and printed badly. It's reprinted solid on plate 2. Bin the bad one once the new one is off the bed.

- Servos (28 Dec): 11 MG996R, a 30 kg (forward lean) and a 25 kg (side lean). A 35 kg is on order that isn't needed: the user may cancel it. The strong lean parts in print/strong were sized for 35 kg, so they have margin.
- The PVC pole is still under target if someone grabs it (1.7 against 2). A snug timber dowel inside should stiffen it.
- The small parts plate in `print/scad/` is out of date. Only 12 M5 washers are needed, printed or bought.

- **L6 pinch bolts (30 Dec):** the M5 x 25 can't get past the side pads (the bolt path clips the pad corner by 0.8 to 2.5 mm). Printed fix: file a notch 3 mm deep into the tilt pad's corner at each bolt, bolt in from that side (`docs/L6_pinch_fix.png`). Not fixed in the CAD yet: an L6n would need asking.

- **Manual pictures of L2n, L3n, L4n (30 Dec):** the step renders still show the original L2, L3, L4 shapes. The strong parts exist only as STLs in `print/strong/stl/` (no CAD source), so they aren't in the model. Washer and screw lengths worked out from the CAD for the lean pivots are for the old shapes: check by eye (bolt end level with the nyloc, clear of the servo). Strong notes say M3 x 12 horn screws on L3n and L4n.

- **H5 tilt pin clash (30 Dec):** the two front/back line posts on `neck_top` sit 6.5 mm outside the tabs, right on the tilt pin's line, so the M3 x 35 can't go in. Fix on the printed part: cut 12 mm off the bottom of both posts (`docs/H5_tilt_pin_fix.png`). Fixed in CAD as H5n (`print/fixes/`, also 3.5 mm line holes and shorter side posts) after the first H5 broke. Also: the manual must say bolt H5 to the horn before it goes over the cube (`docs/neck_top_screws.png`).

- **Fixes list (30 Dec):** every build problem found so far, and whether it's fixed in CAD, is in `docs/FIXES.md`. Fixed in CAD and re-exported (STLs, STEP, manual): L6n, H3n, H5n, H6n, H7n, L8n. Still open: lead slots in L2n/L3n (no CAD source for the strong parts), strong parts missing from the model and manual pictures, wiring pages for the box.

## Not ready

The test puppet in `test-puppet/` is an outside shape only.

- Agreed: floating look, two counter-rotating bands above a glowing ball driven by one motor, and an armour collar with overlapping plates.
- Done: every driven joint moves in the 3D model, the pull tubes have a route, and there are twelve acted emotions.
- Suggested and waiting for a yes: pull the top guard in to follow the jaw, hide more black at the neck, widen the shoulders, and fix the mouth tube loop and wire route at the same time.
- After that: clips, ribs, splits, print plates, and the counterweight amount.

## Decisions

- No breathing or idle movement while he talks.
- Build with the MG996R servos first and hear how loud they are.

## Idea: quieter motors

NEMA 17 steppers on TMC2208 or TMC2209 drivers for nod, tilt, mouth and body twist. They need new mounts and drums, a 12 to 24 V supply and firmware changes. Not started, and not decided.

## Still to do

- **Firmware:** arm limits so hands and rods can't hit the head, arms swing out before a side lean, 18 degree lean limits for the test puppet, and playing the emotion files.
- **Manual (30 Dec):** the PDF now shows the electronics box (W1 to W7, steps 2 and 3): Molex tails, keyed standby plug, USB-C loop, PSU clamps. The per-servo "wire it" pages still draw each lead to the old on-plate board spot. `cad/electronics.py` and `docs/WIRING.md` still describe the old plate layout.
- **Electronics:** now a PCA9685 servo board (28 Dec). Firmware, manual (pages W1 to W5) and WIRING.md updated. `lean_roll` is on channel 2. Set `range_deg` to 270 if the lean servos are the 270 degree type.
- **Hardware:** holder for the bearing under the pole end (bearing type unknown).
- **Measure:** the real Twist (height, back hole height and width, inside of the head) before cutting pipe for him, and the eye screens once bought.

Nothing here has been tested on the real rig.

## 31 Dec: servo fit fixes

- Strong lean parts L2n, L3n, L4n are now in the CAD (`cad/strong.py`, ported from the other chat's script), in the assembly, STEP, manual and `print/stl/`. Checked: no clashes across lean roll and pitch -22 to 22.
- Every servo cage: pocket clearance 0.5 mm (was 0.3) and a 7 x 3 mm lead channel in the floor (`docs/lead_channels.png`). Fixes the 25 kg servo in L2n and the twist servo in B2 going in tight. Checked: channels open end to end.
- Every pinch bolt checked with a bolt head swept along it: only L6 was blocked (fixed as L6n).
- L4n in `print/stl/` has no code cut in (no flat spot found). The copy in `print/strong/stl/` has it and is the same shape.

### Electronics box tray refit (31 Dec)

The user built the box and found fit problems. Only the tray is reprinted (lid and collar already printed). See `print/ebox/README.md` and `docs/ebox_refit.png`. Servo board mirrored to match the real one and moved left, USB-C breakout turned, ESP32 back 6 mm, STANDBY now two single male DuPonts, PSU IN windows 21.5 wide, fuse cradle removed, OFF/ON labels. Fuse size and USB-C pad order are still guesses.
