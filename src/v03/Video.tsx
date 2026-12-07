// Video 03 — "Blueprint Files · 001 · The Antwerp Diamond Heist" · cold open (≈50 s) · YouTube long-form 16:9 · 30fps
// Narration: Fish Audio ("Documentary" voice) · word timings from tools/fish-tts.mjs → src/v03/words.json
// Look: blueprint (deep navy, grid, thin glowing lines, pink = alarm / bypass). Everything drawn in code; no real faces.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Html5Audio as Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B, BlueBG, BlueDefs, Cam, DashedPath, Sparkle, TearIn } from "../styles/paper-blueprint";
import { clamp, easeBack, easeOut, ramp, rnd } from "../lib/util";
import words from "./words.json";
import { Heist3D } from "./h3d/Heist3D";

/* ───────── fonts ───────── */
const FONTS: [string, string][] = [
  ["Bebas Neue", "fonts/BebasNeue-Regular.ttf"],
  ["Chakra Petch", "fonts/ChakraPetch-SemiBold.ttf"],
  ["IBM Plex Mono", "fonts/IBMPlexMono-Medium.ttf"],
];
if (typeof document !== "undefined") {
  const h = delayRender("v03 fonts");
  Promise.all(FONTS.map(([n, f]) => new FontFace(n, `url('${staticFile(f)}')`).load().then((x) => document.fonts.add(x))))
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}
const BIG = "'Bebas Neue', Impact, sans-serif";
const TECH = "'Chakra Petch', Arial, sans-serif";
const MONO = "'IBM Plex Mono', 'DejaVu Sans Mono', monospace";

/* ───────── palette ───────── */
const C = { line: B.line, white: B.white, dim: B.dim, faint: B.faint, pink: B.pink, bg: B.bg0, cyan: "#9ef0ff" };

/* ───────── timing (seconds, from the narration's words) ───────── */
type Wd = { si: number; wi: number; w: string; s: number; e: number };
const WS = words as Wd[];
const w = (si: number, wi: number) => WS.find((x) => x.si === si && x.wi === wi)!.s;
const SE = (si: number) => Math.max(...WS.filter((x) => x.si === si).map((x) => x.e));
const TM = {
  feb: w(0, 0), year: w(0, 1), antwerp: w(0, 2), belgium: w(0, 3),
  floors: w(1, 1), street: w(1, 4), vault: w(1, 8), impossible: w(1, 14),
  ten: w(2, 0), layers: w(2, 1), security: w(2, 3),
  heat: w(3, 0), radar: w(3, 2), magnetic: w(3, 4), seal: w(3, 5),
  lock: w(4, 2), hundredM: w(4, 4), million: w(4, 6), possible: w(4, 7), combos: w(4, 8),
  monday: w(5, 1), morning: w(5, 2), door: w(5, 5), open: w(5, 7),
  one09: w(6, 0), nine: w(6, 3), boxes: w(6, 4), empty: w(6, 6),
  more: w(7, 0), dollars: w(7, 5), diamonds: w(7, 7), gold: w(7, 8), jewels: w(7, 10), gone: w(7, 11),
  notOne: w(8, 1), alarm: w(8, 3), sound: w(8, 7),
  thieves: w(9, 1), every: w(9, 3), layer: w(9, 5),
  oneOf: w(10, 0), withA: w(10, 3), can: w(10, 5), hairspray: w(10, 7),
  then: w(11, 1), caught: w(11, 4),
  because: w(12, 0), half: w(12, 3), sandwich: w(12, 4),
  thisIs: w(13, 0), heistA: w(13, 3), heistC: w(13, 5), apart: w(13, 7), lbl: w(13, 8),
  welcome: w(14, 0), blueprint: w(14, 2), files: w(14, 3),
};
const SH = [
  0,
  w(1, 0) - 0.15, // 1 cross-section
  w(2, 0) - 0.2, // 2 ten layers plan
  w(4, 0) - 0.1, // 3 the dial
  w(5, 0) - 0.25, // 4 vault door, Monday
  w(6, 0) - 0.12, // 5 box wall
  w(7, 0) - 0.15, // 6 loot
  w(8, 0) - 0.2, // 7 alarm panel
  w(9, 0) - 0.25, // 8 every layer bypassed
  w(10, 3) - 0.3, // 9 hairspray
  w(11, 0) - 0.2, // 10 caught + sandwich
  w(13, 0) - 0.2, // 11 exploded vault + title
];
export const V03_END = SE(14) + 3.0;
export const V03_FRAMES = Math.round(V03_END * 30);
const OVER = 10; // frames of overlap for the transition

/* ───────── helpers ───────── */
const k = (t: number, at: number, d = 0.4) => clamp((t - at) / d);
const ko = (t: number, at: number, d = 0.4) => easeOut(k(t, at, d));
const kb = (t: number, at: number, d = 0.35) => ramp(t * 30, at * 30, (at + d) * 30, easeBack);
const num = (n: number) => Math.round(n).toLocaleString("en-US");
/** a stroke that draws itself: p 0..1 */
const drawP = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - clamp(p) });
const T: React.FC<{ x: number; y: number; s?: number; f?: string; c?: string; a?: number; anchor?: "start" | "middle" | "end"; ls?: number; children: React.ReactNode; glow?: boolean; weight?: number }> = ({
  x, y, s = 22, f = TECH, c = C.line, a = 1, anchor = "start", ls = 1, children, glow, weight,
}) => (
  <text x={x} y={y} fontSize={s} fontFamily={f} fill={c} opacity={a} textAnchor={anchor} letterSpacing={ls} direction="ltr" filter={glow ? "url(#softGlow)" : undefined} fontWeight={weight}>
    {children}
  </text>
);
/** typed text (characters appear) */
const typed = (s: string, t: number, at: number, cps = 30) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

/** callout tag: a small boxed label with a leader line */
const Tag: React.FC<{ x: number; y: number; tx: number; ty: number; text: string; a: number; pink?: boolean; s?: number }> = ({ x, y, tx, ty, text, a, pink, s = 22 }) => {
  if (a <= 0) return null;
  const col = pink ? C.pink : C.line;
  const wdt = text.length * s * 0.56 + 26;
  return (
    <g opacity={a}>
      <path d={`M${x} ${y} L${tx} ${ty}`} stroke={col} strokeWidth="1.6" {...drawP(a)} fill="none" />
      <circle cx={x} cy={y} r="5" fill={col} />
      <rect x={tx - (tx < x ? wdt : 0)} y={ty - s * 0.9} width={wdt} height={s * 1.5} fill={C.bg} stroke={col} strokeWidth="1.6" opacity=".95" />
      <T x={tx - (tx < x ? wdt : 0) + 13} y={ty + s * 0.18} s={s} c={pink ? C.pink : C.white} ls={1.5}>{text}</T>
    </g>
  );
};

/** rubber stamp (pink box) */
const Stamp: React.FC<{ x: number; y: number; text: string; t: number; at: number; s?: number; rot?: number }> = ({ x, y, text, t, at, s = 80, rot = -8 }) => {
  const p = k(t, at, 0.18);
  if (p <= 0) return null;
  const sc = 1.6 - 0.6 * easeOut(p);
  const wdt = text.length * s * 0.42 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={p}>
      <rect x={-wdt / 2} y={-s * 0.72} width={wdt} height={s * 1.3} fill="rgba(8,11,38,.75)" stroke={C.pink} strokeWidth="6" rx="6" />
      <rect x={-wdt / 2 + 10} y={-s * 0.72 + 10} width={wdt - 20} height={s * 1.3 - 20} fill="none" stroke={C.pink} strokeWidth="2" rx="3" />
      <T x={0} y={s * 0.3} s={s} f={BIG} c={C.pink} anchor="middle" ls={4} glow>{text}</T>
    </g>
  );
};

