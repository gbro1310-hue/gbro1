# Winter lightbox score: komuz (Karplus-Strong), celesta, music box, soft strings; paper & light foley; narration.
import json, os, wave
import numpy as np
from scipy.signal import lfilter, butter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100; rng = np.random.default_rng(12)
EVJ = json.load(open('events.json')); TOTAL = EVJ['dur'] + 1.0; N = int(TOTAL * SR)
ML = np.zeros(N); MR = np.zeros(N); VL = np.zeros(N); VR = np.zeros(N)
T = lambda d: np.arange(int(d * SR)) / SR
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(L, R, x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0 or i >= N: return
    x = x[: N - i] * g; l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); L[i:i + len(x)] += x * l * 1.414; R[i:i + len(x)] += x * r * 1.414
addm = lambda x, t, g=1.0, p=0.0: put(ML, MR, x, t, g, p)
addv = lambda x, t, g=1.0, p=0.0: put(VL, VR, x, t, g, p)
def lp(x, fc): b, a = butter(2, min(fc / (SR / 2), 0.99)); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def komuz(m, d=1.2, bright=0.5):
    f = mtof(m); n = int(d * SR); p = max(2, int(SR / f)); buf = lp(rng.uniform(-1, 1, p * 3), 2500 + 4000 * bright)[-p:]; out = np.zeros(n)
    # vectorised-ish KS: process in periods
    y = np.zeros(n + p); y[:p] = buf
    for i in range(p, n + p): y[i] = 0.497 * (y[i - p] + y[i - p + 1]) if i - p + 1 < len(y) else 0
    return y[p:] * 0.5
def celesta(m, d=1.4): t = T(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)) * np.exp(-t * 3) * 0.22
def musicbox(m, d=1.2): t = T(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 3.9 * f * t) * np.exp(-t * 10)) * np.exp(-t * 4) * 0.18
def strings(ms, d):
    t = T(d); s = sum(np.sin(2 * np.pi * mtof(m) * (1 + det) * t + 0.4 * np.sin(2 * np.pi * 5 * t)) for m in ms for det in (-0.003, 0.003))
    return lp(s / (2 * len(ms)), 1800) * np.minimum(1, t / 1.0) * np.clip((d - t) / 1.0, 0, 1) * 0.2
# A minor modal, slow (72 BPM), komuz ostinato + celesta theme
B = 60 / 72
PROG = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]]
OST = [57, 64, 69, 64, 60, 64]
THEME = [(0, 76, 1), (1, 74, 1), (2, 72, 0.5), (2.5, 71, 0.5), (3, 69, 1), (4, 72, 1.5), (5.5, 71, 0.5), (6, 69, 2)]
lamp = next(e['t'] for e in EVJ['ev'] if e['type'] == 'switch')
bar = 0; t = lamp + 0.4
while t < TOTAL - 2:
    ch = PROG[bar % 4]
    addm(strings(ch, 4 * B + 0.5), t, 0.9)
    for k, m in enumerate(OST): addm(komuz(m - 12 + (ch[0] - 57), 0.9), t + k * B * 4 / 6, 0.55 if k % 2 == 0 else 0.4, -0.25)
    if bar % 2 == 1:
        for (bt, m, d) in THEME[: 4 if bar % 4 == 1 else 8]: addm(celesta(m, d * B + 0.6), t + (bt % 4) * B, 0.8, 0.25)
    if bar % 4 == 2:
        for k in range(4): addm(musicbox(ch[k % 3] + 24, 1.0), t + k * B, 0.7, 0.4)
    t += 4 * B; bar += 1
addm(celesta(81, 2.5), TOTAL - 2.6, 0.9); addm(strings([57, 64, 69], 2.5), TOTAL - 2.6, 0.9)
# ---------------- foley
def click(): t = T(0.05); return bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 120) * 0.7
def shimmer(d=1.2):
    out = np.zeros(int(d * SR))
    for k, m in enumerate([88, 91, 93, 96, 100]): s = celesta(m, 0.8) * 0.6; i = int(k * 0.08 * SR); out[i:i + len(s)] += s[: len(out) - i]
    return out
