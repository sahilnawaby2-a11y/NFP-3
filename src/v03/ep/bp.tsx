// Blueprint Files · 001 · full episode — the shared blueprint kit (fonts, palette, labels, stamps, chrome, section runner).
// Every chapter (S1..S6) is its own composition; the episode = cold open (V03) + the six chapters, joined in ffmpeg.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B, BlueBG, BlueDefs, Sparkle, TearIn } from "../../styles/paper-blueprint";
import { clamp, easeBack, easeOut, ramp, rnd } from "../../lib/util";

export { clamp, easeBack, easeOut, ramp, rnd, B, BlueBG, BlueDefs, Sparkle };

/* ───────── fonts ───────── */
const FONTS: [string, string][] = [
  ["Bebas Neue", "fonts/BebasNeue-Regular.ttf"],
  ["Chakra Petch", "fonts/ChakraPetch-SemiBold.ttf"],
  ["IBM Plex Mono", "fonts/IBMPlexMono-Medium.ttf"],
];
if (typeof document !== "undefined") {
  const h = delayRender("v03ep fonts");
  Promise.all(FONTS.map(([n, f]) => new FontFace(n, `url('${staticFile(f)}')`).load().then((x) => document.fonts.add(x))))
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}
export const BIG = "'Bebas Neue', Impact, sans-serif";
export const TECH = "'Chakra Petch', Arial, sans-serif";
export const MONO = "'IBM Plex Mono', 'DejaVu Sans Mono', monospace";
export const C = { line: B.line, white: B.white, dim: B.dim, faint: B.faint, pink: B.pink, bg: B.bg0, cyan: "#9ef0ff", green: "#5dffa8", amber: "#ffc85a" };

/* ───────── timing from a chapter's words.json ───────── */
export type Wd = { si: number; wi: number; w: string; s: number; e: number };
export const LEAD = 2.4; // seconds of chapter card before the narration starts
export const TAIL = 0.9;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** timing helpers for one chapter: all times are chapter seconds (narration placed at LEAD) */
export const timing = (words: Wd[]) => {
  const WS = words.map((x) => ({ ...x, s: x.s + LEAD, e: x.e + LEAD }));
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
  const end = (si: number) => Math.max(...inS(si).map((x) => x.e));
  const last = Math.max(...WS.map((x) => x.si));
  return { at, end, last, END: end(last) + TAIL };
};

/* ───────── helpers ───────── */
export const k = (t: number, at: number, d = 0.4) => clamp((t - at) / d);
export const ko = (t: number, at: number, d = 0.4) => easeOut(k(t, at, d));
export const kb = (t: number, at: number, d = 0.35) => ramp(t * 30, at * 30, (at + d) * 30, easeBack);
/** in at `a`, out at `b` */
export const win = (t: number, a: number, b: number, d = 0.3) => k(t, a, d) * (1 - k(t, b, d));
export const mixv = (t: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * easeOut(clamp((t - a) / (b - a)));
export const num = (n: number) => Math.round(n).toLocaleString("en-US");
export const drawP = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - clamp(p) });
export const typed = (s: string, t: number, at: number, cps = 30) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

export const T: React.FC<{ x: number; y: number; s?: number; f?: string; c?: string; a?: number; anchor?: "start" | "middle" | "end"; ls?: number; children: React.ReactNode; glow?: boolean; weight?: number }> = ({
  x, y, s = 22, f = TECH, c = C.line, a = 1, anchor = "start", ls = 1, children, glow, weight,
}) => (
  <text x={x} y={y} fontSize={s} fontFamily={f} fill={c} opacity={a} textAnchor={anchor} letterSpacing={ls} direction="ltr" filter={glow ? "url(#softGlow)" : undefined} fontWeight={weight}>
    {children}
  </text>
);

