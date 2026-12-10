"""Score v3 for videos/01 (Farkhunda): a dhol horror groove. Original, code-made (no samples).
Measured from the user's dhol reference (numbers only, nothing copied): a steady drum cycle of ~0.9 s in threes
(dum on 1, sticks every 0.3 s), punchy low hits with silence between, energy where phones play (60 Hz + 250–500 Hz).
This score: a synthesized dhol (dum = bass head, tak = stick side) on an elastic grid that puts every picture cut
on a downbeat, a reedy shawm line in D Hijaz with slides and quarter-tone bends (the "strange" colour), drones.
Run: python3 videos/01/score3.py → public/v01/music3.wav + music3-drums.wav + music3-mel.wav (same gain)."""
import json
import os
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/video-boost/audio"))
import dsp  # noqa: E402
import instruments as I  # noqa: E402

SR = dsp.SR
TAU = 2 * np.pi
VO = json.load(open(os.path.join(ROOT, "src/v01/vo.json")))
END_CARD = 9.2
TOTAL = VO["total"] + END_CARD
OUT = os.path.join(ROOT, "public/v01")


def W(line, text, nth=0):
    return [w for w in VO["words"] if w["line"] == line and text in w["w"]][nth]["s"]


def L(line):
    return next(s["start"] for s in VO["segs"] if s["n"] == line)


m2f = I.m2f
N = dsp.ns(TOTAL + 1)
drums = np.zeros((2, N))
mel = np.zeros((2, N))
CUTS = json.load(open(os.path.join(ROOT, "videos/01/cuts.json"))) + [TOTAL]
SHOTS = list(zip(CUTS[:-1], CUTS[1:]))
HR = dsp.rng(99)  # humanize


# ═════════════ instruments ═════════════
def dum(vel, seed, tune=1.0, dur=0.75):
    """dhol bass head: big membrane with a pitch drop, beater thump, saturated so phones hear its harmonics"""
    r = dsp.rng(seed)
    t = dsp.tt(dur)
    f0 = 66.0 * tune * (1 + 0.55 * vel * np.exp(-t / 0.022))
    ph = dsp.phase(f0)
    body = (np.exp(-t / 0.30) * np.sin(ph) + 0.5 * np.exp(-t / 0.13) * np.sin(1.59 * ph + 1)
            + 0.3 * np.exp(-t / 0.08) * np.sin(2.14 * ph + 2) + 0.18 * np.exp(-t / 0.05) * np.sin(2.65 * ph + 0.4))
    nz = r.standard_normal(len(t))
    thump = dsp.lp(nz, 700) * np.exp(-t / 0.012) * 0.9
    click = dsp.bp(nz, 1200, 4000) * np.exp(-t / 0.0025) * 0.35
    y = body + thump
    y = np.tanh(2.2 * y) / np.tanh(2.2) + click
    return dsp.fades(y * vel, 0.0005, 0.05)


def tak(vel, seed, tune=1.0):
    """dhol treble side, thin stick: tight high head + stick crack + a little shell"""
    r = dsp.rng(seed)
    t = dsp.tt(0.28)
    f0 = 395.0 * tune * (1 + 0.08 * np.exp(-t / 0.004))
    ph = dsp.phase(f0)
    body = (np.exp(-t / 0.055) * np.sin(ph) + 0.6 * np.exp(-t / 0.032) * np.sin(1.59 * ph + 1)
            + 0.4 * np.exp(-t / 0.022) * np.sin(2.14 * ph + 2) + 0.25 * np.exp(-t / 0.016) * np.sin(2.3 * ph + 0.7))
    nz = r.standard_normal(len(t))
    crack = dsp.bp(nz, 1800, 7500) * np.exp(-t / 0.0045)
    shell = dsp.bp(nz, 700, 2600) * np.exp(-t / 0.035) * 0.18
    y = 0.65 * body + 0.95 * crack * (0.6 + 0.4 * vel) + shell
    return dsp.fades(y * vel, 0.0003, 0.03)


