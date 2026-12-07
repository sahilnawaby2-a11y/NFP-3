# Blueprint Files 001 · full episode audio, per chapter: code-made music bed (same palette as the cold open:
# D-phrygian pluck ostinato, clock ticks, low drone, timpani hits) + sfx-lib cues + narration → out/ep/mixN.wav
# usage: python3 videos/03-antwerp-heist/ep/audio.py 1 [2 …]
import sys, os, re, json, subprocess, numpy as np
sys.path.insert(0, "/home/user/NFP-3/.claude/skills/video-boost/audio")
import dsp, instruments as I
from scipy.io import wavfile

ROOT = "/home/user/NFP-3"
LEAD, TAIL, ENDSCREEN = 2.4, 0.9, 8.0
SR = dsp.SR
BPM = 100; B = 60 / BPM
m2f = I.m2f
os.makedirs(f"{ROOT}/out/ep", exist_ok=True)

def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())
def timing(n):
    W = json.load(open(f"{ROOT}/src/v03/ep/words-{n}.json"))
    for w in W: w["s"] += LEAD; w["e"] += LEAD
    def at(si, word=None, nth=0):
        L = [w for w in W if w["si"] == si]
        if not word: return L[0]["s"]
        m = [w for w in L if norm(w["w"]).startswith(norm(word))]
        if not m: raise SystemExit(f"S{n}: no {word!r} in sentence {si}")
        return m[min(nth, len(m) - 1)]["s"]
    end = max(w["e"] for w in W) + TAIL
    return at, end

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()

# ───────── the music bed ─────────
PAT = {1: [50, 50, 51, 50, 50, 50, 48, 50], 2: [50, 53, 51, 50, 50, 55, 53, 51], 3: [50, 50, 51, 53, 50, 50, 48, 46]}
def bed(END, energy, hits=(), stingers=(), final=None, seed=11, pat=1, quiet=()):
    """energy: [(t0, level)] step function, level 0 = drone + lonely tick, 1 = pulse + ticks, 2 = + octave + tension line"""
    r = dsp.rng(seed)
    buf = np.zeros((2, dsp.ns(END + 4)))
    lvl = lambda t: max([e for (s, e) in energy if s <= t] or [0])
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
    # a sparse high tension line wherever the level is 2
    mel = [62, 63, 62, 60, 62, 63, 65, 63]
    t, j = 0.0, 0
    while t < END - 1:
        if lvl(t) >= 2 and not isq(t):
            dsp.place(buf, dsp.pan(I.vibes(m2f(mel[j % 8] + 12), vel=0.30, r=r, dur=1.2), 0.1), t, 0.28)
            j += 1
        t += 2 * B
    for at, v in hits:
        dsp.place(buf, I.timpani(m2f(38), vel=v, r=r, dur=1.8), at, 0.8)
    for at in stingers:  # chapter-card stinger: drum + D minor arpeggio
        dsp.place(buf, I.timpani(m2f(38), vel=0.8, r=r, dur=2.4), at, 0.85)
        for k, n in enumerate([38, 45, 50, 53, 57]):
            dsp.place(buf, I.pluck(m2f(n), vel=0.45, r=r, dur=2.2, bright=0.35), at + k * 0.03, 0.3)
    if final is not None:
        for tt, v in I.snare_roll(final - 1.8, final - 0.03, 0.04, 0.35, r):
            dsp.place(buf, dsp.pan(I.snare(vel=v, r=r, dur=0.12, snappy=0.6), 0.1), tt, 0.3)
        dsp.place(buf, I.timpani(m2f(38), vel=1.0, r=r, dur=3.2), final, 0.95)
        for k, n in enumerate([38, 45, 50, 53, 57, 62]):
            dsp.place(buf, I.pluck(m2f(n), vel=0.5, r=r, dur=3.5, bright=0.35), final + k * 0.025, 0.35)
        dsp.place(buf, I.pad([m2f(38), m2f(45), m2f(50), m2f(53)], max(2, END - final), vel=0.36, r=r, att=0.05, rel=2.8, warm=800), final, 0.55)
    ir = dsp.make_ir(1.4, 5, hf=0.55)
    mix = dsp.hp(buf + 0.3 * dsp.convolve_st(buf, ir), 35)[:, :dsp.ns(END)]
    mix = dsp.norm_to(mix, -20.5, mode="integrated")  # same level as the cold-open bed
    fi, fo = dsp.ns(0.03), dsp.ns(1.2)
    mix[:, :fi] *= np.linspace(0, 1, fi); mix[:, -fo:] *= np.linspace(1, 0, fo)
    return mix.astype(np.float32)

