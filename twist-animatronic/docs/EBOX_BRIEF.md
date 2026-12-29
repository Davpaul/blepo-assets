# Electronics box: design brief

For Claude Build (3D Builds) or any Claude session. It replaces the first draft in `cad/ebox.py` (commit 8444f85), which the user rejected: too tall, cramped, and the wires jumped through parts.

## The job

One printed box holding all of Twist's electronics, neat enough that a tired person can wire it without mistakes.

- **Low and wide**, not tall. Inside height only as much as the tallest thing needs (servo plugs on the board, about 28 mm).
- **A channel in the plastic for every wire**, from where it enters to where it ends. Wires lie flat in the channels. No wire jumps over or through a part. Each channel has a flat spot for a strip of electrical tape. Channels can run under the floor if they have to cross.
- **Room to work**: about 15 mm finger room round every Wago lever, plug and screw terminal.
- **Labels** for every hole, channel and board, raised or sunk 0.6 mm, at least 3.5 mm tall. They must read the right way round from where you look at them.
- **Lid** snaps on, with one M3 locking screw. Vent slots over the servo board. Heat inside is about 1 W, so vents are a precaution (estimate).
- **Screw tabs** to fix it to plywood with 3.5 x 16 wood screws. The user will choose where it goes, so the footprint is free. Keep it under about 200 x 140 mm if you can.
- The user mounts the PSU themselves, under the box. Its wires come up into the box through the floor.
- The user wants it simple and cheap. The fewest printed parts that do the job: tray and lid. No switch insert (the switch is confirmed rectangular).

## Printer

Artillery Sidewinder X1 (300 x 300 bed), PETG, 0.4 mm nozzle (guess), PrusaSlicer. Print without supports if possible. PETG wall at a snap-in switch hole: thin to about 1.6 mm so the switch clips grip.

## What goes in (sizes marked "guess" need a ruler before printing)

| Item | Size | Notes |
|---|---|---|
| ESP32 board (NodeMCU-32S style, ESP-WROOM-32, CH340, USB-C) | about 48.5 x 25.5 mm board, measured from a photo with a 50 mm bolt for scale (guess ±1 mm) | 2 rows of 19 male pins, 2.54 mm pitch, rows about 22.9 mm apart. Pins point down: 2.5 mm black plastic, then about 8.5 mm of pin. **No mounting holes.** USB-C at one short end, EN and BOOT buttons beside it on the top. Antenna at the far end (keep it clear of metal). **Pin names are printed on the underside.** Plan: hold it pins-up (upside down) in a clip holder so the jumpers push on from above and the names show. Its USB-C must line up with a hole in a wall |
| PCA9685 16-channel servo board, clone "V1246" | 62.5 x 25.4 mm, 4 corner holes on 55.8 x 18 mm, about 2.5 mm | 16 servo headers (3 rows x 16) stand up along one long edge: yellow PWM, red V+, black GND at the edge. Servo plugs on them stand about 14 mm tall. 2-way power screw terminal in the middle of the other long edge. 1000 uF capacitor (about 10 mm across, 13 mm tall) at one end. A **right-angle 6-pin header sticks out about 6 mm sideways at that same end**: GND, OE, SCL, SDA, VCC, V+. The other end has 6 empty holes |
| Wago 221-415 lever connectors x 3 (5-way) | 29.6 x 18.6 x 8.5 mm | One "join" (PSU reds plus fuse in), one +5 V, one GND. Holes take 0.2 to 4 mm² |
| Inline ATO blade fuse holder with cap, 10 A | guess 22 x 45 x 14 mm | On red pigtails. Stays inside, lid off to change it |
| Rocker switch, KCD1 style, 2-pin SPST | 21 x 15 mm bezel; panel hole usually 19 x 13 mm (guess: measure) | About 18 mm deep behind the panel, 2 spade tags. Works the PSU's green PS_ON wire, so it switches the servo power |
| USB-A female socket board with screw terminals (not bought yet) | guess 20 x 16 mm | Gets the PSU's purple standby 5 V and a black. A short USB-A to USB-C cable loops outside to the ESP32. **Put it right next to the ESP32's USB-C hole** |
| 4 female-female jumper wires | 2.54 mm housings 14 mm long | I2C between the boards |

