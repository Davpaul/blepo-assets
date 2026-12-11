# Tabletop gantry CNC for signage: 1000 x 1000mm cut area

Status: design brief. Nothing here has been drawn in CAD, printed or built yet.

## Goal

A small table-top router for signs: V-carving, engraving, and cutting out letters and shapes in MDF, plywood, softwood, foam and plastic. Built mostly from parts out of your Artillery X1, plus aluminium extrusion and a few bought parts, and run from the TinyBee you already have. If it works, the same parts move to the cabin wall later.

![Layout](layout.png)

## One decision before the printed parts are drawn

The frame, Z axis and electronics are the same either way. The choice is how the belts move the gantry.

| | A: belt along each axis, two Y motors | B: CoreXY |
|---|---|---|
| Motors for X and Y | 3 (one rides on the carriage, two on the gantry ends) | 2, fixed to the frame |
| Belt per axis | about 3m | about 6m each |
| Pulleys | about 3 per axis | about 10 per belt |
| Keeping the gantry square | The firmware squares it on homing (two Y motors, two switches) | The belts do it, but any mismatch skews it |
| Stiffness under cutting load | Better: shorter belts stretch less | Worse: long belts stretch more |
| Cables to moving motors | Yes, through a drag chain | No |
| Moving mass | Higher | Lower |
| Build and debug | Easier | Harder |
| Drivers used on the TinyBee | 4 of 5 | 3 of 5 |

My recommendation is **A**. CoreXY's advantage, light moving parts, matters for 3D printers at high acceleration. A router at 20mm/s gains little from it. I suggested CoreXY earlier for the wall version. On a closer look, for a gantry this size A is simpler and stiffer, and FluidNC supports both.

## Frame and dimensions

| Item | Size |
|---|---|
| Y rails (2) | 2040 V-slot, 1250mm |
| Cross ties (2) | 2040, 1180mm, between the rails at each end |
| X beam | 4040, 1300mm. 2040 would flex too much over this span |
| Rail spacing | 1200mm centre to centre |
| Gantry end plates | 70mm wide, 140mm long, 4 V-wheels each |
| Carriage plate | 120mm wide, 4 V-wheels |
| X travel | 1000mm (1160 clear between end plates, less 120 carriage and 40 clearance) |
| Y travel | 1000mm (1250 rail, less 140 gantry and 110 for stops and belt anchors) |
| Machine footprint | about 1.45m wide x 1.35m deep |
| Clearance under the beam | 100mm, so stock up to about 50mm thick fits |
| Z travel | 38mm (the existing Z module) |

You need a flat table about 1.5 x 1.5m, or two sheets of 18mm ply on trestles, with an 18mm MDF spoilboard about 1.1 x 1.1m on top. The rails go on risers so the beam sits 100mm above the spoilboard.

## What your X1 can give

I haven't seen your printer, so check each item.
- **Stepper motors (NEMA17).** Four or five. Three or four go on the axes, one runs Z. The others are spares.
- **Lead screw with brass nut, and coupler.** For Z.
- **GT2 pulleys and idlers.** At least two 20-tooth pulleys, and probably several idlers.
- **V-wheels and eccentric spacers, if it has them.** Look at its Y axis. These would save about £20.
- **Limit switches.** Probably three.
- **24V power supply.** Only if it stays boxed. Otherwise use a sealed 24V adapter.
- **Screws, T-nuts, fans.**

## What carries over from the belt design

- The Z module (carriage, bridge, rods, lead screw, switch), the router clamp, the dust shoe, and the pen and laser holders. Only the mounting plate is new.
- The electronics tray and lid, and the wiring approach.
- The firmware build and flashing scripts, the GitHub automated build and simulator tests, and the manual pipeline.
- The idea of touch-off Z probing.

The corner units, reels, sled and belt calibration tools don't carry over.

## Shopping list (my estimates, not live prices)

| Item | Est. |
|---|---|
| Extrusion, cut to length, delivered: 2 x 2040 @ 1250, 2 x 2040 @ 1180, 1 x 4040 @ 1300 | £80 to £110 |
| 12 V-wheels with eccentric spacers (fewer if the X1 has them) | £25 to £35 |
| GT2 belt, 9mm, about 9m (A) or 15m (B), plus idlers | £15 to £25 |
| Limit switches (up to 5), cable, 5-core and 4-core flex | £20 |
| Drag chain, about 3m | £15 |
| T-nuts, M5 bolts and brackets | £30 |
| TMC2209 drivers, 4 | £12 |
| Sealed 24V 6A adapter | £15 |
| Trim router (65mm) and bits (V-bit, 1/8", 1/4") | £60 |
| 18mm MDF for the spoilboard | £25 |
| PETG, about 1kg | £20 |
| **Total** | about £300 to £380 |

Using the X1's motors, pulleys, screw and PSU is already allowed for. Cheaper if its wheels fit.

## Controller

The TinyBee runs FluidNC. FluidNC includes a CoreXY module and supports two motors on one axis with auto-squaring, so neither option needs custom firmware. Option A uses X, Y, E0 (second Y) and Z.

## Signage workflow

- **Design and toolpaths:** Carbide Create is free and does V-carving. Inkscape plus Fusion or Estlcam also work. Vectric VCarve is the industry standard but is paid.
- **Bits:** 60 or 90 degree V-bit for lettering, 1/8" single-flute upcut for cutting out, a ball nose for relief.
- **Materials:** primed MDF, plywood, softwood, and high-density foam sign blanks. Use a single-flute plastic bit for acrylic.
- **Z touch-off:** a touch plate on the work. I'd add this, and a stop collar on the router, as before.

## Build stages

1. **Bench test.** A motor on a driver and the TinyBee, running the new config. No frame needed.
2. **Frame.** Rails, cross ties and a square check.
3. **Gantry and Y axis.** End plates, wheels, belts, homing.
4. **X carriage and Z module.** Mounting plate, router, probe.
5. **First cuts,** starting with a small sign in MDF.

## Risks

- **Printed wheel plates.** They might flex under load. Cheap aluminium plates (about £6 each) are the fallback.
- **V-wheel preload.** It has to be set right or the gantry wobbles.
- **Belt stretch.** Accuracy should be about ±0.5mm. Fine for signs, not for tight joints.
- **Noise and dust.** Use a vacuum shoe and ear protection.
- **E-stop.** Fit one within reach.

## Moving to the wall later

The same rails go horizontal, with a counterweight or gas spring so the carriage doesn't drop on a power cut. That's a second step, after the table version works.
