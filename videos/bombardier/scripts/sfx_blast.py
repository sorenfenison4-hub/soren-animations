# Synthesized bombardier blast: a hard first crack, then a fast train of popping bursts (~45 a second, the audible stand-in for
# the beetle's ~500 pulses a second) over a hot steam hiss that fades.  python3 scripts/sfx_blast.py <out.wav> [dur]
import sys, numpy as np, wave
out = sys.argv[1]; dur = float(sys.argv[2]) if len(sys.argv) > 2 else 1.1
sr = 44100; n = int(dur * sr); t = np.arange(n) / sr
rng = np.random.default_rng(7)
noise = rng.standard_normal(n)
def hp(x, a=0.9):  # one-pole high-pass
    y = np.zeros_like(x); p = 0.0; q = 0.0
    for i in range(len(x)): y[i] = a * (q + x[i] - p); p = x[i]; q = y[i]
    return y
hiss = hp(noise, 0.97) * np.exp(-t * 2.2) * 0.25 * np.minimum(1, t / 0.01)
pops = np.zeros(n)
rate = 45
for k in range(int(dur * rate)):
    t0 = k / rate + rng.uniform(-0.004, 0.004)
    if t0 < 0: t0 = 0
    i0 = int(t0 * sr); L = int(0.012 * sr)
    if i0 + L >= n: break
    env = np.exp(-np.arange(L) / (0.0025 * sr))
    amp = (1.0 if k == 0 else 0.55) * np.exp(-t0 * 1.6)
    pops[i0:i0 + L] += noise[i0:i0 + L] * env * amp
pops = hp(pops, 0.8)
thump = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 30) * 0.6
x = hiss + pops + thump
x = x / np.max(np.abs(x)) * 0.89
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32767).astype(np.int16).tobytes())
print(out, dur)
