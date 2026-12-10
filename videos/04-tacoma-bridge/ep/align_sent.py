"""Word timing for a Fish narration, sentence by sentence (short clips: fast on CPU, no long-audio hallucination loops).
Each trimmed sentence clip (<voice>/_build/sNN.wav, from `fish-tts.mjs build`) is heard by local Whisper with word
timestamps; the script's letters are matched to the heard letters; times are shifted by where the clip sits in the
narration (the first word of the sentence in the fish words.json, which is exact to ~0.02 s).
Usage: python3 align_sent.py <lines.txt> <voiceDir> <words.fish.json> <out words.json> [--model small.en]"""
import difflib, json, os, re, sys

sys.path.insert(0, "/home/user/NFP-3/my-tools")
from whisper_common import transcribe  # noqa: E402

lines_f, vd, fish_f, out_f = sys.argv[1:5]
MODEL = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "small.en"
lines = [l.strip() for l in open(lines_f, encoding="utf8") if l.strip()]
toks = [[t.split("|")[-1] for t in l.split()] for l in lines]
fish = json.load(open(fish_f))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
out = []
for si, tk in enumerate(toks):
    fw = [w for w in fish if w["si"] == si]
    T = fw[0]["s"] - 0.02
    wav = os.path.join(vd, "_build", f"s{si:02d}.wav")
    _, heard = transcribe(wav, lang="en", name=MODEL, prompt=lines[si].replace("|", " "))
    H, HT = [], []
    for w in heard:
        n = norm(w["text"])
        for k, ch in enumerate(n):
            H.append(ch); HT.append((w["start"] + (w["end"] - w["start"]) * k / len(n), w["start"] + (w["end"] - w["start"]) * (k + 1) / len(n)))
    S, ST = [], []
    for i, t in enumerate(tk):
        for ch in norm(t):
            S.append(ch); ST.append(i)
    got = [[None, None] for _ in tk]
    for a, b, n in difflib.SequenceMatcher(None, S, H, autojunk=False).get_matching_blocks():
        for j in range(n):
            i = ST[a + j]; s, e = HT[b + j]
            got[i][0] = s if got[i][0] is None else min(got[i][0], s)
            got[i][1] = e if got[i][1] is None else max(got[i][1], e)
    # fill gaps: a missed word takes the span between its neighbours (shared evenly)
    ends = (fw[0]["s"] - T, fw[-1]["e"] - T)
    i = 0
    while i < len(tk):
        if got[i][0] is not None: i += 1; continue
        j = i
        while j < len(tk) and got[j][0] is None: j += 1
        lo = got[i - 1][1] if i > 0 else ends[0]
        hi = got[j][0] if j < len(tk) else ends[1]
        n = j - i
        for m in range(n): got[i + m] = [lo + (hi - lo) * m / n, lo + (hi - lo) * (m + 1) / n]
        i = j
    for wi, (s, e) in enumerate(got):
        out.append({"si": si, "wi": wi, "w": tk[wi], "s": round(T + s, 3), "e": round(T + max(e, s + 0.05), 3)})
    print(si, f"{T + got[0][0]:.2f} → {T + got[-1][1]:.2f}", " ".join(tk)[:60], flush=True)
json.dump(out, open(out_f, "w"))
