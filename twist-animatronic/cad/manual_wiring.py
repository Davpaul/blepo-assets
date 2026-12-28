"""Wiring pages for the picture manual: drawn bus board build, signal wires, power in, plugging a servo,
and one 'wire it' page per servo with its lead drawn on the CAD render.

Every drawing uses the hole grid and terminal order in electronics.py, so pictures and model agree.
"""
from PIL import Image, ImageDraw

import electronics as EL
from manual import (PW, PH, INK, ORANGE, font, blank, render_step, LEADS, SERVO)

GREEN_D = (38, 120, 54)
COPPER = (214, 128, 62)
BOARD_TOP = (205, 160, 110)
BOARD_BOT = (236, 214, 176)
HOLE_C = (70, 50, 35)
CUT_C = (220, 30, 30)
WIRE_COLS = [(242, 140, 25), (235, 200, 30), (60, 170, 240), (150, 90, 215), (240, 100, 150)]
S_C, P_C, N_C = (242, 140, 25), (215, 35, 30), (110, 60, 30)      # servo lead colours: orange, red, brown
GRAYTXT = (90, 90, 90)


def wrap(d, text, f, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for w in para.split(' '):
            if d.textlength((line + ' ' + w).strip(), font=f) > width:
                out.append(line); line = w
            else:
                line = (line + ' ' + w).strip()
        out.append(line)
    return out


def text_block(d, x, y, text, size=28, width=PW - 130, bold=False, fill=INK, gap=1.42):
    f = font(size, bold)
    for ln in wrap(d, text, f, width):
        d.text((x, y), ln, font=f, fill=fill); y += int(size * gap)
    return y


def numbered(d, x, y, items, size=27, width=PW - 190):
    for k, t in enumerate(items, 1):
        d.ellipse([x, y - 2, x + 40, y + 38], fill=ORANGE)
        d.text((x + 20, y + 18), str(k), font=font(24), fill=(255, 255, 255), anchor='mm')
        y = text_block(d, x + 56, y, t, size, width) + 12
    return y


def title(p, tag, head, sub=None):
    d = ImageDraw.Draw(p)
    d.text((55, 30), tag, font=font(120), fill=INK)
    x = 55 + int(d.textlength(tag, font=font(120))) + 40
    d.text((x, 55), 'WIRING', font=font(30), fill=ORANGE)
    d.text((x, 98), head, font=font(40 if len(head) < 34 else 32), fill=INK)
    if sub:
        d.text((55, 190), sub, font=font(25, False), fill=GRAYTXT)
    return d


def note_box(d, x0, y0, x1, head, lines, size=24, col=GREEN_D, fill=(240, 250, 240)):
    f = font(size, False)
    ls = []
    for t in lines:
        ls += wrap(d, t, f, x1 - x0 - 44)
    h = 58 + int(size * 1.4) * len(ls)
    d.rounded_rectangle([x0, y0, x1, y0 + h], 12, fill=fill, outline=col, width=4)
    d.text((x0 + 22, y0 + 12), head, font=font(size), fill=col)
    for k, ln in enumerate(ls):
        d.text((x0 + 22, y0 + 48 + int(size * 1.4) * k), ln, font=f, fill=INK)
    return y0 + h


# ------------------------------------------------------------------ the bus board drawing
class Grid:
    """Maps stripboard holes to page pixels. copper=True draws the board turned over (left and right swap)."""

    def __init__(self, ox, oy, pitch, copper=False):
        self.ox, self.oy, self.p, self.copper = ox, oy, pitch, copper

    def xy(self, i, j):
        ii = (EL.NX - 1 - i) if self.copper else i
        return self.ox + (ii + 1) * self.p, self.oy + (j + 1) * self.p

    def size(self):
        return (EL.NX + 1) * self.p, (EL.NY + 1) * self.p


def draw_bus(d, g, cuts=False, bare=False, pins=False, cap=False, wires=False, power=False, labels=True,
             hot=None, plug=None, small=False):
    p = g.p
    w, h = g.size()
    d.rounded_rectangle([g.ox, g.oy, g.ox + w, g.oy + h], int(p * 0.4), fill=BOARD_BOT if g.copper else BOARD_TOP,
                        outline=(120, 85, 50), width=3)
    for j in range(EL.NY):
        x0, y = g.xy(0, j)
        x1, _ = g.xy(EL.NX - 1, j)
        if g.copper:
            d.rectangle([min(x0, x1) - p * 0.45, y - p * 0.36, max(x0, x1) + p * 0.45, y + p * 0.36], fill=COPPER)
        elif j in (EL.TR_S, EL.TR_P, EL.TR_N) and labels and not small:
            d.rectangle([min(x0, x1) - p * 0.45, y - p * 0.36, max(x0, x1) + p * 0.45, y + p * 0.36],
                        outline=(160, 120, 80), width=1)
    for i in range(EL.NX):
        for j in range(EL.NY):
            x, y = g.xy(i, j)
            r = p * 0.16
            d.ellipse([x - r, y - r, x + r, y + r], fill=HOLE_C)
    if labels:
        f = font(max(14, int(p * 0.62)))
        for j, t, c in ((EL.TR_S, 'S signal', S_C), (EL.TR_P, '+', P_C), (EL.TR_N, '-', N_C)):
            x, y = g.xy(0, j)
            if g.copper:
                d.text((g.ox + w + 12, y), t, font=f, fill=c, anchor='lm')
            else:
                d.text((g.ox - 12, y), t, font=f, fill=c, anchor='rm')
    if bare:
        for j in (EL.TR_P, EL.TR_N):
            x0, y = g.xy(0, j)
            x1, _ = g.xy(EL.NX - 1, j)
            d.line([x0, y, x1, y], fill=(150, 150, 155), width=max(3, int(p * 0.28)))
            for i in range(0, EL.NX, 3):
                x, y = g.xy(i, j)
                r = p * 0.3
                d.ellipse([x - r, y - r, x + r, y + r], fill=(185, 185, 190), outline=(120, 120, 125))
    if cuts:
        for i in EL.CUT_AFTER:
            xa, y = g.xy(i, EL.TR_S)
            xb, _ = g.xy(i + 1, EL.TR_S)
            x = (xa + xb) / 2
            d.line([x, y - p * 0.62, x, y + p * 0.62], fill=CUT_C, width=max(4, int(p * 0.22)))
    if cap:
        (xa, ya), (xb, yb) = g.xy(*EL.CAP_HOLES[0]), g.xy(*EL.CAP_HOLES[1])
        if g.copper:
            for x, y in ((xa, ya), (xb, yb)):
                r = p * 0.3
                d.ellipse([x - r, y - r, x + r, y + r], fill=(185, 185, 190), outline=(120, 120, 125))
        else:
            cx, cy, r = (xa + xb) / 2, max(ya, yb) + p * 2.6, p * 1.9
            d.line([xa, ya, cx - r * 0.3, cy - r * 0.6], fill=(120, 120, 120), width=3)
            d.line([xb, yb, cx + r * 0.3, cy - r * 0.6], fill=(120, 120, 120), width=3)
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(45, 70, 150), outline=INK, width=2)
            d.chord([cx - r, cy - r, cx + r, cy + r], -60, 60, fill=(200, 200, 205))
            if not small:
                d.text((cx + r + 10, cy + 4), 'stripe = -', font=font(max(14, int(p * 0.55))), fill=INK, anchor='lm')
    if pins:
        for k in range(EL.COLS):
            x, _ = g.xy(EL.PIN_I[k], 0)
            _, ya = g.xy(0, EL.TR_S)
            _, yb = g.xy(0, EL.TR_N)
            d.rectangle([x - p * 0.48, ya - p * 0.48, x + p * 0.48, yb + p * 0.48],
                        fill=(30, 30, 32) if hot != k else (30, 30, 32), outline=(255, 200, 0) if hot == k else None,
                        width=max(2, int(p * 0.15)))
            for j in (EL.TR_S, EL.TR_P, EL.TR_N):
                xx, yy = g.xy(EL.PIN_I[k], j)
                r = p * 0.17
                d.rectangle([xx - r, yy - r, xx + r, yy + r], fill=(230, 185, 60))
    if wires:
        for k, gp in enumerate(EL.GPIOS):
            x, y = g.xy(EL.WIRE_I[k], EL.TR_S)
            r = p * 0.3
            d.ellipse([x - r, y - r, x + r, y + r], fill=WIRE_COLS[k % 5], outline=INK)
            d.line([x, y, x + p * 0.4, y - p * 1.3], fill=WIRE_COLS[k % 5], width=max(3, int(p * 0.26)))
        x, y = g.xy(*EL.GND_HOLE)
        d.ellipse([x - p * 0.3, y - p * 0.3, x + p * 0.3, y + p * 0.3], fill=INK)
    if power:
        for (i, j), c, lab in ((EL.PWR_HOLES[0], P_C, '+ in'), (EL.PWR_HOLES[1], INK, '- in')):
            x, y = g.xy(i, j)
            d.line([x, y, x + (-1 if g.copper else 1) * p * 3.2, y + (j - EL.TR_P) * p * 1.6], fill=c, width=max(4, int(p * 0.4)))
    if labels and pins:
        f = font(max(13, int(p * 0.52)))
        for k, gp in enumerate(EL.GPIOS):
            x, _ = g.xy(EL.PIN_I[k], 0)
            _, y = g.xy(0, EL.TR_S - 3)
            d.text((x + p * 0.5, y), str(gp), font=f, fill=INK if hot is None or hot == k else (150, 150, 150), anchor='mm')
    if plug is not None:
        k = plug
        x, _ = g.xy(EL.PIN_I[k], 0)
        _, ya = g.xy(0, EL.TR_S)
        _, yb = g.xy(0, EL.TR_N)
        d.rectangle([x - p * 0.62, ya - p * 0.62, x + p * 0.62, yb + p * 0.62], fill=(25, 25, 25), outline=(255, 200, 0), width=3)
        for j, c in ((EL.TR_S, S_C), (EL.TR_P, P_C), (EL.TR_N, N_C)):
            _, yy = g.xy(0, j)
            d.line([x - p * 0.62, yy, x - p * 1.6, yy, x - p * 1.6 + (j - EL.TR_S) * p * 0.35, g.oy + g.size()[1] + p * 1.2 + (j - EL.TR_S) * 34 * p / 32], fill=c, width=max(4, int(p * 0.34)), joint='curve')


