// Toonprint · 002 · the episode kit: the shared blueprint kit (../../v03/ep/bp) with Toonprint chrome, a section
// runner with hard cuts for 3D beats, a 3D shot wrapper, the animated wordmark and the bridge elevation drawing.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TearIn } from "../../styles/paper-blueprint";
import { Bridge3D } from "../h3d/Bridge3D";
import { BridgeOpt } from "../h3d/bridge";
import { B, BIG, Brand, C, Chrome, Finish, MONO, ShotFC, T, TECH, drawP, easeOut, k, ko, ramp } from "../../v03/ep/bp";
import { OVER, PLAN, Sh } from "./plan";

export * from "../../v03/ep/bp";
export const BRAND002: Brand = { name: "TOONPRINT", file: "002", geo: "47.2690°N 122.5517°W" };

/* ───────── the section runner: shots from the plan; hard cuts where the plan says so, a tear otherwise ───────── */
export const Section2: React.FC<{ n: number; comps: Record<string, ShotFC>; frames: number; t0: number; title: string; chromeIn?: number; chromeOut?: number; chromeHide?: [number, number][] }> = ({
  n, comps, frames, t0, title, chromeIn = 2.0, chromeOut = 1e9, chromeHide = [],
}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const L: Sh[] = PLAN[n];
  const hide = chromeHide.reduce((m, [a, b]) => m * (1 - k(t, a, 0.25) * (1 - k(t, b, 0.25))), 1);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {L.map((s, j) => {
        const nx = L[j + 1];
        const a = Math.round(s.at * 30), b = nx ? Math.round(nx.at * 30) + (nx.cut ? 0 : OVER) : frames;
        if (f < a || f >= b) return null;
        const S = comps[s.id];
        if (!S) throw new Error(`no shot ${s.id}`);
        const p = j === 0 || s.cut ? 1 : ramp(f, a, a + OVER, easeOut);
        return (
          <TearIn key={j} p={p} world="blue" seed={j + n * 7}>
            <S t={t} f={f} />
          </TearIn>
        );
      })}
      <Finish f={f} />
      <Chrome t={t} t0={t0} ch={n} title={title} brand={BRAND002} a={k(t, chromeIn, 0.4) * (1 - k(t, chromeOut, 0.4)) * hide} />
    </AbsoluteFill>
  );
};

/* ───────── a 3D shot: the bridge world at scene time clock(t), with an optional 2D overlay ───────── */
export const shot3D = (clock: (t: number) => number, opt: BridgeOpt, Over?: ShotFC): ShotFC => {
  const S: ShotFC = ({ t, f }) => (
    <AbsoluteFill>
      <Bridge3D t={clock(t)} opt={opt} />
      {Over && <Over t={t} f={f} />}
    </AbsoluteFill>
  );
  return S;
};

