"""Score v4 for videos/01 (Farkhunda): dark cinematic horror with a deep bass. Original, code-made (no samples).
After v2 (too quiet, lifeless) and v3 (a dhol groove — wrong colour for this story).
- a deep driving bass ostinato (saw bass + sub, saturated so phones hear its harmonics), every cut on a downbeat
- braams (huge low brass) on the big turns, taiko-like deep drums on cuts and climaxes, heartbeat in the quiet parts
- trembling dissonant strings for dread, a lonely piano and a low cello lament for the sadness (D minor / Phrygian)
Run: python3 videos/01/score4.py → public/v01/music4.wav + music4-low.wav + music4-hi.wav (same gain)."""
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
low = np.zeros((2, N))  # bass, braams, drums, heartbeat
hi = np.zeros((2, N))  # strings, piano, cello, risers
CUTS = json.load(open(os.path.join(ROOT, "videos/01/cuts.json"))) + [TOTAL]
SHOTS = list(zip(CUTS[:-1], CUTS[1:]))
HR = dsp.rng(41)


# ═════════════ instruments ═════════════
def saw(f, n, r, kmax_hz=4000.0, cents=None):
    t = np.arange(n) / SR
    ph = dsp.phase(f * 2 ** (cents / 1200)) if cents is not None else TAU * f * t
    y = np.zeros(n)
    for k in range(1, int(max(1, min(60, kmax_hz / f))) + 1):
        y += np.sin(k * ph + r.uniform(0, TAU)) / k
    return y


def bass(t0, note, dur, vel, bright=1.0):
    """driving bass: saw + sub octave, a filter that snaps open on the attack, saturated (harmonics a phone can play)"""
    r = dsp.rng(int(t0 * 1000) + 5)
    f = m2f(note)
    n = dsp.ns(dur + 0.08)
    t = np.arange(n) / SR
    y = saw(f, n, r, 3000)
    dark, br = dsp.lp(y, 260), dsp.lp(y, 1300 * bright)
    y = dark + (br - dark) * np.exp(-t / 0.07)
    y += 0.7 * np.sin(TAU * f / 2 * t)
    env = np.minimum(1, t / 0.004) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.025))
    y = np.tanh(2.2 * y * env)
    dsp.place(low, y, t0, vel)


def braam(t0, root=26, vel=1.0, dur=3.2):
    """the trailer horn: low brass stack, filter bursting open then closing, a growl, a sub underneath"""
    r = dsp.rng(int(t0 * 100) + 7)
    n = dsp.ns(dur)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k_, note in enumerate([root, root + 12, root + 19, root + 24]):
        for dc in (-11, 0, 12):
            y += saw(m2f(note), n, r, 3500, np.full(n, dc + 4 * np.sin(TAU * 0.3 * t + k_))) * (1.0 if k_ < 2 else 0.6)
    dark, br = dsp.lp(y, 320), dsp.lp(y, 1900)
    open_ = np.clip(t / 0.06, 0, 1) * np.exp(-t / 0.7)
    y = dark + (br - dark) * open_
    y *= 1 + 0.22 * np.sin(TAU * 27 * t) * np.exp(-t / 0.9)
    env = np.minimum(1, t / 0.025) * np.exp(-t / 1.3)
    y = np.tanh(2.6 * y / (np.abs(y).max() + 1e-9) * env)
    y += 0.8 * np.sin(TAU * m2f(root) * t) * np.exp(-t / 1.4) * np.minimum(1, t / 0.01)
    y = dsp.fades(y, 0.002, 0.3)
    dsp.place(low, dsp.widen(y, r, 13, 0.6), t0, vel * 0.55)


def taiko(t0, vel, f=57.0):
    """deep drum: big membrane with a pitch drop, a beater slap, saturated"""
    r = dsp.rng(int(t0 * 1000) + 9)
    t = dsp.tt(1.3)
    f0 = f * (1 + 0.35 * np.exp(-t / 0.03))
    ph = dsp.phase(f0)
    body = (np.exp(-t / 0.42) * np.sin(ph) + 0.6 * np.exp(-t / 0.2) * np.sin(1.5 * ph + 1)
            + 0.35 * np.exp(-t / 0.1) * np.sin(2.0 * ph + 2) + 0.2 * np.exp(-t / 0.06) * np.sin(2.7 * ph + 0.3))
    slap = dsp.lp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.014) * 0.8
    y = np.tanh(1.8 * (body + slap)) / np.tanh(1.8)
    dsp.place(low, dsp.fades(y, 0.0005, 0.08), t0 + HR.normal(0, 0.003), vel)


