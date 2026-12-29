# Twist servo controller for an ESP32 (MicroPython). Drives the servos through a PCA9685 16-channel board on I2C.
# Web panel on http://twist.local or the IP address printed on the serial console.
import json
import math
import time

try:
    import uasyncio as asyncio
except ImportError:                      # lets the same file run under normal Python for testing
    import asyncio
from machine import Pin, I2C

try:
    import network
except ImportError:
    network = None

CONFIG = 'config.json'


def now_ms():
    return time.ticks_ms() if hasattr(time, 'ticks_ms') else int(time.monotonic() * 1000)


def rnd():
    try:
        import urandom
        return urandom.getrandbits(16) / 65535.0
    except ImportError:
        import random
        return random.random()


class PCA9685:
    """Minimal driver: 50 Hz servo pulses on 16 channels. Pulse lengths are set in nanoseconds."""
    OSC = 25000000

    def __init__(self, i2c, addr=0x40, freq=50):
        self.i2c, self.addr = i2c, addr
        pre = int(self.OSC / (4096 * freq) + 0.5) - 1
        self._w(0x00, 0x10)                      # MODE1: sleep, so the prescaler can be set
        self._w(0xFE, pre)
        self._w(0x00, 0x20)                      # wake, register auto-increment
        time.sleep(0.001)
        self._w(0x01, 0x04)                      # MODE2: totem-pole outputs
        self.period_ns = 1e9 * (pre + 1) * 4096 / self.OSC
        for ch in range(16):
            self.set_ns(ch, 0)

    def _w(self, reg, val):
        self.i2c.writeto_mem(self.addr, reg, bytes([val]))

    def set_ns(self, ch, ns):
        if ns <= 0:
            data = bytes([0, 0, 0, 0x10])        # full off: the servo goes limp
        else:
            off = min(4095, int(ns * 4096 / self.period_ns + 0.5))
            data = bytes([0, 0, off & 0xFF, off >> 8])
        self.i2c.writeto_mem(self.addr, 0x06 + 4 * ch, data)

    def channel(self, ch):
        return Channel(self, ch)


class Channel:
    """Looks like machine.PWM to the rest of the code: duty_ns(pulse length in ns)."""

    def __init__(self, pca, ch):
        self.pca, self.ch = pca, ch

    def duty_ns(self, ns):
        self.pca.set_ns(self.ch, ns)


