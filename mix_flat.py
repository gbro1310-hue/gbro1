"""Folk score + ambience + foley + channel voice → out/mix.wav (48 kHz stereo). All synthesised except the voice (starts at 1.0 s)."""
import os, sys, json
import numpy as np
HERE = os.path.abspath(sys.argv[1])
LIB = os.environ.get("LIB", "/root/lemo-opuscar")
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, add, compress, limit, whoosh, step, ding, thump, creak, click  # noqa: E402
import soundfile as sf  # noqa: E402

CFG = json.load(open(os.path.join(HERE, "mix.json")))
DUR = CFG["dur"]; VO = 1.0
N = int(DUR * SR) + SR
mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); amb = np.zeros((N, 2))
rng = np.random.default_rng(CFG.get("seed", 11))
CUTS = CFG["cuts"]
def fade(x, a=.3, b=.3):
    n = len(x); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    if ia: x[:ia] *= np.linspace(0, 1, ia)
    if ib: x[-ib:] *= np.linspace(1, 0, ib)
    return x

# —— lute (Karplus–Strong) ——
def pluck(f, d=1.6):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .996 * .5 * (buf[i % p] + buf[(i + 1) % p])
    return (lp(out, 3200) * np.minimum(1, t_(d)[:n] / .002)).astype(np.float32)
D4 = 293.66
SC = {k: D4 * 2 ** (s / 12) for k, s in dict(D=0, E=2, F=3, G=5, A=7, B=9, C=10, d=12, e=14, f=15, g=17, a=19, A2=-5, G2=-7, F2=-9, D2=-12, C2=-14, Bb2=-4).items()}
_cache = {}
def note(n, d=1.6):
    k = (n, d)
    if k not in _cache: _cache[k] = pluck(SC[n], d)
    return _cache[k]