# ------------------------------------------------------------------ pages
def page_overview(sc):
    p = blank()
    d = title(p, 'W1', 'What goes on the plate', 'All of it sits front left of the fixed plate. Seen here from behind Twist.')
    el = [n for n in sc.names if n.startswith(('esp32', 'bus_', 'power_'))]
    z0 = sc.bb['deck_fixed'][5]
    tubes = [(pts, c, 1.0) for n, pts, c in EL.wire_routes(z0)]
    im, px = render_step(sc, ['deck_fixed'] + el, [], (0, 0, 0), el, 'top', 1100, mark=el, tubes=tubes)
    p.paste(im, (70, 250))
    lab = [('ESP32 (the brain)', 'esp32_module', (1010, 330)), ('Breakout board:\nscrew terminals', 'esp32_terminals', (1000, 760)),
           ('Servo bus board:\none column per servo', 'bus_pins', (180, 1220)), ('Capacitor', 'bus_cap', (120, 900)),
           ('Servo power\nswitch', 'power_switch', (1060, 1050)), ('Power in\n(from the brick)', 'power_jack', (1000, 560))]
    for t, n, (lx, ly) in lab:
        x, y = px(sc.centre([n]))
        x, y = x + 70, y + 250
        d.line([lx, ly, x, y], fill=ORANGE, width=4)
        d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=ORANGE)
        bb = d.multiline_textbbox((lx, ly), t, font=font(26), anchor='mm', align='center')
        d.rounded_rectangle([bb[0] - 12, bb[1] - 8, bb[2] + 12, bb[3] + 8], 10, fill=(255, 255, 255), outline=ORANGE, width=3)
        d.multiline_text((lx, ly), t, font=font(26), fill=INK, anchor='mm', align='center')
    note_box(d, 70, 1390, PW - 70, 'HOW IT WORKS', [
        'The power brick feeds the bus board. Each servo plugs onto one column of 3 pins: signal, +, -.',
        'The ESP32 tells each servo where to go, through one thin wire per column. It runs off USB.',
        'Build the bus board on the next 3 pages, on the bench, before it goes on the plate.'])
    return p