def heart(t0, vel):
    """lub-dub"""
    for dt, v in ((0, 1.0), (0.24, 0.7)):
        t = dsp.tt(0.5)
        ph = dsp.phase(46 * (1 + 0.5 * np.exp(-t / 0.02)))
        y = np.sin(ph) * np.exp(-t / 0.11) + 0.4 * np.sin(2 * ph) * np.exp(-t / 0.06)
        dsp.place(low, np.tanh(2.0 * y), t0 + dt, vel * v)


def boom(t, vel=1.0, f=55.0):
    x = I.timpani(f, vel=vel, r=dsp.rng(int(t * 100)), dur=2.5)
    x = np.tanh(1.5 * x) / np.tanh(1.5)
    nz = dsp.rng(int(t * 19)).standard_normal(dsp.ns(0.3))
    imp = dsp.lp(nz * np.exp(-dsp.tt(0.3) / 0.04), 2400) * 0.7
    dsp.place(low, dsp.lp(x, 1200), t, vel * 0.9)
    dsp.place(low, dsp.widen(imp, dsp.rng(int(t)), 7, 0.5), t, vel)


def piano(t0, note, vel, dur=3.5):
    """felt piano: stretched partials, two-stage decay, a soft hammer"""
    r = dsp.rng(int(t0 * 1000) + 11)
    f = m2f(note)
    t = dsp.tt(dur)
    y = np.zeros(len(t))
    for k in range(1, 15):
        fk = k * f * np.sqrt(1 + 0.0004 * k * k)
        if fk > 9000:
            break
        tau = 2.4 / (1 + 0.35 * k)
        a = (1 / k ** 1.2) * abs(np.sin(np.pi * k * 0.12)) / 0.37
        y += a * (0.65 * np.exp(-t / (tau * 0.22)) + 0.35 * np.exp(-t / tau)) * np.sin(TAU * fk * t + r.uniform(0, TAU))
    y += dsp.lp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.004) * 0.08
    y = dsp.lp(y, 3500) * np.minimum(1, t / 0.002)
    dsp.place(hi, dsp.pan(dsp.fades(y, 0.0005, 0.4), -0.15), t0, vel)


def cello(t0, note, dur, vel, prev=None):
    """bowed low string: saw with a slow bow, vibrato, a slide from the previous note, body resonances"""
    r = dsp.rng(int(t0 * 1000) + 13)
    f = m2f(note)
    n = dsp.ns(dur + 0.35)
    t = np.arange(n) / SR
    cents = 9 * np.clip((t - 0.25) / 0.4, 0, 1) * np.sin(TAU * 5.3 * t + r.uniform(0, TAU)) + 3 * dsp.smooth_noise(n, r, 2.0)
    if prev:
        cents = cents + 1200 * np.log2(prev / f) * np.exp(-t / 0.06)
    y = saw(f, n, r, 5000, cents)
    y = dsp.peq(dsp.peq(y, 280, 4, 1.2), 1100, 3, 1.5)
    y = dsp.lp(y, 2600)
    bow = dsp.bp(r.standard_normal(n), 800, 3500) * 0.03
    env = np.minimum(1, t / 0.18) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.12))
    dsp.place(hi, dsp.pan((y + bow) * env, 0.12), t0, vel)


def drone(t0, t1, notes, vel, warm=700, att=1.0, rel=1.2, trem=None, bus=None):
    x = I.pad([m2f(n) for n in notes], t1 - t0, vel=vel, r=dsp.rng(int(t0 * 10)), att=att, rel=rel, warm=warm, detune=10, trem=trem)
    dsp.place(hi if bus is None else bus, x, t0)


