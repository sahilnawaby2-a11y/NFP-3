"""Score + sound effects for videos/01 (Farkhunda), all synthesised in code (no API, no samples).
Run: python3 videos/01/sound.py   → public/v01/music.wav and public/v01/sfx/*.wav (48 kHz stereo)
Times come from src/v01/vo.json (word onsets), so the hits land on the words."""
import json
import os
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/video-boost/audio"))
import dsp  # noqa: E402
import instruments as I  # noqa: E402
import sfx_gen as S  # noqa: E402

SR = dsp.SR
VO = json.load(open(os.path.join(ROOT, "src/v01/vo.json")))
END_CARD = 9.2
TOTAL = VO["total"] + END_CARD
OUT = os.path.join(ROOT, "public/v01")
os.makedirs(os.path.join(OUT, "sfx"), exist_ok=True)


def W(line, text, nth=0, end=False):
    ws = [w for w in VO["words"] if w["line"] == line and text in w["w"]]
    return ws[nth]["e" if end else "s"]


def L(line):
    return next(s["start"] for s in VO["segs"] if s["n"] == line)


m2f = I.m2f
lerp_ = lambda a, b, t: a + (b - a) * max(0.0, min(1.0, t))  # noqa: E731
r = dsp.rng(7)
N = dsp.ns(TOTAL + 1)
mus = np.zeros((2, N))


def drone(t0, t1, notes, vel, warm=500, att=2.0, rel=2.5, trem=None):
    x = I.pad([m2f(n) for n in notes], t1 - t0, vel=vel, r=dsp.rng(int(t0 * 10)), att=att, rel=rel, warm=warm, detune=9, trem=trem)
    dsp.place(mus, x, t0)


def boom(t, vel=1.0, f=36.7):
    x = I.timpani(f, vel=vel, r=dsp.rng(int(t * 100)), dur=3.5)
    sub = np.sin(2 * np.pi * f * 0.5 * dsp.tt(2.5)) * np.exp(-dsp.tt(2.5) / 0.7) * 0.8
    y = np.zeros(max(len(x), len(sub)))
    y[: len(x)] += x
    y[: len(sub)] += sub
    dsp.place(mus, dsp.lp(y, 900), t, vel * 0.9)


def pluck_line(t0, notes, step, vel=0.45, bright=0.35):
    t = t0
    for n in notes:
        if n is not None:
            p = I.pluck(m2f(n), vel=vel, r=dsp.rng(int(t * 97)), dur=1.6, bright=bright, pos=0.12)
            dsp.place(mus, dsp.pan(p, 0.15), t)
        t += step


# ── the cut grid: every shot change in the picture (exported from SHOTS) ──
CUTS = json.load(open(os.path.join(ROOT, "videos/01/cuts.json"))) + [TOTAL]


def tick(t, vel=0.3, f=29.1):
    """small sub thump under a cut"""
    x = np.sin(2 * np.pi * f * dsp.tt(0.7) * (1 + 0.6 * np.exp(-dsp.tt(0.7) / 0.03))) * np.exp(-dsp.tt(0.7) / 0.16)
    dsp.place(mus, x, t, vel)


def swell(t, dur=1.2, vel=0.35):
    """reversed cymbal that sucks into a cut"""
    x = I.cymbal(vel, dsp.rng(int(t * 13)), dur=dur + 0.4, bright=0.7)[: dsp.ns(dur)][::-1]
    x = x * np.linspace(0, 1, len(x)) ** 2
    dsp.place(mus, dsp.widen(x, dsp.rng(int(t)), 9, 0.6), t - dur)


def pulse(t0, t1, beat, fn):
    """an elastic pulse: the beats between two cuts are spaced so that the next cut lands on a downbeat"""
    n = max(1, round((t1 - t0) / beat))
    step = (t1 - t0) / n
    for i in range(n):
        fn(t0 + i * step, i, step)


def cuts_in(t0, t1):
    return [c for c in CUTS if t0 - 1e-3 <= c < t1 - 1e-3]


def grid(t0, t1, beat, fn):
    """elastic pulse over every shot between t0 and t1"""
    cs = sorted(set([t0] + cuts_in(t0, t1) + [t1]))
    for a, b in zip(cs[:-1], cs[1:]):
        if b - a > 0.2:
            pulse(a, b, beat(a) if callable(beat) else beat, fn)


def drum(t, vel, f=36.7, dur=0.9):
    dsp.place(mus, I.timpani(f, vel=vel, r=dsp.rng(int(t * 53)), dur=dur), t)


