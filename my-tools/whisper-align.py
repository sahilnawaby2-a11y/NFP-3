"""Word timing of a voice recording against its known script (Whisper, no ElevenLabs credits) — replaces
tools/eleven-align.mjs and writes the same output: [{ si, wi, w, s, e }] (si = sentence = script line).
How: Whisper hears the words with timestamps (the script is its spelling hint), then the script is matched to what was
heard letter by letter (sound-alike letters merged), so every script word gets the time of the sounds it matched;
a word Whisper missed gets the gap between its neighbours.
Usage: python3 my-tools/whisper-align.py <audio> <script.txt> <out-words.json> [--lang fa] [--model turbo]"""
import argparse
import difflib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from whisper_common import norm, transcribe  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("audio")
ap.add_argument("script")
ap.add_argument("out")
ap.add_argument("--lang", default="fa")
ap.add_argument("--model", default="turbo")
a = ap.parse_args()

lines = [l.strip() for l in open(a.script, encoding="utf8").read().splitlines() if l.strip()]
toks = [{"si": si, "wi": wi, "w": w} for si, l in enumerate(lines) for wi, w in enumerate(l.split())]
_, heard = transcribe(a.audio, a.lang, a.model, " ".join(lines)[:600])

# letters heard, each with its time (spread evenly inside its word)
H, HT = [], []
for w in heard:
    n = norm(w["text"])
    for k, ch in enumerate(n):
        H.append(ch)
        HT.append((w["start"] + (w["end"] - w["start"]) * k / len(n), w["start"] + (w["end"] - w["start"]) * (k + 1) / len(n)))
# letters of the script, each with its token
S, ST = [], []
for i, t in enumerate(toks):
    for ch in norm(t["w"]):
        S.append(ch)
        ST.append(i)
m = [None] * len(S)
for b in difflib.SequenceMatcher(None, S, H, autojunk=False).get_matching_blocks():
    for k in range(b.size):
        m[b.a + k] = b.b + k
span = {}
for k, i in enumerate(ST):
    if m[k] is not None:
        s, e = HT[m[k]]
        lo, hi = span.get(i, (s, e))
        span[i] = (min(lo, s), max(hi, e))
# words with nothing matched: share the gap between their timed neighbours
miss = 0
for i, t in enumerate(toks):
    if i in span:
        t["s"], t["e"] = span[i]
        continue
    miss += 1
    p = next((j for j in range(i - 1, -1, -1) if j in span), None)
    q = next((j for j in range(i + 1, len(toks)) if j in span), None)
    lo = span[p][1] if p is not None else 0.0
    hi = span[q][0] if q is not None else (heard[-1]["end"] if heard else lo + 0.3)
    run = [j for j in range((p if p is not None else -1) + 1, q if q is not None else len(toks))]
    k = run.index(i)
    step = max(hi - lo, 0.02 * len(run)) / len(run)
    t["s"], t["e"] = lo + k * step, lo + (k + 1) * step
for t in toks:
    t["s"], t["e"] = round(t["s"], 3), round(max(t["e"], t["s"] + 0.02), 3)
json.dump(toks, open(a.out, "w", encoding="utf8"), ensure_ascii=False)
for si in range(len(lines)):
    ws = [t for t in toks if t["si"] == si]
    print(si, f"{ws[0]['s']:.2f} → {ws[-1]['e']:.2f} |", " ".join(t["w"] for t in ws))
print(f"{len(toks)} words, {miss} not heard (timed between neighbours) → {a.out}")
