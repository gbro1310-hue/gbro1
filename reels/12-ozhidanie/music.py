# Toy-acoustic score + paper foley + narration for «Бишкек: ожидание и реальность» (pop-up book).
# Pizzicato, glockenspiel, ukulele (Karplus-Strong), clarinet, brushes; a small "wah-wah" sting on every reality.
import json, os, wave
import numpy as np
from scipy.signal import lfilter, butter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100; rng = np.random.default_rng(3)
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
def pizz(m, d=0.35): t = T(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 11) * np.minimum(1, t / 0.003) * 0.5
def glock(m, d=1.0): t = T(d); f = mtof(m); return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 8)) * np.exp(-t * 3.5) * 0.25
def uke(m, d=0.6):
    f = mtof(m); n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return lp(out, 4000) * 0.35
def clar(m, d):
    t = T(d); ph = 2 * np.pi * np.cumsum(mtof(m) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t))) / SR
    return lp(np.sin(ph) + 0.35 * np.sin(3 * ph) + 0.12 * np.sin(5 * ph), 2600) * np.minimum(1, t / 0.05) * np.clip((d - t) / 0.08, 0, 1) * 0.22
def brush(d=0.25): t = T(d); return bp(rng.standard_normal(len(t)), 2000, 8000) * np.sin(np.pi * t / d) * 0.06
def wahwah(t0, base=58):
    # an original little "oh no" on a muted brass-ish voice: three slides down
    for k, (m, d) in enumerate([(base + 3, 0.28), (base + 2, 0.28), (base, 0.6)]):
        t = T(d); f = mtof(m) * (1 - 0.03 * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
        s = np.sign(np.sin(ph)) * 0.5 + np.sin(ph); k_ = np.minimum(1, t / 0.15); s = lp(s, 700) * (1 - k_) + lp(s, 1600) * k_
        addm(s * np.minimum(1, t / 0.02) * np.clip((d - t) / 0.06, 0, 1) * 0.18, t0 + k * 0.3, 1.0, 0.2)
BPM = 104; B = 60 / BPM
PROG = [(53, [65, 69, 72]), (50, [65, 69, 74]), (46, [65, 70, 74]), (48, [64, 67, 72])]
MEL = [72, 74, 76, 77, 76, 74, 72, 69]
pulls = [e['t'] for e in EVJ['ev'] if e['type'] == 'tab']
def bright_at(t): return not any(p + 0.3 <= t < p + 3.2 for p in pulls)
bar = 0; t = 0.0
while t < TOTAL - 1.2:
    root, ch = PROG[bar % 4]
    for k in range(4):
        tk = t + k * B
        bright = bright_at(tk)
        addm(pizz(root - 12 if k % 2 == 0 else root - 5, 0.4), tk, 0.8 if bright else 0.5)
        if bright: addm(uke(ch[k % 3] - 12, 0.5), tk + B / 2, 0.55, -0.3); addm(brush(), tk, 0.8, 0.3)
        if bright and bar % 2 == 0: addm(glock(MEL[(bar * 2 + k) % 8] + 12, 0.8), tk, 0.6, 0.35)
    if bar % 4 == 1 and bright_at(t): addm(clar(MEL[bar % 8] - 12, B * 3.5), t, 0.8, -0.1)
    t += 4 * B; bar += 1
addm(glock(89, 2.0), TOTAL - 1.5, 0.8); addm(pizz(41, 1.0), TOTAL - 1.5, 1.0)
# ---------------- paper foley
def creak(d=0.9): t = T(d); f = 120 + 40 * np.sin(2 * np.pi * 3 * t); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) < 0.35); return bp(s.astype(float), 300, 2500) * np.sin(np.pi * t / d) * 0.25
def thump(): t = T(0.3); return lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 18) * 0.8 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14) * 0.5
def swish(d=0.55): t = T(d); return bp(rng.standard_normal(len(t)), 900, 6000) * np.sin(np.pi * t / d) ** 2 * 0.35
def snap(): t = T(0.18); f = 1400 - 900 * t / 0.18; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25) * 0.25 + bp(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t * 30) * 0.2
def flap(): t = T(0.06); return bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 70) * 0.4
def slide(d=0.35): t = T(d); return bp(rng.standard_normal(len(t)), 600, 3000) * np.sin(np.pi * t / d) * 0.3
for e in EVJ['ev']:
    t, ty = e['t'], e['type']
    if ty == 'voice':
        w = wave.open(f"voice/{e['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        x = lfilter(*butter(1, 90 / (SR / 2), 'high'), x); x /= np.max(np.abs(x)) + 1e-9
        env = lfilter([1 - np.exp(-1 / (0.08 * SR))], [1, -np.exp(-1 / (0.08 * SR))], np.abs(x)); x = x * np.where(env > 0.25, (0.25 + (env - 0.25) / 3.5) / np.maximum(env, 1e-9), 1)
        addv(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.12, t)
    elif ty == 'creak': addv(creak(), t, 0.8)
    elif ty == 'thump': addv(thump(), t, 0.7)
    elif ty == 'close': addv(thump(), t, 1.0); addv(swish(0.3), t - 0.2, 0.6)
    elif ty == 'turn': addv(swish(), t, 0.9, 0.2)
    elif ty == 'tab': addv(slide(), t, 1.0, 0.3); wahwah(t + 0.45)
    elif ty == 'slat': addv(flap(), t, 0.7, rng.uniform(-.5, .5))
    elif ty == 'popups':
        for k in range(5): addv(snap(), t + k * 0.09, 0.6, rng.uniform(-.4, .4))
# opening pops + room tone and a clock in the real room
for k in range(5): addv(snap(), 2.8 + k * 0.1, 0.6, rng.uniform(-.4, .4))
tt = T(TOTAL); addv(lp(rng.standard_normal(len(tt)), 400) * 0.012, 0)
for k in range(int(TOTAL)): ti = T(0.03); addv(bp(rng.standard_normal(len(ti)), 2000, 6000) * np.exp(-ti * 120) * 0.08, k + 0.5, 1.0, -0.6)
# ---------------- mix
mus = np.stack([ML, MR]); vb = np.stack([VL, VR])
env = lfilter([1 - np.exp(-1 / (0.05 * SR))], [1, -np.exp(-1 / (0.05 * SR))], np.abs(vb).max(0)); slow = lfilter([1 - np.exp(-1 / (0.3 * SR))], [1, -np.exp(-1 / (0.3 * SR))], env)
mus *= 1 - 0.5 * np.clip(np.maximum(env, slow) / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12); vm = env > 0.02
mus *= rms(vb[:, vm]) / rms(mus[:, vm]) * 10 ** (-10 / 20)
tt = np.arange(N) / SR; mus *= np.clip((TOTAL - tt) / 0.8, 0, 1)
def master(x): return np.tanh(x / (np.max(np.abs(x)) + 1e-9) * 1.15) * 0.89
def write(n, x): w = wave.open(n, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes()); w.close()
os.makedirs('out', exist_ok=True); write('out/mix.wav', master(mus + vb)); write('out/mix_voice.wav', master(vb)); print('mix ok', round(TOTAL, 2))