# ───────── per-chapter cue sheets ─────────
def common(at, shots):
    c = [(0.30, "whoosh", 0.3), (0.35, "thud", 0.35), (0.9, "type", 0.18)]
    c += [(s, "whoosh", 0.26) for s in shots[1:]]
    return c

def ch1():
    at, END = timing(1)
    TM = dict(few=at(1, "few"), middle=at(4), draw=at(7), paper=at(27), nobody=at(27, "nobody"), weak=at(28, "weakness"), rough=at(1, "rough"),
              cameras=at(3, "cameras"), priv=at(3, "private"), police=at(3, "police"), fortress=at(2, "fortress"), n189=at(8, "189"), key=at(9, "key"),
              combo=at(9, "combination"), door=at(10, "door"), stacks=at(11, "stacks"), walk=at(29, "walk"), center=at(4, "center"), vault=at(6, "vault"))
    LS = [at(si) for si in [12, 13, 14, 17, 18, 21, 22, 23, 24, 26]]
    shots = [0, LEAD - 0.15, TM["few"] - 0.35, TM["middle"] - 0.3, TM["draw"] - 0.3, LS[0] - 0.35, TM["paper"] - 0.3]
    c = common(at, shots)
    c += [(TM["rough"] + i * 0.16, "pop", 0.18) for i in range(8)]
    c += [(TM["cameras"], "servo", 0.25), (TM["priv"], "blip", 0.25), (TM["police"], "blip", 0.25), (TM["fortress"], "stamp", 0.35)]
    c += [(TM["center"], "pin", 0.3), (TM["vault"], "thud", 0.3), (TM["n189"], "ticks", 0.28), (TM["key"], "click", 0.4), (TM["combo"], "servo", 0.25), (TM["door"], "lock", 0.4), (TM["stacks"], "riser", 0.18)]
    c += [(l, "node1" if i % 2 else "node2", 0.3) for i, l in enumerate(LS)]
    c += [(TM["nobody"], "stamp", 0.5), (TM["weak"], "error", 0.3), (TM["walk"], "steps", 0.2)]
    mus = bed(END, [(0, 1), (LS[0] - 0.4, 2), (TM["paper"] - 0.3, 1), (TM["weak"], 0)], hits=[(TM["nobody"], 0.6), (TM["weak"], 0.7)], stingers=[0.3], seed=21)
    return END, c, mus

def ch2():
    at, END = timing(2)
    T = lambda si, w=None, n=0: at(si, w, n)
    SH = [0, LEAD - 0.15, T(3) - 0.3, T(7) - 0.3, T(9) - 0.25, T(10) - 0.3, T(13) - 0.3, T(14) - 0.3]
    c = common(at, SH)
    c += [(T(0, "leonardo"), "type", 0.25), (T(2, "professional") + 0.5, "stamp", 0.5), (T(2, "turin"), "pin", 0.3), (T(4, "rented"), "stamp", 0.3),
          (T(6, "vault"), "lock", 0.3), (T(8, "hello"), "chime", 0.2), (T(7, "two"), "ticks", 0.25),
          (T(9, "who"), "blip", 0.25), (T(9, "when"), "blip", 0.25), (T(9, "how"), "blip", 0.25),
          (T(10, "camera"), "servo", 0.25), (T(11, "dialed"), "click", 0.35), (T(11, "stored"), "scan", 0.12), (T(12), "stamp", 0.45),
          (T(13, "knew"), "node1", 0.3), (T(15), "node2", 0.3), (T(16), "node2", 0.3), (T(17), "node2", 0.3), (T(18, "speedy"), "node2", 0.3), (T(19) + 0.1, "stamp", 0.5)]
    mus = bed(END, [(0, 1), (T(10) - 0.3, 0), (T(13) - 0.3, 1), (T(14) - 0.3, 2)], hits=[(T(2, "professional") + 0.5, 0.55), (T(19), 0.7)], stingers=[0.3], seed=22, pat=2)
    return END, c, mus

