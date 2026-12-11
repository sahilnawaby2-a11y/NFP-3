# Toonprint 002 · join the chapters (picture losslessly, audio sample-exact), bring the mix to −14 LUFS with a gentle
# compressor + limiter, then tools/finalize.mjs → videos/04-tacoma-bridge/toonprint-002(-phone).mp4
# usage: python3 videos/04-tacoma-bridge/ep/finish.py   (after render.py and audio.py)
import os, sys, subprocess, numpy as np
ROOT = "/home/user/NFP-3"; os.chdir(ROOT)
sys.path.insert(0, f"{ROOT}/.claude/skills/video-boost/audio")
import dsp
from scipy.io import wavfile
CH = range(7); O = "out/ep2"

def nframes(f):
    return int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f],
                              capture_output=True, text=True).stdout.strip().strip(","))
total, parts = 0, []
for n in CH:
    v = f"{O}/s{n}.mp4"; fr = nframes(v); total += fr
    sr, x = wavfile.read(f"{O}/mix{n}.wav")
    want = round(fr / 30 * sr)
    x = x[:want] if len(x) >= want else np.pad(x, ((0, want - len(x)), (0, 0)))
    parts.append(x.astype(np.float32))
    print(f"S{n}: {fr} frames, audio {len(x) / sr:.3f} s")
open(f"{O}/list.txt", "w").write("".join(f"file 's{n}.mp4'\n" for n in CH))
# the chapters can come from different encoders (re-spliced ones by refix.py), so join with the concat filter, not a stream copy
ins = sum((["-i", f"{O}/s{n}.mp4"] for n in CH), [])
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", "".join(f"[{n}:v]" for n in CH) + f"concat=n={len(CH)}:v=1:a=0[v]", "-map", "[v]",
                "-r", "30", "-c:v", "libx264", "-crf", "13", "-preset", "medium", "-pix_fmt", "yuv420p", f"{O}/silent.mp4"], check=True)
mix = np.concatenate(parts)
wavfile.write(f"{O}/mix-raw.wav", sr, mix)
I = dsp.integrated(mix.T)
print(f"picture {total} frames ({total / 30:.2f} s) · raw mix {I:.1f} LUFS")
# compressor evens the voice, then the gain to −14 and a limiter for the peaks; one correction pass for what the limiter took
def master(gain_db, out):
    af = f"acompressor=threshold=-30dB:ratio=2.2:attack=10:release=180:knee=6,volume={gain_db:.2f}dB,alimiter=limit=0.82:attack=4:release=60:level=disabled"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{O}/mix-raw.wav", "-af", af, "-ar", str(sr), "-c:a", "pcm_f32le", out], check=True)
    return dsp.integrated(wavfile.read(out)[1].T.astype(np.float64))
g = -14 - I + 1.5
got = master(g, f"{O}/mix.wav")
g += -14 - got
got = master(g, f"{O}/mix.wav")
print(f"master: {got:.1f} LUFS")
subprocess.run(["node", "tools/finalize.mjs", f"{O}/silent.mp4", f"{O}/mix.wav", "videos/04-tacoma-bridge", "toonprint-002", "--frames", str(total), "--crf", "20", "--phone-mb", "44"], check=True)
