# Emotion keyframes

`emotions.json` and `emotions.csv` hold the same twelve moves. Nothing plays them yet: the ESP32 firmware was not changed.

- `t` is seconds from the start of the move. Joints not listed stay at 0.
- Ease between keyframes. The moves were checked with a monotone cubic (PCHIP) through the points.
- Joint names are the ones in `esp32/config.json`. Angles are in degrees, `ext_l` and `ext_r` in mm.
- Eye channels are for the screens: `look_x`, `look_y` in mm on the screen, `size` of the iris, and the lids `top`, `smile`, `cross`, `sad` from 0 (open) to 1.

Check each direction on the real rig with the panel's sliders before playing anything, and use `invert` where it is wrong:

| Joint | Plus means |
|---|---|
| yaw, head_yaw | nose towards his left |
| lean_roll, head_roll | top of his head towards his right |
| lean_pitch | leans back |
| head_pitch | nose up |
| jaw | mouth opens |
| pan_r, pan_l | that arm swings outwards (pan_l is the opposite sign to the CAD) |
| tilt_r, tilt_l | hand comes forward |
| ext_r, ext_l | hand goes up |

Tested for clashes on the 3D model of the test puppet only, not on the real rig.

## Rule from the user

No breathing while he talks: pause the idle movement whenever speech is playing, and ease back in afterwards.
