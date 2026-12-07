// Video 02 — "The Receipt: The Great Pyramid" · YouTube Short (EN) · vertical 1080×1920 · 30fps
// Narration: Fish Audio ("Ethan", Fish Official) · word timings from tools/fish-tts.mjs → src/v02/words.json
// Look: receipt-ui family (printing receipt + word captions + one idea per scene), warm night palette.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Html5Audio as Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Burst, FloatUp, Rings } from "../styles/receipt-ui/fx";
import { fr, sentEnd, sentStart, Smear, Word, wordAt } from "../styles/receipt-ui/kit";
import { clamp, easeBack, easeOut, ramp, rnd } from "../lib/util";
import words from "./words.json";

/* ───────── fonts ───────── */
const FONTS: [string, string][] = [["Anton", "fonts/Anton-Regular.ttf"], ["Cinzel", "fonts/Cinzel-Regular.ttf"]];
if (typeof document !== "undefined") {
  const h = delayRender("v02 fonts");
  Promise.all(FONTS.map(([n, f]) => new FontFace(n, `url('${staticFile(f)}')`).load().then((x) => document.fonts.add(x))))
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}
const SANS = "Inter, 'Inter Display', Arial, sans-serif";
const MONO = "'DejaVu Sans Mono', 'Liberation Mono', monospace";
const BIG = "Anton, Impact, sans-serif";

/* ───────── palette ───────── */
const K = { bg: "#0d0b09", sand: "#d9a25b", orange: "#ff7a1a", paper: "#f4eee1", ink: "#1d1b18", red: "#e5484d", green: "#2fb36b", text: "#f6f1e8", sub: "#8f877b", blue: "#3f8cff" };

/* ───────── timing ───────── */
const WORDS = words as Word[];
const w = (si: number, n: string, nth = 0) => wordAt(WORDS, si, n, nth);
const S = (si: number) => sentStart(WORDS, si);
const E = (si: number) => sentEnd(WORDS, si);
const TM = {
  bread: w(0, "bread"), beer: w(0, "beer"), receipt: w(0, "receipt"),
  khufu: w(1, "Khufu"), order: w(1, "Order"), year: w(1, "2560"),
  two: w(2, "two"), blocks: w(2, "blocks"), weigh: w(2, "weigh"), car: w(2, "car"),
  labor: w(3, "labor"), twenty: w(3, "twenty"), not: w(3, "not"), slaves: w(3, "slaves"),
  town: w(4, "town"), paid: w(4, "paid"),
  wage: w(5, "wage"), ten: w(5, "Ten"), jug: w(5, "jug"), every: w(5, "every"),
  meat: w(6, "meat"), eleven: w(6, "eleven"), sheep: w(6, "thirty"),
  ship: w(7, "shipping"), logbook: w(7, "logbook"), merer: w(7, "Merer"), boat: w(7, "boat"),
  time: w(8, "time"), years: w(8, "twenty"), block: w(8, "block"),
  total: w(9, "total"), five: w(9, "five"), dollars: w(9, "dollars"),
  price: w(10, "price"), b2: w(10, "Bread"), beer2: w(10, "beer"), sweat: w(10, "twenty"),
  full: w(11, "Paid"),
};
export const V02_END = E(11) + 1.6;
export const V02_FRAMES = fr(V02_END);

/* ───────── helpers ───────── */
const pop = (t: number, at: number, d = 0.3) => ramp(t * 30, at * 30, (at + d) * 30, easeBack);
const fade = (t: number, at: number, d = 0.25) => ramp(t * 30, at * 30, (at + d) * 30, easeOut);
const num = (n: number) => Math.round(n).toLocaleString("en-US");
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", ...style }}>{children}</div>
);

/* ───────── backdrop: warm night + drifting sand ───────── */
const Night: React.FC<{ f: number; glow?: number }> = ({ f, glow = 1 }) => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 68%, rgba(217,162,91,${0.16 * glow}), transparent 70%)` }} />
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 70 }, (_, i) => {
        const d = 0.3 + rnd(i * 7) * 0.9;
        const x = ((rnd(i) * 1180 + f * 0.7 * d) % 1180) - 50;
        const y = rnd(i + 99) * 1920 + Math.sin(f / 30 + i) * 10;
        return <circle key={i} cx={x} cy={y} r={1 + d * 1.8} fill={`rgba(217,162,91,${0.08 + 0.18 * d * (0.6 + 0.4 * Math.sin(f / 9 + i))})`} />;
      })}
    </svg>
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.5 }}>
      <defs>
        <pattern id="g02" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0 L0 0 0 54" fill="none" stroke="rgba(255,255,255,.03)" strokeWidth="1.5" /></pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#g02)" />
    </svg>
  </AbsoluteFill>
);

/* full-bleed photo with slow push and a gentle pan to a focus point */
const Photo: React.FC<{ src: string; f: number; dur: number; fx?: number; fy?: number; z0?: number; z1?: number; dim?: number }> = ({ src, f, dur, fx = 0.5, fy = 0.5, z0 = 1.05, z1 = 1.16, dim = 0.35 }) => {
  const p = clamp(f / dur);
  const z = z0 + (z1 - z0) * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", objectPosition: `${fx * 100}% ${fy * 100}%`, transform: `scale(${z})`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter: "sepia(.25) contrast(1.06)" }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(13,11,9,.9) 0%, rgba(13,11,9,.72) 30%, rgba(13,11,9,.62) 45%, rgba(13,11,9,${dim}) 56%, rgba(13,11,9,${dim * 0.6}) 72%, rgba(13,11,9,.85) 100%)` }} />
    </AbsoluteFill>
  );
};

