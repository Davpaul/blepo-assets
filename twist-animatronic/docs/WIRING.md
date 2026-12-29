# Wiring (version 3, ESP32 + PCA9685)

You wire as you build: the electronics go on the plate in stage 2 of [BUILD.md](BUILD.md), then each servo is plugged in as it's fitted. The picture manual has it all drawn: pages W1 to W7, and a "wire it" page after every servo step.

Every servo plugs into a **PCA9685 16-channel servo board**. The ESP32 tells that board where each servo should go, over four thin wires (I2C). Power comes from an **old PC power supply** at 5 V.

```
 PC supply red (+5 V, 3 wires) ──fuse 10 A──► + Wago ──► servo board V+, forward lean red, side lean red
 PC supply black (3 wires) ─────────────────► - Wago ──► servo board GND, forward lean brown, side lean brown
 PC supply green (power on) + a black ──► servo switch   (closed = servos on)
 PC supply purple (+5 V standby) + a black ──► USB-C lead ──► ESP32 USB socket
 servo board VCC ── ESP32 3V3        servo board SDA ── ESP32 GPIO 21
 servo board GND ── ESP32 GND        servo board SCL ── ESP32 GPIO 22
```

## What power supply

| Supply | Use it? |
|---|---|
| Old desktop PC (ATX) power supply, +5 V 15 A or more on its label | **Yes.** The plan. Free or a few pounds second-hand |
| 5 V 10 A plug-in brick | Yes. Feeds the Wagos instead of the red and black bundles. Then the ESP32 needs its own USB charger and the switch goes in the + wire |
| 12 to 24 V supply of 60 W or more, through the 20 A buck converter set to 5.0 V | Yes. Laptop chargers (19 V, 65 W+), 12 V 5 A bricks, TV power boards |
| Anything under about 45 W (the Canon printer one, router bricks) | No |

Don't go over 6 V: the servo board's label says V+ 6 V max. 5 V is the plan: only a hair of jaw snap is lost against 6 V.

## Wiring kit

Get all of this before stage 2.

| Qty | Item | What for |
|---|---|---|
| 1 | Old PC (ATX) power supply, +5 V 15 A or more | All the servos and the ESP32. Sits on the floor. Never open its metal box |
| 2 | Wago 221-415 (5-way lever connector), or 15 A choc block | + and - power splitters |
| 1 | Inline blade fuse holder and 10 A fuse | In the red +5 V bundle, at the plate |
| 1 | Small switch, any rocker or toggle | Servo power. Switches the thin green wire |
| 1 | Old USB-A to USB-C cable | Big end cut off: ESP32 power from the purple standby wire |
| 1 | PCA9685 16-channel 12-bit servo board (Adafruit-style, 62.5 x 25 mm) | Every servo plugs into it. Yours has its pins and capacitor on |
| 1 | ESP32 38-pin screw-terminal breakout | Holds the ESP32 and screws to the plate |
| 4 | Female-to-bare jumper wires (or 22 AWG wire) | Servo board VCC, GND, SDA, SCL to the ESP32 |
| 8 | Spacers about 7 mm (or 2 nuts each) | Under both boards |
| 1 m | 16 AWG wire, red and black | Only if the supply's wires don't reach the plate |
| 10 | Servo extension lead, 50 cm | Pull units 3, arms 6, head 1 |
| 3 | Servo extension lead, 100 cm | Lean 2, head 1 |
| 1 | Electrical tape or heat-shrink | Unused supply wires, lean lead stubs |
| 1 pack | Zip ties and spiral wrap | Every 10 cm along pipes |

## The PC supply

| Wire | What it is | What to do |
|---|---|---|
| Red | +5 V | Take 3, twisted together, through the fuse into the + Wago |
| Black | Ground | 3 into the - Wago, one to the switch, one to the USB lead |
| Green | Power on | To the switch. Joined to black = supply on |
| Purple | +5 V standby, always on (about 2 A) | To the USB lead's red, for the ESP32. In the box: STANDBY plug, purple > brown > red (middle pin). **Never plug it in without its collar: flipped, it shorts standby to ground.** See EBOX_BRIEF.md |
| Orange, yellow, blue, grey, white | 3.3 V, 12 V, signals | Not used. Cut each a different length and tape each on its own |

- Cut the big 24-pin plug off about 10 cm from its end, or use an "ATX 24 pin breakout board" (about £5, guess) if you'd rather not cut.
- Check the label on your supply: the colours are standard, but a few makes differ.
- Some old supplies won't stay on with almost nothing drawing power. The idling servos are usually enough.
- **Flashing:** unplug the standby USB lead and plug the laptop in instead. Never both at once.

