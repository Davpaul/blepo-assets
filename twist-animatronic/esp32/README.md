# ESP32 controller

Runs the servos straight from an ESP32 dev board, with no Raspberry Pi and no PCA9685. Written for the **ESP32-DevKitC-32 (ESP-WROOM-32, CH340C)**. It gives you the same web panel, limits, easing, saved poses, idle movement and head-turn mixing as the Pi version. It does not speak yet (see the end).

Tested: the firmware passes `tests/test_esp32.py` under normal Python with a fake PWM, matches the Pi version's maths, and loads and runs in the MicroPython 1.22 interpreter. It has not been run on your board.

## Which servo goes where

Signal wire (orange or yellow) to the GPIO shown. Only the servos you have are wired. The other two joints have `pin: null` in `config.json`, so the panel hides them until you add a pin.

| Joint | GPIO | Servo |
|---|---|---|
| `yaw` body twist | 13 | MG996R |
| `lean_pitch` lean forward/back | 14 | 25 kg servo |
| `head_yaw` head twist | 16 | MG996R |
| `head_roll` head tilt | 17 | MG996R |
| `head_pitch` head nod | 18 | MG996R |
| `jaw` | 19 | MG996R |
| `pan_l` | 21 | MG996R |
| `tilt_l` | 22 | MG996R |
| `ext_l` left arm piston | 23 | MG996R |
| `pan_r` | 25 | MG996R |
| `tilt_r` | 26 | MG996R |
| `lean_roll` side lean | 27 | not fitted |
| `ext_r` right arm piston | 32 | not fitted |

These pins avoid the ones that cause trouble on this board (6 to 11 are the flash, 12 can stop it booting, 0 and 2 and 15 are boot pins, 34 to 39 can't output).

## Power

- **Servos need their own supply**: 5 to 6 V, 5 A or more (an old PC power supply's 5 V rail works). The ESP32 cannot power them.
- **Join the grounds.** Servo supply ground, ESP32 GND and every servo's brown wire go together.
- Put a **1000 uF capacitor** across the servo supply near the servos.
- Power the ESP32 from its USB socket.
- Power the servos **after** the ESP32 has started, or the pins can twitch them at boot. A switch on the servo supply does it.
- The 25 kg servo wants 6 V or more for its full torque. At 5 V expect about 21 kg.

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

## When you add the missing servos

Wire the signal wire to GPIO 27 (side lean) or GPIO 32 (right arm piston), set that joint's `pin` in `config.json` to the number, and copy the file across again. Leave the 25 kg servo's `lean_pitch` limits at the safe ±22 degrees until you've tested.

## What it does not do yet

- **Speech and lip sync.** On the Pi this plays audio and moves the jaw with it. Here you can move the jaw by hand from the panel. Speech needs a small amplifier (MAX98357A, about £6) and clips stored on the board. It can be added, and I would do that next.
- **Gamepad and sound buttons** from the Pi panel are dropped or hidden.