/* photo where image point (px,py) lands on screen (sx,sy); k = base scale, zoom z0→z1 */
const MapPhoto: React.FC<{ src: string; iw: number; ih: number; px: number; py: number; sx: number; sy: number; k: number; f: number; dur: number; z0: number; z1: number }> = ({ src, iw, ih, px, py, sx, sy, k, f, dur, z0, z1 }) => {
  const z = k * (z0 + (z1 - z0) * clamp(f / dur));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: sx - px * z, top: sy - py * z, width: iw * z, height: ih * z, maxWidth: "none" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(13,11,9,.9) 0%, rgba(13,11,9,.72) 30%, rgba(13,11,9,.55) 45%, rgba(13,11,9,.12) 58%, rgba(13,11,9,.1) 75%, rgba(13,11,9,.85) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ───────── icons (pure SVG) ───────── */
const Bread: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={110 * s} height={70 * s} viewBox="0 0 110 70">
    <ellipse cx="55" cy="40" rx="50" ry="26" fill="#c98a3d" />
    <ellipse cx="55" cy="34" rx="46" ry="22" fill="#e0a456" />
    {[30, 50, 70].map((x) => <path key={x} d={`M${x - 8} 26 Q${x} 34 ${x + 8} 42`} stroke="#9c6426" strokeWidth="4" fill="none" strokeLinecap="round" />)}
  </svg>
);
const Jug: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <svg width={90 * s} height={140 * s} viewBox="0 0 90 140">
    <path d="M30 8 H60 V22 Q84 40 80 84 Q76 124 45 134 Q14 124 10 84 Q6 40 30 22 Z" fill="#b8662f" />
    <path d="M30 8 H60 V22 Q74 34 76 54 H14 Q16 34 30 22 Z" fill="#cf7a3c" />
    <rect x="26" y="2" width="38" height="10" rx="4" fill="#8d4a1f" />
    <path d="M16 70 Q45 80 74 70" stroke="#8d4a1f" strokeWidth="4" fill="none" />
    <path d="M28 14 q-6 -12 6 -12" stroke="#f3e2b8" strokeWidth="5" fill="none" opacity=".8" />
  </svg>
);
const Person: React.FC<{ c: string }> = ({ c }) => (
  <svg width="30" height="42" viewBox="0 0 30 42"><circle cx="15" cy="8" r="7" fill={c} /><path d="M3 40 Q3 18 15 18 Q27 18 27 40 Z" fill={c} /></svg>
);
const Cow: React.FC = () => (
  <svg width="96" height="64" viewBox="0 0 96 64">
    <rect x="16" y="14" width="58" height="30" rx="12" fill="#a0592c" />
    <rect x="20" y="40" width="8" height="20" rx="3" fill="#7a4220" /><rect x="60" y="40" width="8" height="20" rx="3" fill="#7a4220" />
    <rect x="68" y="8" width="24" height="22" rx="8" fill="#8a4a24" />
    <path d="M70 10 l-6 -8 M90 10 l6 -8" stroke="#e8dcc6" strokeWidth="4" strokeLinecap="round" />
    <circle cx="40" cy="26" r="7" fill="#e8dcc6" opacity=".55" />
  </svg>
);
const Sheep: React.FC = () => (
  <svg width="58" height="44" viewBox="0 0 58 44">
    {[[14, 18], [26, 12], [38, 16], [22, 24], [34, 24]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill="#efe6d4" />)}
    <ellipse cx="50" cy="16" rx="7" ry="9" fill="#3a332b" />
    <rect x="16" y="30" width="5" height="12" rx="2" fill="#3a332b" /><rect x="34" y="30" width="5" height="12" rx="2" fill="#3a332b" />
  </svg>
);
const Boat: React.FC = () => (
  <svg width="150" height="120" viewBox="0 0 150 120">
    <path d="M10 82 Q75 112 140 82 L128 96 Q75 116 22 96 Z" fill="#7a4a24" />
    <path d="M14 80 H136" stroke="#a96a35" strokeWidth="5" />
    <path d="M75 80 V8" stroke="#5c3a1c" strokeWidth="5" />
    <path d="M78 12 Q120 40 118 74 L78 74 Z" fill="#efe6d4" />
    {[[30, 66], [50, 66], [96, 66]].map(([x, y], i) => <rect key={i} x={x} y={y} width="18" height="14" fill={K.paper} stroke="#b9a989" strokeWidth="2" />)}
  </svg>
);
const Car: React.FC = () => (
  <svg width="230" height="100" viewBox="0 0 230 100">
    <path d="M14 66 Q16 44 44 42 L74 18 Q84 12 100 12 H150 Q166 12 178 26 L196 42 Q220 46 220 66 V74 H14 Z" fill="#3f8cff" />
    <path d="M84 24 H114 V42 H64 Z M122 24 H150 Q160 24 168 34 L174 42 H122 Z" fill="#cfe1ff" opacity=".85" />
    <circle cx="58" cy="76" r="18" fill="#1b1b1f" /><circle cx="58" cy="76" r="7" fill="#777" />
    <circle cx="176" cy="76" r="18" fill="#1b1b1f" /><circle cx="176" cy="76" r="7" fill="#777" />
  </svg>
);
const Block: React.FC<{ w?: number; h?: number }> = ({ w = 180, h = 120 }) => (
  <svg width={w + 30} height={h + 30} viewBox={`0 0 ${w + 30} ${h + 30}`}>
    <path d={`M0 30 L30 0 H${w + 30} V${h} L${w} ${h + 30} H0 Z`} fill="#b4874f" />
    <rect x="0" y="30" width={w} height={h} fill="#d9b27a" />
    <path d={`M${w} 30 L${w + 30} 0 V${h} L${w} ${h + 30} Z`} fill="#a77a43" />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={10 + rnd(i) * (w - 20)} cy={40 + rnd(i + 30) * (h - 20)} r={2 + rnd(i + 9) * 3} fill="#b58a54" opacity=".6" />)}
  </svg>
);

/* ───────── scene label (small "ITEM 01" tag) ───────── */
const Tag: React.FC<{ t: number; at: number; text: string; y?: number }> = ({ t, at, text, y = 900 }) => {
  const a = pop(t, at);
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a, fontFamily: MONO, fontSize: 30, letterSpacing: 4, whiteSpace: "nowrap", color: K.orange, border: `2px solid ${K.orange}`, borderRadius: 999, padding: "8px 26px", background: "rgba(255,122,26,.08)" }}>{text}</div>
  );
};

