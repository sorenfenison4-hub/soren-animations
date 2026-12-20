"""Synthesized sound for lie_hair: fwoomp (hair shooting out: a fast airy swell + soft low thump). python tools/sfx_lie.py"""
import os, numpy as np, wave
SR = 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sfx")
rng = np.random.default_rng(7)

def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    s = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((s * 32767).astype(np.int16).tobytes())

d = 0.55; n = int(SR * d); t = np.arange(n) / SR
# swept band noise (air rushing): centre 500 -> 2600 Hz over 0.12 s, then falls
X = rng.standard_normal(n)
out = np.zeros(n)
hop = 512
for i in range(0, n, hop):
    seg = X[i:i + hop * 2]
    if len(seg) < 8: break
    tc = i / SR
    fc = 500 + 2100 * min(1, tc / 0.12) if tc < 0.12 else 2600 * np.exp(-(tc - 0.12) * 5) + 300
    S = np.fft.rfft(seg * np.hanning(len(seg))); fr = np.fft.rfftfreq(len(seg), 1 / SR)
    S *= np.exp(-((fr - fc) / (fc * 0.5)) ** 2)
    y = np.fft.irfft(S, len(seg))
    out[i:i + len(y)] += y
air = out * np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - 0.1) * 7)
# low "oomp": pitch drop 180 -> 70 Hz
f = 180 * np.exp(-t * 6) + 70
ph = 2 * np.pi * np.cumsum(f) / SR
oomp = np.sin(ph) * np.exp(-np.maximum(0, t - 0.08) * 9) * np.minimum(1, t / 0.07)
save("fwoomp", air / (np.abs(air).max() + 1e-9) * 0.8 + oomp * 0.7)
print("ok")