/* ───────── the animated wordmark: TOON pops in letter by letter, PRINT draws as a blueprint ───────── */
export const Wordmark2: React.FC<{ x: number; y: number; s: number; t: number; at: number; tag?: boolean }> = ({ x, y, s, t, at, tag = true }) => {
  const toonL = ["T", "O", "O", "N"], rot = [-5, 3, -3, 6], dy = [0, -6, 4, -4];
  const lw = s * 0.42;
  const printX = x + lw * 4 + s * 0.06, PW = s * 1.24;
  const pr = ko(t, at + 0.45, 0.8);
  return (
    <g>
      <g stroke={B.line} fill="none" opacity=".35" strokeWidth="1.6">
        <line x1={x - 40} y1={y - s * 0.72} x2={printX + PW + 40} y2={y - s * 0.72} strokeDasharray="6 10" opacity={ko(t, at, 0.6)} />
        <line x1={x - 40} y1={y + 4} x2={printX + PW + 40} y2={y + 4} strokeDasharray="6 10" />
      </g>
      {toonL.map((L, i) => {
        const p = ramp(t, at + i * 0.08, at + i * 0.08 + 0.32);
        if (p <= 0) return null;
        const sc = p < 1 ? 0.3 + 0.7 * (1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2)) : 1;
        return (
          <g key={i} transform={`translate(${x + i * lw + lw / 2} ${y + dy[i]}) rotate(${rot[i] * (2 - p)}) scale(${sc})`}>
            <text x={7} y={9} textAnchor="middle" fontFamily={BIG} fontSize={s} fill={C.pink}>{L}</text>
            <text x={0} y={0} textAnchor="middle" fontFamily={BIG} fontSize={s} fill="#fff7e8" stroke="#241726" strokeWidth={s * 0.035} paintOrder="stroke" strokeLinejoin="round">{L}</text>
          </g>
        );
      })}
      <g opacity={Math.min(1, pr * 3)} style={{ clipPath: `inset(0 ${(1 - pr) * 100}% 0 0)` }}>
        <text x={printX} y={y} fontFamily={BIG} fontSize={s} fill="rgba(184,194,255,.08)" stroke={B.line} strokeWidth={s * 0.012} letterSpacing={s * 0.02}>PRINT</text>
      </g>
      <g stroke={B.line} strokeWidth="1.6" opacity={0.6 * ko(t, at + 1.0, 0.4)}>
        <line x1={printX} y1={y + s * 0.16} x2={printX + PW} y2={y + s * 0.16} />
        <line x1={printX} y1={y + s * 0.1} x2={printX} y2={y + s * 0.22} />
        <line x1={printX + PW} y1={y + s * 0.1} x2={printX + PW} y2={y + s * 0.22} />
      </g>
      {tag && (
        <g opacity={ko(t, at + 1.1, 0.4)}>
          <text x={x + 4} y={y + s * 0.42} fontFamily={TECH} fontSize={s * 0.135} fill={B.white} letterSpacing={s * 0.03}>HEISTS · DISASTERS · CRIMES</text>
          <text x={x + 4} y={y + s * 0.62} fontFamily={BIG} fontSize={s * 0.17} fill={C.pink} letterSpacing={s * 0.035}>DRAWN LAYER BY LAYER</text>
        </g>
      )}
    </g>
  );
};

