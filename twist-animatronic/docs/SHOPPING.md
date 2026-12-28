# Shopping list (version 3)

Everything that doesn't come off the printer. Prices are rough guesses in pounds and **I haven't checked them**. Use the search words: listings come and go.

## What you already have

| Item | Used for |
|---|---|
| 10 x MG996R | Body twist, head twist, nod, tilt, jaw, left arm (3), right arm pan and tilt |
| 25 kg servo | Forward lean |
| ESP32-DevKitC-32 | Controller |
| 6 mm GT2 belt, 10 m reel | Body twist. Uses about 40 cm |
| A bearing | Under the pole end of the beam. The holder isn't drawn yet |
| 22 AWG wire, end switches | Servo leads. The switches aren't used yet |

## Still to buy

### Servos

| Qty | Part | Search words | Used for | Rough £ |
|---|---|---|---|---|
| 1 | 20 to 25 kg servo, 180°, standard size | "25kg digital servo 180 degree" | Side lean. Until then, zip-tie that joint still | 10 to 15 |
| 1 | MG996R, 180° | "MG996R servo 180" | Right arm piston | 4 to 6 |
| 13 | 25T aluminium disc horn, 4 x M3 tapped holes | "25T aluminium servo horn disc M3" | One per servo. Check if your servos came with metal ones first | 1 each |

Make sure each MG996R listing says 180°. The 360° "continuous" version looks identical and won't work.

### Lines

| Qty | Part | Search words | Rough £ |
|---|---|---|---|
| 5 m | PTFE tube, 2 mm inside, 4 mm outside | "PTFE bowden tube 2mm ID 4mm OD" | 5 to 8 |
| 10 m | Braided fishing line, 0.4 to 0.5 mm, 50 lb or more. It must be braid: nylon mono stretches | "braided fishing line 50lb" | 5 to 8 |
| 1 | Rubber bands or a small extension spring for the jaw | Any supermarket | 1 |

### Electronics

This is the wiring kit from [WIRING.md](WIRING.md#wiring-kit), with rough prices.

| Qty | Part | Notes | Rough £ |
|---|---|---|---|
| 1 | Power brick, 5 V or 6 V, 10 A, 5.5 x 2.1 mm barrel | "5V 10A power supply adapter 5.5x2.1". Your Canon 24 V one won't do (see WIRING.md) | 12 to 20 |
| 1 | DC jack to screw terminal adapter, female 5.5 x 2.1 | "DC barrel jack female screw terminal", usually a 5 or 10 pack | 2 to 4 |
| 8 | Spacers about 7 mm | Nylon M3 standoffs, or use 2 nuts each | 2 |
| 1 | Screw-terminal breakout for the ESP32-DevKitC (38-pin) | "ESP32 38 pin screw terminal breakout". Gives you screw holes and somewhere to join the grounds | 4 to 7 |
| 1 | 1000 µF 16 V capacitor | Across the servo supply | 1 |
| 1 | Rocker switch, 10 A | Power the servos after the ESP32 boots | 2 to 4 |
| 1 | Inline blade fuse holder and 10 A fuse | | 3 to 5 |
| 10 | Servo extension lead, 50 cm | "servo extension cable 50cm 10 pack". Pull units, arms, head | 5 to 8 |
| 3 | Servo extension lead, 100 cm | "servo extension cable 100cm". Lean servos and head | 3 to 6 |
| 1 | PCA9685 16-channel servo board | "PCA9685 16 channel 12-bit PWM servo driver". Adafruit's (The Pi Hut stocks it) or a clone | 4 to 15 |
| 4 | Female-to-bare jumper wires | Or 22 AWG wire. Servo board to the ESP32 | 0 to 2 |
| 1 | USB cable and phone charger | Powers the ESP32. You probably have one | 0 |
| 1 | Zip ties and spiral wrap | Leads along the pipes | 3 |
| 2 m | 16 AWG silicone wire, red and black | Servo power | 5 to 8 |
| 1 | Speaker, 4 Ω, 3 to 5 W, 40 to 57 mm | Optional for now: the ESP32 doesn't speak yet | 4 |

UK shops for these: The Pi Hut, Cool Components, Pimoroni, Kunkune, Amazon UK, eBay UK.

### DIY shed (Screwfix, Toolstation, B&Q, Wickes)

| Qty | Part | Notes | Rough £ |
|---|---|---|---|
| 2 m | 25 mm PVC electrical conduit | Pole 22 cm, two arm posts 22 cm, entry pipe 48 cm. Usually sold in 2 or 3 m lengths. Measure the outside with calipers before printing all the clamps | 3 to 5 |
| 1 | 12 mm plywood, at least 400 x 700 mm | Fixed plate 380 x 370 and the turning beam. Offcuts are fine | 8 to 15 |
| 1 | Lazy susan bearing, 150 mm (6 inch) | About 8.5 mm thick. "6 inch lazy susan bearing" on Amazon UK | 5 to 8 |
| 0.6 kg | Steel nuts or washers | Counterweight. Any old ones | 0 to 3 |
| 2 | Velcro straps or 20 mm elastic, 300 mm | Hold the mouth plates to the paddles | 2 |

### Fasteners

See [FASTENERS.md](FASTENERS.md): one list with search words and counts. About £20 to £30 in assortment kits.

### Filament

None: everything is printed.

## Rough total still to spend

| | £ |
|---|---|
| Servos and horns | 25 to 35 |
| Lines | 10 to 15 |
| Electronics (scrap power supply) | 30 to 55 |
| DIY shed | 20 to 30 |
| Fasteners | 20 to 30 |
| **Total** | **about 105 to 165** |

All guesses. Tell me what the listings actually say and I'll tighten it up.

## Later: camera, mic and speech

| Part | How it fits |
|---|---|
| MAX98357A I2S amplifier (about £6) | Speech and lip sync on the ESP32. The firmware for it isn't written yet |
| Camera and microphone | Bolt to the printed `accessory_mount` (S2), which fits the teeth of a spare knuckle clamped on any post or pipe |
