// Toonprint · 002 · chapter 1 · THE CHEAP BRIDGE — the Narrows map, Eldridge's deep truss ($11M), Moisseiff's theory and
// his 8 ft solid girder, approval (3D opening day), then the bridge drawn layer by layer and the three layers of the problem.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { DY } from "../h3d/bridge";
import { W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, ChapterCard, Chip, Elevation, HudSvg, MONO, NameCard, Panel, Section2, ShotFC, Stamp, T, Tag,
  cableFt, clamp, drawP, easeOut, ex, ey, k, kb, ko, mixv, num, shot3D, typed, win,
} from "./tp";

const Wt = W[1];
const a = Wt.at;
const P = Object.fromEntries(PLAN[1].map((s) => [s.id, s.at]));
export const S1_FRAMES = Math.round(Wt.END * 30);
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];
const ABS = { position: "absolute" as const, left: 0, top: 0 };

/** a smooth path through points (Catmull-Rom → cubic Bézier) */
const smooth = (pts: [number, number][]) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
};
/** a map pin that drops in */
const Pin: React.FC<{ x: number; y: number; t: number; at: number; big: string; small: string; left?: boolean }> = ({ x, y, t, at, big, small, left }) => {
  const p = kb(t, at, 0.4);
  if (p <= 0) return null;
  const w = Math.max(big.length * 19, small.length * 11.5) + 36;
  const bx = left ? x - 34 - w : x + 34;
  return (
    <g opacity={Math.min(1, p * 2)}>
      <g transform={`translate(${x} ${y - 40 * (1 - p)})`}>
        <path d="M0 0 C-8 -16 -22 -26 -22 -42 A22 22 0 1 1 22 -42 C22 -26 8 -16 0 0 Z" fill={C.pink} stroke="#fff" strokeWidth="2.5" />
        <circle cy={-42} r={8} fill={C.bg} />
      </g>
      <g opacity={ko(t, at + 0.2, 0.3)}>
        <rect x={bx} y={y - 84} width={w} height={70} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="1.8" />
        <T x={bx + 16} y={y - 50} s={34} f={BIG} c={C.white} ls={2}>{big}</T>
        <T x={bx + 17} y={y - 24} s={17} f={MONO} c={C.line} ls={2}>{small}</T>
      </g>
    </g>
  );
};
/** a truss strip in elevation: top chord at y, depth d, from x0 to x1, drawn to p */
const Truss: React.FC<{ x0: number; x1: number; y: number; d: number; p: number; col?: string; bay?: number }> = ({ x0, x1, y, d, p, col = C.white, bay = 60 }) => {
  const n = Math.round((x1 - x0) / bay);
  const b = (x1 - x0) / n;
  const segs: string[] = [];
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * b, xb = xa + b;
    segs.push(`M${xa} ${y} V${y + d}`, i % 2 ? `M${xa} ${y} L${xb} ${y + d}` : `M${xa} ${y + d} L${xb} ${y}`);
  }
  segs.push(`M${x1} ${y} V${y + d}`);
  return (
    <g stroke={col} fill="none" strokeLinecap="round">
      <path d={`M${x0} ${y} H${x1} M${x0} ${y + d} H${x1}`} strokeWidth="4" {...drawP(p)} />
      <path d={segs.join(" ")} strokeWidth="2" opacity={0.85} {...drawP(clamp(p * 1.15 - 0.15))} />
    </g>
  );
};
/** a vertical dimension with a label */
const DimV: React.FC<{ x: number; y0: number; y1: number; label: string; a: number; col?: string; s?: number }> = ({ x, y0, y1, label, a, col = C.pink, s = 40 }) =>
  a <= 0 ? null : (
    <g opacity={a} stroke={col} strokeWidth="2.5">
      <path d={`M${x} ${y0} V${y1} M${x - 12} ${y0} H${x + 12} M${x - 12} ${y1} H${x + 12}`} {...drawP(a)} />
      <T x={x + 22} y={(y0 + y1) / 2 + s * 0.35} s={s} f={BIG} c={col} ls={2}>{label}</T>
    </g>
  );
const Tick: React.FC<{ x: number; y: number; t: number; at: number; text: string; pink?: boolean }> = ({ x, y, t, at, text, pink }) => {
  const p = ko(t, at, 0.3);
  if (p <= 0) return null;
  const col = pink ? C.pink : C.white;
  return (
    <g opacity={p} transform={`translate(0 ${14 * (1 - p)})`}>
      <path d={`M${x - 30} ${y - 18} l14 16 l28 -34`} stroke={col} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" {...drawP(ko(t, at + 0.1, 0.3))} />
      <T x={x + 24} y={y} s={52} f={BIG} c={col} ls={3} glow={pink}>{text}</T>
    </g>
  );
};

/* ───────── 2D shots ───────── */
const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={1} title="THE CHEAP BRIDGE" sub="PUGET SOUND · THE 1930s" />;

