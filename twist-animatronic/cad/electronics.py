"""Electronics on the fixed plate, drawn well enough to recognise: the ESP32 on its screw-terminal breakout,
a PCA9685 16-channel servo board (Adafruit-size, 62.5 x 25.4 mm) and the power-in parts.

All positions are in the rig's axes: +y is the front (Twist faces +y), the plate's top face is at z0.
"""
import cadquery as cq

GREEN = (0.10, 0.45, 0.22)
BLUE_T = (0.15, 0.35, 0.80)
BLACK = (0.10, 0.10, 0.11)
SILVER = (0.78, 0.78, 0.80)
GOLD = (0.85, 0.68, 0.20)
PURPLE = (0.25, 0.20, 0.55)
RED = (0.85, 0.12, 0.10)
CAP = (0.15, 0.25, 0.60)

ESP_C = (-150.0, 79.5)                   # breakout, front left
PCA_C = (-147.5, 30.0)                   # servo board, just behind it
PCA_W, PCA_H = 62.5, 25.4
STANDOFF = 7.0
PCB_T = 1.6
PITCH = 2.54

# channel -> joint (matches esp32/config.json). Groups of four along the board.
CHANNELS = {0: 'yaw', 1: 'lean_pitch', 2: 'lean_roll', 3: 'head_yaw', 4: 'head_pitch', 5: 'head_roll', 6: 'jaw',
            8: 'pan_l', 9: 'tilt_l', 10: 'ext_l', 12: 'pan_r', 13: 'tilt_r', 14: 'ext_r'}
CTRL = ['GND', 'OE', 'SCL', 'SDA', 'VCC', 'V+']       # 6-pin header at each short end, from the back edge forward

# ESP32-DevKitC 38-pin, antenna end toward +x (toward the middle of the plate), USB toward the left edge.
J2 = ['3V3', 'EN', 'VP', 'VN', '34', '35', '32', '33', '25', '26', '27', '14', '12', 'GND', '13', 'D2', 'D3', 'CMD', '5V']
J3 = ['GND', '23', '22', 'TX', 'RX', '21', 'GND', '19', '18', '5', '17', '16', '4', '0', '2', '15', 'D1', 'D0', 'CLK']
TERM_PITCH = 3.5
I2C_WIRES = [('VCC', 'J2', '3V3', (0.85, 0.12, 0.10)), ('GND', 'J3', 'GND', (0.10, 0.10, 0.11)),
             ('SDA', 'J3', '21', (0.20, 0.55, 0.95)), ('SCL', 'J3', '22', (0.95, 0.80, 0.10))]


def box(cx, cy, z0, w, h, t):
    return cq.Workplane().box(w, h, t, centered=(True, True, False)).translate((cx, cy, z0)).val()


def cyl(cx, cy, z0, r, h):
    return cq.Workplane().circle(r).extrude(h).translate((cx, cy, z0)).val()


def term_xy(side, i):
    """Centre of terminal i (0 = antenna end) on row J2 (front) or J3 (back) of the breakout."""
    x = ESP_C[0] + 31.5 - i * TERM_PITCH
    y = ESP_C[1] + (22.5 if side == 'J2' else -22.5)
    return x, y


def term_by_name(side, name):
    return term_xy(side, (J2 if side == 'J2' else J3).index(name))


def ch_x(ch):
    g, k = divmod(ch, 4)
    return PCA_C[0] - 22.9 + g * 13.97 + k * PITCH


def row_y(row):
    """row 0 = PWM (signal, nearest the chip), 1 = V+, 2 = GND (nearest the back edge)."""
    return PCA_C[1] - PCA_H / 2 + 7.6 - row * PITCH


def ctrl_xy(name, end=+1):
    i = CTRL.index(name)
    return PCA_C[0] + end * (PCA_W / 2 - 2.5), PCA_C[1] - 6.35 + i * PITCH


TERM_C = (PCA_C[0], PCA_C[1] + PCA_H / 2 - 4.5)          # power screw terminal, middle of the front edge


