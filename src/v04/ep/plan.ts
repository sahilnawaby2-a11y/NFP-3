// Toonprint · 002 · the shot plan: when every shot starts (from the narration's word times) and which shots are 3D.
// Pure TS (no React): the chapters read it for their shot lists, and render.py reads it (via esbuild) to split each
// chapter into 3D pieces (--gl=swangle, slow) and 2D pieces (--gl=swiftshader, fast).
import w0 from "./words-0.json";
import w1 from "./words-1.json";
import w2 from "./words-2.json";
import w3 from "./words-3.json";
import w4 from "./words-4.json";
import w5 from "./words-5.json";
import w6 from "./words-6.json";

export type Wd = { si: number; wi: number; w: string; s: number; e: number };
export const LEAD = 2.4; // chapter card before the narration
export const LEAD0 = 0.35; // the cold open starts talking at once
export const TAIL = 0.9;
export const ENDSCREEN = 8;
export const OVER = 10; // frames of a tear transition
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export const timing = (words: Wd[], lead: number) => {
  const WS = words.map((x) => ({ ...x, s: x.s + lead, e: x.e + lead }));
  const inS = (si: number) => WS.filter((x) => x.si === si);
  /** start of the first word in sentence si that starts with `word` (or the sentence start) */
  const at = (si: number, word?: string, nth = 0) => {
    const L = inS(si);
    if (!L.length) throw new Error(`no sentence ${si}`);
    if (!word) return L[0].s;
    const m = L.filter((x) => norm(x.w).startsWith(norm(word)));
    if (!m.length) throw new Error(`no "${word}" in sentence ${si}: ${L.map((x) => x.w).join(" ")}`);
    return m[Math.min(nth, m.length - 1)].s;
  };
  /** end of the word (same lookup as `at`) */
  const ends = (si: number, word?: string, nth = 0) => {
    const L = inS(si);
    if (!word) return Math.max(...L.map((x) => x.e));
    const m = L.filter((x) => norm(x.w).startsWith(norm(word)));
    return m[Math.min(nth, m.length - 1)].e;
  };
  const end = (si: number) => Math.max(...inS(si).map((x) => x.e));
  const last = Math.max(...WS.map((x) => x.si));
  return { at, ends, end, last, END: end(last) + TAIL };
};
export type Timing = ReturnType<typeof timing>;
export const W = [timing(w0 as Wd[], LEAD0), ...[w1, w2, w3, w4, w5, w6].map((w) => timing(w as Wd[], LEAD))];

