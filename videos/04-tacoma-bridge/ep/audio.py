# Toonprint 002 · full episode audio, per chapter, all made in code (no API credits):
#   music bed (the house palette from 001: D-phrygian pluck ostinato, brush ticks, low pad, timpani; stingers on cards)
#   3D world: one continuous wind / water / birds-or-crickets / traffic bed per chapter whose levels follow the shot plan,
#             steel groans in step with the gallop and the twist, cable whistle, the collapse (tear → splash per piece)
#   2D blueprint: paper tears on tear-ins, whooshes on cuts, a stamp on every stamp, small story sounds
#   + the Fish Audio narration → out/ep2/mixN.wav (exactly the chapter's frame count / 30 s)
# usage: python3 videos/04-tacoma-bridge/ep/audio.py [chapters…]
import sys, os, re, json, subprocess, numpy as np
ROOT = "/home/user/NFP-3"
sys.path.insert(0, f"{ROOT}/.claude/skills/video-boost/audio")
import dsp, instruments as I, sfx_gen as X
from scipy.io import wavfile

SR = dsp.SR; FPS = 30
LEAD, LEAD0, TAIL, ENDSCREEN, OVER = 2.4, 0.35, 0.9, 8.0, 10 / 30
BPM = 100; B = 60 / BPM
m2f = I.m2f
os.makedirs(f"{ROOT}/out/ep2", exist_ok=True)
os.chdir(ROOT)

# ───────── the shot plan (from plan.ts via esbuild) and the word clock ─────────
subprocess.run(["npx", "esbuild", "src/v04/ep/plan.ts", "--bundle", "--platform=node", "--format=cjs", "--outfile=out/ep2/plan.cjs", "--log-level=error"], check=True)
PL = json.loads(subprocess.run(["node", "-e", "const p=require('./out/ep2/plan.cjs');console.log(JSON.stringify({plan:p.PLAN,end:p.W.map(w=>w.END)}))"],
                               capture_output=True, text=True, check=True).stdout)
def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())
def timing(n):
    lead = LEAD0 if n == 0 else LEAD
    W = json.load(open(f"src/v04/ep/words-{n}.json"))
    for w in W: w["s"] += lead; w["e"] += lead
    def at(si, word=None, nth=0):
        L = [w for w in W if w["si"] == si]
        if not word: return L[0]["s"]
        m = [w for w in L if norm(w["w"].split("|")[-1]).startswith(norm(word))]
        if not m: raise SystemExit(f"S{n}: no {word!r} in sentence {si}")
        return m[min(nth, len(m) - 1)]["s"]
    return at
def frames(n):
    E = PL["end"][n]
    return round((E + (1.4 if n == 0 else ENDSCREEN if n == 6 else 0)) * FPS)
def shots(n):
    """[(id, a, b, d3, cut)] — b includes the next shot's tear-in overlap, as Section2 draws it"""
    L, N = PL["plan"][str(n)], frames(n) / FPS
    out = []
    for j, s in enumerate(L):
        nx = L[j + 1] if j + 1 < len(L) else None
        b = (round(nx["at"] * FPS) + (0 if nx.get("cut") else 10)) / FPS if nx else N
        out.append((s["id"], round(s["at"] * FPS) / FPS, b, bool(s.get("d3")), bool(s.get("cut"))))
    return out

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
def S2(x): return dsp.st(x) if x.ndim == 1 else x