def parts(z0):
    """List of (name, shape, colour)."""
    out = []
    zp = z0 + STANDOFF
    # ---- ESP32 breakout
    pcb = box(ESP_C[0], ESP_C[1], zp, 70, 55, PCB_T)
    for sx in (-31, 31):
        for sy in (-23.5, 23.5):
            pcb = pcb.cut(cyl(ESP_C[0] + sx, ESP_C[1] + sy, zp - 1, 1.6, 4))
            pcb = pcb.fuse(cyl(ESP_C[0] + sx, ESP_C[1] + sy, z0, 2.5, STANDOFF).cut(cyl(ESP_C[0] + sx, ESP_C[1] + sy, z0, 1.2, STANDOFF)))
    out.append(('esp32_board', pcb, GREEN))
    terms = None
    for side in ('J2', 'J3'):
        for i in range(19):
            x, y = term_xy(side, i)
            t = box(x, y, zp + PCB_T, TERM_PITCH - 0.3, 7.5, 8.5)
            t = t.cut(cyl(x, y + (1.6 if side == 'J2' else -1.6), zp + PCB_T + 6.5, 1.1, 3))
            t = t.cut(box(x, y + (3.4 if side == 'J2' else -3.4), zp + PCB_T + 1.5, 2.2, 1.5, 2.6))
            terms = t if terms is None else terms.fuse(t)
    out.append(('esp32_terminals', terms, BLUE_T))
    zh = zp + PCB_T
    hdr = box(ESP_C[0], ESP_C[1] + 11.4, zh, 48.3, 2.6, 8.5).fuse(box(ESP_C[0], ESP_C[1] - 11.4, zh, 48.3, 2.6, 8.5))
    dev = box(ESP_C[0] - 2, ESP_C[1], zh + 8.5, 55, 28, PCB_T)
    out.append(('esp32_devkit', dev.fuse(hdr), BLACK))
    can = box(ESP_C[0] + 12, ESP_C[1], zh + 8.5 + PCB_T, 18, 16, 3.2)
    usb = box(ESP_C[0] - 28.5, ESP_C[1], zh + 8.5 + PCB_T, 6, 8, 3)
    btn = box(ESP_C[0] - 25, ESP_C[1] + 9, zh + 8.5 + PCB_T, 3.5, 3.5, 1.5).fuse(box(ESP_C[0] - 25, ESP_C[1] - 9, zh + 8.5 + PCB_T, 3.5, 3.5, 1.5))
    out.append(('esp32_module', can.fuse(usb).fuse(btn), SILVER))
    # ---- PCA9685 servo board
    b = box(PCA_C[0], PCA_C[1], zp, PCA_W, PCA_H, PCB_T)
    for sx in (-27.9, 27.9):
        for sy in (-9.0, 9.0):
            b = b.cut(cyl(PCA_C[0] + sx, PCA_C[1] + sy, zp - 1, 1.3, 4))
            b = b.fuse(cyl(PCA_C[0] + sx, PCA_C[1] + sy, z0, 2.5, STANDOFF).cut(cyl(PCA_C[0] + sx, PCA_C[1] + sy, z0, 1.0, STANDOFF)))
    out.append(('pca_board', b, PURPLE))
    zb = zp + PCB_T
    plast, pins = None, None
    pts = [(ch_x(c), row_y(r)) for c in range(16) for r in range(3)]
    for end in (-1, 1):
        pts += [ctrl_xy(n, end) for n in CTRL]
    for x, y in pts:
        p = box(x, y, zb, 2.5, 2.5, 2.5)
        plast = p if plast is None else plast.fuse(p)
        q = box(x, y, zb + 2.5, 0.64, 0.64, 6)
        pins = q if pins is None else pins.fuse(q)
    plast = plast.fuse(box(PCA_C[0] + 4, PCA_C[1] + 3.5, zb, 7.5, 7.5, 1.2))      # the PCA9685 chip
    out.append(('pca_headers', plast, BLACK))
    out.append(('pca_pins', pins, GOLD))
    out.append(('pca_terminal', box(TERM_C[0], TERM_C[1], zb, 10, 7.5, 10), BLUE_T))
    out.append(('pca_cap', cyl(TERM_C[0] + 12, TERM_C[1] - 1, zb, 4, 12), CAP))
    # ---- power in: DC jack adapter at the front edge, switch beside the boards
    jack = box(-97, 100, z0, 14, 18, 11).fuse(cq.Workplane('XZ').circle(5).extrude(-12).translate((-97, 109, z0 + 5.5)).val())
    out.append(('power_jack', jack, BLACK))
    out.append(('power_switch', box(-97, 72, z0, 15, 22, 13), BLACK))
    out.append(('power_switch_rocker', box(-97, 72, z0 + 13, 9, 12, 3), RED))
    return out


def wire_routes(z0):
    """(name, points, colour) for the fixed wiring on the plate: power in and the four I2C wires."""
    zp = z0 + STANDOFF + PCB_T
    out = []
    tx, ty = TERM_C
    # power: jack -> switch -> V+ (red); jack -> GND (black). The fuse is on the brick's lead, off the plate.
    out.append(('red', [(-94, 91, z0 + 4), (-94, 83, z0 + 4)], RED))
    out.append(('red', [(-94, 61, z0 + 4), (-94, 50, z0 + 4), (tx - 2.5, 50, zp + 9), (tx - 2.5, ty + 4.5, zp + 7)], RED))
    out.append(('black', [(-101, 91, z0 + 3), (-104, 62, z0 + 3), (-104, 47, z0 + 3), (tx + 2.5, 47, zp + 9), (tx + 2.5, ty + 4.5, zp + 7)], BLACK))
    # four wires: control header at the right-hand end -> ESP32 terminals
    for pin, side, term, col in I2C_WIRES:
        x, y = ctrl_xy(pin, +1)
        ex, ey = term_by_name(side, term)
        h = zp + 12
        pts = [(x, y, zp + 9), (x + 4, y, h)]
        if side == 'J3':
            pts += [(ex, ey - 9, h), (ex, ey - 6.5, zp + 5), (ex, ey - 3.6, zp + 3)]
        else:                                     # 3V3 is on the far row: over the ESP32
            hh = zp + 22
            pts += [(ex + 6, y + 6, hh), (ex + 6, ey + 6, hh), (ex, ey + 6, zp + 6), (ex, ey + 3.6, zp + 3)]
        out.append((pin, pts, col))
    return out


def plug_point(ch, z0):
    """Where a servo lead arrives at channel ch (above the pins, from the back)."""
    return (ch_x(ch), row_y(2) - 4, z0 + STANDOFF + PCB_T + 12)


def channel_of(joint):
    for c, j in CHANNELS.items():
        if j == joint:
            return c
    raise KeyError(joint)
