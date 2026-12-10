# Toonprint 002 episode render: 2D blueprint shots with --gl=swiftshader (fast on a CPU-only VM), 3D bridge shots with
# --gl=swangle (three.js). Pieces of <=150 frames, resumable, joined losslessly per chapter → out/ep2/sN.mp4
# The 3D windows come from plan.ts (frames3D), bundled with esbuild so the split always matches the compositions.
# usage: python3 videos/04-tacoma-bridge/ep/render.py [chapters…]   (BUDGET=480 → stops after ~8 min, exit 3 = run again)
import sys, os, json, subprocess, time
ROOT = "/home/user/NFP-3"; FPS = 30
os.chdir(ROOT)
BUDGET = float(os.environ.get("BUDGET", "1e9")); T0 = time.time()
B = "out/ep2/bundle"
os.makedirs("out/ep2", exist_ok=True)
if not os.path.exists(f"{B}/index.html"):
    subprocess.run(["npx", "remotion", "bundle", "src/index.ts", B, "--log=error"], check=True)
subprocess.run(["npx", "esbuild", "src/v04/ep/plan.ts", "--bundle", "--platform=node", "--format=cjs", "--outfile=out/ep2/plan.cjs", "--log-level=error"], check=True)

def frames_of(n):
    if not hasattr(frames_of, "c"):
        out = subprocess.run(["npx", "remotion", "compositions", B, "--log=error"], capture_output=True, text=True).stdout
        frames_of.c = {p[0]: int(p[3]) for p in (l.split() for l in out.splitlines()) if p and p[0].startswith("V04E-S") and len(p) > 3 and p[3].isdigit()}
    return frames_of.c[f"V04E-S{n}"]

def win3d(n, total):
    js = f"const p=require('./out/ep2/plan.cjs');console.log(JSON.stringify(p.frames3D({n},{total})))"
    return json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)

def pieces(n, total):
    is3d = [False] * total
    for a, b in win3d(n, total):
        for f in range(max(0, a), min(total, b + 1)): is3d[f] = True
    segs, a = [], 0
    for f in range(1, total + 1):
        if f == total or is3d[f] != is3d[a] or f - a >= 150:
            segs.append((a, f - 1, "swangle" if is3d[a] else "swiftshader")); a = f
    return segs

for n in [int(x) for x in sys.argv[1:]] or [0, 1, 2, 3, 4, 5, 6]:
    out = f"out/ep2/s{n}.mp4"
    if os.path.exists(out): print(f"S{n} done", flush=True); continue
    total = frames_of(n); segs = pieces(n, total)
    d = f"out/ep2/fast{n}"; os.makedirs(d, exist_ok=True)
    todo = [s for s in segs if not (os.path.exists(f"{d}/p{s[0]:05d}.mp4") and os.path.getsize(f"{d}/p{s[0]:05d}.mp4") > 10000)]
    print(f"S{n}: {total} frames, {len(segs)} pieces ({sum(1 for s in segs if s[2] == 'swangle')} 3D), {len(todo)} to go", flush=True)
    files = []
    for a, b, gl in segs:
        f = f"{d}/p{a:05d}.mp4"; files.append(f)
        if os.path.exists(f) and os.path.getsize(f) > 10000: continue
        if time.time() - T0 > BUDGET: print("PARTIAL", flush=True); sys.exit(3)
        t0 = time.time()
        r = subprocess.run(["npx", "remotion", "render", B, f"V04E-S{n}", f + ".tmp.mp4", f"--frames={a}-{b}", "--muted",
                            f"--gl={gl}", f"--concurrency={2 if gl == 'swangle' else 4}", "--log=error", "--timeout=240000"])
        if r.returncode != 0: raise SystemExit(f"FAILED S{n} {a}-{b} {gl}")
        os.rename(f + ".tmp.mp4", f)
        print(f"S{n} {a}-{b} {gl} {time.time() - t0:.0f}s", flush=True)
    open(f"{d}/list.txt", "w").write("".join(f"file '{os.path.basename(x)}'\n" for x in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{d}/list.txt", "-c", "copy", out], check=True)
    got = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", out], capture_output=True, text=True).stdout.strip()
    print(f"S{n} JOINED {got}/{total} frames", flush=True)
print("ALL DONE", flush=True)
