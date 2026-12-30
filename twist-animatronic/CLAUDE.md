# Notes for working on the Twist animatronic

**Read `STATUS.md` first for where things are, and `docs/FIXES.md` for problems found while building.** `print/scad/` full plate is out of date: do not print it.

Written from the user's earlier chats. Update it when something changes. Anything marked "unknown" has not been told to me.

## Printer and materials

- Printer: Artillery Sidewinder X1, 300 x 300 mm bed, direct drive, running Klipper.
- Hot end tops out at 240 C (stock). Bed is glass, so use glue stick with PETG and let it cool before removing parts.
- Material: PETG. Slicer used so far: PrusaSlicer, profile at `print/scad/artillery_x1_PETG.ini`.
- G-code for Klipper: use `gcode_flavor = klipper`. The user's own start macro name (for example `PRINT_START`) is unknown, so the profile uses plain G-code that Klipper accepts. Ask before assuming macro names.
- The user has already started printing the main parts, so do not redesign existing parts without asking and offering an add-on set. They find sorting AliExpress listings painful, so give exact search words and counts (see `docs/FASTENERS.md`).
- The user prefers everything on one plate where it fits. No time limit per plate any more (30 Dec). The user likes the lighter box profile (`print/ebox/artillery_x1_PETG_box.ini`: 3 walls, 15 % infill) for parts that don't need to be rigid. The main rig was sliced into plates under 12 hours each (`print/gcode/PLATES.md`, zip of G-code in `print/`), using `print/slice_all.py` (its default profile is `print/artillery_x1_PETG_parts.ini`). It leaves out `print/printed.json`. Raw G-code is not committed because it is about 150 MB.
- The printer chat session keeps the accurate print ledger at `~/twist-gcode-work2/PRINT_LOG.md` on the user's computer. Check it before changing `printed.json`. As of 27 Dec every V3 part is printed (MEGA to MEGA8 plates), plus 7 spare knuckles. New parts get their code plus n (L2n, L3n, L4n, L9n cup, L10n lid in `print/strong/`). One A3 printed weak and is being reprinted there. Do not change printed parts without asking: the twist_servo_mount was printed with its outer slots open by 0.3 mm, which is fine.

## Where they are

- UK. Use pounds and UK retailers (Cool Components, The Pi Hut, Pimoroni, Kunkune, Amazon UK, eBay UK). Do not assume US sizes: 26.7 mm pipe is hard to find in the UK, so default to the 25 mm pipe parts.
- AliExpress prices I quoted were from memory and were unverified. The user says they are not seeing them. Ask what they see before relying on any.

## The project

- Twist is a hand puppet. The rig replaces the hand and goes in through the hole in his back. Puppet measurements are unknown (head width and depth, neck opening, back-hole size and height).
- Current design is version 3 (see `docs/CHANGES_v3.md`): lean on a pole, entry pipe at 30 deg with a counterweight, arms on a fixed plate, body twist turns only a beam via a GT2 belt (40T:72T), pull units clamped on the pole. All docs, the manual PDF, the STEP and the board templates (`cad/boards.py`, `docs/boards/`) are V3 as of 27 Dec. FASTENERS counts come from the steps in `cad/manual.py`. Version 1 is at commit `ba3692b`.
- The user has a 10 m reel of 6 mm GT2 PU steel-core belt (keep belt use short), a bearing for under the pole end (type unknown, holder not drawn), and plans 25 mm PVC electrical conduit for the pipes.
- The user likes to see renders before tests are run; run the long collision sweep only once a layout is agreed.
- User wants it cheap: scrap motors and parts welcome (noise is fine), timber and pipe over printing, and printed replacements for cheap hardware (M5 washers, knobs, standoffs, sheath clips, GT2 pulleys). No speaker mount in the small-parts set.
- Scrap source being considered: a lot of three stage moving heads (two Equinox Fusion 100 Spot style, one Chauvet Intimidator), a Chauvet Funfetti Shot and an ADJ Entour Faze fog machine for about 60 to 80 pounds. Unknown whether it was bought, whether it works, and what motors are inside. Ask for motor photos and labels (size, shaft, wire count) before designing a stepper version.
- What the user actually has (Dec 2026): 11 MG996R, a 30 kg servo (forward lean), a 25 kg servo (side lean), an ESP32-DevKitC-32 (ESP-WROOM-32, CH340C, classic ESP32 with 16 PWM channels), and a 2-wire DC motor from a desk printer (so not a stepper). No A4988. That covers all 13 axes. A 35 kg servo I wrongly had them order is on the way and not needed. I miscounted servos once: count before telling them to buy. Firmware for that is in `esp32/`: since 28 Dec it drives the servos through a PCA9685 board (I2C on GPIO 21/22, channel map in `esp32/config.json` and `cad/electronics.py`). A lean_roll lock spacer is not drawn yet.
- Servo stack planned originally: 11 MG996R 180 degree and 2 DS3218 for the body lean. A stepper version was discussed but not drawn. If drawn, keep the two DS3218 on the lean.
- Power: the salvaged supply is a Canon printer module, 24 V 0.75 A: no good for the servos. Decided 29 Dec: 5 V from an old PC (ATX) supply the user will salvage. Red through a 10 A fuse into two 5-way Wagos (or choc block), which feed the servo board and the two lean servos directly (their red and brown cut into the Wagos, orange still on the board). Switch on the green wire. Purple standby feeds the ESP32's USB-C. The user's PCA9685 is a clone with reverse-polarity protection, its 1000 uF 10 V capacitor fitted, pins soldered, V+ 6 V max. They also own a 20 A buck converter (two adjusters, likely CV and CC), and a spare Xbox Series X (I said sell it rather than strip it if it works). The ALITOVE and Velainwom bricks are unavailable on Amazon now.

## Electronics box

- Being designed in 3D Builds (Claude Build): https://claude.ai/artifact/TXVJYih5Xzv1eemPpQ9uW3. The spec is `docs/EBOX_BRIEF.md`. `cad/ebox.py` is the rejected first draft.
- The user's ESP32 is a bare NodeMCU-32S style board (pins down, USB-C, no mounting holes, about 48.5 x 25.5 mm), not a screw-terminal breakout. `cad/electronics.py` and the manual's wiring pages still show the breakout: update them once the box is agreed.
- Power plugs in: two Molex tails (yellow terminal pulled out), a keyed STANDBY plug for green and purple (servo-extension male end, brown pin snipped, printed collar on the PSU 2-way; purple > brown > red middle pin), four 5-way Wagos.

## How the user likes answers

- Short and plain. Tables for lists. Say what was and wasn't verified. Mark guesses as guesses.
