# Fast episode render: 2D blueprint shots with --gl=swiftshader (~6x faster on a CPU-only VM), 3D shots with --gl=swangle
# (swiftshader can't run three.js). Pieces of <=150 frames, resumable, joined losslessly per chapter → out/ep/sN.mp4
# usage: python3 videos/03-antwerp-heist/ep/render.py [chapters…]   (needs: npx remotion bundle src/index.ts out/ep/bundle)
import sys, os, re, json, subprocess, time
ROOT = "/home/user/NFP-3"; LEAD, TAIL, OVER, FPS = 2.4, 0.9, 10, 30
os.chdir(ROOT)

def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())
def timing(n):
    W = json.load(open(f"src/v03/ep/words-{n}.json"))
    def at(si, word=None, nth=0):
        L = [w for w in W if w["si"] == si]
        if not word: return L[0]["s"] + LEAD
        m = [w for w in L if norm(w["w"]).startswith(norm(word))]
        return m[min(nth, len(m) - 1)]["s"] + LEAD
    return at

# the 3D shots of each chapter: (start, end) in chapter seconds, as the SH tables in S1..S6.tsx define them
def shots3d(n):
    T = timing(n)
    return {
        1: lambda: [(T(4) - 0.3, T(7) - 0.3)],
        2: lambda: [(T(7) - 0.3, T(9) - 0.25), (T(10) - 0.3, T(13) - 0.3), (T(14) - 0.3, 1e9)],
        3: lambda: [(T(12) - 0.3, T(15) - 0.3), (T(15) - 0.3, T(18) - 0.3)],
        4: lambda: [(T(5) - 0.3, T(7) - 0.3), (T(10) - 0.3, T(13) - 0.3)],
        5: lambda: [(T(3) - 0.3, T(4, "woods") + 0.1), (T(7) - 0.3, T(10) - 0.3)],
        6: lambda: [(T(8) - 0.3, T(10) - 0.3)],
    }[n]()

def frames_of(n):
    out = subprocess.run(["npx", "remotion", "compositions", "out/ep/bundle"], capture_output=True, text=True).stdout
    for line in out.splitlines():
        p = line.split()
        if p and p[0] == f"V03E-S{n}": return int(p[3])
    raise SystemExit(f"no V03E-S{n}")

def pieces(n, total):
    is3d = [False] * total
    for s, e in shots3d(n):
        a, b = max(0, round(s * FPS) - 2), min(total, round(min(e, 1e6) * FPS) + OVER + 2)
        for f in range(a, b): is3d[f] = True
    segs, a = [], 0
    for f in range(1, total + 1):
        if f == total or is3d[f] != is3d[a] or f - a >= 150:
            segs.append((a, f - 1, "swangle" if is3d[a] else "swiftshader")); a = f
    return segs

for n in [int(x) for x in sys.argv[1:]] or [1, 2, 3, 4, 5, 6]:
    out = f"out/ep/s{n}.mp4"
    if os.path.exists(out): print(f"S{n} done", flush=True); continue
    total = frames_of(n); segs = pieces(n, total)
    d = f"out/ep/fast{n}"; os.makedirs(d, exist_ok=True)
    print(f"S{n}: {total} frames, {len(segs)} pieces ({sum(1 for s in segs if s[2] == 'swangle')} 3D)", flush=True)
    files = []
    for a, b, gl in segs:
        f = f"{d}/p{a:05d}.mp4"; files.append(f)
        if os.path.exists(f) and os.path.getsize(f) > 10000: continue
        t0 = time.time()
        r = subprocess.run(["npx", "remotion", "render", "out/ep/bundle", f"V03E-S{n}", f + ".tmp.mp4", f"--frames={a}-{b}", "--muted",
                            f"--gl={gl}", f"--concurrency={2 if gl == 'swangle' else 4}", "--log=error", "--timeout=240000"])
        if r.returncode != 0: raise SystemExit(f"FAILED S{n} {a}-{b} {gl}")
        os.rename(f + ".tmp.mp4", f)
        print(f"S{n} {a}-{b} {gl} {time.time() - t0:.0f}s", flush=True)
    open(f"{d}/list.txt", "w").write("".join(f"file '{os.path.basename(x)}'\n" for x in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{d}/list.txt", "-c", "copy", out], check=True)
    got = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", out], capture_output=True, text=True).stdout.strip()
    print(f"S{n} JOINED {got}/{total} frames", flush=True)
print("ALL DONE", flush=True)
