# Mix v03: narration (1.0) + music bed + sfx cues (same volumes as Video.tsx) → out/mix03.wav (48k stereo)
import json, sys, subprocess, numpy as np
from scipy.io import wavfile
SR = 48000
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.copy()
c = json.load(open("out/cues03.json"))
N = int(round(c["end"] * SR))
buf = np.zeros((2, N), np.float32)
def place(x, t, g):
    i = int(round(t * SR)); a, b = max(0, i), min(N, i + x.shape[1])
    if b > a: buf[:, a:b] += g * x[:, a - i:b - i]
nar = load("public/v03/narration.wav"); place(nar, 0, 1.0)
mus = load("public/v03/music.wav"); place(mus, 0, float(sys.argv[1]) if len(sys.argv) > 1 else 0.16)
cache = {}
for t, n, v in c["cues"]:
    if n not in cache: cache[n] = load(f"public/sfx-lib/{n}.wav")
    place(cache[n], max(0, t), v * 0.8)
wavfile.write("out/mix03.wav", SR, buf.T)
print("ok", N / SR)
