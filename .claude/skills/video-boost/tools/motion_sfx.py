#!/usr/bin/env python3
"""Sound from motion: shape a looping source sound (engine, motor, whoosh bed, wind, a hum...) per frame from the
picture's real motion, so the sound moves with the image. Idea from the blender-film workflow (MIT, see SKILL.md);
this implementation is our own and engine-agnostic (Remotion / three.js / anything that can dump per-frame numbers).

  python3 .claude/skills/video-boost/tools/motion_sfx.py motion.json loop.wav out/sfx/motion_stem.wav [--fps 30]

motion.json = {"fps": 30, "frames": [{"dist": 6.0, "radial": -4.0, "pan": -0.3, "rate": 1.0, "gain": 1.0}, ...]}
  dist    metres from the camera (or any "how far" number; gain ~ 1/dist, more air absorption when far)  default 4
  radial  metres/second away from the camera (+ = moving away, - = approaching) -> Doppler pitch           default 0
  pan     -1 left .. +1 right (where it is in frame, e.g. screen x mapped to -1..1)                       default 0
  rate    extra playback rate (throttle / RPM / speed), 1 = original pitch                                  default 1
  gain    extra gain multiplier (0 mutes, e.g. engine off)                                                  default 1
Missing keys use the defaults. Write the frames from your story/timeline code (e.g. a small node -e script that
evaluates the camera and the object at every frame). Output: 48 kHz 24-bit stereo, peak -6 dBFS, exact film length.
"""
import argparse, json, math, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "audio"))
import numpy as np  # noqa: E402
from scipy import signal  # noqa: E402
import dsp  # noqa: E402

SR = dsp.SR
C = 343.0


def load_mono(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def smooth(x, tau):
    a = math.exp(-1.0 / (tau * SR))
    return signal.lfilter([1 - a], [1, -a], x - x[0]) + x[0]   # start settled at the first value


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("motion"); ap.add_argument("loop"); ap.add_argument("out")
    ap.add_argument("--fps", type=float, default=None)
    ap.add_argument("--ref-dist", type=float, default=4.0, help="distance with gain 1")
    a = ap.parse_args()
    M = json.load(open(a.motion))
    fps = a.fps or M.get("fps", 30)
    FR = M["frames"]
    n_out = int(round(len(FR) / fps * SR))
    t = np.arange(n_out) / SR
    tc = (np.arange(len(FR)) + 0.5) / fps

    def ctl(key, default):
        return np.interp(t, tc, np.array([float(f.get(key, default)) for f in FR]))

    dist = np.maximum(ctl("dist", a.ref_dist), 0.3)
    radial = np.clip(ctl("radial", 0.0), -80, 80)
    pan = np.clip(ctl("pan", 0.0), -1, 1)
    rate = smooth(ctl("rate", 1.0) * (C / (C + radial)), 0.01)        # Doppler: approaching = higher pitch
    gain = smooth(ctl("gain", 1.0) * np.minimum(a.ref_dist / dist, 4.0), 0.012)

    src = load_mono(a.loop)
    pos = np.cumsum(rate) % len(src)                                      # variable-rate read of the loop
    i0 = np.floor(pos).astype(int); fr = pos - i0
    y = src[i0] * (1 - fr) + src[(i0 + 1) % len(src)] * fr
    # air absorption: far = darker (one-pole low-pass, cutoff 16 kHz near -> ~2.5 kHz at 60 m)
    fc = np.clip(16000 / (1 + dist / 12.0), 1200, 16000)
    k = np.exp(-2 * np.pi * fc / SR)
    z = np.empty_like(y); s = 0.0
    for j in range(len(y)):
        s = (1 - k[j]) * y[j] + k[j] * s; z[j] = s
    z *= gain
    th = (pan + 1) * np.pi / 4                                            # constant-power pan
    out = np.stack([z * np.cos(th), z * np.sin(th)]) * math.sqrt(2)
    out = dsp.fades(out, 0.005, 0.05)
    out = out / (np.max(np.abs(out)) or 1) * dsp.dbg(-6)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    dsp.write_wav(a.out, out)
    print(f"{a.out}: {n_out / SR:.2f} s stereo; pitch {rate.min():.2f}-{rate.max():.2f}x, gain {gain.min():.2f}-{gain.max():.2f}")


if __name__ == "__main__":
    main()