def page_bus_cut():
    p = blank()
    d = title(p, 'W2', 'Bus board 1: cut the signal track', 'Stripboard 80 x 38 mm (31 holes x 15 tracks). Copper side up.')
    g = Grid(110, 260, 32, copper=True)
    draw_bus(d, g, cuts=True)
    w, h = g.size()
    x, y = g.xy(EL.CUT_AFTER[0], EL.TR_S)
    d.text((g.ox + w / 2, g.oy + h + 40), 'Red lines: 12 cuts, all on the signal track (between each pair of columns)',
           font=font(27), fill=CUT_C, anchor='mm')
    # close-up of one cut
    cg = Grid(160, 900, 110, copper=True)
    d.rectangle([160, 900, 160 + 6 * 110, 900 + 4 * 110], fill=BOARD_BOT, outline=(120, 85, 50), width=3)
    for jj, lab in ((1, 'signal'), (2, '+'), (3, '-')):
        d.rectangle([160, 900 + jj * 110 - 40, 160 + 6 * 110, 900 + jj * 110 + 40], fill=COPPER)
        d.text((160 + 6 * 110 + 20, 900 + jj * 110), lab, font=font(32), fill=INK, anchor='lm')
        for ii in range(1, 6):
            d.ellipse([160 + ii * 110 - 18, 900 + jj * 110 - 18, 160 + ii * 110 + 18, 900 + jj * 110 + 18], fill=HOLE_C)
    cx = 160 + 2.5 * 110
    d.rectangle([cx - 9, 900 + 110 - 40, cx + 9, 900 + 110 + 40], fill=BOARD_BOT)
    d.line([cx - 9, 900 + 110 - 55, cx - 9, 900 + 110 + 55], fill=CUT_C, width=5)
    d.line([cx + 9, 900 + 110 - 55, cx + 9, 900 + 110 + 55], fill=CUT_C, width=5)
    d.text((cx, 870), 'close up', font=font(26), fill=GRAYTXT, anchor='mm')
    numbered(d, 70, 1380, [
        'Turn the board copper side up, the long side toward you.',
        'With a craft knife and a ruler, score two lines 1 mm apart across the signal track (the 7th from the top). Prise the strip out.',
        'Do all 12. Start 4 holes in from the left, then every 2 holes.',
        'Check with a multimeter on beep: next-door signal holes must NOT beep. + and - must not beep to each other.'], 25)
    return p


