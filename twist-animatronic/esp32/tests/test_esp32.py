"""Runs the ESP32 firmware under normal Python with a fake machine module.   python3 tests/test_esp32.py"""
import asyncio, json, math, os, shutil, sys, tempfile, types, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ESP = os.path.join(HERE, '..')
PI = os.path.join(ESP, '..', 'software')


class Pin:
    def __init__(self, n): self.n = n


class PWM:
    log = {}
    def __init__(self, pin, freq=50): self.pin = pin.n; self.freq = freq; PWM.log[pin.n] = 0
    def duty_ns(self, v=None):
        if v is not None: PWM.log[self.pin] = v
        return PWM.log[self.pin]


sys.modules['machine'] = types.SimpleNamespace(Pin=Pin, PWM=PWM)
tmp = tempfile.mkdtemp()
for f in ('main.py', 'config.json', 'panel.html'):
    shutil.copy(os.path.join(ESP, f), tmp)
os.chdir(tmp); sys.path.insert(0, tmp)
import main                                        # noqa: E402

cfg = json.load(open('config.json'))
# ---- pins are legal and distinct
pins = [j['pin'] for j in cfg['joints'].values() if j['pin'] is not None]
bad = set(range(6, 12)) | {0, 2, 12, 15} | set(range(34, 40))
assert len(pins) == len(set(pins)) == 11 and not (set(pins) & bad), pins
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
assert PWM.log[13] == 1500000, PWM.log                       # yaw at centre, in nanoseconds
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
    assert st['joints']['yaw']['present'] and not st['joints']['lean_roll']['present'] and len(st['joints']) == 13
    await call(post, '/api/set', {'tilt_l': 30, 'ext_l': 500}); assert rig.target['tilt_l'] == 30 and rig.target['ext_l'] == 90
    await call(post, '/api/pose', {'name': 'curious'}); assert rig.target['head_roll'] == 18
    await call(post, '/api/save_pose', {'name': 'mine'}); assert 'mine' in json.load(open('config.json'))['poses']
    await call(post, '/api/trim', {'name': 'jaw', 'center_us': 1540}); await call(post, '/api/save_config', {})
    assert json.load(open('config.json'))['joints']['jaw']['center_us'] == 1540
    await call(post, '/api/idle', {'on': True}); await asyncio.sleep(0.3); assert rig.idle_on
    await call(post, '/api/pose', {'name': 'home'}); assert not rig.idle_on
    await asyncio.sleep(1.0)
    assert abs(PWM.log[19] - rig.pulse('jaw', rig.pos['jaw']) * 1000) < 2000                # servo loop is writing pulses
    await call(post, '/api/relax', {}); await asyncio.sleep(0.1); assert not rig.enabled and PWM.log[13] == 0
    await call(post, '/api/wake', {}); await asyncio.sleep(0.1); assert rig.enabled and PWM.log[13] > 0
    try:
        await call(post, '/api/set', {'nope': 1}); raise SystemExit('bad joint accepted')
    except urllib.error.HTTPError as e:
        assert e.code == 400
    task.cancel()

asyncio.run(web())
print('esp32 firmware OK')