def shawm(f, dur, vel, seed, prev=None, bend=0.0, rel=0.09, vib_depth=26.0):
    """reedy double-reed lead (zurna-like): odd-heavy harmonics, nasal formants, slide from the previous note,
    vibrato that grows on long notes, optional quarter-tone bend (cents) in the middle of the note"""
    r = dsp.rng(seed)
    n = dsp.ns(dur + rel)
    t = np.arange(n) / SR
    cents = -35 * np.exp(-t / 0.03)
    if prev:
        cents = 1200 * np.log2(prev / f) * np.exp(-t / 0.035)
    vib = vib_depth * np.clip((t - 0.16) / 0.35, 0, 1) * np.sin(TAU * 5.8 * t + r.uniform(0, TAU))
    if bend:
        cents = cents + bend * np.sin(np.pi * np.clip((t - dur * 0.35) / max(dur * 0.5, 0.05), 0, 1)) ** 2
    cents = cents + vib + 4 * dsp.smooth_noise(n, r, 3.0)
    ph = dsp.phase(f * 2 ** (cents / 1200))
    K = int(min(24, 7000 / f))
    y = np.zeros(n)
    for k in range(1, K + 1):
        a = (1.0 if k % 2 else 0.55) / k ** 0.85
        y += a * np.sin(k * ph + r.uniform(0, TAU))
    y = dsp.peq(y, 1250, 6, 1.4)
    y = dsp.peq(y, 2700, 4, 1.6)
    y = dsp.hp(dsp.lp(y, 6500), 220)
    y = np.tanh(1.6 * y / (np.abs(y).max() + 1e-9))
    breath = dsp.bp(r.standard_normal(n), 1500, 5000) * 0.04
    env = np.ones(n)
    a_ = dsp.ns(0.03)
    env[:a_] = dsp.ramp(a_)
    d = dsp.ns(dur)
    env[d:] *= dsp.ramp(n - d)[::-1]
    return (y + breath) * env * vel


def lead(t, f, dur, vel, seed, prev=None, bend=0.0):
    """shawm + a ghost an octave up and 17 cents flat (the uncanny part) + a soft octave below"""
    x = shawm(f, dur, vel, seed, prev, bend)
    hi = shawm(f * 2 * 2 ** (-17 / 1200), dur, vel * 0.2, seed + 1, prev and prev * 2, bend)
    lo = shawm(f / 2, dur, vel * 0.28, seed + 2, prev and prev / 2, bend, vib_depth=12)
    dsp.place(mel, dsp.pan(x, -0.12), t)
    dsp.place(mel, dsp.pan(hi, 0.45), t + 0.012)
    dsp.place(mel, dsp.pan(lo, 0.1), t)


def santur(t, n, vel):
    """hammered strings: two detuned courses"""
    s = int(t * 1000)
    x = I.pluck(m2f(n), vel=vel, r=dsp.rng(s), dur=1.4, bright=0.85, pos=0.08)
    y = I.pluck(m2f(n + 0.04), vel=vel * 0.8, r=dsp.rng(s + 1), dur=1.4, bright=0.85, pos=0.09)
    dsp.place(mel, dsp.pan(x, -0.3), t)
    dsp.place(mel, dsp.pan(y, 0.3), t + 0.004)


def drone(t0, t1, notes, vel, warm=700, att=1.0, rel=1.2, trem=None):
    x = I.pad([m2f(n) for n in notes], t1 - t0, vel=vel, r=dsp.rng(int(t0 * 10)), att=att, rel=rel, warm=warm, detune=10, trem=trem)
    dsp.place(mel, x, t0)


def boom(t, vel=1.0, f=55.0):
    """cinematic impact under a big hit (kept above 40 Hz: phones can't play lower, it only eats loudness)"""
    x = I.timpani(f, vel=vel, r=dsp.rng(int(t * 100)), dur=2.5)
    x = np.tanh(1.5 * x) / np.tanh(1.5)
    nz = dsp.rng(int(t * 19)).standard_normal(dsp.ns(0.3))
    imp = dsp.lp(nz * np.exp(-dsp.tt(0.3) / 0.04), 2400) * 0.7
    dsp.place(drums, dsp.lp(x, 1200), t, vel * 0.9)
    dsp.place(drums, dsp.widen(imp, dsp.rng(int(t)), 7, 0.5), t, vel)


def crash(t, vel=0.5):
    dsp.place(drums, dsp.widen(I.cymbal(vel, dsp.rng(int(t * 7)), dur=2.6, bright=0.8), dsp.rng(int(t * 3)), 11, 0.7), t)