# ───────── the music bed (house palette) ─────────
PAT = {1: [50, 50, 51, 50, 50, 50, 48, 50], 2: [50, 53, 51, 50, 50, 55, 53, 51], 3: [50, 50, 51, 53, 50, 50, 48, 46]}
def bed(END, energy, hits=(), stingers=(), final=None, seed=11, pat=1, quiet=(), out=None):
    """energy: [(t0, level)] — 0 drone + lonely tick, 1 pulse + ticks, 2 + octave + tension line; out = (t0, t1) fade to silence"""
    r = dsp.rng(seed)
    buf = np.zeros((2, dsp.ns(END + 4)))
    energy = sorted(energy)
    lvl = lambda t: ([e for (s, e) in energy if s <= t] or [0])[-1]
    isq = lambda t: any(a <= t < b for a, b in quiet)
    for t0 in np.arange(0, END, 6 * B):
        dsp.place(buf, I.pad([m2f(38), m2f(45), m2f(50)], 6 * B + 1.2, vel=0.26 + 0.05 * (lvl(t0) == 0), r=r, att=1.2, rel=1.2, warm=500), t0, 0.5)
    P = PAT[pat]
    t, i = 0.0, 0
    while t < END - 0.5:
        L = lvl(t)
        if L >= 1 and not isq(t):
            dsp.place(buf, dsp.pan(I.pluck(m2f(P[i % 8]), vel=0.40 * (1.1 if L >= 2 else 1), r=r, dur=0.35, bright=0.35), -0.2), t, 0.45)
            if L >= 2 and i % 2 == 0:
                dsp.place(buf, dsp.pan(I.pluck(m2f(P[i % 8] + 12), vel=0.22, r=r, dur=0.25, bright=0.5), 0.25), t, 0.3)
        t += B / 2; i += 1
    t, i = 0.0, 0
    while t < END - 0.5:
        L = lvl(t)
        if isq(t): pass
        elif L >= 1:
            acc = 1.0 if i % 4 == 0 else 0.55
            dsp.place(buf, dsp.pan(I.brush(vel=0.15 * acc, r=r, dur=0.06), 0.35 if i % 2 else -0.35), t, 0.4)
        elif i % 4 == 0:
            dsp.place(buf, I.brush(vel=0.2, r=r, dur=0.05), t, 0.42)
        t += B / 4; i += 1
    mel = [62, 63, 62, 60, 62, 63, 65, 63]
    t, j = 0.0, 0
    while t < END - 1:
        if lvl(t) >= 2 and not isq(t):
            dsp.place(buf, dsp.pan(I.vibes(m2f(mel[j % 8] + 12), vel=0.30, r=r, dur=1.2), 0.1), t, 0.28)
            j += 1
        t += 2 * B
    for at, v in hits:
        dsp.place(buf, I.timpani(m2f(38), vel=v, r=r, dur=1.8), at, 0.8)
    for at in stingers:
        dsp.place(buf, I.timpani(m2f(38), vel=0.8, r=r, dur=2.4), at, 0.85)
        for k, nn in enumerate([38, 45, 50, 53, 57]):
            dsp.place(buf, I.pluck(m2f(nn), vel=0.45, r=r, dur=2.2, bright=0.35), at + k * 0.03, 0.3)
    if final is not None:
        for tt, v in I.snare_roll(final - 1.8, final - 0.03, 0.04, 0.35, r):
            dsp.place(buf, dsp.pan(I.snare(vel=v, r=r, dur=0.12, snappy=0.6), 0.1), tt, 0.3)
        dsp.place(buf, I.timpani(m2f(38), vel=1.0, r=r, dur=3.2), final, 0.95)
        for k, nn in enumerate([38, 45, 50, 53, 57, 62]):
            dsp.place(buf, I.pluck(m2f(nn), vel=0.5, r=r, dur=3.5, bright=0.35), final + k * 0.025, 0.35)
        dsp.place(buf, I.pad([m2f(38), m2f(45), m2f(50), m2f(53)], max(2, END - final), vel=0.36, r=r, att=0.05, rel=2.8, warm=800), final, 0.55)
    ir = dsp.make_ir(1.4, 5, hf=0.55)
    mix = dsp.hp(buf + 0.3 * dsp.convolve_st(buf, ir), 35)[:, :dsp.ns(END)]
    mix = dsp.norm_to(mix, -20.5, mode="integrated")
    fi, fo = dsp.ns(0.03), dsp.ns(1.2)
    mix[:, :fi] *= np.linspace(0, 1, fi); mix[:, -fo:] *= np.linspace(1, 0, fo)
    if out:
        g = np.interp(np.arange(mix.shape[1]) / SR, [0, out[0], out[1], 1e9], [1, 1, 0, 0]); mix *= g
    return mix.astype(np.float32)

