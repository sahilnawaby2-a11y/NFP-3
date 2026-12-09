"""Score v2 for videos/01 (Farkhunda): sad + dread, a chord change and a hit on every picture cut. Original, code-made (no samples).
Run: python3 videos/01/score2.py   → public/v01/music2.wav (effects come from sound.py)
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



# ═════════════ score v2 ═════════════
D2, A2, D3 = 38, 45, 50
cut = CUTS
SHOTS = list(zip(CUTS[:-1], CUTS[1:]))
fall = W(9, "افتاد")
c11 = cuts_in(L(11) - 0.3, L(13) + 0.1)  # stoning, face, nobody stopped, scarves
face, nobody, scarves = c11[1], c11[2], c11[3]
firecut = cuts_in(L(13), L(14))[1]
stones_at = W(11, "سنگ")
trem = lambda tt: 0.55 + 0.45 * np.sin(2 * np.pi * 7 * tt)  # noqa: E731

# chords: [bass, voicing…]
CH = {
    "Dm": [38, 50, 53, 57, 62],
    "Bb": [34, 46, 50, 53, 58],
    "Gm": [31, 43, 50, 55, 58],
    "A": [33, 45, 49, 52, 57],
    "Eb": [39, 51, 55, 58, 63],
    "Dmb9": [38, 50, 53, 57, 63],  # D minor with a flat ninth: the dread chord
    "C#o": [37, 49, 52, 55, 61],
}
PROG = {
    "sad": ["Dm", "Bb", "Gm", "A"],
    "dread": ["Dm", "Eb", "Dmb9", "Eb"],
    "dark": ["Dm", "Bb", "Eb", "C#o"],
}


def section(t):
    for name, end in [
        ("intro", cut[1] - 0.01),
        ("hook", L(2) - 0.4),
        ("home", L(4) - 0.3),
        ("shrine", L(6) - 0.25),
        ("accuse", L(7) - 0.25),
        ("crowd", L(9) - 0.3),
        ("roof", fall),
        ("after", c11[0] - 0.01),
        ("stone", face - 0.01),
        ("face", nobody - 0.01),
        ("nobody", scarves - 0.25),
        ("black", firecut - 0.01),
        ("fire", L(14) - 0.3),
        ("phone", L(15) - 0.3),
        ("truth", L(16) - 0.4),
        ("funeral", L(17) - 0.3),
    ]:
        if t < end:
            return name
    return "end"


# section: (progression, arpeggio beat (0 = none), arp vel, pad vel, cut-hit vel)
CFG = {
    "hook": ("dread", 0.5, 0.2, 0.12, 0.55),
    "home": ("sad", 0.55, 0.22, 0.15, 0.4),
    "shrine": ("dread", 0.45, 0.22, 0.15, 0.5),
    "crowd": ("dread", 0, 0, 0.17, 0.55),
    "after": ("sad", 0.7, 0.2, 0.13, 0.4),
    "stone": ("dark", 0.215, 0.16, 0.17, 0.65),
    "face": ("sad", 0.6, 0.16, 0.13, 0.55),
    "nobody": ("dread", 0.15, 0.15, 0.18, 0.65),
    "fire": ("dark", 0, 0, 0.22, 0.6),
    "phone": ("sad", 0, 0, 0.13, 0.35),
    "truth": ("sad", 0, 0, 0.15, 0.45),
    "funeral": ("sad", 0.55, 0.22, 0.17, 0.45),
    "end": ("sad", 0.5, 0.25, 0.2, 0.5),
}
ARP = [1, 2, 3, 4, 3, 2]


def metal(t0, t1, vel, base=523.0, seed=1):
    """bowed metal: noise through ringing modes, slow swell (dread)"""
    d = t1 - t0
    rr = dsp.rng(seed)
    nz = rr.standard_normal(dsp.ns(d))
    modes = [(base * k_, 160, g) for k_, g in [(1, 1.0), (2.57, 0.6), (4.21, 0.4), (6.83, 0.25)]]
    y = dsp.resbank(nz, modes) * 0.05
    env = np.interp(dsp.tt(d), [0, d * 0.45, d], [0, 1, 0])
    dsp.place(mus, dsp.widen(y * env, rr, 13, 0.7), t0, vel)


HIT_T = []


def cut_hit(t, vel, root):
    HIT_T.append(t)
    tick(t, vel * 1.3)
    drum(t, vel * 1.0, f=m2f(root if root >= 33 else root + 12), dur=1.4)
    nz = dsp.rng(int(t * 19)).standard_normal(dsp.ns(0.25))
    imp = dsp.lp(nz * np.exp(-dsp.tt(0.25) / 0.035), 2600) * 0.9 + dsp.hp(nz * np.exp(-dsp.tt(0.25) / 0.008), 4000) * 0.25
    dsp.place(mus, dsp.widen(imp, dsp.rng(int(t)), 7, 0.5), t, vel)
    dsp.place(mus, I.pluck(m2f(root), vel=vel * 0.55, r=dsp.rng(int(t * 17)), dur=2.2, bright=0.15, pos=0.2), t)


def arp(a, b, ch, beat, vel):
    def note(t, i, st):
        if i == 0:
            return  # the downbeat is the cut hit
        n = ch[ARP[i % len(ARP)]]
        acc = 1.25 if i % len(ARP) == 0 else 1.0
        p = I.pluck(m2f(n), vel=vel * acc, r=dsp.rng(int(t * 97)), dur=1.5, bright=0.3, pos=0.14)
        dsp.place(mus, dsp.pan(p, 0.25 if i % 2 else -0.25), t)

    pulse(a, b, beat, note)


# ── the per-shot layer: every cut changes the chord and lands a hit ──
chord_i = {}
prev = None
for a, b in SHOTS:
    s = section(a + 0.02)
    cfg = CFG.get(s)
    if s != prev and s not in ("intro", "accuse", "roof", "black") and a > 1:
        swell(a, 0.9, 0.3)  # a breath in before every new section
    prev = s
    if not cfg:
        continue
    prog, beat, av, pv, hv = cfg
    k_ = chord_i.get(s, 0)
    chord_i[s] = k_ + 1
    ch = CH[PROG[prog][k_ % 4]]
    drone(a, min(b + 0.3, TOTAL - 0.3), [n + 12 for n in ch[1:4]], pv, warm=1500 if prog != "sad" else 1000, att=0.12, rel=0.45)
    drone(a, min(b + 0.3, TOTAL - 0.3), [ch[0] + 12], pv * 1.4, warm=300, att=0.05, rel=0.4)
    cut_hit(a, hv, ch[0])
    if beat:
        a0 = max(a, VO["total"] - 0.1) if s == "end" else a  # the last line («one sentence was enough») stays bare
        if b - a0 > 0.4:
            arp(a0, b, ch, beat, av)

# ── story events on top ──
# 0 · the real photo: cold cluster + glitch boom, sucked into the story
drone(0, cut[1] + 0.3, [D2, 39, A2], 0.5, warm=420, att=0.05, rel=0.3)
drone(0.2, cut[1], [74, 75, 81], 0.1, warm=2600, att=1.0, rel=0.1)
boom(0.02, 1.0, f=30.9)
swell(cut[1], 1.4, 0.55)
boom(cut[1], 1.0)
boom(W(1, "شال"), 0.55)

# 2–3 · home: the music box melody (innocence)
mb = [74, 77, 76, 74, 72, 74, 69, None, 74, 77, 79, 77, 76, 74, None, 72, 74]
_mi = [0]


def _mbox(t, i, st):
    n = mb[_mi[0] % len(mb)]
    _mi[0] += 1
    if n is not None:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n), vel=0.15, r=dsp.rng(int(t * 31)), dur=2.0), -0.2), t)


grid(L(2) - 0.3, L(4) - 0.3, 0.55, _mbox)

# 4–5 · the shrine: a bowed-metal whine under the dread chords
metal(L(4), L(6), 0.5, base=587.0, seed=4)

# 6 · the accusation: three hits, then a held dread chord and nothing else
boom(W(6, "داد"), 0.8)
boom(W(6, "آمریکاییه"), 1.0, f=32.7)
boom(W(6, "آتیش"), 0.9)
drone(L(6), L(7) - 0.15, [D2, 39, A2], 0.5, warm=600, att=0.3, rel=0.4)
drone(L(6) + 0.5, L(7) - 0.15, [74, 75], 0.1, warm=2600, att=1.5, rel=0.2)

# 7–8 · the crowd: a heartbeat locked to the cuts, speeding up shot by shot
hb0, hb1 = L(7) - 0.1, L(9) - 0.2
grid(hb0, hb1, lambda a_: lerp_(1.0, 0.55, (a_ - hb0) / (hb1 - hb0)),
     lambda t, i, st: (drum(t, 0.6, f=m2f(26)), drum(t + min(0.24, st * 0.3), 0.45, f=m2f(26))))
metal(L(8), L(9), 0.55, base=622.0, seed=8)

# 9 · the roof: tremolo strings rising, stick blows, the fall
drone(L(9) - 0.1, fall - 0.05, [D3, 51, 57, 63], 0.42, warm=1500, att=3.5, rel=0.08, trem=trem)
for i in range(6):
    drum(W(9, "چوب") + i * 0.42, 0.55 + i * 0.07, f=m2f(31), dur=1.2)
boom(fall, 1.0, f=30.9)

# 11–12 · the stoning: frame-drum ostinato under the double-time arpeggio
boom(c11[0], 0.9)
grid(c11[0], face, 0.43, lambda t, i, st: (frame_drum(t, 0.6 if i % 4 == 0 else 0.35), (i % 2 == 1) and drum(t, 0.28, f=m2f(33), dur=0.5)))
for i, n in enumerate([26, 27, 26, 25]):
    dsp.place(mus, I.brass(m2f(n), 1.1, vel=0.34, r=dsp.rng(300 + i), kind="tuba"), c11[0] + 0.4 + i * (face - c11[0] - 0.4) / 4)
boom(stones_at, 0.75)
# her face: a slow heartbeat, a high whine, the sad chords
boom(face, 0.9, f=32.7)
drone(face, nobody, [74, 75], 0.1, warm=2600, att=0.4, rel=0.2)
grid(face, nobody, 0.95, lambda t, i, st: (drum(t, 0.42, f=m2f(26)), drum(t + 0.22, 0.27, f=m2f(26))))
# «nobody stopped»: drums back, accelerating, cut dead into black
grid(nobody, scarves - 0.2, 0.3, lambda t, i, st: frame_drum(t, 0.35 + 0.4 * (t - nobody) / (scarves - nobody)))
drone(nobody, scarves - 0.2, [D2, 39, A2, 51], 0.42, warm=900, att=0.5, rel=0.04, trem=trem)
boom(scarves - 0.2, 1.0, f=30.9)

# 13 · the fire: a choir-like swell out of the black, the biggest hit of the film
drone(scarves, firecut + 0.2, [D2, 51, 57], 0.24, warm=1800, att=1.4, rel=0.1)
swell(firecut, 1.6, 0.6)
boom(firecut, 1.0, f=30.9)
drone(firecut + 0.3, L(14) + 0.5, [74, 75, 80], 0.12, warm=2600, att=1.0, rel=1.2)
metal(firecut, L(14) + 0.6, 0.7, base=466.0, seed=13)

# 14 · the phone, the father: a broken music box
t = L(14) + 0.6
for n in [74, None, 77, 76, None, None, 74, None, 72]:
    if n is not None:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n) * 0.985, vel=0.14, r=dsp.rng(int(t * 31)), dur=2.4), 0.2), t)
    t += 0.55
boom(W(14, "پدرش"), 0.6)

# 15 · the truth
boom(W(15, "نزده"), 0.7)

# 16 · the funeral: the ney lament over the sad arpeggio, a slow procession drum
ney(L(16) + 0.4, [62, 63, 65, 63, 62, None, 60, 62, 63, None, 62, 60, 58, 57], 0.55, vel=0.12)
boom(W(16, "کجا"), 0.75)

# 17 · end + real footage: last hit, the home music box returns, the ney once more
boom(W(17, "جمله", 1), 1.0, f=32.7)
t = VO["total"] + 0.3
for n in [74, 77, 76, 74, None, 72, 74]:
    if n is not None and t < TOTAL - 0.6:
        dsp.place(mus, dsp.pan(I.musicbox(m2f(n), vel=0.16, r=dsp.rng(int(t * 37)), dur=2.4), -0.1), t)
    t += 0.45
ney(VO["total"] + 3.4, [62, 63, 65, 63, 62, None, 60, 58, 57], 0.6, vel=0.11)
boom(VO["total"] + 6.0, 0.6)
metal(VO["total"], TOTAL - 0.5, 0.45, base=587.0, seed=17)

# glue: a long dark room
ir = dsp.make_ir(3.0, 11, hf=1.6)
mus = mus + 0.3 * dsp.convolve_st(mus, ir)
# a short breath before every cut so the hit lands on silence (trailer trick)
g = np.ones(mus.shape[1])
for c in HIT_T:
    a_, b_ = dsp.ns(max(0, c - 0.16)), dsp.ns(c - 0.01)
    if b_ > a_:
        g[a_:b_] = np.minimum(g[a_:b_], np.interp(np.arange(a_, b_), [a_, a_ + (b_ - a_) * 0.4, b_], [1.0, 0.4, 0.4]))
mus = mus * g[None, :]
mus = dsp.hp(mus, 28)
# leave room for the voice: dip the speech band
mus = dsp.peq(mus, 1800, -6, 0.8)
mus = dsp.peq(mus, 600, -3, 0.9)
fo = dsp.ns(2.0)
end = dsp.ns(TOTAL)
mus[:, end - fo : end] *= dsp.ramp(fo)[::-1]
mus = mus[:, :end]
mus = dsp.norm_to(mus, -18, "integrated")
dsp.write_wav(os.path.join(OUT, "music2.wav"), mus)
print("music2", round(dsp.integrated(mus), 1), "LUFS", round(TOTAL, 2), "s")
