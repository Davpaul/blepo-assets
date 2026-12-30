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
    from manual import picture
    p = blank()
    d = title(p, 'W1', 'The electronics box', 'Printed, from 3D Builds (Twist electronics box). Its Build it steps show where every part sits.')
    p.paste(picture('ebox_leads_3q.png', 1100, 820), (70, 240))
    rows = [('ESP32 (the brain)', 'Bare board, held pins up in a clip, USB-C to a hole in the wall'),
            ('PCA9685 servo board', '16 channels. Every servo plugs in here, leads out through labelled slots'),
            ('4 Wagos', 'Join, +5 V and two GND. The power splitters'),
            ('10 A fuse', 'Between the join Wago and the +5 V Wago'),
            ('POWER switch', 'Servo power on and off, on the PSU\'s green wire'),
            ('PSU IN', 'Two Molex sockets. The PSU\'s own Molex leads plug in from outside'),
            ('STANDBY', 'Keyed 2-pin plug: green and purple from the PSU. Collar on, every time'),
            ('USB-C', 'Standby 5 V out to a short loop cable into the ESP32')]
    y = 1080
    for a, b in rows:
        d.text((80, y), a, font=font(25), fill=INK)
        y = text_block(d, 420, y, b, 23, PW - 500) + 8
    note_box(d, 70, max(y + 10, 1500), PW - 70, 'HOW IT WORKS', [
        'The PC power supply gives 5 V. Through the fuse into the Wagos, which feed the servo board and the two lean servos.',
        'The ESP32 runs off the supply\'s always-on purple wire, so the phone panel works with the servos off.'], 22)
    return p


def page_board():
    p = blank()
    d = title(p, 'W2', 'The servo board (PCA9685)', 'Seen from above, as it sits in the box. 16 channels, numbered 0 to 15.')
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
        'Pins and screw terminal already soldered on yours. Ferrules on the two power wires before they go in the terminal.',
        'The big round capacitor (1000 uF 10 V) should already be on. If yours has an empty spot instead, fit one, stripe to GND.',
        'The box has the joint names raised on the lid and the back wall, by each lead slot.',
        'Leave the small V+ and OE pins at the ends empty.'], 25)
    return p