# ───────── the 3D world ─────────
def steel_groan(r, dur=1.7, pitch=1.0):
    """the steel deck and stiffening girders flexing: slow stick-slip through big metal modes + a low moan"""
    c = X.creak(dur, r, 13 * pitch, 22 * pitch, X.CHAIN, [(0, 0), (0.3, 1), (0.7, 0.8), (1, 0)], rough=0.22, noise=0.015, scale=0.42 * pitch)
    n = len(c); t = np.arange(n) / SR
    ph = dsp.phase(np.linspace(52, 44, n) * pitch * (1 + 0.04 * np.sin(2 * np.pi * 0.7 * t)))
    moan = dsp.bp(sum(np.sin(k * ph) / k for k in range(1, 10)), 60, 520, 2) * np.interp(t / dur, [0, 0.3, 0.7, 1], [0, 1, 0.8, 0])
    return c * 0.7 + moan * 0.55
def whistle(dur, r, g):
    n = dsp.ns(dur); w = r.standard_normal(n)
    return (dsp.reson(w, 760, 40) + 0.7 * dsp.reson(w, 1130, 45) + 0.4 * dsp.reson(w, 1610, 50)) * g ** 2 * 0.25
def engine(dur, r, rpm=850, close=False):
    """a 1930s four-cylinder: firing pulses + intake rumble; far = muffled"""
    n = dsp.ns(dur); t = np.arange(n) / SR
    f = rpm / 60 * 2 * (1 + 0.04 * dsp.smooth_noise(n, r, 0.4))
    puls = (0.5 + 0.5 * np.cos(dsp.phase(f))) ** 6
    y = dsp.lp(puls - puls.mean(), 520 if close else 260, 2) + 0.35 * dsp.lp(dsp.colored(n, r, 1.5), 180, 2)
    road = dsp.bp(dsp.colored(n, r, 1.0), 90, 700, 1) * (0.5 if close else 0.25)
    return y + road
def fan(dur, r):
    n = dsp.ns(dur); t = np.arange(n) / SR
    hum = np.sin(2 * np.pi * 60 * t) * 0.3 + np.sin(2 * np.pi * 120 * t) * 0.15 + np.sin(2 * np.pi * 23 * 4 * t) * 0.1
    air = dsp.bp(dsp.colored(n, r, 0.6), 200, 2500, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * t))
    return hum * 0.5 + air
def underwater(dur, r):
    n = dsp.ns(dur)
    y = dsp.lp(dsp.colored(n, r, 1.6), 220, 2) * (0.7 + 0.3 * dsp.smooth_noise(n, r, 0.15))
    return y + X.bubbles(dur, r, 4, 300, 1400, (0.01, 0.04)) * 0.5

