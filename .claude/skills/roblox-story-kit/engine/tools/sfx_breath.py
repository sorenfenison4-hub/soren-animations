"""Synthesized sounds for breath: deflate (balloon pfffft) and spray (hose). python tools/sfx_breath.py"""
import os, numpy as np, wave
SR = 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sfx")
rng = np.random.default_rng(3)

def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    s = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((s * 32767).astype(np.int16).tobytes())

def bandnoise(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(X, n)

# deflate: a rubbery flutter (buzz with falling pitch) + hiss, 1.3 s
d = 1.3; t = np.arange(int(SR * d)) / SR
f0 = 260 * np.exp(-t * 1.1) + 70
ph = 2 * np.pi * np.cumsum(f0) / SR
flut = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (28 - 10 * t) * t))
buzz = np.sign(np.sin(ph)) * 0.5 + np.sin(ph * 2) * 0.3
hiss = bandnoise(len(t), 1500, 7000) * 3
env = np.minimum(1, t / 0.02) * np.clip((d - t) / 0.4, 0, 1)
save("deflate", (buzz * (0.6 + 0.4 * flut) + hiss * 0.5) * env)
# spray: hose hiss, 1.0 s
d = 1.0; t = np.arange(int(SR * d)) / SR
x = bandnoise(len(t), 600, 9000) * (1 + 0.15 * np.sin(2 * np.pi * 9 * t))
env = np.minimum(1, t / 0.03) * np.clip((d - t) / 0.3, 0, 1)
save("spray", x * env)
print("ok")