/** callout tag: boxed label + leader line */
export const Tag: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; a: number; pink?: boolean; s?: number }> = ({ x, y, tx, ty, text, a, pink, s = 24 }) => {
  if (a <= 0) return null;
  const col = pink ? C.pink : C.line;
  const wdt = text.length * s * 0.56 + 26;
  return (
    <g opacity={a}>
      <path d={`M${x} ${y} L${tx} ${ty}`} stroke={col} strokeWidth="1.8" {...drawP(a)} fill="none" />
      <circle cx={x} cy={y} r="5" fill={col} />
      <rect x={tx - (tx < x ? wdt : 0)} y={ty - s * 0.9} width={wdt} height={s * 1.5} fill={C.bg} stroke={col} strokeWidth="1.8" opacity=".95" />
      <T x={tx - (tx < x ? wdt : 0) + 13} y={ty + s * 0.18} s={s} c={pink ? C.pink : C.white} ls={1.5}>{text}</T>
    </g>
  );
};

/** rubber stamp */
export const Stamp: React.FC<{ x: number; y: number; text: string; t: number; at: number; s?: number; rot?: number; out?: number; col?: string }> = ({ x, y, text, t, at, s = 80, rot = -8, out = 1e9, col = C.pink }) => {
  const p = k(t, at, 0.18) * (1 - k(t, out, 0.3));
  if (p <= 0) return null;
  const sc = 1.6 - 0.6 * easeOut(k(t, at, 0.18));
  const wdt = text.length * s * 0.42 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={p}>
      <rect x={-wdt / 2} y={-s * 0.72} width={wdt} height={s * 1.3} fill="rgba(8,11,38,.78)" stroke={col} strokeWidth="6" rx="6" />
      <rect x={-wdt / 2 + 10} y={-s * 0.72 + 10} width={wdt - 20} height={s * 1.3 - 20} fill="none" stroke={col} strokeWidth="2" rx="3" />
      <T x={0} y={s * 0.3} s={s} f={BIG} c={col} anchor="middle" ls={4} glow>{text}</T>
    </g>
  );
};

/** a dark panel with a title strip */
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; a?: number; title?: string; pink?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, a = 1, title, pink, children }) => (
  <g opacity={a}>
    <rect x={x} y={y} width={w} height={h} fill="rgba(8,11,38,.88)" stroke={pink ? C.pink : C.line} strokeWidth="2" />
    {title && (
      <>
        <rect x={x} y={y} width={w} height={40} fill={pink ? "rgba(255,61,154,.16)" : "rgba(184,194,255,.1)"} />
        <T x={x + 16} y={y + 28} s={20} f={MONO} c={pink ? C.pink : C.line} ls={3}>{title}</T>
      </>
    )}
    {children}
  </g>
);

/** big headline word with a pink underline that draws */
export const Head: React.FC<{ x: number; y: number; text: string; t: number; at: number; s?: number; anchor?: "start" | "middle" | "end"; pink?: boolean; out?: number }> = ({ x, y, text, t, at, s = 96, anchor = "middle", pink, out = 1e9 }) => {
  const a = win(t, at, out, 0.25);
  if (a <= 0) return null;
  const wdt = text.length * s * 0.42;
  const x0 = anchor === "middle" ? x - wdt / 2 : anchor === "end" ? x - wdt : x;
  return (
    <g opacity={a} transform={`translate(0 ${16 * (1 - easeOut(k(t, at, 0.35)))})`}>
      <T x={x} y={y} s={s} f={BIG} c={pink ? C.pink : C.white} anchor={anchor} ls={3} glow>{text}</T>
      <path d={`M${x0} ${y + 18} L${x0 + wdt} ${y + 18}`} stroke={C.pink} strokeWidth="4" {...drawP(ko(t, at + 0.15, 0.4))} />
    </g>
  );
};

