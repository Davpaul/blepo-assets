# Wiring (version 3, ESP32)

You wire as you build: the electronics go on the plate in stage 2 of [BUILD.md](BUILD.md), then each servo is plugged in as it's fitted. This page is the reference.

The ESP32 drives every servo straight from its pins. There's no Raspberry Pi and no servo driver board.

```
 wall ── power brick 5-6 V 10 A ──fuse 10 A──► barrel plug ─► DC jack adapter + ──switch──► bus board + track
                                                                          - ─────────────► bus board - track
 bus board - track ──22 AWG──► ESP32 GND          1000 uF across + and -
 bus board signal hole (x13) ──22 AWG──► ESP32 screw terminal with that GPIO number
 ESP32 USB ── phone charger
```

The picture manual has this drawn out step by step: pages W1 to W7, and a "wire it" page after every servo step.

## What power supply

| Supply | Use it? |
|---|---|
| Sealed 5 V or 6 V, 10 A brick with a 5.5 x 2.1 mm barrel plug | **Yes.** This is the one to get |
| Old PC power supply, 5 V rail (red and black wires) | Yes, if it says 15 A or more on 5 V. Needs a load on it to start on some |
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
| 1 m | 16 AWG silicone wire, red and black | Jack to switch to the bus board |
| 1 | Stripboard, at least 80 x 38 mm (31 x 15 holes) | The servo bus board |
| 1 | 40-pin male header strip | Snapped into 13 pieces of 3 |
| 8 | Spacers about 7 mm, for 3 mm screws (or 2 nuts each) | Under both boards |
| 30 cm | Bare tinned copper wire | Beefs up the + and - tracks |
| 1 | 1000 µF 16 V capacitor | Across + and - |
| 1 | ESP32 38-pin screw-terminal breakout | Holds the ESP32 and screws to the plate |
| 2 m | 22 AWG wire (you have it) | Signal rows to GPIO terminals, and the GND link |
| 10 | Servo extension lead, 50 cm | Pull units 3, arms 6, head 1 |
| 3 | Servo extension lead, 100 cm | Lean 2, head 1 |
| 1 | USB cable and phone charger | ESP32 power |
| 1 pack | Zip ties and spiral wrap | Every 10 cm along pipes |

## The servo bus board

Stripboard 31 holes long, 15 copper tracks. Each servo gets a column of 3 pins across three tracks: signal, + and -. Columns are 2 holes apart, so the plugs sit side by side.

```
 seen from the component side, ESP32 beyond the top edge

 hole:     0 1 2 3 4 5 6 7 8 ...                      ... 27 28 29 30
 track 6   . . . S w | S w | S w |  ...  | S w . . .            signal: knife cut | after each wire hole
 track 7   C . . + . . + . . + .  ...      + . . . . P         + : bare wire along it, + power in at P
 track 8   . . C - . . - . . - .  ...      - . . . G N         - : bare wire along it, - power in at N, ground link at G
           GPIO 13   14    16          ...         32
```

S = header pin, w = signal wire to the ESP32, C = capacitor legs (stripe leg on track 8), G = ground link wire.

1. **Cut** the signal track (track 6) with a craft knife after each wire hole: 12 cuts. Score two lines 1 mm apart and prise the copper out. Beep-test that neighbouring signal holes are not joined.
2. **Thicken** tracks 7 and 8 with bare tinned wire soldered along them every 3 holes. Eleven servos can pull 10 A.
3. **Pins:** snap the header into 13 pieces of 3. One across tracks 6, 7 and 8 at holes 3, 5, 7 ... 27. Solder all 39 legs.
4. **Capacitor:** + leg in track 7 at hole 0, stripe leg in track 8 at hole 2. The wrong way round it can pop.
5. **Wires:** one 22 AWG wire in each w hole, one in G. Label each column with its GPIO number.
6. **Power:** red 16 AWG twisted round the bare wire on track 7 at the right-hand end, black on track 8.

A plug goes on with **orange on S, red on +, brown on -**. Brown faces away from the ESP32. The board doesn't stop you plugging one in backwards, so check.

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
