"""Printed electronics box for the fixed plate: tray, snap-on lid with one locking screw, and a switch insert.

Holds the ESP32 breakout and the PCA9685 on bosses, the three lever connectors upright on the inside walls,
the inline fuse on the floor, the servo switch and a USB-A power socket in the front wall. The ESP32's own
USB-C lines up with a hole in the left wall. Servo leads leave through a labelled comb in the back wall.

The footprint dodges the left arm's post foot (behind) and stays 5 mm outside the twist beam's 80 mm disc.
Rig axes: +y is the front, z0 is the plate's top face. Positions come from electronics.py.
"""
import cadquery as cq
import electronics as EL

WALL = 2.4
H_IN = 40.0                         # floor top to wall top
LID_T = 2.4
TOP = EL.FLOOR + H_IN               # wall top above the plate
OUTLINE = [(-188, 14), (-84, 14), (-84, 50), (-70, 50), (-70, 108), (-188, 108)]
SCREW_COL = (-108.0, 40.0)          # lid locking screw column
PLATE_SCREWS = [(-110.0, 20.0), (-78.0, 100.0)]       # extra 3.5 x 16 into the plate (the boards' screws hold the rest)
SNAPS = [('x', -188, 30.0), ('x', -188, 98.0), ('x', -84, 24.0), ('x', -70, 96.0)]   # (wall axis, wall x, y)
LABELS = {0: '0 TWIST', 1: '1 FWD LEAN', 2: '2 SIDE LEAN', 3: '3 HEAD TURN', 4: '4 NOD', 5: '5 TILT', 6: '6 JAW', 7: '7',
          8: '8 L PAN', 9: '9 L TILT', 10: '10 L PISTON', 11: '11', 12: '12 R PAN', 13: '13 R TILT', 14: '14 R PISTON', 15: '15'}
ESP_HOLES = [(EL.ESP_C[0] + sx, EL.ESP_C[1] + sy) for sx in (-31, 31) for sy in (-23.5, 23.5)]
PCA_HOLES = [(EL.PCA_C[0] + sx, EL.PCA_C[1] + sy) for sx in (-27.9, 27.9) for sy in (-9.0, 9.0)]
USB_C_Z = EL.STANDOFF + EL.PCB_T + 8.5 + EL.PCB_T + 1.5     # ESP32 USB socket centre above the floor


def W():
    return cq.Workplane('XY')


def poly(pts, h, z=0.0):
    return W().polyline(pts).close().extrude(h).translate((0, 0, z))


def blk(x0, x1, y0, y1, z0, z1):
    return W().box(x1 - x0, y1 - y0, z1 - z0, centered=False).translate((x0, y0, z0))


def text_on(face, x, y, z, s, size, depth=0.6, up=False):
    """Raised text on an outside wall face. face: '-y' back, '+y' front, '-x' left. up: reads bottom to top."""
    if face == '-y':
        pl = cq.Plane(origin=(x, y, z), xDir=(0, 0, 1) if up else (1, 0, 0), normal=(0, -1, 0))
    elif face == '+y':
        pl = cq.Plane(origin=(x, y, z), xDir=(-1, 0, 0), normal=(0, 1, 0))
    elif face == '-x':
        pl = cq.Plane(origin=(x, y, z), xDir=(0, -1, 0), normal=(-1, 0, 0))
    else:
        pl = cq.Plane(origin=(x, y, z), xDir=(1, 0, 0), normal=(0, 0, 1))
    return cq.Workplane(pl).text(s, size, depth, kind='bold', halign='center', valign='center')


