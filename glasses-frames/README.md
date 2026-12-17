# Glasses frames (3D printed, PETG)

Modular navigator-style frames built around my existing prescription lenses. They're parametric in OpenSCAD and printed on a Sidewinder X1 (Klipper).

## Files

| File | What it is |
|---|---|
| `bossman_glasses.scad` | Main model. Set `PART` (e.g. `"front"`, `"sun_clip"`, `"arm_onepiece_R"`, `"bend_jig"`, `"bend_cover"`) and export |
| `stl/front.stl` | Frame front, thin-rim version |
| `stl/sun_clip.stl` | Magnetic sun clip, matched to the thin front |
| `stl/arm_onepiece_L.stl` / `_R` | One-piece arm and ear hook, printed flat. R and L are engraved on the inside |
| `stl/shield_L.stl` / `_R`, `stl/torch_holder.stl` | Slide onto the arm rails: shields first, then the torch |
| `stl/bend_jig.stl`, `stl/bend_cover.stl` | Jig for bending the face wrap at the bridge, plus a heat cover with a bridge window |
| `fit_test_rim.scad`, `fit_test_slim.scad` | Lens groove test rings |
| `print-profiles/essentials_arachne.ini` | Current PrusaSlicer profile: melty first layer (0.2 mm at Z -0.03, 245 °C, bed 85, 0.52 mm lines, 15 mm/s), Arachne, 2 perimeters, monotonic, 100% solid |
| `print-profiles/essentials_fl028.ini` | Older profile (0.28 first layer, 240/235, bed 80) |
| `gcode/Front_thin_PETG_melty.gcode` | Front sliced with the current profile (~1 h 11) |

## Front design notes
- The rims sit 1.6 mm inside the traced outline, with at least 1.8 mm of plastic outside the lens edge.
- The brow bar is full height along the top, stands 4.8 mm deep, and slopes into the rims at the original outer corner. The whole outline is redrawn as smooth curves.
- The nose rests are moulded in. Their surface starts about halfway into the 3.2 mm frame and curves up continuously.
- Lenses sit in a V-groove: `lens_overlap` 0.4, `lens_fit` 0.20.
- Magnets are 3 × 2 mm discs: 2 either side of the bridge and 2 on the endpieces. Use the same again in the sun clip, 8 in total.
- Hinges are clevis-style with one M3 screw each. M3×10 is ideal.

## Bending
Lay the front face down in the jig. Put the cover on top and wrap it in foil. Heat gun on low, aimed through the window at the bridge. Press the ends onto the slopes and hold for 20–30 s while it cools.