// the Narrows: west shore (Gig Harbor side) and east shore (Tacoma side), sampled at the same heights
const MY = [0, 150, 300, 440, 540, 650, 790, 930, 1080];
const WX = [640, 700, 760, 810, 825, 805, 760, 700, 650];
const EX = [1240, 1170, 1110, 1095, 1095, 1115, 1170, 1240, 1290];
const atY = (xs: number[], y: number) => {
  for (let i = 0; i < MY.length - 1; i++) if (y <= MY[i + 1]) return xs[i] + ((xs[i + 1] - xs[i]) * (y - MY[i])) / (MY[i + 1] - MY[i]);
  return xs[xs.length - 1];
};
const MapShot: ShotFC = ({ t, f }) => {
  const t0 = P.map;
  const z = mixv(t, t0, P.eld, 1.0, 1.07);
  const shoreW = smooth(MY.map((y, i) => [WX[i], y]));
  const shoreE = smooth(MY.map((y, i) => [EX[i], y]));
  const dr = ko(t, t0 + 0.1, 1.2);
  const tTide = a(0, "tides"), tFerry = a(1, "ferry"), tNavy = a(2, "Navy"), tArmy = a(2, "Army"), tMil = a(2, "military"), tBr = a(2, "bridge");
  const fy = 720, fx0 = atY(WX, fy) - 10, fx1 = atY(EX, fy) + 10;
  const fu = 0.5 - 0.5 * Math.cos((t - tFerry) * 0.9);
  const ferryX = fx0 + 40 + (fx1 - fx0 - 80) * fu, ferryY = fy + 26 * Math.sin(Math.PI * fu);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g transform={`translate(960 540) scale(${z}) translate(-960 -540)`}>
          {/* land */}
          <g opacity={dr}>
            <path d={`M0 0 L${WX[0]} 0 ${shoreW.slice(shoreW.indexOf("C"))} L0 1080 Z`} fill="rgba(184,194,255,.07)" />
            <path d={`M1920 0 L${EX[0]} 0 ${shoreE.slice(shoreE.indexOf("C"))} L1920 1080 Z`} fill="rgba(184,194,255,.07)" />
            {[-60, -130, -220].map((d, i) => <path key={`w${i}`} d={shoreW} transform={`translate(${d} 0)`} stroke={C.line} strokeWidth="1.3" fill="none" opacity={0.28 - i * 0.07} />)}
            {[60, 130, 220].map((d, i) => <path key={`e${i}`} d={shoreE} transform={`translate(${d} 0)`} stroke={C.line} strokeWidth="1.3" fill="none" opacity={0.28 - i * 0.07} />)}
          </g>
          <path d={shoreW} stroke={C.white} strokeWidth="3.5" fill="none" {...drawP(dr)} />
          <path d={shoreE} stroke={C.white} strokeWidth="3.5" fill="none" {...drawP(dr)} />
          {/* tidal currents: flowing dashes down the channel */}
          <g opacity={ko(t, tTide - 0.1, 0.5)}>
            {[-70, 0, 70].map((o, i) => {
              const pts = MY.map((y, j) => [(WX[j] + EX[j]) / 2 + o * ((EX[j] - WX[j]) / 280), y] as [number, number]);
              return <path key={i} d={smooth(pts)} stroke={C.cyan} strokeWidth="3" fill="none" strokeDasharray="34 26" strokeDashoffset={-(t - tTide) * (90 + i * 14)} opacity={0.75} />;
            })}
            {[230, 860].map((y) => (
              <path key={y} d={`M${atY(WX, y) / 2 + atY(EX, y) / 2 - 16} ${y - 14} l16 18 l16 -18`} stroke={C.cyan} strokeWidth="4" fill="none" transform={`translate(0 ${((t * 60) % 40) - 20})`} />
            ))}
            <T x={(atY(WX, 860) + atY(EX, 860)) / 2} y={1010} s={30} f={BIG} c={C.cyan} anchor="middle" ls={4}>STRONG TIDES</T>
          </g>
          {/* names */}
          <T x={960} y={110} s={22} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, a(0, "Puget") - 0.1)}>PUGET SOUND ↑</T>
          <T x={958} y={320} s={52} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, a(0, "Narrows") - 0.1)}>THE NARROWS</T>
          <T x={330} y={560} s={30} f={BIG} c={C.line} anchor="middle" ls={5} a={ko(t, t0 + 0.8)}>GIG HARBOR SIDE</T>
          <g opacity={ko(t, t0 + 0.9)}>
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={1440 + (i % 4) * 38} y={560 + Math.floor(i / 4) * 34} width={26} height={22} fill="none" stroke={C.line} strokeWidth="1.5" opacity={0.6} />)}
            <T x={1515} y={540} s={44} f={BIG} c={C.white} anchor="middle" ls={5}>TACOMA</T>
          </g>
          {/* about a mile */}
          <g opacity={ko(t, a(0, "mile") - 0.1)} stroke={C.pink} strokeWidth="3">
            <path d={`M${WX[4] + 8} 540 H${EX[4] - 8} M${WX[4] + 8} 524 V556 M${EX[4] - 8} 524 V556`} {...drawP(ko(t, a(0, "mile") - 0.1, 0.4))} />
            <rect x={888} y={556} width={144} height={42} fill={C.bg} stroke="none" />
            <T x={960} y={589} s={34} f={BIG} c={C.pink} anchor="middle" ls={3}>≈ 1 MILE</T>
          </g>
          {/* the ferry */}
          <g opacity={ko(t, tFerry - 0.2, 0.4) * (1 - k(t, tBr, 0.4) * 0.6)}>
            <path d={`M${fx0} ${fy} Q960 ${fy + 52} ${fx1} ${fy}`} stroke={C.white} strokeWidth="2.5" fill="none" strokeDasharray="12 10" />
            <rect x={fx0 - 22} y={fy - 8} width={26} height={16} fill={C.line} />
            <rect x={fx1 - 4} y={fy - 8} width={26} height={16} fill={C.line} />
            <g transform={`translate(${ferryX} ${ferryY})`}>
              <path d="M-34 -4 H34 L26 10 H-26 Z" fill={C.white} />
              <rect x={-16} y={-18} width={30} height={14} fill={C.white} />
              <rect x={2} y={-28} width={7} height={10} fill={C.pink} />
            </g>
            <T x={fx1 + 46} y={fy + 64} s={22} f={MONO} c={C.white} ls={3}>FERRY · THE ONLY WAY ACROSS</T>
          </g>
          <Pin x={360} y={340} t={t} at={tNavy - 0.1} big="NAVY YARD" small="BREMERTON · SHIPYARD" />
          <Pin x={1560} y={900} t={t} at={tArmy - 0.1} big="ARMY BASES" small="FORT LEWIS · McCHORD" left />
          {/* the military wanted a link: the bridge line across the narrowest point */}
          <g opacity={ko(t, tMil - 0.1, 0.3)}>
            <path d={`M360 340 C540 380 700 520 ${WX[4]} 540 M${EX[4]} 540 C1300 560 1450 760 1560 900`} stroke={C.pink} strokeWidth="3" fill="none" strokeDasharray="10 9" strokeDashoffset={-t * 30} />
            <path d={`M${WX[4] - 6} 540 H${EX[4] + 6}`} stroke={C.pink} strokeWidth="9" opacity={ko(t, tBr - 0.15, 0.3)} {...drawP(ko(t, tBr - 0.15, 0.45))} filter="url(#softGlow)" />
          </g>
        </g>
      </svg>
      <HudSvg>
        <g opacity={win(t, a(1, "1930s") - 0.15, a(2) - 0.2)} transform="translate(90 170)">
          <rect x={0} y={-56} width={230} height={76} fill="rgba(8,11,38,.84)" stroke={C.line} strokeWidth="2" />
          <rect x={0} y={-56} width={8} height={76} fill={C.pink} />
          <T x={28} y={6} s={60} f={BIG} c={C.white} ls={3}>1930s</T>
        </g>
        <Stamp x={960} y={430} text="THEY WANTED A BRIDGE" t={t} at={tMil + 0.35} s={54} rot={-4} />
        {/* compass + scale */}
        <g transform="translate(120 950)" opacity={ko(t, t0 + 0.6)}>
          <circle r={38} fill="none" stroke={C.line} strokeWidth="2" />
          <path d="M0 -48 L10 0 L0 10 L-10 0 Z" fill={C.pink} />
          <T x={0} y={-56} s={22} f={BIG} c={C.white} anchor="middle">N</T>
        </g>
      </HudSvg>
    </AbsoluteFill>
  );
};