/* ───────── scenes ─────────
   Each scene gets t = absolute seconds. Content lives in y 860–1680 (receipt above, captions at 690). */
type SP = { t: number; f: number };

const Sc0: React.FC<SP> = ({ t, f }) => {
  const b = pop(t, TM.bread), j = pop(t, TM.beer);
  return (
    <>
      <Photo src="v02/footage/pyramid.jpg" f={f} dur={fr(S(1))} fx={0.3} fy={0.45} z0={1.0} z1={1.12} dim={0.15} />
      <Abs x={360} y={1430}><div style={{ transform: `scale(${b}) rotate(${(1 - b) * -30 + Math.sin(t * 3) * 4}deg)` }}><Bread s={1.9} /></div></Abs>
      <Abs x={720} y={1400}><div style={{ transform: `scale(${j}) rotate(${(1 - j) * 30 + Math.sin(t * 3 + 1) * 4}deg)` }}><Jug s={1.5} /></div></Abs>
      <Burst x={360} y={1430} f={f} at={fr(TM.bread)} n={14} colors={[K.sand, K.orange]} />
      <Burst x={720} y={1400} f={f} at={fr(TM.beer)} n={14} colors={[K.sand, K.orange]} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 250, textAlign: "center", opacity: 1 - fade(t, TM.receipt - 0.3, 0.3), transform: `translateY(${-fade(t, TM.receipt - 0.3, 0.3) * 80}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 8, color: K.orange }}>THE RECEIPT · 001</div>
        <div style={{ fontFamily: BIG, fontSize: 118, lineHeight: 1.02, color: K.text, marginTop: 14, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>WHAT DID THE<br />PYRAMID COST?</div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1590, textAlign: "center", fontFamily: MONO, fontSize: 24, color: "rgba(246,241,232,.55)", letterSpacing: 2 }}>Photo: Francis Frith, 1858 · public domain</div>
    </>
  );
};

const Sc1: React.FC<SP> = ({ t, f }) => {
  const c = pop(t, TM.khufu, 0.4);
  const tl = fade(t, TM.order, 0.4);
  const fill = ramp(t * 30, TM.year * 30, (TM.year + 1.1) * 30, easeOut);
  return (
    <>
      <Night f={f} />
      <Tag t={t} at={S(1) + 0.05} text="CUSTOMER" />
      <Abs x={540} y={1150}>
        <div style={{ transform: `scale(${0.6 + 0.4 * c}) rotate(${Math.sin(t * 1.4) * 1.2}deg)`, opacity: c, width: 560, height: 230, borderRadius: 115, border: `8px solid ${K.sand}`, boxShadow: `0 0 0 6px ${K.bg}, 0 0 0 12px rgba(217,162,91,.45), 0 0 60px rgba(217,162,91,${0.25 + 0.1 * Math.sin(t * 4)})`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <div style={{ fontFamily: "Cinzel, serif", fontSize: 96, color: K.sand, letterSpacing: 18 }}>KHUFU</div>
          <div style={{ position: "absolute", right: -42, top: 40, width: 18, height: 150, borderRadius: 9, background: K.sand }} />
        </div>
      </Abs>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1300, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 34, color: K.sub, opacity: c }}>Pharaoh · 4th Dynasty</div>
      {/* timeline: 2560 BC → today */}
      <div style={{ position: "absolute", left: 120, top: 1460, width: 840, opacity: tl }}>
        <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,.1)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${fill * 100}%`, borderRadius: 5, background: `linear-gradient(90deg, ${K.orange}, ${K.sand})` }} />
        <div style={{ position: "absolute", left: -12, top: -11, width: 32, height: 32, borderRadius: 16, background: K.orange, boxShadow: `0 0 ${20 + 10 * Math.sin(t * 6)}px ${K.orange}` }} />
        <div style={{ position: "absolute", left: `calc(${fill * 100}% - 10px)`, top: -9, width: 28, height: 28, borderRadius: 14, background: K.text, opacity: fill }} />
        <div style={{ position: "absolute", left: -20, top: 40, fontFamily: BIG, fontSize: 64, color: K.orange }}>c. 2560 BC</div>
        <div style={{ position: "absolute", right: -10, top: 40, fontFamily: BIG, fontSize: 64, color: K.text, opacity: fill }}>TODAY</div>
        <div style={{ position: "absolute", left: 0, width: 840, top: 140, textAlign: "center", fontFamily: MONO, fontSize: 30, color: K.sub, opacity: fill }}>{num(4586 * fill)} years ago</div>
      </div>
    </>
  );
};