## The two lean servos: power round the board

The 30 kg and 25 kg servos can pull about 3 A each if they jam. That heats the board's reverse-polarity part (about 2.4 W in it with both jammed, estimated). So their power goes straight to the Wagos:

- On each lean servo's extension lead, cut only the **red and brown**, about 10 cm from the plug that goes on the board.
- Servo-side red into the + Wago, servo-side brown into the - Wago. Tape the short stubs on the plug side, each on its own.
- Orange stays whole: the plug goes on channel 1 or 2 as normal and only carries the signal.
- These two skip the board's reverse-polarity protection. **Meter the Wagos before plugging them in:** red probe on +, 4.9 to 5.2 V.

## The servo board

- **Pins loose in the bag?** Some boards come with the four blocks of servo pins and the screw terminal unsoldered. Solder them on first. It's the only soldering in the build.
- **Capacitor:** yours already has its 1000 µF 10 V one. A board with an empty spot instead needs one fitted, stripe to GND.
- It goes behind the ESP32, servo pins toward the back of the rig, the short 6-pin header with VCC, SDA and SCL at the right-hand end.
- Leave the small V+ and OE pins on the end headers empty.
- **Current:** with the leans fed from the Wagos, the 11 MG996R through the board draw a few amps in normal use. That stays cold (about 0.25 W in the board at 4 A, estimated).

A plug goes on with **orange on PWM, red on V+, brown on GND**. GND is the row at the back edge of the board. Check against the letters printed on yours: the pins don't stop you plugging one in backwards.

## Which servo plugs in where

Lead lengths come from the routes in the CAD model, plus slack for each joint the lead crosses. They assume each servo has its own 30 cm lead. **Measure yours.**

| Joint | Channel | Servo | Extension | Route |
|---|---|---|---|---|
| `yaw` body twist | 0 | MG996R | none | Along the plate |
| `lean_pitch` forward lean | 1 | 30 kg | 100 cm | Down the pole, loop at the pivot, across the plate |
| `lean_roll` side lean | 2 | 25 kg | 100 cm | Down the pole |
| `head_yaw` head twist | 3 | MG996R | 100 + 50 cm | Along the entry pipe with the sheaths, down the pole |
| `head_pitch` head nod | 4 | MG996R | 50 cm | Down the pole from the pull unit |
| `head_roll` head tilt | 5 | MG996R | 50 cm | Down the pole from the pull unit |
| `jaw` | 6 | MG996R | 50 cm | Down the pole from the pull unit |
| `pan_l` | 8 | MG996R | 50 cm (15 cm is enough) | Down the left post |
| `tilt_l` | 9 | MG996R | 50 cm (15 cm is enough) | Down the left post |
| `ext_l` left arm piston | 10 | MG996R | 50 cm (30 cm is enough) | Down the left post |
| `pan_r` | 12 | MG996R | 50 cm | Down the right post, across the plate |
| `tilt_r` | 13 | MG996R | 50 cm | Down the right post, across the plate |
| `ext_r` right arm piston | 14 | MG996R | 50 cm | Down the right post |

Channels 7, 11 and 15 are spare.

## Power notes

- **Servos get their own supply.** Eleven servos can pull several amps at once. The ESP32 can't power them.
- The ground is shared through the GND wire between the servo board and the ESP32. Without it nothing moves.
- **Switch the servos on after the ESP32 has booted.** With the PC supply this happens by itself: the ESP32 runs on standby power as soon as the supply is plugged in.
- At 5 V the servos have about 12% less torque and 17% less top speed than at 6 V (MG996R datasheet). Only the jaw's quickest snaps notice.

## Routing

- **Body twist only turns the beam.** The pole, lean, head and pull units ride on it. The arms and ESP32 don't. Every lead that crosses from the beam to the plate needs a loose loop next to the pivot, enough for 48° each way.
- **Lean and neck:** a loose loop where the lean bends and where the head turns, like the PTFE sheaths.
- Zip-tie leads to the pipes every 10 cm. Keep them clear of the sheath bends so they don't snag the lines.
- Wrap each extension joint with a bit of tape so it can't pull apart.

## Later: speech

A MAX98357A amplifier on three spare ESP32 pins (for example 25, 26 and 27, which are now free) and the speaker. The firmware for it isn't written yet.