def frame_drum(t, vel):
    """daf-like hit: low skin + jingle-less slap"""
    x = I.timpani(m2f(45), vel=vel * 0.8, r=dsp.rng(int(t * 71)), dur=0.5)
    sl = dsp.bp(dsp.rng(int(t * 73)).standard_normal(dsp.ns(0.12)), 300, 2500) * np.exp(-dsp.tt(0.12) / 0.02) * vel * 0.5
    y = np.zeros(len(x))
    y[: len(sl)] += sl
    dsp.place(mus, dsp.pan(x + y, 0.1), t)


def ney(t0, notes, step, vel=0.12, legato=1.1):
    """breathy lament line (fife voice, low and soft)"""
    t = t0
    for n in notes:
        if n is not None:
            x = I.fife(m2f(n), step * legato, vel=vel, r=dsp.rng(int(t * 41)), rel=0.25)
            x = dsp.lp(x, 2400)
            dsp.place(mus, dsp.pan(x, -0.15), t)
        t += step


# D phrygian-ish (D Eb F G A Bb C): 50=D3
D2, A2, D3 = 38, 45, 50
cut = CUTS

# 0 · the real photo: cold cluster + glitch boom, then a hard suck into the story
drone(0, cut[1] + 0.3, [D2, 39, A2], 0.5, warm=420, att=0.05, rel=0.3)
drone(0.2, cut[1], [74, 75, 81], 0.08, warm=2400, att=1.2, rel=0.1)  # high dissonant strings
boom(0.02, 1.0, f=30.9)
swell(cut[1], 1.4, 0.5)
boom(cut[1], 0.9)

# 1 · hook: dark drone, a slow pluck motif
drone(cut[1], L(2) + 0.3, [D2, A2], 0.5, warm=380, att=0.2)
pluck_line(cut[1] + 0.3, [62, None, 63, 62, None, 60, 58], 0.6, vel=0.22, bright=0.25)
boom(W(1, "شال"), 0.5)

# 2–3 · home, the girl: warm pad + music box, a soft pluck bass on an elastic 1.2 s pulse
drone(L(2) - 0.3, L(4), [D3, 53, 57], 0.2, warm=550, att=1.2)
mb = [74, 77, 76, 74, 72, 74, 69, None, 74, 77, 79, 77, 76, 74, None, 72, 74]
_mi = [0]


def _mbox(t, i, st):
    n = mb[_mi[0] % len(mb)]
    _mi[0] += 1
    if n is not None:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n), vel=0.15, r=dsp.rng(int(t * 31)), dur=2.0), -0.2), t)


grid(L(2) - 0.3, L(4) - 0.2, 0.62, _mbox)
grid(L(2) - 0.3, L(4) - 0.2, 1.24, lambda t, i, st: dsp.place(mus, I.pluck(m2f(38 if i % 2 == 0 else 45), vel=0.3, r=dsp.rng(int(t * 7)), dur=1.4, bright=0.2), t))
swell(L(4) - 0.2, 1.6, 0.3)

# 4–5 · the shrine: low drum on a 0.9 s grid, uneasy plucks
drone(L(4) - 0.2, L(6), [D2, A2, 51], 0.42, warm=450)
grid(L(4) - 0.2, L(6) - 0.1, 0.9, lambda t, i, st: drum(t, 0.32 if i == 0 else 0.18, f=m2f(26)))
pluck_line(L(4) + 0.3, [62, 63, None, 62, 60, None, 62, 63, 65, 63, None, 62, None, 60, 58, None, 57, 58, None, 62], 0.55, vel=0.18, bright=0.25)

# 6 · the accusation: hits, then near silence
boom(W(6, "داد"), 0.7)
boom(W(6, "آمریکاییه"), 1.0, f=32.7)
boom(W(6, "آتیش"), 0.85)
drone(L(6), L(7) - 0.15, [D2, 39, A2], 0.45, warm=600, att=0.3, rel=0.4)

# 7–8 · the crowd: a double-beat heartbeat locked to the cuts, speeding up shot by shot
hb0, hb1 = L(7) - 0.1, L(9) - 0.2
grid(hb0, hb1, lambda a: lerp_(1.05, 0.6, (a - hb0) / (hb1 - hb0)),
     lambda t, i, st: (drum(t, 0.55, f=m2f(26)), drum(t + min(0.24, st * 0.3), 0.4, f=m2f(26))))
drone(L(7) + 1.2, L(9), [D2, 39], 0.35, warm=300, att=3)
drone(L(8), L(9), [62, 63], 0.12, warm=1500, att=1.0)  # high cluster: dread

