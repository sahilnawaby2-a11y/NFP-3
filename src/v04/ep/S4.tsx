// Toonprint · 002 · chapter 4 · THE WRONG ANSWER — "resonance", the swing, the textbook story; the problem (a steady
// wind; eddies once a second vs a twist every 5 s); the bridge pushed its own swing: the H section in the wind (2D, then
// the 3D wind cut), the feedback loop, the flag, FLUTTER, and the 1991 paper.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { DY, HALF } from "../h3d/bridge";
import { W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, Cap, ChapterCard, Elevation, HudSvg, MONO, Panel, Section2, ShotFC, Stamp, T,
  clamp, drawP, easeOut, k, ko, shot3D, typed, win,
} from "./tp";

const Wt = W[4];
const a = Wt.at;
const P = Object.fromEntries(PLAN[4].map((s) => [s.id, s.at]));
export const S4_FRAMES = Math.round(Wt.END * 30);
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];
const ABS = { position: "absolute" as const, left: 0, top: 0 };
const clk = (id: string, t0: number) => (t: number) => t0 + (t - P[id]);
const CUT = HALF - 200;
const Bg: React.FC<{ f: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ f, cx = 960, cy = 540, children }) => (
  <AbsoluteFill>
    <BlueBG cx={cx} cy={cy} f={f} />
    <svg width={1920} height={1080} style={ABS}>
      <BlueDefs />
      {children}
    </svg>
  </AbsoluteFill>
);

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={4} title="THE WRONG ANSWER" sub="WHY DID IT REALLY FALL?" />;

/** five people, one word */
const Word: ShotFC = ({ t, f }) => {
  const tR = a(0, "Resonance");
  const hair = ["M-44 -30 Q0 -76 44 -30", "M-46 -20 Q-40 -70 0 -66 Q40 -70 46 -20", "M-40 -40 L-20 -64 L0 -44 L20 -64 L40 -40", "M-46 -24 Q-10 -90 46 -40", "M-44 -36 Q0 -60 44 -36 L44 -20 L-44 -20 Z"];
  return (
    <Bg f={f}>
      <T x={960} y={190} s={34} f={MONO} c={C.line} anchor="middle" ls={8} a={ko(t, a(0, "why") - 0.1)}>WHY DID THE BRIDGE FALL?</T>
      {Array.from({ length: 5 }, (_, i) => {
        const x = 260 + i * 350, y = 720 + (i % 2) * 30;
        const p = ko(t, P.word + 0.15 + i * 0.12, 0.35);
        const bob = Math.sin(t * 3 + i) * 4;
        const said = ko(t, tR - 0.1 + i * 0.05, 0.25);
        return (
          <g key={i} opacity={p} transform={`translate(${x} ${y + 30 * (1 - p) + bob})`}>
            <path d="M-70 200 Q-70 80 0 80 Q70 80 70 200" fill="rgba(184,194,255,.12)" stroke={C.white} strokeWidth="4" />
            <circle r={58} fill={C.bg} stroke={C.white} strokeWidth="4" />
            <path d={hair[i]} fill="none" stroke={C.white} strokeWidth="5" strokeLinejoin="round" />
            <circle cx={-18} cy={-4} r={6} fill={C.white} />
            <circle cx={18} cy={-4} r={6} fill={C.white} />
            <path d={said > 0.5 ? "M-14 24 Q0 38 14 24 Z" : "M-12 26 H12"} stroke={C.white} strokeWidth="4" fill={said > 0.5 ? C.white : "none"} />
            <g opacity={said} transform={`translate(${i % 2 ? -10 : 10} ${-150 - 10 * (1 - said)})`}>
              <rect x={-128} y={-50} width={256} height={74} rx={36} fill="rgba(8,11,38,.9)" stroke={C.pink} strokeWidth="3" />
              <path d="M-10 24 L0 46 L14 24" fill="rgba(8,11,38,.9)" stroke={C.pink} strokeWidth="3" />
              <T x={0} y={2} s={40} f={BIG} c={C.pink} anchor="middle" ls={3}>RESONANCE</T>
            </g>
          </g>
        );
      })}
      <T x={960} y={330} s={60} f={BIG} c={C.white} anchor="middle" ls={5} a={win(t, a(0, "one") - 0.1, tR - 0.1, 0.2)} glow>ONE WORD</T>
    </Bg>
  );
};

