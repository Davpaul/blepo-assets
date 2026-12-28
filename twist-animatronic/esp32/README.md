# ESP32 controller

Runs the servos through a **PCA9685 16-channel servo board** on I2C, from an ESP32 dev board. No Raspberry Pi. Written for the **ESP32-DevKitC-32 (ESP-WROOM-32, CH340C)**. It gives you the same web panel, limits, easing, saved poses, idle movement and head-turn mixing as the Pi version. It does not speak yet (see the end).

Tested: the firmware passes `tests/test_esp32.py` under normal Python with a fake PCA9685 on a fake I2C bus, matches the Pi version's maths, and the driver runs in the MicroPython 1.22 interpreter (a 2100 µs pulse comes out as 430 counts at 50 Hz). It has not been run on your board.

## ESP32 to servo board

| Servo board pin | ESP32 |
|---|---|
| VCC | 3V3 |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

The board's address is 0x40 (64 in `config.json`), the default with no address pads soldered.

## Which servo goes where

Each servo plugs into a channel on the servo board: orange on PWM, red on V+, brown on GND. A joint with `ch: null` in `config.json` is hidden in the panel.

| Joint | Channel | Servo |
|---|---|---|
| `yaw` body twist | 0 | MG996R |
| `lean_pitch` lean forward/back | 1 | 35 kg |
| `lean_roll` side lean | 2 | 35 kg |
| `head_yaw` head twist | 3 | MG996R |
| `head_pitch` head nod | 4 | MG996R |
| `head_roll` head tilt | 5 | MG996R |
| `jaw` | 6 | MG996R |
| `pan_l` | 8 | MG996R |
| `tilt_l` | 9 | MG996R |
| `ext_l` left arm piston | 10 | MG996R |
| `pan_r` | 12 | MG996R |
| `tilt_r` | 13 | MG996R |
| `ext_r` right arm piston | 14 when fitted (`null` now) | not bought |

## Power

- **Servos need their own supply** into the servo board's blue screw terminal: 5 to 6 V, 10 A. The ESP32 cannot power them. See docs/WIRING.md for which supply.
- The GND wire between the servo board and the ESP32 joins the grounds.
- Power the ESP32 from its USB socket.
- Power the servos **after** the ESP32 has started. A switch on the servo supply does it.
- If the 35 kg servos are the 270 degree kind, set their `range_deg` to 270.

## Install

1. On your computer: `pip install esptool mpremote`.
2. Download the MicroPython firmware for **ESP32_GENERIC** from micropython.org/download/ESP32_GENERIC (the newest stable `.bin`).
3. Plug the board in. Find its port (Windows `COM3` or similar, Mac `/dev/cu.usbserial-...`, Linux `/dev/ttyUSB0`). Windows and Mac may need the CH340 driver first.
4. Flash it. If it won't connect, hold the BOOT button while it starts:
   ```
   esptool --chip esp32 --port PORT erase_flash
   esptool --chip esp32 --port PORT --baud 460800 write_flash -z 0x1000 firmware.bin
   ```
5. Edit `config.json` and put your Wi-Fi name and password in `wifi`. If you leave them blank, the ESP32 makes its own network called `Twist` (password `twistpuppet`).
6. Copy the three files on and restart:
   ```
   mpremote connect PORT cp main.py : + cp config.json : + cp panel.html : + reset
   ```
7. Open the serial console (`mpremote connect PORT repl`) to see the address. Then go to `http://twist.local` or the IP it prints. On its own network it is `http://192.168.4.1`.

## First run

1. Leave the servo supply **off**. Open the panel and check it loads.
2. Turn the servo supply on. Press **Home**. Every servo goes to centre and stays there. Fit each horn now, at centre, as the build guide says.
3. Work through the calibration section as in Stage 11 of the build guide (docs/BUILD.md).
4. Press **Save calibration**. That writes `config.json` on the board.

## When you add the right arm piston

Plug it into channel 14, set `ext_r`'s `ch` in `config.json` to 14, and copy the file across again. Leave the lean limits at the safe ±22 degrees until you've tested.

## What it does not do yet

- **Speech and lip sync.** On the Pi this plays audio and moves the jaw with it. Here you can move the jaw by hand from the panel. Speech needs a small amplifier (MAX98357A, about £6) and clips stored on the board. It can be added, and I would do that next.
- **Gamepad and sound buttons** from the Pi panel are dropped or hidden.