/* ───────── small drawings ───────── */
export const Diamond: React.FC<{ x: number; y: number; s: number; a?: number; ghost?: boolean; col?: string }> = ({ x, y, s, a = 1, ghost, col = C.white }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={ghost ? C.dim : col} strokeWidth={2 / s} strokeDasharray={ghost ? `${6 / s} ${6 / s}` : undefined} filter={ghost ? undefined : "url(#softGlow)"}>
    <path d="M-50 -14 L-28 -36 L28 -36 L50 -14 L0 44 Z" />
    <path d="M-50 -14 H50 M-28 -36 L-14 -14 L0 -36 L14 -14 L28 -36 M-14 -14 L0 44 L14 -14" opacity=".7" />
  </g>
);
export const GoldBar: React.FC<{ x: number; y: number; s: number; a?: number; label?: string }> = ({ x, y, s, a = 1, label = "999.9" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={2 / s}>
    <path d="M-60 20 L-40 -10 H40 L60 20 Z" />
    <path d="M-40 -10 L-30 -22 H30 L40 -10" opacity=".8" />
    <text x="0" y="12" fontSize="13" fontFamily={MONO} fill={C.line} stroke="none" textAnchor="middle">{label}</text>
  </g>
);
export const RingJ: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={2 / s}>
    <ellipse cx="0" cy="14" rx="40" ry="34" />
    <ellipse cx="0" cy="14" rx="32" ry="26" opacity=".6" />
    <path d="M-14 -22 L0 -40 L14 -22 L0 -12 Z" />
  </g>
);
export const Cash: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={2 / s}>
    <rect x="-60" y="-30" width="120" height="60" rx="4" />
    <rect x="-52" y="-22" width="104" height="44" rx="2" opacity=".5" />
    <circle cx="0" cy="0" r="16" />
    <text x="0" y="7" fontSize="20" fontFamily={BIG} fill={C.white} stroke="none" textAnchor="middle">$</text>
  </g>
);
export const Bond: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={2 / s}>
    <path d="M-44 -56 H32 L46 -42 V56 H-44 Z" />
    <path d="M32 -56 V-42 H46" opacity=".7" />
    {[-28, -14, 0, 14].map((y) => <line key={y} x1="-32" y1={y} x2="34" y2={y} opacity=".55" />)}
    <circle cx="20" cy="36" r="10" />
    <text x="-30" y="-36" fontSize="13" fontFamily={MONO} fill={C.line} stroke="none">BOND</text>
  </g>
);
export const Silver: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => <GoldBar x={x} y={y} s={s} a={a} label="AG 999" />;