def rustle(d=0.8): t = T(d); return bp(rng.standard_normal(len(t)), 800, 6000) * (0.5 + 0.5 * rng.random(len(t)) ** 8) * np.sin(np.pi * t / d) * 0.25
def creak(d=0.6): t = T(d); f = 180 + 60 * np.sin(2 * np.pi * 4 * t); s = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.6).astype(float); return bp(s, 300, 2500) * np.sin(np.pi * t / d) * 0.2
def hiss(d=2.0): t = T(d); return bp(rng.standard_normal(len(t)), 3000, 9000) * np.minimum(1, t / 0.2) * np.exp(-t * 1.2) * 0.08
def crunch(): t = T(0.12); return bp(rng.standard_normal(len(t)), 500, 4000) * (rng.random(len(t)) < 0.3) * np.exp(-t * 25) * 0.35
def whoop(): t = T(0.45); f = 700 * np.exp(-t * 3) + 200; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.12
def thud(): t = T(0.3); return lp(rng.standard_normal(len(t)), 250) * np.exp(-t * 16) * 0.6
def whoosh(d=0.9): t = T(d); return bp(rng.standard_normal(len(t)), 400, 2500) * np.sin(np.pi * t / d) ** 2 * 0.2
def wind(d):
    t = T(d); x = rng.standard_normal(len(t)); y = lp(x, 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t)); return y * 0.05 * np.minimum(1, t / 1.5) * np.clip((d - t) / 1.5, 0, 1)
for e in EVJ['ev']:
    t, ty = e['t'], e['type']
    if ty == 'voice':
        w = wave.open(f"voice/{e['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        x = lfilter(*butter(1, 90 / (SR / 2), 'high'), x); x /= np.max(np.abs(x)) + 1e-9
        env = lfilter([1 - np.exp(-1 / (0.08 * SR))], [1, -np.exp(-1 / (0.08 * SR))], np.abs(x)); x = x * np.where(env > 0.25, (0.25 + (env - 0.25) / 3.5) / np.maximum(env, 1e-9), 1)
        addv(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.12, t)
    elif ty == 'switch': addv(click(), t, 1.0); addv(shimmer(), t + 0.1, 0.8)
    elif ty == 'strip': addv(rustle(0.5), t, 0.8, 0.2)
    elif ty == 'slide': addv(rustle(1.1), t, 1.0, -0.4)
    elif ty == 'dissolve' or ty == 'whoosh': addv(whoosh(), t, 0.8)
    elif ty == 'window': addv(creak(), t, 1.0, -0.3); addv(hiss(), t + 0.3, 1.0, -0.3)
# penguins: crunchy steps across the street beat, a slip with a whoop and a thud
for k in range(40): addv(crunch(), 11.0 + k * 0.14 + rng.uniform(0, 0.05), 0.6, rng.uniform(-.5, .5))
addv(whoop(), 14.0, 1.0, 0.2); addv(thud(), 14.25, 1.0, 0.2)
# beds: a quiet room before the light; snow wind over the city; radiator hum indoors
addv(lp(rng.standard_normal(N), 300) * 0.008, 0)
addv(wind(16.6 - lamp), lamp, 1.0)
tt = T(6.0); addv(np.sin(2 * np.pi * 100 * tt) * 0.012 * np.minimum(1, tt / 1) * np.clip((6 - tt) / 1, 0, 1), 16.6)
addv(wind(TOTAL - 22.4), 22.4, 0.8)
# ---------------- mix (music ~5–6 dB ducked under the voice)
mus = np.stack([ML, MR]); vb = np.stack([VL, VR])
env = lfilter([1 - np.exp(-1 / (0.05 * SR))], [1, -np.exp(-1 / (0.05 * SR))], np.abs(vb).max(0)); slow = lfilter([1 - np.exp(-1 / (0.35 * SR))], [1, -np.exp(-1 / (0.35 * SR))], env)
mus *= 1 - 0.45 * np.clip(np.maximum(env, slow) / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12); vm = env > 0.02
mus *= rms(vb[:, vm]) / rms(mus[:, vm]) * 10 ** (-9 / 20)
tt = np.arange(N) / SR; mus *= np.clip((TOTAL - tt) / 1.0, 0, 1)
def master(x): return np.tanh(x / (np.max(np.abs(x)) + 1e-9) * 1.1) * 0.89
def write(n, x): w = wave.open(n, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes()); w.close()
os.makedirs('out', exist_ok=True); write('out/mix.wav', master(mus + vb)); write('out/mix_voice.wav', master(vb)); print('mix ok', round(TOTAL, 2))