# 9 · the roof: tremolo string pad rising, cut on «افتاد»
fall = W(9, "افتاد")
trem = lambda tt: 0.55 + 0.45 * np.sin(2 * np.pi * 7 * tt)  # noqa: E731
drone(L(9) - 0.1, fall - 0.05, [D3, 51, 57, 63], 0.38, warm=1400, att=3.5, rel=0.08, trem=trem)
for i in range(6):
    drum(W(9, "چوب") + i * 0.42, 0.5 + i * 0.07, f=m2f(31), dur=1.2)
boom(fall, 1.0, f=30.9)

# 10 · aftermath (the car): low drone, sparse
drone(L(10) - 0.4, L(11), [D2, A2], 0.42, warm=320, att=1.5, rel=0.6)
pluck_line(L(10) + 1.0, [57, None, None, 58, None, None, 57], 0.7, vel=0.24, bright=0.25)

# 11–12 · the stoning: a driving frame-drum ostinato + low brass, tightening on each cut
c11 = cuts_in(L(11) - 0.3, L(13) + 0.1)  # [stoning, face, nobody stopped, scarves]
face, nobody, scarves = c11[1], c11[2], c11[3]
swell(c11[0], 1.0, 0.35)
boom(c11[0], 0.8)
grid(c11[0], face, 0.43, lambda t, i, st: (frame_drum(t, 0.55 if i % 4 == 0 else 0.32), (i % 2 == 1) and drum(t, 0.25, f=m2f(33), dur=0.5)))
drone(c11[0], face, [D2, 39], 0.45, warm=500, att=0.8, rel=0.2)
for i, n in enumerate([26, 27, 26, 25]):
    dsp.place(mus, I.brass(m2f(n), 1.1, vel=0.32, r=dsp.rng(300 + i), kind="tuba"), c11[0] + 0.4 + i * (face - c11[0] - 0.4) / 4)
stones_at = W(11, "سنگ")
boom(stones_at, 0.7)
# the face: everything drops to a slow, heavy heartbeat and a high whine
boom(face, 0.9, f=32.7)
drone(face, nobody, [74, 75], 0.1, warm=2600, att=0.4, rel=0.2)
drone(face, nobody, [D2], 0.35, warm=300, att=0.1, rel=0.2)
grid(face, nobody, 0.95, lambda t, i, st: (drum(t, 0.45, f=m2f(26)), drum(t + 0.22, 0.3, f=m2f(26))))
# «nobody stopped»: ostinato back, faster, then cut dead into black
swell(nobody, 0.6, 0.3)
grid(nobody, scarves - 0.2, 0.3, lambda t, i, st: frame_drum(t, 0.35 + 0.35 * (t - nobody) / (scarves - nobody)))
drone(nobody, scarves - 0.2, [D2, 39, A2, 51], 0.4, warm=900, att=0.5, rel=0.04, trem=trem)
boom(scarves - 0.2, 1.0, f=30.9)

# 13 · the fire: a choir-like swell from the black, a huge hit on «آتیشش»
firecut = cuts_in(L(13), L(14))[1] if len(cuts_in(L(13), L(14))) > 1 else W(13, "آتیشش")
drone(scarves, firecut + 0.2, [D2, 51, 57], 0.22, warm=1800, att=1.4, rel=0.1)
swell(firecut, 1.5, 0.55)
boom(firecut, 1.0, f=30.9)
drone(firecut, L(14) + 0.5, [D2, A2, 51, 56], 0.4, warm=900, att=0.05, rel=1.2)
drone(firecut + 0.3, L(14) + 0.5, [74, 75, 80], 0.1, warm=2600, att=1.0, rel=1.2)

# 14 · the phone, the father: broken music box over a low drone
drone(L(14), L(15), [D2, A2], 0.38, warm=320, att=1.0)
t = L(14) + 0.6
for n in [74, None, 77, 76, None, None, 74, None, 72]:
    if n is not None:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n) * 0.985, vel=0.13, r=dsp.rng(int(t * 31)), dur=2.4), 0.2), t)
    t += 0.55
boom(W(14, "پدرش"), 0.55)

# 15 · the truth: one held chord, a hit on «نزده»
drone(L(15) - 0.2, L(16), [D2, 50, 53, 57], 0.24, warm=520, att=1.0)
boom(W(15, "نزده"), 0.6)

