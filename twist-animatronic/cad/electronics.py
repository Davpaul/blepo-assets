"""Electronics on the fixed plate, drawn well enough to recognise: the ESP32 on its screw-terminal breakout,
the servo bus board (stripboard, 13 columns of 3 pins, capacitor, power terminal) and the power-in parts.

All positions are in the rig's axes: +y is the front (Twist faces +y), the plate's top face is at z0.
"""
import cadquery as cq

GREEN = (0.10, 0.45, 0.22)
BLUE_T = (0.15, 0.35, 0.80)
BLACK = (0.10, 0.10, 0.11)
SILVER = (0.78, 0.78, 0.80)
GOLD = (0.85, 0.68, 0.20)
STRIP = (0.75, 0.50, 0.28)
RED = (0.85, 0.12, 0.10)
CAP = (0.15, 0.25, 0.60)

# Breakout: 70 x 55, front left. Bus board: 75 x 38, just behind it.
ESP_C = (-150.0, 79.5)
BUS_C = (-147.5, 32.0)
STANDOFF = 7.0
PCB_T = 1.6
COLS = 13
HOLE = 2.54
NX, NY = 31, 15                         # stripboard holes: 31 along each copper track, 15 tracks
TR_S, TR_P, TR_N = 6, 7, 8              # tracks for signal, + and - (track 0 is the front edge)
PIN_I = [3 + 2 * k for k in range(COLS)]    # hole along the track for each column's pins
WIRE_I = [4 + 2 * k for k in range(COLS)]   # hole next to it for the signal wire to the ESP32
CUT_AFTER = [4 + 2 * k for k in range(COLS - 1)]   # knife cut in the signal track after this hole
CAP_HOLES = ((0, TR_P), (2, TR_N))      # capacitor legs: + leg in the + track, stripe leg in the - track
GND_HOLE = (28, TR_N)                   # ground link to the ESP32
PWR_HOLES = ((30, TR_P), (30, TR_N))    # supply wires soldered on here, on the bare wire
BUS_W, BUS_H = 80.0, 38.0
GPIOS = [13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32]

# ESP32-DevKitC 38-pin, antenna end toward +x (toward the middle of the plate), USB toward the left edge.
J2 = ['3V3', 'EN', 'VP', 'VN', '34', '35', '32', '33', '25', '26', '27', '14', '12', 'GND', '13', 'D2', 'D3', 'CMD', '5V']
J3 = ['GND', '23', '22', 'TX', 'RX', '21', 'GND', '19', '18', '5', '17', '16', '4', '0', '2', '15', 'D1', 'D0', 'CLK']
TERM_PITCH = 3.5


def box(cx, cy, z0, w, h, t):
    return cq.Workplane().box(w, h, t, centered=(True, True, False)).translate((cx, cy, z0)).val()


def cyl(cx, cy, z0, r, h):
    return cq.Workplane().circle(r).extrude(h).translate((cx, cy, z0)).val()


def term_xy(side, i):
    """Centre of terminal i (0 = antenna end) on row J2 (front) or J3 (back) of the breakout."""
    x = ESP_C[0] + 31.5 - i * TERM_PITCH
    y = ESP_C[1] + (22.5 if side == 'J2' else -22.5)
    return x, y


def gpio_term(g):
    s = str(g)
    if s in J3:
        return 'J3', J3.index(s)
    return 'J2', J2.index(s)


def hole_xy(i, j):
    return BUS_C[0] + (i - (NX - 1) / 2) * HOLE, BUS_C[1] + ((NY - 1) / 2 - j) * HOLE


