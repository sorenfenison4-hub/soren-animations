"""Free synthesized sounds for clap: clap, puff, buzz. python tools/sfx_clap.py"""
import json, os, wave
import numpy as np
SR = 48000; R = np.random.default_rng(5); D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sfx")
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(X, len(x))
def save(n, x, pk=0.9):
    x = x / np.abs(x).max() * pk; w = wave.open(os.path.join(D, n + ".wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
N = int(0.9 * SR); t = np.arange(N) / SR; x = np.zeros(N)
for d, a in ((0, 1), (0.007, 0.7), (0.013, 0.8)):
    k = int(d * SR); x[k:] += a * bp(R.normal(size=N), 700, 5200)[:N - k] * np.exp(-t[:N - k] / 0.012)
x += 0.22 * bp(R.normal(size=N), 400, 3500) * np.exp(-t / 0.16); x += 1.0 * np.sin(2 * np.pi * (70 * t + 60 * 0.05 * (1 - np.exp(-t / 0.05)))) * np.exp(-t / 0.13) * 0.5; save("clap", x)
N = int(0.35 * SR); t = np.arange(N) / SR; e = np.minimum(t / 0.012, 1) * np.exp(-t / 0.06); save("puff", bp(R.normal(size=N), 90, 700) * e, 0.8)
N = int(1.6 * SR); t = np.arange(N) / SR; f = 520 + 45 * np.sin(2 * np.pi * 2.3 * t) + 18 * np.sin(2 * np.pi * 7 * t); p = 2 * np.pi * np.cumsum(f) / SR
x = sum(np.sin(p * k) / k for k in range(1, 9)) * (0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)); save("buzz", x * np.minimum(t / 0.08, 1) * np.minimum((1.6 - t) / 0.25, 1), 0.7)
pk = json.load(open(os.path.join(D, "pack.json"))); pk.update(clap=dict(gain=3, lead=0.0), puff=dict(gain=2, lead=0.0), buzz=dict(gain=-9, lead=0.0)); json.dump(pk, open(os.path.join(D, "pack.json"), "w"), indent=1)