def swell(t, dur=1.2, vel=0.35):
    x = I.cymbal(vel, dsp.rng(int(t * 13)), dur=dur + 0.4, bright=0.7)[: dsp.ns(dur)][::-1]
    x = x * np.linspace(0, 1, len(x)) ** 2
    dsp.place(mel, dsp.widen(x, dsp.rng(int(t)), 9, 0.6), t - dur)


def metal(t0, t1, vel, base=523.0, seed=1):
    d = t1 - t0
    rr = dsp.rng(seed)
    y = dsp.resbank(rr.standard_normal(dsp.ns(d)), [(base * k_, 160, g) for k_, g in [(1, 1.0), (2.57, 0.6), (4.21, 0.4), (6.83, 0.25)]]) * 0.05
    env = np.interp(dsp.tt(d), [0, d * 0.45, d], [0, 1, 0])
    dsp.place(mel, dsp.widen(y * env, rr, 13, 0.7), t0, vel)


# ── drum strokes ──
def D(t, v, tune=1.0):
    dsp.place(drums, dum(v, int(t * 1000) + 1, tune), t + HR.normal(0, 0.003))


def T(t, v):
    dsp.place(drums, dsp.pan(tak(v, int(t * 1000) + 2, HR.uniform(0.98, 1.02)), 0.18), t + HR.normal(0, 0.003))


def stroke(c, t, st, g):
    h = HR.uniform(0.92, 1.06) * g
    if c == "X":
        D(t, 1.0 * h)
        T(t, 0.75 * h)
    elif c == "D":
        D(t, 0.9 * h)
    elif c == "d":
        D(t, 0.55 * h, 1.04)
    elif c == "T":
        T(t, 1.0 * h)
    elif c == "t":
        T(t, 0.7 * h)
    elif c == "k":
        T(t, 0.33 * h)
    elif c == "2":
        T(t, 0.35 * h)
        T(t + st / 2, 0.5 * h)
    elif c == "r":
        for j in range(3):
            T(t + j * st / 3, (0.35 + 0.2 * j) * h)


# patterns per half cycle (3 steps ≈ 0.15 s): [even half, odd half, every 4th half, the half before a cut]
PAT = {
    1: ["Dd.", "..k", "Dd.", "..k"],          # heartbeat
    2: ["X.t", "dkt", "X.t", "tkT"],          # groove
    3: ["X2t", "dtT", "X.X", "rrT"],          # full
    "proc": ["D..", "...", "D..", "..t"],     # funeral procession: one heavy dum per cycle
}
GAIN = {1: 0.7, 2: 0.85, 3: 1.0, "proc": 0.95}

# ═════════════ the story map ═════════════
fall = W(9, "افتاد")
c11 = [c for c in CUTS if L(11) - 0.3 <= c < L(13) + 0.1]
face, nobody, scarves = c11[1], c11[2], c11[3]
firecut = [c for c in CUTS if L(13) <= c < L(14)][1]
REAL = VO["total"]
SECT = [  # (name, end, drum level, melody)
    ("intro", CUTS[1] - 0.01, 0, None),
    ("hook", L(2) - 0.4, 2, "M"),
    ("home", L(4) - 0.3, 1, "S"),
    ("shrine", L(6) - 0.25, 2, "A"),
    ("accuse", L(7) - 0.25, 0, None),
    ("crowd", L(9) - 0.3, 3, "MA"),
    ("roof", fall, 2, None),
    ("after", c11[0] - 0.01, 1, "Lm"),
    ("stone", face - 0.01, 3, "H"),
    ("face", nobody - 0.01, 1, None),
    ("nobody", scarves - 0.25, 0, None),
    ("black", firecut - 0.01, 0, None),
    ("fire", L(14) - 0.3, 3, "HM"),
    ("phone", L(15) - 0.3, 0, None),
    ("truth", L(16) - 0.4, 2, "S"),
    ("funeral", L(17) - 0.3, "proc", "Lm"),
    ("lastline", REAL - 0.05, 0, None),
    ("real", TOTAL + 1, 3, "MA"),
]


