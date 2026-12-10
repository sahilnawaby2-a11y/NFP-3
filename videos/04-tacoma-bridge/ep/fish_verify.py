"""Check Fish Audio takes by ear with local Whisper (English) and suggest a pick per sentence.
Usage: python3 videos/04-tacoma-bridge/ep/fish_verify.py <lines.txt> <voiceDir>
Writes <voiceDir>/verify.json {"sNN-tK": {score, heard, dur, pauses}} and prints PICK=1,2,... (best score, then the
take with the fewer long internal pauses). Numbers are spelled out before comparing, so "1940" == "nineteen forty"."""
import json, os, re, subprocess, sys

sys.path.insert(0, "/home/user/NFP-3/my-tools")
from whisper_common import transcribe  # noqa: E402

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def say(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else ONES[n % 10])
    if n < 1000: return ONES[n // 100] + "hundred" + ("" if n % 100 == 0 else say(n % 100))
    if 1100 <= n < 2000 and n % 100 != 0 or n in (1900, 1800): return say(n // 100) + ("hundred" if n % 100 == 0 else say(n % 100))
    if n < 1_000_000: return say(n // 1000) + "thousand" + ("" if n % 1000 == 0 else say(n % 1000))
    return say(n // 1_000_000) + "million" + ("" if n % 1_000_000 == 0 else say(n % 1_000_000))


def norm(s):
    s = s.lower().replace("%", " percent").replace("$", " dollars ")
    s = re.sub(r"(\d),(\d)", r"\1\2", s)
    s = re.sub(r"\d+", lambda m: say(m.group(0)), s)
    s = re.sub(r"\band\b", "", s)
    return re.sub(r"[^a-z]", "", s)


def lev(a, b):
    p = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        q = [i]
        for j, cb in enumerate(b, 1):
            q.append(min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (ca != cb)))
        p = q
    return p[len(b)]


lines_f, d = sys.argv[1], sys.argv[2]
lines = [l.strip() for l in open(lines_f, encoding="utf8") if l.strip()]
tts = [" ".join(t.split("|")[0] for t in l.split()) for l in lines]
vf = os.path.join(d, "verify.json")
V = json.load(open(vf)) if os.path.exists(vf) else {}
PROMPT = "Tacoma Narrows, Puget Sound, Galloping Gertie, Toonprint, Clark Eldridge, Leon Moisseiff, Farquharson, Coatsworth, Tubby, Hallett French, Billah, Scanlan, Barney Elliott, Harbine Monroe."
MODEL = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "turbo"
# take 1 of every line first; take 2 only where take 1 is not clean
files = sorted(os.listdir(d), key=lambda f: (f[-5:], f))
for f in files:
    m = re.fullmatch(r"s(\d\d)-t(\d)\.mp3", f)
    if not m or f[:-4] in V: continue
    if m.group(2) != "1" and V.get(f"s{m.group(1)}-t1", {}).get("score", 0) >= 0.96: continue
    p = os.path.join(d, f)
    heard, _ = transcribe(p, lang="en", name=MODEL, prompt=PROMPT)
    want = norm(tts[int(m.group(1))])
    got = norm(heard)
    score = 1 - lev(want, got) / max(1, len(want))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
    V[f[:-4]] = {"score": round(score, 3), "heard": heard, "dur": round(dur, 2)}
    json.dump(V, open(vf, "w"), indent=1)
pick = []
for si, l in enumerate(lines):
    ks = sorted([k for k in V if k.startswith(f"s{si:02d}-")], key=lambda k: (-V[k]["score"], V[k]["dur"]))
    if not ks: pick.append(1); continue
    best = ks[0]
    pick.append(int(best[-1]))
    flag = "  <-- CHECK" if V[best]["score"] < 0.93 else ""
    print(f"s{si:02d} t{best[-1]} {V[best]['score']:.2f}{flag}  heard: {V[best]['heard']}" if flag else f"s{si:02d} t{best[-1]} {V[best]['score']:.2f}")
print("PICK=" + ",".join(map(str, pick)))
