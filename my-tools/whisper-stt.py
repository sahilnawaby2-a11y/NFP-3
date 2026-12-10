"""Local speech-to-text with word timestamps (Whisper, no ElevenLabs credits). Same JSON shape as tools/eleven-stt.mjs
(Scribe: { text, language_code, words: [{ text, start, end, type, speaker_id }] }), so every kit tool that reads
eleven-stt output (tools/lib/words.mjs, duck-words, captions…) reads this too. Also writes <out>.srt.
No speaker separation (Whisper has none): every word is speaker_0.
Usage: python3 my-tools/whisper-stt.py <audio|video> <out.json> [--lang fa] [--model turbo] [--prompt "names, terms"]
  --prompt: names and rare words that are said in the audio (spelling hints, e.g. "فرخنده، شاه‌دوشمشیره، کابل")."""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from whisper_common import transcribe  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("audio")
ap.add_argument("out")
ap.add_argument("--lang", default="fa")
ap.add_argument("--model", default="turbo")
ap.add_argument("--prompt", default=None)
a = ap.parse_args()
lang = {"fas": "fa", "spa": "es", "eng": "en"}.get(a.lang, a.lang)

text, words = transcribe(a.audio, lang, a.model, a.prompt)
out = {"language_code": lang, "text": text, "model": "whisper-" + a.model,
       "words": [dict(w, type="word", speaker_id="speaker_0") for w in words]}
json.dump(out, open(a.out, "w", encoding="utf8"), ensure_ascii=False, indent=1)


def ts(t):
    return f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"


# subtitles: lines of ≤ 7 words, broken at sentence ends
cues, cur = [], []
for w in words:
    cur.append(w)
    if len(cur) >= 7 or w["text"][-1:] in ".!?؟…":
        cues.append(cur)
        cur = []
if cur:
    cues.append(cur)
srt = os.path.splitext(a.out)[0] + ".srt"
with open(srt, "w", encoding="utf8") as f:
    for i, c in enumerate(cues, 1):
        f.write(f"{i}\n{ts(c[0]['start'])} --> {ts(c[-1]['end'])}\n{' '.join(w['text'] for w in c)}\n\n")
print(f"whisper-{a.model} · {len(words)} words · {words[-1]['end'] if words else 0:.1f}s → {a.out} + {srt}")