/** a swing pushed at the right moment, again and again */
const swingA = (t: number, t0: number) => 6 + 26 * easeOut(clamp((t - t0) / 3.2));
const Swing: ShotFC = ({ t, f }) => {
  const tP = a(1, "Push"), w = 2 * Math.PI * 0.42;
  const A = t < tP ? 6 : swingA(t, tP);
  const th = A * Math.sin(w * (t - P.swing));
  const push = t > tP && Math.sin(w * (t - P.swing)) < -0.9; // at the back of the swing
  const px = 960, py = 220, L = 470;
  const sx = px + Math.sin((th * Math.PI) / 180) * L, sy = py + Math.cos((th * Math.PI) / 180) * L;
  return (
    <Bg f={f} cy={420}>
      <path d={`M${px - 360} 920 L${px - 200} ${py - 20} H${px + 200} L${px + 360} 920`} stroke={C.line} strokeWidth="6" fill="none" />
      <path d={`M${px - 22} ${py} L${sx - 60} ${sy} M${px + 22} ${py} L${sx + 60} ${sy}`} stroke={C.white} strokeWidth="3" />
      <rect x={sx - 80} y={sy - 6} width={160} height={18} rx={6} fill={C.white} transform={`rotate(${-th} ${sx} ${sy})`} />
      <path d={`M${px + Math.sin((-A * Math.PI) / 180) * L} ${py + Math.cos((A * Math.PI) / 180) * L + 30} A${L} ${L} 0 0 0 ${px + Math.sin((A * Math.PI) / 180) * L} ${py + Math.cos((A * Math.PI) / 180) * L + 30}`} stroke={C.pink} strokeWidth="3" fill="none" strokeDasharray="10 8" opacity={ko(t, a(1, "higher") - 0.3)} />
      {push && (
        <g>
          <path d={`M${sx - 230} ${sy + 4} H${sx - 100}`} stroke={C.cyan} strokeWidth="12" strokeLinecap="round" />
          <path d={`M${sx - 124} ${sy - 20} L${sx - 96} ${sy + 4} L${sx - 124} ${sy + 28}`} stroke={C.cyan} strokeWidth="12" fill="none" strokeLinecap="round" />
          <T x={sx - 250} y={sy - 30} s={40} f={BIG} c={C.cyan} ls={3}>PUSH</T>
        </g>
      )}
      <T x={960} y={1000} s={30} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, a(1, "natural") - 0.1)}>EVERYTHING HAS A NATURAL RHYTHM</T>
      <T x={1560} y={300} s={60} f={BIG} c={C.pink} anchor="middle" ls={4} a={ko(t, a(1, "higher") - 0.1)} glow>HIGHER</T>
      <T x={1560} y={380} s={60} f={BIG} c={C.pink} anchor="middle" ls={4} a={ko(t, a(1, "higher", 1) - 0.1)} glow>AND HIGHER</T>
    </Bg>
  );
};