class Rig:
    """Named joints, calibration, limits, easing and the neck mixing. Same maths as the Pi version."""

    def __init__(self, cfg):
        self.cfg = cfg
        self.joints = cfg['joints']
        self.pos = {n: 0.0 for n in self.joints}
        self.target = dict(self.pos)
        self.direct = set()
        self.enabled = not cfg.get('start_relaxed', False)
        self.idle_on = False
        self.pwm = {}
        b = cfg.get('pca9685', {})
        i2c = I2C(0, scl=Pin(b.get('scl', 22)), sda=Pin(b.get('sda', 21)), freq=400000)
        self.pca = PCA9685(i2c, b.get('address', 0x40))
        for n, j in self.joints.items():
            if j.get('ch') is not None:
                self.pwm[n] = self.pca.channel(j['ch'])
        self._release_all()
        self.keepout = None
        self.blocked = None                      # last pair the collision check stopped, for the web panel
        if cfg.get('keepout', True):
            try:
                from keepout import Keepout
                self.keepout = Keepout('keepout.json')
            except (ImportError, OSError) as e:
                print('keepout off:', e)

    # ------------------------------------------------------------ maths
    def clamp(self, name, deg):
        j = self.joints[name]
        return max(j['min'], min(j['max'], float(deg)))

    def pulse(self, name, deg):
        j = self.joints[name]
        us_per_deg = 2000.0 / j['range_deg']
        us = j['center_us'] + (-1 if j.get('invert') else 1) * deg * j.get('gear', 1.0) * us_per_deg
        return max(500.0, min(2500.0, us))

    def mechanism(self, pos):
        """Angles the puppeteer thinks in -> angles the mechanism needs (nod and tilt share a turned head)."""
        out = dict(pos)
        if not self.cfg.get('neck_mix'):
            return out
        y, p, r = (math.radians(pos[k]) for k in ('head_yaw', 'head_pitch', 'head_roll'))
        cy, sy, cp, sp, cr, sr = math.cos(y), math.sin(y), math.cos(p), math.sin(p), math.cos(r), math.sin(r)
        r00, r01, r02 = cy * cr - sy * sp * sr, -sy * cp, cy * sr + sy * sp * cr
        r12, r22 = sy * sr - cy * sp * cr, cp * cr
        tilt = math.asin(max(-1.0, min(1.0, r02)))
        nod = math.atan2(-r12, r22)
        twist = math.atan2(-r01, r00)
        for k, v in (('head_pitch', nod), ('head_roll', tilt), ('head_yaw', twist)):
            out[k] = self.clamp(k, math.degrees(v))
        return out

    # ---------------------------------------------------------- control
    def set(self, name, deg, direct=False):
        if name not in self.joints:
            raise KeyError(name)
        self.target[name] = self.clamp(name, deg)
        if direct:
            self.direct.add(name)
        else:
            self.direct.discard(name)

    def pose(self, values):
        for n, v in values.items():
            self.set(n, v)

    def home(self):
        self.pose({n: 0 for n in self.joints})

    def _release_all(self):
        for p in self.pwm.values():
            p.duty_ns(0)

    def relax(self):
        self.enabled = False
        self.idle_on = False
        self._release_all()

    def wake(self):
        self.enabled = True

    def gap(self, pos):
        if self.keepout is None:
            return 1e9, None
        return self.keepout.gap(self.mechanism(pos))

    def _ok(self, pos, now):
        """A pose is allowed if it is clear, or if it at least does not bring the closest parts nearer (so a stuck rig can back out)."""
        g, who = self.gap(pos)
        if g >= 0 or g >= now - 1e-6:
            return True
        self.blocked = who
        return False

    def step(self, dt):
        nxt = dict(self.pos)
        for n, j in self.joints.items():
            err = self.target[n] - self.pos[n]
            if n in self.direct:
                nxt[n] = self.target[n]
            else:
                move = err * min(1.0, 8.0 * dt)
                cap = j['speed'] * dt
                nxt[n] += max(-cap, min(cap, move))
        if nxt != self.pos and self.keepout is not None:
            now = self.gap(self.pos)[0]
            if self._ok(nxt, now):
                self.pos = nxt
                self.blocked = None
            else:
                # the whole step would bring parts too close: move only the joints that keep it clear on their own
                for n in self.joints:
                    if nxt[n] != self.pos[n]:
                        trial = dict(self.pos)
                        trial[n] = nxt[n]
                        if self._ok(trial, now):
                            self.pos = trial
        else:
            self.pos = nxt
        if self.enabled:
            out = self.mechanism(self.pos)
            for n, p in self.pwm.items():
                p.duty_ns(int(self.pulse(n, out[n]) * 1000))

    def save(self):
        with open(CONFIG, 'w') as f:
            json.dump(self.cfg, f)


# ------------------------------------------------------------------ idle
async def idle_loop(rig):
    t0 = now_ms()
    nxt, look = 0.0, (0.0, 0.0, 0.0)
    while True:
        await asyncio.sleep(0.05)
        if not rig.idle_on:
            continue
        t = (now_ms() - t0) / 1000.0
        if t > nxt:
            nxt = t + 2.0 + 4.0 * rnd()
            look = (rnd() * 70 - 35, rnd() * 20 - 8, rnd() * 16 - 8)
        for name, val in (('lean_pitch', 2.5 * math.sin(t * 1.3)), ('lean_roll', 1.5 * math.sin(t * 0.7)),
                          ('head_yaw', look[0]), ('head_pitch', look[1] + 1.5 * math.sin(t * 1.3 + 1)),
                          ('head_roll', look[2]), ('yaw', look[0] * 0.25)):
            if name in rig.joints and name in rig.pwm:
                rig.set(name, val)


async def servo_loop(rig):
    dt = 1.0 / rig.cfg.get('update_hz', 50)
    last = now_ms()
    while True:
        await asyncio.sleep(dt)
        t = now_ms()
        rig.step(min(0.1, (t - last) / 1000.0))
        last = t


