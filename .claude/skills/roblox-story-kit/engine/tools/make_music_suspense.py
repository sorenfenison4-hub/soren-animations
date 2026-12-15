"""Original suspense bed in the "In This Town" style: ticking clock, low drone, sparse minor piano, soft pulse.
python tools/make_music_suspense.py [out.wav]   (84 bpm, 64 bars ~ 3 min; finish.py speeds it to ~126 bpm)"""
import sys, wave, numpy as np
SR = 44100; BPM = 84; BEAT = 60 / BPM; BARS = 64
out = sys.argv[1] if len(sys.argv) > 1 else "music/suspense_tick.wav"
n = int(SR * BEAT * 4 * BARS); L = np.zeros(n); R = np.zeros(n)
t_all = np.arange(n) / SR
rng = np.random.default_rng(7)
f = lambda midi: 440 * 2 ** ((midi - 69) / 12)
prog = [(57, 60, 64), (53, 57, 60), (50, 53, 57), (52, 56, 59)]   # Am F Dm E
def add(buf, start, sig, g):
    i = int(start * SR); j = min(n, i + len(sig)); buf[i:j] += sig[:j - i] * g
# drone: root of each bar, two detuned saws through a soft lowpass
for b in range(BARS):
    root = prog[(b // 2) % 4][0] - 24
    d = BEAT * 4; t = np.arange(int(SR * d)) / SR
    s = sum(np.sin(2 * np.pi * f(root) * k * (1 + 0.003 * dt) * t) / k for k in range(1, 7) for dt in (-1, 1))
    env = np.minimum(1, np.minimum(t / 0.4, (d - t) / 0.4))
    sig = s * env * 0.05
    add(L, b * d, sig, 1.0); add(R, b * d, sig, 0.9)
# clock tick on every beat (tick / tock)
for k in range(BARS * 4):
    t = np.arange(int(SR * 0.04)) / SR
    hi = 3200 if k % 2 == 0 else 2500
    sig = np.sin(2 * np.pi * hi * t) * np.exp(-t * 160) + rng.standard_normal(len(t)) * np.exp(-t * 300) * 0.3
    add(L, k * BEAT, sig, 0.10); add(R, k * BEAT, sig, 0.12)
# piano: sparse arpeggio, 8th notes, every other bar answers higher
def piano(m, d=1.6):
    t = np.arange(int(SR * d)) / SR
    s = sum(np.sin(2 * np.pi * f(m) * h * t) * np.exp(-t * (2.2 + h)) / h ** 1.3 for h in range(1, 6))
    return s * np.minimum(1, t / 0.005)
for b in range(BARS):
    if b < 4:
        continue
    ch = prog[(b // 2) % 4]
    pat = [0, 2, 1, 2] if b % 2 == 0 else [1, 2, 0, None]
    for i, idx in enumerate(pat):
        if idx is None:
            continue
        m = ch[idx] + (12 if b % 4 == 3 else 0)
        add(L, b * 4 * BEAT + i * BEAT, piano(m), 0.11); add(R, b * 4 * BEAT + i * BEAT + 0.012, piano(m), 0.11)
# low pulse (heartbeat) from bar 16, a bell toll every 16 bars
for b in range(16, BARS):
    for i in (0, 2.5):
        t = np.arange(int(SR * 0.3)) / SR
        sig = np.sin(2 * np.pi * 48 * t) * np.exp(-t * 14)
        add(L, (b * 4 + i) * BEAT, sig, 0.22); add(R, (b * 4 + i) * BEAT, sig, 0.22)
for b in range(0, BARS, 16):
    t = np.arange(int(SR * 3.5)) / SR
    sig = sum(np.sin(2 * np.pi * 220 * r * t) * np.exp(-t * (0.9 + r)) for r in (0.5, 1, 1.19, 1.5, 2.0, 2.76)) / 4
    add(L, b * 4 * BEAT, sig, 0.10); add(R, b * 4 * BEAT, sig, 0.10)
st = np.stack([L, R], 1)
st /= np.abs(st).max() / 0.85
fade = np.minimum(1, np.minimum(t_all / 1.0, (t_all[-1] - t_all) / 2.0))[:, None]
st *= fade
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()
print(out, f"{n / SR:.1f}s")
