#!/usr/bin/env python3
"""Render one procedural sound (no samples, no API, no credits) from the MIT synth library in ../audio to a WAV.

  python3 .claude/skills/video-boost/tools/synth.py --list
  python3 .claude/skills/video-boost/tools/synth.py sfx_gen.whoosh out/sfx/whoosh.wav --args '{"dur":0.8,"peak":0.35}'
  python3 .claude/skills/video-boost/tools/synth.py instruments.glock out/sfx/g.wav --args '{"f":1046.5}' --seed 3 --db -6
  python3 .claude/skills/video-boost/tools/synth.py instruments.pad out/sfx/pad.wav --args '{"freqs":[220,277.2,329.6],"dur":4}'

The random generator is passed as `r` automatically (same --seed = same sound). Output: 48 kHz, 24-bit, mono or stereo,
peak-normalised to --db dBFS (default -3). Needs numpy + scipy (pip install numpy scipy pillow).
"""
import argparse, inspect, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "audio"))
import numpy as np  # noqa: E402
import dsp, instruments, sfx_gen  # noqa: E402

MODS = {"sfx_gen": sfx_gen, "instruments": instruments, "dsp": dsp}
SKIP = {"m2f", "_env", "_place_mono", "_track", "vowel_track", "stick_slip"}


def catalog():
    for name in ("sfx_gen", "instruments"):
        m = MODS[name]
        for fn_name, fn in inspect.getmembers(m, inspect.isfunction):
            if fn.__module__ == m.__name__ and fn_name not in SKIP and not fn_name.startswith("_"):
                yield f"{name}.{fn_name}{inspect.signature(fn)}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("func", nargs="?")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--args", default="{}", help="JSON keyword arguments")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--db", type=float, default=-3.0, help="peak level in dBFS")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    if a.list or not a.func:
        print("\n".join(catalog()))
        print("\nmidi -> Hz: instruments.m2f(60) = %.2f (C4)" % instruments.m2f(60))
        return
    mod_name, _, fn_name = a.func.partition(".")
    fn = getattr(MODS[mod_name], fn_name)
    kw = json.loads(a.args)
    if "r" in inspect.signature(fn).parameters and "r" not in kw:
        kw["r"] = dsp.rng(a.seed)
    x = np.asarray(fn(**kw), float)
    if x.ndim == 2 and x.shape[0] > x.shape[1]:
        x = x.T
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * dsp.dbg(a.db)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    dsp.write_wav(a.out, x)
    n = x.shape[-1]
    print(f"{a.out}: {n / dsp.SR:.2f} s, {'stereo' if x.ndim == 2 else 'mono'}, peak {a.db} dBFS")


if __name__ == "__main__":
    main()