beat = 60 / 80
MEL_A = 'D A d f e d A C D F E D A2 C D -'.split()
MEL_B = 'D F A d A F E C D A2 D -'.split()
MEL_C = 'A d e f g f e d e d C A d - - -'.split()
MEL_D = 'F A C d C A G E F D E C D - - -'.split()
def lute(a, b, gain=.2, mel=MEL_A, bass=True, sparse=1):
    t = a; i = 0
    while t < b - .2:
        n = mel[i % len(mel)]
        if n != '-' and (i % sparse == 0): add(mus, note(n), t, gain, -.25 + .5 * ((i % 3) / 2))
        if bass and i % 4 == 0: add(mus, note('D2' if (i // 8) % 2 == 0 else 'C2', 2.4), t, gain * .85, .15)
        t += beat * (1 if i % 4 != 3 else 2) * .5 + beat * .5; i += 1
def pad(d, f=146.83, k=(1, 1.5, 2)):
    x = t_(d); vib = 1 + .004 * np.sin(2 * np.pi * 4.6 * x)
    return lp(sum(a * np.sin(2 * np.pi * f * m * vib * x) for m, a in zip(k, (1, .4, .25))), 1600).astype(np.float32)
def chord(at, ns, g=.26, d=4.5, sp=.07):
    for i, n in enumerate(ns): add(mus, note(n, d), at + i * sp, g, -.3 + i * .12)

# —— ambience ——
def chirp(f0=3200):
    d = .09 + rng.random() * .08; x = t_(d); f = f0 * (1 + .35 * np.sin(np.pi * x / d))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 2).astype(np.float32)
def birds(a, b, dens, g=.035):
    t = a
    while t < b: add(amb, chirp(2600 + rng.random() * 1800), t, g, rng.uniform(-.8, .8)); t += rng.exponential(1 / dens)
def murmur(a, b, g=.03):
    d = b - a; x = bp(noise(d), 250, 1400).astype(np.float32) * (.7 + .3 * np.sin(np.linspace(0, d * .4, len(t_(d)))))
    add(amb, fade(x, .6, .6), a, g, 0)
def wind(a, b, g=.08):
    d = b - a; x = fade(lp(hp(brown(d), 90), 600).astype(np.float32), .5, .8); add(amb, x, a, g, -.2); add(amb, x[::-1].copy(), a, g * .8, .25)
def room(a, b, g=.05):
    d = b - a; add(amb, fade(lp(brown(d), 300).astype(np.float32), .4, .4), a, g, 0)
def wind(a, b, g=.08):
    d = b - a; x = fade(lp(hp(brown(d), 90), 600).astype(np.float32), .5, .8); add(amb, x, a, g, -.2); add(amb, x[::-1].copy(), a, g * .8, .25)
def room(a, b, g=.05):
    d = b - a; add(amb, fade(lp(brown(d), 300).astype(np.float32), .4, .4), a, g, 0)
def crackle(a, b, g=.05):
    t = a
    while t < b:
        d = .02 + rng.random() * .03; add(amb, (bp(noise(d), 1500, 6000) * env_exp(d, .008)).astype(np.float32), t, g * (.4 + rng.random()), rng.uniform(-.3, .3)); t += rng.exponential(1 / 9)
def bell(f=196.0, d=5.0):
    x = t_(d); y = sum(a * np.sin(2 * np.pi * f * m * x) * np.exp(-x / (2.6 / m ** .5)) for m, a in ((.5, .6), (1, 1), (1.19, .5), (1.56, .4), (2.0, .3), (2.74, .2)))
    return (y * np.minimum(1, x / .003)).astype(np.float32)
def coins(n=3):
    out = np.zeros(int(.6 * SR), np.float32)
    for i in range(n):
        x = t_(.25); y = sum(np.sin(2 * np.pi * f * x) * np.exp(-x / .06) for f in (2800 + i * 170, 4100 + i * 230, 5900)); s = int(i * .09 * SR); out[s:s + len(y)] += (y * .3).astype(np.float32)[:len(out) - s]
    return out


# score: lute, a low pad under the middle, lute again, a title chord
MELS = dict(A=MEL_A, B=MEL_B, C=MEL_C, D=MEL_D)
for a, b, gain, mel, bass in CFG.get("lute", [[.4, DUR - 2, .11, "A", True]]): lute(a, b, gain, MELS[mel], bass)
for a, b, f, gain in CFG.get("pads", []): add(mus, fade(pad(b - a, f), 1.5, 1.5), a, gain, 0)
if "title" in CFG: chord(CFG["title"], ['D2', 'A2', 'D', 'F', 'A', 'd', 'f'], .26, 4.5, .1)
for a, b, kind, gain in CFG.get("amb", [[0, DUR, "room", .05]]):
    {"room": room, "wind": wind, "murmur": murmur, "crackle": crackle}.get(kind, room)(a, b, gain) if kind != "birds" else birds(a, b, .5, gain)
for t, gain in CFG.get("bells", []): add(mus, bell(196.0, 5.0), t, gain, -.2)
for t in CFG.get("dings", []): add(fol, ding(.45).astype(np.float32), t, .07, 0)
for t in CFG.get("thumps", []): add(fol, thump(1.0, 60).astype(np.float32), t, .24, 0)
for t in CFG.get("clicks", []): add(fol, click(1.0).astype(np.float32), t, .12, .1)
for t in CFG.get("coins", []): add(fol, coins(3), t, .3, .1)
for a, b in CFG.get("steps", []):
    for i, t in enumerate(np.arange(a, b, .45)): add(fol, step(.11 + .03 * (i % 2)).astype(np.float32), t, .1, .3)
for t, d in CFG.get("water", []): add(amb, fade(bp(noise(d), 300, 2500).astype(np.float32), .4, .4), t, .05, 0)
for c in CUTS: add(fol, whoosh(.35, .5).astype(np.float32), c - .25, .07, 0)

# —— voice ——
vo, vsr = sf.read(os.path.join(HERE, "voice.wav"))
if vo.ndim > 1: vo = vo.mean(1)
assert vsr == SR, vsr
vo = norm(compress(vo.astype(np.float32), thr=.2, ratio=3.0), .9)
voice = np.zeros((N, 2)); add(voice, vo, VO, 1.0, 0)
env = np.zeros(N); a0 = int(VO * SR); env[a0:a0 + len(vo)] = np.abs(vo)
k = int(SR * .15); env = np.convolve(env, np.ones(k) / k, "same"); env = np.clip(env / (env.max() * .25), 0, 1)
duck = 1 - env * (1 - 10 ** (-9 / 20)); duckf = 1 - env * (1 - 10 ** (-4 / 20))
mix = voice * .9 + mus * duck[:, None] + (fol + amb) * duckf[:, None]
e = int((DUR - .7) * SR); mix[e:] *= np.linspace(1, 0, len(mix) - e)[:, None]
mix = np.stack([limit(mix[:, 0], .95), limit(mix[:, 1], .95)], 1)
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
sf.write(os.path.join(HERE, "out", "mix.wav"), mix[:int(DUR * SR)].astype(np.float32), SR)
print("mix written", DUR)