def screech(t0, dur, vel, n0=84, n1=91):
    """violins sliding up in tremolo (the horror cliché, kept short)"""
    r = dsp.rng(int(t0 * 100) + 17)
    n = dsp.ns(dur)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for dc in (-14, 0, 9, 21):
        y += saw(m2f(n0), n, r, 9000, dc + (n1 - n0) * 100 * (t / dur) ** 1.6)
    y = dsp.bp(y, 900, 7000) * (0.6 + 0.4 * np.sin(TAU * 11 * t))
    env = np.minimum(1, t / (dur * 0.6)) * np.where(t < dur * 0.9, 1, np.clip((dur - t) / (dur * 0.1), 0, 1))
    dsp.place(hi, dsp.widen(y * env, r, 11, 0.8), t0, vel * 0.25)


def swell(t, dur=1.2, vel=0.35):
    x = I.cymbal(vel, dsp.rng(int(t * 13)), dur=dur + 0.4, bright=0.7)[: dsp.ns(dur)][::-1]
    x = x * np.linspace(0, 1, len(x)) ** 2
    dsp.place(hi, dsp.widen(x, dsp.rng(int(t)), 9, 0.6), t - dur)


def metal(t0, t1, vel, base=523.0, seed=1):
    d = t1 - t0
    rr = dsp.rng(seed)
    y = dsp.resbank(rr.standard_normal(dsp.ns(d)), [(base * k_, 160, g) for k_, g in [(1, 1.0), (2.57, 0.6), (4.21, 0.4), (6.83, 0.25)]]) * 0.05
    env = np.interp(dsp.tt(d), [0, d * 0.45, d], [0, 1, 0])
    dsp.place(hi, dsp.widen(y * env, rr, 13, 0.7), t0, vel)


trem = lambda tt: 0.55 + 0.45 * np.sin(2 * np.pi * 7 * tt)  # noqa: E731

# ═════════════ story map ═════════════
fall = W(9, "افتاد")
c11 = [c for c in CUTS if L(11) - 0.3 <= c < L(13) + 0.1]
face, nobody, scarves = c11[1], c11[2], c11[3]
firecut = [c for c in CUTS if L(13) <= c < L(14)][0]  # TopFire, on «آتیشش زدن»
REAL = VO["total"]
# (name, end, level, harmony, melody)   level: 0 none · 1 slow (sad) · 2 driving · 3 full · "fun" funeral
SECT = [
    ("intro", CUTS[1] - 0.01, 0, "dread", None),
    ("hook", L(2) - 0.4, 2, "dread", "strings"),
    ("home", L(4) - 0.3, 1, "sad", "piano"),
    ("shrine", L(6) - 0.25, 2, "dread", "strings"),
    ("accuse", L(7) - 0.25, 0, "dread", None),
    ("crowd", L(9) - 0.3, 3, "dark", "strings"),
    ("roof", fall, 0, "dread", None),
    ("after", c11[0] - 0.01, 1, "sad", "cello"),
    ("stone", face - 0.01, 3, "dark", "strings"),
    ("face", nobody - 0.01, 1, "sad", "cello"),
    ("nobody", scarves - 0.25, 0, "dread", None),
    ("black", firecut - 0.01, 0, "dread", None),
    ("fire", L(14) - 0.3, 3, "dark", "strings"),
    ("phone", L(15) - 0.3, 0, "sad", "piano"),
    ("truth", L(16) - 0.4, 1, "sad", "piano"),
    ("funeral", L(17) - 0.3, "fun", "sad", "cello"),
    ("lastline", REAL - 0.05, 0, "sad", None),
    ("real", TOTAL + 1, 3, "sad", "cello"),
]


def section(t):
    for s in SECT:
        if t < s[1]:
            return s
    return SECT[-1]


CH = {  # bass root (kept 36–47 so phones get its harmonics) + string voicing
    "Dm": (38, [50, 53, 57, 62]), "Bb": (46, [46, 50, 53, 58]), "Gm": (43, [43, 50, 55, 58]), "A": (45, [45, 49, 52, 57]),
    "Eb": (39, [51, 55, 58, 63]), "Dmb9": (38, [50, 53, 57, 63]), "C#o": (37, [49, 52, 55, 61]),
}
PROG = {"sad": ["Dm", "Bb", "Gm", "A"], "dread": ["Dm", "Eb", "Dmb9", "Eb"], "dark": ["Dm", "Bb", "Eb", "C#o"]}
# bass patterns over 4 steps (≈0.3 s each): R root · r root soft · O octave up · . rest
BASS = {1: "R...", 2: "RrOr", 3: "RROr", "fun": "R..."}
# drum patterns over 4 steps: X big · x small · . rest; [normal bar, the bar before a cut]
DRUM = {1: ("....", "...."), 2: ("X...", "X.x."), 3: ("X.xX", "xxXX"), "fun": ("X...", "X...")}

