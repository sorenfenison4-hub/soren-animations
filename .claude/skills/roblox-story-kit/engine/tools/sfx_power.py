"""Synthesized sounds for power_uni: clang (metal hit), bolt (lightning crack), snap (stretchy arms snapping),
tickle (a fast sparkly trill), squeak (hamster). python tools/sfx_power.py"""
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

def T(d):
    return np.arange(int(SR * d)) / SR

# clang: inharmonic bell partials, fast attack, ringing decay + a click
t = T(1.1)
x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in
        ((523, 1.0, 4.0), (1187, 0.7, 5.5), (1943, 0.5, 7.0), (2871, 0.35, 9.0), (3960, 0.25, 12.0)))
x += rng.normal(0, 1, len(t)) * np.exp(-t * 80) * 0.8
save("clang", x)
# bolt: white-noise crack + crackle + low rumble
t = T(1.0)
n = rng.normal(0, 1, len(t))
crack = n * np.exp(-t * 18)
crackle = n * (rng.random(len(t)) < 0.02) * np.exp(-t * 4) * 2
rum = np.convolve(n, np.ones(200) / 200, "same") * np.exp(-t * 3) * 6
save("bolt", crack + crackle + rum)
# snap: a falling twang + sharp click
t = T(0.5)
f = 420 * np.exp(-t * 6) + 90
tw = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
clk = rng.normal(0, 1, len(t)) * np.exp(-t * 300)
save("snap", tw * 0.8 + clk * 1.2)
# tickle: rapid rising-falling chime trill
t = T(0.9)
x = np.zeros(len(t))
for i in range(14):
    t0 = i * 0.055
    fr = 1600 + 500 * np.sin(i * 1.3) + i * 40
    tt = t - t0
    x += np.where(tt > 0, np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 30), 0)
x *= np.minimum(1, (0.9 - t) / 0.2)
save("tickle", x)
# squeak: short high chirp up
t = T(0.22)
f = 1800 + 1600 * t / 0.22
save("squeak", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.22))
print("ok")