/** the story: gusts in the bridge's rhythm, the bounce grows until it breaks */
const Story: ShotFC = ({ t, f }) => {
  const tR = a(2, "rhythm"), tB = a(2, "broke");
  const g = clamp((t - P.story - 0.4) / (tB - P.story));
  const ph = (t - P.story) * 2 * Math.PI * 0.5;
  const amp = 0.6 + 4.5 * g;
  const gust = Math.max(0, Math.sin(ph)) ** 6;
  const br = k(t, tB - 0.05, 0.3);
  return (
    <Bg f={f}>
      <T x={960} y={190} s={34} f={MONO} c={C.line} anchor="middle" ls={8}>THE STORY</T>
      <T x={960} y={270} s={60} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, a(2, "wind") - 0.1)} glow>THE WIND PUSHED IN THE BRIDGE'S RHYTHM</T>
      <g transform="translate(960 700) scale(1.3) translate(-960 -760)" opacity={1 - 0.5 * br}>
        <Elevation ground={1} towers={1} cables={1} hangers={1} deck={1} twist={amp} tt={ph} lw={0.8} hi={br > 0 ? "deck" : null} />
      </g>
      <g opacity={ko(t, a(2, "pushed") - 0.2) * (1 - br)}>
        {[560, 640, 720].map((y, i) => (
          <g key={y} opacity={0.25 + 0.75 * gust} transform={`translate(${-40 + 60 * gust} 0)`}>
            <path d={`M60 ${y} H${200 + 40 * i}`} stroke={C.cyan} strokeWidth="9" strokeLinecap="round" />
            <path d={`M${180 + 40 * i} ${y - 18} l22 18 l-22 18`} stroke={C.cyan} strokeWidth="9" fill="none" strokeLinecap="round" />
          </g>
        ))}
        <T x={60} y={510} s={26} f={MONO} c={C.cyan} ls={4} a={ko(t, tR - 0.1)}>GUST · GUST · GUST</T>
      </g>
      {br > 0 && <path d="M930 560 l20 30 l-24 24 l26 34" stroke={C.pink} strokeWidth="6" fill="none" {...drawP(br)} />}
      <Stamp x={960} y={940} text="UNTIL IT BROKE" t={t} at={tB - 0.05} s={66} rot={-4} />
    </Bg>
  );
};
/** it's in the textbooks */
const Book: ShotFC = ({ t, f }) => {
  const t0 = P.book;
  const sp = ["INTRO PHYSICS", "PHYSICS 1", "COLLEGE PHYSICS", "PHYSICS · VOL 1", "WAVES & OSCILLATIONS"];
  return (
    <Bg f={f}>
      {sp.map((s, i) => {
        const p = ko(t, t0 + 0.1 + i * 0.12, 0.35);
        const y = 880 - i * 92;
        return (
          <g key={s} opacity={p} transform={`translate(${(i % 2 ? 26 : -18) + 140 * (1 - p)} 0)`}>
            <rect x={300} y={y - 80} width={720 - (i % 3) * 30} height={84} rx={6} fill={["#e9ecf5", "#f1e6d6", "#e2eee8", "#f3e3e8", "#e6e6f4"][i]} stroke="#1b1f3a" strokeWidth="3" />
            <rect x={300} y={y - 80} width={30} height={84} fill="#1b1f3a" opacity={0.25} />
            <T x={360} y={y - 26} s={40} f={BIG} c="#1b1f3a" ls={4}>{s}</T>
          </g>
        );
      })}
      <g opacity={ko(t, a(3, "physics") - 0.3, 0.4)} transform="translate(1120 230) rotate(4)">
        <rect x={0} y={0} width={600} height={560} fill="#eef0f6" stroke="#1b1f3a" strokeWidth="4" />
        <T x={40} y={70} s={22} f={MONO} c="#4a4f70" ls={3}>CHAPTER 12</T>
        <T x={40} y={140} s={70} f={BIG} c="#1b1f3a" ls={3}>RESONANCE</T>
        <g transform="translate(40 180) scale(0.3) translate(-40 -130)">
          <Elevation ground={1} towers={1} cables={1} hangers={1} deck={1} twist={1.4} tt={t * 2} lw={2.6} ink="#1b1f3a" />
        </g>
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={40} y={360 + i * 30} width={500 - (i % 3) * 70} height={10} fill="#1b1f3a" opacity={0.18} />)}
      </g>
      <Stamp x={1420} y={170} text="SOUNDS PERFECT" t={t} at={a(3, "perfect") - 0.05} s={50} rot={5} col={C.cyan} />
    </Bg>
  );
};
/** the problem: the wind had no rhythm — a steady 42 mph */
const Problem: ShotFC = ({ t, f }) => {
  const tNo = a(4, "rhythm"), tSt = a(5, "steady");
  const x0 = 220, x1 = 1700, y0 = 800, yS = (v: number) => y0 - v * 9;
  const story = Array.from({ length: 121 }, (_, i) => { const x = x0 + (i / 120) * (x1 - x0); const v = 42 + 14 * Math.sin(i / 120 * Math.PI * 2 * 6); return `${i ? "L" : "M"}${x.toFixed(1)} ${yS(v).toFixed(1)}`; }).join(" ");
  const real = Array.from({ length: 121 }, (_, i) => { const x = x0 + (i / 120) * (x1 - x0); const v = 42 + 1.2 * Math.sin(i * 1.7) * Math.sin(i * 0.31); return `${i ? "L" : "M"}${x.toFixed(1)} ${yS(v).toFixed(1)}`; }).join(" ");
  return (
    <Bg f={f}>
      <T x={960} y={190} s={64} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, a(4, "problem") - 0.2)} glow>ONE PROBLEM</T>
      <path d={`M${x0} ${y0} H${x1} M${x0} ${y0} V${yS(70)}`} stroke={C.line} strokeWidth="2.5" />
      {[0, 20, 40, 60].map((v) => <T key={v} x={x0 - 16} y={yS(v) + 8} s={22} f={MONO} c={C.line} anchor="end">{String(v)}</T>)}
      <T x={x0} y={yS(70) - 16} s={22} f={MONO} c={C.line} ls={3}>WIND · MPH</T>
      <T x={x1} y={y0 + 40} s={22} f={MONO} c={C.line} anchor="end" ls={3}>TIME →</T>
      <g opacity={ko(t, P.problem + 0.3, 0.4) * (1 - 0.65 * k(t, tNo, 0.3))}>
        <path d={story} stroke={C.cyan} strokeWidth="4" fill="none" strokeDasharray="12 8" {...{}} />
        <T x={x1 - 10} y={yS(60)} s={26} f={MONO} c={C.cyan} anchor="end" ls={3}>THE STORY: GUSTS IN RHYTHM</T>
      </g>
      <g opacity={ko(t, tNo - 0.1, 0.4)}>
        <path d={real} stroke={C.pink} strokeWidth="6" fill="none" {...drawP(ko(t, tNo - 0.1, 1.0))} />
        <T x={x0 + 20} y={yS(42) - 24} s={34} f={BIG} c={C.pink} ls={3} a={ko(t, tSt - 0.1)}>THE REAL WIND: STEADY · ABOUT 42 MPH</T>
      </g>
      <Stamp x={1400} y={940} text="NO RHYTHM" t={t} at={tNo - 0.05} s={64} rot={-5} />
    </Bg>
  );
};
/** two clocks: eddies ≈ 1 per second, the twist 1 per 5 seconds */
const Clocks: ShotFC = ({ t, f }) => {
  const tE = a(6, "eddies"), tSec = a(6, "second"), tTw = a(7), tM = a(7, "match");
  const eddy = ((t - tE) % 1 + 1) % 1, twist = ((t - tTw) % 5 + 5) % 5 / 5;
  const Dial: React.FC<{ x: number; u: number; label: string; big: string; col: string; on: number }> = ({ x, u, label, big, col, on }) => (
    <g opacity={on} transform={`translate(${x} 560)`}>
      <circle r={180} fill="rgba(8,11,38,.86)" stroke={col} strokeWidth="4" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${Math.sin(i * Math.PI / 6) * 160} ${-Math.cos(i * Math.PI / 6) * 160} L${Math.sin(i * Math.PI / 6) * 176} ${-Math.cos(i * Math.PI / 6) * 176}`} stroke={col} strokeWidth="4" />)}
      <path d={`M0 0 L${Math.sin(u * 2 * Math.PI) * 140} ${-Math.cos(u * 2 * Math.PI) * 140}`} stroke={col} strokeWidth="8" strokeLinecap="round" />
      <circle r={14} fill={col} />
      <circle r={180} fill="none" stroke={col} strokeWidth="14" opacity={Math.max(0, 1 - u * 6)} />
      <T x={0} y={-220} s={30} f={MONO} c={C.line} anchor="middle" ls={4}>{label}</T>
      <T x={0} y={260} s={64} f={BIG} c={col} anchor="middle" ls={4}>{big}</T>
    </g>
  );
  return (
    <Bg f={f}>
      <Dial x={560} u={eddy} label="EDDIES PEELING OFF THE DECK" big={t > tSec - 0.2 ? "≈ 1 PER SECOND" : ""} col={C.cyan} on={ko(t, tE - 0.2, 0.35)} />
      <Dial x={1360} u={twist} label="THE BRIDGE TWISTING" big={t > a(7, "5") - 0.2 ? "1 EVERY 5 SECONDS" : ""} col={C.pink} on={ko(t, tTw - 0.2, 0.35)} />
      <T x={960} y={570} s={90} f={BIG} c={C.white} anchor="middle" a={ko(t, tM - 0.1, 0.2)}>≠</T>
      <T x={960} y={190} s={34} f={MONO} c={C.line} anchor="middle" ls={8} a={ko(t, a(6, "only") - 0.1)}>THE ONLY RHYTHM A STEADY WIND MAKES</T>
      <Stamp x={960} y={980} text="THEY DON'T MATCH" t={t} at={tM - 0.05} s={60} rot={-4} />
    </Bg>
  );
};
/** so what pushed the swing? */
const Who: ShotFC = ({ t, f }) => {
  const w = 2 * Math.PI * 0.42, A = 22 + 4 * (t - P.who);
  const th = A * Math.sin(w * (t - P.who) + 1);
  const px = 960, py = 240, L = 430;
  const sx = px + Math.sin((th * Math.PI) / 180) * L, sy = py + Math.cos((th * Math.PI) / 180) * L;
  return (
    <Bg f={f} cy={420}>
      <path d={`M${px - 330} 900 L${px - 190} ${py - 20} H${px + 190} L${px + 330} 900`} stroke={C.line} strokeWidth="6" fill="none" />
      <path d={`M${px - 22} ${py} L${sx - 60} ${sy} M${px + 22} ${py} L${sx + 60} ${sy}`} stroke={C.white} strokeWidth="3" />
      <rect x={sx - 80} y={sy - 6} width={160} height={18} rx={6} fill={C.white} transform={`rotate(${-th} ${sx} ${sy})`} />
      <T x={960} y={170} s={64} f={BIG} c={C.white} anchor="middle" ls={5} glow>SO WHO PUSHED THE SWING?</T>
      <T x={1500} y={600} s={300} f={BIG} c={C.pink} anchor="middle" a={ko(t, a(8, "swing") - 0.1, 0.3)} glow>?</T>
    </Bg>
  );
};

/* ───────── 3D ───────── */
const NOV7 = { tw0: -10, twGrow: 0 };
const Did = shot3D(clk("did", 5.2), {
  cue: { ...NOV7, twA: 0.45, cars: 2, slide: 1.2, camDeck: 1 }, drift: 0, dof: 10, shake: 0.004,
  keys: [K(5.2, [HALF - 117, DY + 1.0, 2.2], [HALF - 137, DY + 0.9, -2.6], 44), K(7.4, [HALF - 123, DY + 0.95, 0.6], [HALF - 137, DY + 0.9, -2.6], 44)],
}, ({ t }) => (
  <HudSvg>
    <T x={960} y={940} s={110} f={BIG} c={C.pink} anchor="middle" ls={6} a={ko(t, a(9, "did") - 0.15, 0.2)} glow>THE BRIDGE DID.</T>
  </HudSvg>
));
const CUTW = { cut: CUT, windX: CUT - 0.5, wind: 2, windA: 0.9 };
const Tilt = shot3D(clk("tilt", 6), {
  cue: { ...NOV7, twA: 0.12, ...CUTW }, drift: 0,
  keys: [K(6, [CUT - 44, DY + 3, 3], [CUT, DY - 0.5, 5], 40), K(9, [CUT - 40, DY + 2.5, 4], [CUT, DY - 0.5, 5], 40)],
}, ({ t }) => (
  <HudSvg>
    <Cap x={960} y={990} t={t} at={a(12, "tilts") - 0.1}>THE DECK TILTS A LITTLE…</Cap>
    <Cap x={960} y={180} t={t} at={a(12, "swirls") - 0.1} pink>…THE SWIRLS MOVE</Cap>
  </HudSvg>
));
const Push = shot3D(clk("push", 6), {
  cue: { ...NOV7, twA: 0.3, ...CUTW }, drift: 0, shake: 0.002,
  keys: [K(6, [CUT - 30, DY + 1.5, -6], [CUT, DY - 0.5, -2], 42), K(10, [CUT - 27, DY + 1.8, -4], [CUT, DY - 0.5, -1], 42)],
}, ({ t }) => (
  <HudSvg>
    <Cap x={960} y={990} t={t} at={a(13, "pushes") - 0.1}>THE WIND PUSHES…</Cap>
    <Cap x={960} y={180} t={t} at={a(13, "tilt") - 0.1} pink>…IT TILTS EVEN MORE</Cap>
  </HudSvg>
));
const Back = shot3D(clk("back", 6), {
  cue: { ...NOV7, twA: 0.42, ...CUTW }, drift: 0, shake: 0.002,
  keys: [K(6, [CUT - 40, DY + 4, 2], [CUT, DY - 0.5, 6], 40), K(10, [CUT - 34, DY + 2.5, 9], [CUT, DY - 0.5, 7], 40)],
}, ({ t }) => (
  <HudSvg>
    <Cap x={960} y={990} t={t} at={a(14, "swings") - 0.1}>IT SWINGS BACK · THE SWIRLS MOVE AGAIN</Cap>
    <Cap x={960} y={180} t={t} at={a(14, "push") - 0.1} pink>…AND PUSH IT THE OTHER WAY</Cap>
  </HudSvg>
));

/* ───────── 2D: the section as the wind sees it ───────── */
const Side: ShotFC = ({ t, f }) => {
  const tFlat = a(11, "flat"), tWall = a(11, "wall"), tHit = a(11, "hits"), tTear = a(11, "tears"), tAb = a(11, "above");
  const cx = 1000, cy = 560, S = 15;
  const hw = 19.5 * S;
  const flow = ko(t, tHit - 0.2, 0.4);
  // streamlines: part at the windward wall, torn off over the top and under the bottom
  const line = (y0: number) => {
    const sg = y0 < cy ? -1 : 1, A = 95 * Math.exp(-Math.abs(y0 - cy) / 80);
    const pts: string[] = [];
    for (let x = 140; x <= 1820; x += 12) {
      const lead = x < cx - hw ? Math.exp(-(((x - (cx - hw)) / 140) ** 2)) : 1;
      const wake = x > cx + hw ? Math.exp(-(x - cx - hw) / 420) : 1;
      pts.push(`${x} ${(y0 + sg * A * lead * wake).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
  };
  const sw = ko(t, tTear - 0.1, 0.4);
  return (
    <Bg f={f}>
      <T x={960} y={170} s={34} f={MONO} c={C.line} anchor="middle" ls={8}>THE ROAD FROM THE SIDE · AS THE WIND SEES IT</T>
      <g opacity={flow}>
        {Array.from({ length: 13 }, (_, i) => 380 + i * 30).map((y, i) => <path key={y} d={line(y)} stroke={C.white} strokeWidth="2.6" fill="none" strokeDasharray="34 24" strokeDashoffset={-(t * 200 + i * 15)} opacity={0.6} />)}
      </g>
      <g opacity={ko(t, tFlat - 0.2, 0.4)}>
        <rect x={cx - hw} y={cy - 40} width={2 * hw} height={16} fill={C.white} />
      </g>
      <g opacity={ko(t, tWall - 0.2, 0.4)}>
        <rect x={cx - hw - 10} y={cy - 64} width={18} height={8 * S} fill="rgba(255,61,154,.6)" stroke={C.pink} strokeWidth="3" />
        <rect x={cx + hw - 8} y={cy - 64} width={18} height={8 * S} fill="rgba(255,61,154,.6)" stroke={C.pink} strokeWidth="3" />
        <T x={cx - hw} y={cy + 110} s={24} f={MONO} c={C.pink} anchor="middle" ls={3}>SOLID WALL</T>
        <T x={cx + hw} y={cy + 110} s={24} f={MONO} c={C.pink} anchor="middle" ls={3}>SOLID WALL</T>
      </g>
      <T x={cx} y={cy - 70} s={24} f={MONO} c={C.white} anchor="middle" ls={3} a={ko(t, tFlat)}>FLAT DECK</T>
      {/* the hit */}
      <circle cx={cx - hw - 10} cy={cy} r={20 + 30 * ((t * 2) % 1)} fill="none" stroke={C.pink} strokeWidth="4" opacity={win(t, tHit - 0.1, tTear + 0.6, 0.2) * (1 - ((t * 2) % 1))} />
      {/* swirls tearing off above and below, drifting downstream */}
      <g opacity={sw}>
        {[-1, 1].map((sg) => Array.from({ length: 4 }, (_, i) => {
          const u = (((t - tTear) * 0.35 + i / 4) % 1 + 1) % 1;
          const x = cx - hw + u * (2 * hw + 420), y = cy + sg * (95 + 30 * u);
          const r = 18 + 26 * u;
          return <path key={`${sg}${i}`} d={`M${x + r} ${y} A${r} ${r} 0 1 ${sg > 0 ? 1 : 0} ${x - r * 0.6} ${y + r * 0.4} A${r * 0.5} ${r * 0.5} 0 1 ${sg > 0 ? 1 : 0} ${x + r * 0.2} ${y - r * 0.3}`} stroke={C.cyan} strokeWidth="4" fill="none" opacity={(1 - u) * (sg > 0 ? ko(t, tAb + 0.2) : 1)} />;
        }))}
      </g>
      <T x={240} y={980} s={30} f={MONO} c={C.white} ls={4} a={flow}>WIND →</T>
      <T x={1600} y={300} s={50} f={BIG} c={C.cyan} anchor="middle" ls={4} a={ko(t, tTear - 0.1)} glow>TEARS AWAY · SWIRLS</T>
    </Bg>
  );
};
/** the loop: the twist sets the timing; more twist ⇄ more energy */
const Loop: ShotFC = ({ t, f }) => {
  const t0 = P.loop, tPer = a(15, "perfect"), tOwn = a(16), tMore = a(17), tLim = a(17, "limit");
  const g = clamp((t - t0) / (Wt.end(17) - t0));
  const amp = 6 + 20 * g ** 1.6;
  const rot = amp * Math.sin((t - t0) * 2 * Math.PI * 0.45);
  const cx = 960, cy = 560, R = 300;
  const nodes = t < tMore - 0.2
    ? [["TWIST", 0], ["SWIRLS MOVE", 1], ["WIND PUSHES", 2], ["MORE TWIST", 3]] as [string, number][]
    : [["MORE TWIST", 0], ["MORE ENERGY", 2]] as [string, number][];
  const n = nodes.length === 4 ? 4 : 2;
  return (
    <Bg f={f}>
      <T x={960} y={160} s={56} f={BIG} c={C.white} anchor="middle" ls={4} a={win(t, a(15) - 0.2, tOwn - 0.2, 0.25)} glow>THE TWIST DECIDES WHEN THE WIND PUSHES</T>
      <T x={960} y={160} s={56} f={BIG} c={C.pink} anchor="middle" ls={4} a={win(t, tOwn - 0.15, tMore - 0.2, 0.25)} glow>THE BRIDGE WAS PUSHING ITS OWN SWING</T>
      <T x={960} y={160} s={56} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, tMore - 0.15)} glow>A LOOP WITH NO BRAKE</T>
      {/* the cycle */}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth="4" strokeDasharray="22 16" strokeDashoffset={-t * 90} opacity={0.8} />
      {nodes.map(([s, i]) => {
        const ang = (i / 4) * 2 * Math.PI - Math.PI / 2;
        const x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
        const hot = n === 4 ? Math.floor(((t - t0) * 1.2) % 4) === i : Math.floor(((t - tMore) * 1.4) % 2) === i / 2;
        const w = s.length * 21 + 50;
        return (
          <g key={s + i}>
            <rect x={x - w / 2} y={y - 36} width={w} height={64} rx={10} fill="rgba(8,11,38,.94)" stroke={hot ? C.pink : C.line} strokeWidth={hot ? 4 : 2} />
            <T x={x} y={y + 12} s={40} f={BIG} c={hot ? C.pink : C.white} anchor="middle" ls={3}>{s}</T>
          </g>
        );
      })}
      {/* the deck in the middle, rocking ever harder */}
      <g transform={`rotate(${rot} ${cx} ${cy})`}>
        <rect x={cx - 110} y={cy - 6} width={220} height={10} fill={C.white} />
        <rect x={cx - 116} y={cy - 20} width={10} height={40} fill="rgba(255,61,154,.6)" stroke={C.pink} strokeWidth="2" />
        <rect x={cx + 106} y={cy - 20} width={10} height={40} fill="rgba(255,61,154,.6)" stroke={C.pink} strokeWidth="2" />
      </g>
      <Stamp x={1560} y={300} text="PERFECT TIMING" t={t} at={tPer - 0.05} s={46} rot={6} out={tOwn - 0.2} col={C.cyan} />
      <Stamp x={960} y={980} text="NO LIMIT" t={t} at={tLim - 0.05} s={80} rot={-4} />
    </Bg>
  );
};
/** a flag in a steady breeze: flutter */
const Flag: ShotFC = ({ t, f }) => {
  const tF = a(19, "flutter");
  const px = 640, top = 260, Wd = 620, Hd = 360;
  const wave = (u: number, v: number) => (14 + 26 * u) * Math.sin(u * 9 - t * 7 + v * 0.6);
  const N = 24;
  const top0 = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return `${px + u * Wd} ${top + wave(u, 0)}`; });
  const bot0 = Array.from({ length: N + 1 }, (_, i) => { const u = 1 - i / N; return `${px + u * Wd} ${top + Hd + wave(u, 1)}`; });
  return (
    <Bg f={f}>
      <path d={`M${px} ${top - 30} V960`} stroke={C.white} strokeWidth="10" />
      <path d={`M${top0.join(" L")} L${bot0.join(" L")} Z`} fill="rgba(255,61,154,.35)" stroke={C.pink} strokeWidth="4" />
      {[320, 460, 600].map((y, i) => <path key={y} d={`M120 ${y} H560`} stroke={C.cyan} strokeWidth="4" strokeDasharray="30 20" strokeDashoffset={-(t * 180 + i * 20)} opacity={0.8} />)}
      <T x={120} y={720} s={30} f={MONO} c={C.cyan} ls={4} a={ko(t, a(18, "steady") - 0.1)}>A STEADY BREEZE →</T>
      <T x={1500} y={300} s={34} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, a(19, "Engineers") - 0.1)}>ENGINEERS CALL IT</T>
      <Stamp x={1500} y={460} text="FLUTTER" t={t} at={tF - 0.05} s={130} rot={-6} />
    </Bg>
  );
};
/** 1991: the paper */
const Paper: ShotFC = ({ t, f }) => {
  const t0 = P.paper, tW = a(21, "wrong");
  return (
    <Bg f={f}>
      <g opacity={ko(t, t0 + 0.1, 0.4)} transform={`translate(${300 + 50 * (1 - ko(t, t0 + 0.1, 0.6))} 170) rotate(-2)`}>
        <rect x={0} y={0} width={760} height={760} fill="#f4f1e8" stroke="#1b1f3a" strokeWidth="3" />
        <T x={40} y={60} s={20} f={MONO} c="#4a4f70" ls={3}>AMERICAN JOURNAL OF PHYSICS · 1991</T>
        <T x={40} y={140} s={50} f={BIG} c="#1b1f3a" ls={2}>RESONANCE, TACOMA NARROWS</T>
        <T x={40} y={196} s={50} f={BIG} c="#1b1f3a" ls={2}>BRIDGE FAILURE, AND UNDER-</T>
        <T x={40} y={252} s={50} f={BIG} c="#1b1f3a" ls={2}>GRADUATE PHYSICS TEXTBOOKS</T>
        <T x={40} y={310} s={24} f={MONO} c="#1b1f3a" ls={2} a={ko(t, a(20, "Yusuf") - 0.1)}>K. YUSUF BILLAH · ROBERT H. SCANLAN</T>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={40} y={370 + i * 34} width={680 - (i % 4) * 60} height={10} fill="#1b1f3a" opacity={0.16} />)}
      </g>
      <g opacity={ko(t, a(21, "message") - 0.2, 0.4)}>
        <Panel x={1150} y={330} w={640} h={360} title="ITS MESSAGE" pink />
        <T x={1180} y={440} s={44} f={BIG} c={C.white} ls={3}>{typed("MANY PHYSICS TEXTBOOKS", t, a(21, "many") - 0.1, 30)}</T>
        <T x={1180} y={500} s={44} f={BIG} c={C.white} ls={3}>{typed("TOLD THIS STORY WRONG", t, a(21, "telling") - 0.1, 30)}</T>
        <T x={1180} y={560} s={44} f={BIG} c={C.pink} ls={3}>{typed("FOR DECADES", t, a(21, "decades") - 0.2, 26)}</T>
      </g>
      <Stamp x={1470} y={820} text="WRONG" t={t} at={tW - 0.05} s={110} rot={-8} />
    </Bg>
  );
};

const COMPS: Record<string, ShotFC> = {
  card: Card, word: Word, swing: Swing, story: Story, book: Book, problem: Problem, clocks: Clocks, who: Who, did: Did, side: Side,
  tilt: Tilt, push: Push, back: Back, loop: Loop, flag: Flag, paper: Paper,
};
export const S4: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section2 n={4} comps={COMPS} frames={S4_FRAMES} t0={t0} title="THE WRONG ANSWER" />;
export const S4_LOOK = [
  1.6, a(0, "Resonance") + 0.5, a(1, "higher") + 0.4, a(2, "rhythm") + 0.3, a(2, "broke") + 0.4, a(3, "textbooks") + 0.4, a(4, "rhythm") + 0.8, a(6, "second") + 0.3,
  a(7, "match") + 0.3, a(8, "swing") + 0.3, a(9, "did") + 0.3, a(11, "wall") + 0.3, a(11, "below") + 0.3, a(12, "swirls") + 0.4, a(13, "tilt") + 0.3,
  a(14, "push") + 0.3, a(15, "perfect") + 0.3, a(16, "swing"), a(17, "limit") + 0.3, a(19, "flutter") + 0.3, a(20, "Scanlan") + 0.3, a(21, "wrong") + 0.6,
];