/* ───────── small drawings ───────── */
const Diamond: React.FC<{ x: number; y: number; s: number; a?: number; ghost?: boolean }> = ({ x, y, s, a = 1, ghost }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={ghost ? C.dim : C.white} strokeWidth={2 / s} strokeDasharray={ghost ? `${6 / s} ${6 / s}` : undefined} filter={ghost ? undefined : "url(#softGlow)"}>
    <path d="M-50 -14 L-28 -36 L28 -36 L50 -14 L0 44 Z" />
    <path d="M-50 -14 H50 M-28 -36 L-14 -14 L0 -36 L14 -14 L28 -36 M-14 -14 L0 44 L14 -14" opacity=".7" />
  </g>
);
const GoldBar: React.FC<{ x: number; y: number; s: number; a?: number; ghost?: boolean }> = ({ x, y, s, a = 1, ghost }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={ghost ? C.dim : C.white} strokeWidth={2 / s} strokeDasharray={ghost ? `${6 / s} ${6 / s}` : undefined}>
    <path d="M-60 20 L-40 -10 H40 L60 20 Z" />
    <path d="M-40 -10 L-30 -22 H30 L40 -10" opacity=".8" />
    <text x="0" y="12" fontSize="13" fontFamily={MONO} fill={ghost ? C.dim : C.line} stroke="none" textAnchor="middle">999.9</text>
  </g>
);
const Ring: React.FC<{ x: number; y: number; s: number; a?: number; ghost?: boolean }> = ({ x, y, s, a = 1, ghost }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={ghost ? C.dim : C.white} strokeWidth={2 / s} strokeDasharray={ghost ? `${6 / s} ${6 / s}` : undefined}>
    <ellipse cx="0" cy="14" rx="40" ry="34" />
    <ellipse cx="0" cy="14" rx="32" ry="26" opacity=".6" />
    <path d="M-14 -22 L0 -40 L14 -22 L0 -12 Z" />
  </g>
);
/** passive-infrared sensor (dome) with view cone */
const IRSensor: React.FC<{ x: number; y: number; s?: number; cone: number; blocked?: number; t: number }> = ({ x, y, s = 1, cone, blocked = 0, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M0 0 L-300 520 Q0 600 300 520 Z`} fill={`rgba(255,61,154,${0.13 * cone * (1 - blocked)})`} stroke={C.pink} strokeOpacity={0.5 * cone * (1 - blocked)} strokeWidth="2" strokeDasharray="8 8" strokeDashoffset={-t * 40} />
    {Array.from({ length: 6 }, (_, i) => (
      <path key={i} d={`M${-50 * (i + 1)} ${88 * (i + 1)} Q0 ${100 * (i + 1)} ${50 * (i + 1)} ${88 * (i + 1)}`} fill="none" stroke={C.pink} strokeWidth="1.5" opacity={cone * (1 - blocked) * (0.5 + 0.5 * Math.sin(t * 6 - i))} />
    ))}
    <rect x="-70" y="-60" width="140" height="44" rx="6" fill={C.bg} stroke={C.line} strokeWidth="2.5" />
    <path d="M-52 -16 Q0 60 52 -16" fill={C.bg} stroke={C.line} strokeWidth="2.5" />
    {Array.from({ length: 5 }, (_, i) => (
      <path key={i} d={`M${-40 + i * 20} -12 L${-36 + i * 18} ${14 + (i % 2) * 4}`} stroke={C.line} strokeWidth="1.2" opacity=".6" />
    ))}
    <circle cx="44" cy="-38" r="6" fill={blocked > 0.5 ? "#3a4" : C.pink} opacity={0.6 + 0.4 * Math.sin(t * 8)} />
  </g>
);

/* ───────── persistent chrome ───────── */
const Chrome: React.FC<{ t: number }> = ({ t }) => {
  const tc = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}:${String(Math.floor((s % 1) * 30)).padStart(2, "0")}`;
  const a = 1 - k(t, TM.welcome - 0.2, 0.5);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }} opacity={a}>
      <g>
        <rect x="86" y="52" width="16" height="16" fill={C.pink} opacity={0.5 + 0.5 * Math.sin(t * 5)} />
        <T x={112} y={67} s={22} c={C.white} ls={4}>BLUEPRINT FILES</T>
        <T x={112} y={94} s={17} f={MONO} c={C.line} a={0.75} ls={2}>FILE 001 · ANTWERP · 2003</T>
        <T x={1836} y={67} s={20} f={MONO} c={C.line} a={0.85} anchor="end" ls={2}>{`REC ${tc(t)}`}</T>
        <T x={1836} y={94} s={16} f={MONO} c={C.line} a={0.55} anchor="end" ls={2}>51.2162°N 4.4177°E</T>
      </g>
    </svg>
  );
};

/* ───────── shot 0 · the diamond district map ───────── */
const STREETS: [string, string, number, number, number][] = [
  // name, path, label x, y, rot
  ["PELIKAANSTRAAT", "M760 120 L800 980", 742, 540, 87],
  ["HOVENIERSSTRAAT", "M560 460 L1500 560", 1030, 488, 6],
  ["SCHUPSTRAAT", "M600 650 L1420 740", 1110, 690, 6],
  ["RIJFSTRAAT", "M980 300 L1040 980", 1046, 900, 86],
  ["KIEVITPLEIN", "M380 820 L1700 960", 1350, 914, 6],
  ["DE KEYSERLEI", "M820 260 L1800 180", 1450, 205, -5],
];
const Shot0: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const pin: [number, number] = [1210, 642];
  return (
    <AbsoluteFill>
      <BlueBG cx={pin[0]} cy={pin[1]} f={f} />
      <Cam f={f} keys={[[0, 1040, 560, 1.0], [Math.round(TM.antwerp * 30), 1120, 600, 1.18], [Math.round(SH[1] * 30) + OVER, 1200, 640, 1.55]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* blocks (hatched) */}
          <defs>
            <pattern id="hatch0" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <line x1="0" y1="0" x2="0" y2="14" stroke={C.line} strokeWidth="1" opacity=".18" />
            </pattern>
          </defs>
          {Array.from({ length: 34 }, (_, i) => {
            const bx = 380 + (i % 8) * 170 + rnd(i) * 30, by = 150 + Math.floor(i / 8) * 190 + rnd(i + 5) * 30;
            const p = ko(t, -0.4 + rnd(i + 9) * 0.6, 0.5);
            return <rect key={i} x={bx} y={by} width={120 + rnd(i + 2) * 30} height={110 + rnd(i + 3) * 40} fill="url(#hatch0)" stroke={C.line} strokeWidth="1.2" opacity={0.55 * p} />;
          })}
          {/* central station */}
          <g opacity={ko(t, -0.3, 0.5)}>
            <rect x="1520" y="260" width="260" height="380" fill={C.bg} stroke={C.line} strokeWidth="2.2" />
            <path d="M1520 330 Q1650 200 1780 330" fill="none" stroke={C.line} strokeWidth="2.2" />
            {Array.from({ length: 9 }, (_, i) => <line key={i} x1={1540 + i * 28} y1={360} x2={1540 + i * 28} y2={620} stroke={C.line} strokeWidth="1" opacity=".35" />)}
            <T x={1650} y={680} s={18} anchor="middle" a={0.8} ls={3}>CENTRAAL STATION</T>
          </g>
          {/* streets */}
          {STREETS.map(([n, d, lx, ly, rot], i) => (
            <g key={n}>
              <path d={d} stroke={C.line} strokeWidth="26" opacity=".07" fill="none" />
              <path d={d} stroke={C.line} strokeWidth="2" fill="none" {...drawP(ko(t, -0.5 + i * 0.12, 0.8))} />
              <g transform={`rotate(${rot} ${lx} ${ly})`}><T x={lx} y={ly} s={15} f={MONO} anchor="middle" a={0.7 * ko(t, 0.1 + i * 0.1)} ls={3}>{n}</T></g>
            </g>
          ))}
          {/* diamond district boundary */}
          <path d="M600 420 L1480 470 L1460 800 L620 760 Z" fill="rgba(184,194,255,.05)" stroke={C.cyan} strokeWidth="2.5" strokeDasharray="12 10" strokeDashoffset={-f * 1.5} opacity={ko(t, TM.year, 0.6)} />
          <T x={640} y={448} s={20} c={C.cyan} a={ko(t, TM.year + 0.2)} ls={4}>DIAMOND DISTRICT</T>
          {/* the building */}
          <g opacity={ko(t, TM.antwerp - 0.2, 0.4)}>
            <rect x={pin[0] - 70} y={pin[1] - 48} width="140" height="96" fill="rgba(255,61,154,.12)" stroke={C.pink} strokeWidth="3" filter="url(#softGlow)" />
            <circle cx={pin[0]} cy={pin[1]} r={30 + 40 * ((t * 0.8) % 1)} fill="none" stroke={C.pink} strokeWidth="2" opacity={1 - ((t * 0.8) % 1)} />
          </g>
          <g opacity={ko(t, TM.belgium, 0.4)}>
            <path d={`M${pin[0] + 70} ${pin[1] - 30} L${pin[0] + 150} ${pin[1] - 110} H${pin[0] + 420}`} stroke={C.pink} strokeWidth="2" fill="none" {...drawP(ko(t, TM.belgium, 0.4))} />
            <T x={pin[0] + 160} y={pin[1] - 122} s={24} c={C.white} ls={3}>ANTWERP DIAMOND CENTER</T>
            <T x={pin[0] + 160} y={pin[1] - 84} s={16} f={MONO} c={C.line} a={0.8} ls={2}>SCHUPSTRAAT 9/11</T>
          </g>
        </svg>
      </Cam>
      {/* date + place, type-on, large */}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <rect x="70" y="820" width="660" height="200" fill="rgba(8,11,38,.82)" stroke={C.line} strokeWidth="1.5" />
        <T x={100} y={900} s={74} f={BIG} c={C.white} ls={6} glow>{"FEB 15–16, 2003".slice(0, Math.max(9, Math.floor(k(t, -0.3, 0.9) * 15)))}</T>
        <T x={102} y={970} s={34} c={C.line} ls={8} a={ko(t, TM.antwerp - 0.1)}>{typed("ANTWERP · BELGIUM", t, TM.antwerp - 0.1, 26)}</T>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 1 · cross-section: two floors under the street ───────── */
const Shot1: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const g = 470; // street level (world y)
  const lv = (n: number) => g + n * 190; // floor n below ground
  const s0 = SH[1];
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={760} f={f} />
      <Cam f={f} keys={[[Math.round(s0 * 30), 960, 440, 1.0], [Math.round(TM.floors * 30) + 4, 960, 560, 1.0], [Math.round(TM.vault * 30), 960, 760, 1.12], [Math.round(SH[2] * 30) + OVER, 1000, 800, 1.32]]}>
        <svg width={1920} height={1600}>
          <BlueDefs />
          <defs>
            <pattern id="earth" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="22" stroke={C.line} strokeWidth="1" opacity=".12" />
            </pattern>
          </defs>
          {/* earth below street */}
          <rect x="0" y={g} width="1920" height="1100" fill="url(#earth)" />
          <line x1="0" y1={g} x2="1920" y2={g} stroke={C.white} strokeWidth="3" />
          <T x={120} y={g - 14} s={18} f={MONO} a={0.8} ls={3}>STREET LEVEL · ±0.00</T>
          {/* building above */}
          {Array.from({ length: 6 }, (_, i) => {
            const y = g - (i + 1) * 70;
            return (
              <g key={i} opacity={ko(t, s0 + i * 0.05, 0.4)}>
                <rect x="620" y={y} width="680" height="70" fill={C.bg} stroke={C.line} strokeWidth="1.6" />
                {Array.from({ length: 9 }, (_, j) => <rect key={j} x={646 + j * 72} y={y + 18} width="40" height="34" fill={rnd(i * 9 + j) > 0.6 ? "rgba(255,240,200,.25)" : "none"} stroke={C.line} strokeWidth="1" opacity=".6" />)}
              </g>
            );
          })}
          <T x={1320} y={g - 380} s={18} f={MONO} a={0.8} ls={2}>OFFICES · TRADERS · CUTTERS</T>
          {/* -1 and -2 */}
          {[1, 2].map((n) => (
            <g key={n} opacity={ko(t, TM.floors + (n - 1) * 0.25, 0.4)}>
              <rect x="620" y={lv(n) - 190} width="680" height="190" fill="rgba(8,11,38,.85)" stroke={C.line} strokeWidth="2" />
              <line x1="620" y1={lv(n)} x2="1300" y2={lv(n)} stroke={C.white} strokeWidth="2.5" />
              <T x={590} y={lv(n) - 90} s={30} f={BIG} c={n === 2 ? C.pink : C.line} anchor="end" ls={3}>{`LEVEL −${n}`}</T>
            </g>
          ))}
          {/* stairs */}
          <path d={`M1240 ${g} ${Array.from({ length: 10 }, (_, i) => `L${1240 - i * 18} ${g + i * 19} L${1240 - (i + 1) * 18} ${g + i * 19}`).join(" ")}`} stroke={C.line} strokeWidth="1.5" fill="none" opacity={0.6 * ko(t, TM.floors, 0.5)} />
          {/* dimension line */}
          <g opacity={ko(t, TM.street - 0.2)}>
            <path d={`M1360 ${g} V${lv(2)}`} stroke={C.line} strokeWidth="1.8" {...drawP(ko(t, TM.street - 0.2, 0.7))} />
            <path d={`M1345 ${g} H1375 M1345 ${lv(2)} H1375`} stroke={C.line} strokeWidth="1.8" />
            <T x={1385} y={(g + lv(2)) / 2 + 8} s={22} f={MONO} c={C.white}>−2 FLOORS</T>
          </g>
          {/* the vault */}
          <g opacity={ko(t, TM.vault - 0.15, 0.3)}>
            <rect x="720" y={lv(2) - 172} width="480" height="160" fill="none" stroke={C.pink} strokeWidth="7" opacity=".35" />
            <rect x="720" y={lv(2) - 172} width="480" height="160" fill="rgba(255,61,154,.07)" stroke={C.pink} strokeWidth="3" filter="url(#softGlow)" {...drawP(ko(t, TM.vault - 0.15, 0.6))} />
            {/* door */}
            <circle cx="960" cy={lv(2) - 92} r="62" fill={C.bg} stroke={C.white} strokeWidth="3" />
            <circle cx="960" cy={lv(2) - 92} r="44" fill="none" stroke={C.line} strokeWidth="1.5" />
            <g transform={`rotate(${t * 20} 960 ${lv(2) - 92})`}>
              {[0, 60, 120].map((a) => <line key={a} x1="960" y1={lv(2) - 92} x2={960 + Math.cos((a * Math.PI) / 180) * 36} y2={lv(2) - 92 + Math.sin((a * Math.PI) / 180) * 36} stroke={C.white} strokeWidth="3" />)}
            </g>
            {/* boxes left & right of the door */}
            {Array.from({ length: 2 }, (_, side) =>
              Array.from({ length: 12 }, (_, i) => (
                <rect key={side * 12 + i} x={(side ? 1050 : 740) + (i % 4) * 34} y={lv(2) - 150 + Math.floor(i / 4) * 40} width="28" height="32" fill="none" stroke={C.line} strokeWidth="1.2" opacity=".7" />
              )),
            )}
            <T x={960} y={lv(2) - 190} s={34} f={BIG} c={C.white} anchor="middle" ls={6} glow>THE VAULT</T>
          </g>
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <Stamp x={1330} y={890} text="IMPOSSIBLE TO ROB" t={t} at={TM.impossible} s={70} rot={-6} />
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── the ten-layer plan (shots 2 & 8) ───────── */
const LAYERS = ["GUARDED DISTRICT", "CAMERAS", "COMBINATION DIAL", "VAULT KEY", "MAGNETIC SEAL", "SEISMIC SENSOR", "HEAT SENSOR", "DOPPLER RADAR", "LIGHT SENSOR", "INNER GATE"];
const PC: [number, number] = [960, 560];
const ringR = (i: number) => [470 - i * 41, 400 - i * 35] as const; // half-width, half-height (outer → inner)
const ringPath = (i: number) => {
  const [rx, ry] = ringR(i);
  const r = 26;
  return `M${PC[0] - rx + r} ${PC[1] - ry} H${PC[0] + rx - r} Q${PC[0] + rx} ${PC[1] - ry} ${PC[0] + rx} ${PC[1] - ry + r} V${PC[1] + ry - r} Q${PC[0] + rx} ${PC[1] + ry} ${PC[0] + rx - r} ${PC[1] + ry} H${PC[0] - rx + r} Q${PC[0] - rx} ${PC[1] + ry} ${PC[0] - rx} ${PC[1] + ry - r} V${PC[1] - ry + r} Q${PC[0] - rx} ${PC[1] - ry} ${PC[0] - rx + r} ${PC[1] - ry} Z`;
};
/** mode "build": rings draw in, then three get highlighted · mode "beat": every ring flips to BYPASSED */
const LayerPlan: React.FC<{ t: number; f: number; mode: "build" | "beat"; at: number }> = ({ t, f, mode, at }) => {
  const hl = (i: number) => (mode !== "build" ? 0 : i === 6 ? ko(t, TM.heat - 0.1, 0.3) : i === 7 ? ko(t, TM.radar - 0.1, 0.3) : i === 4 ? ko(t, TM.magnetic - 0.1, 0.3) : 0);
  const beatAt = (i: number) => TM.every - 0.2 + i * 0.11;
  return (
    <g>
      {LAYERS.map((name, i) => {
        const pIn = mode === "build" ? ko(t, at + i * 0.1, 0.45) : 1;
        const by = mode === "beat" ? ko(t, beatAt(i), 0.2) : 0;
        const col = by > 0.5 ? C.pink : C.line;
        const [rx, ry] = ringR(i);
        const lx = PC[0] - rx + 40, ly = PC[1] - ry + 26;
        const h = hl(i);
        return (
          <g key={name}>
            <path d={ringPath(i)} fill="none" stroke={col} strokeWidth={1.6 + 2.5 * h + 1.2 * by} opacity={0.35 + 0.65 * Math.max(pIn * (i % 2 ? 0.75 : 1), h, by)} filter={h > 0.3 || by > 0.5 ? "url(#softGlow)" : undefined} {...(pIn < 1 ? drawP(pIn) : { strokeDasharray: i % 3 === 1 && by < 0.5 ? "10 8" : undefined })} />
            <T x={lx} y={ly} s={14} f={MONO} c={col} a={0.85 * ko(t, (mode === "build" ? at : 0) + i * 0.1 + 0.2)} ls={2}>{`${String(i + 1).padStart(2, "0")} ${name}`}</T>
            {by > 0 && (
              <g opacity={by}>
                <T x={PC[0] + rx - 40} y={ly} s={14} f={MONO} c={C.pink} anchor="end" ls={2}>BYPASSED ✓</T>
              </g>
            )}
          </g>
        );
      })}
      {/* core: the boxes */}
      <rect x={PC[0] - 75} y={PC[1] - 60} width="150" height="120" fill="rgba(255,255,255,.04)" stroke={C.white} strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={PC[0] - 66 + (i % 4) * 34} y={PC[1] - 52 + Math.floor(i / 4) * 36} width="28" height="30" fill="none" stroke={C.line} strokeWidth="1.1" opacity=".7" />)}
      <Sparkle x={PC[0]} y={PC[1]} s={10 + 4 * Math.sin(f / 7)} f={f} color={C.white} />
    </g>
  );
};

