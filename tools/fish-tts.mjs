// Fish Audio narration, sentence by sentence, with word timings (no STT needed).
// Key: Network secret on api.fish.audio (cloud proxy adds it) or FISH_API_KEY in .env.
//
// Usage:
//   node tools/fish-tts.mjs takes <lines.txt> <outDir> [--voice ID] [--model s2.1-pro-free] [--speed 1.1] [--takes 2]
//   node tools/fish-tts.mjs build <lines.txt> <outDir> <words.json> [--gap 0.22] [--gaps 0.3,0.8,...] [--pick 1,2,1,...]
//
// lines.txt: one sentence per line; tokens "tts|display" (tts = what the voice says, display = caption word).
//   e.g.  Order date: around twenty-five-sixty|2560 B.C.|BC.
// takes: writes <outDir>/s<NN>-t<K>.mp3 and reports duration + internal pauses (pick the cleanest).
// build: trims each chosen take, joins with --gap seconds into <outDir>/narration.wav (+ .mp3) and writes
//   words.json [{si, wi, w, s, e}] like v05: sentence edges are exact; inside a sentence, speech runs between
//   pauses (silencedetect) are matched to punctuation breaks, and words share each run by syllable weight.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [mode, linesFile, outDir, wordsOut] = process.argv.slice(2);
const opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const VOICE = opt("voice", "536d3a5e000945adb7038665781a4aca"); // "Ethan" (Fish Official), curious explainer
const MODEL = opt("model", "s2.1-pro-free");
const SPEED = +opt("speed", "1.1");
const TAKES = +opt("takes", "2");
const GAP = +opt("gap", "0.22");
const GAPS = (opt("gaps", "") || "").split(",").filter(Boolean).map(Number); // per-line gap after line i (overrides --gap)
const gapAfter = (i) => (Number.isFinite(GAPS[i]) ? GAPS[i] : GAP);
const SR = 44100;

const lines = fs.readFileSync(linesFile, "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const toks = (l) => l.split(/\s+/).map((t) => { const [a, b] = t.split("|"); return { tts: a, show: b ?? a }; });
const ttsText = (l) => toks(l).map((t) => t.tts).join(" ");
fs.mkdirSync(outDir, { recursive: true });
const p2 = (n) => String(n).padStart(2, "0");
const dur = (f) => +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();

// speech runs [s,e] inside a file (pauses >= minPause at -38dB)
function runs(file, minPause = 0.12) {
  const out = execFileSync("bash", ["-c", `ffmpeg -hide_banner -i "${file}" -af silencedetect=n=-38dB:d=${minPause} -f null - 2>&1 || true`]).toString();
  const D = dur(file);
  const sil = [];
  let st = null;
  for (const m of out.matchAll(/silence_(start|end): ([\d.]+)/g)) {
    if (m[1] === "start") st = +m[2]; else if (st !== null) { sil.push([st, +m[2]]); st = null; }
  }
  if (st !== null) sil.push([st, D]);
  const r = [];
  let t = 0;
  for (const [a, b] of sil) { if (a - t > 0.04) r.push([t, a]); t = b; }
  if (D - t > 0.04) r.push([t, D]);
  return r;
}

async function tts(text, file) {
  const headers = { "Content-Type": "application/json", model: MODEL, Authorization: `Bearer ${process.env.FISH_API_KEY || "proxy-injected"}` };
  const body = JSON.stringify({ text, reference_id: VOICE, format: "mp3", mp3_bitrate: 192, normalize: true, prosody: { speed: SPEED } });
  for (let a = 0; a < 3; a++) {
    const r = await fetch("https://api.fish.audio/v1/tts", { method: "POST", headers, body });
    if (r.ok) { fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); return; }
    const msg = (await r.text()).slice(0, 300);
    if (r.status < 500 && r.status !== 429) throw new Error(`${r.status} ${msg}`);
    await new Promise((res) => setTimeout(res, 2000 * (a + 1)));
  }
  throw new Error("fish tts failed");
}