def section(t):
    for s in SECT:
        if t < s[1]:
            return s
    return SECT[-1]


# ── the elastic grid: every shot gets a whole number of half cycles, so each cut lands on a downbeat ──
STEPS = {}  # section name -> [(t, step)]
for a, b in SHOTS:
    name, _, lvl, _ = section(a + 0.02)
    nh = max(1, round((b - a) / 0.45))
    st = (b - a) / (nh * 3)
    for h in range(nh):
        for k in range(3):
            STEPS.setdefault(name, []).append((a + (h * 3 + k) * st, st))
    if lvl == 0:
        continue
    pat, g = PAT[lvl], GAIN[lvl]
    for h in range(nh):
        last = h == nh - 1 and nh > 1
        p = pat[3] if last else (pat[2] if h % 4 == 2 else pat[h % 2])
        for k, c in enumerate(p):
            stroke(c, a + (h * 3 + k) * st, st, g)
    # the cut itself: a heavier dum + impact
    D(a, 1.1 * g)
    boom(a, 0.35 * g, f=m2f(33))

# section changes: crash on the way in to a loud part, a breath (reverse cymbal) before it
prev = None
for a, b in SHOTS:
    name, _, lvl, _ = section(a + 0.02)
    if name != prev and lvl in (2, 3) and a > 1:
        crash(a, 0.42 if lvl == 3 else 0.3)
        swell(a, 1.0, 0.32)
    prev = name

# ═════════════ melody (D Hijaz: D Eb F# G A Bb C) ═════════════
_ = None
MOT = {  # (midi, steps, bend cents)
    "M": [(74, 2), (75, 1), (78, 3), (_, 1), (79, 1), (78, 1), (75, 1), (74, 6, -45), (_, 2), (72, 1), (70, 1), (69, 2), (70, 1), (72, 1)],
    "A": [(81, 3), (82, 1), (81, 1), (79, 1), (78, 2), (79, 1), (78, 1), (75, 2), (74, 6, 50), (_, 6)],
    "H": [(86, 6, -50), (87, 2), (86, 1), (84, 1), (82, 2), (81, 6, 40), (_, 6)],
    "Lm": [(62, 4), (63, 2), (66, 4, -40), (63, 2), (62, 6), (_, 2), (60, 2), (62, 2)],
}
SANT = [62, 66, 69, 74, 69, 66, 63, 67, 70, 75, 70, 67]
MVEL = {"hook": 0.2, "shrine": 0.2, "crowd": 0.24, "after": 0.17, "stone": 0.22, "fire": 0.25, "funeral": 0.18, "real": 0.27}


def play_line(name, kinds):
    steps = STEPS.get(name, [])
    i, mi, prevf, seed = 0, 0, None, 500 + len(name) * 31
    seq = MOT[kinds] if kinds in MOT else MOT[kinds[0]] + MOT[kinds[1:]]
    while i < len(steps):
        note = seq[mi % len(seq)]
        n, ln = note[0], note[1]
        bend = note[2] if len(note) > 2 else 0.0
        j = min(i + ln, len(steps))
        if n is not None and j > i:
            t0 = steps[i][0]
            dur = steps[j - 1][0] + steps[j - 1][1] - t0
            f = m2f(n)
            lead(t0, f, dur * 0.97, MVEL.get(name, 0.2), seed + mi, prevf, bend)
            prevf = f
        else:
            prevf = None
        i, mi = j, mi + 1


for name, _, lvl, m in SECT:
    if m in ("S",):
        for k, (t, st) in enumerate(STEPS.get(name, [])):
            santur(t, SANT[k % len(SANT)], 0.2 if k % 6 == 0 else 0.13)
    elif m:
        play_line(name, m)

# ═════════════ drones and story events ═════════════
trem = lambda tt: 0.55 + 0.45 * np.sin(2 * np.pi * 6.7 * tt)  # noqa: E731
sec_start = {}
for a, b in SHOTS:
    sec_start.setdefault(section(a + 0.02)[0], a)
bounds = [(n, sec_start[n], e) for n, e, _, _ in SECT if n in sec_start]
for n, a, e in bounds:
    e = min(e, TOTAL - 0.2)
    dread = n in ("hook", "shrine", "crowd", "stone", "fire", "nobody", "real")
    drone(a, e + 0.2, [50, 57] if not dread else [50, 51, 57], 0.16, warm=900, att=0.4, rel=0.6)
    drone(a, e + 0.2, [38], 0.2, warm=260, att=0.2, rel=0.5)

