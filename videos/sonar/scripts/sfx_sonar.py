# Synthesized sounds for videos/sonar (bat echolocation):
#   sonar.wav     a hard sonar blast: a punchy low thump + a bright down-sweep "pyeww" + two fading echoes (frame 0, his shout)
#   batchirp.wav  three quick bat calls pitched down into hearing (10 -> 3 kHz sweeps)
#   echo_ping.wav a soft returning ping (the echo coming back)
#   tinnitus.wav  a bang, then a piercing 6.4 kHz ring that slowly fades with a beat (his ears ringing)
import numpy as np, wave, sys, os
sr = 44100
out = sys.argv[1] if len(sys.argv) > 1 else 'public/library/sfx'
def save(name, y, peak=0.9):
    y = y / (np.abs(y).max() + 1e-9) * peak
    with wave.open(os.path.join(out, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype(np.int16).tobytes())
def t_(d): return np.arange(int(d * sr)) / sr
def sweep(f0, f1, d, shape=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** shape
    return np.sin(2 * np.pi * np.cumsum(f) / sr)
rng = np.random.default_rng(3)
# sonar blast
d = 1.4; t = t_(d); y = np.zeros(len(t))
thump = np.sin(2 * np.pi * np.cumsum(np.linspace(140, 45, int(0.35 * sr))) / sr) * np.exp(-t_(0.35) * 9)
y[:len(thump)] += 1.2 * thump
cl = rng.standard_normal(int(0.02 * sr)) * np.exp(-t_(0.02) * 200); y[:len(cl)] += 0.8 * cl
sw = sweep(2600, 700, 0.42, 0.6) * np.exp(-t_(0.42) * 3) * np.minimum(1, t_(0.42) * 200)
y[:len(sw)] += 0.55 * sw
for k, (dt, g) in enumerate([(0.38, 0.32), (0.72, 0.16)]):
    i = int(dt * sr); e = sw[: len(y) - i] * g; y[i:i + len(e)] += e
save('sonar.wav', y)
# bat chirps
y = np.zeros(int(0.5 * sr))
for k in range(3):
    c = sweep(10000, 3000, 0.035, 0.5) * np.hanning(int(0.035 * sr)); i = int(k * 0.11 * sr); y[i:i + len(c)] += c
save('batchirp.wav', y, 0.8)
# echo ping
c = sweep(3200, 1500, 0.16, 0.7) * np.exp(-t_(0.16) * 14) * np.minimum(1, t_(0.16) * 300)
y = np.zeros(int(0.5 * sr)); y[:len(c)] += c; i = int(0.12 * sr); y[i:i + len(c)] += 0.35 * c
save('echo_ping.wav', y, 0.7)
# tinnitus
d = 1.6; t = t_(d)
bang = rng.standard_normal(len(t)) * np.exp(-t * 16) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 8)
ring = (np.sin(2 * np.pi * 6400 * t) + 0.5 * np.sin(2 * np.pi * 6430 * t)) * np.minimum(1, t * 30) * np.exp(-t * 1.2)
save('tinnitus.wav', 0.9 * bang + 0.42 * ring)
