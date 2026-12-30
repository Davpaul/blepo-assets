# Fasteners: the one list to buy (version 3)

These counts are added up from the steps in the picture manual (`cad/manual.py` works them out), so the two can't disagree. The Buy column has about 15% spare.

## The short version: 4 kits and a few extras

| Buy | Search words | What it covers |
|---|---|---|
| 1 | "M3 hex socket cap screw assortment kit" with 6, 8, 12, 16 and 20 mm lengths | All the M3 bolts |
| 2 | "M4 M5 M6 hex socket screw assortment" with M4 10, 12, 16, M5 16, 25 and M6 30 | Most of the M4, M5 and M6 |
| 3 | "nyloc nut and hex nut assortment M3 M4 M5 M6" | All the M3 to M6 nuts |
| 4 | "ST4.2 self tapping screw pan head assortment" including 4.2 x 16 | The 52 servo-ear screws |
| 5 | "3.5mm wood screw assortment" including 12 and 16 mm | All the wood screws |
| 6 | "M3 threaded rod" (a short length) | The three hinge pins, cut 35, 40 and 45 mm |
| 7 | "M8 x 100 hex bolt", "M8 nut", "M8 penny washer" | The turntable pivot. Hardware shop |
| 8 | "M6 x 35 hex bolt" and "1/4-20 hex nut" | Usually missing from kits |

If a kit's photo doesn't list the lengths in the table below, don't buy it. Check the length list in the photo, not the piece count.

## The exact list (tick as you buy)

| Tick | Fastener | Needed | Buy | Used for |
|---|---|---|---|---|
| [ ] | 4.2 x 16 self-tapping pan head | 52 | 60 | Servo ears: 13 servos x 4 |
| [ ] | 3.5 x 12 wood screw | 28 | 33 | Twist servo mount, lazy susan, big pulley, bearing, pull units |
| [ ] | 3 x 20 wood screw | 4 | 5 | ESP32 breakout, through 7 mm spacers |
| [ ] | 2.5 x 20 wood screw | 4 | 5 | PCA9685 servo board, through 7 mm spacers |
| [ ] | 3 x 12 wood screw | 2 | 3 | Servo power switch |
| [ ] | 3.5 x 16 wood screw | 20 | 24 | Tripod foot, three post feet, bracket on the pole cap |
| [ ] | M3 x 6 socket cap | 12 | 15 | Arm brackets, neck top |
| [ ] | M3 x 8 socket cap | 11 | 13 | Arm tilt yokes, line clamps on the drums |
| [ ] | M3 x 12 socket cap | 32 | 37 | Drums, pinions, small pulley, strong lean yoke horns (L3n, L4n) |
| [ ] | M3 x 16 socket cap | 6 | 8 | Rod clamps, rack stops |
| [ ] | M3 x 20 screw | 1 | 1 | Belt clamp in the big pulley |
| [ ] | M3 threaded rod | 1 | 1 | Pins: 35 mm (tilt), 40 mm (nod), 45 mm (jaw) |
| [ ] | M3 hex nut | 6 | 8 | Rod clamps, rack stops |
| [ ] | M3 nyloc nut | 3 | 4 | The three pins |
| [ ] | M3 washer | 3 | 4 | Line clamps |
| [ ] | M4 x 10 socket cap | 8 | 10 | Arm slide stages |
| [ ] | M4 x 16 socket cap | 14 | 16 | Paddles, rack guides, neck fork, carriage |
| [ ] | M4 hex nut | 22 | 26 | Pressed into pockets, paddles |
| [ ] | M5 x 16 socket cap | 4 | 6 | Yoke pivots |
| [ ] | M5 x 25 socket cap | 12 | 15 | Pinch bolts: 3 post feet, 2 post tops, pole mount 2, pole cap 1, carriage 2, 2 knuckles |
| [ ] | M5 nyloc nut | 17 | 21 | Pivots and pinch bolts |
| [ ] | M6 x 30 bolt | 3 | 4 | Two arm bases, speaker mount |
| [ ] | M6 x 35 bolt | 1 | 1 | Neck leg |
| [ ] | M6 hex nut | 4 | 6 | Arm bases, speaker, neck leg |
| [ ] | M8 x 100 bolt | 1 | 1 | Turntable pivot |
| [ ] | M8 hex nut | 1 | 1 | In the tripod foot |
| [ ] | M8 large (penny) washer | 2 | 2 | Pivot |
| [ ] | 1/4"-20 hex nut | 1 | 1 | Tripod thread, in the tripod foot |

The M5 washers are printed, not bought: `print/scad/stl/washer_m5.stl`, 1.2 mm. You need 8, two under each pivot bolt head (the one between yoke and cage is optional, there's often no room), as can the sheath clips. Count 13 servos for the ear screws even though you have 11 now. The last two go in when you buy the servos.

## What changed from the version 2 list

| | Version 2 | Version 3 |
|---|---|---|
| M8 x 100, M8 nut, 2 penny washers | none | added for the pivot |
| M6 x 50 bolts and printed knobs | 3 | none: no knuckle pairs |
| M5 x 25 pinch bolts | 14 | 12 |
| M3 x 8 | 20 | 19: the yaw_hub screws are gone |
| 3.5 x 20 wood screws | 4 | none |
| 3.5 x 12 / 3.5 x 16 wood screws | 16 / 8 | 28 / 20 |

## Notes

- **Screws into plastic:** tighten self-tapping screws until snug and stop. A quarter turn too many strips the thread.
- **Screws into the ply:** drill 2.5 mm pilots first or the 12 mm ply can split near the edge.
- **If a length is a millimetre out**, it still works for most things. The pivot bolts (M5 x 16 and the three M3 pins) matter most.
