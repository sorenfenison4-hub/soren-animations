# Synthesize the fly-high ladder Short's new sounds (48 kHz mono 16-bit): quack (a cartoon duck "quack-quack") and goose (a goose
# "ha-ronk"). No scipy here: the voice is a buzzy glottal source shaped by formant bumps in the FFT.
#   python3 scripts/sfx_fly.py public/library/sfx
import numpy as np, wave, sys
SR = 48000
out = sys.argv[1]
rng = np.random.default_rng(23)
def norm(y):
    return y / (np.max(np.abs(y)) + 1e-9)
def save(name, y, peak_db=-1.0):
    y = norm(y) * 10 ** (peak_db / 20)
    with wave.open(f"{out}/{name}", 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(name, f"{len(y)/SR:.2f} s")
def formants(x, peaks, floor=0.04):
    """multiply the spectrum by gaussian bumps (f, width, gain) - a crude vocal tract"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = np.full_like(f, floor)
    for fc, bw, g in peaks: m += g * np.exp(-0.5 * ((f - fc) / bw) ** 2)
    m *= np.clip(f / 150, 0, 1)                                   # no rumble
    return np.fft.irfft(X * m, len(x))
def buzz(f0, n):
    """a bright, slightly ragged glottal buzz following the pitch curve f0 (Hz per sample)"""
    ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.012 * rng.standard_normal(n))) / SR
    saw = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 40))
    return np.tanh(1.6 * saw) + 0.06 * rng.standard_normal(n)

# quack: two nasal quacks, 0.19 s each, 0.24 s apart, pitch dropping inside each one; loud from ~5 ms
def quack(dur, fa, fb):
    n = int(dur * SR); t = np.arange(n) / SR
    f0 = fa + (fb - fa) * (t / dur) ** 0.7
    y = formants(buzz(f0, n), [(1050, 160, 1.0), (1650, 220, 0.75), (2700, 320, 0.45)])
    env = np.minimum(1, t / 0.005) * np.exp(-((t / dur) ** 3) * 2.2) * np.minimum(1, (dur - t) / 0.02)
    env *= 1 + 0.35 * np.exp(-t / 0.03)                             # the hard "qu-" attack
    return y * env
q1, q2 = quack(0.19, 360, 250), quack(0.2, 330, 225)
gap = np.zeros(int(0.05 * SR))
save('quack.wav', np.concatenate([norm(q1), gap, 0.85 * norm(q2), np.zeros(int(0.03 * SR))]))

# goose: a short rising "ha" into a long nasal "RONK" with a little wobble, 0.42 s; loud from ~8 ms
n1, n2 = int(0.09 * SR), int(0.33 * SR)
t1, t2 = np.arange(n1) / SR, np.arange(n2) / SR
f_a = 430 + 160 * (t1 / 0.09)
f_b = 560 - 70 * (t2 / 0.33) + 14 * np.sin(2 * np.pi * 9 * t2)
a = formants(buzz(f_a, n1), [(900, 150, 1.0), (2100, 260, 0.5)])
b = formants(buzz(f_b, n2), [(1150, 170, 1.0), (1900, 240, 0.8), (3000, 380, 0.35)])
a *= np.minimum(1, t1 / 0.008) * 0.6
b *= np.minimum(1, t2 / 0.012) * np.minimum(1, (0.33 - t2) / 0.06) * (1 + 0.2 * np.exp(-t2 / 0.04))
save('goose.wav', np.concatenate([a, b, np.zeros(int(0.02 * SR))]), -1.5)