def tray():
    outer = poly(OUTLINE, TOP)
    inner_pts = cq.Workplane('XY').polyline(OUTLINE).close().offset2D(-WALL).vals()[0]
    cav = cq.Workplane('XY').add(inner_pts).toPending().extrude(H_IN + 1).translate((0, 0, EL.FLOOR))
    t = outer.cut(cav)
    # bosses for the two boards (screws go on through the floor into the plate)
    for (x, y), r, hole in [(h, 3.0, 1.3) for h in ESP_HOLES] + [(h, 2.8, 1.1) for h in PCA_HOLES]:
        t = t.union(W().circle(r).extrude(EL.STANDOFF).translate((x, y, EL.FLOOR)))
        t = t.cut(W().circle(hole).extrude(TOP).translate((x, y, -1)))
    # lid screw column, plate screws
    cx, cy = SCREW_COL
    t = t.union(W().circle(3.6).extrude(H_IN).translate((cx, cy, EL.FLOOR))).cut(W().circle(1.25).extrude(H_IN).translate((cx, cy, EL.FLOOR + 8)))
    for x, y in PLATE_SCREWS:
        t = t.cut(W().circle(1.9).extrude(5).translate((x, y, -1))).cut(W().circle(3.8).extrude(3).translate((x, y, EL.FLOOR - 0.6)))
    # wire channels on the floor: low ribs either side, a gap every 25 mm for a strip of tape
    ribs = [((-113.6, -113.6), (46, 100)),       # 3V3 wire, between the ESP32 and the fuse
            ((-110.0, -110.0), (52, 100)),
            ((-84.0, -84.0), (24, 50))]          # lean leads in from the back wall
    for (xa, _), (y0, y1) in ribs:
        y = y0
        while y < y1:
            t = t.union(blk(xa - 0.6, xa + 0.6, y, min(y + 18, y1), EL.FLOOR, EL.FLOOR + 3))
            y += 25
    # I2C bridge between the boards: 4 notches for VCC GND SDA SCL, tape across the top
    by = (EL.PCA_C[1] + EL.PCA_H / 2 + EL.ESP_C[1] - 27.5) / 2
    br = blk(-136, -114, by - 1.5, by + 1.5, EL.FLOOR, EL.FLOOR + 16)
    for k in range(4):
        br = br.cut(blk(-133 + k * 5, -130 + k * 5, by - 2, by + 2, EL.FLOOR + 12, EL.FLOOR + 17))
    t = t.union(br)
    # lever connector holders: two cheeks and a top stop each, wire holes face down
    for nm, (cx, cy, L, ax) in EL.WAGOS.items():
        z0, z1 = EL.FLOOR + EL.WAGO_Z, EL.FLOOR + EL.WAGO_Z + EL.WAGO_D
        if ax == 'y':
            xw = cx + EL.WAGO_T / 2          # wall face
            for s in (-1, 1):
                yy = cy + s * (L / 2 + 1.1)
                t = t.union(blk(xw - EL.WAGO_T - 1.5, xw, yy - 1.1, yy + 1.1, z0 - 2, z1 + 2))
            t = t.union(blk(xw - 3, xw, cy - L / 2 - 2, cy + L / 2 + 2, z1, z1 + 2))
        else:
            yw = cy + EL.WAGO_T / 2
            for s in (-1, 1):
                xx = cx + s * (L / 2 + 1.1)
                t = t.union(blk(xx - 1.1, xx + 1.1, yw - EL.WAGO_T - 1.5, yw, z0 - 2, z1 + 2))
            t = t.union(blk(cx - L / 2 - 2, cx + L / 2 + 2, yw - 3, yw, z1, z1 + 2))
    # fuse cradle: two saddles, zip-tie slots
    fx, fy = EL.FUSE_C
    for dy in (-14, 14):
        sad = blk(fx - 12, fx + 12, fy + dy - 2, fy + dy + 2, EL.FLOOR, EL.FLOOR + 6).cut(blk(fx - 10.3, fx + 10.3, fy + dy - 3, fy + dy + 3, EL.FLOOR, EL.FLOOR + 7))
        t = t.union(sad)
    # ---- holes in the walls
    # comb: 16 slots in the back wall, one per channel
    for ch in range(16):
        x = EL.comb_x(ch)
        t = t.cut(blk(x - 1.7, x + 1.7, 12, 17, TOP - 10, TOP + 1)).cut(W().circle(1.7).extrude(5).rotate((0, 0, 0), (1, 0, 0), -90).translate((x, 12, TOP - 10)))
    t = t.cut(blk(-99, -87, 12, 17, EL.FLOOR + 4, EL.FLOOR + 12))                          # lean power hole
    t = t.cut(blk(-190, -185, EL.ESP_C[1] - 6.5, EL.ESP_C[1] + 6.5, EL.FLOOR + USB_C_Z - 4, EL.FLOOR + USB_C_Z + 4))  # ESP32 USB-C
    ux, uz = EL.USBA_C
    t = t.cut(blk(ux - 7.25, ux + 7.25, 104, 110, EL.FLOOR + uz - 3.75, EL.FLOOR + uz + 3.75))   # USB-A socket
    t = t.union(blk(ux - 10, ux + 10, 85, 105.6, EL.FLOOR + uz - 7.2, EL.FLOOR + uz - 5.0))      # its shelf
    sx, sz = EL.SWITCH_C
    t = t.cut(blk(sx - 13, sx + 13, 104, 110, EL.FLOOR + sz - 10, EL.FLOOR + sz + 10))           # switch window
    for s in (-1, 1):                                                                           # insert guides
        g = blk(sx + s * 16.5 - 1.5, sx + s * 16.5 + 1.5, 100.6, 105.6, EL.FLOOR + sz - 14, TOP)
        t = t.union(g.cut(blk(sx + s * 15.6 - 1.0, sx + s * 15.6 + 1.0, 102.8, 105.7, EL.FLOOR + sz - 15, TOP + 1)))
    gx, gz = EL.GLAND_C
    t = t.cut(blk(gx - 8, gx + 8, 104, 110, EL.FLOOR + gz - 5, EL.FLOOR + gz + 5))               # PSU cable in
    t = t.union(blk(gx - 9, gx + 9, 96, 98, EL.FLOOR + gz - 8, EL.FLOOR + gz - 6))              # zip-tie bar
    t = t.union(blk(gx - 9, gx - 7, 96, 105.6, EL.FLOOR + gz - 8, EL.FLOOR + gz - 6)).union(blk(gx + 7, gx + 9, 96, 105.6, EL.FLOOR + gz - 8, EL.FLOOR + gz - 6))
    # vents: low slots in the left wall under the servo board
    for k in range(4):
        t = t.cut(blk(-190, -185, 20 + k * 6, 23 + k * 6, EL.FLOOR + 2, EL.FLOOR + 6))
    # snap windows
    for ax, xw, y in SNAPS:
        t = t.cut(blk(xw - 3, xw + 3, y - 5.5, y + 5.5, TOP - 6.5, TOP - 4.5))
    # ---- labels on the outside
    for ch, s in LABELS.items():
        t = t.union(text_on('-y', EL.comb_x(ch), 14, EL.FLOOR + 14, s, 2.8, up=True))
    t = t.union(text_on('-y', -93, 14, EL.FLOOR + 21, 'LEAN', 3.2)).union(text_on('-y', -93, 14, EL.FLOOR + 16.5, 'POWER', 3.2))
    t = t.union(text_on('+y', sx, 108, EL.FLOOR + sz - 13, 'SERVOS', 4)).union(text_on('+y', sx, 108, EL.FLOOR + sz - 18.5, 'ON / OFF', 3.5))
    t = t.union(text_on('+y', ux, 108, EL.FLOOR + uz - 8, 'ESP32', 3.5)).union(text_on('+y', ux, 108, EL.FLOOR + uz - 13, 'POWER', 3.5))
    t = t.union(text_on('+y', gx, 108, EL.FLOOR + gz - 9, 'PSU IN', 3.5))
    t = t.union(text_on('-x', -188, EL.ESP_C[1], EL.FLOOR + USB_C_Z + 9, 'ESP32 USB', 3.5))
    return t


