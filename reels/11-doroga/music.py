# Chiptune score + UI foley + voices for «Дорога по-бишкекски» (16-bit RPG). 120 BPM. Original melody.
# Pulse 12.5/25/50 % duty, 4-bit triangle bass, LFSR noise drums, SNES-style echo. Writes out/mix.wav, out/mix_voice.wav.
import json, os, wave
import numpy as np
from scipy.signal import lfilter, butter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
EVJ = json.load(open('events.json')); TOTAL = EVJ['dur'] + 1.2; N = int(TOTAL * SR)
ML = np.zeros(N); MR = np.zeros(N); VL = np.zeros(N); VR = np.zeros(N)
B = 0.5; at = lambda bar, beat=0: (bar * 4 + beat) * B
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def put(buf_l, buf_r, x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i < 0 or i >= N: return
    x = x[: N - i] * g; l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4); buf_l[i:i + len(x)] += x * l * 1.414; buf_r[i:i + len(x)] += x * r * 1.414
addm = lambda x, t0, g=1.0, pan=0.0: put(ML, MR, x, t0, g, pan)
addv = lambda x, t0, g=1.0, pan=0.0: put(VL, VR, x, t0, g, pan)
def pulse(m, d, duty=0.25, vol=0.25, decay=2.0):
    t = T(d); ph = (mtof(m) * t) % 1; s = np.where(ph < duty, 1.0, -1.0)
    env = np.minimum(1, t / 0.004) * np.exp(-t * decay) * np.clip((d - t) / 0.02, 0, 1)
    return s * env * vol
def tri(m, d, vol=0.35):
    t = T(d); ph = (mtof(m) * t) % 1; s = np.abs(ph * 2 - 1) * 2 - 1; s = np.round(s * 7.5) / 7.5      # 4-bit steps
    return s * np.clip((d - t) / 0.02, 0, 1) * vol
_lfsr = None
def lfsr_noise(n, short=False):
    reg = 1; out = np.empty(n); tap = 6 if short else 1; step = 0
    for i in range(n):
        if i % 4 == 0:
            bit = (reg ^ (reg >> tap)) & 1; reg = (reg >> 1) | (bit << 14)
        out[i] = 1.0 if reg & 1 else -1.0
    return out
NOISE = lfsr_noise(int(0.3 * SR)); NOISE_S = lfsr_noise(int(0.3 * SR), True)
def kick(): t = T(0.18); f = 160 * np.exp(-t * 25) + 45; s = np.where((np.cumsum(f) / SR) % 1 < 0.5, 1, -1); return s * np.exp(-t * 18) * 0.35
def snare(): t = T(0.16); return NOISE[: len(t)] * np.exp(-t * 22) * 0.22
def hat(): t = T(0.05); return NOISE_S[: len(t)] * np.exp(-t * 80) * 0.1
# ---------------- an original town theme (C major), 4 bars, plus a bass line
LEAD = [(0, 72, 1), (1, 76, 0.5), (1.5, 79, 0.5), (2, 81, 1), (3, 79, 1), (4, 77, 1), (5, 76, 0.5), (5.5, 74, 0.5), (6, 76, 2),
        (8, 72, 1), (9, 74, 0.5), (9.5, 76, 0.5), (10, 79, 1), (11, 76, 1), (12, 74, 1.5), (13.5, 72, 0.5), (14, 74, 2)]
