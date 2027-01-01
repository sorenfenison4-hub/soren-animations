"""Free synthesized sound for masked_lady: snip (two blades scraping shut). python tools/sfx_masked.py"""
import json, os, wave
import numpy as np
SR = 48000; R = np.random.default_rng(8); D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sfx")
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(X, len(x))
N = int(0.5 * SR); t = np.arange(N) / SR; h = 0.11
x = bp(R.normal(size=N), 2600, 9000) * np.where(t < h, (t / h) ** 2, np.exp(-(t - h) / 0.012)) * 1.1
q = np.maximum(t - h, 0); on = t >= h
for f0, a, d in ((2450, .5, .09), (3910, .45, .07), (5630, .3, .05), (7480, .2, .04), (1180, .3, .03)):
    x += on * a * np.sin(2 * np.pi * f0 * q) * np.exp(-q / d) * 0.45
x += on * bp(R.normal(size=N), 1500, 7000) * np.exp(-q / 0.008) * 1.3
x = x / np.abs(x).max() * 0.9; w = wave.open(os.path.join(D, "snip.wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
p = os.path.join(D, "pack.json"); k = json.load(open(p)); k["snip"] = dict(gain=-2, lead=h); json.dump(k, open(p, "w"), indent=1)