if (mode === "takes") {
  for (let si = 0; si < lines.length; si++) {
    for (let k = 1; k <= TAKES; k++) {
      const f = path.join(outDir, `s${p2(si)}-t${k}.mp3`);
      if (!fs.existsSync(f)) await tts(ttsText(lines[si]), f);
      const r = runs(f, 0.25);
      const words = toks(lines[si]).length;
      const speech = r.reduce((s, [a, b]) => s + b - a, 0);
      const inner = r.slice(1).map((x, i) => +(x[0] - r[i][1]).toFixed(2));
      console.log(`s${p2(si)} t${k}  dur ${dur(f).toFixed(2)}  speech ${speech.toFixed(2)}  ${(words / speech).toFixed(2)} w/s  pauses ${JSON.stringify(inner)}`);
    }
  }
} else if (mode === "build") {
  const pick = (opt("pick", "") || "").split(",").filter(Boolean).map(Number);
  const tmp = path.join(outDir, "_build");
  fs.mkdirSync(tmp, { recursive: true });
  const parts = [];
  const words = [];
  let t = 0.08; // first word lands at ~2 frames
  const syl = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, "").match(/[aeiouy]+/g) || []).length) + (/\d/.test(w) ? 2 : 0);
  const BREAK = /[,.:;?!—]$/;
  for (let si = 0; si < lines.length; si++) {
    const src = path.join(outDir, `s${p2(si)}-t${pick[si] || 1}.mp3`);
    const r = runs(src, 0.12);
    const a = Math.max(0, r[0][0] - 0.02), b = Math.min(dur(src), r.at(-1)[1] + 0.06);
    const wav = path.join(tmp, `s${p2(si)}.wav`);
    execFileSync("ffmpeg", ["-y", "-v", "error", "-i", src, "-ss", String(a), "-to", String(b), "-ar", String(SR), "-ac", "1", wav]);
    parts.push({ wav, len: b - a });
    // speech runs relative to the trimmed clip; merge runs into as many groups as there are punctuation phrases
    let rr = r.map(([x, y]) => [Math.max(0, x - a), y - a]);
    const tk = toks(lines[si]);
    const phrases = [[]];
    tk.forEach((w, i) => { phrases.at(-1).push(i); if (BREAK.test(w.tts) && i < tk.length - 1) phrases.push([]); });
    // merge the shortest inner gaps until run count == phrase count (or fewer runs: merge phrases)
    while (rr.length > phrases.length) {
      let gi = 1, g = Infinity;
      for (let i = 1; i < rr.length; i++) { const d = rr[i][0] - rr[i - 1][1]; if (d < g) { g = d; gi = i; } }
      rr[gi - 1] = [rr[gi - 1][0], rr[gi][1]]; rr.splice(gi, 1);
    }
    let groups = phrases;
    if (rr.length < phrases.length) {
      // more phrases than pauses: pool phrases evenly by syllables into rr.length groups
      const all = tk.map((_, i) => i), tot = all.reduce((s, i) => s + syl(tk[i].tts), 0);
      groups = rr.map(() => []);
      let acc = 0;
      all.forEach((i) => { const gIdx = Math.min(rr.length - 1, Math.floor((acc / tot) * rr.length)); groups[gIdx].push(i); acc += syl(tk[i].tts); });
      groups = groups.filter((g) => g.length);
    }
    groups.forEach((g, gi) => {
      const [x, y] = rr[gi] || rr.at(-1);
      const tot = g.reduce((s, i) => s + syl(tk[i].tts) + 0.6, 0);
      let c = x;
      g.forEach((i) => {
        const d = ((syl(tk[i].tts) + 0.6) / tot) * (y - x);
        words.push({ si, wi: i, w: tk[i].show, s: +(t + c).toFixed(3), e: +(t + c + d).toFixed(3) });
        c += d;
      });
    });
    t += b - a + gapAfter(si);
  }
  // join: lead-in silence + clips + gaps
  const list = path.join(tmp, "list.txt");
  const lead = path.join(tmp, "lead.wav");
  const silFor = (g) => { const f = path.join(tmp, `gap-${g}.wav`); if (!fs.existsSync(f)) execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`, "-t", String(g), f]); return f; };
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`, "-t", "0.08", lead]);
  fs.writeFileSync(list, [lead, ...parts.flatMap((p, i) => (i ? [silFor(gapAfter(i - 1)), p.wav] : [p.wav]))].map((f) => `file '${path.resolve(f)}'`).join("\n"));
  const nw = path.join(outDir, "narration.wav");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-c:a", "pcm_s16le", nw]);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", nw, "-b:a", "192k", nw.replace(/\.wav$/, ".mp3")]);
  fs.mkdirSync(path.dirname(wordsOut), { recursive: true });
  fs.writeFileSync(wordsOut, JSON.stringify(words));
  console.log("words:", words.length, "dur:", dur(nw).toFixed(2));
  lines.forEach((_, si) => { const ws = words.filter((w) => w.si === si); console.log(si, ws[0].s.toFixed(2), "→", ws.at(-1).e.toFixed(2), ws.map((w) => w.w).join(" ").slice(0, 60)); });
} else {
  console.log("usage: takes|build — see header");
}