## The ESP32's two buttons

EN (reset) and BOOT. Normally neither is needed: flashing over USB presses them for you. BOOT is only held if a flash fails to start, and EN restarts the board (unplugging does the same). So they don't need to be reachable with the lid on, but the holder should let the board lift out easily, or leave a way to poke them.

## Wires (netlist)

PSU (old PC ATX supply) wires come up through the floor. ATX wires are 18 AWG, about 2.3 mm across. The unused colours are cut at the PSU.

| From | To | Wire |
|---|---|---|
| PSU red x 3 (+5 V) | Join Wago | 18 AWG red |
| Join Wago | Fuse holder in | Fuse pigtail |
| Fuse holder out | +5 V Wago | Fuse pigtail |
| +5 V Wago | PCA9685 terminal V+ | Red, 18 AWG |
| PSU black x 2 | GND Wago | 18 AWG black |
| GND Wago | PCA9685 terminal GND | Black, 18 AWG |
| PSU green (PS_ON) | Switch tag 1 | Green |
| PSU black | Switch tag 2 | Black |
| PSU purple (5 V standby) | USB-A socket + | Purple |
| PSU black | USB-A socket - | Black |
| USB-A socket | ESP32 USB-C | Short cable, outside the box |
| ESP32 3V3 | PCA9685 VCC | Jumper |
| ESP32 GND | PCA9685 GND (6-pin header) | Jumper |
| ESP32 GPIO 21 | PCA9685 SDA | Jumper |
| ESP32 GPIO 22 | PCA9685 SCL | Jumper |
| Lean servos (2), red and brown cut 10 cm from the plug | +5 V Wago (2 reds), GND Wago (2 browns) | Servo wire, about 26 AWG. Come in through their own hole marked LEAN POWER. Their orange signal stays plugged on the board |
| 13 servo plugs | PCA9685 channels | Leads leave through a slot each, labelled |

ESP32 pins, from the USB end:

- Row A: 5V, CMD, SD3, SD2, 13, GND, 12, 14, 27, 26, 25, 33, 32, 35, 34, SVN, SVP, EN, 3V3
- Row B: CLK, SD0, SD1, 15, 2, 0, 4, 16, 17, 5, 18, 19, GND, 21, RX, TX, 22, 23, GND

So 3V3 is at the antenna end of row A. 21, 22 and GND are near the antenna end of row B.

## Servo channels (one exit slot each, labelled)

| Ch | Label | Ch | Label |
|---|---|---|---|
| 0 | TWIST | 8 | L PAN |
| 1 | FWD LEAN | 9 | L TILT |
| 2 | SIDE LEAN | 10 | L PISTON |
| 3 | HEAD TURN | 12 | R PAN |
| 4 | NOD | 13 | R TILT |
| 5 | TILT | 14 | R PISTON |
| 6 | JAW | 7, 11, 15 | spare |

## Outside of the box

- SERVOS ON / OFF switch, easy to reach.
- ESP32 USB-C hole (for the loop cable and for flashing), with the USB-A POWER socket beside it.
- Servo exits: 16 labelled slots in one wall, open at the top so the plugs drop in.
- LEAN POWER hole.
- PSU IN through the floor.

## Unknowns

- ESP32 exact size: from a photo.
- Fuse holder size, switch panel hole, USB-A board size: all guesses.
- Wago 221-413 not used: three 5-way instead.

## Repo pointers

- `CLAUDE.md` and `STATUS.md`: project notes.
- `docs/WIRING.md`: power plan.
- `esp32/config.json`: channel map.
- `cad/electronics.py`: old board models. These still show a screw-terminal ESP32 breakout, which the user doesn't have.

## Changes after the first brief (29 Dec)