def bus_col_x(k):
    return hole_xy(PIN_I[k], 0)[0]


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
    # ---- servo bus board
    bus = box(BUS_C[0], BUS_C[1], zp, BUS_W, BUS_H, PCB_T)
    for sx in (-37, 37):
        for sy in (-15.5, 15.5):
            bus = bus.cut(cyl(BUS_C[0] + sx, BUS_C[1] + sy, zp - 1, 1.6, 4))
            bus = bus.fuse(cyl(BUS_C[0] + sx, BUS_C[1] + sy, z0, 2.5, STANDOFF).cut(cyl(BUS_C[0] + sx, BUS_C[1] + sy, z0, 1.2, STANDOFF)))
    out.append(('bus_board', bus, STRIP))
    zb = zp + PCB_T
    plast, pins = None, None
    for k in range(COLS):
        for j in (TR_S, TR_P, TR_N):
            x, y = hole_xy(PIN_I[k], j)
            p = box(x, y, zb, 2.5, 2.5, 2.5)
            plast = p if plast is None else plast.fuse(p)
            q = box(x, y, zb + 2.5, 0.64, 0.64, 6)
            pins = q if pins is None else pins.fuse(q)
    out.append(('bus_headers', plast, BLACK))
    out.append(('bus_pins', pins, GOLD))
    (a, b), (c_, d_) = hole_xy(*CAP_HOLES[0]), hole_xy(*CAP_HOLES[1])
    out.append(('bus_cap', cyl((a + c_) / 2, (b + d_) / 2 - 7, zb, 5, 16), CAP))
    # ---- power in: DC jack adapter at the front edge, switch and fuse on the lead
    jack = box(-97, 100, z0, 14, 18, 11).fuse(cq.Workplane('XZ').circle(5).extrude(-12).translate((-97, 109, z0 + 5.5)).val())
    out.append(('power_jack', jack, BLACK))
    out.append(('power_switch', box(-97, 72, z0, 15, 22, 13), BLACK))
    out.append(('power_switch_rocker', box(-97, 72, z0 + 13, 9, 12, 3), RED))
    return out


def wire_routes(z0):
    """(name, points, colour) for the fixed wiring on the plate: power in, signal wires, ground link."""
    zp = z0 + STANDOFF + PCB_T
    out = []
    # power: jack -> switch -> bus + (red); jack -> bus - (black). Fuse is on the brick's lead, off the plate.
    (px, py), (nx, ny) = hole_xy(*PWR_HOLES[0]), hole_xy(*PWR_HOLES[1])
    out.append(('red', [(-94, 91, z0 + 4), (-94, 83, z0 + 4)], RED))
    out.append(('red', [(-94, 61, z0 + 4), (-94, 45, z0 + 4), (px + 3, py, zp + 3), (px, py, zp + 0.5)], RED))
    out.append(('black', [(-101, 91, z0 + 3), (-103, 62, z0 + 3), (-103, 40, z0 + 3), (nx + 3, ny - 2, zp + 3), (nx, ny, zp + 0.5)], BLACK))
    # signal: column i -> its GPIO terminal
    cols = [(0.95, 0.55, 0.10), (0.95, 0.85, 0.15), (0.25, 0.70, 0.95), (0.60, 0.35, 0.85), (0.95, 0.40, 0.60)]
    for i, g in enumerate(GPIOS):
        side, k = gpio_term(g)
        tx, ty = term_xy(side, k)
        x, y0 = hole_xy(WIRE_I[i], TR_S)
        ty_in = ty + (3.6 if side == 'J2' else -3.6)
        pts = [(x, y0, zp + 0.5), (x, y0 + 4, zp + 4)]
        if side == 'J3':
            pts += [(tx, ty_in - 3, zp + 5), (tx, ty_in, zp + 3)]
        else:                                     # over the top of the ESP32 to the front row
            h = zp + 22
            pts += [(x, y0 + 8, h), (tx, ESP_C[1] - 14, h), (tx, ty_in + 5, h), (tx, ty_in + 4, zp + 5), (tx, ty_in, zp + 3)]
        out.append(('sig%d' % g, pts, cols[i % len(cols)]))
    # ground link: bus - row to an ESP32 GND (J3 pin 0)
    gx, gy = term_xy('J3', 0)
    hx, hy = hole_xy(*GND_HOLE)
    out.append(('gnd', [(hx, hy, zp + 0.5), (hx, hy + 9, zp + 5), (gx, gy - 6.6, zp + 5), (gx, gy - 3.6, zp + 3)], BLACK))
    return out


def bus_plug_point(i, z0):
    """Where a servo lead arrives at column i of the bus board (top of the pins)."""
    x, y = hole_xy(PIN_I[i], TR_P)
    return (x, y - 6, z0 + STANDOFF + PCB_T + 12)