/** passive-infrared sensor (dome) with view cone, pointing down */
export const IRSensor: React.FC<{ x: number; y: number; s?: number; cone: number; blocked?: number; t: number; rot?: number }> = ({ x, y, s = 1, cone, blocked = 0, t, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M0 0 L-300 520 Q0 600 300 520 Z`} fill={`rgba(255,61,154,${0.13 * cone * (1 - blocked)})`} stroke={C.pink} strokeOpacity={0.5 * cone * (1 - blocked)} strokeWidth="2" strokeDasharray="8 8" strokeDashoffset={-t * 40} />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M${-50 * (i + 1)} ${88 * (i + 1)} Q0 ${100 * (i + 1)} ${50 * (i + 1)} ${88 * (i + 1)}`} fill="none" stroke={C.pink} strokeWidth="1.5" opacity={cone * (1 - blocked) * (0.5 + 0.5 * Math.sin(t * 6 - i))} />
    ))}
    <rect x="-70" y="-60" width="140" height="44" rx="6" fill={C.bg} stroke={C.line} strokeWidth="2.5" />
    <path d="M-52 -16 Q0 60 52 -16" fill={C.bg} stroke={C.line} strokeWidth="2.5" />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-40 + i * 20} -12 L${-36 + i * 18} ${14 + (i % 2) * 4}`} stroke={C.line} strokeWidth="1.2" opacity=".6" />)}
    <circle cx="44" cy="-38" r="6" fill={blocked > 0.5 ? C.green : C.pink} opacity={0.6 + 0.4 * Math.sin(t * 8)} />
  </g>
);

/** CCTV camera icon (body + bracket) panning by `pan` degrees, with its view cone */
export const CCTV: React.FC<{ x: number; y: number; s?: number; pan: number; cone?: number; a?: number; flip?: boolean }> = ({ x, y, s = 1, pan, cone = 1, a = 1, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={a}>
    <g transform={`rotate(${pan})`}>
      <path d="M40 0 L330 -110 L330 110 Z" fill={`rgba(255,61,154,${0.1 * cone})`} stroke={C.pink} strokeOpacity={0.45 * cone} strokeWidth="2" strokeDasharray="8 8" />
      <rect x="-40" y="-22" width="80" height="44" rx="6" fill={C.bg} stroke={C.line} strokeWidth="3" />
      <rect x="40" y="-14" width="14" height="28" fill={C.bg} stroke={C.line} strokeWidth="3" />
      <circle cx="-24" cy="-10" r="4" fill={C.pink} />
    </g>
    <path d="M-10 0 L-34 -40 H-50" stroke={C.line} strokeWidth="4" fill="none" />
  </g>
);

/** a small stick figure (blueprint pictogram) walking: phase drives the legs */
export const Walker: React.FC<{ x: number; y: number; s?: number; phase: number; col?: string; a?: number; flip?: boolean }> = ({ x, y, s = 1, phase, col = C.white, a = 1, flip }) => {
  const sw = Math.sin(phase) * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={a} stroke={col} strokeWidth="5" strokeLinecap="round" fill="none">
      <circle cx="0" cy="-92" r="12" fill={C.bg} />
      <path d="M0 -78 L0 -34" />
      <path d={`M0 -70 L${-sw * 0.8} -44 M0 -70 L${sw * 0.8} -44`} />
      <path d={`M0 -34 L${sw} 0 M0 -34 L${-sw} 0`} />
    </g>
  );
};

/* ───────── the ten layers ───────── */
export const LAYERS = ["GUARDED DISTRICT", "CAMERAS", "COMBINATION DIAL", "VAULT KEY", "MAGNETIC SEAL", "SEISMIC SENSOR", "HEAT / MOTION SENSOR", "DOPPLER RADAR", "LIGHT SENSOR", "INNER GATE"];
/** nested rounded rectangles around a core (outer = layer 1) */
export const ringR = (i: number, sc = 1) => [(470 - i * 41) * sc, (400 - i * 35) * sc] as const;
export const ringPath = (cx: number, cy: number, i: number, sc = 1) => {
  const [rx, ry] = ringR(i, sc);
  const r = 26 * sc;
  return `M${cx - rx + r} ${cy - ry} H${cx + rx - r} Q${cx + rx} ${cy - ry} ${cx + rx} ${cy - ry + r} V${cy + ry - r} Q${cx + rx} ${cy + ry} ${cx + rx - r} ${cy + ry} H${cx - rx + r} Q${cx - rx} ${cy + ry} ${cx - rx} ${cy + ry - r} V${cy - ry + r} Q${cx - rx} ${cy - ry} ${cx - rx + r} ${cy - ry} Z`;
};
/**
 * The ten-ring vault plan. show(i) 0..1 = drawn, hot(i) 0..1 = highlighted, beat(i) 0..1 = beaten (pink, with `beatWord`).
 */
export const RingPlan: React.FC<{
  cx: number; cy: number; sc?: number; t: number; f: number;
  show: (i: number) => number; hot?: (i: number) => number; beat?: (i: number) => number; beatWord?: (i: number) => string; labels?: number;
}> = ({ cx, cy, sc = 1, t, f, show, hot = () => 0, beat = () => 0, beatWord = () => "BYPASSED", labels = 1 }) => (
  <g>
    {LAYERS.map((name, i) => {
      const pIn = show(i), h = hot(i), by = beat(i);
      if (pIn <= 0) return null;
      const col = by > 0.5 ? C.pink : h > 0.3 ? C.white : C.line;
      const [rx, ry] = ringR(i, sc);
      const lx = cx - rx + 40 * sc, ly = cy - ry + 26 * sc;
      return (
        <g key={name}>
          <path d={ringPath(cx, cy, i, sc)} fill={h > 0 ? `rgba(184,194,255,${0.05 * h})` : "none"} stroke={col} strokeWidth={1.6 + 2.6 * h + 1.2 * by} opacity={0.35 + 0.65 * Math.max(pIn * (i % 2 ? 0.75 : 1), h, by)} filter={h > 0.3 || by > 0.5 ? "url(#softGlow)" : undefined}
            {...(pIn < 1 ? drawP(pIn) : { strokeDasharray: i % 3 === 1 && by < 0.5 ? "10 8" : undefined })} />
          {labels > 0 && <T x={lx} y={ly} s={14 * Math.max(1, sc)} f={MONO} c={col} a={0.85 * labels * clamp(pIn * 2 - 1)} ls={2}>{`${String(i + 1).padStart(2, "0")} ${name}`}</T>}
          {by > 0 && labels > 0 && <T x={cx + rx - 40 * sc} y={ly} s={14 * Math.max(1, sc)} f={MONO} c={C.pink} anchor="end" ls={2} a={by * labels}>{beatWord(i)}</T>}
        </g>
      );
    })}
    <rect x={cx - 75 * sc} y={cy - 60 * sc} width={150 * sc} height={120 * sc} fill="rgba(255,255,255,.04)" stroke={C.white} strokeWidth="2" opacity={show(9)} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={cx + (-66 + (i % 4) * 34) * sc} y={cy + (-52 + Math.floor(i / 4) * 36) * sc} width={28 * sc} height={30 * sc} fill="none" stroke={C.line} strokeWidth="1.1" opacity={0.7 * show(9)} />)}
    <Sparkle x={cx} y={cy} s={(10 + 4 * Math.sin(f / 7)) * sc} f={f} color={C.white} />
  </g>
);

/* ───────── screen layers ───────── */
export const HudSvg: React.FC<{ children: React.ReactNode; a?: number }> = ({ children, a = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }} opacity={a}>
    <BlueDefs />
    {children}
  </svg>
);
/** lower-left case chip */
export const Chip: React.FC<{ t: number; at: number; out: number; big: string; small?: string; smallAt?: number; y?: number; x?: number }> = ({ t, at, out, big, small, smallAt, y = 900, x = 70 }) => {
  const a = k(t, at, 0.25) * (1 - k(t, out, 0.3));
  if (a <= 0) return null;
  const bw = Math.max(big.length * 34, (small?.length ?? 0) * 15) + 70;
  return (
    <g opacity={a} transform={`translate(${-30 * (1 - easeOut(k(t, at, 0.35)))} 0)`}>
      <rect x={x} y={y - 78} width={bw} height={small ? 128 : 96} fill="rgba(8,11,38,.84)" stroke={C.line} strokeWidth="2" />
      <rect x={x} y={y - 78} width={8} height={small ? 128 : 96} fill={C.pink} />
      <T x={x + 30} y={y} s={68} f={BIG} c={C.white} ls={3}>{typed(big, t, at, 26)}</T>
      {small && <T x={x + 32} y={y + 36} s={24} c={C.line} ls={2}>{typed(small, t, smallAt ?? at + 0.6, 34)}</T>}
    </g>
  );
};

/** film grain + vignette + scan line */
export const Finish: React.FC<{ f: number }> = ({ f }) => {
  const sy = ((f * 9) % 1300) - 110;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <rect x="0" y={sy} width="1920" height="2" fill={C.line} opacity=".18" />
        <rect x="0" y={sy - 90} width="1920" height="90" fill={C.line} opacity=".025" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(2,3,14,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** persistent corner chrome: channel, file + chapter, running timecode (episode clock) */
export type Brand = { name: string; file: string; geo: string };
export const BRAND001: Brand = { name: "BLUEPRINT FILES", file: "001", geo: "51.2162°N 4.4177°E" };
export const Chrome: React.FC<{ t: number; t0: number; ch: number; title: string; a?: number; brand?: Brand }> = ({ t, t0, ch, title, a = 1, brand = BRAND001 }) => {
  const s = t + t0;
  const tc = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}:${String(Math.floor((s % 1) * 30)).padStart(2, "0")}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }} opacity={a}>
      <rect x="86" y="52" width="16" height="16" fill={C.pink} opacity={0.5 + 0.5 * Math.sin(t * 5)} />
      <T x={112} y={67} s={22} c={C.white} ls={4}>{brand.name}</T>
      <T x={112} y={94} s={17} f={MONO} c={C.line} a={0.75} ls={2}>{`FILE ${brand.file} · CH ${ch} · ${title}`}</T>
      <T x={1836} y={67} s={20} f={MONO} c={C.line} a={0.85} anchor="end" ls={2}>{`REC ${tc}`}</T>
      <T x={1836} y={94} s={16} f={MONO} c={C.line} a={0.55} anchor="end" ls={2}>{brand.geo}</T>
    </svg>
  );
};

/** chapter title card (the first LEAD seconds of every chapter) */
export const ChapterCard: React.FC<{ t: number; f: number; n: number; title: string; sub: string }> = ({ t, f, n, title, sub }) => {
  const p = ko(t, 0.1, 0.7);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <g transform={`translate(960 540)`}>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={-(220 + i * 70) * p} y={-(120 + i * 38) * p} width={(440 + i * 140) * p} height={(240 + i * 76) * p} rx={20} fill="none" stroke={i === n - 1 ? C.pink : C.line}
              strokeWidth={i === n - 1 ? 3 : 1.2} opacity={(i === n - 1 ? 0.9 : 0.25) * ko(t, 0.05 + i * 0.05, 0.4)} strokeDasharray={i % 3 === 1 ? "8 8" : undefined} />
          ))}
        </g>
        <T x={960} y={420} s={30} f={MONO} c={C.pink} anchor="middle" ls={10} a={ko(t, 0.25)}>{`CHAPTER ${String(n).padStart(2, "0")}`}</T>
        <g transform={`translate(0 ${20 * (1 - ko(t, 0.35, 0.5))})`} opacity={ko(t, 0.35, 0.4)}>
          <T x={960} y={565} s={128} f={BIG} c={C.white} anchor="middle" ls={5} glow>{title}</T>
        </g>
        <path d={`M${960 - 330} 610 L${960 + 330} 610`} stroke={C.pink} strokeWidth="4" {...drawP(ko(t, 0.6, 0.6))} />
        <T x={960} y={668} s={26} c={C.line} anchor="middle" ls={4} a={ko(t, 0.9, 0.4)}>{typed(sub, t, 0.9, 40)}</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── the chapter runner ───────── */
export type ShotFC = React.FC<{ t: number; f: number }>;
export const OVER = 10;
/** shots: [start second, component]; a tear transition (OVER frames) into every shot */
export const Section: React.FC<{ shots: [number, ShotFC][]; frames: number; t0: number; ch: number; title: string; chromeOut?: number; brand?: Brand; chromeIn?: number }> = ({ shots, frames, t0, ch, title, chromeOut = 1e9, brand, chromeIn = LEAD - 0.4 }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const L = [...shots].sort((a, b) => a[0] - b[0]);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {L.map(([s0, S], j) => {
        const s = Math.round(s0 * 30), e = j + 1 < L.length ? Math.round(L[j + 1][0] * 30) + OVER : frames;
        if (f < s || f >= e) return null;
        const p = j === 0 ? 1 : ramp(f, s, s + OVER, easeOut);
        return (
          <TearIn key={j} p={p} world="blue" seed={j + ch * 7}>
            <S t={t} f={f} />
          </TearIn>
        );
      })}
      <Finish f={f} />
      <Chrome t={t} t0={t0} ch={ch} title={title} brand={brand} a={k(t, chromeIn, 0.4) * (1 - k(t, chromeOut, 0.4))} />
    </AbsoluteFill>
  );
};

/** QA: one still per frame at the given chapter times */
export const LookOf = (Comp: React.FC) => {
  const L: React.FC<{ times: number[] }> = ({ times }) => {
    const f = useCurrentFrame();
    return (
      <Sequence from={f - Math.round(times[Math.min(f, times.length - 1)] * 30)}>
        <Comp />
      </Sequence>
    );
  };
  return L;
};