def lid():
    l = poly(OUTLINE, LID_T, TOP)
    inner = cq.Workplane('XY').polyline(OUTLINE).close().offset2D(-WALL - 0.3).vals()[0]
    lip_o = cq.Workplane('XY').add(inner).toPending().extrude(3).translate((0, 0, TOP - 3))
    inner2 = cq.Workplane('XY').polyline(OUTLINE).close().offset2D(-WALL - 1.9).vals()[0]
    lip = lip_o.cut(cq.Workplane('XY').add(inner2).toPending().extrude(4).translate((0, 0, TOP - 3.5)))
    # cut the lip clear of the switch guides, the comb and the USB shelf
    sx = EL.SWITCH_C[0]
    lip = lip.cut(blk(sx - 19, sx + 19, 95, 110, TOP - 4, TOP)).cut(blk(-188, -84, 13, 19, TOP - 4, TOP))
    l = l.union(lip)
    # snap tabs: hook out through the windows
    for ax, xw, y in SNAPS:
        s = 1 if xw < -150 else -1
        xin = xw + s * (WALL + 0.3)
        tab = blk(min(xin, xin + s * 1.4), max(xin, xin + s * 1.4), y - 5, y + 5, TOP - 7, TOP)
        hook = blk(min(xin, xin - s * 1.0), max(xin, xin - s * 1.0), y - 5, y + 5, TOP - 6.3, TOP - 4.9)
        l = l.union(tab).union(hook)
    # locking screw, countersunk M3
    cx, cy = SCREW_COL
    l = l.cut(W().circle(1.7).extrude(10).translate((cx, cy, TOP - 1))).cut(W().circle(3.2).workplane(offset=1.8).circle(1.7).loft().translate((cx, cy, TOP + LID_T - 1.8)).rotate((cx, cy, 0), (cx, cy, 1), 0).mirror('XY', (0, 0, TOP + LID_T - 0.9)))
    # vent slots over the servo board
    for k in range(6):
        x = -174 + k * 9
        l = l.cut(blk(x, x + 2.5, 22, 42, TOP - 1, TOP + LID_T + 1))
    # labels
    for s, x, y, h in (('TWIST  ELECTRONICS', -128, 92, 5), ('servo board', -147.5, 17.5, 3.2), ('+5V', -78, 69, 3.5),
                       ('GND', -92, 33, 3.5), ('FUSE', -93, 75, 3.5), ('ESP32', -150, 70, 4)):
        l = l.union(cq.Workplane(cq.Plane(origin=(x, y, TOP + LID_T), xDir=(1, 0, 0), normal=(0, 0, 1))).text(s, h, 0.6, kind='bold', halign='center', valign='center'))
    return l


