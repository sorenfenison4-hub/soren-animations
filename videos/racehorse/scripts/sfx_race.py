# Synthesize the racehorse Short's new sounds (48 kHz mono 16-bit) and the heartbeat times the picture uses.
#   python3 scripts/sfx_race.py public/library/sfx src/data/beats.json
# hoof.wav      one hoof landing on a dirt track: a heavy low thump + a gritty dirt scuff, onset at 0, 0.2 s (one per footfall)
# heart_up.wav  the racehorse's heart speeding up from 30 to 240 beats a minute ("lub-dub" pairs), file time 0 = video HB_AT;
#               the beat times (video seconds) go to beats.json so the drawn heart and the X-ray vessels pulse on the same beats
import numpy as np, wave, sys, json
SR = 48000
out, beats_json = sys.argv[1], sys.argv[2]
rng = np.random.default_rng(7)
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

# hoof: heavier and lower than the speed Short's step.wav - a horse is ~10x heavier than a running man
n = int(0.2 * SR); t = np.arange(n) / SR
thump = np.sin(2 * np.pi * (92 * t - 110 * t * t)) * np.exp(-t / 0.032)
knock = np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.012) * 0.45               # the hoof wall: a short woody knock (audible on phones)
scuff = bandpass(rng.standard_normal(n), 500, 3800) * np.exp(-t / 0.045) * (1 - np.exp(-t / 0.003))
clods = (rng.random(n) < 0.004).astype(float) * (t > 0.02) * np.exp(-t / 0.06)
clods = np.convolve(clods, np.exp(-np.arange(int(0.006 * SR)) / (0.0012 * SR)), 'same')
grit = bandpass(rng.standard_normal(n), 1500, 6000) * clods * 3
save('hoof.wav', norm(thump) + knock + 0.5 * norm(scuff) + 0.25 * grit)

# heart: same curve as the picture (Racehorse.tsx reads beats.json): 30 bpm until 7.0 s, an ease-in-out to 240 by 8.95 s,
# then 240 until the vessels burst (12.70 s). First beat 6.40 s (just after the X-ray window opens).
def eio(u):
    return 4 * u ** 3 if u < 0.5 else 1 - (-2 * u + 2) ** 3 / 2
def bpm(tt):
    if tt < 7.0: return 30.0
    if tt < 8.95: return 30 + 210 * eio((tt - 7.0) / 1.95)
    return 240.0
HB_AT, FIRST, STOP = 6.30, 6.40, 12.66
beats, tt, ph, dt = [FIRST], FIRST, 0.0, 1 / 2400
while tt < STOP:
    ph += bpm(tt) / 60 * dt; tt += dt
    if ph >= 1: ph -= 1; beats.append(round(tt, 4))
beats = [b for b in beats if b < STOP]
json.dump({'at': HB_AT, 'beats': beats}, open(beats_json, 'w'))
print(len(beats), 'beats', beats[:6], '...', beats[-3:])
L = int((STOP - HB_AT + 0.6) * SR)
y = np.zeros(L)
def thud(f0, dur, drop):
    m = int(dur * SR); s = np.arange(m) / SR
    body = np.sin(2 * np.pi * (f0 * s - drop * s * s)) * np.exp(-s / (dur / 4))
    harm = np.sin(2 * np.pi * (2.6 * f0) * s) * np.exp(-s / (dur / 7)) * 0.35        # upper partial: so phones hear it
    att = bandpass(rng.standard_normal(m), 80, 700) * np.exp(-s / 0.01) * 0.25
    return (body + harm + att) * (1 - np.exp(-s / 0.003))
for i, b in enumerate(beats):
    per = 60 / bpm(b)
    d2 = 0.11 + 0.21 * np.clip((per - 0.25) / 1.75, 0, 1)                           # lub -> dub gap shrinks as it speeds up
    k = 0.75 + 0.25 * np.clip((bpm(b) - 30) / 210, 0, 1)                             # a little louder as it races
    for at, (f0, dur, drop, g) in ((b, (52, 0.13, 60, 1.0)), (b + d2, (68, 0.09, 80, 0.7))):
        i0 = int((at - HB_AT) * SR); seg = thud(f0, dur, drop) * g * k
        y[i0:i0 + len(seg)] += seg[:max(0, L - i0)]
save('heart_up.wav', y, -1.0)