/* ───────── the bridge in elevation (true scale), drawn layer by layer ───────── */
// feet: main span 2,800, side spans 1,100, deck ~200 over the water, tower tops ~440, cable low point 3 over the deck
export const EL = { cx: 960, wy: 760, s: 0.3 };
export const ex = (ft: number) => EL.cx + ft * EL.s; // station (ft from midspan) → x
export const ey = (ft: number) => EL.wy - ft * EL.s; // height over the water (ft) → y
const HM = 1400, SD = 1100, DECK = 200, TOWER = 443, LOW = 203;
/** main cable height (ft) at station x */
export const cableFt = (x: number) => {
  const ax = Math.abs(x);
  if (ax <= HM) return LOW + (TOWER - LOW) * (ax / HM) ** 2;
  const u = (ax - HM) / SD; // side span: tower top down to the anchorage at deck level, slight sag
  return TOWER + (DECK + 20 - TOWER) * u - 70 * u * (1 - u);
};
export type ElevP = { ground?: number; towers?: number; cables?: number; hangers?: number; deck?: number; dims?: number; twist?: number; tt?: number; hi?: "towers" | "cables" | "hangers" | "deck" | null; lw?: number; ink?: string };
export const Elevation: React.FC<ElevP> = ({ ground = 1, towers = 1, cables = 1, hangers = 1, deck = 1, dims = 0, twist = 0, tt = 0, hi = null, lw = 1, ink }) => {
  const col = (id: ElevP["hi"]) => (hi === id ? C.pink : ink ?? C.white);
  const LN = ink ?? C.line;
  const deckY = (x: number) => {
    const s = (x + HM) / (2 * HM);
    const w = s > 0 && s < 1 ? twist * 18 * Math.sin(2 * Math.PI * s) * Math.sin(tt) : 0;
    return ey(DECK + w);
  };
  const cab = (sgn: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = sgn * (-(HM + SD) + (i / 60) * 2 * (HM + SD));
      pts.push(`${ex(x).toFixed(1)},${ey(cableFt(x)).toFixed(1)}`);
    }
    return pts.join(" ");
  };
  const hangX: number[] = [];
  for (let x = -HM - SD + 50; x < HM + SD; x += 50) if (Math.abs(Math.abs(x) - HM) > 20) hangX.push(x);
  const dpts = Array.from({ length: 81 }, (_, i) => { const x = -(HM + SD + 150) + (i / 80) * 2 * (HM + SD + 150); return `${ex(x).toFixed(1)},${deckY(x).toFixed(1)}`; }).join(" ");
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* water + shores */}
      <g opacity={ground}>
        <path d={`M40 ${EL.wy} H1880`} stroke={LN} strokeWidth={2} {...drawP(ground)} />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${120 + i * 125} ${EL.wy + 18 + (i % 3) * 10} h${40 + (i % 2) * 22}`} stroke={LN} strokeWidth={1.4} opacity={0.35} />)}
        <path d={`M40 ${ey(150)} L${ex(-HM - SD - 220)} ${ey(170)} L${ex(-HM - SD + 120)} ${EL.wy}`} stroke={LN} strokeWidth={2} opacity={0.7} />
        <path d={`M1880 ${ey(150)} L${ex(HM + SD + 220)} ${ey(170)} L${ex(HM + SD - 120)} ${EL.wy}`} stroke={LN} strokeWidth={2} opacity={0.7} />
      </g>
      {/* towers */}
      {[-HM, HM].map((x) => (
        <g key={x} stroke={col("towers")} strokeWidth={3 * lw}>
          <path d={`M${ex(x) - 9} ${EL.wy + 8} H${ex(x) + 9}`} strokeWidth={6 * lw} opacity={towers > 0 ? 1 : 0} />
          <path d={`M${ex(x) - 4} ${EL.wy} V${ey(TOWER + 6)} M${ex(x) + 4} ${EL.wy} V${ey(TOWER + 6)}`} {...drawP(towers)} />
          <path d={`M${ex(x) - 4} ${ey(TOWER - 40)} H${ex(x) + 4} M${ex(x) - 4} ${ey(330)} H${ex(x) + 4} M${ex(x) - 4} ${ey(260)} H${ex(x) + 4}`} strokeWidth={2 * lw} opacity={ko(towers, 0.8, 0.2)} />
        </g>
      ))}
      {/* anchorages */}
      {[-1, 1].map((sg) => <rect key={sg} x={ex(sg * (HM + SD)) - 16} y={ey(DECK + 24)} width={32} height={30} stroke={LN} strokeWidth={2} opacity={towers} />)}
      {/* main cables */}
      <polyline points={cab(1)} stroke={col("cables")} strokeWidth={2.6 * lw} {...drawP(cables)} />
      {/* suspenders */}
      <g stroke={col("hangers")} strokeWidth={1.3 * lw} opacity={0.85}>
        {hangX.map((x, i) => {
          const p = ramp(hangers, i / hangX.length * 0.8, i / hangX.length * 0.8 + 0.2);
          if (p <= 0) return null;
          const y0 = ey(cableFt(x)), y1 = deckY(x);
          return <path key={i} d={`M${ex(x)} ${y0} V${y0 + (y1 - y0) * p}`} />;
        })}
      </g>
      {/* the deck: road + the 8 ft girder */}
      <polyline points={dpts} stroke={col("deck")} strokeWidth={3.4 * lw} {...drawP(deck)} />
      {/* dimensions */}
      {dims > 0 && (
        <g opacity={dims}>
          <path d={`M${ex(-HM)} ${ey(-60)} H${ex(HM)} M${ex(-HM)} ${ey(-48)} V${ey(-72)} M${ex(HM)} ${ey(-48)} V${ey(-72)}`} stroke={C.pink} strokeWidth={2} {...drawP(dims)} />
          <rect x={EL.cx - 150} y={ey(-60) - 22} width={300} height={44} fill={C.bg} stroke="none" />
          <T x={EL.cx} y={ey(-60) + 12} s={34} f={BIG} c={C.pink} anchor="middle" ls={4}>MAIN SPAN · 2,800 FT</T>
        </g>
      )}
    </g>
  );
};

/* ───────── small overlays for the 3D shots ───────── */
/** a wind gauge (mph), needle settling at v */
export const Gauge: React.FC<{ x: number; y: number; t: number; at: number; v: number; r?: number; label?: string }> = ({ x, y, t, at, v, r = 92, label = "WIND · MPH" }) => {
  const a = ko(t, at, 0.3);
  if (a <= 0) return null;
  const p = easeOut(k(t, at + 0.1, 1.2));
  const vv = v * p + Math.sin(t * 7) * 1.2 * p;
  const ang = (val: number) => Math.PI * (0.75 + 1.5 * (val / 80));
  return (
    <g opacity={a} transform={`translate(${x} ${y})`}>
      <circle r={r + 16} fill="rgba(8,11,38,.82)" stroke={C.line} strokeWidth="2" />
      {Array.from({ length: 9 }, (_, i) => {
        const g = ang(i * 10);
        return (
          <g key={i}>
            <path d={`M${Math.cos(g) * (r - 14)} ${Math.sin(g) * (r - 14)} L${Math.cos(g) * r} ${Math.sin(g) * r}`} stroke={i >= 6 ? C.pink : C.line} strokeWidth="3" />
            <T x={Math.cos(g) * (r - 34)} y={Math.sin(g) * (r - 34) + 7} s={18} f={MONO} c={C.line} anchor="middle">{String(i * 10)}</T>
          </g>
        );
      })}
      <path d={`M0 0 L${Math.cos(ang(vv)) * (r - 10)} ${Math.sin(ang(vv)) * (r - 10)}`} stroke={C.pink} strokeWidth="5" strokeLinecap="round" />
      <circle r="9" fill={C.pink} />
      <T x={0} y={r - 8} s={48} f={BIG} c={C.white} anchor="middle" ls={2}>{String(Math.round(Math.max(0, vv)))}</T>
      <T x={0} y={r + 44} s={18} f={MONO} c={C.line} anchor="middle" ls={3}>{label}</T>
    </g>
  );
};
/** a name card for a real person: no face, a role line */
export const NameCard: React.FC<{ x: number; y: number; t: number; at: number; out: number; name: string; role: string; pink?: boolean }> = ({ x, y, t, at, out, name, role, pink }) => {
  const a = k(t, at, 0.25) * (1 - k(t, out, 0.3));
  if (a <= 0) return null;
  const w = Math.max(name.length * 27, role.length * 12.5) + 60;
  return (
    <g opacity={a} transform={`translate(${x - 30 * (1 - easeOut(k(t, at, 0.35)))} ${y})`}>
      <rect x={0} y={-64} width={w} height={104} fill="rgba(8,11,38,.86)" stroke={pink ? C.pink : C.line} strokeWidth="2" />
      <rect x={0} y={-64} width={8} height={104} fill={C.pink} />
      <T x={26} y={-10} s={52} f={BIG} c={C.white} ls={2}>{name}</T>
      <T x={28} y={24} s={21} c={C.line} ls={2}>{role}</T>
    </g>
  );
};
/** a caption over a 3D shot: text on a dark backing so it reads over sky or water */
export const Cap: React.FC<{ x: number; y: number; s?: number; t: number; at: number; out?: number; pink?: boolean; children: string }> = ({ x, y, s = 54, t, at, out = 1e9, pink, children }) => {
  const a = k(t, at, 0.25) * (1 - k(t, out, 0.25));
  if (a <= 0) return null;
  const w = children.length * s * 0.43 + 56;
  return (
    <g opacity={a} transform={`translate(0 ${10 * (1 - easeOut(k(t, at, 0.3)))})`}>
      <rect x={x - w / 2} y={y - s * 0.95} width={w} height={s * 1.35} rx={8} fill="rgba(8,11,38,.78)" stroke={pink ? C.pink : C.line} strokeWidth="2" />
      <T x={x} y={y} s={s} f={BIG} c={pink ? C.pink : C.white} anchor="middle" ls={4}>{children}</T>
    </g>
  );
};