def page_bus_bare():
    p = blank()
    d = title(p, 'W3', 'Bus board 2: thicken + and -', 'Still copper side up. Eleven servos can pull 10 A, too much for the thin copper.')
    g = Grid(110, 260, 32, copper=True)
    draw_bus(d, g, cuts=True, bare=True, power=True)
    w, h = g.size()
    d.text((g.ox + w / 2, g.oy + h + 40), 'Grey: bare tinned wire soldered along the + and - tracks', font=font(27), fill=INK, anchor='mm')
    numbered(d, 70, 900, [
        'Cut two pieces of bare tinned copper wire, a bit longer than the board.',
        'Lay one along the + track (the one under the signal track) and one along the - track below it.',
        'Solder each one down every 3 holes. Leave the ends at the left (as you see it now) sticking out 5 mm.',
        'Power wires go on those ends later: red 16 AWG on +, black on -. Strip 8 mm, twist round the bare wire, solder.',
        'Beep test again: + to - must NOT beep.'], 26)
    note_box(d, 70, 1500, PW - 70, 'WHY THE LEFT?', ['The board is upside down. Turned back over, those ends are on the right, next to the power switch.'], 24,
             col=(120, 80, 20), fill=(253, 246, 232))
    return p


def page_bus_pins():
    p = blank()
    d = title(p, 'W4', 'Bus board 3: pins and capacitor', 'Turn the board over: component side up. Pins go in from this side, solder on the copper side.')
    g = Grid(110, 250, 32)
    draw_bus(d, g, pins=True, cap=True, wires=True, power=True)
    w, h = g.size()
    numbered(d, 70, 880, [
        'Snap the 40-pin header strip into 13 pieces of 3 pins.',
        'Push each piece in across the signal, + and - tracks, short legs through, 2 holes apart (the black blocks). Solder all 39 legs.',
        'Capacitor: legs in the + and - tracks at the left end, the stripe (-) leg in the - track. Wrong way round it can pop.',
        'One 22 AWG wire, about 15 cm, in the hole right next to each column\'s signal pin (coloured dots). 13 wires.',
        'One black wire in the - track at the right end (black dot): this is the ground link to the ESP32.',
        'Write the GPIO number above each column with a marker: 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32.'], 25)
    note_box(d, 70, 1560, PW - 70, 'CHECK', ['Beep test: every coloured wire beeps to its own pin only. + to - still silent.'], 24)
    return p