const Sc2: React.FC<SP> = ({ t, f }) => {
  // phase A: blocks counter · phase B: block vs car on a scale
  const ph = fade(t, TM.weigh - 0.25, 0.35);
  const cnt = ramp(t * 30, TM.two * 30, (TM.blocks + 0.4) * 30, easeOut);
  const tilt = ramp(t * 30, (TM.car - 0.1) * 30, (TM.car + 0.6) * 30, easeBack) * 9;
  const rows = 9, cols = 13;
  return (
    <>
      <Night f={f} />
      <Tag t={t} at={S(2) + 0.05} text="ITEM 01 · STONE" />
      <div style={{ opacity: 1 - ph }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          {Array.from({ length: rows * cols }, (_, i) => {
            const r = Math.floor(i / cols), c = i % cols;
            const on = cnt * rows * cols > (rows - 1 - r) * cols + (r % 2 ? cols - 1 - c : c);
            const x = 128 + c * 64 + (r % 2) * 32, y = 1010 + r * 44;
            return on ? <rect key={i} x={x} y={y} width={60} height={40} rx={3} fill={r % 2 ? "#cfa46c" : "#d9b27a"} stroke="#9c7442" strokeWidth={2} /> : null;
          })}
        </svg>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1430, textAlign: "center", fontFamily: BIG, fontSize: 150, color: K.text, letterSpacing: 2 }}>{num(2300000 * cnt)}</div>
        <div style={{ position: "absolute", left: 0, width: 1080, top: 1620, textAlign: "center", fontFamily: MONO, fontSize: 32, color: K.sand }}>stone blocks</div>
      </div>
      <div style={{ opacity: ph }}>
        <div style={{ position: "absolute", left: 540, top: 1240, transform: `translate(-50%,-50%) rotate(${-tilt}deg)`, width: 860, height: 14, borderRadius: 7, background: K.sand }}>
          <div style={{ position: "absolute", left: 40, bottom: 14, transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}><Block w={200} h={140} /></div>
          <div style={{ position: "absolute", right: 10, bottom: 14, transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}><Car /></div>
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute" }}><path d="M540 1250 L470 1420 H610 Z" fill="#6d5233" /></svg>
        <div style={{ position: "absolute", left: 130, top: 1460, fontFamily: BIG, fontSize: 84, color: K.orange }}>≈ 2.5 t</div>
        <div style={{ position: "absolute", right: 130, top: 1460, fontFamily: BIG, fontSize: 84, color: K.blue }}>≈ 1.5 t</div>
        <div style={{ position: "absolute", left: 130, top: 1570, fontFamily: MONO, fontSize: 26, color: K.sub }}>average block</div>
        <div style={{ position: "absolute", right: 130, top: 1570, fontFamily: MONO, fontSize: 26, color: K.sub }}>average car</div>
      </div>
    </>
  );
};

const Sc3: React.FC<SP> = ({ t, f }) => {
  const cnt = ramp(t * 30, TM.twenty * 30, (TM.twenty + 1.2) * 30, easeOut);
  const st = pop(t, TM.not, 0.25);
  const myth = pop(t, TM.slaves + 0.15, 0.25);
  const cols = 20, rows = 9;
  return (
    <>
      <Night f={f} />
      <Tag t={t} at={S(3) + 0.05} text="ITEM 02 · LABOR" />
      <div style={{ position: "absolute", left: 90, top: 970, width: 900, display: "flex", flexWrap: "wrap", gap: "6px 15px", opacity: 1 - st * 0.55 }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const on = cnt * cols * rows > i;
          const bob = Math.sin(t * 6 + i * 0.7) * 2;
          return <div key={i} style={{ opacity: on ? 1 : 0.08, transform: `translateY(${bob}px)` }}><Person c={i % 23 === 0 ? K.orange : K.sand} /></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1440, textAlign: "center", fontFamily: BIG, fontSize: 140, color: K.text }}>~{num(20000 * cnt)}</div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1620, textAlign: "center", fontFamily: MONO, fontSize: 28, color: K.sub }}>1 icon ≈ 111 workers</div>
      {/* myth-buster */}
      <Abs x={540} y={1180}>
        <div style={{ opacity: st, transform: `scale(${0.6 + 0.4 * st}) rotate(-4deg)`, position: "relative", fontFamily: BIG, fontSize: 150, color: K.text, padding: "0 30px", background: "rgba(13,11,9,.75)" }}>
          SLAVES
          <div style={{ position: "absolute", left: 0, top: "52%", height: 16, width: `${myth * 100}%`, background: K.red, borderRadius: 8 }} />
        </div>
      </Abs>
      <Abs x={760} y={1035}><div style={{ opacity: myth, transform: `scale(${2 - myth}) rotate(10deg)`, border: `6px solid ${K.red}`, color: K.red, fontFamily: BIG, fontSize: 70, padding: "0 22px", borderRadius: 12, background: "rgba(13,11,9,.8)" }}>MYTH</div></Abs>
      <Burst x={760} y={1035} f={f} at={fr(TM.slaves + 0.15)} n={16} colors={[K.red, K.sand]} />
    </>
  );
};

