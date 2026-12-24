"""Synthesized dragon sounds (free): roar (laugh bark), creak (chest). python tools/sfx_exam.py"""
import numpy as np, wave, os, json
SR = 44100; root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(3)
def save(n, x):
    x = x / np.abs(x).max() * 0.85
    w = wave.open(os.path.join(root, "sfx", n + ".wav"), "wb"); w.setparams((1, 2, SR, 0, "NONE", "")); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
def lp(x, k): return np.convolve(x, np.hanning(k) / np.hanning(k).sum(), "same")
t = np.arange(int(SR * .75)) / SR
f = 120 - 55 * t / .75 + 9 * np.sin(2 * np.pi * 23 * t)
ph = 2 * np.pi * np.cumsum(f) / SR
s = sum(np.sin(ph * k) / k ** .8 for k in range(1, 14)) + lp(rng.normal(size=t.size), 40) * 6
save("roar", np.tanh(s * .7) * np.minimum(t / .03, 1) * np.exp(-t * 3.2) * (0.75 + .25 * np.sin(2 * np.pi * 31 * t)))
t = np.arange(int(SR * .5)) / SR
f = 260 + 380 * t / .5 + 30 * np.sin(2 * np.pi * 14 * t)
ph = np.cumsum(f) / SR
save("creak", lp((np.mod(ph, 1) - .5) * (np.sin(2 * np.pi * 45 * t * (1 + t)) > 0), 9) * np.minimum(t / .02, 1) * np.minimum((.5 - t) / .1, 1))
p = os.path.join(root, "sfx", "pack.json"); j = json.load(open(p)); j["roar"] = {"gain": -2, "lead": 0.0}; j["creak"] = {"gain": -8, "lead": 0.0}; json.dump(j, open(p, "w"), indent=1)