# 0 · the real photo: a cold cluster, one long strange note, sucked into the groove at the first cut
drone(0, CUTS[1] + 0.2, [62, 63, 69], 0.22, warm=1400, att=0.05, rel=0.3)
boom(0.02, 0.9)
lead(0.45, m2f(74), 2.6, 0.2, 9, None, 50)
swell(CUTS[1], 1.4, 0.5)
boom(CUTS[1], 1.0)

# 6 · the accusation: the drum stops; three blows on the words, a trembling chord, a stick roll back into the crowd
for wd, v in [("داد", 0.85), ("آمریکاییه", 1.0), ("آتیش", 0.95)]:
    tw = W(6, wd)
    D(tw, 1.15 * v)
    T(tw, 0.9 * v)
    boom(tw, 0.8 * v)
drone(L(6), L(7) - 0.1, [50, 51, 57, 63], 0.3, warm=1600, att=0.3, rel=0.2, trem=trem)
lead(L(6) + 0.6, m2f(86), L(7) - L(6) - 1.6, 0.14, 66, None, -50)
r0, r1 = L(7) - 1.6, [c for c in CUTS if c >= L(7) - 0.3][0]
k = 0
while r0 + k * 0.075 < r1 - 0.03:
    T(r0 + k * 0.075, 0.25 + 0.6 * (k * 0.075) / (r1 - r0))
    k += 1

# 7–8 · the crowd: a bowed-metal whine over the full groove
metal(L(8), L(9), 0.5, base=622.0, seed=8)

# 9 · the roof: tremolo strings rising, a heavy blow on each stick hit, a stick roll into the fall
drone(L(9) - 0.1, fall - 0.05, [50, 51, 57, 63], 0.32, warm=1600, att=3.0, rel=0.08, trem=trem)
for i in range(6):
    tb = W(9, "چوب") + i * 0.42
    D(tb, 0.8 + i * 0.05)
    T(tb, 0.7 + i * 0.05)
k, r0 = 0, fall - 1.2
while r0 + k * 0.06 < fall - 0.04:
    T(r0 + k * 0.06, 0.3 + 0.6 * k * 0.06 / 1.2)
    k += 1
boom(fall, 1.1)
crash(fall, 0.5)

# 11–12 · the stoning
boom(c11[0], 1.0)
boom(W(11, "سنگ"), 0.8)
# her face: a high whine over the heartbeat
drone(face, nobody, [74, 75], 0.1, warm=2600, att=0.4, rel=0.2)
# «nobody stopped»: the sticks accelerate, the dum every half cycle, cut dead into black
t, gap = nobody, 0.16
while t < scarves - 0.25:
    u = (t - nobody) / (scarves - nobody)
    T(t, 0.4 + 0.5 * u)
    t += gap
    gap = max(0.055, gap * 0.95)
t = nobody
while t < scarves - 0.3:
    D(t, 0.8)
    t += 0.45
drone(nobody, scarves - 0.2, [50, 51, 57, 63], 0.3, warm=1200, att=0.5, rel=0.04, trem=trem)
boom(scarves - 0.2, 1.1)

# 13 · the fire: a swell out of the black, the biggest hit of the film
drone(scarves, firecut + 0.2, [50, 63, 69], 0.2, warm=1800, att=1.4, rel=0.1)
swell(firecut, 1.6, 0.6)
boom(firecut, 1.2)
crash(firecut, 0.6)
metal(firecut, L(14) + 0.6, 0.6, base=466.0, seed=13)

# 14 · the phone, the father: a broken music box over a lone dum
t = L(14) + 0.6
for n in [74, None, 77, 76, None, None, 74, None, 72]:
    if n is not None:
        dsp.place(mel, dsp.pan(I.musicbox(m2f(n) * 0.985, vel=0.16, r=dsp.rng(int(t * 31)), dur=2.4), 0.2), t)
    t += 0.55
for tw in [W(14, "پدرش"), L(15) - 1.0]:
    D(tw, 0.75)
