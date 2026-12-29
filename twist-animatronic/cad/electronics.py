"""Electronics on the fixed plate, drawn well enough to recognise: the ESP32 on its screw-terminal breakout,
a PCA9685 16-channel servo board (Adafruit-size, 62.5 x 25.4 mm) and the power-in parts.
Power comes from an old PC (ATX) supply on the floor: its 5 V wires arrive at the front edge, through a fuse,
into two Wago splitters. The switch works the supply's green power-on wire. Its purple standby wire feeds the ESP32's USB.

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

ESP_C = (-150.0, 78.0)                   # breakout, front left (inside the printed box, see ebox.py)
PCA_C = (-147.5, 31.0)                   # servo board, just behind it
FLOOR = 2.4                              # box floor: the boards sit on its bosses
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
# Lever connectors stand on the box's inside walls, wire holes facing down, levers facing into the box.
# (centre x, centre y, length along the wall, wall normal direction)
WAGO_L5, WAGO_L3, WAGO_T, WAGO_D = 29.6, 20.0, 8.5, 18.6   # 221-415 / 221-413 length, thickness, depth (guess for 413)
WAGO_Z = 11.0                                              # bottom (wire holes) above the floor
WAGOS = {'wago_neg': (-86.4 - WAGO_T / 2, 33.8, WAGO_L5, 'y'),     # GND, lower right wall
         'wago_pos': (-72.4 - WAGO_T / 2, 69.0, WAGO_L5, 'y'),     # +5 V, upper right wall
         'wago_join': (-102.0, 105.6 - WAGO_T / 2, WAGO_L3, 'x')}  # PSU red + fuse in, on the front wall
FUSE_C = (-93.0, 75.0)                                     # inline fuse holder lying on the floor, along y
SWITCH_C = (-150.0, 33.0)                                  # in the front wall: x, height above the floor
USBA_C = (-177.0, 33.0)                                    # USB-A power socket in the front wall
GLAND_C = (-80.0, 30.0)                                    # PSU cable in, front wall
ENTRY = (GLAND_C[0], 108.0)
GREYC, ORANGE_L = (0.86, 0.86, 0.88), (0.95, 0.50, 0.10)


def wago_hole(nm, k, z0):
    """Wire hole k (0 at one end) on the underside of a wall-mounted lever connector."""
    cx, cy, L, ax = WAGOS[nm]
    off = -L / 2 + 3.0 + k * 5.9
    z = z0 + FLOOR + WAGO_Z
    return (cx, cy + off, z) if ax == 'y' else (cx + off, cy, z)


def comb_x(ch):
    """x of the back-wall slot that channel ch's lead goes out through."""
    return -182.0 + ch * 5.25


def parts(z0):
    """List of (name, shape, colour)."""
    out = []
    zf = z0 + FLOOR
    zp = zf + STANDOFF
    # ---- ESP32 breakout
    pcb = box(ESP_C[0], ESP_C[1], zp, 70, 55, PCB_T)
    for sx in (-31, 31):
        for sy in (-23.5, 23.5):
            pcb = pcb.cut(cyl(ESP_C[0] + sx, ESP_C[1] + sy, zp - 1, 1.6, 4))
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
    # ---- lever connectors on the walls, fuse on the floor, switch and USB socket in the front wall
    for nm, (cx, cy, L, ax) in WAGOS.items():
        z = zf + WAGO_Z
        if ax == 'y':
            body = box(cx, cy, z, WAGO_T, L, WAGO_D)
            lev = None
            for k in range(int(round((L - 6) / 5.9)) + 1):
                q = box(cx - WAGO_T / 2 - 1.2, cy - L / 2 + 3.0 + k * 5.9, z + 4, 2.5, 4.6, 11)
                lev = q if lev is None else lev.fuse(q)
        else:
            body = box(cx, cy, z, L, WAGO_T, WAGO_D)
            lev = None
            for k in range(int(round((L - 6) / 5.9)) + 1):
                q = box(cx - L / 2 + 3.0 + k * 5.9, cy - WAGO_T / 2 - 1.2, z + 4, 4.6, 2.5, 11)
                lev = q if lev is None else lev.fuse(q)
        out.append((nm, body, GREYC))
        out.append((nm + '_levers', lev, ORANGE_L))
    out.append(('power_fuse', box(FUSE_C[0], FUSE_C[1], zf, 20, 40, 14), BLACK))
    out.append(('power_fuse_blade', box(FUSE_C[0], FUSE_C[1] + 6, zf + 14, 6, 12, 3), (0.20, 0.45, 0.90)))
    sx, sz = SWITCH_C
    out.append(('power_switch', box(sx, 105.6 - 11, zf + sz - 6.5, 19, 22, 13), BLACK))
    out.append(('power_switch_rocker', cq.Workplane('XZ').rect(21, 15).extrude(-3).translate((sx, 109.4, zf + sz)).val(), RED))
    ux, uz = USBA_C
    out.append(('power_usb', box(ux, 105.6 - 10, zf + uz - 5, 16, 20, 1.6).fuse(box(ux, 105.6 - 7, zf + uz - 3.4, 13, 14, 5.7)), SILVER))
    return out