def page_signal():
    p = blank()
    d = title(p, 'W5', 'Signal wires to the ESP32', 'Seen from above, from behind Twist. Each wire goes to the screw marked with its number.')
    s = 8.6
    xmin, ymax = EL.BUS_C[0] - EL.BUS_W / 2 - 6, EL.ESP_C[1] + 27.5 + 22
    M = lambda x, y: (100 + (x - xmin) * s, 260 + (ymax - y) * s)
    # breakout
    x0, y0 = M(EL.ESP_C[0] - 35, EL.ESP_C[1] + 27.5)
    x1, y1 = M(EL.ESP_C[0] + 35, EL.ESP_C[1] - 27.5)
    d.rounded_rectangle([x0, y0, x1, y1], 10, fill=(30, 110, 60), outline=INK, width=2)
    a0, b0 = M(EL.ESP_C[0] - 29.5, EL.ESP_C[1] + 14)
    a1, b1 = M(EL.ESP_C[0] + 25.5, EL.ESP_C[1] - 14)
    d.rectangle([a0, b0, a1, b1], fill=(25, 25, 28))
    c0 = M(EL.ESP_C[0] + 3, EL.ESP_C[1] + 8); c1 = M(EL.ESP_C[0] + 21, EL.ESP_C[1] - 8)
    d.rectangle([c0[0], c0[1], c1[0], c1[1]], fill=(200, 200, 205))
    u0 = M(EL.ESP_C[0] - 31.5, EL.ESP_C[1] + 4); u1 = M(EL.ESP_C[0] - 25.5, EL.ESP_C[1] - 4)
    d.rectangle([u0[0], u0[1], u1[0], u1[1]], fill=(200, 200, 205))
    d.text((u0[0] - 10, (u0[1] + u1[1]) / 2), 'USB', font=font(22), fill=INK, anchor='rm')
    d.text(((a0 + a1) / 2 - 60, (b0 + b1) / 2), 'ESP32', font=font(34), fill=(255, 255, 255), anchor='mm')
    used = {str(g): k for k, g in enumerate(EL.GPIOS)}
    for side, names in (('J2', EL.J2), ('J3', EL.J3)):
        for i, nm in enumerate(names):
            x, y = EL.term_xy(side, i)
            q0 = M(x - 1.6, y + 3.7); q1 = M(x + 1.6, y - 3.7)
            k = used.get(nm)
            col = (40, 90, 215) if k is None and nm != 'GND' else ((40, 90, 215))
            d.rectangle([q0[0], q0[1], q1[0], q1[1]], fill=col, outline=(255, 210, 0) if (k is not None or (nm == 'GND' and side == 'J3' and i == 0)) else None, width=3)
            ty = q0[1] - 16 if side == 'J2' else q1[1] + 16
            d.text(((q0[0] + q1[0]) / 2, ty), nm, font=font(13, k is not None or nm == 'GND'), fill=INK if k is not None or nm == 'GND' else (130, 130, 130), anchor='mm')
    # bus board, component side
    gx, gy = M(EL.BUS_C[0] - EL.BUS_W / 2, EL.BUS_C[1] + EL.BUS_H / 2)
    g = Grid(gx - 2.54 * s * 0.5, gy - 2.54 * s * 0.5, 2.54 * s)
    draw_bus(d, g, pins=True, cap=True, labels=True, power=True)
    # wires as straight lines from the wire hole to the screw
    for k, gpn in enumerate(EL.GPIOS):
        side, i = EL.gpio_term(gpn)
        tx, ty = EL.term_xy(side, i)
        hx, hy = g.xy(EL.WIRE_I[k], EL.TR_S)
        col = WIRE_COLS[k % 5]
        if side == 'J3':
            t = M(tx, ty - 3.7)
            d.line([hx, hy, hx, hy - 30, t[0], t[1] + 25, t[0], t[1]], fill=col, width=6, joint='curve')
        else:
            t = M(tx, ty + 3.7)
            top = t[1] - 40 - (k % 4) * 12
            d.line([hx, hy, hx, hy - 30 - k * 3, t[0] + 0, (b1 + y1) / 2 + k * 3, t[0], top, t[0], t[1]], fill=col, width=6, joint='curve')
        d.ellipse([hx - 7, hy - 7, hx + 7, hy + 7], fill=col, outline=INK)
    gxh, gyh = g.xy(*EL.GND_HOLE)
    tx, ty = EL.term_xy('J3', 0)
    t = M(tx, ty - 3.7)
    d.line([gxh, gyh, gxh + 14, gyh - 60, t[0], t[1] + 25, t[0], t[1]], fill=INK, width=7, joint='curve')
    d.text((PW / 2, 1300), 'Gold outline = a screw you use.  Black wire = ground link to GND.', font=font(25), fill=INK, anchor='mm')
    numbered(d, 70, 1350, [
        'Screw both boards down first (step 2). It is easier to see where each wire goes.',
        'Strip 5 mm off each wire, push it in the side of its screw terminal, tighten, tug it.',
        'The wires next to J3 (the row nearest the bus board) go straight across. The rest go over the ESP32 to the far row.',
        'Plug the ESP32 into the breakout with its USB socket toward the left edge of the plate.'], 25)
    return p


