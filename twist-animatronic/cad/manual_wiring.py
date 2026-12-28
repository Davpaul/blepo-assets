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
           ('Servo power\nswitch', 'power_switch', (1060, 1090)), ('Power in\n(from the brick)', 'power_jack', (1010, 580))]
    for t, n, (lx, ly) in lab:
        x, y = px(sc.centre([n]))
        x, y = x + 70, y + 250
        d.line([lx, ly, x, y], fill=ORANGE, width=4)
        d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=ORANGE)
        bb = d.multiline_textbbox((lx, ly), t, font=font(26), anchor='mm', align='center')
        d.rounded_rectangle([bb[0] - 12, bb[1] - 8, bb[2] + 12, bb[3] + 8], 10, fill=(255, 255, 255), outline=ORANGE, width=3)
        d.multiline_text((lx, ly), t, font=font(26), fill=INK, anchor='mm', align='center')
    note_box(d, 70, 1390, PW - 70, 'HOW IT WORKS', [
        'The power brick feeds the servo board through its screw terminal. Every servo plugs into the servo board.',
        'The ESP32 tells the servo board where each servo should go, down 4 thin wires. The ESP32 runs off USB.'])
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
        d.text((cx + 60, cy), JOINT_LABEL[j] + ('  (not bought yet)' if j == 'ext_r' else ''), font=font(26, False), fill=INK)
    d.text((90 + 560, y + 55 + 6 * 40), '7, 11, 15: spare', font=font(24, False), fill=GRAYTXT)
    numbered(d, 70, 1360, [
        'Pins loose in the bag? Solder the four blocks of servo pins and the blue screw terminal on first. It\'s the only soldering.',
        'Empty round spot next to the screw terminal? Solder the 1000 uF capacitor there, stripe to the GND side. Already fitted? Skip it.',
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


def page_power():
    p = blank()
    d = title(p, 'W4', 'Power in', 'The brick plugs into the wall. Nothing on the plate touches mains.')
    y = 300
    d.rounded_rectangle([80, y, 330, y + 150], 18, fill=(40, 40, 42))
    d.text((205, y + 55), '5 V or 6 V', font=font(30), fill=(255, 255, 255), anchor='mm')
    d.text((205, y + 100), '10 A brick', font=font(30), fill=(255, 255, 255), anchor='mm')
    d.line([80, y + 75, 40, y + 75, 40, y + 280], fill=(40, 40, 42), width=8)
    d.text((48, y + 300), 'to the wall', font=font(22, False), fill=GRAYTXT)
    d.line([330, y + 75, 420, y + 75], fill=INK, width=10)
    d.rounded_rectangle([420, y + 50, 560, y + 100], 12, fill=(30, 30, 32))
    d.rectangle([465, y + 58, 515, y + 92], fill=(240, 200, 40))
    d.text((490, y + 135), 'fuse 10 A', font=font(25), fill=INK, anchor='mm')
    d.text((490, y + 165), '(on the lead,', font=font(20, False), fill=GRAYTXT, anchor='mm')
    d.text((490, y + 190), 'near the brick)', font=font(20, False), fill=GRAYTXT, anchor='mm')
    d.line([560, y + 75, 690, y + 75], fill=INK, width=10)
    d.rectangle([690, y + 62, 740, y + 88], fill=(160, 160, 165))
    d.text((715, y - 20), 'barrel plug', font=font(22), fill=INK, anchor='mm')
    d.rounded_rectangle([760, y + 20, 900, y + 130], 10, fill=(30, 30, 32))
    d.ellipse([790, y + 55, 830, y + 95], fill=(90, 90, 95))
    d.rectangle([860, y + 35, 890, y + 65], fill=(40, 120, 220)); d.text((875, y + 50), '+', font=font(26), fill=(255, 255, 255), anchor='mm')
    d.rectangle([860, y + 85, 890, y + 115], fill=(40, 120, 220)); d.text((875, y + 100), '-', font=font(26), fill=(255, 255, 255), anchor='mm')
    d.text((830, y + 160), 'DC jack', font=font(25), fill=INK, anchor='mm')
    d.text((830, y + 190), 'screw terminals', font=font(20, False), fill=GRAYTXT, anchor='mm')
    sy = y + 320
    d.rounded_rectangle([940, sy, 1060, sy + 110], 10, fill=(30, 30, 32)); d.rectangle([965, sy + 20, 1035, sy + 70], fill=(210, 30, 30))
    d.text((1000, sy + 140), 'switch', font=font(25), fill=INK, anchor='mm')
    M = pca_map(140, 920, 11)
    draw_pca(d, M)
    vx, vy = M(EL.TERM_C[0] - 2.5, EL.TERM_C[1]); gx, gy = M(EL.TERM_C[0] + 2.5, EL.TERM_C[1])
    d.line([890, y + 50, 1000, y + 50, 1000, sy], fill=P_C, width=9)
    d.line([1000, sy + 110, 1000, 860, vx, 860, vx, vy], fill=P_C, width=9)
    d.line([890, y + 100, 920, y + 100, 920, 840, gx + 40, 840, gx + 40, 880, gx, 880, gx, gy], fill=INK, width=9)
    d.text((1010, 800), 'red 16 AWG to V+', font=font(22), fill=P_C, anchor='lm')
    d.text((560, 820), 'black 16 AWG to GND', font=font(22), fill=INK, anchor='lm')
    d.text((480, 1240), 'servo board', font=font(24), fill=INK, anchor='mm')
    d.rounded_rectangle([80, 1265, 330, 1340], 12, fill=(235, 235, 235), outline=INK, width=2)
    d.text((205, 1302), 'phone charger', font=font(26), fill=INK, anchor='mm')
    d.line([330, 1302, 560, 1302], fill=(90, 90, 90), width=6)
    d.text((570, 1302), 'USB to the ESP32 (it has its own power)', font=font(25), fill=INK, anchor='lm')
    numbered(d, 70, 1380, [
        'Wire it as drawn. Red to V+, black to GND, on the blue screw terminal. The switch goes in the red wire only.',
        'Switch OFF, plug the brick in, switch ON. Meter on DC volts across the two screws: you want 5 to 6 V. Switch off.',
        'Plug the USB in, flash the firmware (esp32/README.md), open the panel on your phone.',
        'From now on: USB first, then the servo switch. Off in the other order.'], 25)
    return p


def page_plug():
    p = blank()
    d = title(p, 'W5', 'Plugging in a servo', 'You do this 12 times. Same way every time.')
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
        later = ' (when you have it)' if n == 'servo_ext_r' else ''
        need = ('its own lead reaches' if not ext else 'join on a %s extension' % ext)
        items.append('%s%s: %s. Run it %s. Plug into channel %d, brown on GND.' % (nm.capitalize(), later, need, route, gp))
    items += ['Zip-tie the lead every 10 cm. Leave a loose loop at every joint it crosses, so it never pulls tight.',
              'USB in, servo switch on, press Home on the panel. The servo moves to centre and holds. Now fit the horn.']
    numbered(d, 70, 1200, items, 25)
    return p