# per-kind levels of the continuous beds: wind, whistle, water, birds, crickets, far traffic, car interior; groans (period s, amp)
KIND = {
    "calm":   dict(wind=0.35, water=0.5, birds=0.5),
    "open":   dict(wind=0.3, water=0.4, birds=0.5, traffic=0.7),
    "gallop": dict(wind=0.6, water=0.4, birds=0.25, groan=(2.25, 0.55)),
    "gwind":  dict(wind=0.95, whistle=0.35, water=0.4, groan=(2.25, 0.6)),
    "dusk":   dict(wind=0.45, water=0.35, crickets=0.5, traffic=0.6, groan=(2.25, 0.6)),
    "pov":    dict(wind=0.2, crickets=0.15, car=0.8, groan=(2.25, 0.8)),
    "twist":  dict(wind=1.0, whistle=0.55, water=0.3, groan=(2.5, 1.0)),
    "close":  dict(wind=0.9, whistle=0.4, water=0.25, groan=(2.5, 1.15), rattle=1),
    "after":  dict(wind=0.5, water=0.7),
}
def world(n, END, kinds, falls=(), seed=1):
    """kinds: {shot id: kind}; falls: [(release_time, piece_index)] → stereo bed for the chapter"""
    r = dsp.rng(100 + seed)
    N = dsp.ns(END); T = np.arange(N) / SR
    SH = [s for s in shots(n) if s[0] in kinds]
    def env(key):
        pts = []
        for sid, a, b, d3, cut in SH:
            v = KIND[kinds[sid]].get(key, 0)
            ra = 0.02 if cut else 0.3
            pts += [(a, 0), (a + ra, v), (b - 0.02, v), (b, 0)]
        if not pts: return None
        pts.sort()
        return np.interp(T, [p[0] for p in pts], [p[1] for p in pts])
    out = np.zeros((2, N))
    e = env("wind")
    if e is not None and e.max() > 0:
        w = X.breeze(END, r, 1.0, gust=0.22, bright=1300)
        out += w * e * 1.0
        wh = env("whistle")
        if wh is not None and wh.max() > 0:
            g = 0.5 + 0.5 * dsp.smooth_noise(N, r, 0.25)
            out += dsp.st(whistle(END, r, g)) * wh
    for key, make, gain in [("water", lambda: X.water_bed(END, r, close=0.4, slosh_rate=0.5), 0.5),
                            ("birds", lambda: X.bird_chirps(END, r, 0.35), 0.25),
                            ("crickets", lambda: X.crickets(END, r, 3), 0.18),
                            ("traffic", lambda: engine(END, r, 800, False), 0.6),
                            ("car", lambda: engine(END, r, 950, True), 0.8)]:
        e = env(key)
        if e is None or e.max() == 0: continue
        x = S2(make()); x = x[:, :N] if x.shape[1] >= N else np.pad(x, ((0, 0), (0, N - x.shape[1])))
        out += x * e * gain
    # groans in step with the motion, alternating pitch and side; rattles on close shots
    for sid, a, b, d3, cut in SH:
        k = KIND[kinds[sid]]
        if "groan" not in k: continue
        per, amp = k["groan"]
        t, i = a + 0.25 + (r.uniform(0, per * 0.5)), 0
        while t < b - 0.6:
            g = steel_groan(r, r.uniform(1.4, 2.0), pitch=0.9 + 0.2 * (i % 2) + r.uniform(-0.05, 0.05))
            g = g[: max(1, min(len(g), dsp.ns(b - t)))]
            dsp.place(out, dsp.pan(dsp.fades(g, 0.01, 0.05), -0.4 if i % 2 else 0.4), t, 1.4 * amp)
            if k.get("rattle") and i % 2 == 0:
                rt = X.rattle(0.8, r, 22, heavy=True)[: dsp.ns(max(0.05, b - t - 0.3))]
                dsp.place(out, dsp.pan(rt, 0.2), t + 0.3, 0.3)
            t += per + r.uniform(-0.15, 0.15); i += 1
    # the collapse: each piece tears loose, then hits the water ~4.3 s later
    for rel, i in falls:
        if 0 <= rel < END:
            dsp.place(out, dsp.pan(X.timber_tear(r, 1.2) * 0.6 + steel_groan(r, 1.2, 0.8)[: dsp.ns(1.2)] * 0.8, 0.3 - 0.1 * i), rel, 0.5)
            dsp.place(out, dsp.pan(X.bolt_snap(r), -0.2), rel + 0.05, 0.25)
        hit = rel + 4.3
        if 0 <= hit < END:
            dsp.place(out, dsp.pan(X.splash_big(r), -0.3 + 0.12 * i), hit, 0.55)
    return dsp.hp(out, 30)

FALL_DT = [0, 2.2, 3.6, 5.2, 7.0, 7.8, 9.5]
def falls_from(t_fall): return [(t_fall + d, i) for i, d in enumerate(FALL_DT)]

# ───────── 2D cues ─────────
def transitions(n):
    c = []
    L = shots(n)
    for j, (sid, a, b, d3, cut) in enumerate(L):
        if j == 0: continue
        if not cut: c += [(a, "paper", 0.55), (a + 0.02, "whoosh", 0.22)]
        elif not d3: c.append((a - 0.05, "whoosh", 0.3))
    return c
def card(n):
    return [(0.30, "whoosh", 0.3), (0.35, "thud", 0.35), (0.9, "type", 0.18)]