def page_power():
    p = blank()
    d = title(p, 'W6', 'Power in', 'The brick plugs into the wall. Nothing on the plate touches mains.')
    y = 300
    # brick
    d.rounded_rectangle([80, y, 330, y + 150], 18, fill=(40, 40, 42))
    d.text((205, y + 55), '5 V or 6 V', font=font(30), fill=(255, 255, 255), anchor='mm')
    d.text((205, y + 100), '10 A brick', font=font(30), fill=(255, 255, 255), anchor='mm')
    d.line([80, y + 75, 40, y + 75, 40, y + 280], fill=(40, 40, 42), width=8)
    d.text((48, y + 300), 'to the wall', font=font(22, False), fill=GRAYTXT)
    # lead with fuse
    d.line([330, y + 75, 420, y + 75], fill=INK, width=10)
    d.rounded_rectangle([420, y + 50, 560, y + 100], 12, fill=(30, 30, 32))
    d.rectangle([465, y + 58, 515, y + 92], fill=(240, 200, 40))
    d.text((490, y + 135), 'fuse 10 A', font=font(25), fill=INK, anchor='mm')
    d.text((490, y + 165), '(on the lead,', font=font(20, False), fill=GRAYTXT, anchor='mm')
    d.text((490, y + 190), 'near the brick)', font=font(20, False), fill=GRAYTXT, anchor='mm')
    d.line([560, y + 75, 690, y + 75], fill=INK, width=10)
    d.rectangle([690, y + 62, 740, y + 88], fill=(160, 160, 165))
    d.text((715, y - 20), 'barrel plug', font=font(22), fill=INK, anchor='mm')
    # jack adaptor
    d.rounded_rectangle([760, y + 20, 900, y + 130], 10, fill=(30, 30, 32))
    d.ellipse([790, y + 55, 830, y + 95], fill=(90, 90, 95))
    d.rectangle([860, y + 35, 890, y + 65], fill=(40, 120, 220)); d.text((875, y + 50), '+', font=font(26), fill=(255, 255, 255), anchor='mm')
    d.rectangle([860, y + 85, 890, y + 115], fill=(40, 120, 220)); d.text((875, y + 100), '-', font=font(26), fill=(255, 255, 255), anchor='mm')
    d.text((830, y + 160), 'DC jack', font=font(25), fill=INK, anchor='mm')
    d.text((830, y + 190), 'screw terminals', font=font(20, False), fill=GRAYTXT, anchor='mm')
    # switch
    sy = y + 320
    d.rounded_rectangle([940, sy, 1060, sy + 110], 10, fill=(30, 30, 32)); d.rectangle([965, sy + 20, 1035, sy + 70], fill=(210, 30, 30))
    d.text((1000, sy + 140), 'switch', font=font(25), fill=INK, anchor='mm')
    # bus board small
    g = Grid(170, 830, 22)
    draw_bus(d, g, pins=True, cap=True, labels=False, small=True)
    (px_, py_), (nx_, ny_) = g.xy(*EL.PWR_HOLES[0]), g.xy(*EL.PWR_HOLES[1])
    d.line([890, y + 50, 1000, y + 50, 1000, sy], fill=P_C, width=9)
    d.line([1000, sy + 110, 1000, py_, px_, py_], fill=P_C, width=9)
    d.line([890, y + 100, 920, y + 100, 920, ny_ + 6, nx_, ny_ + 6], fill=INK, width=9)
    d.text((1010, (sy + 110 + py_) / 2), 'red 16 AWG', font=font(22), fill=P_C, anchor='lm')
    d.text((930, ny_ + 40), 'black 16 AWG', font=font(22), fill=INK, anchor='lm')
    d.text((420, 830 - 40), 'bus board (component side)', font=font(24), fill=INK, anchor='mm')
    # usb
    d.rounded_rectangle([80, 1235, 330, 1320], 12, fill=(235, 235, 235), outline=INK, width=2)
    d.text((205, 1277), 'phone charger', font=font(26), fill=INK, anchor='mm')
    d.line([330, 1277, 560, 1277], fill=(90, 90, 90), width=6)
    d.text((570, 1277), 'USB to the ESP32 (it has its own power)', font=font(25), fill=INK, anchor='lm')
    numbered(d, 70, 1360, [
        'Wire it as drawn. Red is +, black is -. The switch goes in the red wire only.',
        'Switch OFF. Plug in the brick. Switch ON. Meter on DC volts: red probe on the + track, black on -. You want 5 to 6 V.',
        'Switch off again. Plug the USB in, flash the firmware (esp32/README.md), open the panel on your phone.',
        'From now on: USB first, then the servo switch. Off in the other order.'], 25)
    return p