def page_signal():
    p = blank()
    d = title(p, 'W3', 'Four wires to the ESP32', 'Female-to-female jumper wires. Inside the box, before the lid goes on.')
    # ESP32 row B, from the USB end, pins up
    rowb = ['CLK', 'SD0', 'SD1', '15', '2', '0', '4', '16', '17', '5', '18', '19', 'GND', '21', 'RX', 'TX', '22', '23', 'GND']
    hot = {12: (25, 25, 25), 13: (60, 170, 240), 16: (235, 200, 30)}
    x0, y0, pw = 120, 330, 52
    d.rounded_rectangle([x0 - 30, y0 - 60, x0 + pw * 19 + 10, y0 + 120], 14, fill=(30, 110, 60), outline=INK, width=3)
    d.rectangle([x0 - 60, y0 - 10, x0 - 20, y0 + 50], fill=(200, 200, 205), outline=INK)
    d.text((x0 - 40, y0 + 80), 'USB-C', font=font(18), fill=(255, 255, 255), anchor='mm')
    d.text((x0 + pw * 9, y0 - 35), 'ESP32, row B (pins up, names on the underside)', font=font(22), fill=(255, 255, 255), anchor='mm')
    for k, nm in enumerate(rowb):
        cx = x0 + 20 + k * pw
        c = hot.get(k)
        d.rectangle([cx - 9, y0 + 5, cx + 9, y0 + 23], fill=(230, 190, 60) if c else (190, 160, 70), outline=(255, 210, 0) if c else None, width=3)
        d.text((cx, y0 + 50), nm, font=font(17, bool(c)), fill=(255, 255, 255), anchor='mm')
        if c:
            d.line([cx, y0 + 14, cx, y0 + 250], fill=c, width=8)
    d.text((x0 + 20 + 18 * pw, y0 + 145), 'antenna end', font=font(18, False), fill=GRAYTXT, anchor='rm')
    d.text((80, 470), 'Row A, other side: 3V3 is the last pin at the antenna end.', font=font(24), fill=(215, 35, 30))
    d.line([x0 + 20 + 18 * pw, y0 - 60, x0 + 20 + 18 * pw, 460], fill=(215, 35, 30), width=8)
    d.text((80, 620), 'Servo board, sideways pins at the capacitor end:', font=font(26), fill=INK)
    sb = ['GND', 'OE', 'SCL', 'SDA', 'VCC', 'V+']
    cols = [(25, 25, 25), None, (235, 200, 30), (60, 170, 240), (215, 35, 30), None]
    for k, (nm, c) in enumerate(zip(sb, cols)):
        x = 120 + k * 130
        d.rounded_rectangle([x, 680, x + 100, 760], 10, fill=(64, 52, 140) if c else (200, 200, 205), outline=INK, width=2)
        d.text((x + 50, 720), nm, font=font(26), fill=(255, 255, 255) if c else GRAYTXT, anchor='mm')
        if c:
            d.line([x + 50, 760, x + 50, 820], fill=c, width=8)
        else:
            d.text((x + 50, 790), 'empty', font=font(20, False), fill=(200, 40, 40), anchor='mm')
    y = 880
    d.text((90, y), 'Servo board pin', font=font(26), fill=ORANGE); d.text((420, y), 'ESP32 pin', font=font(26), fill=ORANGE)
    for k, (a, b2, c) in enumerate([('GND', 'GND (row B)', 'black'), ('SCL', '22', 'yellow'), ('SDA', '21', 'blue'), ('VCC', '3V3 (row A)', 'red')]):
        d.text((90, y + 50 + k * 44), a, font=font(28), fill=INK)
        d.text((420, y + 50 + k * 44), b2, font=font(28), fill=INK)
        d.text((760, y + 50 + k * 44), '(%s in the drawing)' % c, font=font(24, False), fill=GRAYTXT)
    numbered(d, 70, 1120, [
        'Female jumpers push straight onto both ends. No soldering, no screws.',
        'OE and V+ stay empty. VCC goes to 3V3, never to 5V or V+: it only runs the chip. The servos get power from the screw terminal.',
        'Pin names are printed under the ESP32. Check them with a torch before you push on: the pictures here are from the CAD notes.',
        'No jumpers? A servo extension\'s female end fits SCL, SDA and VCC side by side. Write which colour is which on tape.'], 25)
    return p


PSU_WIRES = [  # (colour name, rgb, what it is, what to do)
    ('red', (215, 35, 35), '+5 V (the servo power)', 'Comes in on the two Molex leads. Nothing to cut'),
    ('black', (25, 25, 25), 'ground', 'Also on the Molex leads. Nothing to cut'),
    ('green', (30, 160, 60), 'power on (PS_ON, pin 16)', 'Cut a few cm from the 24-pin plug. To the standby plug'),
    ('purple', (140, 60, 170), '+5 V standby, always on (pin 9)', 'Cut a few cm from the 24-pin plug. To the standby plug'),
    ('yellow', (235, 200, 30), '12 V', 'Not used. Pulled out of the box\'s Molex tails'),
    ('everything else', (150, 150, 150), '3.3 V, 12 V, signals', 'Left alone. Plugs taped, coiled in the lead box'),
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
    d = title(p, 'W4', 'The PC power supply', 'Check its label: +5 V should say 15 A or more.')
    draw_psu(d, 90, 280)
    bx, by = 390, 330
    for k, (nm, col, what, do) in enumerate(PSU_WIRES[:4]):
        yy = by + k * 40
        d.line([bx, yy, bx + 190, yy], fill=col, width=10)
    d.text((bx + 200, by - 40), 'only green and purple get cut', font=font(22, False), fill=GRAYTXT, anchor='lm')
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
        'Unplug it from the wall and leave it a few minutes. You only cut two wires: green and purple, a few cm from the big 24-pin plug.',
        'Solder each to the POWER SW front-panel 2-way lead (switch end cut off): purple to its brown wire, green to the other. Tape each join on its own, then the pair.',
        'Glue the printed collar over the 2-way, tab on the purple side. That makes the standby plug.',
        'Power comes from two Molex leads on two different spurs, one plug each. Every other plug stays on, taped, in the lead box.',
        'Some old supplies won\'t stay on with almost nothing drawing power. The idling servos are usually enough.'], 24)
    return p


