# Synthesized stomach growl (videos/eat): a low, wobbling gurgle - band-limited noise through a sweeping resonance + bubbly pops.
import numpy as np, subprocess
sr, dur = 44100, 1.4
t = np.arange(int(sr * dur)) / sr
rng = np.random.default_rng(7)
f = 95 + 45 * np.sin(2 * np.pi * 1.3 * t) + 25 * np.sin(2 * np.pi * 5.5 * t)
ph = 2 * np.pi * np.cumsum(f) / sr
tone = np.sin(ph) + 0.5 * np.sin(2 * ph + 0.4) + 0.25 * np.sin(3 * ph)
am = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 7 * t + 2 * np.sin(2 * np.pi * 2.1 * t)))
noise = np.convolve(rng.standard_normal(len(t)), np.ones(60) / 60, 'same') * 3
y = (tone * am + noise * am) * np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.4)
for c in [0.25, 0.52, 0.8, 1.05]:   # gurgle pops
    k = (t > c) & (t < c + 0.05); y[k] += 1.2 * np.sin(2 * np.pi * (300 - 2500 * (t[k] - c)) * (t[k] - c)) * np.exp(-60 * (t[k] - c))
y = 0.7 * y / np.max(np.abs(y))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', 'public/library/sfx/growl.wav'], input=y.astype(np.float32).tobytes())
print('growl.wav', dur)