/* ───────── shot 2 · ten layers, heat, radar, magnetic ───────── */
const Shot2: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const cnt = Math.min(10, Math.floor(k(t, TM.ten - 0.05, 1.0) * 10) + (t >= TM.ten - 0.05 ? 1 : 0));
  // positions of the highlighted devices (on their rings)
  const heat: [number, number] = [PC[0] + ringR(6)[0], PC[1] - 40]; // right side of ring 7
  const radar: [number, number] = [PC[0] - ringR(7)[0], PC[1] + 50]; // left side of ring 8
  const mag: [number, number] = [PC[0], PC[1] + ringR(4)[1]]; // bottom of ring 5
  const F = (s: number) => Math.round(s * 30);
  return (
    <AbsoluteFill>
      <BlueBG cx={PC[0]} cy={PC[1]} f={f} />
      <Cam f={f} keys={[[F(SH[2]), 960, 560, 1.18], [F(TM.security), 960, 560, 0.98], [F(TM.heat), 960, 560, 0.98], [F(SH[3]) + OVER, 960, 600, 1.1]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <LayerPlan t={t} f={f} mode="build" at={TM.ten - 0.05} />
          {/* heat sensor */}
          <g opacity={ko(t, TM.heat - 0.1, 0.3)}>
            <g transform={`translate(${heat[0]} ${heat[1]}) rotate(90) scale(.5)`}>
              <IRSensor x={0} y={0} cone={ko(t, TM.heat, 0.4)} t={t} />
            </g>
            <Tag x={heat[0] + 20} y={heat[1]} tx={1500} ty={heat[1] - 160} text="HEAT SENSOR" a={ko(t, TM.heat + 0.1, 0.3)} pink s={26} />
          </g>
          {/* radar */}
          <g opacity={ko(t, TM.radar - 0.1, 0.3)}>
            {[60, 120, 180].map((r) => <path key={r} d={`M${radar[0]} ${radar[1] - r} A${r} ${r} 0 0 1 ${radar[0]} ${radar[1] + r}`} fill="none" stroke={C.pink} strokeWidth="1.5" opacity=".55" />)}
            <g transform={`rotate(${Math.sin(t * 2.2) * 80} ${radar[0]} ${radar[1]})`}>
              <path d={`M${radar[0]} ${radar[1]} L${radar[0] + 190} ${radar[1] - 30} A190 190 0 0 1 ${radar[0] + 190} ${radar[1] + 30} Z`} fill="rgba(255,61,154,.25)" />
              <line x1={radar[0]} y1={radar[1]} x2={radar[0] + 190} y2={radar[1]} stroke={C.pink} strokeWidth="2.5" filter="url(#softGlow)" />
            </g>
            <circle cx={radar[0]} cy={radar[1]} r="10" fill={C.pink} />
            <Tag x={radar[0] - 10} y={radar[1]} tx={440} ty={radar[1] + 230} text="DOPPLER RADAR" a={ko(t, TM.radar + 0.1, 0.3)} pink s={26} />
          </g>
          {/* magnetic seal: two plates + field lines */}
          <g opacity={ko(t, TM.magnetic - 0.1, 0.3)}>
            <rect x={mag[0] - 60} y={mag[1] - 18} width="54" height="36" fill={C.bg} stroke={C.white} strokeWidth="2.5" />
            <rect x={mag[0] + 6} y={mag[1] - 18} width="54" height="36" fill={C.bg} stroke={C.white} strokeWidth="2.5" />
            {[14, 28, 42].map((r, i) => (
              <g key={r} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 4 - i))}>
                <path d={`M${mag[0] - 33} ${mag[1] - 18} C${mag[0] - 33} ${mag[1] - 18 - r * 1.4} ${mag[0] + 33} ${mag[1] - 18 - r * 1.4} ${mag[0] + 33} ${mag[1] - 18}`} fill="none" stroke={C.pink} strokeWidth="1.8" />
                <path d={`M${mag[0] - 33} ${mag[1] + 18} C${mag[0] - 33} ${mag[1] + 18 + r * 1.4} ${mag[0] + 33} ${mag[1] + 18 + r * 1.4} ${mag[0] + 33} ${mag[1] + 18}`} fill="none" stroke={C.pink} strokeWidth="1.8" />
              </g>
            ))}
            <T x={mag[0] - 33} y={mag[1] + 6} s={14} f={MONO} c={C.white} anchor="middle">N</T>
            <T x={mag[0] + 33} y={mag[1] + 6} s={14} f={MONO} c={C.white} anchor="middle">S</T>
            <Tag x={mag[0] + 60} y={mag[1]} tx={1500} ty={mag[1] + 150} text="MAGNETIC SEAL" a={ko(t, TM.seal - 0.2, 0.3)} pink s={26} />
          </g>
        </svg>
      </Cam>
      {/* big layer counter (screen space) */}
      <svg width={1920} height={1080} style={{ position: "absolute" }} opacity={1 - ko(t, TM.heat - 0.2, 0.3)}>
        <BlueDefs />
        <rect x="70" y="830" width="420" height="180" fill="rgba(8,11,38,.82)" stroke={C.line} strokeWidth="1.5" opacity={ko(t, TM.ten - 0.1, 0.2)} />
        <T x={100} y={975} s={150} f={BIG} c={C.white} glow a={ko(t, TM.ten - 0.1, 0.2)}>{String(cnt).padStart(2, "0")}</T>
        <T x={260} y={930} s={34} c={C.line} ls={6} a={ko(t, TM.layers)}>LAYERS OF</T>
        <T x={260} y={975} s={34} c={C.line} ls={6} a={ko(t, TM.security)}>SECURITY</T>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 3 · the combination dial ───────── */
