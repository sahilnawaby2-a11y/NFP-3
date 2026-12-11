# Toonprint 002 · re-render only the 3D pieces hit by a fix (here: the Nov 7 car and the lamp posts rolled the wrong way
# while the deck twisted) and splice them into the finished chapters out/ep2/sN.mp4 (the old one stays as sN-v1.mp4).
# usage: BUDGET=1000 python3 videos/04-tacoma-bridge/ep/refix.py [chapters…]   (exit 3 + PARTIAL = run again)
import sys, os, json, subprocess, time
ROOT = "/home/user/NFP-3"; os.chdir(ROOT)
BUDGET = float(os.environ.get("BUDGET", "1e9")); T0 = time.time()
B = "out/ep2/bundle"; O = "out/ep2"
# first frame of each chapter where the deck twists with cars or lamp posts in a 3D shot
THR = {3: 741, 4: 0, 0: 375, 2: 2151, 6: 1170}
if not os.path.exists(f"{B}/index.html"):
    subprocess.run(["npx", "remotion", "bundle", "src/index.ts", f"--out-dir={B}", "--log=error"], check=True)
subprocess.run(["npx", "esbuild", "src/v04/ep/plan.ts", "--bundle", "--platform=node", "--format=cjs", "--outfile=out/ep2/plan.cjs", "--log-level=error"], check=True)

def nframes(f):
    return int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f],
                              capture_output=True, text=True).stdout.strip().strip(","))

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
            segs.append((a, f - 1, is3d[a])); a = f
    return segs

def splice(n, total, todo, d):
    src = f"{O}/s{n}-v1.mp4" if os.path.exists(f"{O}/s{n}-v1.mp4") else f"{O}/s{n}.mp4"
    parts, cur = [], 0  # ("o", a, b) original frames a..b, ("n", i) new piece i
    for i, (a, b, _) in enumerate(todo):
        if a > cur: parts.append(("o", cur, a - 1))
        parts.append(("n", i)); cur = b + 1
    if cur < total: parts.append(("o", cur, total - 1))
    no = sum(1 for p in parts if p[0] == "o")
    fl = [f"[0:v]split={no}" + "".join(f"[o{j}]" for j in range(no))] if no > 1 else ["[0:v]null[o0]"]
    labels, j = [], 0
    for k, p in enumerate(parts):
        if p[0] == "o": fl.append(f"[o{j}]trim=start_frame={p[1]}:end_frame={p[2] + 1},setpts=PTS-STARTPTS[s{k}]"); j += 1
        else: fl.append(f"[{p[1] + 1}:v]setpts=PTS-STARTPTS[s{k}]")
        labels.append(f"[s{k}]")
    fl.append("".join(labels) + f"concat=n={len(parts)}:v=1:a=0[v]")
    ins = ["-i", src] + sum((["-i", f"{d}/p{a:05d}.mp4"] for a, _, _ in todo), [])
    tmp = f"{O}/s{n}.new.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fl), "-map", "[v]", "-r", "30",
                    "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", "-an", tmp], check=True)
    got = nframes(tmp)
    if got != total: raise SystemExit(f"S{n} splice has {got} frames, want {total}")
    if not os.path.exists(f"{O}/s{n}-v1.mp4"): os.rename(f"{O}/s{n}.mp4", f"{O}/s{n}-v1.mp4")
    os.rename(tmp, f"{O}/s{n}.mp4")
    open(f"{d}/DONE", "w").write("ok")
    print(f"S{n} SPLICED {len(todo)} pieces, {got} frames", flush=True)

for n in [int(x) for x in sys.argv[1:]] or [3, 4, 0, 2, 6]:
    d = f"{O}/fix{n}"; os.makedirs(d, exist_ok=True)
    if os.path.exists(f"{d}/DONE"): print(f"S{n} done", flush=True); continue
    src = f"{O}/s{n}-v1.mp4" if os.path.exists(f"{O}/s{n}-v1.mp4") else f"{O}/s{n}.mp4"
    total = nframes(src)
    todo = [s for s in pieces(n, total) if s[2] and s[1] >= THR[n]]
    left = [s for s in todo if not (os.path.exists(f"{d}/p{s[0]:05d}.mp4") and os.path.getsize(f"{d}/p{s[0]:05d}.mp4") > 10000)]
    print(f"S{n}: {len(todo)} 3D pieces ({sum(b - a + 1 for a, b, _ in todo)} frames), {len(left)} to go", flush=True)
    for a, b, _ in left:
        if time.time() - T0 > BUDGET: print("PARTIAL", flush=True); sys.exit(3)
        f = f"{d}/p{a:05d}.mp4"; t0 = time.time()
        r = subprocess.run(["npx", "remotion", "render", B, f"V04E-S{n}", f + ".tmp.mp4", f"--frames={a}-{b}", "--muted",
                            "--gl=swangle", "--concurrency=2", "--log=error", "--timeout=240000"])
        if r.returncode != 0: raise SystemExit(f"FAILED S{n} {a}-{b}")
        os.rename(f + ".tmp.mp4", f)
        print(f"S{n} {a}-{b} {time.time() - t0:.0f}s", flush=True)
    splice(n, total, todo, d)
print("ALL DONE", flush=True)