def ch3():
    at, END = timing(3)
    T = at
    SH = [0, LEAD - 0.15, T(1) - 0.3, T(5) - 0.3, T(10) - 0.3, T(12) - 0.3, T(15) - 0.3, T(18) - 0.3, T(19) - 0.3, T(21) - 0.3]
    c = common(at, SH)
    c += [(T(1, "warm"), "error", 0.25), (T(2, "sprayed"), "v03-spray", 0.45), (T(4, "fine"), "chime", 0.25),
          (T(6, "unscrewed"), "servo", 0.25), (T(6, "tape"), "paper", 0.3), (T(7, "aluminum"), "strike", 0.3), (T(8, "open"), "lock", 0.35), (T(9, "closed"), "blip", 0.3),
          (T(10, "code"), "click", 0.35), (T(10, "long"), "lock", 0.35), (T(12, "tape"), "paper", 0.35), (T(13, "on"), "click", 0.45),
          (T(16, "polystyrene"), "steps", 0.2), (T(17, "fixed"), "scan", 0.12), (T(18, "crowbar") + 0.2, "strike", 0.5), (T(18, "crowbar") + 0.3, "stamp", 0.45),
          (T(20, "broken"), "node1", 0.3), (T(20, "fooled"), "stamp", 0.4), (T(22, "screams"), "error", 0.3), (T(22, "fooled"), "chime", 0.3)]
    mus = bed(END, [(0, 1), (T(1) - 0.3, 2), (T(19) - 0.3, 1)], hits=[(T(13, "on") + 0.15, 0.6), (T(18, "crowbar") + 0.3, 0.6), (T(20, "fooled"), 0.75)], stingers=[0.3], seed=23, pat=3)
    return END, c, mus

def ch4():
    at, END = timing(4)
    T = at
    SH = [0, LEAD - 0.15, T(3) - 0.3, T(5) - 0.3, T(7) - 0.3, T(8) - 0.3, T(10) - 0.3, T(13) - 0.3]
    c = common(at, SH)
    c += [(T(0, "fifteenth"), "pop", 0.3), (T(0, "sixteenth"), "pop", 0.3), (T(1, "valentine"), "chime", 0.25), (T(2, "closed"), "lock", 0.3),
          (T(4, "key"), "click", 0.35), (T(4, "combination"), "servo", 0.25)]
    # the crank: a click per door opening (accelerating), then the counter lands
    o0, f0, r1, r2, cap = T(5, "brought"), T(5, "opened"), 2.5, 17, 57
    n, t = 0, o0
    while n < cap:
        t = o0 + n / r1 if n < (f0 - o0) * r1 else f0 + (n - (f0 - o0) * r1) / r2
        c.append((t, "click", 0.22 if n % 3 else 0.3)); n += 1
    c += [(T(6, "109"), "stamp", 0.35), (T(6, "189"), "blip", 0.3)]
    c += [(T(7, w), "pop", 0.35) for w in ["loose", "gold", "silver", "jewellery", "cash", "bonds"]]
    c += [(T(8, "walked"), "steps", 0.25), (T(9, "drove"), "whoosh", 0.3), (T(9, "apartment"), "pin", 0.3),
          (T(10, "opened") + 0.12, "thud", 0.45), (T(12, "papers"), "paper", 0.3),
          (T(13), "error", 0.25), (T(13, "no", 1), "error", 0.25), (T(13, "no", 2), "error", 0.25), (T(14, "politely") + 0.1, "stamp", 0.55)]
    mus = bed(END, [(0, 1), (T(5) - 0.3, 2), (T(10) - 0.3, 0), (T(13) - 0.3, 1)], hits=[(T(10, "opened") + 0.12, 0.75), (T(14, "politely") + 0.1, 0.8)], stingers=[0.3], seed=24)
    return END, c, mus

