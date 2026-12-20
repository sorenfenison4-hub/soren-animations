"""Synthesized sound for sorry_shrink: zip (shrinking: a fast falling slide whistle + a tiny pop). python tools/sfx_sorry.py"""
import os, numpy as np, wave
SR = 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sfx")

def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    s = np.stack([x, x], 1)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((s * 32767).astype(np.int16).tobytes())

d = 0.42; n = int(SR * d); t = np.arange(n) / SR
f = 2200 * np.exp(-t * 7.5) + 260 + 40 * np.sin(2 * np.pi * 28 * t)
ph = 2 * np.pi * np.cumsum(f) / SR
tone = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph))
env = np.minimum(1, t / 0.01) * np.exp(-np.maximum(0, t - 0.22) * 18)
z = tone * env
pt = t - 0.3
pop = np.where(pt > 0, np.sin(2 * np.pi * 900 * pt * np.exp(-pt * 30)) * np.exp(-pt * 60), 0)
save("zip", z * 0.8 + pop * 0.6)
print("ok")