boom(W(15, "نزده"), 0.7)

# 17 · the last line stays bare, one hit on «one sentence»; then the real crowd footage takes the full groove
boom(W(17, "جمله", 1), 1.0)
boom(REAL, 1.1)
crash(REAL, 0.55)
# the end: the groove stops dead on a last heavy blow and rings out (no fade)
END_HIT = TOTAL - 1.4
cut_after = dsp.ns(END_HIT - 0.02)
drums[:, cut_after:] = 0
D(END_HIT, 1.2)
T(END_HIT, 1.0)
boom(END_HIT, 1.2)
crash(END_HIT, 0.5)
mel[:, cut_after:] *= np.exp(-np.arange(N - cut_after) / (0.5 * SR))[None, :]
drone(END_HIT, TOTAL, [38, 50, 57], 0.22, warm=500, att=0.02, rel=0.3)

# ═════════════ mix ═════════════
drums = drums + 0.16 * dsp.convolve_st(drums, dsp.make_ir(1.1, 21, hf=1.4))
mel = mel + 0.3 * dsp.convolve_st(mel, dsp.make_ir(2.6, 11, hf=1.6))
drums = dsp.hp(drums, 48, 4)
drums = dsp.peq(drums, 190, 3, 0.9)  # the dhol body a phone speaker can play
mel = dsp.hp(mel, 60)
mel = dsp.peq(mel, 1800, -3, 0.8)  # leave room for the voice


def comp(x, thr_db, ratio, att=0.005, rel=0.12):
    """feed-forward RMS compressor (stereo-linked)"""
    from scipy.signal import lfilter
    p = (x ** 2).mean(0)
    a_ = np.exp(-1 / (att * SR))
    r_ = np.exp(-1 / (rel * SR))
    env = lfilter([1 - r_], [1, -r_], p)
    env = np.maximum(env, lfilter([1 - a_], [1, -a_], p) * 0.0)
    lvl = 10 * np.log10(env + 1e-12)
    gr = np.minimum(0, (thr_db - lvl) * (1 - 1 / ratio))
    return x * dsp.dbg(gr)[None, :]


drums = np.tanh(1.3 * drums / (np.abs(drums).max() + 1e-9)) * np.abs(drums).max()
drums = comp(drums, -24, 3.0, rel=0.09)
mel = comp(mel, -26, 2.5, rel=0.25)
end = dsp.ns(TOTAL)
drums, mel = drums[:, :end], mel[:, :end]
fo = dsp.ns(0.6)
for x in (drums, mel):
    x[:, end - fo:] *= dsp.ramp(fo)[::-1]


def limit_gain(x, ceil_db=-1.5, hold=0.006, rel=0.06):
    """brick-wall peak limiter gain curve: look-ahead hold of the peak, smoothed release"""
    from scipy.ndimage import maximum_filter1d, minimum_filter1d
    from scipy.signal import lfilter
    pk = maximum_filter1d(np.abs(x).max(0), size=dsp.ns(hold))
    gn = minimum_filter1d(np.minimum(1.0, dsp.dbg(ceil_db) / (pk + 1e-9)), size=dsp.ns(hold * 2))
    k = np.exp(-1 / (rel * SR))
    return np.minimum(gn, lfilter([1 - k], [1, -k], gn - 1) + 1)


mus = drums + 0.85 * mel
for _ in range(2):  # level, then limit; again so the limited bus sits at the target
    g = dsp.dbg(-16 - dsp.integrated(mus))
    gr = limit_gain(mus * g)
    drums, mel = drums * g * gr[None, :], mel * g * gr[None, :]
    mus = drums + 0.85 * mel
g = 1.0
dsp.write_wav(os.path.join(OUT, "music3.wav"), mus * g)
dsp.write_wav(os.path.join(OUT, "music3-drums.wav"), drums * g)
dsp.write_wav(os.path.join(OUT, "music3-mel.wav"), 0.85 * mel * g)
print("music3", round(dsp.integrated(mus * g), 1), "LUFS · drums", round(dsp.integrated(drums * g), 1),
      "· melody", round(dsp.integrated(0.85 * mel * g), 1), "· peak", round(dsp.true_peak(mus * g), 1), "dBTP ·", round(TOTAL, 2), "s")
