# Storm portrait v2 (Kromacut)

Current version. Subtler gold, smaller freckles, thinner base. The layers were planned with [Kromacut](https://github.com/vycdev/Kromacut), then cleaned up.

## Files

- `storm-gold-test-strip.3mf`: print this first. 175 x 15mm, about 4g and 30 minutes.
- `storm-gold-200x150.3mf`: the portrait, about 28g and 4h 50m.
- `storm-gold-preview.png`: simulated colours
- `cailab-rolls-estimated.kfil`: the six CaiLab rolls as a Kromacut filament profile. Colours and opacity are estimates, not measurements.

## Settings

0.4mm nozzle, 0.16mm first layer, 0.08mm layers, 100% infill.

## Filament swaps (same for both prints)

| Filament | Height | Layer | Steps on the strip |
|---|---|---|---|
| Black | 0 | 1 | 1 |
| Blue | 0.40mm | 4 | 2 to 5 |
| Ice Blue | 0.72mm | 8 | 6 to 13 |
| Pearl White | 1.36mm | 16 | 14 to 21 |
| Gold | 2.00mm | 24 | 22 to 25 |

Each step on the strip is 7mm wide and one layer (0.08mm) taller than the last.

The pauses are saved in both files as `M600`. Klipper needs an `M600` macro, or it will not stop. Check all four pauses show in the slicer before printing.

The strip checks these swap heights by eye. To measure the rolls for Kromacut itself, print the calibration pieces from its app.

Neither file has been printed yet.
