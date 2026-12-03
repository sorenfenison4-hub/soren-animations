# Synthesizes alarm.wav: an old twin-bell wind-up alarm clock ringing (hammer ~18 strikes a second on two bells), 1.3 s.
# Run from the video folder: python3 scripts/sfx_alarm.py  -> public/library/sfx/alarm.wav
import numpy as np, wave
sr, dur = 44100, 1.3
t = np.arange(int(sr * dur)) / sr
out = np.zeros_like(t)
rate = 18.0
for k in range(int(dur * rate)):
    t0 = k / rate
    m = t >= t0
    tt = t[m] - t0
    f0 = 2350 if k % 2 == 0 else 2650           # the two bells, struck in turn
    env = np.exp(-tt * 28)
    tone = sum(a * np.sin(2 * np.pi * f0 * r * tt) for a, r in [(1, 1), (0.5, 2.76), (0.3, 5.4), (0.25, 0.5)])
    click = np.exp(-tt * 900) * np.random.default_rng(k).normal(0, 1, len(tt)) * 0.6
    out[m] += (tone * env + click)
out *= np.minimum(1, (dur - t) / 0.08)            # short fade at the end
out = out / np.abs(out).max() * 0.8
y = (out * 32767).astype(np.int16)
with wave.open('public/library/sfx/alarm.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(y.tobytes())
print('alarm.wav', dur)