# ── per shot: chord, bass ostinato, drums, a hit on the cut ──
STEPS = {}
ci = {}
prevname = None
for a, b in SHOTS:
    name, _, lvl, harm, _m = section(a + 0.02)
    nst = max(1, round((b - a) / 0.3))
    st = (b - a) / nst
    for k in range(nst):
        STEPS.setdefault(name, []).append((a + k * st, st))
    k_ = ci.get(name, 0)
    ci[name] = k_ + 1
    root, voicing = CH[PROG[harm][k_ % 4]]
    if lvl != 0:
        drone(a, b + 0.25, voicing, 0.09 if lvl == 1 else 0.11, warm=900, att=0.15, rel=0.5)
        drone(a, b + 0.25, [root + 12], 0.12, warm=320, att=0.1, rel=0.4, bus=low)
        bp, (dp, dfill) = BASS[lvl], DRUM[lvl]
        bars = (nst + 3) // 4
        for k in range(nst):
            t = a + k * st
            c = bp[k % 4]
            v = {"R": 1.0, "r": 0.7, "O": 0.8}.get(c)
            if v:
                note = root + 12 if c == "O" else root
                ln = st * (3.6 if lvl in (1, "fun") else 0.75)
                bass(t, note, ln, v * (0.75 if lvl == 1 else 0.9), bright=0.6 if lvl in (1, "fun") else 1.0)
            pat = dfill if (k // 4 == bars - 1 and bars > 1) else dp
            d = pat[k % 4]
            if d == "X":
                taiko(t, 0.85 * HR.uniform(0.92, 1.05))
            elif d == "x":
                taiko(t, 0.45 * HR.uniform(0.9, 1.1), f=63)
        if lvl == 1 or lvl == "fun":
            for k in range(0, nst, 4 if lvl == 1 else 4):
                heart(a + k * st, 0.45)
        taiko(a, 0.9 if lvl != 1 else 0.5)
        boom(a, 0.3, f=55)
    elif a > 1:  # the quiet parts still mark every cut: one deep drum
        taiko(a, 0.55 if name != "black" else 0.35)
        boom(a, 0.45)
    if name != prevname and lvl in (2, 3) and a > 1:
        braam(a, 26, 0.9 if lvl == 3 else 0.75)
        swell(a, 1.1, 0.3)
    prevname = name

# ═════════════ melodies ═════════════
_ = None
PIANO = [(69, 2), (65, 2), (62, 2), (64, 1), (65, 3), (64, 1), (62, 1), (61, 4), (62, 4), (_, 2),
         (74, 2), (72, 2), (70, 2), (69, 1), (70, 3), (69, 1), (67, 1), (65, 4), (64, 2), (62, 4), (_, 2)]
CELLO = [(50, 4), (51, 2), (53, 4), (51, 2), (50, 6), (48, 2), (46, 4), (45, 6), (_, 2),
         (45, 2), (46, 2), (48, 4), (50, 2), (51, 6), (50, 4), (_, 2)]
PVEL = {"home": 0.32, "phone": 0.3, "truth": 0.3}
CVEL = {"after": 0.16, "face": 0.15, "funeral": 0.17, "real": 0.17}


def line(name, seq, fn):
    steps = STEPS.get(name, [])
    i, mi, prevf = 0, 0, None
    while i < len(steps):
        n, ln = seq[mi % len(seq)]
        j = min(i + ln, len(steps))
        if n is not None:
            t0 = steps[i][0]
            dur = steps[j - 1][0] + steps[j - 1][1] - t0
            fn(t0, n, dur, prevf)
            prevf = m2f(n)
        else:
            prevf = None
        i, mi = j, mi + 1


for name, _e, lvl, harm, m in SECT:
    if m == "piano":
        line(name, PIANO, lambda t0, n, d, p, nm=name: piano(t0, n, PVEL.get(nm, 0.3)))
    elif m == "cello":
        line(name, CELLO, lambda t0, n, d, p, nm=name: cello(t0, n, d * 0.97, CVEL.get(nm, 0.16), p))
    elif m == "strings":
        a = STEPS[name][0][0]
        e = min(_e, TOTAL - 0.3)
        drone(a, e, [74, 75, 81], 0.075, warm=2600, att=1.5, rel=0.4, trem=trem)  # high, dissonant, trembling

# ═════════════ story events ═════════════
# 0 · the real photo: a low cluster and a sub rumble, sucked into the first braam
drone(0, CUTS[1] + 0.2, [38, 39, 45], 0.3, warm=380, att=0.05, rel=0.3, bus=low)
drone(0.2, CUTS[1], [74, 75, 81], 0.09, warm=2600, att=1.0, rel=0.1, trem=trem)
boom(0.02, 0.9)
swell(CUTS[1], 1.4, 0.5)
braam(CUTS[1], 26, 1.0)

# 6 · the accusation: the pulse stops; three braams climbing on the words, trembling strings, a riser into the crowd
for wd, rt, v in [("داد", 26, 0.8), ("آمریکاییه", 27, 0.95), ("آتیش", 26, 1.0)]:
    braam(W(6, wd), rt, v, dur=1.8)
    taiko(W(6, wd), 0.9)
drone(L(6), L(7) - 0.1, [50, 51, 57, 63], 0.24, warm=1600, att=0.3, rel=0.2, trem=trem)
crowd_in = [c for c in CUTS if c >= L(7) - 0.3][0]
screech(crowd_in - 1.6, 1.6, 0.8)
swell(crowd_in, 1.6, 0.5)

# 7–8 · the crowd: a metal whine over the full drive
metal(L(8), L(9), 0.45, base=622.0, seed=8)

# 9 · the roof: tremolo strings rising, the pulse doubling, a drum on each stick blow, the fall
drone(L(9) - 0.1, fall - 0.05, [50, 51, 57, 63], 0.3, warm=1600, att=3.0, rel=0.08, trem=trem)
t, gap = L(9) - 0.1, 0.3
while t < fall - 0.1:
    bass(t, 38, gap * 0.7, 0.55 + 0.4 * (t - L(9)) / (fall - L(9)))
    t += gap
    gap = max(0.15, gap * 0.985)
for i in range(6):
    taiko(W(9, "چوب") + i * 0.42, 0.75 + i * 0.05)
screech(fall - 1.4, 1.4, 0.9)
braam(fall, 25, 1.1)
boom(fall, 1.1)

# 11–12 · the stoning
braam(W(11, "سنگ"), 26, 0.8, dur=2.2)
# her face: a high whine over the heartbeat
drone(face, nobody, [74, 75], 0.08, warm=2600, att=0.4, rel=0.2)
# «nobody stopped»: the bass accelerates, drums every half second, cut dead into black
t, gap = nobody, 0.3
while t < scarves - 0.25:
    u = (t - nobody) / (scarves - nobody)
    bass(t, 38 if int((t - nobody) / 0.6) % 2 == 0 else 39, gap * 0.7, 0.6 + 0.4 * u)
    t += gap
    gap = max(0.1, gap * 0.95)
t = nobody
while t < scarves - 0.3:
    taiko(t, 0.7)
    t += 0.6
drone(nobody, scarves - 0.2, [50, 51, 57, 63], 0.28, warm=1200, att=0.5, rel=0.04, trem=trem)
screech(scarves - 1.5, 1.3, 0.7)
boom(scarves - 0.2, 1.1)

# 13 · the fire: a swell out of the black, the biggest braam of the film
drone(scarves, firecut + 0.2, [38, 51, 57], 0.2, warm=900, att=1.4, rel=0.1, bus=low)
swell(firecut, 1.6, 0.6)
braam(firecut, 25, 1.2, dur=4.0)
boom(firecut, 1.2)
metal(firecut, L(14) + 0.6, 0.55, base=466.0, seed=13)

# 14 · the phone, the father: a broken music box over a low drone
drone(L(14), L(15) - 0.2, [38, 45], 0.25, warm=400, att=0.8, rel=0.6, bus=low)
t = L(14) + 0.6
for n in [74, None, 77, 76, None, None, 74, None, 72]:
    if n is not None:
        dsp.place(hi, dsp.pan(I.musicbox(m2f(n) * 0.985, vel=0.16, r=dsp.rng(int(t * 31)), dur=2.4), 0.2), t)
    t += 0.55
for tw in [W(14, "پدرش"), W(15, "نزده")]:
    taiko(tw, 0.7)
    boom(tw, 0.6)

# 17 · the last line stays bare: a low drone, one braam on «one sentence»; then the real footage
drone(L(17) - 0.2, REAL + 0.3, [38, 45, 50], 0.22, warm=500, att=0.6, rel=0.4, bus=low)
braam(W(17, "جمله", 1), 26, 0.9, dur=2.6)
swell(REAL, 1.2, 0.4)
braam(REAL, 26, 1.0)
# the end: everything stops on a last braam and rings out (no fade)
END_HIT = TOTAL - 1.6
cut_after = dsp.ns(END_HIT - 0.02)
low[:, cut_after:] = 0
hi[:, cut_after:] *= np.exp(-np.arange(N - cut_after) / (0.4 * SR))[None, :]
braam(END_HIT, 26, 1.15, dur=1.6)
taiko(END_HIT, 1.0)
boom(END_HIT, 1.1)

# ═════════════ mix ═════════════
# a breath before every cut (trailer trick): the music dips for 0.14 s, so the hit on the cut lands on air
gcut = np.ones(N)
for c in CUTS[1:-1]:
    a_, b_ = dsp.ns(c - 0.14), dsp.ns(c - 0.008)
    gcut[a_:b_] = np.minimum(gcut[a_:b_], np.interp(np.arange(a_, b_), [a_, a_ + (b_ - a_) * 0.45, b_], [1.0, 0.4, 0.4]))
low *= gcut[None, :]
hi *= (0.5 + 0.5 * gcut)[None, :]
low = low + 0.14 * dsp.convolve_st(low, dsp.make_ir(1.6, 21, hf=1.5))
hi = hi + 0.32 * dsp.convolve_st(hi, dsp.make_ir(2.8, 11, hf=1.6))
low = dsp.hp(low, 36, 4)
low = dsp.peq(low, 140, 3, 0.8)  # the bass's first harmonics: what a phone shows of the low end
hi = dsp.hp(hi, 70)
hi = dsp.peq(hi, 1800, -3, 0.8)  # room for the voice


def comp(x, thr_db, ratio, att=0.005, rel=0.12):
    from scipy.signal import lfilter
    p = (x ** 2).mean(0)
    r_ = np.exp(-1 / (rel * SR))
    lvl = 10 * np.log10(lfilter([1 - r_], [1, -r_], p) + 1e-12)
    return x * dsp.dbg(np.minimum(0, (thr_db - lvl) * (1 - 1 / ratio)))[None, :]


def limit_gain(x, ceil_db=-1.5, hold=0.006, rel=0.06):
    from scipy.ndimage import maximum_filter1d, minimum_filter1d
    from scipy.signal import lfilter
    pk = maximum_filter1d(np.abs(x).max(0), size=dsp.ns(hold))
    gn = minimum_filter1d(np.minimum(1.0, dsp.dbg(ceil_db) / (pk + 1e-9)), size=dsp.ns(hold * 2))
    k = np.exp(-1 / (rel * SR))
    return np.minimum(gn, lfilter([1 - k], [1, -k], gn - 1) + 1)


low = comp(low, -22, 2.5, rel=0.15)
hi = comp(hi, -26, 2.2, rel=0.3)
end = dsp.ns(TOTAL)
low, hi = low[:, :end], hi[:, :end]
fo = dsp.ns(0.5)
for x in (low, hi):
    x[:, end - fo:] *= dsp.ramp(fo)[::-1]
mus = low + hi
for _ in range(2):
    g = dsp.dbg(-16 - dsp.integrated(mus))
    gr = limit_gain(mus * g)
    low, hi = low * g * gr[None, :], hi * g * gr[None, :]
    mus = low + hi
dsp.write_wav(os.path.join(OUT, "music4.wav"), mus)
dsp.write_wav(os.path.join(OUT, "music4-low.wav"), low)
dsp.write_wav(os.path.join(OUT, "music4-hi.wav"), hi)
print("music4", round(dsp.integrated(mus), 1), "LUFS · low", round(dsp.integrated(low), 1), "· hi", round(dsp.integrated(hi), 1),
      "· peak", round(dsp.true_peak(mus), 1), "dBTP ·", round(TOTAL, 2), "s")
