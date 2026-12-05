import vo from "./vo.json";
import caps from "./captions.json";

export const FPS = 24;
export const W = 1080;
export const H = 1920;

type Word = { w: string; s: number; e: number; line: number };
export const WORDS = (vo as { words: Word[] }).words;
export const SEGS = (vo as { segs: { n: number; start: number; end: number }[] }).segs;
export const CAPS = caps as { words: { w: string; kw: boolean; s: number; e: number }[]; s: number; e: number; line: number }[];

export const END_CARD = 9.2; // seconds of real footage (public/v01/real-end.mp4) after the last word
export const VO_END = (vo as { total: number }).total;
export const TOTAL_SEC = VO_END + END_CARD;
export const TOTAL_FRAMES = Math.ceil(TOTAL_SEC * FPS);

/** frame where the first word of `line` that contains `text` starts (n-th match with nth) */
export const wf = (line: number, text: string, nth = 0, end = false) => {
  const ws = WORDS.filter((w) => w.line === line && w.w.includes(text));
  const w = ws[nth];
  if (!w) throw new Error(`word not found: ${line} ${text}`);
  return Math.round((end ? w.e : w.s) * FPS);
};
/** frame of the n-th caption chunk start of a line (0-based) */
export const cf = (line: number, k = 0) => Math.round(CAPS.filter((c) => c.line === line)[k].s * FPS);
export const lf = (line: number) => Math.round(SEGS.find((s) => s.n === line)!.start * FPS);
