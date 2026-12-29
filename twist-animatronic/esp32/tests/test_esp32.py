"""Runs the ESP32 firmware under normal Python with a fake machine module.   python3 tests/test_esp32.py"""
import asyncio, json, math, os, shutil, sys, tempfile, types, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ESP = os.path.join(HERE, '..')
PI = os.path.join(ESP, '..', 'software')


class Pin:
    def __init__(self, n): self.n = n


class I2C:
    """Fake bus with a PCA9685 on it: decodes channel writes back to pulse lengths in ns, keyed by channel."""
    log = {}
    pre = None
    def __init__(self, bus, scl=None, sda=None, freq=None): self.scl, self.sda = scl.n, sda.n
    def writeto_mem(self, addr, reg, data):
        assert addr == 0x40
        if reg == 0xFE: I2C.pre = data[0]
        elif reg >= 6:
            assert len(data) == 4
            ch = (reg - 6) // 4
            period = 1e9 * (I2C.pre + 1) * 4096 / 25e6
            I2C.log[ch] = 0 if data[3] & 0x10 else (data[2] | data[3] << 8) * period / 4096


PWM = I2C                                          # the asserts below read PWM.log, now keyed by PCA9685 channel
sys.modules['machine'] = types.SimpleNamespace(Pin=Pin, I2C=I2C)
tmp = tempfile.mkdtemp()
for f in ('main.py', 'config.json', 'panel.html', 'keepout.py', 'keepout.json'):
    shutil.copy(os.path.join(ESP, f), tmp)
os.chdir(tmp); sys.path.insert(0, tmp)
import main                                        # noqa: E402

cfg = json.load(open('config.json'))
# ---- channels are legal and distinct, I2C on the usual pins
chs = [j['ch'] for j in cfg['joints'].values() if j['ch'] is not None]
assert len(chs) == len(set(chs)) == 13 and all(0 <= c <= 15 for c in chs), chs
assert cfg['pca9685'] == {'sda': 21, 'scl': 22, 'address': 64}
YAW, JAW = cfg['joints']['yaw']['ch'], cfg['joints']['jaw']['ch']
# ---- same maths as the Pi version
sys.path.insert(0, PI)
from twist.rig import Rig as PiRig                 # noqa: E402
pi = PiRig(os.path.join(PI, 'config.json'), mock=True)
es = main.Rig(json.loads(json.dumps(cfg)))
for yw, pt, rl in ((0, 20, 0), (60, 20, 0), (-70, -15, 10), (30, 15, -15), (70, 10, 5), (80, 28, 0)):
    p = {k: 0.0 for k in cfg['joints']}; p.update(head_yaw=yw, head_pitch=pt, head_roll=rl)
    a, b = pi.mechanism(dict(pi.pos, **p)), es.mechanism(p)
    for k in ('head_yaw', 'head_pitch', 'head_roll'):
        assert abs(a[k] - b[k]) < 1e-9, (k, a[k], b[k])
assert es.pulse('yaw', 0) == 1500 and abs(es.pulse('yaw', 90) - 2500) < 1e-6
assert abs(es.pulse('head_pitch', 20) - (1500 + 20 * 1.95 * 2000 / 180)) < 1e-6
assert es.pulse('pan_r', 45) == 1000 if cfg['joints']['pan_r']['invert'] else True
es.set('head_roll', 90); assert es.target['head_roll'] == 25
for _ in range(100): es.step(0.02)
assert abs(PWM.log[YAW] - 1500000) < 5000, PWM.log            # yaw at centre, in nanoseconds (PCA9685 steps are about 4.9 us)
assert I2C.pre == 121                                         # 50 Hz
es.set('jaw', 30, direct=True); es.step(0.02); assert es.pos['jaw'] == 30
es.set('head_yaw', 60); es.step(0.02); assert 0 < es.pos['head_yaw'] < 60
es.relax(); assert all(v == 0 for v in PWM.log.values()); es.wake()