# ───────── per chapter ─────────
def ch0():
    a = timing(0); END = frames(0) / FPS
    TF = a(6, "falls") - 0.35
    kinds = dict(drone="gallop", deck="gallop", side="gallop", wind="gwind", gauge="gwind", pov="twist", rise="twist", falls="twist",
                 section="twist", drone2="twist", pov2="close", collapse="twist", splash="twist")
    wld = world(0, END, kinds, falls_from(TF), seed=0)
    st = [(a(2, "storm") - 0.05, 0.5), (a(7, "passed") - 0.05, 0.4), (a(8, "killed"), 0.5), (a(8, "own") - 0.1, 0.4), (a(9, "wrong") - 0.05, 0.55)]
    c = transitions(0) + [(t, "stamp", v) for t, v in st]
    c += [(a(2, "Strong") - 0.1, "servo", 0.25)]
    P = {s[0]: s[1] for s in shots(0)}
    c += [(P["calc"] + 0.4, "type", 0.18), (P["school"], "pin", 0.25), (P["title"] - 0.6, "riser", 0.25)]
    mus = bed(END, [(0, 1), (a(4) - 0.1, 2), (TF, 0), (P["calc"], 1)], hits=[(TF + 4.3, 0.75), (a(8, "killed"), 0.55), (a(9, "wrong"), 0.6)],
              final=P["title"] + 0.1, seed=30, pat=3)
    return END, c, mus, wld, []

def ch1():
    a = timing(1); END = frames(1) / FPS; P = {s[0]: s[1] for s in shots(1)}
    wld = world(1, END, dict(open="open"), seed=1)
    r = dsp.rng(41)
    ev = [(P["open"] + 0.2, S2(X.applause(3.0, r, 30)) * 0.027)]
    st = [(a(2, "military") + 0.35, 0.4), (a(5, "Too") - 0.05, 0.5), (a(7, "needed") + 0.1, 0.45), (a(10, "approved") - 0.05, 0.5), (a(16, "first") - 0.05, 0.4),
          (a(17, "built") - 0.1, 0.45), (a(18, "second") - 0.1, 0.4), (a(20, "straight") - 0.05, 0.4), (a(21, "wall") - 0.05, 0.5)]
    c = card(1) + transitions(1) + [(t, "stamp", v) for t, v in st]
    c += [(P["map"] + 0.5, "pin", 0.25), (a(3), "type", 0.18), (a(6), "pin", 0.25), (a(12), "scan", 0.12), (a(17), "ticks", 0.2), (a(18), "ticks", 0.2)]
    mus = bed(END, [(0, 0), (P["map"], 1), (P["open"], 2), (P["build"], 1), (P["solid"], 2), (P["push"], 0)],
              hits=[(a(5, "Too"), 0.5), (a(21, "wall"), 0.55)], stingers=[0.3], seed=31, pat=1)
    return END, c, mus, wld, ev

def ch2():
    a = timing(2); END = frames(2) / FPS; P = {s[0]: s[1] for s in shots(2)}
    wld = world(2, END, dict(dusk="dusk", gertie="dusk", opened="dusk", pov="pov", ride="dusk", late="twist"), seed=2)
    r = dsp.rng(42)
    ev = [(P["prof"] + 0.5, S2(fan(P["quote"] - P["prof"], r)) * 0.009)]
    st = [(a(0, "finished") - 0.1, 0.4), (a(2, "Galloping") - 0.05, 0.5), (a(7, "snapped") - 0.05, 0.45), (a(8, "Nothing") - 0.05, 0.4),
          (a(9, "never") - 0.05, 0.45), (a(13, "twisted") - 0.05, 0.5), (a(16, "too") - 0.05, 0.55)]
    c = card(2) + transitions(2) + [(t, "stamp", v) for t, v in st]
    ev.append((a(7, "snapped") - 0.1, S2(X.bolt_snap(r)) * 0.015))
    c += [(P["fixA"] + 0.3, "node1", 0.25), (P["fixB"] + 0.3, "node2", 0.25), (P["fixC"] + 0.3, "node3", 0.25), (P["cal"] + 0.4, "paper", 0.3), (P["cal"] + 1.4, "hop", 0.25)]
    mus = bed(END, [(0, 0), (P["build"], 1), (P["gertie"], 2), (P["fixA"], 1), (P["model"], 2), (P["quote"], 0), (P["cal"], 1), (P["late"], 2)],
              hits=[(a(2, "Galloping"), 0.5), (a(13, "twisted"), 0.55), (a(16, "too"), 0.7)], stingers=[0.3], seed=32, pat=2)
    return END, c, mus, wld, ev