const Shot3: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const cx = 700, cy = 560, R = 330;
  const spin = Math.sin(t * 1.4) * 160 + t * 30;
  const pc = ko(t, TM.hundredM - 0.05, TM.combos + 0.4 - TM.hundredM);
  const val = Math.round(Math.pow(pc, 3) * 100000000);
  const F = (s: number) => Math.round(s * 30);
  return (
    <AbsoluteFill>
      <BlueBG cx={cx} cy={cy} f={f} />
      <Cam f={f} keys={[[F(SH[3]), 760, 560, 1.25], [F(TM.lock + 0.3), 900, 560, 1.0], [F(SH[4]) + OVER, 960, 560, 0.94]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <g opacity={ko(t, SH[3], 0.3)}>
            <circle cx={cx} cy={cy} r={R + 40} fill="none" stroke={C.line} strokeWidth="1.2" opacity=".3" strokeDasharray="4 10" />
            <circle cx={cx} cy={cy} r={R} fill={C.bg} stroke={C.white} strokeWidth="3" filter="url(#softGlow)" />
            <g transform={`rotate(${spin} ${cx} ${cy})`}>
              {Array.from({ length: 100 }, (_, i) => {
                const a = (i / 100) * Math.PI * 2 - Math.PI / 2;
                const r2 = i % 10 === 0 ? R - 40 : i % 5 === 0 ? R - 28 : R - 18;
                return <line key={i} x1={cx + Math.cos(a) * (R - 6)} y1={cy + Math.sin(a) * (R - 6)} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={C.line} strokeWidth={i % 10 === 0 ? 3 : 1.4} />;
              })}
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
                return (
                  <g key={i} transform={`translate(${cx + Math.cos(a) * (R - 78)} ${cy + Math.sin(a) * (R - 78)}) rotate(${(i / 10) * 360})`}>
                    <T x={0} y={12} s={34} f={BIG} c={C.white} anchor="middle">{String(i * 10)}</T>
                  </g>
                );
              })}
            </g>
            <circle cx={cx} cy={cy} r={R - 130} fill="none" stroke={C.line} strokeWidth="1.5" opacity=".6" />
            <circle cx={cx} cy={cy} r={60} fill={C.bg} stroke={C.white} strokeWidth="3" />
            <path d={`M${cx - 12} ${cy - R - 30} L${cx + 12} ${cy - R - 30} L${cx} ${cy - R - 4} Z`} fill={C.pink} />
            {/* keyhole for the 2-part key */}
            <circle cx={cx} cy={cy + 160} r="16" fill="none" stroke={C.white} strokeWidth="2" opacity={ko(t, TM.lock)} />
            <rect x={cx - 5} y={cy + 170} width="10" height="40" fill="none" stroke={C.white} strokeWidth="2" opacity={ko(t, TM.lock)} />
          </g>
          {/* code slots */}
          <g opacity={ko(t, TM.lock - 0.05, 0.3)}>
            <T x={1120} y={300} s={22} f={MONO} c={C.line} ls={4}>CODE = 4 NUMBERS × (00–99)</T>
            {Array.from({ length: 4 }, (_, i) => {
              const v = Math.floor(rnd(Math.floor(t * 14) * 7 + i) * 100);
              return (
                <g key={i}>
                  <rect x={1120 + i * 150} y={330} width="120" height="120" fill={C.bg} stroke={C.line} strokeWidth="2" />
                  <T x={1180 + i * 150} y={425} s={86} f={BIG} c={C.white} anchor="middle">{String(v).padStart(2, "0")}</T>
                </g>
              );
            })}
          </g>
          <g opacity={ko(t, TM.hundredM - 0.1, 0.3)}>
            <T x={1120} y={610} s={140} f={BIG} c={C.white} glow ls={2}>{num(val)}</T>
            <T x={1124} y={670} s={30} c={C.pink} ls={6}>{typed("POSSIBLE COMBINATIONS", t, TM.possible, 40)}</T>
            <T x={1124} y={720} s={20} f={MONO} c={C.line} a={0.7 * ko(t, TM.combos)} ls={2}>100 × 100 × 100 × 100</T>
          </g>
        </svg>
      </Cam>
    </AbsoluteFill>
  );
};