const Sc4: React.FC<SP> = ({ t, f }) => {
  const pin = pop(t, TM.town, 0.35);
  const paid = pop(t, TM.paid, 0.3);
  return (
    <>
      <MapPhoto src="v02/footage/nile.jpg" iw={3840} ih={2560} px={1806} py={1205} sx={540} sy={1260} k={0.75} f={f} dur={fr(S(5) - S(4))} z0={1.45} z1={1.75} />
      <Rings x={540} y={1260} f={f} every={22} color={K.orange} r0={120} r1={230} n={2} />
      <Abs x={540} y={1260}><div style={{ width: 300 * pin, height: 300 * pin, borderRadius: 999, border: `5px dashed ${K.orange}` , transform: `rotate(${t * 20}deg)` }} /></Abs>
      <Abs x={540} y={1060}>
        <div style={{ opacity: pin, transform: `translateY(${(1 - pin) * 30}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 40, color: K.text, background: "rgba(13,11,9,.85)", padding: "12px 24px", borderRadius: 14, border: `2px solid ${K.orange}`, whiteSpace: "nowrap" }}>Giza: pyramids + workers' town</div>
      </Abs>
      <Abs x={540} y={1490}>
        <div style={{ opacity: paid, transform: `scale(${0.5 + 0.5 * paid}) rotate(-6deg)`, fontFamily: BIG, fontSize: 120, color: K.green, border: `8px solid ${K.green}`, borderRadius: 18, padding: "0 36px", background: "rgba(13,11,9,.8)" }}>PAID ✓</div>
      </Abs>
      <Burst x={540} y={1490} f={f} at={fr(TM.paid)} n={18} colors={[K.green, K.sand]} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1640, textAlign: "center", fontFamily: MONO, fontSize: 22, color: "rgba(246,241,232,.55)" }}>Image: NASA · public domain</div>
    </>
  );
};

const Sc5: React.FC<SP> = ({ t, f }) => {
  const jug = pop(t, TM.jug, 0.35);
  const ev = fade(t, TM.every, 0.3);
  const card = pop(t, S(5) + 0.05, 0.35);
  return (
    <>
      <Night f={f} />
      <Tag t={t} at={S(5) + 0.05} text="DAILY WAGE · PER WORKER" />
      <div style={{ position: "absolute", left: 90, top: 980, width: 900, height: 560, borderRadius: 34, background: "rgba(255,255,255,.04)", border: "2px solid rgba(217,162,91,.25)", opacity: card, transform: `scale(${0.92 + 0.08 * card})` }} />
      <div style={{ position: "absolute", left: 130, top: 1005, fontFamily: MONO, fontSize: 26, color: K.sub, opacity: card }}>PAYMENT METHOD: <span style={{ color: K.orange }}>FOOD</span> · CASH: <span style={{ color: K.red }}>$0</span></div>
      {Array.from({ length: 10 }, (_, i) => {
        const at = TM.ten + i * 0.07;
        const a = pop(t, at, 0.25);
        const x = 190 + (i % 5) * 150, y = 1110 + Math.floor(i / 5) * 120;
        return <Abs key={i} x={x} y={y + Math.sin(t * 3 + i) * 4}><div style={{ transform: `scale(${a}) rotate(${(1 - a) * 40}deg)` }}><Bread s={1.15} /></div></Abs>;
      })}
      <Abs x={540} y={1400}><div style={{ transform: `scale(${jug}) rotate(${Math.sin(t * 2.5) * 5}deg)` }}><Jug s={1.05} /></div></Abs>
      <Burst x={540} y={1400} f={f} at={fr(TM.jug)} n={14} colors={[K.orange, K.sand]} />
      <div style={{ position: "absolute", left: 140, top: 1270, fontFamily: BIG, fontSize: 70, color: K.sand, opacity: pop(t, TM.ten + 0.7) }}>×10</div>
      <div style={{ position: "absolute", right: 150, top: 1370, fontFamily: BIG, fontSize: 70, color: K.orange, opacity: jug }}>+1 jug</div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1580, textAlign: "center", fontFamily: MONO, fontSize: 34, letterSpacing: 6, color: K.text, opacity: ev }}>
        EVERY · SINGLE · DAY <span style={{ color: K.orange }}>{"▮".repeat(1 + (Math.floor(t * 4) % 7))}</span>
      </div>
    </>
  );
};

const Sc6: React.FC<SP> = ({ t, f }) => (
  <>
    <Night f={f} />
    <Tag t={t} at={S(6) + 0.05} text="MEAT · PER DAY (EST.)" />
    {Array.from({ length: 11 }, (_, i) => {
      const a = pop(t, TM.eleven + i * 0.04, 0.25);
      return <Abs key={i} x={150 + (i % 6) * 156} y={1010 + Math.floor(i / 6) * 84}><div style={{ transform: `scale(${a}) translateY(${Math.sin(t * 4 + i) * 3}px)` }}><Cow /></div></Abs>;
    })}
    {Array.from({ length: 37 }, (_, i) => {
      const a = pop(t, TM.sheep + i * 0.018, 0.22);
      return <Abs key={i} x={150 + (i % 8) * 111} y={1210 + Math.floor(i / 8) * 64}><div style={{ transform: `scale(${a * 1.45}) translateY(${Math.sin(t * 5 + i) * 2}px)` }}><Sheep /></div></Abs>;
    })}
    <div style={{ position: "absolute", left: 120, top: 1530, fontFamily: BIG, fontSize: 96, color: "#c46a34", opacity: pop(t, TM.eleven + 0.3) }}>11 <span style={{ fontSize: 44, fontFamily: MONO, color: K.sub }}>cattle</span></div>
    <div style={{ position: "absolute", right: 120, top: 1530, fontFamily: BIG, fontSize: 96, color: K.paper, opacity: pop(t, TM.sheep + 0.5) }}>37 <span style={{ fontSize: 44, fontFamily: MONO, color: K.sub }}>sheep+goats</span></div>
  </>
);

const Sc7: React.FC<SP> = ({ t, f }) => {
  const map = fade(t, S(7) + 0.1, 0.4);
  const card = pop(t, TM.logbook, 0.35);
  // boat loops Tura → Giza
  const loop = ((t - TM.boat + 3) % 3.2) / 3.2;
  const bp = clamp(loop * 1.15);
  const bx = 800 - bp * 460, by = 1530 - bp * 330;
  return (
    <>
      <Night f={f} glow={0.6} />
      <Tag t={t} at={S(7) + 0.05} text="ITEM 03 · SHIPPING" />
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: map }}>
        <path d="M600 1700 C 560 1500, 640 1350, 560 1180 S 520 1040, 560 980" stroke="#2c5d8f" strokeWidth="70" fill="none" strokeLinecap="round" />
        <path d="M600 1700 C 560 1500, 640 1350, 560 1180 S 520 1040, 560 980" stroke="#3f8cff" strokeWidth="6" fill="none" strokeDasharray="18 22" strokeDashoffset={-f * 2} opacity=".6" />
        <path d={`M800 1530 Q 600 1450 340 1200`} stroke={K.orange} strokeWidth="5" fill="none" strokeDasharray="14 14" strokeDashoffset={f * 1.5} />
        <circle cx="340" cy="1200" r="18" fill={K.sand} /><circle cx="800" cy="1530" r="18" fill={K.sand} />
        <text x="250" y="1170" fill={K.text} fontFamily="Anton" fontSize="56">GIZA</text>
        <text x="800" y="1610" fill={K.text} fontFamily="Anton" fontSize="56" textAnchor="middle">TURA</text>
        <text x="800" y="1645" fill={K.sub} fontFamily="DejaVu Sans Mono" fontSize="22" textAnchor="middle">limestone quarries</text>
        <text x="640" y="1010" fill="#6fa8ff" fontFamily="DejaVu Sans Mono" fontSize="24">NILE · N ↑</text>
      </svg>
      <Abs x={bx} y={by}><div style={{ opacity: map * (loop < 0.92 ? 1 : 0), transform: `scale(.8) rotate(${Math.sin(t * 4) * 3}deg)` }}><Boat /></div></Abs>
      {/* papyrus card */}
      <div style={{ position: "absolute", left: 70, top: 1390, width: 430, padding: "22px 26px", borderRadius: 10, background: "linear-gradient(135deg,#e9d8b0,#d8c08f)", color: K.ink, boxShadow: "0 24px 50px rgba(0,0,0,.5)", opacity: card, transform: `rotate(${-3 + Math.sin(t * 1.5)}deg) translateY(${(1 - card) * 60}px)` }}>
        <div style={{ fontFamily: MONO, fontSize: 22, opacity: 0.6 }}>LOGBOOK · found 2013</div>
        <div style={{ fontFamily: "Cinzel, serif", fontSize: 40, fontWeight: 700, margin: "6px 0" }}>Diary of Merer</div>
        <div style={{ fontFamily: MONO, fontSize: 21, lineHeight: 1.35 }}>inspector · stone by boat<br />Tura → Giza, for months</div>
      </div>
    </>
  );
};

const Sc8: React.FC<SP> = ({ t, f }) => {
  const p = ramp(t * 30, (S(8) + 0.3) * 30, (TM.block + 0.5) * 30, (x) => x);
  const yrs = Math.max(1, Math.ceil(20 * ramp(t * 30, TM.years * 30 - 30, (TM.years + 0.6) * 30, easeOut)));
  const clk = fade(t, TM.block, 0.3);
  const levels = 12;
  return (
    <>
      <Night f={f} />
      <Tag t={t} at={S(8) + 0.05} text="ITEM 04 · TIME" />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: levels }, (_, r) => {
          const on = clamp(p * levels - r);
          const wdt = 860 - r * 58, h = 34;
          return <rect key={r} x={540 - wdt / 2} y={1560 - (r + 1) * h} width={wdt * on} height={h - 4} fill={r % 2 ? "#cfa46c" : "#d9b27a"} stroke="#9c7442" strokeWidth={2} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1580, textAlign: "center", fontFamily: BIG, fontSize: 90, color: K.text }}>YEAR {yrs} <span style={{ color: K.sub, fontSize: 60 }}>/ ~20</span></div>
      <Abs x={540} y={1050}>
        <div style={{ opacity: clk, transform: `scale(${0.6 + 0.4 * clk})`, display: "flex", alignItems: "center", gap: 18, whiteSpace: "nowrap", background: "rgba(13,11,9,.85)", border: `2px solid ${K.orange}`, borderRadius: 20, padding: "14px 22px" }}>
          <svg width="70" height="70" viewBox="0 0 70 70"><circle cx="35" cy="35" r="30" stroke={K.text} strokeWidth="5" fill="none" /><path d={`M35 35 L${35 + 22 * Math.sin(t * 6)} ${35 - 22 * Math.cos(t * 6)}`} stroke={K.orange} strokeWidth="5" strokeLinecap="round" /><path d={`M35 35 L${35 + 14 * Math.sin(t * 0.5)} ${35 - 14 * Math.cos(t * 0.5)}`} stroke={K.text} strokeWidth="5" strokeLinecap="round" /></svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: K.text }}>1 block <span style={{ color: K.orange }}>≈ every 2–3 min*</span></div>
        </div>
      </Abs>
      <div style={{ position: "absolute", left: 0, width: 1080, textAlign: "center", top: 1110, fontFamily: MONO, fontSize: 22, color: K.sub, opacity: clk }}>*10-hour days, all year, 20 years</div>
    </>
  );
};

const Sc9: React.FC<SP> = ({ t, f }) => {
  const c = ramp(t * 30, (TM.five - 0.2) * 30, (TM.dollars + 0.3) * 30, easeOut);
  const q = pop(t, S(9) + 0.05, 0.4);
  return (
    <>
      <Night f={f} glow={1.6} />
      <Tag t={t} at={S(9) + 0.05} text="TOTAL · TODAY'S MONEY" />
      <Abs x={540} y={1150}><div style={{ fontFamily: BIG, fontSize: 210, color: K.sand, opacity: q * (1 - c), transform: `scale(${0.8 + 0.2 * q})`, whiteSpace: "nowrap" }}>$ ? ? ?</div></Abs>
      <Abs x={540} y={1200}><div style={{ fontFamily: BIG, fontSize: 132, color: K.orange, opacity: c > 0.01 ? 1 : 0, whiteSpace: "nowrap", transform: `scale(${1 + 0.04 * Math.sin(t * 5)})`, textShadow: "0 0 50px rgba(255,122,26,.45)" }}>${num(5e9 * c)}</div></Abs>
      <Burst x={540} y={1200} f={f} at={fr(TM.dollars)} n={22} colors={[K.orange, K.sand, K.text]} power={1.3} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1380, textAlign: "center", fontFamily: MONO, fontSize: 30, color: K.sub, opacity: c }}>est. by engineer Jean-Pierre Houdin<br />(other estimates: $1–4 billion)</div>
    </>
  );
};

const Sc10: React.FC<SP> = ({ t, f }) => {
  const items: [number, string, string][] = [[TM.b2, "BREAD", K.sand], [TM.beer2, "BEER", K.orange], [TM.sweat, "20 YEARS OF SWEAT", K.text]];
  return (
    <>
      <Photo src="v02/footage/roberts.jpg" f={f} dur={fr(V02_END - S(10))} fx={0.42} fy={0.55} z0={1.05} z1={1.2} dim={0.3} />
      {items.map(([at, txt, col], i) => {
        const a = pop(t, at, 0.3);
        return <Abs key={i} x={540} y={1180 + i * 150}><div style={{ opacity: a, transform: `scale(${0.6 + 0.4 * a}) rotate(${(i - 1) * 2}deg)`, fontFamily: BIG, fontSize: i === 2 ? 96 : 120, color: col, background: "rgba(13,11,9,.72)", padding: "0 30px", borderRadius: 12, whiteSpace: "nowrap" }}>{txt}</div></Abs>;
      })}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1640, textAlign: "center", fontFamily: MONO, fontSize: 22, color: "rgba(246,241,232,.55)" }}>Lithograph: Louis Haghe after David Roberts, 1848 · public domain</div>
    </>
  );
};

const SCENES: { C: React.FC<SP>; from: number; hits?: number[] }[] = [
  { C: Sc0, from: 0 },
  { C: Sc1, from: S(1), hits: [TM.khufu] },
  { C: Sc2, from: S(2), hits: [TM.car + 0.3] },
  { C: Sc3, from: S(3), hits: [TM.slaves + 0.15] },
  { C: Sc4, from: S(4), hits: [TM.paid] },
  { C: Sc5, from: S(5), hits: [TM.jug] },
  { C: Sc6, from: S(6) },
  { C: Sc7, from: S(7) },
  { C: Sc8, from: S(8) },
  { C: Sc9, from: S(9), hits: [TM.dollars] },
  { C: Sc10, from: S(10), hits: [TM.full] },
];
const until = (i: number) => (i + 1 < SCENES.length ? SCENES[i + 1].from : V02_END);

/* ───────── the receipt (top overlay) ───────── */
type Row = { at: number; label: string; amount: string; tone?: string };
const ROWS: Row[] = [
  { at: TM.khufu, label: "Customer: Pharaoh Khufu", amount: "c.2560 BC", tone: K.ink },
  { at: TM.blocks, label: "Limestone blocks", amount: "×2,300,000" },
  { at: TM.twenty + 0.3, label: "Labor · paid crew", amount: "~20,000" },
  { at: TM.jug + 0.2, label: "Wage / day / worker", amount: "10 bread + beer" },
  { at: TM.sheep + 0.4, label: "Meat / day (est.)", amount: "11 cow · 37 sheep" },
  { at: TM.boat, label: "Shipping · Tura→Giza", amount: "by boat" },
  { at: TM.years + 0.2, label: "Build time", amount: "~20 yrs" },
];
const TOTAL_AT = TM.dollars;

const Receipt: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const appear = ramp(t * 30, (TM.receipt - 0.15) * 30, (TM.receipt + 0.35) * 30, easeBack);
  if (appear <= 0) return null;
  const vis = ROWS.filter((r) => r.at <= t);
  const RH = 46;
  const printing = ROWS.some((r) => t - r.at >= 0 && t - r.at < 0.35) || (t >= TOTAL_AT && t - TOTAL_AT < 0.35);
  const bodyH = 150 + vis.length * RH + (t >= TOTAL_AT ? 64 : 0) + 30;
  const maxH = 600;
  const off = Math.min(0, maxH - bodyH);
  const stamp = ramp(t * 30, TM.full * 30, (TM.full + 0.3) * 30, easeOut);
  const jit = printing ? Math.sin(t * 90) * 2.5 : 0;
  return (
    <div style={{ position: "absolute", left: 540 - 330 + jit, top: -20 + off - (1 - appear) * 640, width: 660, fontFamily: MONO, color: K.ink, filter: "drop-shadow(0 26px 34px rgba(0,0,0,.55))", transform: `rotate(${Math.sin(t * 0.9) * 0.5}deg)`, transformOrigin: "50% 0" }}>
      <div style={{ background: K.paper, padding: "40px 36px 26px", clipPath: "polygon(0 0,100% 0,100% calc(100% - 14px),96% 100%,92% calc(100% - 14px),88% 100%,84% calc(100% - 14px),80% 100%,76% calc(100% - 14px),72% 100%,68% calc(100% - 14px),64% 100%,60% calc(100% - 14px),56% 100%,52% calc(100% - 14px),48% 100%,44% calc(100% - 14px),40% 100%,36% calc(100% - 14px),32% 100%,28% calc(100% - 14px),24% 100%,20% calc(100% - 14px),16% 100%,12% calc(100% - 14px),8% 100%,4% calc(100% - 14px),0 100%)", position: "relative" }}>
        <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 3, textAlign: "center" }}>THE GREAT PYRAMID</div>
        <div style={{ fontSize: 20, opacity: 0.55, textAlign: "center", marginBottom: 12 }}>Giza · receipt no. 0001 · {printing ? "printing…" : stamp > 0 ? "paid" : "open"}</div>
        <div style={{ borderTop: "2px dashed rgba(0,0,0,.3)", marginBottom: 6 }} />
        {vis.map((r, i) => {
          const p = clamp((t - r.at) / 0.3);
          return (
            <div key={i} style={{ height: RH * p, overflow: "hidden", opacity: p, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 23 }}>
              <span>{r.label}</span>
              <span style={{ color: r.tone ?? "#c2410c", fontWeight: 700 }}>{r.amount}</span>
            </div>
          );
        })}
        {t >= TOTAL_AT && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 27, fontWeight: 700, borderTop: "2px dashed rgba(0,0,0,.35)", paddingTop: 12, marginTop: 8, opacity: clamp((t - TOTAL_AT) / 0.3) }}>
            <span>TOTAL (today)</span><span style={{ color: K.red }}>≈ $5 BILLION</span>
          </div>
        )}
        {stamp > 0 && (
          <div style={{ position: "absolute", left: "50%", top: "52%", transform: `translate(-50%,-50%) rotate(-12deg) scale(${2.3 - 1.3 * stamp})`, opacity: Math.min(1, stamp * 2) * 0.9, border: `7px solid ${K.red}`, color: K.red, borderRadius: 14, padding: "4px 26px", fontFamily: BIG, fontSize: 92, whiteSpace: "nowrap", background: "rgba(244,238,225,.35)" }}>PAID IN FULL</div>
        )}
      </div>
      {ROWS.map((r, i) => <FloatUp key={i} x={560} y={170 + i * RH} f={f} at={fr(r.at)} text="+" color="#c2410c" size={28} dur={18} />)}
    </div>
  );
};

/* ───────── captions (English, word-synced) ───────── */
const KEYS: Record<number, string[]> = { 0: ["bread", "beer"], 1: ["Khufu"], 2: ["million", "car"], 3: ["paid", "slaves"], 4: ["paid"], 5: ["Ten", "beer"], 6: ["eleven", "thirty-seven"], 7: ["Merer", "boat"], 8: ["twenty", "minutes"], 9: ["five", "billion"], 10: ["Bread", "beer", "sweat"], 11: ["full"] };
const REDS: Record<number, string[]> = { 3: ["not", "slaves"] };

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const cur = [...WORDS].reverse().find((x) => x.s <= t + 0.02);
  if (!cur || t > E(11) + 0.8) return null;
  const sent = WORDS.filter((x) => x.si === cur.si);
  const chunks: Word[][] = [[]];
  sent.forEach((x) => { const c = chunks.at(-1)!; c.push(x); if (/[,.:?!]$/.test(x.w) || c.length >= 4) chunks.push([]); });
  for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length > 0 && chunks[i].length < 2 && chunks[i - 1].length + chunks[i].length <= 5) { chunks[i - 1].push(...chunks[i]); chunks.splice(i, 1); }
  const chunk = chunks.find((c) => c.includes(cur)) ?? [];
  const keys = KEYS[cur.si] ?? [], reds = REDS[cur.si] ?? [];
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 640, height: 200, display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, lineHeight: 1.15, letterSpacing: -1 }}>
      {chunk.map((x) => {
        if (x.s > t + 0.02) return <span key={x.wi} style={{ opacity: 0, margin: "0 12px" }}>{x.w}</span>;
        const age = t - x.s;
        const a = clamp(age / 0.1);
        const bare = x.w.replace(/[,.:?!]$/, "");
        const red = reds.some((k) => bare === k);
        const key = red || keys.some((k) => bare === k);
        const isCur = x === cur;
        const col = key ? "#fff" : isCur ? "#fff" : "rgba(246,241,232,.6)";
        const s = key ? ramp(age * 30, 0, 7, easeBack) : 1;
        return (
          <span key={x.wi} style={{ position: "relative", margin: "4px 12px", opacity: a, transform: `translateY(${(1 - a) * 16}px) scale(${key ? 0.9 + 0.1 * s : 1})`, display: "inline-block", color: col, textShadow: "0 4px 18px rgba(0,0,0,.8)" }}>
            {key && <span style={{ position: "absolute", inset: "2px -10px 0", background: red ? K.red : K.orange, borderRadius: 10, opacity: 0.95 * s, zIndex: -1, transform: `rotate(${(x.wi % 2 ? 1 : -1) * 1.5}deg)` }} />}
            <span style={{ position: "relative" }}>{x.w}</span>
          </span>
        );
      })}
    </div>
  );
};

/* channel bug + progress */
const Bug: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 540 - 170, top: 1730, width: 340, height: 56, borderRadius: 28, background: "rgba(255,255,255,.06)", border: "1.5px solid rgba(255,255,255,.12)", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${clamp(t / V02_END) * 100}%`, background: "rgba(255,122,26,.25)" }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: MONO, fontSize: 22, letterSpacing: 4, color: K.text }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: K.orange }} />THE RECEIPT · 001
    </div>
  </div>
);

