# Shopping list

> **Version 3 layout (December 2026):** parts of this page still describe version 2. See [CHANGES_v3.md](CHANGES_v3.md) for what changed, what to print and the hardware differences.

Everything that does not come off the printer. Prices are rough, in USD, late 2026.

About the links: Adafruit and Raspberry Pi links go to the exact product. For generic parts (servos, screws, converters) the link is a search, because individual marketplace listings vanish every few months. Any listing matching the spec column will do. I don't know which country you're in, so swap amazon.com for your local store.

## Servos

Only the head-twist servo rides inside the puppet now, and no servo carries another servo in the head, so cheap ones do the job.

| Qty | Part | Spec to match | Used for | Approx | Link |
|---|---|---|---|---|---|
| 11 | MG996R servo, 180° | Metal gear, 40 x 20 mm body, 25T spline | Body twist, head twist, nod, tilt, jaw, and all six arm-unit servos | $5 ea ($3.50 on AliExpress) | [Amazon](https://www.amazon.com/s?k=MG996R+servo+180+degree+4+pack) · [AliExpress](https://www.aliexpress.com/wholesale?SearchText=MG996R+servo+180) |
| 2 | DS3218 digital servo, 180° | 20 kg·cm, same body and spline | Body lean. These two hold the whole rig up, so they stay strong | $13 ea | [Amazon](https://www.amazon.com/s?k=DS3218+20kg+servo+180+degree) · [AliExpress](https://www.aliexpress.com/wholesale?SearchText=DS3218+20kg+servo+180) |
| 15 | 25T aluminium disc horn | 20 mm disc, 4 x M3 tapped holes on a 14 mm circle | One per servo, two spare | $1 ea | [Amazon](https://www.amazon.com/s?k=25T+aluminum+servo+horn+disc+M3) · [AliExpress](https://www.aliexpress.com/wholesale?SearchText=25T+aluminum+servo+horn+disc) |
| 10 | Servo extension lead, 500 mm | 3-pin JR/Futaba style, 22 AWG | Head twist, arm units | $8 / 10 | [Amazon](https://www.amazon.com/s?k=servo+extension+cable+500mm+22awg) |

Make sure the MG996R listing says 180°. The 360° "continuous" version looks identical and will not work.

## Cables

| Qty | Part | Spec to match | Approx | Link |
|---|---|---|---|---|
| 5 m | PTFE tube | 2 mm inside, 4 mm outside. Sold as 3D printer Bowden tube | $7 | [Amazon](https://www.amazon.com/s?k=PTFE+tube+2mm+ID+4mm+OD) · [AliExpress](https://www.aliexpress.com/wholesale?SearchText=PTFE+tube+2x4mm) |
| 10 m | Braided fishing line | PE / Dyneema / Spectra, 0.4 to 0.5 mm, 50 lb or more. It must be braid: nylon monofilament stretches | $7 | [Amazon](https://www.amazon.com/s?k=braided+fishing+line+65lb) |
| 1 | Elastic for the jaw | A few rubber bands or hair elastics, or a 5 x 30 mm extension spring | $2 | Any supermarket |

## Electronics

| Qty | Part | Spec to match | Approx | Link |
|---|---|---|---|---|
| 1 | Raspberry Pi Zero 2 W with headers | Any Pi with a 40-pin header works. Get a Pi 4 or 5 if you plan to do vision or AI voice on board later | $18 | [raspberrypi.com](https://www.raspberrypi.com/products/raspberry-pi-zero-2-w/) |
| 1 | microSD card, 32 GB | Class 10 / A1 | $8 | [Amazon](https://www.amazon.com/s?k=32GB+microSD+A1) |
| 2 | PCA9685 16-channel servo driver | I2C, 12-bit. The generic boards are fine | $4 ea | [Amazon](https://www.amazon.com/s?k=PCA9685+16+channel+servo+driver) · [Adafruit 815](https://www.adafruit.com/product/815) |
| 1 | MAX98357A I2S amplifier | 3 W mono, class D | $6 | [Adafruit 3006](https://www.adafruit.com/product/3006) |
| 1 | Speaker, 4 Ω, 3 to 5 W | 40 to 57 mm across. The printed cradle takes anything in that range | $5 | [Adafruit 3968](https://www.adafruit.com/product/3968) |
| 1 | 12 V 10 A DC power supply | Enclosed "brick" type with 5.5 x 2.1 mm barrel plug | $20 | [Amazon](https://www.amazon.com/s?k=12V+10A+power+supply+adapter+5.5x2.1) |
| 1 | Barrel jack to screw terminal adapter | 5.5 x 2.1 mm female | $1 | [Amazon](https://www.amazon.com/s?k=5.5x2.1+female+barrel+jack+screw+terminal) |
| 1 | Buck converter, 20 A adjustable | 12 V in, set to 6.0 V out, 300 W class | $12 | [Amazon](https://www.amazon.com/s?k=300W+20A+DC+DC+buck+converter+adjustable) |
| 1 | Buck converter, 12 V to 5 V 3 A USB | Micro-USB plug for a Pi Zero, USB-C for a Pi 4/5 | $8 | [Amazon](https://www.amazon.com/s?k=12V+to+5V+3A+buck+converter+micro+usb) |
| 1 | Inline blade fuse holder + 10 A fuse | 16 AWG leads | $5 | [Amazon](https://www.amazon.com/s?k=inline+blade+fuse+holder+16awg) |
| 1 | Rocker switch | 12 V, 10 A or more | $3 | [Amazon](https://www.amazon.com/s?k=rocker+switch+12V+16A) |
| 2 | Electrolytic capacitor | 1000 µF, 16 V. One per servo board | $1 | [Amazon](https://www.amazon.com/s?k=1000uF+16V+electrolytic+capacitor) |
| 2 m | Silicone wire, 16 AWG, red + black | Servo power | $8 | [Amazon](https://www.amazon.com/s?k=16awg+silicone+wire+red+black) |
| 1 | Jumper wire set | Female-female, 200 mm | $5 | [Amazon](https://www.amazon.com/s?k=dupont+jumper+wires+female+female+20cm) |
| 1 | Nylon standoff kit, M2.5 | For screwing boards to plywood | $8 | [Amazon](https://www.amazon.com/s?k=M2.5+nylon+standoff+kit) |
| 1 | Cable ties + spiral wrap | 100 x 2.5 mm ties | $5 | [Amazon](https://www.amazon.com/s?k=spiral+cable+wrap+6mm) |

## From the hardware store

This is where timber and pipe save a lot of print time.

| Qty | Part | Spec | Notes |
|---|---|---|---|
| 1.5 m | PVC pressure pipe, 26.7 mm outside diameter | Sold as 3/4 inch Schedule 40 (US) or 20 mm PN12/PN18 (AU/NZ) | Boom, mast, entry pipe, outrigger. A hacksaw cuts it. Measure the outside with calipers before printing clamps |
| | *Stiffer alternative* | 25 mm aluminium tube or 25 mm hardwood dowel | Print the clamps from the `pipe_25.0mm` folder instead. Recommended if Twist is heavy or you want crisp, wobble-free moves |
| 1 | Plywood, 12 mm, about 180 x 400 mm | Any flat offcut | Two decks: 170 x 170 fixed, 180 x 180 turntable |
| 1 | Plywood or MDF, 9 mm, 230 x 175 mm | | Electronics board: carries the Pi, driver boards and the three pull units. Clamps to the mast |
| 1 | Lazy susan bearing, 150 mm (6 inch) | Steel, ball bearing, about 8.5 mm thick | Carries the whole rig so the twist servo only has to turn it. [Amazon](https://www.amazon.com/s?k=6+inch+lazy+susan+bearing) |
| 1 | 1/4"-20 hex nut | Zinc or stainless | Tripod thread. Light stands need a 5/8" spigot to 1/4" adapter |
| 2 | Velcro strap or 20 mm elastic, 300 mm | | Holds the puppet's mouth plates to the paddles |
| | *Optional* 3 mm plywood or acrylic | 115 x 56 mm x 2 | Cut the mouth paddles instead of printing them (use `paddle.stl` as a template) |

## Fasteners

See [FASTENERS.md](FASTENERS.md). It is the one list to buy, with search words and counts.

## Printed instead of bought

These are in `print/scad/` (see the README there) and come off the same printer, so you can skip them in the lists above: M5 washers (40), M6 wing nuts (use plain M6 nuts in the printed knobs), M2.5 standoffs, the cable ties for the sheaths (printed clips), and GT2 pulleys if you go stepper.

## Later: camera and microphone

Nothing to buy now. The design leaves room for them:

| Part | How it fits |
|---|---|
| [Raspberry Pi Camera Module 3](https://www.raspberrypi.com/products/camera-module-3/) (plus the Zero cable) | Plugs into the Pi's camera port. Bolt it to the printed `accessory_mount`, which clips to any knuckle, or hide it in the puppet |
| USB microphone or [Adafruit I2S mic 3421](https://www.adafruit.com/product/3421) | USB is plug and play. The I2S mic shares the amplifier's clock pins (see WIRING.md) |
| 3 spare servo channels on each driver board | Eyebrows, eyelids, ears |

## Rough total

| | Everything new, Amazon-style prices | AliExpress prices, scrap power supply |
|---|---|---|
| Servos, horns, leads | $105 | $70 |
| Electronics | $105 | $55 |
| Cables | $16 | $10 |
| Hardware store | $45 | $45 (less with offcuts) |
| Fasteners | $30 | $20 |
| Filament | $30 | $25 |
| **Total** | **about $330** | **about $225** |

The first version was about $400 to $420 on the same basis as the left column.

## Free from scrap

- **Old desktop PC power supply (ATX).** Its 5 V rail gives 15 A or more. That replaces the 12 V brick and both buck converters: run the servos and the Pi from 5 V. Join the green wire to any black wire to switch it on. The MG996Rs are a little weaker at 5 V than at 6 V but still well inside what the cables need.
- **Printers and scanners.** Keep the smooth steel rods, belts, springs and screws. The motors need the stepper version of the pull unit, which I'll draw once you know what motors you have.
- **Plywood, pipe and fasteners** from offcuts.
