# Synthesize the regrowth ladder's new sound (48 kHz mono 16-bit):
#   python3 scripts/sfx_regrow.py public/library/sfx
# erase.wav  a rubber eraser scrubbing paper: five quick back-and-forth strokes (a dry papery hiss with a rubbery stick-slip
#            chatter and a soft low body), 0.9 s, onset at 0; cut it shorter with the cue's to=
import numpy as np, wave, sys
SR = 48000
out = sys.argv[1]
rng = np.random.default_rng(11)
def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.clip((f - lo * 0.7) / (lo * 0.3 + 1e-9), 0, 1) * np.clip((hi * 1.3 - f) / (hi * 0.3), 0, 1)
    return np.fft.irfft(X * m, len(x))
def norm(y):
    return y / (np.max(np.abs(y)) + 1e-9)
def save(name, y, peak_db=-1.0):
    y = norm(y) * 10 ** (peak_db / 20)
    with wave.open(f"{out}/{name}", 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(name, f"{len(y)/SR:.2f} s")

dur = 0.9
n = int(dur * SR); t = np.arange(n) / SR
y = np.zeros(n)
starts = [0.0, 0.17, 0.35, 0.52, 0.70]
for i, s0 in enumerate(starts):
    L = 0.15 + 0.02 * rng.random()
    m = int(L * SR); tt = np.arange(m) / SR
    env = np.sin(np.pi * np.clip(tt / L, 0, 1)) ** 0.7 * (1 - np.exp(-tt / 0.004))
    hiss = bandpass(rng.standard_normal(m), 1400 + 300 * (i % 2), 6500)          # paper hiss; the two directions differ a little
    rate = 140 + 40 * (i % 2) + 25 * np.sin(2 * np.pi * 3 * tt)                    # stick-slip chatter of the rubber
    chatter = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * np.cumsum(rate) / SR))
    body = bandpass(rng.standard_normal(m), 180, 700)                              # the soft low rub of the eraser body
    squeak = np.sin(2 * np.pi * np.cumsum(900 + 250 * tt / L + 40 * np.sin(2 * np.pi * 9 * tt)) / SR) * 0.06
    seg = env * (norm(hiss) * chatter + 0.45 * norm(body) + squeak)
    a = int(s0 * SR); b = min(n, a + m)
    y[a:b] += seg[:b - a]
y *= np.clip((dur - t) / 0.03, 0, 1)
save('erase.wav', y)