# 16 · the funeral: lament pad, a slow procession drum on the cuts, and a ney-like line
drone(L(16) - 0.3, L(17) + 0.2, [D2, 50, 53, 58], 0.26, warm=560, att=2.0)
grid(L(16) - 0.3, L(17) - 0.1, 1.3, lambda t, i, st: drum(t, 0.3 if i == 0 else 0.2, f=m2f(26), dur=1.4))
ney(L(16) + 0.4, [62, 63, 65, 63, 62, None, 60, 62, 63, None, 62, 60, 58, 57], 0.55, vel=0.11)
boom(W(16, "کجا"), 0.7)

# 17 · end: drone, final hit on the last «جمله», the home music box returns over the real portrait
drone(L(17) - 0.2, TOTAL - 0.5, [D2, A2], 0.5, warm=380, att=0.8, rel=1.5)
boom(W(17, "جمله", 1), 1.0, f=32.7)
t = VO["total"] + 0.3
for n in [74, 77, 76, 74, None, 72, 74]:
    if n is not None and t < TOTAL - 0.6:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n), vel=0.15, r=dsp.rng(int(t * 37)), dur=2.4), -0.1), t)
    t += 0.45
# over the real footage: the ney lament once more, and a last low hit as her portrait appears
ney(VO["total"] + 3.4, [62, 63, 65, 63, 62, None, 60, 58, 57], 0.6, vel=0.1)
boom(VO["total"] + 6.0, 0.6)

# a soft sub tick under every cut that has no hit of its own
HITS = [0.02, cut[1], W(1, "شال"), W(6, "داد"), W(6, "آمریکاییه"), W(6, "آتیش"), fall, c11[0], stones_at, face, scarves - 0.2, firecut, W(14, "پدرش"), W(15, "نزده"), W(16, "کجا"), W(17, "جمله", 1)]
for c in CUTS[:-1]:
    if min(abs(c - h) for h in HITS) > 0.25:
        tick(c, 0.3)

# glue: a long dark room
ir = dsp.make_ir(3.2, 11, hf=1.6)
mus = mus + 0.32 * dsp.convolve_st(mus, ir)
mus = dsp.hp(mus, 28)
# leave room for the voice: dip the speech band
mus = dsp.peq(mus, 1800, -6, 0.8)
mus = dsp.peq(mus, 600, -3, 0.9)
mus[:, : dsp.ns(TOTAL)] *= 1
fo = dsp.ns(2.0)
end = dsp.ns(TOTAL)
mus[:, end - fo : end] *= dsp.ramp(fo)[::-1]
mus[:, end:] = 0
mus = mus[:, :end]
mus = dsp.norm_to(mus, -18, "integrated")
dsp.write_wav(os.path.join(OUT, "music.wav"), mus)
print("music", round(dsp.integrated(mus), 1), "LUFS", round(TOTAL, 2), "s")


# ── effects (each written at a healthy level; doc-mix scales them) ──
def save(name, x):
    x = dsp.st(x)
    x = x / (np.abs(x).max() + 1e-9) * 0.7
    dsp.write_wav(os.path.join(OUT, "sfx", name + ".wav"), x)


def crackle(dur, seed):
    rr = dsp.rng(seed)
    n = dsp.ns(dur)
    base = dsp.lp(dsp.colored(n, rr, -1.0), 900) * 0.4
    pops = np.zeros(n)
    for _ in range(int(dur * 22)):
        i = rr.integers(0, n - 400)
        pops[i : i + 300] += rr.uniform(0.3, 1.0) * np.exp(-np.arange(300) / rr.uniform(20, 70)) * rr.standard_normal(300)
    y = base + dsp.hp(pops, 900) * 0.8
    return dsp.fades(dsp.widen(y, rr, 9, 0.6), 0.3, 0.6)


save("fire", crackle(8.6, 1))
save("whoosh", S.whoosh(0.9, dsp.rng(2), peak=0.4, f_lo=250, f_hi=1800))
save("wind", dsp.fades(S.breeze(12.0, dsp.rng(3), level=1.0, gust=0.3, bright=600), 1.0, 2.0))

# crowd: many far voices babbling (formant synthesis), slowly swelling
CR = 42.0
crowd = np.zeros((2, dsp.ns(CR)))
for i in range(22):
    rr = dsp.rng(100 + i)
    v = S.babble(CR, rr, base=rr.uniform(95, 150), scale=rr.uniform(0.9, 1.1), rate=rr.uniform(3.5, 5.0), active=0.8)
    crowd += dsp.pan(v[: crowd.shape[1]] if v.ndim == 1 else v[0][: crowd.shape[1]], rr.uniform(-0.8, 0.8)) * rr.uniform(0.5, 1.0)
