# Code-made heist bed for v03 cold open: D-phrygian pulse ostinato + clock ticks + low drone, 100 BPM.
# Drops out on "not one alarm had made a sound", returns on "the thieves", hits on caught / welcome.
import sys, numpy as np
sys.path.insert(0, "/home/user/NFP-3/.claude/skills/video-boost/audio")
import dsp, instruments as I
from scipy.io import wavfile

END = 49.91
BPM = 100; B = 60 / BPM
OPEN, GONE, QUIET0, QUIET1, CAUGHT, SANDW, TITLE, WELCOME = 20.11, 27.38, 28.25, 31.20, 37.72, 39.57, 40.90, 45.35
r = dsp.rng(11)
buf = np.zeros((2, dsp.ns(END)))
m2f = I.m2f

def quiet(t):  # sections where the groove is out
    return (QUIET0 <= t < QUIET1) or (SANDW + 0.2 <= t < TITLE)

# drone pad: D + A (+ Eb colour), long swells
for t0 in np.arange(0, END - 2, 6 * B):
    if quiet(t0) and quiet(t0 + 6 * B - 0.01): continue
    dsp.place(buf, I.pad([m2f(38), m2f(45), m2f(50)], 6 * B + 1.2, vel=0.30, r=r, att=1.2, rel=1.2, warm=500), t0, 0.5)

# pulse ostinato (8ths): D D Eb D | D D C D  (low pluck), energy up after QUIET1
pat1 = [50, 50, 51, 50, 50, 50, 48, 50]
t, i = 0.0, 0
while t < WELCOME - 0.05:
    if not quiet(t):
        lift = 1.0 if t < QUIET1 else 1.2
        n = pat1[i % 8] - (12 if (i // 16) % 2 else 0) * 0
        dsp.place(buf, dsp.pan(I.pluck(m2f(n), vel=0.42 * lift, r=r, dur=0.35, bright=0.35), -0.2), t, 0.45)
        if t >= 8 * B and i % 2 == 0:  # octave doubling once it's going
            dsp.place(buf, dsp.pan(I.pluck(m2f(n + 12), vel=0.22 * lift, r=r, dur=0.25, bright=0.5), 0.25), t, 0.3)
    t += B / 2; i += 1

# clock ticks (16ths, soft) — always on except the deepest silence
t, i = 0.0, 0
while t < WELCOME:
    if not (QUIET0 + 0.3 <= t < QUIET1 - 0.2) and not (SANDW + 0.2 <= t < TITLE):
        acc = 1.0 if i % 4 == 0 else 0.55
        dsp.place(buf, dsp.pan(I.brush(vel=0.16 * acc, r=r, dur=0.06), 0.35 if i % 2 else -0.35), t, 0.4)
    t += B / 4; i += 1

# a single lonely tick through the silence (the clock keeps going)
for tt in np.arange(QUIET0 + 0.3, QUIET1 - 0.2, B):
    dsp.place(buf, I.brush(vel=0.22, r=r, dur=0.05), tt, 0.45)

# tension line (high, sparse) in the second half
mel = [(0, 62), (2, 63), (4, 62), (6, 60), (8, 62), (10, 63), (12, 65), (14, 63)]
for be, n in mel:
    tt = QUIET1 + 0.09 + be * B
    if tt < CAUGHT - 0.2:
        dsp.place(buf, dsp.pan(I.vibes(m2f(n + 12), vel=0.35, r=r, dur=1.2), 0.1), tt, 0.3)

# hits
for at, v in [(OPEN, 0.7), (GONE, 0.6), (QUIET1 + 0.09, 0.55), (CAUGHT, 0.85)]:
    dsp.place(buf, I.timpani(m2f(38), vel=v, r=r, dur=1.8), at, 0.8)
dsp.place(buf, I.cymbal(vel=0.25, r=r, dur=2.2, bright=0.6), GONE, 0.25)
# riser into the title (snare roll swell)
for tt, v in I.snare_roll(WELCOME - 2.0, WELCOME - 0.03, 0.04, 0.4, r):
    dsp.place(buf, dsp.pan(I.snare(vel=v, r=r, dur=0.12, snappy=0.6), 0.1), tt, 0.35)
# final hit: D minor chord + drum + long ring
dsp.place(buf, I.timpani(m2f(38), vel=1.0, r=r, dur=3.2), WELCOME, 0.95)
for j, n in enumerate([38, 45, 50, 53, 57, 62]):
    dsp.place(buf, I.pluck(m2f(n), vel=0.55, r=r, dur=3.5, bright=0.35), WELCOME + j * 0.025, 0.35)
dsp.place(buf, I.pad([m2f(38), m2f(45), m2f(50), m2f(53)], END - WELCOME, vel=0.38, r=r, att=0.05, rel=2.8, warm=800), WELCOME, 0.55)

ir = dsp.make_ir(1.4, 5, hf=0.55)
wet = dsp.convolve_st(buf, ir)
mix = dsp.hp(buf + 0.3 * wet, 35)
mix = dsp.norm_to(mix, -16, mode="integrated")
pk = np.abs(mix).max()
if pk > 0.95: mix *= 0.95 / pk
fo = dsp.ns(1.2); mix[:, -fo:] *= np.linspace(1, 0, fo)
wavfile.write(sys.argv[1], dsp.SR, (mix.T * 32767).astype(np.int16))
print("ok", mix.shape[1] / dsp.SR, "LUFS", round(dsp.integrated(mix), 1))