/** Eldridge's design: a classic suspension bridge over a 25 ft deep truss; $11 million */
const ELDX0 = 200, ELDX1 = 1720, ROADY = 470, PX = 6; // 6 px per foot of depth
const eldCable = (x: number) => 440 - ((x - 960) / 760) ** 2 * 290;
const Eld: ShotFC = ({ t, f }) => {
  const t0 = P.eld, tDrew = a(3, "drew"), tTruss = a(4, "truss");
  const cab = ko(t, tDrew - 0.2, 1.1), road = ko(t, a(4, "bridge") - 0.2, 0.6), tr = ko(t, tTruss - 0.15, 1.0);
  const tCost = a(5, "11");
  const money = 11e6 * easeOut(clamp((t - tCost + 0.1) / 0.7));
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={420} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        {/* title block of the drawing sheet */}
        <g opacity={ko(t, t0 + 0.2) * (1 - k(t, a(5) - 0.4, 0.3))} transform="translate(710 930)">
          <rect x={0} y={0} width={500} height={92} fill="rgba(8,11,38,.8)" stroke={C.line} strokeWidth="2" />
          <path d="M0 46 H500 M300 0 V92" stroke={C.line} strokeWidth="1.2" opacity={0.6} />
          <T x={16} y={34} s={26} f={BIG} c={C.white} ls={3}>PLAN A · STATE DESIGN</T>
          <T x={16} y={78} s={17} f={MONO} c={C.line} ls={2}>{typed("DRAWN: C. ELDRIDGE", t, t0 + 0.6, 30)}</T>
          <T x={316} y={34} s={17} f={MONO} c={C.line} ls={2}>SHEET 1 / 1</T>
          <T x={316} y={78} s={17} f={MONO} c={C.line} ls={2}>NOT TO SCALE</T>
        </g>
        {/* towers, cable, suspenders */}
        <g stroke={C.white} fill="none" strokeLinecap="round">
          {[ELDX0, ELDX1].map((x) => <path key={x} d={`M${x - 8} 760 V140 M${x + 8} 760 V140 M${x - 8} 200 H${x + 8} M${x - 8} 330 H${x + 8}`} strokeWidth="3.5" {...drawP(cab)} />)}
          <path d={Array.from({ length: 41 }, (_, i) => { const x = ELDX0 + (i / 40) * (ELDX1 - ELDX0); return `${i ? "L" : "M"}${x.toFixed(1)} ${eldCable(x).toFixed(1)}`; }).join(" ")} strokeWidth="3.5" {...drawP(cab)} />
          {Array.from({ length: 24 }, (_, i) => {
            const x = ELDX0 + 60 + i * 60;
            const p = clamp((road - i / 30) * 2);
            return p > 0 ? <path key={i} d={`M${x} ${eldCable(x)} V${eldCable(x) + (ROADY - eldCable(x)) * p}`} strokeWidth="1.6" opacity={0.75} /> : null;
          })}
          <path d={`M60 ${ROADY} H1860`} strokeWidth="5" {...drawP(road)} />
          <path d="M60 760 H1860" stroke={C.line} strokeWidth="2" opacity={0.6} {...drawP(cab)} />
        </g>
        <Truss x0={ELDX0 + 20} x1={ELDX1 - 20} y={ROADY} d={25 * PX} p={tr} col={C.cyan} />
        <DimV x={1790} y0={ROADY} y1={ROADY + 25 * PX} label="25 FT" a={ko(t, a(4, "25") - 0.1, 0.35)} />
        <Tag x={700} y={ROADY + 75} tx={560} ty={ROADY + 250} text="STEEL TRUSS · UNDER THE ROAD" a={ko(t, tTruss + 0.2, 0.35)} />
        {/* the estimate */}
        <g opacity={ko(t, tCost - 0.3, 0.3)}>
          <Panel x={1180} y={760} w={640} h={180} title="COST ESTIMATE" />
          <T x={1500} y={890} s={96} f={BIG} c={C.white} anchor="middle" ls={4}>{`$${num(money)}`}</T>
        </g>
      </svg>
      <HudSvg>
        <T x={960} y={160} s={58} f={BIG} c={C.white} anchor="middle" ls={4} a={win(t, a(4) - 0.1, 1e9)} glow>A CLASSIC SUSPENSION BRIDGE</T>
        <NameCard x={90} y={930} t={t} at={a(3, "Clark") - 0.15} out={a(5) - 0.2} name="CLARK ELDRIDGE" role="STATE BRIDGE ENGINEER · WASHINGTON" />
        <Stamp x={1340} y={660} text="TOO EXPENSIVE" t={t} at={a(5, "Too") - 0.05} s={66} rot={-6} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** Moisseiff: the famous consultant, his Golden Gate credit and the new theory that says the deep truss isn't needed */
const Moi: ShotFC = ({ t, f }) => {
  const t0 = P.moi, tLeon = a(6, "Leon"), tGG = a(6, "Golden"), tTh = a(7), tTr = a(7, "truss"), tNo = a(7, "needed");
  const arc = ko(t, t0 + 0.3, 1.0) * (1 - k(t, tGG - 0.25, 0.3));
  const plane = easeOut(clamp((t - t0 - 0.5) / 1.6));
  const ax = (u: number) => 1300 - 900 * u, ay = (u: number) => 420 - 190 * Math.sin(Math.PI * u);
  // a Golden Gate-type tower: two legs, stepped portals
  const gx = 1520;
  return (
    <AbsoluteFill>
      <BlueBG cx={1100} cy={420} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        {/* New York → Tacoma */}
        <g opacity={arc}>
          <path d={Array.from({ length: 31 }, (_, i) => `${i ? "L" : "M"}${ax((plane * i) / 30).toFixed(1)} ${ay((plane * i) / 30).toFixed(1)}`).join(" ")} stroke={C.pink} strokeWidth="3" fill="none" strokeDasharray="12 10" />
          <circle cx={ax(0)} cy={ay(0)} r={10} fill={C.white} />
          <circle cx={ax(1)} cy={ay(1)} r={10} fill={C.pink} />
          <T x={ax(0)} y={ay(0) + 52} s={40} f={BIG} c={C.white} anchor="middle" ls={3}>NEW YORK</T>
          <T x={ax(1)} y={ay(1) + 52} s={40} f={BIG} c={C.pink} anchor="middle" ls={3}>TACOMA</T>
          <circle cx={ax(plane)} cy={ay(plane)} r={7} fill={C.white} filter="url(#softGlow)" />
        </g>
        {/* the Golden Gate tower */}
        <g opacity={ko(t, tGG - 0.2, 0.4) * (1 - k(t, tTh - 0.3, 0.4) * 0.55)} stroke={C.white} fill="none" strokeLinecap="round">
          <path d={`M${gx - 90} 820 L${gx - 76} 230 M${gx + 90} 820 L${gx + 76} 230`} strokeWidth="4" {...drawP(ko(t, tGG - 0.2, 0.8))} />
          {[300, 420, 540, 660].map((y, i) => (
            <path key={y} d={`M${gx - 86 + i * -3} ${y + 40} V${y} H${gx + 86 - i * -3} V${y + 40} M${gx - 60} ${y + 40} Q${gx} ${y + 10} ${gx + 60} ${y + 40}`} strokeWidth="2.5" opacity={ko(t, tGG + i * 0.08, 0.3)} />
          ))}
          <path d={`M${gx - 76} 236 Q${gx - 400} 560 ${gx - 760} 640 M${gx + 76} 236 Q${gx + 260} 420 ${gx + 420} 520`} strokeWidth="3" {...drawP(ko(t, tGG + 0.2, 0.8))} />
          <path d={`M${gx - 360} 760 H${gx + 420}`} strokeWidth="4" opacity={0.8} {...drawP(ko(t, tGG + 0.3, 0.6))} />
          <T x={gx} y={880} s={40} f={BIG} c={C.white} anchor="middle" ls={4}>GOLDEN GATE BRIDGE</T>
          <T x={gx} y={914} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>HE HELPED DESIGN IT</T>
        </g>
        {/* the new theory */}
        <g opacity={ko(t, tTh - 0.2, 0.35)}>
          <Panel x={120} y={240} w={900} h={560} title="THE NEW THEORY" pink />
          <T x={160} y={350} s={46} f={BIG} c={C.white} ls={3}>{typed("THE HEAVY MAIN CABLES CARRY THE LOAD", t, tTh, 40)}</T>
          <T x={160} y={420} s={46} f={BIG} c={C.white} ls={3}>{typed("SO THE DECK CAN BE LIGHT AND SLENDER", t, tTh + 0.9, 40)}</T>
          <Truss x0={210} x1={930} y={520} d={150} p={ko(t, tTr - 0.25, 0.6)} col={C.cyan} />
          <T x={210} y={720} s={22} f={MONO} c={C.cyan} ls={3} a={ko(t, tTr)}>THE DEEP TRUSS</T>
          <g stroke={C.pink} strokeWidth="12" strokeLinecap="round" opacity={ko(t, tNo - 0.15, 0.2)}>
            <path d="M260 500 L880 690" {...drawP(ko(t, tNo - 0.15, 0.25))} />
            <path d="M880 500 L260 690" {...drawP(ko(t, tNo - 0.02, 0.25))} />
          </g>
        </g>
      </svg>
      <HudSvg>
        <NameCard x={90} y={960} t={t} at={tLeon - 0.15} out={1e9} name="LEON MOISSEIFF" role="CONSULTING ENGINEER · NEW YORK" pink />
        <Stamp x={760} y={610} text="NOT NEEDED" t={t} at={tNo + 0.1} s={62} rot={-7} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** plan A vs plan B: the 25 ft truss and the 8 ft solid girder, drawn to the same scale; why it won */
const Girder: ShotFC = ({ t, f }) => {
  const t0 = P.girder, tSol = a(8, "solid"), tEight = a(8, "8");
  const X0 = 300, X1 = 1600;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={480} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g opacity={ko(t, t0, 0.3)}>
          <T x={X0} y={200} s={34} f={BIG} c={C.line} ls={4}>PLAN A · ELDRIDGE</T>
          <path d={`M${X0 - 60} 240 H${X1 + 60}`} stroke={C.white} strokeWidth="5" />
          <Truss x0={X0} x1={X1} y={240} d={25 * PX} p={1} col={C.cyan} />
          <DimV x={X1 + 90} y0={240} y1={240 + 25 * PX} label="25 FT" a={1} col={C.cyan} />
        </g>
        <g opacity={ko(t, tSol - 0.2, 0.3)}>
          <T x={X0} y={560} s={34} f={BIG} c={C.pink} ls={4}>PLAN B · MOISSEIFF</T>
          <path d={`M${X0 - 60} 600 H${X1 + 60}`} stroke={C.white} strokeWidth="5" {...drawP(ko(t, tSol - 0.2, 0.5))} />
          <rect x={X0} y={600} width={(X1 - X0) * ko(t, tSol, 0.7)} height={8 * PX} fill="rgba(255,61,154,.28)" stroke={C.pink} strokeWidth="3" />
          <T x={X0 + 20} y={600 + 8 * PX - 13} s={20} f={MONO} c={C.white} ls={4} a={ko(t, tSol + 0.5)}>SOLID STEEL GIRDER · NO HOLES</T>
          <DimV x={X1 + 90} y0={600} y1={600 + 8 * PX} label="8 FT" a={ko(t, tEight - 0.1, 0.3)} />
        </g>
      </svg>
      <HudSvg>
        <Tick x={300} y={860} t={t} at={a(9) - 0.05} text="LIGHTER" />
        <Tick x={760} y={860} t={t} at={a(9, "More") - 0.05} text="MORE ELEGANT" />
        <Tick x={1320} y={860} t={t} at={a(9, "millions") - 0.05} text="MILLIONS CHEAPER" pink />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── 3D: approved → opening day, July 1940 ───────── */
const Open = shot3D((t) => t - P.open, {
  cue: { cars: 1, vA: 0.05, vN: 2, wind: 0 }, drift: 0, shake: 0.0015,
  keys: [K(0, [-720, 64, -200], [-80, DY + 8, 0], 36), K(4, [-650, 56, -165], [-40, DY + 6, 0], 36)],
}, ({ t }) => (
  <HudSvg>
    <Stamp x={1450} y={300} text="APPROVED" t={t} at={a(10, "approved") - 0.05} s={88} rot={-8} />
    <Chip t={t} at={a(11) - 0.3} out={1e9} big="JULY 1, 1940" small="OPENING DAY" smallAt={a(11) + 0.2} />
  </HudSvg>
));

/* ───────── the bridge, drawn layer by layer (Elevation, scaled up 1.6×) ───────── */
const SC = 1.6, BY = 700;
const sx = (ft: number) => 960 + (ex(ft) - 960) * SC;
const sy = (ft: number) => BY + (ey(ft) - 760) * SC;
const Build: ShotFC = ({ t, f }) => {
  const t0 = P.build;
  const tTow = a(12), tCab = a(12, "Two", 1), tSus = a(13), tRoad = a(13, "road"), tSpan = a(14), tWide = a(15), tL1 = a(16, "first");
  const hi = t < tCab ? "towers" : t < tSus ? "cables" : t < tRoad ? "hangers" : t < tSpan ? "deck" : null;
  const fade = 1 - 0.55 * k(t, tWide - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={560} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g transform={`translate(960 ${BY}) scale(${SC}) translate(-960 -760)`} opacity={fade}>
          <Elevation ground={ko(t, t0 + 0.05, 0.8)} towers={ko(t, tTow - 0.1, 0.9)} cables={ko(t, tCab - 0.1, 1.0)} hangers={k(t, tSus + 0.2, 1.8)} deck={ko(t, tSus - 0.15, 0.6)}
            dims={ko(t, tSpan - 0.1, 0.5)} hi={hi} lw={0.7} />
        </g>
        <g opacity={fade}>
          <Tag x={sx(-1400)} y={sy(395)} tx={430} ty={380} text="STEEL TOWER" a={win(t, tTow + 0.2, tWide, 0.3)} pink={hi === "towers"} />
          <Tag x={sx(-760)} y={sy(cableFt(-760))} tx={700} ty={470} text="MAIN CABLE" a={win(t, tCab + 0.2, tWide, 0.3)} pink={hi === "cables"} />
          <Tag x={sx(1000)} y={(sy(cableFt(1000)) + sy(200)) / 2} tx={1480} ty={430} text="SUSPENDERS" a={win(t, a(13, "suspenders") - 0.1, tWide, 0.3)} pink={hi === "hangers"} />
          <Tag x={sx(-300)} y={sy(200)} tx={560} ty={830} text="ROAD DECK" a={win(t, tRoad - 0.1, tWide, 0.3)} pink={hi === "deck"} />
        </g>
        {/* the road itself: a section, 39 ft, two lanes, the 8 ft plate girders at its edges */}
        <g opacity={ko(t, tWide - 0.2, 0.35)} transform="translate(960 360)">
          <rect x={-420} y={-200} width={840} height={360} fill="rgba(8,11,38,.9)" stroke={C.pink} strokeWidth="2" />
          <T x={-400} y={-166} s={20} f={MONO} c={C.pink} ls={4}>SECTION · THE ROAD ITSELF</T>
          <rect x={-195} y={-8} width={390} height={12} fill={C.white} />
          <rect x={-201} y={-24} width={12} height={80} fill="rgba(255,61,154,.4)" stroke={C.pink} strokeWidth="2" />
          <rect x={189} y={-24} width={12} height={80} fill="rgba(255,61,154,.4)" stroke={C.pink} strokeWidth="2" />
          <path d="M0 -8 V-30" stroke={C.amber} strokeWidth="3" strokeDasharray="6 5" />
          {[-90, 90].map((x, i) => (
            <g key={x} transform={`translate(${x} -8)`} opacity={ko(t, a(15, "lanes") - 0.2 + i * 0.12, 0.3)}>
              <rect x={-38} y={-50} width={76} height={34} rx={8} fill="none" stroke={C.white} strokeWidth="3" />
              <rect x={-28} y={-72} width={56} height={26} rx={10} fill="none" stroke={C.white} strokeWidth="3" />
              <circle cx={-24} cy={-10} r={9} fill={C.white} />
              <circle cx={24} cy={-10} r={9} fill={C.white} />
            </g>
          ))}
          <path d="M-195 100 H195 M-195 88 V112 M195 88 V112" stroke={C.pink} strokeWidth="3" {...drawP(ko(t, a(15, "39") - 0.1, 0.4))} />
          <T x={0} y={146} s={44} f={BIG} c={C.pink} anchor="middle" ls={3} a={ko(t, a(15, "39") - 0.1)}>39 FT · TWO LANES</T>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={960} y={960} text="LAYER 1" t={t} at={tL1 - 0.05} s={70} rot={-4} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** layer 1, width: the deck in plan view at true proportion, next to the Golden Gate's */
const Width: ShotFC = ({ t, f }) => {
  const t0 = P.width, X0 = 140, X1 = 1780, L = X1 - X0;
  const dr = ko(t, t0 + 0.1, 0.9);
  const tGG = a(17, "Nothing");
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={480} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <T x={960} y={170} s={70} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, t0)} glow>LAYER 1 · WIDTH</T>
        <T x={X0} y={330} s={24} f={MONO} c={C.line} ls={4} a={ko(t, t0 + 0.3)}>TACOMA NARROWS · SEEN FROM ABOVE · TRUE PROPORTION</T>
        <rect x={X0} y={360} width={L * dr} height={L / 72} fill="rgba(255,61,154,.35)" stroke={C.pink} strokeWidth="2.5" />
        <path d={`M${X0} 420 H${X1} M${X0} 408 V432 M${X1} 408 V432`} stroke={C.line} strokeWidth="2" opacity={ko(t, t0 + 0.8)} />
        <T x={960} y={462} s={34} f={BIG} c={C.line} anchor="middle" ls={3} a={ko(t, t0 + 0.8)}>2,800 FT LONG · 39 FT WIDE</T>
        <T x={960} y={640} s={150} f={BIG} c={C.pink} anchor="middle" ls={8} a={ko(t, a(17, "72") - 0.1, 0.3)} glow>1 : 72</T>
        <g opacity={ko(t, tGG - 0.2, 0.4)}>
          <T x={X0} y={760} s={24} f={MONO} c={C.line} ls={4}>GOLDEN GATE · 4,200 FT × 90 FT</T>
          <rect x={X0} y={790} width={L * ko(t, tGG - 0.1, 0.7)} height={L / 47} fill="rgba(184,194,255,.18)" stroke={C.line} strokeWidth="2" />
          <T x={X1} y={884} s={44} f={BIG} c={C.white} anchor="end" ls={4}>1 : 47</T>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={1490} y={540} text="NEVER BUILT BEFORE" t={t} at={a(17, "built") - 0.1} s={46} rot={-5} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** layer 2, depth: the 8 ft girder against its 2,800 ft span, with a magnifier */
const Depth: ShotFC = ({ t, f }) => {
  const t0 = P.depth, X0 = 140, X1 = 1780, L = X1 - X0;
  const dr = ko(t, t0 + 0.1, 0.9), mag = ko(t, a(18, "8") - 0.2, 0.4), tR = a(18, "One");
  const mx = 960, my = 440;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={480} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <T x={960} y={170} s={70} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, t0)} glow>LAYER 2 · DEPTH</T>
        <T x={X0} y={300} s={24} f={MONO} c={C.line} ls={4} a={ko(t, t0 + 0.3)}>THE GIRDER · SEEN FROM THE SIDE · TRUE PROPORTION</T>
        <rect x={X0} y={my - L / 700} width={L * dr} height={L / 350} fill={C.pink} />
        <T x={X0} y={my + 54} s={30} f={BIG} c={C.line} ls={3} a={ko(t, a(18, "span") - 0.1)}>SPAN 2,800 FT</T>
        {mag > 0 && (
          <g opacity={mag}>
            <path d={`M${mx} ${my} L${mx + 120 * mag} ${my - 30 * mag}`} stroke={C.line} strokeWidth="2" />
            <circle cx={mx + 260} cy={my - 70} r={130 * mag} fill="rgba(8,11,38,.94)" stroke={C.white} strokeWidth="4" />
            <rect x={mx + 160} y={my - 110} width={200} height={80} fill="rgba(255,61,154,.35)" stroke={C.pink} strokeWidth="3" opacity={mag} />
            <path d={`M${mx + 375} ${my - 110} V${my - 30}`} stroke={C.white} strokeWidth="2.5" />
            <T x={mx + 260} y={my - 136} s={34} f={BIG} c={C.white} anchor="middle" ls={3}>8 FT</T>
          </g>
        )}
        <T x={960} y={700} s={150} f={BIG} c={C.pink} anchor="middle" ls={8} a={ko(t, tR - 0.1, 0.3)} glow>1 : 350</T>
        <g opacity={ko(t, tR + 0.4, 0.4)}>
          <T x={X0} y={820} s={24} f={MONO} c={C.line} ls={4}>GOLDEN GATE · 25 FT TRUSS FOR 4,200 FT</T>
          <rect x={X0} y={846} width={L} height={L / 168} fill={C.line} opacity={0.6} />
          <T x={X1} y={900} s={44} f={BIG} c={C.white} anchor="end" ls={4}>1 : 168</T>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={1500} y={300} text="LAYER 2" t={t} at={a(18, "second") - 0.1} s={52} rot={6} out={a(18, "8") - 0.3} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** layer 3, the shape: the wind goes straight through a truss; a solid plate is a wall */
const Solid: ShotFC = ({ t, f }) => {
  const tSol = a(19, "solid"), tTr = a(20), tBl = a(20, "blows"), tWall = a(21, "wall"), tOv = a(21, "wind");
  const L = { x: 110, y: 270, w: 820, h: 560 }, R = { x: 990, y: 270, w: 820, h: 560 };
  const lc = L.x + L.w / 2, rc = R.x + R.w / 2, cy = 560;
  // truss section: deck slab + two lattice sides with gaps the streaks pass through
  const trussA = ko(t, tTr - 0.2, 0.4), plateA = ko(t, tSol - 0.2, 0.4);
  const flowL = ko(t, tBl - 0.2, 0.4), flowR = ko(t, tOv - 0.2, 0.4);
  const ys = [455, 505, 555, 605, 655];
  const rys = Array.from({ length: 11 }, (_, i) => 430 + i * 26);
  const rLine = (y0: number) => {
    const sg = y0 < cy ? -1 : 1, A = 90 * Math.exp(-Math.abs(y0 - cy) / 70);
    const pts: string[] = [];
    for (let x = R.x + 20; x <= R.x + R.w - 20; x += 10) {
      const lead = Math.exp(-(((Math.min(x, rc - 195) - (rc - 195)) / 110) ** 2));
      const wake = x > rc + 195 ? Math.exp(-(x - rc - 195) / 260) : 1;
      const wob = x > rc + 195 ? 22 * Math.exp(-Math.abs(y0 - cy) / 60) * Math.sin((x - rc) / 26 - t * 6 + (sg > 0 ? Math.PI : 0)) * (1 - Math.exp(-(x - rc - 195) / 60)) : 0;
      pts.push(`${x} ${(y0 + sg * A * lead * wake + wob).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
  };
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <T x={960} y={170} s={70} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, a(19, "third") - 0.1)} glow>LAYER 3 · THE SHAPE</T>
        {/* the checklist: two layers checked, the third nobody worried about */}
        <g opacity={win(t, a(19) - 0.2, tSol - 0.3, 0.3)}>
          {["LAYER 1 · WIDTH", "LAYER 2 · DEPTH", "LAYER 3 · SHAPE"].map((s, i) => (
            <g key={s} opacity={ko(t, a(19) + i * 0.3, 0.3)}>
              <T x={560} y={450 + i * 120} s={60} f={BIG} c={i < 2 ? C.line : C.white} ls={4}>{s}</T>
              {i < 2 && <T x={1360} y={450 + i * 120} s={60} f={BIG} c={C.green} anchor="end" ls={4}>CHECKED ✓</T>}
            </g>
          ))}
          <T x={1360} y={690} s={60} f={BIG} c={C.pink} anchor="end" ls={4} a={ko(t, a(19, "nobody") - 0.1)}>NOBODY WORRIED</T>
        </g>
        <g opacity={trussA}>
          <Panel x={L.x} y={L.y} w={L.w} h={L.h} title="OPEN TRUSS · SECTION" />
          <rect x={lc - 195} y={418} width={390} height={12} fill={C.white} />
          {[lc - 195, lc + 195].map((x) => (
            <g key={x} stroke={C.cyan} strokeWidth="6" strokeLinecap="round">
              {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${x} ${430 + i * 50} V${430 + i * 50 + 22}`} />)}
            </g>
          ))}
          <g opacity={flowL}>
            {ys.map((y, i) => <path key={y} d={`M${L.x + 20} ${y} H${L.x + L.w - 20}`} stroke={C.white} strokeWidth="3" strokeDasharray="30 22" strokeDashoffset={-(t * 160 + i * 17)} opacity={0.8} />)}
            <T x={L.x + 30} y={L.y + L.h - 24} s={22} f={MONO} c={C.white} ls={3}>WIND →</T>
          </g>
        </g>
        <g opacity={plateA}>
          <Panel x={R.x} y={R.y} w={R.w} h={R.h} title="SOLID GIRDER · SECTION" pink />
          <rect x={rc - 195} y={508} width={390} height={12} fill={C.white} />
          <rect x={rc - 203} y={cy - 48} width={16} height={96} fill="rgba(255,61,154,.6)" stroke={C.pink} strokeWidth="3" />
          <rect x={rc + 187} y={cy - 48} width={16} height={96} fill="rgba(255,61,154,.6)" stroke={C.pink} strokeWidth="3" />
          <g opacity={flowR}>
            {rys.map((y, i) => <path key={y} d={rLine(y)} stroke={C.white} strokeWidth="2.6" fill="none" strokeDasharray="30 22" strokeDashoffset={-(t * 160 + i * 13)} opacity={0.75} />)}
            <T x={R.x + 30} y={R.y + R.h - 24} s={22} f={MONO} c={C.white} ls={3}>WIND →</T>
          </g>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={lc} y={930} text="STRAIGHT THROUGH" t={t} at={a(20, "straight") - 0.05} s={50} rot={-4} col={C.cyan} />
        <Stamp x={rc} y={930} text="A WALL" t={t} at={tWall - 0.05} s={60} rot={4} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** the theory: wind as a steady push from the side — and the question nobody asked */
const Push: ShotFC = ({ t, f }) => {
  const t0 = P.push, tSt = a(22, "steady"), tMv = a(23, "move"), tQ = a(23, "asked");
  const mv = k(t, tMv - 0.25, 1.4);
  const rot = 16 * mv * Math.sin((t - tMv) * 2 * Math.PI * 0.45);
  const cx = 1060, cy = 600, S = 16; // px per foot
  return (
    <AbsoluteFill>
      <BlueBG cx={1000} cy={560} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <T x={960} y={170} s={34} f={MONO} c={C.line} anchor="middle" ls={8} a={ko(t, t0 + 0.1)}>THE THEORY</T>
        <T x={960} y={250} s={76} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, tSt - 0.15)} glow>WIND = A STEADY PUSH</T>
        {/* hangers */}
        <path d={`M${cx - 19.5 * S} 320 L${cx - 19.5 * S + Math.sin((rot * Math.PI) / 180) * 0} ${cy - 64} M${cx + 19.5 * S} 320 L${cx + 19.5 * S} ${cy - 64}`} stroke={C.line} strokeWidth="2.5" opacity={ko(t, t0 + 0.2)} />
        <g transform={`rotate(${rot} ${cx} ${cy})`} opacity={ko(t, t0 + 0.1, 0.4)}>
          <rect x={cx - 19.5 * S} y={cy - 40} width={39 * S} height={16} fill={C.white} />
          <rect x={cx - 19.5 * S - 10} y={cy - 64} width={18} height={8 * S} fill="rgba(255,61,154,.55)" stroke={C.pink} strokeWidth="3" />
          <rect x={cx + 19.5 * S - 8} y={cy - 64} width={18} height={8 * S} fill="rgba(255,61,154,.55)" stroke={C.pink} strokeWidth="3" />
          <circle cx={cx} cy={cy} r={6} fill={C.pink} />
        </g>
        {/* the steady push: three arrows that never change */}
        <g opacity={ko(t, tSt - 0.1, 0.3) * (1 - 0.6 * mv)}>
          {[-60, 0, 60].map((d) => (
            <g key={d} transform={`translate(${-20 * (1 - ko(t, tSt - 0.1, 0.4))} 0)`}>
              <path d={`M130 ${cy + d} H${cx - 19.5 * S - 50}`} stroke={C.cyan} strokeWidth="10" strokeLinecap="round" />
              <path d={`M${cx - 19.5 * S - 74} ${cy + d - 24} L${cx - 19.5 * S - 40} ${cy + d} L${cx - 19.5 * S - 74} ${cy + d + 24}`} stroke={C.cyan} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
          <T x={130} y={cy - 96} s={28} f={MONO} c={C.cyan} ls={4}>FROM THE SIDE</T>
        </g>
        {/* once it moves: the wind curls */}
        <g opacity={mv}>
          {[-1, 1].map((sg) => Array.from({ length: 4 }, (_, i) => {
            const x = cx + 19.5 * S + 80 + i * 120, y = cy + sg * (70 + 18 * Math.sin(t * 3 + i));
            return <path key={`${sg}${i}`} d={`M${x - 40} ${y} a40 ${28} 0 1 ${sg > 0 ? 0 : 1} 80 0 a24 18 0 1 ${sg > 0 ? 0 : 1} -40 0`} stroke={C.cyan} strokeWidth="3" fill="none" opacity={0.7 - i * 0.12} transform={`rotate(${(t * 90 * sg) % 360} ${x} ${y})`} />;
          }))}
        </g>
      </svg>
      <HudSvg>
        <T x={1620} y={470} s={260} f={BIG} c={C.pink} anchor="middle" a={ko(t, tQ - 0.1, 0.3)} glow>?</T>
        <T x={960} y={960} s={44} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, tMv - 0.1, 0.3)}>…ONCE THE BRIDGE STARTED TO MOVE</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

const COMPS: Record<string, ShotFC> = {
  card: Card, map: MapShot, eld: Eld, moi: Moi, girder: Girder, open: Open, build: Build, width: Width, depth: Depth, solid: Solid, push: Push,
};
export const S1: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section2 n={1} comps={COMPS} frames={S1_FRAMES} t0={t0} title="THE CHEAP BRIDGE" />;
export const S1_LOOK = [
  1.6, a(0, "mile") + 0.5, a(0, "tides") + 0.8, a(1, "ferry") + 0.6, a(2, "bridge") + 0.5, a(3, "Clark") + 0.5, a(4, "25") + 0.6, a(5, "Too") + 0.4,
  a(6, "Golden") + 0.6, a(7, "needed") + 0.2, a(9, "millions") + 0.6, a(10, "approved") + 0.3, a(12, "Two", 1) + 0.8, a(13, "road") + 0.5, a(14) + 1.5,
  a(15, "39") + 0.6, a(17, "72") + 0.5, a(17, "built") + 0.4, a(18, "One") + 1.0, a(20, "straight") + 0.5, a(21, "under") + 0.3, a(22, "push") + 0.4, Wt.END - 0.5,
];
