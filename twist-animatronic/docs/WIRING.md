# Wiring (version 3, ESP32)

You wire as you build: the electronics go on the plate in stage 2 of [BUILD.md](BUILD.md), then each servo is plugged in as it's fitted. This page is the reference.

The ESP32 drives every servo straight from its pins. There's no Raspberry Pi and no servo driver board.

```
 servo supply + ──fuse 10 A──switch──► bus board + track ──► red wire of every servo
 servo supply - ─────────────────────► bus board - track ──► brown wire of every servo
                                             │                 1000 uF across + and -
                                             └──22 AWG──► ESP32 GND
 bus board signal row (x13) ──22 AWG──► ESP32 GPIO (table below) ◄── orange wire of each servo
 ESP32 USB ── phone charger
```

## Wiring kit

Get all of this before stage 2.

| Qty | Item | What for |
|---|---|---|
| 1 | Servo supply, 5 to 6 V, 10 A (or a PC power supply's 5 V rail) | All the servos |
| 1 | Inline blade fuse holder and 10 A fuse | In the + lead, by the supply |
| 1 | Switch, 10 A | Servo power. On after the ESP32 boots |
| 2 m | 16 AWG silicone wire, red and black | Supply to fuse, switch and bus board |
| 1 | Stripboard, about 100 x 50 mm | The servo bus board |
| 1 | 40-pin male header strip | 13 rows of 3 pins |
| 30 cm | Bare tinned copper wire | Beefs up the + and - tracks |
| 1 | 1000 µF 16 V capacitor | Across + and - |
| 1 | ESP32 38-pin screw-terminal breakout | Holds the ESP32 and screws to the plate |
| 2 m | 22 AWG wire (you have it) | Signal rows to GPIO terminals, and the GND link |
| 10 | Servo extension lead, 50 cm | Pull units 3, arms 6, head 1 |
| 3 | Servo extension lead, 100 cm | Lean 2, head 1 |
| 1 | USB cable and phone charger | ESP32 power |
| 1 pack | Zip ties and spiral wrap | Every 10 cm along pipes |

## The servo bus board

Lay the stripboard with the copper tracks running left to right. Solder header pins in 13 columns of 3, one pin on each of three tracks:

```
 track A  S  S  S  S  S  S  S  S  S  S  S  S  S   signal: CUT the track between every pin
 track B  +  +  +  +  +  +  +  +  +  +  +  +  +   + : bare wire soldered along it, supply + in at one end
 track C  -  -  -  -  -  -  -  -  -  -  -  -  -   - : bare wire soldered along it, supply - in at one end
         13 14 16 17 18 19 21 22 23 25 26 27 32   GPIO label for each column
```

1. Cut track A between every column with a drill bit or a track cutter, so each signal pin is on its own. Check with a multimeter that no two signal pins connect.
2. Solder bare copper wire along tracks B and C. Each servo can draw over 1 A when it's working hard, and the thin track alone gets hot.
3. Capacitor across B and C, stripe (minus) to C.
4. One 22 AWG wire from each signal pin to its GPIO terminal on the ESP32 breakout. One from track C to a GND terminal.
5. Write the GPIO number under each column.

A servo plug goes on with **orange on S, red on +, brown on -**. Most plugs only fit one way round on a single row, but on this board they can go on backwards, so check the brown wire is on the - track.

## Which servo plugs in where

Lead lengths come from the routes in the CAD model, plus slack for each joint the lead crosses. They assume each servo has its own 30 cm lead. **Measure yours.**

| Joint | GPIO | Servo | Extension | Route |
|---|---|---|---|---|
| `yaw` body twist | 13 | MG996R | none | Along the plate |
| `lean_pitch` forward lean | 14 | 25 kg | 100 cm | Down the pole, loop at the pivot, across the plate |
| `head_yaw` head twist | 16 | MG996R | 100 + 50 cm | Along the entry pipe with the sheaths, down the pole |
| `head_roll` head tilt | 17 | MG996R | 50 cm | Down the pole from the pull unit |
| `head_pitch` head nod | 18 | MG996R | 50 cm | Down the pole from the pull unit |
| `jaw` | 19 | MG996R | 50 cm | Down the pole from the pull unit |
| `pan_l` | 21 | MG996R | 50 cm (15 cm is enough) | Down the left post |
| `tilt_l` | 22 | MG996R | 50 cm (15 cm is enough) | Down the left post |
| `ext_l` left arm piston | 23 | MG996R | 50 cm (30 cm is enough) | Down the left post |
| `pan_r` | 25 | MG996R | 50 cm | Down the right post, across the plate |
| `tilt_r` | 26 | MG996R | 50 cm | Down the right post, across the plate |
| `lean_roll` side lean | 27 | not bought yet | 100 cm | Down the pole |
| `ext_r` right arm piston | 32 | not bought yet | 50 cm | Down the right post |

When you fit the last two, set their `pin` in `esp32/config.json` (27 and 32) and copy the file back to the board.

## Power notes

- **Servos get their own supply.** Eleven servos can pull several amps at once. The ESP32 can't power them.
- **Join the grounds** (bus board - to ESP32 GND). Without it the servos jitter or don't move.
- **Switch the servos on after the ESP32 has booted**, or the pins can twitch them at start-up.
- The 25 kg lean servo gives its full torque at 6 V or more. At 5 V expect about 21 kg·cm, still about twice what the balanced rig needs.

## Routing

- **Body twist only turns the beam.** The pole, lean, head and pull units ride on it. The arms and ESP32 don't. Every lead that crosses from the beam to the plate needs a loose loop next to the pivot, enough for 48° each way.
- **Lean and neck:** a loose loop where the lean bends and where the head turns, like the PTFE sheaths.
- Zip-tie leads to the pipes every 10 cm. Keep them clear of the sheath bends so they don't snag the lines.
- Wrap each extension joint with a bit of tape so it can't pull apart.

## Later: speech

A MAX98357A amplifier on three spare pins (for example 4, 5 and 33) and the speaker. The firmware for it isn't written yet.
