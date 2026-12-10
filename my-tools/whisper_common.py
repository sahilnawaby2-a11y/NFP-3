"""Shared bits for the local Whisper tools (no ElevenLabs credits). Run `bash my-tools/whisper-setup.sh` first."""
import os
import re
import sys

os.environ.setdefault("TQDM_DISABLE", "1")
_MODELS = {}
START_SHIFT = 0.08


def model(name="turbo"):
    try:
        import whisper
    except ImportError:
        sys.exit("✗ whisper is not installed — run: bash my-tools/whisper-setup.sh")
    if name not in _MODELS:
        _MODELS[name] = whisper.load_model(name, device="cpu")
    return _MODELS[name]


def transcribe(audio, lang="fa", name="turbo", prompt=None):
    """→ (text, [{text, start, end}]) with word timestamps"""
    r = model(name).transcribe(audio, language=lang, word_timestamps=True, fp16=False,
                               initial_prompt=prompt, condition_on_previous_text=False)
    # Whisper puts word starts ~0.1 s early (measured against ElevenLabs timestamps on a Persian narration:
    # median error 83 → 44 ms with this shift)
    words = [{"text": w["word"].strip(), "start": round(min(float(w["start"]) + START_SHIFT, float(w["end"]) - 0.03), 3),
              "end": round(float(w["end"]), 3)}
             for s in r["segments"] for w in s.get("words", []) if w["word"].strip()]
    return r["text"].strip(), words


_DIAC = re.compile("[ً-ٰٟ‌‍‏]")
_PUNCT = re.compile(r"[\s.,،؛;:؟?!…«»\"'()\[\]\-–—]")
# letters Persian speech can't tell apart (Whisper picks one by ear): merge them so a right word heard is a right word
_SAME = str.maketrans({"ي": "ی", "ى": "ی", "ك": "ک", "ة": "ه", "أ": "ا", "إ": "ا", "آ": "ا", "ء": "", "ؤ": "و", "ئ": "ی",
                       "ع": "ا", "ذ": "ز", "ظ": "ز", "ض": "ز", "ث": "س", "ص": "س", "ط": "ت", "ح": "ه", "غ": "ق",
                       "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9"})


def norm(s):
    s = re.sub(r"\[[^\]]*\]", "", s.lower())
    return _PUNCT.sub("", _DIAC.sub("", s)).translate(_SAME)


def lev(a, b):
    p = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        c = [i]
        for j in range(1, len(b) + 1):
            c.append(min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] != b[j - 1])))
        p = c
    return p[len(b)]
