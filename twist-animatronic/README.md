# Twist animatronic core (version 3)

A removable, tripod-mounted rig that does what a puppeteer's hands do. It twists and leans the body, turns, tilts and nods the head, works the mouth, and aims and extends both arm rods. It goes in through the hole in Twist's back and comes out again without changing him.

![overview](docs/img/overview.png)

The purple shape is a stand-in for the puppet.

## How it's laid out

- A **fixed plywood plate** sits on the tripod. The two arm units stand on posts on it, so the arms don't twist or lean with the body.
- A **turning beam** on a lazy susan carries a short pole. A GT2 belt from a servo on the plate turns it for body twist.
- The **lean** sits on top of the pole. An **entry pipe** rises 30° from it into Twist's back, with a counterweight on its back end.
- The **head** has one servo for twist. Nod, tilt and jaw are pulled by lines in PTFE tubes from three **pull units** clamped on the pole.

## What it does

| Motion | Joint | Range | Driven by |
|---|---|---|---|
| Body twist | `yaw` | ±48° | MG996R, GT2 belt 40T:72T |
| Body lean side to side | `lean_roll` | ±22° | 20 to 25 kg servo (not bought yet) |
| Body lean forward / back | `lean_pitch` | ±22° | 25 kg servo |
| Head twist | `head_yaw` | ±80° | MG996R in the head |
| Head tilt | `head_roll` | ±25° | Two lines from an MG996R on the pole |
| Head nod | `head_pitch` | ±28° | Two lines from an MG996R on the pole |
| Mouth | `jaw` | 40° open | One line closes it, a rubber band opens it |
| Each arm rod: aim | `pan`, `tilt` | ±80°, ±48° | 2 x MG996R |
| Each arm rod: extend | `ext` | -40 to +90 mm | MG996R on a rack and pinion (right one not bought yet) |

An ESP32 drives the servos and serves a control panel over Wi-Fi. It doesn't do speech yet.

## The documents

1. [Shopping list](docs/SHOPPING.md): what you have and what's left to buy, in pounds.
2. [Fasteners](docs/FASTENERS.md): the one list of screws, with search words.
3. [Printing](docs/PRINTING.md): settings and parts. All printed as of 27 Dec.
4. [Board templates](docs/boards/): print at 100% and drill through. DXFs for a laser or CNC.
5. [Assembly](docs/BUILD.md): twelve stages, with the wiring done as you go. The picture manual, [Twist_assembly_manual.pdf](docs/Twist_assembly_manual.pdf), has the same 35 steps one per page, drawn from the CAD, plus a wiring kit page.
6. [Wiring](docs/WIRING.md) and the [ESP32 firmware](esp32/README.md).
7. [What changed in version 3](docs/CHANGES_v3.md), with the part codes.

Files: `print/stl/` printable parts, `print/twist_core_assembly.step.zip` whole rig, `cad/` parametric source, `esp32/` firmware, `software/` the older Raspberry Pi panel with speech.

![posed](docs/img/overview_posed.png)

## What has and hasn't been tested

Done in software:

- Every part builds as a valid solid and is exported in its print orientation, with its code cut in.
- Every joint was checked to move the right parts about the right axis.
- The whole rig was swept through 63,001 poses at the limits with every pair of parts checked for overlap. No mechanical part hits another. The limits in `esp32/config.json` come from that.
- The firmware passes `esp32/tests/test_esp32.py` off the board.

Not done:

- **Nobody has built version 3 yet.** Expect some fitting.
- **The arms can reach Twist's head** when they swing inward. Go slowly with big arm moves until the firmware checks for it.
- **Not drawn yet:** the counterweight cup, the holder for your bearing under the pole end, and a lock for the side lean until its servo arrives.
- **Line friction and sheath movement can't be simulated.** Leave loose loops where the lean bends, or the head twitches a degree or two when he leans.
- **I don't have Twist's measurements.** The pipe lengths suit a puppet about 50 cm tall with a hand-sized back hole.
- **PVC conduit flexes.** Fine for gentle moves. If the pole or posts wobble, swap them for 22 mm copper pipe with a wrap of tape.

Versions 1 and 2 are in the git history (version 1 at commit `ba3692b`).
