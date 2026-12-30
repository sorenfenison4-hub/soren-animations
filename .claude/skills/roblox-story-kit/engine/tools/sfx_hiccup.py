"""Synthesized hiccup + tape-rewind sounds (free). python tools/sfx_hiccup.py"""
import numpy as np, wave, os, json
SR = 44100; root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); rng = np.random.default_rng(5)
def save(n, x):
    x = x / np.abs(x).max() * 0.85
    w = wave.open(os.path.join(root, "sfx", n + ".wav"), "wb"); w.setparams((1, 2, SR, 0, "NONE", "")); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
# hic: a voiced chirp that jumps up and is cut off by a throat click
t = np.arange(int(SR * .17)) / SR
f = 330 + 620 * (t / .17) ** 1.6; ph = 2 * np.pi * np.cumsum(f) / SR
s = sum(np.sin(ph * k) / k ** 1.1 * np.exp(-((f * k - 1100) / 1500) ** 2) for k in range(1, 9))
s = s * np.minimum(t / .012, 1) * np.minimum((.17 - t) / .008, 1)
c = rng.normal(size=int(SR * .05)) * np.exp(-np.arange(int(SR * .05)) / SR * 160)
save("hic", np.concatenate([s, c * .35]))
# rewind: fast tape squiggle, wobbling chirps + hiss, slowing at the end
t = np.arange(int(SR * .55)) / SR
f = 900 + 700 * np.sin(2 * np.pi * 17 * t) + 1500 * t / .55; ph = 2 * np.pi * np.cumsum(f) / SR
s = np.tanh(1.6 * np.sin(ph)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 34 * t))) + rng.normal(size=t.size) * .22
save("rewind", s * np.minimum(t / .02, 1) * np.minimum((.55 - t) / .06, 1))
p = os.path.join(root, "sfx", "pack.json"); j = json.load(open(p)); j["hic"] = {"gain": -3, "lead": 0.0}; j["rewind"] = {"gain": -10, "lead": 0.0}; json.dump(j, open(p, "w"), indent=1)