# ---- the web panel
async def web():
    box = {}
    ready = asyncio.Event()
    def started(rig, srv):
        box['rig'], box['port'] = rig, srv.sockets[0].getsockname()[1]; ready.set()
    task = asyncio.create_task(main.run(port=0, cfg=json.loads(json.dumps(cfg)), started=started))
    await ready.wait()
    base = 'http://127.0.0.1:%d' % box['port']; rig = box['rig']; loop = asyncio.get_running_loop()
    def get(p): return urllib.request.urlopen(base + p).read()
    def post(p, d): return json.load(urllib.request.urlopen(urllib.request.Request(base + p, json.dumps(d).encode())))
    call = lambda f, *a: loop.run_in_executor(None, f, *a)
    assert b'Twist' in await call(get, '/') and b'Voice' not in await call(get, '/')
    st = json.loads(await call(get, '/api/state'))
    assert st['joints']['yaw']['present'] and st['joints']['lean_roll']['present'] and st['joints']['ext_r']['present'] and len(st['joints']) == 13
    await call(post, '/api/set', {'tilt_l': 30, 'ext_l': 500}); assert rig.target['tilt_l'] == 30 and rig.target['ext_l'] == 90
    await call(post, '/api/pose', {'name': 'curious'}); assert rig.target['head_roll'] == 18
    await call(post, '/api/save_pose', {'name': 'mine'}); assert 'mine' in json.load(open('config.json'))['poses']
    await call(post, '/api/trim', {'name': 'jaw', 'center_us': 1540}); await call(post, '/api/save_config', {})
    assert json.load(open('config.json'))['joints']['jaw']['center_us'] == 1540
    await call(post, '/api/idle', {'on': True}); await asyncio.sleep(0.3); assert rig.idle_on
    await call(post, '/api/pose', {'name': 'home'}); assert not rig.idle_on
    await asyncio.sleep(1.0)
    assert abs(PWM.log[JAW] - rig.pulse('jaw', rig.pos['jaw']) * 1000) < 6000                # servo loop is writing pulses
    await call(post, '/api/relax', {}); await asyncio.sleep(0.1); assert not rig.enabled and PWM.log[YAW] == 0
    await call(post, '/api/wake', {}); await asyncio.sleep(0.1); assert rig.enabled and PWM.log[YAW] > 0
    try:
        await call(post, '/api/set', {'nope': 1}); raise SystemExit('bad joint accepted')
    except urllib.error.HTTPError as e:
        assert e.code == 400
    task.cancel()

asyncio.run(web())
print('esp32 firmware OK')


# ---- collision check: an arm swung across the twisted, leaned body stops short; the body itself still moves
kr = main.Rig(json.loads(json.dumps(cfg)))
assert kr.keepout is not None
for _ in range(300): kr.step(0.02)
kr.pose({'yaw': -48, 'lean_roll': -22, 'lean_pitch': -22})
for _ in range(300): kr.step(0.02)
assert abs(kr.pos['yaw'] + 48) < 0.5 and kr.gap(kr.pos)[0] >= 0, kr.pos
kr.pose({'pan_r': -80, 'tilt_r': -24, 'ext_r': 25})            # a pose the sweep found hitting
for _ in range(400): kr.step(0.02)
assert kr.gap(kr.pos)[0] >= 0 and kr.blocked, (kr.pos, kr.blocked)
assert kr.pos['pan_r'] > -80                                    # stopped short
print('keepout stopped', kr.blocked, 'at pan_r', round(kr.pos['pan_r'], 1))
kr.pose({'pan_r': 0, 'tilt_r': 0, 'ext_r': 0})                 # and it can come back out
for _ in range(400): kr.step(0.02)
assert abs(kr.pos['pan_r']) < 0.5, kr.pos
# every saved pose is reachable from home
for name, p in cfg['poses'].items():
    r2 = main.Rig(json.loads(json.dumps(cfg))); r2.pose(p)
    for _ in range(400): r2.step(0.02)
    assert all(abs(r2.pos[k] - v) < 0.5 for k, v in p.items()), (name, r2.blocked)
print('keepout ok')