# ------------------------------------------------------------------ web
async def send(writer, code, body, ctype='application/json'):
    if not isinstance(body, bytes):
        body = json.dumps(body).encode()
    head = 'HTTP/1.0 %d OK\r\nContent-Type: %s\r\nContent-Length: %d\r\nConnection: close\r\n\r\n' % (code, ctype, len(body))
    writer.write(head.encode())
    writer.write(body)
    await writer.drain()


def state(rig):
    return {'joints': {n: dict(j, present=n in rig.pwm, pos=round(rig.pos[n], 1), target=round(rig.target[n], 1))
                       for n, j in rig.joints.items()},
            'poses': sorted(rig.cfg['poses']), 'sounds': [], 'idle': rig.idle_on, 'enabled': rig.enabled,
            'blocked': rig.blocked, 'keepout': rig.keepout is not None}


def route(rig, path, d):
    if path == '/api/set':
        rig.pose({k: v for k, v in d.items()})
    elif path == '/api/pose':
        rig.idle_on = False
        if d['name'] == 'home':
            rig.home()
        else:
            rig.pose(rig.cfg['poses'][d['name']])
    elif path == '/api/save_pose':
        rig.cfg['poses'][d['name']] = {k: round(v, 1) for k, v in rig.target.items() if abs(v) > 0.5}
        rig.save()
    elif path == '/api/idle':
        rig.idle_on = bool(d['on'])
    elif path == '/api/relax':
        rig.relax()
    elif path == '/api/wake':
        rig.wake()
    elif path == '/api/trim':
        j = rig.joints[d['name']]
        for k in ('center_us', 'min', 'max', 'invert'):
            if k in d:
                j[k] = d[k]
        rig.set(d['name'], rig.target[d['name']])
    elif path == '/api/save_config':
        rig.save()
    else:
        raise KeyError(path)
    return {'ok': True}


def make_handler(rig):
    async def handle(reader, writer):
        try:
            line = await reader.readline()
            parts = line.decode().split()
            if len(parts) < 2:
                return
            method, path = parts[0], parts[1].split('?')[0]
            length = 0
            while True:
                h = await reader.readline()
                if h in (b'\r\n', b'\n', b''):
                    break
                if h.lower().startswith(b'content-length:'):
                    length = int(h.split(b':')[1])
            body = await reader.readexactly(length) if length else b''
            if method == 'GET' and path == '/':
                with open('panel.html', 'rb') as f:
                    await send(writer, 200, f.read(), 'text/html')
            elif method == 'GET' and path == '/api/state':
                await send(writer, 200, state(rig))
            elif method == 'POST':
                try:
                    await send(writer, 200, route(rig, path, json.loads(body) if body else {}))
                except Exception as e:
                    await send(writer, 400, {'error': '%s: %s' % (type(e).__name__, e)})
            else:
                await send(writer, 404, {'error': 'not found'})
        except Exception as e:
            print('request error', e)
        finally:
            try:
                writer.close()
                if hasattr(writer, 'wait_closed'):
                    await writer.wait_closed()
            except Exception:
                pass
    return handle


# ------------------------------------------------------------------ wifi
def connect_wifi(cfg):
    if network is None:
        return None
    w = cfg.get('wifi', {})
    try:
        network.hostname('twist')
    except Exception:
        pass
    if w.get('ssid'):
        sta = network.WLAN(network.STA_IF)
        sta.active(True)
        sta.connect(w['ssid'], w.get('password', ''))
        for _ in range(30):
            if sta.isconnected():
                print('Twist panel: http://%s  (or http://twist.local)' % sta.ifconfig()[0])
                return sta.ifconfig()[0]
            time.sleep(0.5)
        print('wifi failed, starting access point')
    ap = network.WLAN(network.AP_IF)
    ap.active(True)
    ap.config(essid='Twist', password='twistpuppet', authmode=3)
    print('Twist panel: join wifi "Twist" (password twistpuppet), then http://192.168.4.1')
    return '192.168.4.1'


async def run(port=80, cfg=None, started=None):
    cfg = cfg or json.load(open(CONFIG))
    rig = Rig(cfg)
    connect_wifi(cfg)
    srv = await asyncio.start_server(make_handler(rig), '0.0.0.0', port)
    asyncio.create_task(servo_loop(rig))
    asyncio.create_task(idle_loop(rig))
    if started:
        started(rig, srv)
    while True:
        await asyncio.sleep(3600)


if __name__ == '__main__':
    asyncio.run(run())