def page_plug():
    p = blank()
    d = title(p, 'W7', 'Plugging in a servo', 'You do this 13 times. Same way every time.')
    g = Grid(150, 260, 32)
    draw_bus(d, g, pins=True, labels=True, hot=0, plug=0)
    w_, h_ = g.size()
    for j, c, t in ((EL.TR_S, S_C, 'orange: signal'), (EL.TR_P, P_C, 'red: +'), (EL.TR_N, N_C, 'brown: -')):
        d.text((150 + 130, 260 + h_ + 50 + (j - EL.TR_S) * 36), t, font=font(26), fill=c, anchor='lm')
    d.text((150 + w_ / 2 + 120, 230), 'ESP32 is on this side', font=font(24), fill=GRAYTXT, anchor='mm')
    # extension join
    y0 = 1060
    d.text((70, y0 - 50), 'With an extension lead:', font=font(30), fill=INK)
    for k, c in enumerate((S_C, P_C, N_C)):
        d.line([80, y0 + 30 + k * 16, 380, y0 + 30 + k * 16], fill=c, width=10)
        d.line([560, y0 + 30 + k * 16, 1000, y0 + 30 + k * 16], fill=c, width=10)
    d.rectangle([380, y0 + 5, 470, y0 + 90], fill=(25, 25, 25))
    d.rectangle([470, y0 + 15, 560, y0 + 80], fill=(60, 60, 60))
    d.rectangle([1000, y0 + 5, 1090, y0 + 90], fill=(25, 25, 25))
    d.text((230, y0 + 120), 'servo lead', font=font(24), fill=INK, anchor='mm')
    d.text((470, y0 + 120), 'join: colours match', font=font(24), fill=INK, anchor='mm')
    d.text((780, y0 + 120), 'extension', font=font(24), fill=INK, anchor='mm')
    d.text((1045, y0 + 120), 'to the pins', font=font(24), fill=INK, anchor='mm')
    numbered(d, 70, 1260, [
        'Brown faces away from the ESP32, on the - row. Orange is nearest the ESP32.',
        'Push the plug fully down over all three pins of the column with the servo\'s number.',
        'Joins: brown to brown, then a wrap of tape so it can\'t pull apart.',
        'Wrong way round? A servo won\'t usually break at 5 V, it just won\'t move. Check before you blame it.'], 26)
    return p


# ------------------------------------------------------------------ wire-it page for a servo
ROUTE_KIND = {'servo_yaw': 'plate', 'servo_pan_l': 'post_l', 'servo_tilt_l': 'post_l', 'servo_ext_l': 'post_l',
              'servo_pan_r': 'post_r', 'servo_tilt_r': 'post_r', 'servo_ext_r': 'post_r',
              'servo_nod': 'pole', 'servo_tilt': 'pole', 'servo_jaw': 'pole',
              'servo_lean_roll': 'lean', 'servo_lean_pitch': 'lean', 'servo_head_twist': 'head'}