/** one shot: id (the chapter maps it to a component), start (chapter seconds), 3D or not, how it comes in */
export type Sh = { id: string; at: number; d3?: boolean; cut?: boolean };
const a0 = W[0].at, a1 = W[1].at, a2 = W[2].at, a3 = W[3].at, a4 = W[4].at, a5 = W[5].at, a6 = W[6].at;
export const PLAN: Record<number, Sh[]> = {
  0: [
    { id: "drone", at: 0, d3: true },
    { id: "deck", at: a0(0, "Tacoma") - 0.12, d3: true, cut: true },
    { id: "side", at: a0(1) - 0.15, d3: true, cut: true },
    { id: "wind", at: a0(2) - 0.15, d3: true, cut: true },
    { id: "gauge", at: a0(2, "Strong") - 0.1, d3: true, cut: true },
    { id: "pov", at: a0(3) - 0.12, d3: true, cut: true },
    { id: "rise", at: a0(4) - 0.1, d3: true, cut: true },
    { id: "falls", at: a0(4, "The", 1) - 0.1, d3: true, cut: true },
    { id: "section", at: a0(4, "Then") - 0.1, d3: true, cut: true },
    { id: "drone2", at: a0(5) - 0.1, d3: true, cut: true },
    { id: "pov2", at: a0(5, "Every") - 0.1, d3: true, cut: true },
    { id: "collapse", at: a0(6) - 0.12, d3: true, cut: true },
    { id: "splash", at: a0(6, "falls") - 0.15, d3: true, cut: true },
    { id: "calc", at: a0(7) - 0.2 },
    { id: "school", at: a0(9) - 0.2 },
    { id: "title", at: a0(10) - 0.2 },
  ],
  1: [
    { id: "card", at: 0 },
    { id: "map", at: a1(0) - 0.3 },
    { id: "eld", at: a1(3) - 0.3 },
    { id: "moi", at: a1(6) - 0.3 },
    { id: "girder", at: a1(8) - 0.3 },
    { id: "open", at: a1(10) - 0.15, d3: true, cut: true },
    { id: "build", at: a1(12) - 0.35 },
    { id: "width", at: a1(17) - 0.3 },
    { id: "depth", at: a1(18) - 0.3 },
    { id: "solid", at: a1(19) - 0.3 },
    { id: "push", at: a1(22) - 0.3 },
  ],
  2: [
    { id: "card", at: 0 },
    { id: "build", at: a2(0) - 0.3 },
    { id: "dusk", at: a2(1) - 0.2, d3: true },
    { id: "gertie", at: a2(2) - 0.15, d3: true, cut: true },
    { id: "opened", at: a2(3) - 0.15, d3: true, cut: true },
    { id: "pov", at: a2(4) - 0.15, d3: true, cut: true },
    { id: "ride", at: a2(5) - 0.15, d3: true, cut: true },
    { id: "fixA", at: a2(6) - 0.3 },
    { id: "fixB", at: a2(8) - 0.2, cut: true },
    { id: "fixC", at: a2(9) - 0.2, cut: true },
    { id: "prof", at: a2(10) - 0.3 },
    { id: "model", at: a2(12) - 0.25, cut: true },
    { id: "quote", at: a2(14) - 0.3 },
    { id: "cal", at: a2(15) - 0.3 },
    { id: "late", at: a2(16, "later") + 0.15, d3: true, cut: true },
  ],
  3: [
    { id: "card", at: 0 },
    { id: "wind", at: a3(0) - 0.35, d3: true },
    { id: "gallop", at: a3(1) - 0.15, d3: true, cut: true },
    { id: "band", at: a3(2) - 0.3 },
    { id: "twist", at: a3(5) - 0.3, d3: true },
    { id: "center", at: a3(6) - 0.15, d3: true, cut: true },
    { id: "halves", at: a3(8) - 0.15, d3: true, cut: true },
    { id: "period", at: a3(9) - 0.3 },
    { id: "coats", at: a3(10) - 0.3, d3: true },
    { id: "tubby", at: a3(11) - 0.15, d3: true, cut: true },
    { id: "slide", at: a3(12) - 0.15, d3: true, cut: true },
    { id: "thrown", at: a3(13) - 0.15, d3: true, cut: true },
    { id: "crawl", at: a3(14) - 0.15, d3: true, cut: true },
    { id: "truck", at: a3(15) - 0.15, d3: true, cut: true },
    { id: "prof", at: a3(16) - 0.15, d3: true, cut: true },
    { id: "door", at: a3(17) - 0.15, d3: true, cut: true },
    { id: "bite", at: a3(18) - 0.15, d3: true, cut: true },
    { id: "back", at: a3(19) - 0.15, d3: true, cut: true },
    { id: "snap", at: a3(20) - 0.15, d3: true, cut: true },
    { id: "fall", at: a3(21) - 0.15, d3: true, cut: true },
    { id: "film", at: a3(22) - 0.3 },
  ],
  4: [
    { id: "card", at: 0 },
    { id: "word", at: a4(0) - 0.3 },
    { id: "swing", at: a4(1) - 0.3 },
    { id: "story", at: a4(2) - 0.3 },
    { id: "book", at: a4(3) - 0.25 },
    { id: "problem", at: a4(4) - 0.3 },
    { id: "clocks", at: a4(6) - 0.3 },
    { id: "who", at: a4(8) - 0.3 },
    { id: "did", at: a4(9) - 0.15, d3: true, cut: true },
    { id: "side", at: a4(10) - 0.3 },
    { id: "tilt", at: a4(12) - 0.15, d3: true, cut: true },
    { id: "push", at: a4(13) - 0.15, d3: true, cut: true },
    { id: "back", at: a4(14) - 0.15, d3: true, cut: true },
    { id: "loop", at: a4(15) - 0.3 },
    { id: "flag", at: a4(18) - 0.3 },
    { id: "paper", at: a4(20) - 0.3 },
  ],
  5: [
    { id: "card", at: 0 },
    { id: "gone", at: a5(0) - 0.3, d3: true },
    { id: "stack", at: a5(1) - 0.3 },
    { id: "agent", at: a5(3) - 0.3 },
    { id: "claim", at: a5(6) - 0.3 },
    { id: "scrap", at: a5(9) - 0.3 },
  ],
  6: [
    { id: "card", at: 0 },
    { id: "years", at: a6(0) - 0.3 },
    { id: "truss", at: a6(1) - 0.3 },
    { id: "tunnel", at: a6(2) - 0.3 },
    { id: "others", at: a6(3) - 0.3 },
    { id: "plan", at: a6(4) - 0.3 },
    { id: "reef", at: a6(5) - 0.3 },
    { id: "cheap", at: a6(8) - 0.15, d3: true, cut: true },
    { id: "next", at: a6(9) - 0.3 },
    { id: "end", at: a6(10) - 0.3 },
  ],
};

/** the 3D windows of a chapter in frames [a, b] (inclusive), with the tear overlap of the shot after */
export const frames3D = (n: number, total: number): [number, number][] => {
  const L = PLAN[n] ?? [];
  const out: [number, number][] = [];
  L.forEach((s, j) => {
    if (!s.d3) return;
    const nx = L[j + 1];
    const a = Math.round(s.at * 30), b = nx ? Math.round(nx.at * 30) + (nx.cut ? 0 : OVER) : total;
    out.push([Math.max(0, a - 1), Math.min(total - 1, b + 1)]);
  });
  return out;
};