def wire_routes(z0):
    """(name, points, colour) for the fixed wiring on the plate: power in and the four I2C wires."""
    zf = z0 + FLOOR
    zp = zf + STANDOFF + PCB_T
    out = []
    tx, ty = TERM_C
    zw = zf + 3
    ex, ey = GLAND_C[0], 105.6
    gz = zf + GLAND_C[1]
    up = lambda q, dz=6: (q[0], q[1], q[2] - dz)
    j0, j1, j2 = (wago_hole('wago_join', k, z0) for k in range(3))
    p0, p1, p2, p3 = (wago_hole('wago_pos', k, z0) for k in range(4))
    n0, n1, n2, n3 = (wago_hole('wago_neg', k, z0) for k in range(4))
    fz = zf + 7
    f_in, f_out = (FUSE_C[0], FUSE_C[1] + 22, fz), (FUSE_C[0], FUSE_C[1] - 22, fz)
    # PSU red pair -> join; join -> fuse -> + Wago
    out.append(('red', [(ex - 2, ey + 12, gz), (ex - 2, ey - 4, gz), (j0[0], ey - 14, gz - 8), up(j0, 4), j0], RED))
    out.append(('red', [j1, up(j1, 8), (j1[0] + 4, 92, zw + 6), (f_in[0], f_in[1] + 6, fz), f_in], RED))
    out.append(('red', [f_out, (f_out[0], f_out[1] - 6, fz), (p0[0] - 8, p0[1] - 2, zw), up(p0, 10), p0], RED))
    # PSU black pair -> GND Wago
    out.append(('black', [(ex + 2, ey + 12, gz), (ex + 2, ey - 4, gz), (-78, 80, zw + 4), (-78, 52, zw), (n0[0] - 6, n0[1], zw), up(n0, 8), n0], BLACK))
    # Wagos -> servo board terminal
    out.append(('red', [p1, up(p1, 8), (p1[0] - 12, p1[1], zw), (tx - 2.5, 50, zw + 4), (tx - 2.5, ty + 6, zp + 9), (tx - 2.5, ty + 4.5, zp + 7)], RED))
    out.append(('black', [n1, up(n1, 8), (n1[0] - 10, n1[1], zw), (tx + 2.5, ty + 3, zw + 2), (tx + 2.5, ty + 4.5, zp + 7)], BLACK))
    # lean servos' red and brown, in through the hole in the back wall
    for q, c, dx in ((p2, RED, -97), (p3, RED, -95), (n2, BLACK, -93), (n3, BLACK, -91)):
        out.append(('lean', [(dx, 8, zf + 8), (dx, 16.4, zf + 8), (dx, 22, zw), (q[0] - 8, q[1], zw), up(q, 8), q], c))
    # green + black to the switch, purple + black to the USB socket, along the front wall inside
    sx, sz = SWITCH_C
    for k, (c, xe, ze) in enumerate(((((0.1, 0.65, 0.2)), sx + 4, zf + sz - 7), (BLACK, sx - 4, zf + sz - 7),
                                     ((0.55, 0.25, 0.70), USBA_C[0] + 3, zf + USBA_C[1] - 3), (BLACK, USBA_C[0] - 3, zf + USBA_C[1] - 3))):
        yy = 103.5 - k * 1.6
        out.append(('thin', [(ex - 6 - k * 1.5, ey + 12, gz), (ex - 6 - k * 1.5, yy, gz), (xe, yy, zf + 40 - k), (xe, 96, ze)], c))
    # USB lead outside: front socket round the corner into the ESP32's USB-C at the left wall
    uy, uzz = ESP_C[1], zp + PCB_T + 8.5 + PCB_T + 1.5
    out.append(('usb', [(USBA_C[0], 112, zf + USBA_C[1]), (USBA_C[0], 122, zf + USBA_C[1]), (-198, 118, zf + 25), (-200, uy, uzz), (-191, uy, uzz), (-183, uy, uzz)], (0.55, 0.55, 0.58)))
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
    return (ch_x(ch), row_y(2) - 4, z0 + FLOOR + STANDOFF + PCB_T + 12)


def channel_of(joint):
    for c, j in CHANNELS.items():
        if j == joint:
            return c
    raise KeyError(joint)