def page_power():
    from manual import picture
    p = blank()
    d = title(p, 'W5', 'Power in', 'Three plugs into the front of the box. Nothing in the box touches mains.')
    p.paste(picture('ebox_standby_plug.png', 640, 480), (40, 240))
    d.rounded_rectangle([700, 250, 1190, 700], 14, fill=(255, 235, 235), outline=(200, 30, 30), width=5)
    text_block(d, 725, 270, 'WARNING', 34, 440, True, (200, 30, 30))
    text_block(d, 725, 325, 'Purple > brown > red (the middle pin). Never plug the standby plug in without its printed collar. '
               'Flipped, the standby 5 V lands on the switch line and switching on shorts it to ground.', 25, 440, False, INK)
    rows = [('PSU IN 1 and 2', 'The PSU\'s Molex leads, from two different spurs. Clip side as moulded: they only go one way'),
            ('STANDBY', 'Collar tab to the purple dot. It only fits one way with the collar on'),
            ('USB-C loop', 'Short C-to-C cable from the box\'s USB-C to the ESP32')]
    y = 760
    for a, b in rows:
        d.text((80, y), a, font=font(26), fill=INK)
        y = text_block(d, 380, y, b, 24, PW - 460) + 10
    numbered(d, 70, max(y + 20, 980), [
        'Box switch OFF. Plug both Molex leads and the standby plug in, then the PSU into the wall, rocker on.',
        'Meter on DC volts across VBUS and GND on the USB-C breakout: 4.9 to 5.2 V is right. 0 V means the 2-way is backwards in its collar: unplug at once.',
        'Plug in the USB-C loop. The ESP32 comes on by itself.',
        'Box switch ON: the PSU fan starts. Meter the +5 V Wago to a GND Wago: 4.9 to 5.2 V. Backwards reading? Stop and check the tails.',
        'From now on: PSU rocker on, then the box switch. To flash from a laptop, pull the USB-C loop out first. Never both at once.'], 24)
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
    d.text((900, y0 + 330), 'red to the +5 V Wago, brown to a GND Wago', font=font(24), fill=INK, anchor='mm')
    d.text((560, y0 + 210), 'stubs taped', font=font(20, False), fill=GRAYTXT, anchor='mm')
    d.text((620, y0 - 10), 'cut red + brown here, 10 cm from the plug', font=font(22), fill=(200, 40, 40), anchor='lm')
    numbered(d, 70, 900, [
        'Do this when you wire the forward lean (channel 1) and the side lean (channel 2). Their "wire it" pages send you here.',
        'Orange stays whole, and the plug goes on its channel as normal: it only carries the signal now.',
        'Cut only the red and the brown, about 10 cm from the plug. Strip the servo-side ends 11 mm.',
        'They come into the box whole through their own notches. Servo-side red into the +5 V Wago, brown into the GND Wago. Lift the lever, push in, lever down, tug.',
        'Tape the short red and brown stubs left on the plug, each on its own.',
        'Ferrules on the stripped ends make the Wagos easier, but bare wire is fine.'], 25)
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
    frame = names + ['pca_board']
    im, px = render_step(sc, shown, [], (0, 0, 0), frame, 'top' if ROUTE_KIND[names[0]] in ('plate', 'post_l') else 'wire', 940, mark=names, tubes=tubes)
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
              'Power on (page W5), box switch on, press Home on the panel. The servo moves to centre and holds. Now fit the horn.']
    numbered(d, 70, 1200, items, 25)
    return p