- **The PSU unplugs.** Two short Molex tails in the box, cut from old fan leads (the end that plugs into the PSU). The PSU's own Molex leads plug into them. Each tail: red to the join Wago, one black to GND, yellow (12 V) cut off and taped, the other black taped. If the fan lead wire is thin, use three tails.
- Green and purple are cut out of the 24-pin and come in on one small 2-pin plug. Green goes to the switch, purple to the USB socket. Their blacks come from GND in the box.
- **Four Wagos (5-way):** join, +5 V, and two GND linked by a short black wire.
- **I2C wires** may be home-made from PC front-panel leads: female 2.54 mm plugs (single or 2-way, about 2.6 x 5.2 x 14 mm) at both ends, with a heat-shrunk join mid-wire (about 4 mm bump). They need finger room at both ends and a channel wide enough.
- Servo board's 6 sideways pins: GND to ESP32 GND, SCL to 22, SDA to 21, VCC to 3V3. **OE and V+ stay empty.** Label these on the box at both ends.

## Changes on 29 Dec, later

- PSU plugs in from outside: two Molex windows and a small 2-pin window in the front wall. Pegs fill the yellow 12 V hole.
- Fuse holder is a bare inline ATO socket (about 33 x 36 x 13 mm, wires out one end), lying in four corner posts.
- USB-C breakout (about 24 x 14 mm) instead of a USB-A board, glued in a fence. A short C-to-C cable loops out to the ESP32.
- Servo channel labels raised on the outside of the back wall as well as on the lid.
- GND 2 Wago moved behind the sockets. Saved as version 1798517192-c0fd in 3D Builds.

## Servo leads (measured from a photo, 29 Dec)

The 30 kg lean servo has the same lead as the MG996R: flat 3-wire ribbon, each wire about 1.0 to 1.1 mm (26 AWG style), so the ribbon is about 3.2 x 1.1 mm. The plug is a standard 3-pin 2.54 mm housing, about 7.7 mm wide, used for scale. The model's 3.6 x 1.2 mm allows a little extra.

## Standby plug (decided 29 Dec)

> **WARNING: Purple > brown > red (middle pin). Never plug the standby plug in without its printed collar. Flipped, it puts the PSU's standby 5 V onto the switch line, and switching on shorts it to ground.**

- PSU side: green and purple soldered to a 2-way Dupont plug (from the POWER SW front-panel lead). Purple goes to its brown wire. A printed collar glued over it has a tab on the purple side.
- Box side: the male end of a cut servo extension sits in the front-wall window, with its brown pin snipped off. Extension red (middle) goes to USB-C VBUS; extension orange goes to the switch; extension brown is cut and taped.
- The window has a notch for the collar's tab, so the plug only fits one way.

## STANDBY plug (keyed, 29 Dec)

> ### ⛔ DANGER: PURPLE > BROWN > RED (MIDDLE PIN)
> **Never plug the standby plug in without its collar.** Flipped, purple lands on the switch line and shorts the PSU standby to ground. The PSU can be damaged and the wires can get hot.
> **Test with the switch OFF:** plug in, meter VBUS to GND on the USB-C breakout. 4.9 to 5.2 V is right. 0 V means the 2-way is backwards in its collar: unplug at once.

![Standby plug, pulled out](ebox_standby_plug.png)

| Side | What | Wiring |
|---|---|---|
| PSU | 2-way Dupont (POWER SW lead) in a printed purple collar | Purple on the BROWN wire, under the collar's tab. Green on the other |
| Box | Male end of a servo extension, brown pin snipped | Red (middle) to USB-C VBUS. Orange to the switch. Brown cut and taped |

- The collar only enters the shroud tab up, at the purple dot under STANDBY. Flipped, the tab hits the shroud floor (checked in the model: 0.95 mm clash).
- The wall lip only lets the 2-way's bare front through over red and orange, and stops the male housing being pulled out. A low back stop stops it being pushed in.
- The collar prints on its front face with no supports. Superglue holds the Dupont in it.
- Guesses: male housing 8 x 3 x 13 mm, 2-way Dupont 5.1 x 2.5 x 14 mm. Clearances 0.15 mm round the Dupont, 0.25 mm in the shroud.
