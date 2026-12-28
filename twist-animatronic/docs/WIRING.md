# Wiring (version 3, ESP32 + PCA9685)

You wire as you build: the electronics go on the plate in stage 2 of [BUILD.md](BUILD.md), then each servo is plugged in as it's fitted. The picture manual has it all drawn: pages W1 to W5, and a "wire it" page after every servo step.

Every servo plugs into a **PCA9685 16-channel servo board**. The ESP32 tells that board where each servo should go, over four thin wires (I2C).

```
 wall ── power brick 5-6 V 10 A ──fuse 10 A──► barrel plug ─► DC jack adapter + ──switch──► servo board V+ (blue screw terminal)
                                                                          - ─────────────► servo board GND
 servo board VCC ── ESP32 3V3        servo board SDA ── ESP32 GPIO 21
 servo board GND ── ESP32 GND        servo board SCL ── ESP32 GPIO 22
 ESP32 USB ── phone charger
```

## What power supply

| Supply | Use it? |
|---|---|
| Sealed 5 V or 6 V, 10 A brick with a 5.5 x 2.1 mm barrel plug | **Yes.** This is the one to get |
| Old PC power supply, 5 V rail (red and black wires) | Yes, if it says 15 A or more on 5 V. Some need a load on them to start |
| Laptop or printer supply (19 V, 24 V and so on) | **No** for the servos: too many volts and too few amps |
| Phone charger | Only for the ESP32's USB |

## Wiring kit

Get all of this before stage 2.

| Qty | Item | What for |
|---|---|---|
| 1 | Power brick, 5 V or 6 V, 10 A, 5.5 x 2.1 mm barrel plug | All the servos |
| 1 | Inline blade fuse holder and 10 A fuse | Cut into the brick's lead, near the brick |
| 1 | DC jack to screw terminal adapter, 5.5 x 2.1, female | The brick plugs in here |
| 1 | Rocker switch, 10 A | Servo power. On after the ESP32 boots |
| 1 m | 16 AWG silicone wire, red and black | Jack to switch to the servo board |
| 1 | PCA9685 16-channel 12-bit servo board (Adafruit-style, 62.5 x 25 mm) | Every servo plugs into it |
| 1 | 1000 µF 16 V capacitor | Only if the board has an empty spot for one |
| 1 | ESP32 38-pin screw-terminal breakout | Holds the ESP32 and screws to the plate |
| 4 | Female-to-bare jumper wires (or 22 AWG wire) | Servo board VCC, GND, SDA, SCL to the ESP32 |
| 8 | Spacers about 7 mm (or 2 nuts each) | Under both boards |
| 10 | Servo extension lead, 50 cm | Pull units 3, arms 6, head 1 |
| 3 | Servo extension lead, 100 cm | Lean 2, head 1 |
| 1 | USB cable and phone charger | ESP32 power |
| 1 pack | Zip ties and spiral wrap | Every 10 cm along pipes |

## The servo board

- **Pins loose in the bag?** Some boards come with the four blocks of servo pins and the screw terminal unsoldered. Solder them on first. It's the only soldering in the build.
- **Capacitor:** if there's an empty round spot next to the screw terminal, solder the 1000 µF capacitor in it, stripe to the GND side. If one's already fitted, skip it.
- It goes behind the ESP32, servo pins toward the back of the rig, the short 6-pin header with VCC, SDA and SCL at the right-hand end.
- Leave the small V+ and OE pins on the end headers empty.
- **Current:** the board's screw terminal and copper are on the thin side for 11 servos all straining at once. In normal use they draw a few amps between them. If the terminal or board ever feels warm, tell me and I'll add a second power feed.

A plug goes on with **orange on PWM, red on V+, brown on GND**. GND is the row at the back edge of the board. Check against the letters printed on yours: the pins don't stop you plugging one in backwards.

## Which servo plugs in where

Lead lengths come from the routes in the CAD model, plus slack for each joint the lead crosses. They assume each servo has its own 30 cm lead. **Measure yours.**

| Joint | Channel | Servo | Extension | Route |
|---|---|---|---|---|
| `yaw` body twist | 0 | MG996R | none | Along the plate |
| `lean_pitch` forward lean | 1 | 35 kg | 100 cm | Down the pole, loop at the pivot, across the plate |
| `lean_roll` side lean | 2 | 35 kg | 100 cm | Down the pole |
| `head_yaw` head twist | 3 | MG996R | 100 + 50 cm | Along the entry pipe with the sheaths, down the pole |
| `head_pitch` head nod | 4 | MG996R | 50 cm | Down the pole from the pull unit |
| `head_roll` head tilt | 5 | MG996R | 50 cm | Down the pole from the pull unit |
| `jaw` | 6 | MG996R | 50 cm | Down the pole from the pull unit |
| `pan_l` | 8 | MG996R | 50 cm (15 cm is enough) | Down the left post |
| `tilt_l` | 9 | MG996R | 50 cm (15 cm is enough) | Down the left post |
| `ext_l` left arm piston | 10 | MG996R | 50 cm (30 cm is enough) | Down the left post |
| `pan_r` | 12 | MG996R | 50 cm | Down the right post, across the plate |
| `tilt_r` | 13 | MG996R | 50 cm | Down the right post, across the plate |
| `ext_r` right arm piston | 14 | not bought yet | 50 cm | Down the right post |

Channels 7, 11 and 15 are spare. When you fit the right arm piston, set its `ch` to 14 in `esp32/config.json` and copy the file back to the board.

## Power notes

- **Servos get their own supply.** Eleven servos can pull several amps at once. The ESP32 can't power them.
- The ground is shared through the GND wire between the servo board and the ESP32. Without it nothing moves.
- **Switch the servos on after the ESP32 has booted.**
- The 35 kg lean servos give full torque at 6 V or more. At 5 V expect less, still about twice what the balanced rig needs (from the earlier sums, not tested).

## Routing

- **Body twist only turns the beam.** The pole, lean, head and pull units ride on it. The arms and ESP32 don't. Every lead that crosses from the beam to the plate needs a loose loop next to the pivot, enough for 48° each way.
- **Lean and neck:** a loose loop where the lean bends and where the head turns, like the PTFE sheaths.
- Zip-tie leads to the pipes every 10 cm. Keep them clear of the sheath bends so they don't snag the lines.
- Wrap each extension joint with a bit of tape so it can't pull apart.

## Later: speech

A MAX98357A amplifier on three spare ESP32 pins (for example 25, 26 and 27, which are now free) and the speaker. The firmware for it isn't written yet.