/* ───────── sound ───────── */
export const CUES: [number, string, number][] = [
  [TM.bread, "pop", 0.5], [TM.beer, "pop", 0.5], [TM.receipt - 0.1, "paper", 0.5],
  [TM.khufu, "thud", 0.45], [TM.year, "sweep", 0.35],
  [TM.two, "ticks", 0.3], [TM.car + 0.3, "thud", 0.5],
  [TM.twenty, "ticks", 0.3], [TM.not, "error", 0.4], [TM.slaves + 0.15, "stamp", 0.6],
  [TM.town, "pin", 0.5], [TM.paid, "chime", 0.45],
  [TM.ten, "pop", 0.4], [TM.jug, "pop", 0.55],
  [TM.eleven, "steps", 0.3], [TM.sheep, "pop", 0.35],
  [TM.logbook, "paper", 0.5], [TM.boat, "sweep", 0.3],
  [TM.years - 0.3, "riser", 0.3], [TM.block, "ticks", 0.35],
  [TM.five - 0.2, "riser", 0.35], [TM.dollars, "boom", 0.4],
  [TM.b2, "pop", 0.4], [TM.beer2, "pop", 0.4], [TM.sweat, "thud", 0.45],
  [TM.full, "stamp", 0.8],
  ...ROWS.map((r): [number, string, number] => [r.at, "print", 0.35]),
  [TOTAL_AT + 0.05, "print", 0.4],
  ...SCENES.slice(1).map((s): [number, string, number] => [s.from - 0.08, "whoosh", 0.16]),
];

