"""Wiring pages for the picture manual: the PCA9685 servo board, four wires to the ESP32, power in, plugging a servo,
and one 'wire it' page per servo with its lead drawn on the CAD render.

Every drawing uses the positions and channel map in electronics.py, so pictures and model agree.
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


# ------------------------------------------------------------------ the servo board drawing
JOINT_LABEL = {'yaw': 'body twist', 'lean_pitch': 'fwd lean', 'lean_roll': 'side lean', 'head_yaw': 'head twist',
               'head_pitch': 'nod', 'head_roll': 'tilt', 'jaw': 'jaw', 'pan_l': 'L pan', 'tilt_l': 'L tilt', 'ext_l': 'L piston',
               'pan_r': 'R pan', 'tilt_r': 'R tilt', 'ext_r': 'R piston'}
PCB_C = (64, 52, 140)


class MM:
    """mm on the plate -> page pixels, seen from above with the front (+y) at the top."""

    def __init__(self, ox, oy, s, x0, y1):
        self.ox, self.oy, self.s, self.x0, self.y1 = ox, oy, s, x0, y1

    def __call__(self, x, y):
        return self.ox + (x - self.x0) * self.s, self.oy + (self.y1 - y) * self.s

    def rect(self, d, cx, cy, w, h, **kw):
        a = self(cx - w / 2, cy + h / 2); b = self(cx + w / 2, cy - h / 2)
        d.rectangle([a[0], a[1], b[0], b[1]], **kw)


def pca_map(ox, oy, s):
    return MM(ox, oy, s, EL.PCA_C[0] - EL.PCA_W / 2, EL.PCA_C[1] + EL.PCA_H / 2)


def draw_pca(d, M, hot=(), labels=True, names=False, plug=None, small=False):
    s = M.s
    a = M(EL.PCA_C[0] - EL.PCA_W / 2, EL.PCA_C[1] + EL.PCA_H / 2); b = M(EL.PCA_C[0] + EL.PCA_W / 2, EL.PCA_C[1] - EL.PCA_H / 2)
    d.rounded_rectangle([a[0], a[1], b[0], b[1]], int(s * 1.2), fill=PCB_C, outline=INK, width=2)
    for sx in (-27.9, 27.9):
        for sy in (-9.0, 9.0):
            x, y = M(EL.PCA_C[0] + sx, EL.PCA_C[1] + sy)
            d.ellipse([x - s * 1.3, y - s * 1.3, x + s * 1.3, y + s * 1.3], fill=(255, 255, 255), outline=(180, 180, 180))
    M.rect(d, EL.PCA_C[0] + 4, EL.PCA_C[1] + 3.5, 7.5, 7.5, fill=(25, 25, 25))
    # power terminal and capacitor spot
    M.rect(d, EL.TERM_C[0], EL.TERM_C[1], 10, 7.5, fill=(40, 100, 220), outline=INK)
    for dx, t in ((-2.5, 'V+'), (2.5, 'GND')):
        x, y = M(EL.TERM_C[0] + dx, EL.TERM_C[1])
        r = s * 1.1
        d.ellipse([x - r, y - r, x + r, y + r], fill=(200, 200, 205), outline=INK)
        if labels and not small:
            d.text((x, M(0, EL.TERM_C[1] - 3.75)[1] + s * 1.2), t, font=font(max(11, int(s * 0.95))), fill=(255, 255, 255), anchor='mt')
    cx, cy = M(EL.TERM_C[0] + 12, EL.TERM_C[1] - 1)
    d.ellipse([cx - s * 4, cy - s * 4, cx + s * 4, cy + s * 4], fill=(45, 70, 150), outline=INK)
    # control headers
    for end in (-1, 1):
        for n in EL.CTRL:
            x, y = M(*EL.ctrl_xy(n, end))
            d.rectangle([x - s * 1.2, y - s * 1.2, x + s * 1.2, y + s * 1.2], fill=(25, 25, 25))
            d.rectangle([x - s * 0.35, y - s * 0.35, x + s * 0.35, y + s * 0.35], fill=(230, 185, 60))
            if labels and not small:
                d.text((x - end * s * 2.0, y), n, font=font(max(10, int(s * 0.8))), fill=(255, 255, 255), anchor='rm' if end > 0 else 'lm')
    # servo headers
    for c in range(16):
        on = c in hot
        x0, y0 = M(EL.ch_x(c) - 1.25, EL.row_y(0) + 1.25); x1, y1 = M(EL.ch_x(c) + 1.25, EL.row_y(2) - 1.25)
        d.rectangle([x0, y0, x1, y1], fill=(25, 25, 25), outline=(255, 0, 180) if on else None, width=max(2, int(s * 0.4)))
        for r, col in ((0, S_C), (1, P_C), (2, N_C)):
            x, y = M(EL.ch_x(c), EL.row_y(r))
            q = s * 0.4
            d.rectangle([x - q, y - q, x + q, y + q], fill=col if on else (230, 185, 60))
        if labels:
            x, y = M(EL.ch_x(c), EL.row_y(0) + 2.6)
            d.text((x, y), str(c), font=font(max(11, int(s * (0.95 if not small else 1.6))), on or not hot),
                   fill=(255, 120, 220) if on else (255, 255, 255), anchor='mm')
        if names and c in EL.CHANNELS:
            x, y = M(EL.ch_x(c), EL.row_y(2) - 2.2)
            lab = JOINT_LABEL[EL.CHANNELS[c]]
            im = Image.new('RGBA', (int(d.textlength(lab, font=font(18))) + 6, 26), (255, 255, 255, 0))
            ImageDraw.Draw(im).text((3, 2), lab, font=font(18), fill=INK)
            im = im.rotate(90, expand=True)
            d._image.paste(im, (int(x - im.width / 2), int(y)), im)
    if labels and not small:
        for r, t, col in ((0, 'PWM', S_C), (1, 'V+', P_C), (2, 'GND', N_C)):
            x, y = M(EL.ch_x(0) - 3.2, EL.row_y(r))
            d.text((x, y), t, font=font(max(10, int(s * 0.8))), fill=col, anchor='rm')
    if plug is not None:
        x0, y0 = M(EL.ch_x(plug) - 1.5, EL.row_y(0) + 1.5); x1, y1 = M(EL.ch_x(plug) + 1.5, EL.row_y(2) - 1.5)
        d.rectangle([x0, y0, x1, y1], fill=(20, 20, 20), outline=(255, 200, 0), width=3)
        for r, col in ((0, S_C), (1, P_C), (2, N_C)):
            x, y = M(EL.ch_x(plug), EL.row_y(r))
            d.line([x1, y, x1 + s * (3 + r * 1.4), y, x1 + s * (3 + r * 1.4), y1 + s * 9], fill=col, width=max(5, int(s * 0.7)), joint='curve')


def draw_esp(d, M, used=()):
    x0, y0 = M(EL.ESP_C[0] - 35, EL.ESP_C[1] + 27.5); x1, y1 = M(EL.ESP_C[0] + 35, EL.ESP_C[1] - 27.5)
    d.rounded_rectangle([x0, y0, x1, y1], 10, fill=(30, 110, 60), outline=INK, width=2)
    M.rect(d, EL.ESP_C[0] - 2, EL.ESP_C[1], 55, 28, fill=(25, 25, 28))
    M.rect(d, EL.ESP_C[0] + 12, EL.ESP_C[1], 18, 16, fill=(200, 200, 205))
    M.rect(d, EL.ESP_C[0] - 28.5, EL.ESP_C[1], 6, 8, fill=(200, 200, 205))
    ux, uy = M(EL.ESP_C[0] - 32, EL.ESP_C[1])
    d.text((ux - 8, uy), 'USB', font=font(20), fill=INK, anchor='rm')
    cx, cy = M(EL.ESP_C[0] - 10, EL.ESP_C[1])
    d.text((cx, cy), 'ESP32', font=font(34), fill=(255, 255, 255), anchor='mm')
    for side, names in (('J2', EL.J2), ('J3', EL.J3)):
        for i, nm in enumerate(names):
            x, y = EL.term_xy(side, i)
            on = (side, nm) in used
            M.rect(d, x, y, 3.2, 7.4, fill=(40, 90, 215), outline=(255, 210, 0) if on else None, width=3)
            px, py = M(x, y + (5.5 if side == 'J2' else -5.5))
            d.text((px, py), nm, font=font(13, on), fill=INK if on else (140, 140, 140), anchor='mm')


# ------------------------------------------------------------------ pages
def page_overview(sc):
    p = blank()
    d = title(p, 'W1', 'What goes on the plate', 'All of it sits front left of the fixed plate. Seen here from behind Twist.')
    el = [n for n in sc.names if n.startswith(('esp32', 'pca_', 'power_'))]
    z0 = sc.bb['deck_fixed'][5]
    tubes = [(pts, c, 1.0) for n, pts, c in EL.wire_routes(z0)]
    im, px = render_step(sc, ['deck_fixed'] + el, [], (0, 0, 0), el, 'top', 1100, mark=el, tubes=tubes)
    p.paste(im, (70, 250))
    lab = [('ESP32 (the brain)', 'esp32_module', (1010, 330)), ('Breakout board:\nscrew terminals', 'esp32_terminals', (1010, 780)),
           ('PCA9685 servo board:\n16 channels', 'pca_pins', (230, 1250)), ('Power terminal', 'pca_terminal', (170, 520)),
           ('Servo power switch\n(green wire)', 'power_switch', (1060, 1090)), ('Fuse 10 A', 'power_fuse', (1050, 560)),
           ('Wagos: power\nsplitters', 'wago_neg', (700, 1290))]
    for t, n, (lx, ly) in lab:
        x, y = px(sc.centre([n]))
        x, y = x + 70, y + 250
        d.line([lx, ly, x, y], fill=ORANGE, width=4)
        d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=ORANGE)
        bb = d.multiline_textbbox((lx, ly), t, font=font(26), anchor='mm', align='center')
        d.rounded_rectangle([bb[0] - 12, bb[1] - 8, bb[2] + 12, bb[3] + 8], 10, fill=(255, 255, 255), outline=ORANGE, width=3)
        d.multiline_text((lx, ly), t, font=font(26), fill=INK, anchor='mm', align='center')
    note_box(d, 70, 1390, PW - 70, 'HOW IT WORKS', [
        'An old PC power supply on the floor gives 5 V. Through the fuse into the Wagos, which feed the servo board and the two lean servos.',
        'Every servo plugs into the servo board. The ESP32 tells it where each servo should go, down 4 thin wires.',
        'The ESP32 runs off USB, from the supply\'s always-on purple wire. The switch turns the servo power on.'])
    return p


def page_board():
    p = blank()
    d = title(p, 'W2', 'The servo board (PCA9685)', 'Seen from above, pins toward the back of the rig. 16 channels, numbered 0 to 15.')
    M = pca_map(115, 300, 16)
    draw_pca(d, M, names=True)
    y = 1000
    d.text((70, y), 'Which servo goes on which channel', font=font(30), fill=ORANGE)
    rows = sorted(EL.CHANNELS.items())
    for k, (c, j) in enumerate(rows):
        cx, cy = 90 + (k // 7) * 560, y + 55 + (k % 7) * 40
        d.text((cx, cy), '%2d' % c, font=font(26), fill=INK)
        d.text((cx + 60, cy), JOINT_LABEL[j], font=font(26, False), fill=INK)
    d.text((90 + 560, y + 55 + 6 * 40), '7, 11, 15: spare', font=font(24, False), fill=GRAYTXT)
    numbered(d, 70, 1360, [
        'Pins loose in the bag? Solder the four blocks of servo pins and the blue screw terminal on first. It\'s the only soldering.',
        'The big round capacitor (1000 uF 10 V) should already be on. If yours has an empty spot instead, fit one, stripe to GND.',
        'Write the joint names on masking tape along the back edge, under the channel numbers.',
        'Leave the small V+ and OE pins at the ends empty.'], 25)
    return p


def page_signal():
    p = blank()
    d = title(p, 'W3', 'Four wires to the ESP32', 'Seen from above, from behind Twist. Short pins at the right-hand end of the servo board.')
    s = 8.6
    x0 = EL.ESP_C[0] - 40
    M = MM(100, 280, s, x0, EL.ESP_C[1] + 27.5 + 16)
    used = {(side, term) for _, side, term, _ in EL.I2C_WIRES}
    draw_esp(d, M, used)
    draw_pca(d, M, labels=True, small=False)
    for pin, side, term, col in EL.I2C_WIRES:
        cx, cy = M(*EL.ctrl_xy(pin, +1))
        ex, ey = EL.term_xy(side, (EL.J2 if side == 'J2' else EL.J3).index(term))
        c = tuple(int(v * 255) for v in col)
        rx = M(EL.PCA_C[0] + EL.PCA_W / 2 + 6 + 3 * EL.CTRL.index(pin), 0)[0]
        if side == 'J3':
            t = M(ex, ey - 3.7)
            d.line([cx, cy, rx, cy, rx, t[1] + 40, t[0], t[1] + 40, t[0], t[1]], fill=c, width=7, joint='curve')
        else:
            t = M(ex, ey + 3.7)
            d.line([cx, cy, rx, cy, rx, t[1] - 30, t[0], t[1] - 30, t[0], t[1]], fill=c, width=7, joint='curve')
    y = 1230
    tab = [('VCC', '3V3', 'red'), ('GND', 'GND', 'black'), ('SDA', '21', 'blue'), ('SCL', '22', 'yellow')]
    d.text((90, y), 'Servo board pin', font=font(26), fill=ORANGE); d.text((420, y), 'ESP32 screw', font=font(26), fill=ORANGE)
    for k, (a, b2, c) in enumerate(tab):
        d.text((90, y + 45 + k * 40), a, font=font(28), fill=INK)
        d.text((420, y + 45 + k * 40), b2, font=font(28), fill=INK)
        d.text((620, y + 45 + k * 40), '(%s in the drawing)' % c, font=font(24, False), fill=GRAYTXT)
    numbered(d, 70, 1450, [
        'Female jumper wires push straight onto the pins. Strip the other end 5 mm and screw it into the ESP32 terminal.',
        'VCC goes to 3V3, never to 5V or V+. It only runs the chip. The servos get power from the screw terminal.',
        'Plug the ESP32 into the breakout with its USB socket toward the left edge of the plate.'], 25)
    return p


PSU_WIRES = [  # (colour name, rgb, what it is, what to do)
    ('red', (215, 35, 35), '+5 V (the servo power)', 'Take 3. Twist together, through the fuse, into the + Wago'),
    ('black', (25, 25, 25), 'ground', 'Take 3 into the - Wago. One more each for the switch and the USB lead'),
    ('green', (30, 160, 60), 'power on', 'To the switch, with a black. Switch closed = servos on'),
    ('purple', (140, 60, 170), '+5 V standby, always on', 'With a black, to the USB lead for the ESP32'),
    ('orange, yellow, blue, grey, white', (150, 150, 150), '3.3 V, 12 V and signals', 'Not used. Cut each a different length, tape each on its own'),
]


def draw_psu(d, x, y, w=300, h=230, caption=True):
    d.rectangle([x, y, x + w, y + h], fill=(120, 124, 130), outline=INK, width=3)
    for k in range(5):
        d.line([x + 30, y + 40 + k * 32, x + 140, y + 40 + k * 32], fill=(70, 70, 75), width=8)
    d.ellipse([x + 170, y + 40, x + 280, y + 150], outline=(70, 70, 75), width=6)
    d.line([x + 225, y + 45, x + 225, y + 145], fill=(70, 70, 75), width=4); d.line([x + 175, y + 95, x + 275, y + 95], fill=(70, 70, 75), width=4)
    d.rectangle([x + 30, y + 185, x + 80, y + 215], fill=(30, 30, 30)); d.text((x + 55, y + 200), 'I/O', font=font(18), fill=(255, 255, 255), anchor='mm')
    if caption:
        d.text((x + w / 2, y + h + 30), 'old PC power supply (ATX)', font=font(26), fill=INK, anchor='mm')
        d.text((x + w / 2, y + h + 62), 'never open the metal box', font=font(22, False), fill=(200, 40, 40), anchor='mm')


def page_psu():
    p = blank()
    d = title(p, 'W4', 'The PC power supply', 'Any old desktop one. Check its label: +5 V should say 15 A or more.')
    draw_psu(d, 90, 280)
    # the cut 24-pin bundle
    bx, by = 390, 330
    for k, (nm, col, what, do) in enumerate(PSU_WIRES):
        yy = by + k * 34
        d.line([bx, yy, bx + 190, yy], fill=col, width=10)
    d.text((bx + 200, by - 40), 'big 24-pin plug cut off', font=font(22, False), fill=GRAYTXT, anchor='lm')
    y = 680
    d.text((90, y), 'Wire colour', font=font(26), fill=ORANGE); d.text((420, y), 'What it is', font=font(26), fill=ORANGE); d.text((740, y), 'What to do', font=font(26), fill=ORANGE)
    yy = y + 50
    for nm, col, what, do in PSU_WIRES:
        d.rectangle([90, yy + 4, 120, yy + 30], fill=col)
        lines_n = wrap(d, nm, font(24), 270); lines_w = wrap(d, what, font(24, False), 300); lines_d = wrap(d, do, font(24, False), 450)
        for i, t in enumerate(lines_n): d.text((135, yy + i * 32), t, font=font(24), fill=INK)
        for i, t in enumerate(lines_w): d.text((420, yy + i * 32), t, font=font(24, False), fill=INK)
        for i, t in enumerate(lines_d): d.text((740, yy + i * 32), t, font=font(24, False), fill=INK)
        yy += 32 * max(len(lines_n), len(lines_w), len(lines_d)) + 22
    numbered(d, 70, yy + 30, [
        'Unplug it and leave it a few minutes. Cut the big 24-pin plug off about 10 cm from its end. Leave the other plugs bundled up.',
        'Sort the wires by colour as in the table. Check the label on your supply: the colours are standard, but a few odd makes differ.',
        'Every wire you don\'t use gets its own bit of tape, or heat-shrink. Bare ends must never touch each other.',
        'Don\'t want to cut? An "ATX 24 pin breakout board" (about £5) plugs on instead and gives you screw terminals.',
        'Some old supplies won\'t stay on with almost nothing drawing power. The idling servos are usually enough.'], 24)
    return p


def page_power():
    p = blank()
    d = title(p, 'W5', 'Power in', 'From the supply to the plate. Nothing on the plate touches mains.')
    draw_psu(d, 60, 290, 200, 150, caption=False)
    d.text((60, 255), 'PC power supply', font=font(24), fill=INK)
    x0 = 260
    # red bundle -> fuse -> + wago
    def wago(x, y, lab):
        d.rounded_rectangle([x, y, x + 230, y + 90], 8, fill=(220, 220, 225), outline=INK, width=2)
        for k in range(5):
            d.rectangle([x + 14 + k * 43, y - 18, x + 46 + k * 43, y + 30], fill=(240, 130, 25), outline=INK)
        d.text((x + 115, y + 62), lab, font=font(26), fill=INK, anchor='mm')
        return [(x + 30 + k * 43, y + 90) for k in range(5)]
    P = wago(560, 300, '+ Wago'); N = wago(560, 560, '- Wago')
    d.line([x0, 310, 420, 310], fill=P_C, width=10)
    d.rounded_rectangle([420, 290, 500, 330], 8, fill=(30, 30, 32)); d.rectangle([445, 297, 475, 323], fill=(240, 200, 40))
    d.text((460, 270), 'fuse 10 A', font=font(22), fill=INK, anchor='mm')
    d.line([500, 310, 520, 310, 520, 410, P[0][0], 410, P[0][0], P[0][1]], fill=P_C, width=10)
    d.line([x0, 360, 340, 360, 340, 680, N[0][0], 680, N[0][0], N[0][1]], fill=INK, width=10)
    d.text((375, 300), '3 red', font=font(20), fill=P_C, anchor='mb')
    d.text((390, 352), '3 black', font=font(20), fill=INK, anchor='mb')
    # wagos -> servo board
    M = pca_map(150, 900, 8)
    draw_pca(d, M, labels=False)
    vx, vy = M(EL.TERM_C[0] - 2.5, EL.TERM_C[1]); gx, gy = M(EL.TERM_C[0] + 2.5, EL.TERM_C[1])
    d.line([P[1][0], P[1][1], P[1][0], 470, 860, 470, 860, 880, vx, 880, vx, vy], fill=P_C, width=8)
    d.line([N[1][0], N[1][1], N[1][0], 720, 820, 720, 820, 860, gx, 860, gx, gy], fill=INK, width=8)
    d.text((880, 850), 'to the board\'s terminal', font=font(22), fill=INK, anchor='lm')
    for k, (q, c) in enumerate(((P[2], P_C), (P[3], P_C), (N[2], N_C), (N[3], N_C))):
        d.line([q[0], q[1], q[0], q[1] + 25 + (k % 2) * 10, 1000 + (k % 2) * 30, q[1] + 25 + (k % 2) * 10], fill=c, width=5)
    d.text((1000, 445), 'to the two lean', font=font(22), fill=INK); d.text((1000, 472), 'servos (page W6)', font=font(22), fill=INK)
    d.text((1000, 705), 'their brown wires', font=font(22), fill=INK); d.text((1000, 732), '(page W6)', font=font(22), fill=INK)
    d.text((P[4][0], P[4][1] + 22), 'spare', font=font(18, False), fill=GRAYTXT, anchor='mm')
    # green -> switch, purple -> usb
    sy = 1185
    d.line([x0, 410, 310, 410, 310, sy, 430, sy], fill=(30, 160, 60), width=6)
    d.line([x0, 420, 300, 420, 300, sy + 30, 430, sy + 30], fill=INK, width=6)
    d.rounded_rectangle([430, sy - 30, 540, sy + 60], 10, fill=(30, 30, 32)); d.rectangle([455, sy - 12, 515, sy + 40], fill=(210, 30, 30))
    d.text((560, sy + 15), 'servo switch: green + one black', font=font(24), fill=INK, anchor='lm')
    uy = 1290
    d.line([x0, 430, 290, 430, 290, uy, 430, uy], fill=(140, 60, 170), width=6)
    d.line([x0, 440, 280, 440, 280, uy + 24, 430, uy + 24], fill=INK, width=6)
    d.rounded_rectangle([430, uy - 18, 520, uy + 42], 8, fill=(200, 200, 205), outline=INK)
    d.text((475, uy + 12), 'USB', font=font(22), fill=INK, anchor='mm')
    d.line([520, uy + 12, 640, uy + 12], fill=(90, 90, 90), width=8)
    d.text((660, uy + 12), 'USB lead to the ESP32: purple + black', font=font(24), fill=INK, anchor='lm')
    numbered(d, 70, 1375, [
        'USB lead: an old USB-A to USB-C cable with the big A end cut off. Red to purple, black to a black, tape the rest.',
        'Plug the supply in, I/O switch on. The ESP32 comes on by itself. Servo switch on: the supply\'s fan starts.',
        'Meter on DC volts, red probe on the + Wago, black on the -: you want 4.9 to 5.2 V. Backwards reading? Stop and swap.',
        'From now on: supply in, then the servo switch. Never plug a laptop into the ESP32 while this USB lead is in.'], 24)
    return p


def page_big():
    p = blank()
    d = title(p, 'W6', 'The two lean servos: power round the board', 'Their current is too big for the board. Only their signal goes through it.')
    y0 = 360
    d.text((70, y0 - 60), 'The extension lead for each lean servo:', font=font(28), fill=INK)
    for k, c in enumerate((S_C, P_C, N_C)):
        yy = y0 + 40 + k * 26
        d.line([90, yy, 540, yy], fill=c, width=11)
        if k == 0:
            d.line([540, yy, 1080, yy], fill=c, width=11)
        else:
            d.line([600, yy, 760 + k * 40, yy + 120 + k * 50], fill=c, width=9)
            d.line([540, yy, 560, yy], fill=c, width=11)
            d.rectangle([555, yy - 9, 575, yy + 9], fill=(60, 60, 60))
            d.line([660, yy - 20, 680, yy + 20], fill=INK, width=4); d.line([680, yy - 20, 660, yy + 20], fill=INK, width=4)
    d.rectangle([1080, y0 + 20, 1170, y0 + 110], fill=(25, 25, 25))
    d.text((1125, y0 + 140), 'plug on the', font=font(22), fill=INK, anchor='mm'); d.text((1125, y0 + 168), 'servo board', font=font(22), fill=INK, anchor='mm')
    d.text((300, y0 + 150), 'to the servo', font=font(24), fill=INK, anchor='mm')
    d.text((900, y0 + 330), 'red to the + Wago, brown to the - Wago', font=font(24), fill=INK, anchor='mm')
    d.text((560, y0 + 210), 'stubs taped', font=font(20, False), fill=GRAYTXT, anchor='mm')
    d.text((620, y0 - 10), 'cut red + brown here, 10 cm from the plug', font=font(22), fill=(200, 40, 40), anchor='lm')
    numbered(d, 70, 900, [
        'Do this when you wire the forward lean (channel 1) and the side lean (channel 2). Their "wire it" pages send you here.',
        'Orange stays whole, and the plug goes on its channel as normal: it only carries the signal now.',
        'Cut only the red and the brown, about 10 cm from the plug. Strip the servo-side ends 11 mm.',
        'Servo-side red into the + Wago, servo-side brown into the - Wago. Lift the lever, push in, lever down, tug.',
        'Tape the short red and brown stubs left on the plug, each on its own.',
        'Choc block instead of Wagos? Same idea: one block for +, one for -, with an empty block between them.'], 25)
    note_box(d, 70, 1450, PW - 70, 'WHY', [
        'The 30 kg and 25 kg servos can pull about 3 A each if they jam. Through the board, that heats its protection part. Through the Wagos, it doesn\'t.',
        'These two skip the board\'s reverse-polarity protection, so do the meter check on W5 before plugging them in.'], col=(200, 90, 20), fill=(255, 245, 235))
    return p


def page_plug():
    p = blank()
    d = title(p, 'W7', 'Plugging in a servo', 'You do this 12 times. Same way every time.')
    M = pca_map(110, 280, 16)
    draw_pca(d, M, hot=(0,), plug=0)
    x1 = M(EL.ch_x(0) + 1.5, 0)[0]
    by = M(0, EL.row_y(2) - 1.5)[1] + 16 * 9
    for r, (c, t) in enumerate(((S_C, 'orange: signal (PWM)'), (P_C, 'red: V+'), (N_C, 'brown: GND'))):
        d.text((x1 + 16 * (3 + r * 1.4) + 18, by - 50 + r * 0), '', font=font(10), fill=c)
        d.text((x1 + 210, by - 90 + r * 38), t, font=font(26), fill=c, anchor='lm')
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
        'Brown on the GND row, at the back edge of the board. Orange on PWM, nearest the chip. Check against the letters printed on your board.',
        'Push the plug fully down over all three pins of the servo\'s channel.',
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
    bx, by, bz = EL.plug_point(LEADS[n][1], z0)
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
    el = [m for m in sc.names if m.startswith(('esp32', 'pca_', 'power_'))]
    frame = names + ['pca_board']
    im, px = render_step(sc, shown, [], (0, 0, 0), frame, 'top' if ROUTE_KIND[names[0]] in ('plate', 'post_l') else 'wire', 940, mark=names + el, tubes=tubes)
    p.paste(im, (40, 200))
    d.text((60, 1150), 'Pink: where the lead runs', font=font(24), fill=(220, 30, 170))
    # inset: the servo board, the channels to use in pink
    ks = [LEADS[n][1] for n in names]
    M = pca_map(870, 270, 5.0)
    d.rounded_rectangle([850, 215, 1210, 430], 12, fill=(255, 255, 255), outline=GREEN_D, width=3)
    d.text((1030, 240), 'servo board channel', font=font(20), fill=GREEN_D, anchor='mm')
    draw_pca(d, M, hot=ks, labels=True, small=True)
    d.text((1030, 408), 'brown to the back edge (GND)', font=font(16, False), fill=GRAYTXT, anchor='mm')
    items = []
    for n in names:
        nm, gp, ext, route = LEADS[n]
        later = '' if False else ''
        need = ('its own lead reaches' if not ext else 'join on a %s extension' % ext)
        items.append('%s%s: %s. Run it %s. Plug into channel %d, brown on GND.' % (nm.capitalize(), later, need, route, gp))
        if n in ('servo_lean_pitch', 'servo_lean_roll'):
            items.append('Big servo: cut the extension\'s red and brown 10 cm from the plug, into the Wagos (page W6). Orange stays whole.')
    items += ['Zip-tie the lead every 10 cm. Leave a loose loop at every joint it crosses, so it never pulls tight.',
              'USB in, servo switch on, press Home on the panel. The servo moves to centre and holds. Now fit the horn.']
    numbered(d, 70, 1200, items, 25)
    return p