def ch3():
    a = timing(3); END = frames(3) / FPS; P = {s[0]: s[1] for s in shots(3)}
    TF = P["snap"] + 1.4
    close = ["coats", "tubby", "slide", "thrown", "crawl", "truck", "prof", "door", "bite", "back"]
    kinds = dict(wind="gwind", gallop="gallop", twist="twist", center="twist", halves="twist", snap="twist", fall="twist", **{k: "close" for k in close})
    wld = world(3, END, kinds, falls_from(TF), seed=3)
    r = dsp.rng(43)
    ev = [(a(3, "slips") - 0.05, S2(X.bolt_snap(r)) * 0.017)]
    st = [(a(1, "Harder") - 0.05, 0.4), (a(2, "breaks") - 0.1, 0.5), (a(3, "slips"), 0.45), (a(24, "50") - 0.05, 0.45)]
    c = card(3) + transitions(3) + [(t, "stamp", v) for t, v in st]
    mus = bed(END, [(0, 1), (P["gallop"], 2), (P["band"], 1), (P["twist"], 2), (P["period"], 1), (P["coats"], 0), (P["slide"], 1), (P["door"], 2), (TF, 0), (P["film"], 1)],
              hits=[(a(2, "breaks"), 0.55), (a(3, "slips"), 0.6), (TF + 4.3, 0.8)], stingers=[0.3], seed=33, pat=3)
    return END, c, mus, wld, ev

def ch4():
    a = timing(4); END = frames(4) / FPS; P = {s[0]: s[1] for s in shots(4)}
    wld = world(4, END, dict(did="close", tilt="twist", push="twist", back="twist"), seed=4)
    r = dsp.rng(44)
    ev = []
    # the swing: squeak through the bottom of every arc, a push at the back once the narration says so
    f0, tP = 0.42, a(1, "Push")
    k = 1
    while P["swing"] + k / (2 * f0) < P["story"]:
        t = P["swing"] + k / (2 * f0); ev.append((t - 0.1, S2(X.swing_squeak(r, 0.8, k % 2 == 0)) * 0.8)); k += 1
    k = 0
    while P["swing"] + (0.75 + k) / f0 < P["story"]:
        t = P["swing"] + (0.75 + k) / f0
        if t > tP: ev.append((t, S2(X.push_thump(r)) * 0.18))
        k += 1
    ev.append((P["flag"], S2(X.flag_flutter(P["paper"] - P["flag"], r)) * 0.05))
    st = [(a(2, "broke") - 0.05, 0.45), (a(3, "perfect") - 0.05, 0.4), (a(4, "rhythm") - 0.05, 0.45), (a(7, "match") - 0.05, 0.45), (a(15, "perfect") - 0.05, 0.45),
          (a(17, "limit") - 0.05, 0.45), (a(19, "flutter") - 0.05, 0.5), (a(21, "wrong") - 0.05, 0.6)]
    c = card(4) + transitions(4) + [(t, "stamp", v) for t, v in st]
    c += [(P["word"] + 0.3 + 0.35 * i, "pop", 0.2) for i in range(5)] + [(P["book"] + 0.3, "paper", 0.3), (P["clocks"] + 0.4, "ticks", 0.25), (P["who"] + 0.2, "blip", 0.25)]
    mus = bed(END, [(0, 0), (P["word"], 1), (P["did"], 2), (P["side"], 1), (P["tilt"], 2), (P["flag"], 1), (P["paper"], 0)],
              hits=[(a(2, "broke"), 0.5), (a(21, "wrong"), 0.7)], stingers=[0.3], seed=34, pat=1)
    return END, c, mus, wld, ev

def ch5():
    a = timing(5); END = frames(5) / FPS; P = {s[0]: s[1] for s in shots(5)}
    wld = world(5, END, dict(gone="after"), seed=5)
    st = [(a(0, "pay") - 0.1, 0.45), (a(2, "worthless") - 0.05, 0.5), (a(5, "larceny") - 0.1, 0.55), (a(11, "earned") - 0.05, 0.5)]
    c = card(5) + transitions(5) + [(t, "stamp", v) for t, v in st]
    c += [(P["stack"] + 0.3 + 0.12 * i, "paper", 0.2) for i in range(7)] + [(P["agent"] + 1.0 + 0.25 * i, "pop", 0.12) for i in range(8)]
    c += [(a(7, "450"), "print", 0.25), (a(8, "contents"), "print", 0.25), (a(8, "Tubby"), "pop", 0.25), (P["scrap"] + 0.6, "strike", 0.25)]
    mus = bed(END, [(0, 0), (P["stack"], 1), (P["scrap"], 0)], hits=[(a(2, "worthless"), 0.55), (a(5, "larceny"), 0.6)], stingers=[0.3], seed=35, pat=2)
    return END, c, mus, wld, []