def lead_route(sc, n):
    z0 = sc.bb['deck_fixed'][5]
    k = EL.GPIOS.index(LEADS[n][1])
    bx, by, bz = EL.bus_plug_point(k, z0)
    end = [(bx, by - 30, z0 + 6), (bx, by - 10, bz + 10), (bx, by, bz)]
    s = sc.centre([n])
    kind = ROUTE_KIND[n]
    pts = [s]
    if kind == 'plate':
        pts += [(s[0], s[1] - 30, z0 + 6), (bx + 40, by - 40, z0 + 6)]
    elif kind.startswith('post'):
        pipe = sc.centre(['pipe_post_' + kind[-1]])
        pts += [(pipe[0] + 14 * (1 if pipe[0] > 0 else -1), pipe[1] - 14, s[2] - 10), (pipe[0] + 14 * (1 if pipe[0] > 0 else -1), pipe[1] - 14, z0 + 6)]
        if pipe[0] > 0:
            pts += [(pipe[0], pipe[1] - 70, z0 + 6), (0, -95, z0 + 6), (-95, -60, z0 + 6)]
    else:
        pole = sc.centre(['pipe_pole'])
        if kind == 'head':
            pts += [sc.centre(['carriage']), sc.centre(['pole_cap'])]
        elif kind == 'lean':
            pts += [sc.centre(['pole_cap'])]
        pts += [(pole[0] - 15, pole[1] + 15, max(z0 + 80, min(s[2], sc.bb['pole_cap'][4]) - 20)), (pole[0] - 15, pole[1] + 15, z0 + 30),
                (-40, -110, z0 + 30), (-95, -85, z0 + 14), (-120, -40, z0 + 6)]
    return pts + end


def page_wire_it(sc, tag, names, shown):
    p = blank()
    lab = ' + '.join(LEADS[n][0] for n in names)
    d = title(p, tag, 'Wire it: ' + lab)
    tubes = [(lead_route(sc, n), (0.95, 0.15, 0.75), 3.2) for n in names]
    el = [m for m in sc.names if m.startswith(('esp32', 'bus_', 'power_'))]
    frame = names + ['bus_board']
    im, px = render_step(sc, shown, [], (0, 0, 0), frame, 'top' if ROUTE_KIND[names[0]] in ('plate', 'post_l') else 'wire', 940, mark=names + el, tubes=tubes)
    p.paste(im, (40, 200))
    d.text((60, 1150), 'Pink: where the lead runs', font=font(24), fill=(220, 30, 170))
    # inset: the 13 columns, the ones to use in pink
    ks = [EL.GPIOS.index(LEADS[n][1]) for n in names]
    x0, y0, cw = 860, 215, 25
    d.rounded_rectangle([x0 - 20, y0, x0 + 13 * cw + 20, y0 + 215], 12, fill=(255, 255, 255), outline=GREEN_D, width=3)
    d.text((x0 + 13 * cw / 2, y0 + 22), 'bus board columns', font=font(20), fill=GREEN_D, anchor='mm')
    d.text((x0 + 13 * cw / 2, y0 + 48), 'ESP32 side', font=font(16, False), fill=GRAYTXT, anchor='mm')
    for k, gp in enumerate(EL.GPIOS):
        xx = x0 + k * cw
        hot = k in ks
        d.rectangle([xx + 3, y0 + 62, xx + cw - 3, y0 + 140], fill=(30, 30, 32), outline=(255, 0, 180) if hot else None, width=4)
        for jj, c in enumerate((S_C, P_C, N_C)):
            d.rectangle([xx + 9, y0 + 72 + jj * 23, xx + cw - 9, y0 + 84 + jj * 23], fill=c if hot else (200, 170, 70))
        d.text((xx + cw / 2, y0 + 160), str(gp), font=font(15 if not hot else 17, hot), fill=(220, 30, 170) if hot else (120, 120, 120), anchor='mm')
    d.text((x0 + 13 * cw / 2, y0 + 192), 'orange / red / brown', font=font(16, False), fill=GRAYTXT, anchor='mm')
    items = []
    for n in names:
        nm, gp, ext, route = LEADS[n]
        later = ' (when you have it)' if n in ('servo_lean_roll', 'servo_ext_r') else ''
        need = ('its own lead reaches' if not ext else 'join on a %s extension' % ext)
        items.append('%s%s: %s. Run it %s. Plug into column %d, brown on the - row.' % (nm.capitalize(), later, need, route, gp))
    items += ['Zip-tie the lead every 10 cm. Leave a loose loop at every joint it crosses, so it never pulls tight.',
              'USB in, servo switch on, press Home on the panel. The servo moves to centre and holds. Now fit the horn.']
    numbered(d, 70, 1200, items, 25)
    return p
