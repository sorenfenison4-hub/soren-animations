# Synthesize the orca Short's new sounds (48 kHz mono 16-bit):
#   grind.wav   - 1.2 s of teeth grinding on sandpaper-rough shark skin: four gritty rasping strokes, loud from 0
#   sand.wav    - 0.32 s one sandpaper stroke on wood (one cue per stroke)
#   chatter.wav - 0.7 s wind-up chattering teeth: plastic clacks ~16 a second over a faint gear whirr
#   python3 scripts/sfx_orca.py <outdir>
import numpy as np, wave, sys
SR = 48000
out = sys.argv[1]
rng = np.random.default_rng(11)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.7) / (lo * 0.3 + 1e-9), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1)
    return np.fft.irfft(X * m, len(x))
def norm(x): return x / (np.max(np.abs(x)) + 1e-9)
def save(name, y, peak_db=-1.0):
    y = y / (np.max(np.abs(y)) + 1e-9) * 10 ** (peak_db / 20)
    with wave.open(f"{out}/{name}", 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(name, f"{len(y)/SR:.2f} s")
def grains(n, rate, seed, lo, hi, tau=0.0006):
    r = np.random.default_rng(seed)
    c = np.zeros(n); idx = r.random(n) < rate / SR; c[idx] = r.choice([-1, 1], idx.sum()) * (0.2 + r.random(idx.sum()))
    k = np.exp(-np.arange(int(0.004 * SR)) / (tau * SR))
    return band(np.convolve(c, k)[:n], lo, hi)
# ---- grind: four strokes, each a gritty rasp with a squeal of enamel on grit ----
n = int(1.2 * SR); y = np.zeros(n)
for i, (t0, d) in enumerate([(0.0, 0.27), (0.30, 0.25), (0.58, 0.27), (0.88, 0.28)]):
    m = int(d * SR); t = np.arange(m) / SR
    grit = norm(grains(m, 4200, 30 + i, 1400, 7500)) * 0.9
    rasp = norm(band(rng.standard_normal(m), 900, 5000)) * (0.45 + 0.35 * np.abs(np.sin(2 * np.pi * 38 * t)))
    crunch = norm(band(rng.standard_normal(m), 180, 700)) * 0.45
    f = 2100 + 260 * np.sin(2 * np.pi * 9 * t) + 300 * (t / d)
    squeal = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12
    env = np.minimum(1, t / 0.008) * np.minimum(1, (d - t) / 0.05) * (0.8 + 0.2 * np.sin(np.pi * t / d))
    s = (grit + rasp + crunch + squeal) * env * (1.0 if i == 0 else 0.85)
    a = int(t0 * SR); y[a:a + m] += s[: n - a]
save('grind.wav', y, -1)
# ---- sand: one sandpaper stroke on wood ----
m = int(0.32 * SR); t = np.arange(m) / SR
scr = norm(band(rng.standard_normal(m), 1200, 9000)) * (0.5 + 0.5 * np.abs(norm(band(rng.standard_normal(m), 40, 160))))
grit = norm(grains(m, 2600, 77, 2000, 9000)) * 0.6
wood = np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.03) * 0.5
env = np.minimum(1, t / 0.02) * np.sin(np.pi * np.clip(t / 0.32, 0, 1)) ** 0.6
save('sand.wav', (scr + grit) * env + wood, -2)
# ---- chatter: plastic clacks ~16 a second + a faint gear whirr ----
n = int(0.7 * SR); t = np.arange(n) / SR; y = np.zeros(n)
for i, c0 in enumerate(np.arange(0, 0.66, 1 / 16.0)):
    L = int(0.03 * SR); tt = np.arange(L) / SR
    f = 2600 + (240 if i % 2 else -180) + 80 * rng.random()
    click = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.004) + band(rng.standard_normal(L), 1500, 9000) * np.exp(-tt / 0.0015) * 0.6
    a = int((c0 + 0.004 * rng.random()) * SR); y[a:a + L] += click[: n - a] * (0.75 + 0.25 * rng.random())
ph = 2 * np.pi * np.cumsum(120 + 20 * np.sin(2 * np.pi * 3 * t)) / SR
whirr = band(2 * ((ph / (2 * np.pi)) % 1) - 1, 150, 2500) * 0.08 * np.minimum(1, (0.7 - t) / 0.1)
save('chatter.wav', y + whirr, -2)
