# HueForge-style storm portrait

**Newer version: see [`v2-kromacut`](v2-kromacut/). The swap heights below are for the original version only, so do not mix the two.**

A 200 x 150mm height-map print. Brighter areas print taller, and the filament changes for the whole layer at set heights.

## Files

- `storm-portrait-200x150.3mf`: the print
- `colour-test-strip.3mf`: 170 x 15mm strip showing all 17 shades. Print this first.
- `storm-portrait-preview.png`: simulated colours for the print
- `storm-full-scene.png`: uncropped version, picture only
- `portrait-blue.png`, `portrait-fire.png`: earlier three-colour portraits, pictures only
- `storm.py`: turns the artwork into height levels. Needs the original image saved as `source.jpg` (not included).
- `mesh.py`: turns the levels into the two 3MF files. Run after `storm.py`.

## Settings

0.4mm nozzle, 0.16mm first layer, 0.08mm layers, 100% infill, 2 walls.

## Filament swaps

The swaps are not saved in the 3MF files. Add them in the slicer, by height.

| Filament | Height | Layer (all 0.08mm) |
|---|---|---|
| Black | 0 | 1 |
| Blue | 1.04mm | 12 |
| Ice Blue | 1.44mm | 17 |
| Pearl White | 1.76mm | 21 |
| Gold | 2.08mm | 25 |

Total height is 2.24mm.

- Faster option: print the black base in 0.16mm layers up to 0.96mm. The swap heights stay the same but the layer numbers change.
- To resize, scale X and Y only. Leave Z at 100%.
- Test slice (PrusaSlicer, 50 to 80mm/s): about 50g and 6h 15m. Test strip: 5g and 35m.

The preview colours are estimates. Filament opacity has not been measured, so check against the test strip. Neither file has been printed yet.