crowd *= np.interp(dsp.tt(CR), [0, 18, 26, 34, 42], [0.35, 1.0, 0.85, 1.0, 0.6])[None, : crowd.shape[1]]
crowd += 0.4 * dsp.convolve_st(crowd, dsp.make_ir(1.4, 5))
save("crowd", dsp.fades(crowd, 1.5, 1.5))

save("stick", np.concatenate([S.wood_crack(dsp.rng(5 + i)) for i in range(1)]))
save("thud", I.timpani(55, vel=1.0, r=dsp.rng(6), dur=1.0) + dsp.lp(dsp.rng(6).standard_normal(dsp.ns(1.0)), 300) * np.exp(-dsp.tt(1.0) / 0.05))

# car: engine drone with a doppler pass
n = dsp.ns(4.0)
tt = dsp.tt(4.0)
fpass = 2.0
fr = 55 * (1 + 0.12 * np.tanh((fpass - tt) * 2.5))
ph = np.cumsum(2 * np.pi * fr / SR)
eng = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.4 * dsp.lp(dsp.rng(8).standard_normal(n), 500)
amp = 1 / (0.3 + np.abs(tt - fpass))
pan_ = np.clip((fpass - tt) * 0.6, -1, 1)
car = np.stack([eng * amp * np.cos((pan_ + 1) * np.pi / 4), eng * amp * np.sin((pan_ + 1) * np.pi / 4)])
save("car", dsp.fades(dsp.lp(car, 1500), 0.3, 0.5))

# phone: vibration buzz pattern + a ringback tone
n = dsp.ns(4.0)
tt = dsp.tt(4.0)
gate = ((tt % 1.0) < 0.45).astype(float)
buzz = dsp.lp(np.sign(np.sin(2 * np.pi * 150 * tt)) * 0.6 + dsp.rng(9).standard_normal(n) * 0.2, 1200) * gate
ring = np.sin(2 * np.pi * 425 * tt) * (((tt - 0.5) % 2.0) < 1.0) * (tt > 0.5) * 0.35
save("phone", dsp.fades(buzz * 0.7 + ring, 0.01, 0.2))

# stones: a bed of rock hits (thuds on cloth + clacks on the riverbed), denser over time
def rock(rr, soft):
    n = dsp.ns(0.4)
    nz = rr.standard_normal(n)
    if soft:  # stone on a body: dull, low
        y = dsp.lp(nz, rr.uniform(250, 450)) * np.exp(-dsp.tt(0.4) / 0.035) * 2.2
    else:  # stone on stones: hard modal clack
        y = dsp.resbank(nz * np.exp(-dsp.tt(0.4) / 0.002), [(rr.uniform(1800, 3200), 25, 1.0), (rr.uniform(900, 1500), 18, 0.6)]) * 0.8
        y = dsp.hp(y, 600)
    return y


SD = 12.0
stones = np.zeros((2, dsp.ns(SD)))
rr = dsp.rng(44)
t = 0.2
while t < SD - 0.5:
    dsp.place(stones, dsp.pan(rock(rr, rr.uniform() < 0.55), rr.uniform(-0.7, 0.7)), t, rr.uniform(0.5, 1.0))
    t += rr.uniform(0.12, 0.45) * (1.3 - 0.6 * t / SD)
save("stones", dsp.fades(stones + 0.25 * dsp.convolve_st(stones, dsp.make_ir(0.8, 6)), 0.05, 0.8))

# fire roar: crackle + a low rumbling whoosh that swells
roar = crackle(6.0, 12) * 1.0
rum = dsp.lp(dsp.colored(dsp.ns(6.0), dsp.rng(13), -1.5), 260) * np.interp(dsp.tt(6.0), [0, 0.15, 1.2, 6.0], [0, 1.0, 0.6, 0.4]) * 3
save("roar", dsp.fades(dsp.st(rum) + roar, 0.01, 1.2))

# glitch: digital stutter burst for the real-photo intro
gl = np.zeros(dsp.ns(0.5))
rr = dsp.rng(15)
for i in range(7):
    a = dsp.ns(i * 0.06)
    seg = np.sign(np.sin(2 * np.pi * rr.uniform(200, 1800) * dsp.tt(0.04))) * 0.5 + rr.standard_normal(dsp.ns(0.04)) * 0.3
    gl[a : a + len(seg)] += seg[: len(gl) - a]
save("glitch", dsp.fades(dsp.bp(gl, 300, 6000), 0.002, 0.05))
print("sfx done")