CH = [(48, [60, 64, 67]), (53, [60, 65, 69]), (55, [59, 62, 67]), (48, [60, 64, 67])]
def town(bar0, nbars, layers=('lead', 'bass', 'arp', 'drums')):
    for b in range(nbars):
        root, ch = CH[b % 4]; t0 = at(bar0 + b)
        if 'bass' in layers:
            for k, m in enumerate([root, root + 7, root + 12, root + 7]): addm(tri(m - 12 if m > 50 else m, B * 0.9), t0 + k * B, 1.0)
        if 'arp' in layers:
            for k in range(8): addm(pulse(ch[k % 3] + 12, B * 0.45, 0.125, 0.09, 6), t0 + k * B / 2, 1.0, -0.4)
        if 'drums' in layers:
            for k in range(4):
                addm(kick() if k % 2 == 0 else snare(), t0 + k * B, 1.0)
                addm(hat(), t0 + k * B + B / 2, 1.0, 0.3)
    if 'lead' in layers:
        for rep in range(nbars // 4):
            for (bt, m, d) in LEAD: addm(pulse(m, d * B * 0.95, 0.25, 0.2, 1.2), at(bar0 + rep * 4) + bt * B, 1.0, 0.2)
# title (0–3.6): a short rising fanfare on the dominant, resolved when the game starts
for k, m in enumerate([67, 72, 76, 79]): addm(pulse(m, 0.28, 0.5, 0.2, 3), 0.3 + k * 0.22, 1.0)
addm(pulse(79, 1.2, 0.25, 0.2, 1.0), 1.2); addm(tri(43, 1.6), 1.2)
# overworld: bars 2..12 (4.0 → 25.0), thinned a little while people talk
town(2, 4, ('bass', 'arp', 'drums')); town(6, 4, ('lead', 'bass', 'arp', 'drums')); town(10, 2, ('bass', 'arp'))
# 21.4–25: the phone rings, the band drops to bass + arp
town(11, 1, ('bass',))
# item get (25.0): music stops, a fanfare, then the theme returns brighter
for k, (m, d) in enumerate([(72, 0.15), (76, 0.15), (79, 0.15), (84, 0.6)]): addm(pulse(m, d, 0.5, 0.25, 2), 25.0 + [0, 0.15, 0.3, 0.45][k], 1.0)
addm(pulse(88, 0.8, 0.25, 0.15, 2), 25.45, 1.0, 0.3); addm(tri(48, 0.9), 25.45)
town(14, 2, ('lead', 'bass', 'arp', 'drums'))           # 28.0 →
addm(pulse(84, 1.0, 0.5, 0.2, 1.5), 32.0); addm(tri(36, 1.0), 32.0)
# ---------------- SNES-style echo on the music bus (taps ~180–370 ms, fb 0.4, low-pass in the loop)
def echo(x):
    b, a = butter(1, 3000 / (SR / 2)); y = x.copy()
    for d, g in [(0.18, 0.35), (0.37, 0.22)]:
        k = int(d * SR); e = np.zeros_like(x); e[k:] = x[:-k] * g; y += lfilter(b, a, e)
    return y
ML = echo(ML); MR = echo(MR)
# ---------------- UI foley + voices
VOICE_PITCH = {'eje': 76, 'taxi': 69, 'baike': 62, 'friend': 81, 'narr': 72, 'hero': 74}
def blip(m, d=0.035): return pulse(m, d, 0.5, 0.18, 0)
for e in EVJ['ev']:
    t, ty = e['t'], e['type']
    if ty == 'voice':
        w = wave.open(f"voice/{e['id']}.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        x /= np.max(np.abs(x)) + 1e-9; env = lfilter([1 - np.exp(-1 / (0.08 * SR))], [1, -np.exp(-1 / (0.08 * SR))], np.abs(x))
        x = x * np.where(env > 0.25, (0.25 + (env - 0.25) / 3.5) / np.maximum(env, 1e-9), 1); addv(x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.12, t)
    elif ty == 'blips':
        m = VOICE_PITCH[e['who']]; k = 0
        while k * 0.075 < e['dur']: addv(blip(m + (k % 3) * 2), t + k * 0.075, 0.35); k += 1
    elif ty == 'window': addv(np.concatenate([blip(72, 0.03), blip(79, 0.04)]), t, 0.6)
    elif ty == 'sys': addv(np.concatenate([blip(84, 0.05), blip(88, 0.08)]), t, 0.6)
    elif ty == 'step': tt = T(0.04); addv(NOISE_S[: len(tt)] * np.exp(-tt * 90) * 0.25, t, 0.8, 0.1)
    elif ty == 'start': addv(np.concatenate([blip(72, 0.06), blip(76, 0.06), blip(84, 0.12)]), t, 0.7)
    elif ty == 'ring':
        for k in range(6): addv(pulse(88 if k % 2 == 0 else 84, 0.08, 0.5, 0.2, 0), t + k * 0.1, 0.7, 0.3)
    elif ty == 'select': addv(blip(84, 0.06), t, 0.8)
    elif ty == 'save':
        for k in range(3): addv(blip(79, 0.03), t + k * 0.3, 0.6)
        addv(np.concatenate([blip(84, 0.08), blip(91, 0.2)]), t + 0.95, 0.7)
# ---------------- mix: duck music ~7–8 dB under the voice bus
mus = np.stack([ML, MR]); vb = np.stack([VL, VR])
env = lfilter([1 - np.exp(-1 / (0.03 * SR))], [1, -np.exp(-1 / (0.03 * SR))], np.abs(vb).max(0))
slow = lfilter([1 - np.exp(-1 / (0.25 * SR))], [1, -np.exp(-1 / (0.25 * SR))], env)
mus *= 1 - 0.58 * np.clip(np.maximum(env, slow) / (np.percentile(env[env > 1e-4], 90) + 1e-9), 0, 1)
rms = lambda x: np.sqrt(np.mean(x ** 2) + 1e-12); vm = env > 0.02
mus *= rms(vb[:, vm]) / rms(mus[:, vm]) * 10 ** (-8 / 20)
def master(x): return np.tanh(x / (np.max(np.abs(x)) + 1e-9) * 1.15) * 0.89
def write(n, x): w = wave.open(n, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes()); w.close()
os.makedirs('out', exist_ok=True); write('out/mix.wav', master(mus + vb)); write('out/mix_voice.wav', master(vb)); print('mix ok', round(TOTAL, 2))