/* ───────── shot 4 · Monday: the door is open ───────── */
const VaultDoor: React.FC<{ cx: number; cy: number; R: number; open: number; t: number }> = ({ cx, cy, R, open, t }) => {
  // door swings on its left hinge: x-scale shrinks, slight skew
  const sx = Math.cos(open * Math.PI * 0.46);
  return (
    <g>
      {/* frame + dark interior */}
      <circle cx={cx} cy={cy} r={R + 26} fill="none" stroke={C.line} strokeWidth="3" />
      <circle cx={cx} cy={cy} r={R + 8} fill="#04061a" stroke={C.line} strokeWidth="1.5" />
      <g opacity={open}>
        {Array.from({ length: 30 }, (_, i) => {
          const x = cx - R + 40 + (i % 6) * ((2 * R - 80) / 6), y = cy - R * 0.6 + Math.floor(i / 6) * (R * 1.2 / 5);
          return <rect key={i} x={x} y={y} width={(2 * R - 80) / 6 - 10} height={R * 1.2 / 5 - 10} fill="none" stroke={C.line} strokeWidth="1.2" opacity=".55" />;
        })}
      </g>
      <g transform={`translate(${cx - R} ${cy}) scale(${sx} 1) skewY(${-open * 8}) translate(${-(cx - R)} ${-cy})`}>
        <circle cx={cx} cy={cy} r={R} fill={C.bg} stroke={C.white} strokeWidth="4" filter="url(#softGlow)" />
        <circle cx={cx} cy={cy} r={R - 30} fill="none" stroke={C.line} strokeWidth="1.5" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <circle key={i} cx={cx + Math.cos(a) * (R - 15)} cy={cy + Math.sin(a) * (R - 15)} r="6" fill="none" stroke={C.line} strokeWidth="1.5" />;
        })}
        <g transform={`rotate(${open * 140 + Math.sin(t) * 2} ${cx} ${cy})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <g key={a}>
              <line x1={cx} y1={cy} x2={cx + Math.cos((a * Math.PI) / 180) * (R * 0.55)} y2={cy + Math.sin((a * Math.PI) / 180) * (R * 0.55)} stroke={C.white} strokeWidth="6" />
              <circle cx={cx + Math.cos((a * Math.PI) / 180) * (R * 0.55)} cy={cy + Math.sin((a * Math.PI) / 180) * (R * 0.55)} r="12" fill={C.bg} stroke={C.white} strokeWidth="3" />
            </g>
          ))}
          <circle cx={cx} cy={cy} r="38" fill={C.bg} stroke={C.white} strokeWidth="4" />
        </g>
      </g>
      {/* hinge */}
      <rect x={cx - R - 34} y={cy - 70} width="24" height="140" fill={C.bg} stroke={C.line} strokeWidth="2" />
    </g>
  );
};
const Shot4: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const open = easeOut(k(t, TM.open - 0.25, 0.9));
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH[4]), 960, 560, 1.0], [F(TM.door), 960, 560, 1.08], [F(SH[5]) + OVER, 960, 560, 1.4]]} shake={[F(TM.open)]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <VaultDoor cx={960} cy={560} R={330} open={open} t={t} />
          {/* light spilling out when open */}
          <ellipse cx="960" cy="1000" rx={420 * open} ry="40" fill="rgba(158,240,255,.12)" />
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <rect x="70" y="830" width="560" height="180" fill="rgba(8,11,38,.82)" stroke={C.line} strokeWidth="1.5" opacity={ko(t, TM.monday - 0.15, 0.2)} />
        <T x={100} y={920} s={80} f={BIG} c={C.white} glow ls={6} a={ko(t, TM.monday - 0.15, 0.2)}>MONDAY</T>
        <T x={102} y={975} s={30} f={MONO} c={C.line} ls={4} a={ko(t, TM.morning, 0.3)}>{typed("17·02·2003 · MORNING", t, TM.monday + 0.2, 34)}</T>
        <Stamp x={1480} y={300} text="DOOR: OPEN" t={t} at={TM.open} s={74} rot={6} />
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 5 · the box wall: 109 / 189 ───────── */
const COLS = 21, ROWS = 9; // 189 boxes
const OPEN_ORDER = (() => {
  const idx = Array.from({ length: COLS * ROWS }, (_, i) => i);
  const sc = idx.map((i) => rnd(i * 13 + 5));
  const ord = [...idx].sort((a, b) => sc[a] - sc[b]);
  const rank = new Array(idx.length).fill(-1);
  ord.slice(0, 109).forEach((b, r) => (rank[b] = r));
  return rank;
})();
const Shot5: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const bw = 72, bh = 70, x0 = 960 - (COLS * bw) / 2, y0 = 220;
  const tOpen = (r: number) => TM.one09 - 0.1 + (r / 108) * (TM.empty + 0.25 - TM.one09);
  const opened = OPEN_ORDER.filter((r) => r >= 0 && t >= tOpen(r)).length;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH[5]), 960, 520, 1.35], [F(TM.boxes), 960, 540, 1.05], [F(SH[6]) + OVER, 960, 560, 0.98]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const c = i % COLS, r = Math.floor(i / COLS);
            const x = x0 + c * bw, y = y0 + r * bh;
            const rk = OPEN_ORDER[i];
            const o = rk >= 0 ? ko(t, tOpen(rk), 0.18) : 0;
            return (
              <g key={i}>
                <rect x={x + 3} y={y + 3} width={bw - 6} height={bh - 6} fill={o > 0 ? `rgba(255,61,154,${0.16 * o})` : "rgba(8,11,38,.6)"} stroke={o > 0.5 ? C.pink : C.line} strokeWidth={o > 0.5 ? 1.8 : 1.2} opacity={o > 0 ? 1 : 0.6} />
                {o <= 0 ? (
                  <>
                    <circle cx={x + bw / 2} cy={y + bh / 2 - 4} r="5" fill="none" stroke={C.line} strokeWidth="1.2" opacity=".6" />
                    <T x={x + bw / 2} y={y + bh - 12} s={11} f={MONO} anchor="middle" a={0.4}>{String(i + 1).padStart(3, "0")}</T>
                  </>
                ) : (
                  // door swung open (drawn as a thin parallelogram on the left)
                  <path d={`M${x + 3} ${y + 3} L${x + 3 - 26 * o} ${y + 12} L${x + 3 - 26 * o} ${y + bh - 12} L${x + 3} ${y + bh - 3}`} fill={C.bg} stroke={C.pink} strokeWidth="1.5" />
                )}
              </g>
            );
          })}
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <rect x="70" y="850" width="700" height="170" fill="rgba(8,11,38,.86)" stroke={C.pink} strokeWidth="1.8" opacity={ko(t, TM.one09 - 0.1, 0.2)} />
        <T x={100} y={985} s={140} f={BIG} c={C.pink} glow a={ko(t, TM.one09 - 0.1, 0.2)}>{String(opened).padStart(3, "0")}</T>
        <T x={330} y={945} s={44} f={BIG} c={C.white} ls={4} a={ko(t, TM.one09 - 0.1, 0.2)}>/ 189 BOXES</T>
        <T x={332} y={990} s={34} c={C.line} ls={6} a={ko(t, TM.empty - 0.05, 0.25)}>EMPTIED</T>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 6 · $100,000,000+ … gone ───────── */
const Shot6: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const pc = ko(t, TM.more, TM.dollars + 0.3 - TM.more);
  const gone = ko(t, TM.gone - 0.05, 0.5);
  const item = (at: number, i: number, el: (a: number, ghost: boolean) => React.ReactNode) => {
    const a = kb(t, at - 0.05, 0.35);
    return (
      <g key={i}>
        {gone > 0 && el(gone, true)}
        {el(a * (1 - gone), false)}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={640} f={f} />
      <Cam f={f} keys={[[F(SH[6]), 960, 520, 1.12], [F(TM.diamonds), 960, 560, 1.0], [F(SH[7]) + OVER, 960, 600, 1.08]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <T x={960} y={330} s={210} f={BIG} c={gone > 0.5 ? C.dim : C.white} anchor="middle" glow={gone < 0.5} ls={4}>{`$${num(Math.pow(pc, 2.2) * 100000000)}+`}</T>
          {gone > 0 && <line x1={460} y1={260} x2={460 + 1000 * gone} y2={260} stroke={C.pink} strokeWidth="10" filter="url(#softGlow)" />}
          <T x={960} y={400} s={26} c={C.line} anchor="middle" ls={8} a={ko(t, TM.dollars)}>STOLEN · ESTIMATE BY INVESTIGATORS</T>
          {/* loot row */}
          {item(TM.diamonds, 0, (a, g) => (
            <g>
              <Diamond x={540} y={640} s={2.3} a={a} ghost={g} />
              <Diamond x={720} y={720} s={1.3} a={a} ghost={g} />
              <Diamond x={400} y={745} s={1.0} a={a} ghost={g} />
            </g>
          ))}
          {item(TM.gold, 1, (a, g) => (
            <g>
              <GoldBar x={960} y={720} s={2.2} a={a} ghost={g} />
              <GoldBar x={960} y={620} s={1.9} a={a} ghost={g} />
            </g>
          ))}
          {item(TM.jewels, 2, (a, g) => (
            <g>
              <Ring x={1360} y={650} s={2.3} a={a} ghost={g} />
              <Ring x={1540} y={730} s={1.3} a={a} ghost={g} />
            </g>
          ))}
          {[["DIAMONDS", 560, TM.diamonds], ["GOLD", 960, TM.gold], ["JEWELS", 1400, TM.jewels]].map(([n, x, at]) => (
            <T key={n as string} x={x as number} y={880} s={34} c={gone > 0.5 ? C.dim : C.line} anchor="middle" ls={8} a={ko(t, at as number)}>{n as string}</T>
          ))}
          {/* sparkles on the real loot */}
          {gone < 0.5 && t > TM.diamonds && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={500 + i * 300 + rnd(i) * 80} y={600 + rnd(i + 3) * 120} s={8 + 6 * Math.abs(Math.sin(f / 6 + i))} f={f} />)}
          {gone > 0 && <T x={960} y={950} s={44} f={BIG} c={C.pink} anchor="middle" ls={14} a={gone} glow>MISSING</T>}
        </svg>
      </Cam>
    </AbsoluteFill>
  );
};

/* ───────── shot 7 · not one alarm ───────── */
const Shot7: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const flat = ko(t, TM.sound - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={760} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH[7]), 820, 540, 1.1], [F(TM.alarm), 900, 540, 1.0], [F(SH[8]) + OVER, 960, 540, 1.05]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <rect x="220" y="170" width="720" height="760" fill="rgba(8,11,38,.85)" stroke={C.line} strokeWidth="2" />
          <T x={250} y={215} s={22} f={MONO} c={C.white} ls={4}>ALARM PANEL · VAULT −2</T>
          <line x1="230" y1="232" x2="930" y2="232" stroke={C.line} strokeWidth="1" opacity=".5" />
          {LAYERS.map((n, i) => {
            const a = ko(t, SH[7] + i * 0.06, 0.25);
            return (
              <g key={n} opacity={a}>
                <T x={260} y={290 + i * 64} s={22} f={MONO} c={C.line} ls={2}>{`${String(i + 1).padStart(2, "0")} ${n}`}</T>
                <circle cx={790} cy={283 + i * 64} r="11" fill="#2fd38a" opacity={0.7 + 0.3 * Math.sin(t * 3 + i)} filter="url(#softGlow)" />
                <T x={815} y={290 + i * 64} s={20} f={MONO} c="#2fd38a" ls={2}>OK</T>
              </g>
            );
          })}
          {/* oscilloscope */}
          <rect x="1040" y="560" width="700" height="260" fill="rgba(8,11,38,.85)" stroke={C.line} strokeWidth="2" opacity={ko(t, TM.alarm - 0.2)} />
          <T x={1066} y={600} s={20} f={MONO} c={C.line} ls={3} a={ko(t, TM.alarm - 0.2)}>SIREN OUTPUT</T>
          <path
            d={Array.from({ length: 140 }, (_, i) => `${i ? "L" : "M"}${1060 + i * 4.8} ${700 + Math.sin(i * 0.7 + t * 9) * 40 * (1 - flat) * (0.6 + 0.4 * Math.sin(i * 0.13))}`).join(" ")}
            fill="none" stroke={flat > 0.5 ? C.white : C.line} strokeWidth="2.5" opacity={ko(t, TM.alarm - 0.2)} filter="url(#softGlow)"
          />
          <T x={1720} y={800} s={20} f={MONO} c={C.white} anchor="end" a={flat} ls={3}>0.0 dB</T>
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <g opacity={ko(t, TM.notOne - 0.05, 0.25)}>
          <rect x="1120" y="190" width="680" height="240" fill="rgba(8,11,38,.9)" stroke={C.pink} strokeWidth="2" />
          <T x={1150} y={250} s={30} c={C.line} ls={6}>ALARMS TRIGGERED</T>
          <T x={1150} y={400} s={170} f={BIG} c={C.pink} glow>0</T>
          <T x={1280} y={380} s={30} f={MONO} c={C.white} a={ko(t, TM.sound)} ls={2}>{typed("NOT A SOUND.", t, TM.sound, 30)}</T>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 8 · every single layer: bypassed ───────── */
const Shot8: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  return (
    <AbsoluteFill>
      <BlueBG cx={PC[0]} cy={PC[1]} f={f} />
      <Cam f={f} keys={[[F(SH[8]), 960, 560, 0.92], [F(TM.layer + 0.3), 960, 560, 1.06], [F(SH[9]) + OVER, PC[0] + ringR(6)[0], PC[1] - 40, 1.8]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <LayerPlan t={t} f={f} mode="beat" at={0} />
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <g opacity={ko(t, TM.thieves - 0.1, 0.25)}>
          <rect x="70" y="860" width="640" height="150" fill="rgba(8,11,38,.88)" stroke={C.pink} strokeWidth="1.8" />
          <T x={100} y={965} s={96} f={BIG} c={C.pink} glow ls={4}>{`${String(Math.min(10, LAYERS.filter((_, i) => t >= TM.every - 0.2 + i * 0.11 + 0.1).length)).padStart(2, "0")} / 10`}</T>
          <T x={420} y={950} s={36} c={C.white} ls={6}>BEATEN</T>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 9 · hairspray on the heat sensor ───────── */
const Shot9: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const spray = k(t, TM.can - 0.1, 0.9);
  const blocked = ko(t, TM.hairspray + 0.15, 0.6);
  const sx = 1000, sy = 300; // sensor
  const cx = 1460, cy = 640; // can nozzle
  return (
    <AbsoluteFill>
      <BlueBG cx={sx} cy={sy} f={f} />
      <Cam f={f} keys={[[F(SH[9]), 1180, 460, 1.4], [F(TM.can), 1200, 470, 1.22], [F(SH[10]) + OVER, 1150, 440, 1.32]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* ceiling */}
          <line x1="200" y1={sy - 64} x2="1800" y2={sy - 64} stroke={C.white} strokeWidth="3" />
          <rect x="200" y={sy - 110} width="1600" height="46" fill="url(#gridS)" opacity=".5" />
          <IRSensor x={sx} y={sy} s={1.1} cone={1} blocked={blocked} t={t} />
          {/* lens film */}
          <path d={`M${sx - 57} ${sy - 18} Q${sx} ${sy + 66} ${sx + 57} ${sy - 18}`} fill="none" stroke={C.cyan} strokeWidth={10} opacity={0.55 * blocked} filter="url(#softGlow)" />
          {/* the can */}
          <g transform={`translate(${cx} ${cy}) rotate(-38)`} opacity={ko(t, TM.withA - 0.2, 0.3)}>
            <rect x="-48" y="0" width="96" height="250" rx="16" fill={C.bg} stroke={C.white} strokeWidth="3" />
            <rect x="-48" y="60" width="96" height="110" fill="none" stroke={C.line} strokeWidth="1.5" />
            <T x={0} y={128} s={20} f={MONO} c={C.line} anchor="middle" ls={2}>HAIR</T>
            <T x={0} y={152} s={20} f={MONO} c={C.line} anchor="middle" ls={2}>SPRAY</T>
            <path d="M-30 0 Q0 -36 30 0" fill="none" stroke={C.white} strokeWidth="3" />
            <rect x="-14" y="-52" width="28" height="24" fill={C.bg} stroke={C.white} strokeWidth="3" />
          </g>
          {/* mist particles from nozzle to lens */}
          {spray > 0 && blocked < 0.98 &&
            Array.from({ length: 70 }, (_, i) => {
              const life = ((t * 1.6 + rnd(i) * 1.0) % 1);
              if (spray < rnd(i + 1)) return null;
              const nx = cx - 60, ny = cy - 70;
              const x = nx + (sx - nx) * life + (rnd(i + 4) - 0.5) * 120 * life;
              const y = ny + (sy + 10 - ny) * life + (rnd(i + 8) - 0.5) * 90 * life;
              return <circle key={i} cx={x} cy={y} r={2 + 5 * life} fill={C.cyan} opacity={(1 - life) * 0.6 * (1 - blocked * 0.7)} />;
            })}
          <Tag x={sx + 60} y={sy - 10} tx={sx + 300} ty={sy - 130} text={blocked > 0.5 ? "HEAT SENSOR · VIEW BLOCKED" : "HEAT SENSOR · ACTIVE"} a={ko(t, SH[9] + 0.1, 0.3)} pink={blocked <= 0.5} />
        </svg>
      </Cam>
    </AbsoluteFill>
  );
};

/* ───────── shot 10 · caught … because of a sandwich ───────── */
const Sandwich: React.FC<{ x: number; y: number; s: number; t: number; at: number }> = ({ x, y, s, t, at }) => {
  const p = (i: number) => ko(t, at + i * 0.08, 0.4);
  // bite mark: arcs cut from the right end
  const bite = "M300 -70 Q270 -50 280 -20 Q250 0 275 30 Q255 55 290 80";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinejoin="round">
      <path d={`M-300 -40 Q-310 -110 -200 -120 L240 -120 Q300 -115 300 -70 ${"L300 -70"}`} stroke={C.white} strokeWidth="3" {...drawP(p(0))} />
      <path d="M-300 -40 L-300 -30 Q-120 -10 290 -30" stroke={C.white} strokeWidth="3" {...drawP(p(1))} />
      {/* salami slices */}
      {[-230, -130, -30, 70, 170].map((cx2, i) => (
        <ellipse key={cx2} cx={cx2} cy={-14} rx="58" ry="18" stroke={C.pink} strokeWidth="2.5" opacity={p(2 + i * 0.4)} />
      ))}
      {/* lettuce wave */}
      <path d="M-300 6 Q-270 -10 -240 6 T-180 6 T-120 6 T-60 6 T0 6 T60 6 T120 6 T180 6 T240 6 T290 0" stroke={C.line} strokeWidth="2" {...drawP(p(3))} />
      <path d="M-300 20 Q-310 70 -220 78 L260 78 Q295 72 290 80" stroke={C.white} strokeWidth="3" {...drawP(p(4))} />
      {/* bite */}
      <path d={bite} stroke={C.white} strokeWidth="3" strokeDasharray="6 6" opacity={p(5)} />
      {/* crumbs */}
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={320 + rnd(i) * 70} cy={-40 + rnd(i + 4) * 140} r={3 + rnd(i + 2) * 4} stroke={C.line} strokeWidth="1.5" opacity={p(6)} />)}
    </g>
  );
};
const Shot10: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const dna = ko(t, TM.sandwich + 0.15, 0.5);
  return (
    <AbsoluteFill>
      <BlueBG cx={900} cy={600} f={f} />
      <Cam f={f} keys={[[F(SH[10]), 900, 520, 1.12], [F(TM.because), 900, 560, 1.0], [F(TM.sandwich + 0.3), 820, 600, 1.12], [F(SH[11]) + OVER, 820, 600, 1.18]]} shake={[F(TM.caught)]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* the case card */}
          <g opacity={ko(t, SH[10], 0.3)}>
            <rect x="260" y="250" width="1180" height="640" fill="rgba(8,11,38,.7)" stroke={C.line} strokeWidth="1.5" strokeDasharray="10 8" />
            <T x={290} y={295} s={22} f={MONO} c={C.line} ls={4}>EVIDENCE · FOUND NEAR THE E19 MOTORWAY</T>
          </g>
          <g opacity={ko(t, SH[10] + 0.05, 0.2)}>
            <Sandwich x={820} y={600} s={1.25} t={t} at={SH[10] + 0.05} />
          </g>
          <Tag x={1100} y={540} tx={1180} ty={400} text="EXHIBIT A · HALF-EATEN SALAMI SANDWICH" a={ko(t, TM.half, 0.35)} s={20} />
          {/* DNA helix */}
          <g opacity={dna} transform="translate(1600 600)">
            {Array.from({ length: 16 }, (_, i) => {
              const y = -230 + i * 30, ph = i * 0.6 + t * 3;
              const x1 = Math.sin(ph) * 60, x2 = -Math.sin(ph) * 60;
              return (
                <g key={i}>
                  <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.line} strokeWidth="1.5" opacity=".55" />
                  <circle cx={x1} cy={y} r="7" fill={C.pink} />
                  <circle cx={x2} cy={y} r="7" fill={C.white} />
                </g>
              );
            })}
            <T x={0} y={290} s={30} f={BIG} c={C.pink} anchor="middle" ls={6} glow>DNA MATCH</T>
          </g>
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        <Stamp x={1430} y={250} text="CAUGHT" t={t} at={TM.caught - 0.05} s={110} rot={-9} />
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── shot 11 · exploded vault + title ───────── */
const Shot11: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const F = (s: number) => Math.round(s * 30);
  const ex = ko(t, TM.apart - 0.1, TM.lbl + 0.9 - TM.apart); // explode
  const logo = ko(t, TM.welcome - 0.1, 0.5);
  const iso = (x: number, y: number, z: number) => [960 + (x - y) * 0.87, 640 + (x + y) * 0.5 - z] as const;
  const plate = (i: number) => {
    const sz = 300 - i * 18;
    const z = i * (14 + 46 * ex) - 120 * ex;
    const pts = [iso(-sz, -sz, z), iso(sz, -sz, z), iso(sz, sz, z), iso(-sz, sz, z)];
    return { pts, z, sz };
  };
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH[11]), 960, 560, 1.1], [F(TM.apart), 960, 520, 0.95], [F(TM.welcome), 960, 500, 0.9], [F(V03_END), 960, 500, 0.95]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <g opacity={1 - 0.75 * logo}>
            {LAYERS.map((n, i) => {
              const { pts, sz } = plate(i);
              const d = `M${pts.map(([x, y]) => `${x} ${y}`).join(" L")} Z`;
              const a = ko(t, SH[11] + i * 0.06, 0.3);
              const lab = ko(t, TM.apart + i * 0.07, 0.3);
              const [lx, ly] = pts[1];
              return (
                <g key={n} opacity={a}>
                  <path d={d} fill="rgba(16,21,74,.78)" stroke={i === 9 ? C.white : C.line} strokeWidth={i === 9 ? 2.5 : 1.6} />
                  {i === 9 &&
                    Array.from({ length: 9 }, (_, j) => {
                      const [bx, by] = iso(-sz * 0.6 + (j % 3) * sz * 0.45, -sz * 0.6 + Math.floor(j / 3) * sz * 0.45, plate(9).z);
                      return <rect key={j} x={bx - 16} y={by - 12} width="32" height="22" fill="none" stroke={C.line} strokeWidth="1.2" />;
                    })}
                  <g opacity={lab}>
                    <path d={`M${lx} ${ly} H${lx + 120}`} stroke={C.line} strokeWidth="1.2" />
                    <T x={lx + 128} y={ly + 6} s={16} f={MONO} c={C.line} ls={2}>{`${String(i + 1).padStart(2, "0")} ${n}`}</T>
                  </g>
                </g>
              );
            })}
            <DashedPath id="v03ax" d="M960 980 L960 120" f={f} start={F(TM.apart)} dur={30} color={C.line} width={1.5} />
          </g>
        </svg>
      </Cam>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <BlueDefs />
        {/* episode title */}
        <g opacity={ko(t, TM.heistA - 0.2, 0.3) * (1 - logo)}>
          <rect x="70" y="820" width="760" height="190" fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="1.5" />
          <T x={100} y={910} s={84} f={BIG} c={C.white} glow ls={4}>{typed("THE ANTWERP", t, TM.heistA - 0.2, 26)}</T>
          <T x={100} y={985} s={64} f={BIG} c={C.pink} glow ls={6}>{typed("DIAMOND HEIST", t, TM.heistC - 0.25, 30)}</T>
        </g>
        {/* channel logo */}
        {logo > 0 && (
          <g opacity={logo} transform={`translate(960 540) scale(${0.92 + 0.08 * easeOut(logo)})`}>
            <rect x="-560" y="-170" width="1120" height="340" fill="rgba(8,11,38,.92)" stroke={C.white} strokeWidth="3" filter="url(#softGlow)" />
            <rect x="-544" y="-154" width="1088" height="308" fill="none" stroke={C.line} strokeWidth="1.2" strokeDasharray="8 8" strokeDashoffset={-f} />
            <T x={0} y={30} s={170} f={BIG} c={C.white} anchor="middle" glow ls={10}>{typed("BLUEPRINT FILES", t, TM.blueprint - 0.15, 24)}</T>
            <T x={0} y={110} s={30} f={MONO} c={C.pink} anchor="middle" ls={10} a={ko(t, TM.files + 0.3)}>FILE 001 · THE ANTWERP DIAMOND HEIST</T>
            {/* corner marks */}
            <path d="M-600 -130 V-210 H-520 M600 -130 V-210 H520 M-600 130 V210 H-520 M600 130 V210 H520" stroke={C.line} strokeWidth="2" fill="none" />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/* ───────── 3D cartoon shots + their motion graphics ───────── */
const HudSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <BlueDefs />
    {children}
  </svg>
);
/** lower-left case chip: a big line + a small line, typed in, fading out at `out` */
const Chip: React.FC<{ t: number; at: number; out: number; big: string; small?: string; smallAt?: number; y?: number }> = ({ t, at, out, big, small, smallAt, y = 900 }) => {
  const a = k(t, at, 0.25) * (1 - k(t, out, 0.3));
  if (a <= 0) return null;
  const bw = Math.max(big.length * 34, (small?.length ?? 0) * 15) + 70;
  return (
    <g opacity={a} transform={`translate(${-30 * (1 - easeOut(k(t, at, 0.35)))} 0)`}>
      <rect x={70} y={y - 78} width={bw} height={small ? 128 : 96} fill="rgba(8,11,38,.82)" stroke={C.line} strokeWidth="2" />
      <rect x={70} y={y - 78} width={8} height={small ? 128 : 96} fill={C.pink} />
      <T x={100} y={y} s={68} f={BIG} c={C.white} ls={3}>{typed(big, t, at, 26)}</T>
      {small && <T x={102} y={y + 36} s={24} c={C.line} ls={2}>{typed(small, t, smallAt ?? at + 0.6, 34)}</T>}
    </g>
  );
};
/** small blueprint map inset with the diamond district pin */
const MiniMap: React.FC<{ t: number; at: number; out: number }> = ({ t, at, out }) => {
  const a = k(t, at, 0.3) * (1 - k(t, out, 0.3));
  if (a <= 0) return null;
  const x = 1440, y = 120, W = 400, H = 270, d = easeOut(k(t, at, 0.9));
  const pulse = 1 + 0.5 * ((t * 1.5) % 1);
  return (
    <g opacity={a}>
      <rect x={x} y={y} width={W} height={H} fill="rgba(8,11,38,.88)" stroke={C.line} strokeWidth="2" />
      {[[0.1, 0.25, 0.95, 0.2], [0.05, 0.62, 0.9, 0.7], [0.3, 0.05, 0.38, 0.95], [0.66, 0.0, 0.58, 1.0], [0.0, 0.92, 0.6, 0.4]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M${x + x1 * W} ${y + y1 * H} L${x + x2 * W} ${y + y2 * H}`} stroke={C.line} strokeWidth="2" opacity=".75" fill="none" {...drawP(d * 1.2 - i * 0.08)} />
      ))}
      <rect x={x + 0.14 * W} y={y + 0.3 * H} width={0.14 * W} height={0.26 * H} fill="none" stroke={C.line} strokeWidth="1.4" opacity=".5" />
      <rect x={x + 0.72 * W} y={y + 0.32 * H} width={0.2 * W} height={0.22 * H} fill="none" stroke={C.line} strokeWidth="1.4" opacity=".5" />
      <circle cx={x + 0.48 * W} cy={y + 0.44 * H} r={14 * pulse} fill="none" stroke={C.pink} strokeWidth="2" opacity={2 - pulse} />
      <circle cx={x + 0.48 * W} cy={y + 0.44 * H} r="8" fill={C.pink} filter="url(#softGlow)" />
      <T x={x + 0.48 * W + 18} y={y + 0.44 * H - 14} s={18} c={C.white} ls={1.5}>DIAMOND DISTRICT</T>
      <T x={x + 14} y={y + H - 14} s={16} c={C.dim} ls={2}>ANTWERPEN · 51.21°N 4.42°E</T>
      <T x={x + 14} y={y + 24} s={16} c={C.line} ls={2}>MAP 01</T>
    </g>
  );
};
/** depth gauge on the right: street 0 m down to level −2, the marker follows the camera */
const DepthGauge: React.FC<{ t: number; at: number; out: number; depth: number }> = ({ t, at, out, depth }) => {
  const a = k(t, at, 0.3) * (1 - k(t, out, 0.25));
  if (a <= 0) return null;
  const x = 1760, y0 = 260, y1 = 820, Y = (m: number) => y0 + (m / 10) * (y1 - y0);
  return (
    <g opacity={a}>
      <path d={`M${x} ${y0} L${x} ${y1}`} stroke={C.line} strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${x - (i % 5 ? 8 : 16)} ${Y(i)} L${x} ${Y(i)}`} stroke={C.line} strokeWidth="1.6" />)}
      {([[0, "STREET"], [3, "LEVEL −1"], [7.5, "LEVEL −2"]] as [number, string][]).map(([m, l]) => (
        <T key={l} x={x - 26} y={Y(m) + 7} s={20} c={depth >= m - 0.3 ? C.white : C.dim} anchor="end" ls={1.5}>{l}</T>
      ))}
      <g transform={`translate(${x} ${Y(clamp(depth, 0, 10))})`}>
        <path d="M6 0 L22 -10 L22 10 Z" fill={C.pink} filter="url(#softGlow)" />
        <T x={28} y={8} s={22} c={C.pink} f={MONO}>{`-${depth.toFixed(1)} m`}</T>
      </g>
    </g>
  );
};
/** the ten layers as a checklist that turns pink one by one */
const LayerCheck: React.FC<{ t: number; at: number; out: number; from: number; to: number }> = ({ t, at, out, from, to }) => {
  const a = k(t, at, 0.3) * (1 - k(t, out, 0.3));
  if (a <= 0) return null;
  const x = 80, y = 210;
  return (
    <g opacity={a}>
      <rect x={x - 20} y={y - 56} width={420} height={10 * 46 + 80} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
      <T x={x} y={y - 18} s={26} f={BIG} c={C.white} ls={3}>SECURITY LAYERS</T>
      {LAYERS.map((l, i) => {
        const hit = k(t, from + ((to - from) * i) / 9, 0.15);
        return (
          <g key={l}>
            <rect x={x} y={y + i * 46} width={26} height={26} fill={hit > 0 ? C.pink : "none"} stroke={hit > 0 ? C.pink : C.line} strokeWidth="2" opacity={0.5 + 0.5 * hit} />
            {hit > 0.5 && <path d={`M${x + 5} ${y + i * 46 + 13} l7 7 l11 -14`} stroke={C.bg} strokeWidth="3.5" fill="none" />}
            <T x={x + 42} y={y + i * 46 + 21} s={20} c={hit > 0 ? C.pink : C.line} ls={1.5}>{`${String(i + 1).padStart(2, "0")} ${l}`}</T>
            {hit > 0 && <path d={`M${x + 42} ${y + i * 46 + 14} L${x + 42 + (l.length + 3) * 11.5 * easeOut(hit)} ${y + i * 46 + 14}`} stroke={C.pink} strokeWidth="2" />}
          </g>
        );
      })}
      <T x={x} y={y + 10 * 46 + 6} s={22} c={C.pink} f={MONO}>{`BEATEN ${Math.round(10 * clamp((t - from) / (to - from + 0.2)))}/10`}</T>
    </g>
  );
};

const S_STREET: React.FC<{ t: number; f: number }> = ({ t }) => {
  // camera height in the 3D street (crane 4.7 -> 7.6 s goes from 1.5 m to -6.4 m)
  const depth = clamp(mix3(t, 4.7, 7.6, -1.5, 6.4), 0, 8);
  return (
    <AbsoluteFill>
      <Heist3D id="street" t={t} />
      <HudSvg>
        <Chip t={t} at={TM.feb} out={3.55} big="FEBRUARY 2003" small="ANTWERP · BELGIUM" smallAt={TM.antwerp} />
        <MiniMap t={t} at={TM.antwerp - 0.1} out={3.6} />
        <DepthGauge t={t} at={TM.floors} out={8.6} depth={depth} />
        <Tag x={975} y={470} tx={640} ty={330} text="THE VAULT · LEVEL −2" a={k(t, 7.15, 0.3)} pink />
        <Stamp x={960} y={890} text="IMPOSSIBLE TO ROB" t={t} at={TM.impossible} s={70} rot={-5} />
      </HudSvg>
    </AbsoluteFill>
  );
};
const S_GUARD: React.FC<{ t: number; f: number }> = ({ t }) => {
  const n = Math.round(109 * easeOut(clamp((t - TM.one09) / (TM.empty - TM.one09 + 0.1))));
  const ca = k(t, TM.one09, 0.25);
  return (
    <AbsoluteFill>
      <Heist3D id="guard" t={t} />
      <HudSvg>
        <Chip t={t} at={TM.monday - 0.15} out={20.6} big="MONDAY · 17 FEB 2003" small="MORNING SHIFT · VAULT LEVEL −2" smallAt={TM.morning} />
        <g opacity={1 - k(t, 21.3, 0.3)}><Stamp x={1450} y={250} text="DOOR: OPEN" t={t} at={TM.open} s={74} rot={-7} /></g>
        {ca > 0 && (
          <g opacity={ca}>
            <rect x={70} y={790} width={600} height={190} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
            <rect x={70} y={790} width={8} height={190} fill={C.pink} />
            <T x={100} y={905} s={120} f={BIG} c={C.white} ls={4}>{`${n}`}</T>
            <T x={100 + String(n).length * 58 + 14} y={905} s={60} f={BIG} c={C.dim} ls={3}>/ 189</T>
            <T x={102} y={955} s={26} c={n >= 109 ? C.pink : C.line} ls={3}>BOXES EMPTIED</T>
          </g>
        )}
      </HudSvg>
    </AbsoluteFill>
  );
};
const S_SPRAY: React.FC<{ t: number; f: number }> = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="spray" t={t} />
    <HudSvg>
      <LayerCheck t={t} at={TM.thieves - 0.2} out={TM.oneOf + 0.3} from={TM.every - 0.1} to={TM.layer + 0.35} />
      <Tag x={870} y={250} tx={1180} ty={150} text="LAYER 07 · HEAT SENSOR" a={k(t, TM.withA, 0.3) * (1 - k(t, 36.5, 0.2))} />
      <Stamp x={1470} y={330} text="SENSOR BLINDED" t={t} at={TM.hairspray + 0.45} s={66} rot={-6} />
    </HudSvg>
  </AbsoluteFill>
);
const S_WOODS: React.FC<{ t: number; f: number }> = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="woods" t={t} />
    <HudSvg>
      <Chip t={t} at={TM.then - 0.2} out={38.9} big="THE WOODS · E19 MOTORWAY" small="TRASH BAGS DUMPED BY THE GANG" smallAt={TM.then + 0.4} />
      <g opacity={1 - k(t, 38.85, 0.3)}><Stamp x={1420} y={260} text="CAUGHT" t={t} at={TM.caught} s={110} rot={-9} /></g>
      <Tag x={760} y={830} tx={600} ty={640} text="EVIDENCE 01 · HALF-EATEN SANDWICH" a={k(t, TM.half, 0.3)} pink s={28} />
      <Tag x={760} y={830} tx={600} ty={740} text="DNA ON THE BREAD" a={k(t, TM.sandwich + 0.45, 0.3)} s={28} />
    </HudSvg>
  </AbsoluteFill>
);
const mix3 = (t: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * clamp((t - a) / (b - a));

/* ───────── assembly ───────── */
// 3D cartoon on the hook and the character beats; the blueprint carries the map, the layers, the numbers and the title
const SHOTS: (React.FC<{ t: number; f: number }> | null)[] = [S_STREET, null, Shot2, Shot3, S_GUARD, null, Shot6, Shot7, S_SPRAY, null, S_WOODS, Shot11];
/** the all-blueprint versions of the 3D beats (kept for a 2D-only cut) */
export const V03_BLUEPRINT_ALT = [Shot0, Shot1, Shot4, Shot5, Shot8, Shot9, Shot10];
const LIVE = SHOTS.map((S, i) => [i, S] as const).filter(([, S]) => S) as [number, React.FC<{ t: number; f: number }>][];

/** film grain + vignette + scan line (a "live" layer on every shot) */
const Finish: React.FC<{ f: number }> = ({ f }) => {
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

export const V03: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {LIVE.map(([i, S], j) => {
        const s = Math.round(SH[i] * 30), e = j + 1 < LIVE.length ? Math.round(SH[LIVE[j + 1][0]] * 30) + OVER : V03_FRAMES;
        if (f < s || f >= e) return null;
        const p = i === 0 ? 1 : ramp(f, s, s + OVER, easeOut);
        return (
          <TearIn key={i} p={p} world="blue" seed={i + 1}>
            <S t={t} f={f} />
          </TearIn>
        );
      })}
      <Finish f={f} />
      <Chrome t={t} />
      {!silent && (
        <>
          <Audio src={staticFile("v03/narration.wav")} />
          {CUES.map((c, i) => (
            <Sequence key={i} from={Math.round(c.t * 30)} layout="none">
              <Audio src={staticFile(`sfx-lib/${c.s}.wav`)} volume={c.v} />
            </Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};

/** sound effects (mixed in Python from this list) */
export const CUES: { t: number; s: string; v: number }[] = [
  // 3D street: tiptoe steps, the map pin, the crane down to the vault, the stamp
  { t: 0.0, s: "type", v: 0.22 },
  { t: 0.3, s: "steps", v: 0.16 },
  { t: 2.2, s: "steps", v: 0.14 },
  { t: TM.antwerp - 0.1, s: "pin", v: 0.35 },
  { t: 5.4, s: "riser", v: 0.22 },
  { t: TM.vault - 0.15, s: "thud", v: 0.4 },
  { t: TM.impossible, s: "stamp", v: 0.5 },
  { t: SH[2], s: "whoosh", v: 0.3 },
  { t: TM.ten - 0.05, s: "ticks", v: 0.3 },
  { t: TM.heat, s: "blip", v: 0.3 },
  { t: TM.radar, s: "scan", v: 0.3 },
  { t: TM.magnetic, s: "servo", v: 0.25 },
  { t: SH[3], s: "whoosh", v: 0.3 },
  { t: TM.lock, s: "click", v: 0.4 },
  { t: TM.hundredM, s: "ticks", v: 0.3 },
  // 3D guard: steps in, the jump on "open", the cup lands, the counter
  { t: SH[4], s: "whoosh", v: 0.3 },
  { t: 17.9, s: "steps", v: 0.2 },
  { t: TM.monday - 0.1, s: "type", v: 0.2 },
  { t: TM.open - 0.04, s: "stamp", v: 0.45 },
  { t: TM.open + 0.02, s: "hop", v: 0.3 },
  { t: 20.74, s: "pop", v: 0.3 },
  { t: TM.one09, s: "ticks", v: 0.35 },
  { t: SH[6], s: "whoosh", v: 0.3 },
  { t: TM.diamonds, s: "chime", v: 0.3 },
  { t: TM.gold, s: "pop", v: 0.3 },
  { t: TM.jewels, s: "chime", v: 0.25 },
  { t: TM.gone, s: "sweep", v: 0.4 },
  { t: SH[7], s: "whoosh", v: 0.3 },
  { t: TM.notOne, s: "error", v: 0.3 },
  // 3D hairspray: the checklist ticks, the spray, the sensor goes blind
  { t: SH[8], s: "whoosh", v: 0.3 },
  { t: 31.2, s: "steps", v: 0.14 },
  { t: TM.every - 0.2, s: "ticks", v: 0.35 },
  { t: TM.layer + 0.2, s: "match", v: 0.35 },
  { t: TM.withA, s: "blip", v: 0.2 },
  { t: 35.1, s: "v03-spray", v: 0.32 },
  { t: TM.hairspray + 0.45, s: "stamp", v: 0.42 },
  // 3D woods: caught, the evidence tags
  { t: SH[10], s: "whoosh", v: 0.3 },
  { t: TM.caught - 0.05, s: "stamp", v: 0.55 },
  { t: TM.half, s: "pin", v: 0.3 },
  { t: TM.sandwich + 0.45, s: "match", v: 0.32 },
  { t: SH[11], s: "whoosh", v: 0.3 },
  { t: TM.apart, s: "servo", v: 0.3 },
  { t: TM.welcome - 0.1, s: "boom", v: 0.5 },
];

/* ───────── look frames (QA) ───────── */
export const V03_LOOK = [0.1, 2.9, 4.7, 6.4, 7.9, 9.9, 16.9, 18.9, 20.6, 22.7, 27.0, 30.4, 32.9, 34.6, 36.2, 37.9, 39.9, 44.4];
export const V03Look: React.FC<{ times: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  return (
    <Sequence from={f - Math.round(times[Math.min(f, times.length - 1)] * 30)}>
      <V03 silent />
    </Sequence>
  );
};