def ch6():
    a = timing(6); END = frames(6) / FPS; P = {s[0]: s[1] for s in shots(6)}
    TF = P["cheap"] - 1.6  # the cheap shot starts 1.6 s after the first piece let go
    wld = world(6, END, dict(cheap="twist"), [(t, i) for t, i in falls_from(TF) if t + 4.3 >= P["cheap"] - 0.2 and t + 4.3 < P["next"]], seed=6)
    r = dsp.rng(46)
    ev = [(P["tunnel"] + 0.3, S2(fan(P["others"] - P["tunnel"], r)) * 0.009), (P["reef"] + 0.1, S2(underwater(P["cheap"] - P["reef"], r)) * 0.025)]
    st = [(a(0, "stiffness") - 0.15, 0.5), (a(1, "through") - 0.1, 0.4), (a(2, "built") - 0.15, 0.45), (a(4, "standing") - 0.25, 0.5), (a(9, "found") - 0.1, 0.5)]
    c = card(6) + transitions(6) + [(t, "stamp", v) for t, v in st]
    c += [(a(0, "10") + 0.14 * i, "click", 0.25) for i in range(10)] + [(a(6, "180"), "sweep", 0.2), (a(7, "National") - 0.2, "chime", 0.25)]
    c += [(a(9, "81") + 0.1 * i, "click", 0.2) for i in range(8)] + [(a(9, "13") + 0.04 * i, "pop", 0.12) for i in range(13)]
    mus = bed(END, [(0, 0), (P["years"], 1), (P["reef"], 0), (P["cheap"], 2), (P["next"], 1)],
              hits=[(a(4, "standing"), 0.5), (a(8, "lasted"), 0.7)], stingers=[0.3], final=P["end"] + 0.1, seed=36, pat=1)
    return END, c, mus, wld, ev

CH = {0: ch0, 1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6}
MUSIC_GAIN = 0.11      # bed −20.5 LUFS → about −39.7; the narration sits at about −26
WORLD_GAIN = 0.025     # calibrated: a twisting shot sits ~12 dB under the voice, the splashes peak ~6 dB under
SFX_GAIN = 0.4
if __name__ == "__main__":
    for n in [int(x) for x in sys.argv[1:]] or list(CH):
        END, cues, mus, wld, ev = CH[n]()
        N = round(END * SR)
        buf = np.zeros((2, N), np.float32)
        def place(x, t, g):
            i = int(round(t * SR)); a_, b_ = max(0, i), min(N, i + x.shape[1])
            if b_ > a_: buf[:, a_:b_] += g * x[:, a_ - i:b_ - i]
        nar = load(f"videos/04-tacoma-bridge/ep/voice{n}/narration.wav")
        place(nar, LEAD0 if n == 0 else LEAD, 1.0)
        place(mus, 0, MUSIC_GAIN)
        place(wld.astype(np.float32), 0, WORLD_GAIN)
        for t, x in ev: place(x.astype(np.float32), t, 1.0)
        cache = {}
        for t, name, v in cues:
            if name not in cache: cache[name] = load(f"public/sfx-lib/{name}.wav")
            place(cache[name], max(0, t), v * SFX_GAIN)
        wavfile.write(f"out/ep2/mix{n}.wav", SR, buf.T)
        nl = dsp.integrated(nar)
        print(f"S{n}: {END:.2f}s ({frames(n)} fr), {len(cues)} cues, nar {nl:.1f}, music {dsp.integrated(mus * MUSIC_GAIN):.1f}, "
              f"world {dsp.integrated(wld * WORLD_GAIN) if np.abs(wld).max() > 0 else -99:.1f} (max-mom {dsp.momentary_max(wld * WORLD_GAIN) if np.abs(wld).max() > 0 else -99:.1f}), "
              f"mix {dsp.integrated(buf):.1f}, peak {np.abs(buf).max():.2f}", flush=True)