def ch5():
    at, END = timing(5)
    T = at
    SH = [0, LEAD - 0.15, T(3) - 0.3, T(4, "woods") + 0.1, T(5) - 0.3, T(7) - 0.3, T(10) - 0.3, T(11) - 0.3, T(13) - 0.3]
    c = common(at, SH)
    c += [(T(1, "evidence") + 0.1, "stamp", 0.5), (T(2), "pop", 0.3), (T(2, "tape"), "pop", 0.3), (T(2, "tools"), "pop", 0.3), (T(2, "trash"), "paper", 0.3),
          (T(4, "dumped") + 0.15, "thud", 0.4), (T(4, "e19"), "pin", 0.3), (T(4, "between") + 0.6, "pin", 0.35),
          (T(5, "august"), "type", 0.22), (T(6, "called"), "notif", 0.3), (T(6, "called") + 0.6, "notif", 0.25),
          (T(8), "blip", 0.25), (T(8, "videotape"), "blip", 0.25), (T(8, "things"), "blip", 0.25), (T(9, "half"), "chime", 0.3),
          (T(10), "scan", 0.12), (T(10, "team"), "match", 0.45), (T(10, "team"), "stamp", 0.4),
          (T(11, "twenty"), "ticks", 0.3), (T(11, "walked"), "steps", 0.22), (T(12, "waiting") + 0.5, "stamp", 0.55), (T(14, "sandwich") + 0.1, "thud", 0.5)]
    mus = bed(END, [(0, 1), (T(4) - 0.3, 0), (T(7) - 0.3, 1), (T(10) - 0.3, 2), (T(13) - 0.3, 0)], hits=[(T(1, "evidence") + 0.1, 0.6), (T(12, "waiting") + 0.5, 0.7)],
              stingers=[0.3], final=T(14, "did") - 0.1, seed=25, pat=2)
    return END, c, mus

def ch6():
    at, talk = timing(6)
    END = talk + ENDSCREEN
    T = at
    SH = [0, LEAD - 0.15, T(8) - 0.3, T(10) - 0.3, T(13) - 0.3, T(15) - 0.3]
    c = common(at, SH)
    # the receipt printer: a print burst per line
    for x in [LEAD + 0.05, LEAD + 0.35, LEAD + 0.65, T(1), T(2), T(2, "tape"), T(2, "crowbar"), T(2, "polystyrene"), T(2, "aluminum"), T(2, "one"),
              T(3), T(4), T(5), T(5, "insurance"), T(7), T(7, "couldn"), T(10), T(11), T(12)]:
        c.append((x - 0.1, "print", 0.28))
    c += [(T(3, "109"), "blip", 0.3), (T(4, "more"), "ticks", 0.25), (T(6) + 0.2, "stamp", 0.5), (T(8, "ten"), "thud", 0.45), (T(8, "five"), "thud", 0.35),
          (T(9, "never"), "error", 0.25), (T(10, "nothing"), "stamp", 0.35), (T(11, "almost"), "blip", 0.3), (T(12, "seen") - 0.2, "stamp", 0.4)]
    c += [(T(13) + 0.2 + k * 0.11, "pop", 0.12) for k in range(30)]
    c += [(T(14, "lunch"), "stamp", 0.55), (T(15) - 0.2, "riser", 0.2), (T(16), "whoosh", 0.3)]
    mus = bed(END, [(0, 0), (T(4) - 0.3, 1), (T(8) - 0.3, 0), (T(13) - 0.3, 1), (T(14), 2)], hits=[(T(6) + 0.2, 0.55), (T(9, "never"), 0.6)],
              stingers=[0.3], final=T(15) - 0.05, seed=26)
    return END, c, mus

CH = {1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6}
MUSIC_GAIN = 0.16
for n in [int(a) for a in sys.argv[1:]] or list(CH):
    END, cues, mus = CH[n]()
    N = int(round(END * SR))
    buf = np.zeros((2, N), np.float32)
    def place(x, t, g):
        i = int(round(t * SR)); a, b = max(0, i), min(N, i + x.shape[1])
        if b > a: buf[:, a:b] += g * x[:, a - i:b - i]
    place(load(f"{ROOT}/public/v03ep/nar{n}.wav"), LEAD, 1.0)
    place(mus, 0, MUSIC_GAIN)
    cache = {}
    for t, name, v in cues:
        if name not in cache: cache[name] = load(f"{ROOT}/public/sfx-lib/{name}.wav")
        place(cache[name], max(0, t), v * 0.8)
    wavfile.write(f"{ROOT}/out/ep/mix{n}.wav", SR, buf.T)
    print(f"S{n}: {END:.2f}s, {len(cues)} cues, peak {np.abs(buf).max():.2f}")