export const V02: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      {SCENES.map((s, i) => (
        <Sequence key={i} from={fr(s.from)} durationInFrames={fr(until(i)) - fr(s.from)}>
          <SceneBody i={i} />
        </Sequence>
      ))}
      <Receipt t={t} f={f} />
      <Captions t={t} />
      <Bug t={t} />
      {!silent && (
        <>
          <Audio src={staticFile("v02/narration.wav")} />
          <Audio src={staticFile("v02/music.wav")} volume={0.16} />
          {CUES.map(([at, n, v], i) => (
            <Sequence key={`c${i}`} from={Math.max(0, fr(at))} layout="none">
              <Audio src={staticFile(`sfx-lib/${n}.wav`)} volume={v} />
            </Sequence>
          ))}
        </>
      )}
    </AbsoluteFill>
  );
};

const SceneBody: React.FC<{ i: number }> = ({ i }) => {
  const lf = useCurrentFrame();
  const s = SCENES[i];
  const dur = fr(until(i)) - fr(s.from);
  const t = s.from + lf / 30;
  return (
    <Smear f={lf} dur={dur} id={`sm02-${i}`} inF={i === 0 ? 0 : 7} push={0.05} hits={(s.hits ?? []).map((h) => fr(h - s.from))}>
      <s.C t={t} f={lf} />
    </Smear>
  );
};

/* Look: one still per entry (seconds) */
export const V02_LOOK = [0.05, 2.3, 3.6, 6.0, 7.9, 10.8, 13.6, 16.6, 19.0, 21.5, 23.7, 26.4, 31.5, 33.5, 37.8, 42.0, 45.8, 47.6, 51.2, 54.6, 56.6];
export const V02Look: React.FC<{ times: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const t = times[Math.min(f, times.length - 1)];
  return (
    <Sequence from={f - Math.round(t * 30)}>
      <V02 silent />
    </Sequence>
  );
};
