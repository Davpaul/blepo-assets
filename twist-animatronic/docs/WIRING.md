# Wiring (version 3, ESP32)

The ESP32 drives every servo straight from its pins. There's no Raspberry Pi and no servo driver board. The Pi version is still in `software/` if you want speech later, and its wiring is in git history.

```
 servo supply 5-6 V ──fuse──switch──┬── red (+) of every servo
                                    ├── 1000 uF capacitor ──┐
 servo supply GND ──────────────────┴── brown (-) of every servo, capacitor (-), ESP32 GND
 ESP32 USB ── phone charger or laptop
 ESP32 GPIO ── orange (signal) of each servo, one pin each (table below)
```

## Power

1. **Servos get their own supply**, 5 to 6 V and 10 A. Eleven servos can pull several amps in a burst. The ESP32 can't power them.
2. Fuse (10 A) and a switch in the + lead, near the supply.
3. Run 16 AWG red and black from the switch to a pair of terminal strips on the fixed plate, then each servo's red and brown to those strips.
4. Put the **1000 µF capacitor** across the strips (stripe to minus).
5. **Join the grounds**: servo supply minus to an ESP32 GND pin. Without this the servos jitter or don't move.
6. Power the ESP32 from its USB socket.
7. **Switch the servos on after the ESP32 has booted**, or the pins can twitch them at start-up.

The 25 kg lean servo gives its full torque at 6 V or more. At 5 V expect about 21 kg·cm, which is still about twice what the balanced rig needs.

## Signal pins

Signal wire (orange or yellow) to the GPIO shown. These come from `esp32/config.json`.

| Joint | GPIO | Servo | Where the servo sits |
|---|---|---|---|
| `yaw` body twist | 13 | MG996R | Fixed plate, in `twist_servo_mount` (B2) |
| `lean_pitch` forward lean | 14 | 25 kg | Lean stack on the pole |
| `head_yaw` head twist | 16 | MG996R | In the head (`head_frame2`) |
| `head_roll` head tilt | 17 | MG996R | Pull unit on the pole, right |
| `head_pitch` head nod | 18 | MG996R | Pull unit on the pole, left |
| `jaw` | 19 | MG996R | Pull unit on the pole, back |
| `pan_l` | 21 | MG996R | Left arm |
| `tilt_l` | 22 | MG996R | Left arm |
| `ext_l` left arm piston | 23 | MG996R | Left arm |
| `pan_r` | 25 | MG996R | Right arm |
| `tilt_r` | 26 | MG996R | Right arm |
| `lean_roll` side lean | 27 | not fitted yet | Lean stack |
| `ext_r` right arm piston | 32 | not fitted yet | Right arm |

When you fit the last two, set their `pin` in `config.json` (27 and 32) and copy the file back to the board.

## Routing the leads

- **Body twist only turns the beam**: the pole, lean, head and pull units ride on it, and the arms and ESP32 don't. Leave the leads that cross from the plate to the beam (lean servos, pull units, head) a loose loop next to the pivot, enough for 48° each way.
- **The lean servos and the head move**: give their leads a loose loop where the lean bends, like the PTFE sheaths.
- The head-twist lead runs along the entry pipe with the sheaths. It needs an extension lead.
- Keep servo leads away from the PTFE sheaths' bends so they don't snag the lines.

## Later: speech and camera

- **Speech:** a MAX98357A amplifier on three spare pins (for example 4, 5 and 33) and the speaker. The firmware for it isn't written yet.
- **Camera and mic:** not planned for the ESP32. A Pi or a phone on the accessory mount is the easy way.
