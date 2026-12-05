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
END_CARD = 3.2
TOTAL = VO["total"] + END_CARD
OUT = os.path.join(ROOT, "public/v01")
os.makedirs(os.path.join(OUT, "sfx"), exist_ok=True)


def W(line, text, nth=0, end=False):
    ws = [w for w in VO["words"] if w["line"] == line and text in w["w"]]
    return ws[nth]["e" if end else "s"]


def L(line):
    return next(s["start"] for s in VO["segs"] if s["n"] == line)


m2f = I.m2f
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


# D phrygian-ish (D Eb F G A Bb C): 50=D3
D2, A2, D3 = 38, 45, 50

# 1 · hook: dark drone + boom on the first word
drone(0, 8.2, [D2, A2], 0.55, warm=380, att=0.2)
boom(0.05, 1.0)
pluck_line(1.0, [62, None, 63, 62, None, 60, 58, None, 57], 0.62, vel=0.22, bright=0.25)
boom(W(1, "شال"), 0.55)

# 2–3 · home, the girl: warmer minor pad + music box (innocence)
drone(L(2) - 0.3, L(4), [D3, 53, 57], 0.2, warm=550, att=1.2)
t = L(2) + 0.4
for n in [74, 77, 76, 74, 72, 74, 69, None, 74, 77, 79, 77, 76, 74, None, 72, 74]:
    if n is not None:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n), vel=0.16, r=dsp.rng(int(t * 31)), dur=2.0), -0.2), t)
    t += 0.62

# 4–5 · the shrine: drone + uneasy plucks
drone(L(4) - 0.2, L(6) + 0.2, [D2, A2, 51], 0.42, warm=450)
pluck_line(L(4) + 0.3, [62, 63, None, 62, 60, None, 62, 63, 65, 63, None, 62, None, 60, 58, None, 57, 58, None, 62], 0.55, vel=0.2, bright=0.25)

# 6 · the accusation: hits, then silence
boom(W(6, "داد"), 0.7)
boom(W(6, "آمریکاییه"), 1.0, f=32.7)
boom(W(6, "آتیش"), 0.85)
drone(L(6), L(7) - 0.15, [D2, 39, A2], 0.45, warm=600, att=0.3, rel=0.4)

# 7–8 · the crowd: a heartbeat that speeds up
t, gap = W(7, "دقیقه") - 0.3, 1.05
hb_end = L(9) - 0.2
while t < hb_end:
    dsp.place(mus, I.timpani(m2f(26), vel=0.55, r=dsp.rng(int(t * 50)), dur=0.9), t)
    dsp.place(mus, I.timpani(m2f(26), vel=0.4, r=dsp.rng(int(t * 51)), dur=0.9), t + 0.24)
    t += gap
    gap = max(0.62, gap * 0.965)
drone(L(7) + 1.2, L(9), [D2, 39], 0.35, warm=300, att=3)
drone(L(8), L(9), [62, 63], 0.12, warm=1500, att=1.0)  # high cluster: dread

# 9 · the roof: tremolo string pad rising, cut on «افتاد»
fall = W(9, "افتاد")
trem = lambda tt: 0.55 + 0.45 * np.sin(2 * np.pi * 7 * tt)  # noqa: E731
drone(L(9) - 0.1, fall - 0.05, [D3, 51, 57, 63], 0.38, warm=1400, att=3.5, rel=0.08, trem=trem)
for i in range(6):
    tt_ = W(9, "چوب") + i * 0.42
    dsp.place(mus, I.timpani(m2f(31), vel=0.5 + i * 0.07, r=dsp.rng(900 + i), dur=1.2), tt_)
boom(fall, 1.0, f=30.9)

# 10–11 · aftermath: low drone, sparse
drone(L(10) - 0.4, L(12), [D2, A2], 0.42, warm=320, att=1.5)
pluck_line(L(10) + 1.0, [57, None, None, 58, None, None, 57, None, None, None, 55, None, None, 57], 0.7, vel=0.26, bright=0.25)
boom(W(11, "پدرش"), 0.5)

# 12 · the truth: one held chord, a hit on «نزده»
drone(L(12) - 0.2, L(13), [D2, 50, 53, 57], 0.24, warm=520, att=1.0)
boom(W(12, "نزده"), 0.5)

# 13 · the funeral: mournful pad + pluck melody
drone(L(13) - 0.3, L(14) + 0.2, [D2, 50, 53, 58], 0.26, warm=560, att=2.0)
pluck_line(L(13) + 0.5, [62, 63, 65, 63, 62, None, 60, 62, 63, None, 62, 60, 58, 57], 0.55, vel=0.2, bright=0.25)
boom(W(13, "کجا"), 0.7)

# 14 · end: drone, final hit on the last «جمله», ring out over the end card
drone(L(14) - 0.2, TOTAL - 0.5, [D2, A2], 0.5, warm=380, att=0.8, rel=1.5)
boom(W(14, "جمله", 1), 1.0, f=32.7)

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
crowd = np.zeros((2, dsp.ns(19.0)))
for i in range(22):
    rr = dsp.rng(100 + i)
    v = S.babble(19.0, rr, base=rr.uniform(95, 150), scale=rr.uniform(0.9, 1.1), rate=rr.uniform(3.5, 5.0), active=0.8)
    crowd += dsp.pan(v[: crowd.shape[1]] if v.ndim == 1 else v[0][: crowd.shape[1]], rr.uniform(-0.8, 0.8)) * rr.uniform(0.5, 1.0)
crowd *= np.linspace(0.35, 1.0, crowd.shape[1])[None, :]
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
print("sfx done")