def switch_insert(round_hole=False):
    """Plate that slides down the guides behind the switch window. Hole 19.4 x 13.4 (a 21 x 15 rocker's body), or 20.2 round."""
    sx, sz = EL.SWITCH_C
    p = blk(sx - 16.4, sx + 16.4, 102.9, 105.4, EL.FLOOR + sz - 13, TOP - 0.5)
    if round_hole:
        p = p.cut(cq.Workplane('XZ').circle(10.1).extrude(-5).translate((sx, 102, EL.FLOOR + sz)))
    else:
        p = p.cut(blk(sx - 9.7, sx + 9.7, 102, 106, EL.FLOOR + sz - 6.7, EL.FLOOR + sz + 6.7))
    p = p.union(blk(sx - 6, sx - 2, 102.9, 105.4, TOP - 0.5, TOP))   # pull tab
    return p


def parts(z0):
    """(name, shape, colour) placed on the plate."""
    return [('ebox_tray', tray().translate((0, 0, z0)).val(), (0.30, 0.55, 0.85)),
            ('ebox_switch_insert', switch_insert().translate((0, 0, z0)).val(), (0.95, 0.55, 0.15))]


def lid_part(z0):
    return ('ebox_lid', lid().translate((0, 0, z0)).val(), (0.30, 0.55, 0.85))


if __name__ == '__main__':
    import os
    out = os.path.join(os.path.dirname(__file__), '..', 'print', 'ebox')
    os.makedirs(out, exist_ok=True)
    for nm, shp in (('E1_tray', tray()), ('E2_lid', lid().mirror('XY', (0, 0, TOP + LID_T / 2))),
                    ('E3_switch_insert_rect', switch_insert()), ('E3_switch_insert_round', switch_insert(True))):
        bb = shp.val().BoundingBox()
        cq.exporters.export(shp.translate((-bb.xmin, -bb.ymin, -bb.zmin)), os.path.join(out, nm + '.stl'))
        print(nm, round(bb.xlen, 1), round(bb.ylen, 1), round(bb.zlen, 1), 'vol cm3', round(shp.val().Volume() / 1000, 1))
