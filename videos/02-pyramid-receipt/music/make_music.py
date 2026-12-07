# Code-made bed for v02: Hijaz-flavoured pluck motif + drone pad + maqsum frame-drum groove (96 BPM).
import sys, numpy as np
sys.path.insert(0, "/home/user/NFP-3/.claude/skills/video-boost/audio")
import dsp, instruments as I
from scipy.io import wavfile

DUR, BPM = 58.6, 96
B = 60 / BPM
r = dsp.rng(7)
buf = np.zeros((2, dsp.ns(DUR)))
m2f = I.m2f
# Hijaz on D
SC = [62, 63, 66, 67, 69, 70, 72, 74]
END = 55.5            # "Paid in full" hit
LIFT = 46.8           # total reveal: add energy

# drone pad (D + A), swells
for t0 in np.arange(0, END, 8 * B):
    dsp.place(buf, I.pad([m2f(50), m2f(57), m2f(62)], 8 * B + 1.5, vel=0.32, r=r, att=1.5, rel=1.5, warm=700), t0, 0.5)

# maqsum: D T . T D . T .  (eighths)
pat = [("D", 0), ("T", 1), ("T", 3), ("D", 4), ("T", 6)]
bar = 4 * B
t = 0.0
while t < END - 0.01:
    lift = 1.0 if t < LIFT else 1.25
    for kind, e in pat:
        tt = t + e * B / 2
        if tt >= END: break
        if kind == "D":
            dsp.place(buf, I.timpani(m2f(38), vel=0.55 * lift, r=r, dur=0.8), tt, 0.7)
        else:
            dsp.place(buf, dsp.pan(I.brush(vel=0.45 * lift, r=r, dur=0.18), 0.25), tt, 0.55)
    if t >= 16 * B:  # light ghost ticks after the intro
        for e in (2, 5, 7):
            dsp.place(buf, dsp.pan(I.brush(vel=0.18, r=r, dur=0.1), -0.3), t + e * B / 2, 0.4)
    t += bar

# oud-like pluck motif (2 bars), varied every 4 bars
motifA = [(0, 2), (0.5, 1), (1, 2), (1.5, 3), (2, 4), (3, 3), (3.5, 2), (4, 1), (5, 2), (6, 0)]
motifB = [(0, 4), (0.5, 5), (1, 6), (1.5, 5), (2, 4), (3, 3), (3.5, 2), (4, 1), (4.5, 2), (5, 1), (6, 0)]
t = 4 * B * 2  # enter after 2 bars
k = 0
while t < END - 2 * B:
    mot = motifA if (k % 2 == 0) else motifB
    oct_ = 0 if t < LIFT else 12
    for be, deg in mot:
        tt = t + be * B / 2 * 2 / 2 * 1.0
        tt = t + be * B
        if tt >= END - 0.1: break
        f = m2f(SC[deg] + oct_)
        dsp.place(buf, dsp.pan(I.pluck(f, vel=0.5, r=r, dur=0.9, bright=0.45), -0.15), tt, 0.38)
    t += 8 * B
    k += 1

# final hit: low drum + D minor-ish chord pluck, then ring
dsp.place(buf, I.timpani(m2f(38), vel=0.9, r=r, dur=2.6), END, 0.9)
for i, n in enumerate([50, 57, 62, 66, 69]):
    dsp.place(buf, I.pluck(m2f(n), vel=0.6, r=r, dur=2.5, bright=0.4), END + i * 0.03, 0.35)
dsp.place(buf, I.pad([m2f(50), m2f(57), m2f(62), m2f(66)], 3.0, vel=0.35, r=r, att=0.05, rel=2.5, warm=900), END, 0.5)

# room
ir = dsp.make_ir(1.6, 3, hf=0.6)
wet = dsp.convolve_st(buf, ir)
mix = buf + 0.28 * wet
mix = dsp.hp(mix, 40)
mix = dsp.norm_to(mix, -16, mode="integrated")
pk = np.abs(mix).max()
if pk > 0.95: mix *= 0.95 / pk
n = mix.shape[1]; fo = dsp.ns(1.0)
mix[:, -fo:] *= np.linspace(1, 0, fo)
wavfile.write(sys.argv[1], dsp.SR, (mix.T * 32767).astype(np.int16))
print("ok", n / dsp.SR, "LUFS", round(dsp.integrated(mix), 1))
