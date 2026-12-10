"""Check every narration take by ear with local Whisper (no ElevenLabs credits) — replaces step 2 of
tools/doc-voices.mjs. Run doc-voices with --no-verify (ElevenLabs only makes the voices), then this.
Writes <dir>/vo/verify.json in the same shape ({ "<nn>-<k>": { score, heard, dur } }) and prints the best take per line.
Score = 1 − edit distance / length, on text with sound-alike letters merged (ع/ا, ذ/ز/ض/ظ, ث/س/ص, ط/ت, ح/ه, غ/ق),
because Whisper spells by ear. The audio is heard without the script as a hint, so a wrong word stays wrong.
Usage: python3 my-tools/whisper-verify.py <dir> [--model turbo]"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from whisper_common import lev, norm, transcribe  # noqa: E402

args = [x for x in sys.argv[1:] if not x.startswith("--")]
name = sys.argv[sys.argv.index("--model") + 1] if "--model" in sys.argv else "turbo"
if "--model" in sys.argv:
    args.remove(name)
d = args[0]
L = json.load(open(os.path.join(d, "lines.json"), encoding="utf8"))
V = json.load(open(os.path.join(d, "voices.json"), encoding="utf8"))
lang = {"fas": "fa"}.get(V.get("lang", "fa"), V.get("lang", "fa"))
OUT = os.path.join(d, "vo")
vf = os.path.join(OUT, "verify.json")
cache = json.load(open(vf, encoding="utf8")) if os.path.exists(vf) else {}
keys = sorted(f[:-4] for f in os.listdir(OUT) if re.fullmatch(r"\d+-\d+\.mp3", f) and f[:-4] not in cache)
for key in keys:
    line = next(x for x in L if x["n"] == int(key.split("-")[0]))
    path = os.path.join(OUT, key + ".mp3")
    heard, _ = transcribe(path, lang, name)
    target = norm(line.get("check") or line["fa"])
    h = norm(heard)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                               capture_output=True, text=True).stdout)
    cache[key] = {"score": round(max(0.0, 1 - lev(target, h) / max(len(target), 1)), 3), "heard": heard, "dur": round(dur, 2), "by": "whisper-" + name}
    json.dump(cache, open(vf, "w", encoding="utf8"), ensure_ascii=False, indent=1)
for line in L:
    ks = sorted(((k, v) for k, v in cache.items() if int(k.split("-")[0]) == line["n"]), key=lambda kv: -kv[1]["score"])
    best = ks[0] if ks else None
    flag = "  ⚠ listen / rewrite" if not best or best[1]["score"] < 0.85 else ""
    print(f"{line['n']:02d} {line.get('sp', '')} best {best[0] if best else '-'} score {best[1]['score'] if best else '-'}{flag}")
