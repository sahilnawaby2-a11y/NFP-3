// Toonprint · 002 · chapter 6 · THE LESSON — ten years to a new bridge (1950) on a deep open truss; wind tunnels first;
// other slim bridges stiffened; Eldridge's plan "would still be standing"; the 1940 road 180 ft down, a reef on the
// National Register; cheaper by millions, lasted 4 months (3D fall); next file teaser; the end screen.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { ENDSCREEN, W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, Cap, ChapterCard, HudSvg, MONO, Section2, ShotFC, Stamp, T, Tag, Wordmark2,
  clamp, drawP, easeOut, k, ko, shot3D, typed, win,
} from "./tp";

const Wt = W[6];
const a = Wt.at;
const P = Object.fromEntries(PLAN[6].map((s) => [s.id, s.at]));
export const S6_TALK = Wt.END;
export const S6_FRAMES = Math.round((Wt.END + ENDSCREEN) * 30);
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];
const ABS = { position: "absolute" as const, left: 0, top: 0 };
const Bg: React.FC<{ f: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ f, cx = 960, cy = 540, children }) => (
  <AbsoluteFill>
    <BlueBG cx={cx} cy={cy} f={f} />
    <svg width={1920} height={1080} style={ABS}>
      <BlueDefs />
      {children}
    </svg>
  </AbsoluteFill>
);
/** a truss strip (elevation): top chord y, depth d */
const Truss: React.FC<{ x0: number; x1: number; y: number; d: number; p: number; col?: string; bay?: number; sw?: number }> = ({ x0, x1, y, d, p, col = C.white, bay = 60, sw = 1 }) => {
  const n = Math.max(1, Math.round((x1 - x0) / bay)), b = (x1 - x0) / n;
  const segs: string[] = [];
  for (let i = 0; i < n; i++) { const xa = x0 + i * b, xb = xa + b; segs.push(`M${xa} ${y} V${y + d}`, i % 2 ? `M${xa} ${y} L${xb} ${y + d}` : `M${xa} ${y + d} L${xb} ${y}`); }
  segs.push(`M${x1} ${y} V${y + d}`);
  return (
    <g stroke={col} fill="none" strokeLinecap="round">
      <path d={`M${x0} ${y} H${x1} M${x0} ${y + d} H${x1}`} strokeWidth={4 * sw} {...drawP(p)} />
      <path d={segs.join(" ")} strokeWidth={2 * sw} opacity={0.85} {...drawP(clamp(p * 1.15 - 0.15))} />
    </g>
  );
};
/** a suspension bridge silhouette: towers at x0/x1, deck at y, towers h tall */
const Susp: React.FC<{ x0: number; x1: number; y: number; h: number; p?: number; col?: string; sw?: number }> = ({ x0, x1, y, h, p = 1, col = C.white, sw = 1 }) => {
  const m = (x0 + x1) / 2, L = x1 - x0;
  const cab = Array.from({ length: 41 }, (_, i) => { const x = x0 - L * 0.3 + (i / 40) * L * 1.6; const u = (x - m) / (L / 2); const yy = Math.abs(u) <= 1 ? y - h + h * 0.92 * (1 - u * u) : y - h + (Math.abs(u) - 1) * h * 1.4; return `${i ? "L" : "M"}${x.toFixed(1)} ${Math.min(y, yy).toFixed(1)}`; }).join(" ");
  return (
    <g stroke={col} fill="none" strokeLinecap="round" strokeWidth={3 * sw}>
      <path d={`M${x0} ${y + h * 0.35} V${y - h} M${x1} ${y + h * 0.35} V${y - h}`} {...drawP(p)} />
      <path d={cab} strokeWidth={2.2 * sw} {...drawP(p)} />
      <path d={`M${x0 - L * 0.32} ${y} H${x1 + L * 0.32}`} strokeWidth={4 * sw} {...drawP(p)} />
      {Array.from({ length: 13 }, (_, i) => { const x = x0 + ((i + 1) / 14) * L; const u = (x - m) / (L / 2); return <path key={i} d={`M${x} ${y - h + h * 0.92 * (1 - u * u)} V${y}`} strokeWidth={1.2 * sw} opacity={0.6 * p} />; })}
    </g>
  );
};

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={6} title="THE LESSON" sub="WHAT GERTIE TAUGHT EVERY BRIDGE AFTER HER" />;

/** ten years: 1940 → 1950 */
const Years: ShotFC = ({ t, f }) => {
  const t0 = P.years, tTen = a(0, "10"), tNew = a(0, "new"), tStiff = a(0, "stiffness");
  const x0 = 360, x1 = 1560, ty = 800;
  const run = easeOut(clamp((t - tTen + 0.1) / 1.4));
  const brk = ko(t, t0 + 0.1, 0.5);
  return (
    <Bg f={f}>
      <path d={`M${x0} ${ty} H${x1}`} stroke={C.line} strokeWidth="3" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = x0 + (i / 10) * (x1 - x0), on = run * 10 >= i;
        return (
          <g key={i} opacity={i === 0 || on ? 1 : 0.3}>
            <path d={`M${x} ${ty - 18} V${ty + 18}`} stroke={i === 0 || i === 10 ? C.pink : C.line} strokeWidth="3" />
            {(i === 0 || i === 10 || i === 5) && <T x={x} y={ty + 70} s={44} f={BIG} c={i === 10 ? C.cyan : C.white} anchor="middle" ls={3}>{String(1940 + i)}</T>}
          </g>
        );
      })}
      <circle cx={x0 + run * (x1 - x0)} cy={ty} r={12} fill={C.pink} />
      <T x={960} y={ty - 50} s={72} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, tTen - 0.1)} glow>10 YEARS</T>
      {/* 1940: what was left — towers, sagging cables, a gap where the deck was */}
      <g opacity={brk} stroke={C.pink} fill="none" strokeLinecap="round" strokeDasharray="10 8" strokeWidth="3">
        <path d={`M${x0 - 140} 640 V420 M${x0 + 140} 640 V420`} strokeWidth="4" />
        <path d={`M${x0 - 260} 600 Q${x0 - 200} 470 ${x0 - 140} 420 Q${x0} 640 ${x0 + 140} 420 Q${x0 + 200} 470 ${x0 + 260} 600`} />
        <path d={`M${x0 - 260} 600 H${x0 - 150} M${x0 + 150} 600 H${x0 + 260}`} strokeWidth="6" strokeDasharray="none" />
        <path d={`M${x0 - 150} 600 l18 40 M${x0 + 150} 600 l-14 46`} strokeWidth="4" strokeDasharray="none" />
      </g>
      <T x={x0} y={370} s={26} f={MONO} c={C.pink} anchor="middle" ls={3} a={brk}>NOV 1940 · WHAT WAS LEFT</T>
      {/* 1950: the new bridge on a deep truss */}
      <g opacity={ko(t, tNew - 0.1, 0.4)}>
        <Susp x0={x1 - 170} x1={x1 + 170} y={600} h={170} p={ko(t, tNew - 0.1, 1.0)} />
        <Truss x0={x1 - 270} x1={x1 + 270} y={600} d={34} p={ko(t, tNew + 0.3, 0.8)} col={C.cyan} bay={30} />
        <T x={x1} y={370} s={26} f={MONO} c={C.cyan} anchor="middle" ls={3}>OCT 1950 · THE NEW BRIDGE</T>
      </g>
      <Stamp x={960} y={220} text="NO SAVING ON STIFFNESS" t={t} at={tStiff - 0.15} s={64} rot={-4} />
    </Bg>
  );
};
/** the 1950 deck on a deep, open truss; the wind blows right through */
const NewTruss: ShotFC = ({ t, f }) => {
  const tOpen = a(1, "open"), tWind = a(1, "wind"), tThr = a(1, "through");
  const fl = ko(t, tWind - 0.2, 0.4);
  return (
    <Bg f={f}>
      <T x={960} y={170} s={34} f={MONO} c={C.line} anchor="middle" ls={8}>1950 · THE NEW DECK</T>
      <path d="M140 380 H1780" stroke={C.white} strokeWidth="8" opacity={ko(t, P.truss + 0.1)} />
      <Truss x0={160} x1={1760} y={388} d={250} p={ko(t, a(1, "deep") - 0.2, 1.2)} col={C.cyan} bay={100} sw={1.4} />
      <T x={960} y={700} s={56} f={BIG} c={C.cyan} anchor="middle" ls={5} a={ko(t, tOpen - 0.1)} glow>DEEP · OPEN TRUSS</T>
      <g opacity={fl}>
        {[430, 480, 530, 580].map((y, i) => (
          <g key={y}>
            {Array.from({ length: 16 }, (_, j) => {
              const u = (((t - tWind) * 0.5 + j / 16 + i * 0.07) % 1 + 1) % 1;
              const x = 160 + u * 1600;
              return <circle key={j} cx={x} cy={y + 10 * Math.sin(u * 20 + i)} r={7 * (1 - Math.abs(u - 0.5))} fill={C.white} opacity={0.75} />;
            })}
          </g>
        ))}
        <T x={960} y={880} s={30} f={MONO} c={C.white} anchor="middle" ls={6}>THE WIND PASSES THROUGH THE HOLES · IT CAN'T GRAB THE DECK</T>
      </g>
      <Stamp x={1500} y={260} text="RIGHT THROUGH" t={t} at={tThr - 0.1} s={56} rot={-5} col={C.cyan} />
    </Bg>
  );
};
/** today: models in wind tunnels first */
const Tunnel: ShotFC = ({ t, f }) => {
  const t0 = P.tunnel, tMod = a(2, "models"), tTun = a(2, "tunnels"), tBef = a(2, "built");
  return (
    <Bg f={f}>
      <T x={960} y={170} s={64} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, a(2, "Today") - 0.15)} glow>TODAY</T>
      <g stroke={C.white} fill="none" strokeWidth="4" opacity={ko(t, t0 + 0.2, 0.4)}>
        <path d="M200 340 L400 400 H1520 L1720 340 M200 760 L400 700 H1520 L1720 760" {...drawP(ko(t, t0 + 0.2, 0.9))} />
      </g>
      <g opacity={ko(t, tTun - 0.2, 0.4)}>
        {[440, 500, 560, 620, 670].map((y, i) => <path key={y} d={`M420 ${y} H1500`} stroke={C.white} strokeWidth="2.5" strokeDasharray="30 24" strokeDashoffset={-(t * 220 + i * 19)} opacity={0.5} />)}
      </g>
      <g opacity={ko(t, t0 + 0.4, 0.4)} transform="translate(300 550)">
        <circle r={150} fill="none" stroke={C.white} strokeWidth="4" />
        <g transform={`rotate(${t * 520})`}>{[0, 1, 2, 3].map((i) => <path key={i} d="M0 0 C30 -40 40 -110 10 -135 C-20 -110 -20 -40 0 0" fill="rgba(184,194,255,.35)" stroke={C.white} strokeWidth="3" transform={`rotate(${i * 90})`} />)}</g>
        <circle r={16} fill={C.white} />
        <T x={0} y={200} s={24} f={MONO} c={C.line} anchor="middle" ls={4}>FAN</T>
      </g>
      <g opacity={ko(t, tMod - 0.2, 0.4)} transform={`translate(0 ${3 * Math.sin(t * 2.5)})`}>
        <Susp x0={820} x1={1100} y={600} h={110} sw={0.8} />
        <Truss x0={740} x1={1180} y={604} d={22} p={1} col={C.cyan} bay={22} sw={0.7} />
      </g>
      <T x={960} y={830} s={30} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, tMod)}>A SCALE MODEL · BEFORE A SINGLE BEAM IS POURED</T>
      <Stamp x={1500} y={930} text="TESTED FIRST" t={t} at={tBef - 0.15} s={60} rot={-4} col={C.green} />
    </Bg>
  );
};
/** other slim bridges: stiffened, just in case */
const Others: ShotFC = ({ t, f }) => {
  const tSlim = a(3, "slim"), tSt = a(3, "stiffened");
  return (
    <Bg f={f}>
      <T x={960} y={170} s={34} f={MONO} c={C.line} anchor="middle" ls={8} a={ko(t, P.others + 0.1)}>OTHER BRIDGES · THE SAME SLIM DESIGN</T>
      {[0, 1, 2].map((i) => {
        const x0 = 160 + i * 560, y = 600;
        const st = ko(t, tSt - 0.1 + i * 0.25, 0.6);
        return (
          <g key={i} opacity={ko(t, P.others + 0.2 + i * 0.15, 0.3)}>
            <Susp x0={x0 + 90} x1={x0 + 410} y={y} h={170} sw={0.9} col={st > 0.5 ? C.white : C.line} />
            <rect x={x0 - 6} y={y} width={510} height={8} fill={C.pink} opacity={(1 - st) * ko(t, tSlim - 0.1)} />
            <Truss x0={x0} x1={x0 + 500} y={y + 4} d={44} p={st} col={C.green} bay={32} sw={0.8} />
          </g>
        );
      })}
      <T x={960} y={820} s={58} f={BIG} c={C.green} anchor="middle" ls={5} a={ko(t, tSt + 0.4)} glow>STIFFENED · JUST IN CASE</T>
    </Bg>
  );
};
/** Eldridge's plan: would still be standing */
const Plan: ShotFC = ({ t, f }) => {
  const tPlan = a(4, "plan"), tStand = a(4, "standing");
  const cab = (x: number) => 440 - ((x - 960) / 760) ** 2 * 290;
  return (
    <Bg f={f} cy={420}>
      <g opacity={ko(t, P.plan + 0.1)} stroke={C.white} fill="none" strokeLinecap="round">
        {[200, 1720].map((x) => <path key={x} d={`M${x - 8} 760 V140 M${x + 8} 760 V140`} strokeWidth="3.5" />)}
        <path d={Array.from({ length: 41 }, (_, i) => { const x = 200 + (i / 40) * 1520; return `${i ? "L" : "M"}${x.toFixed(1)} ${cab(x).toFixed(1)}`; }).join(" ")} strokeWidth="3.5" />
        {Array.from({ length: 24 }, (_, i) => { const x = 260 + i * 60; return <path key={i} d={`M${x} ${cab(x)} V470`} strokeWidth="1.6" opacity={0.75} />; })}
        <path d="M60 470 H1860" strokeWidth="5" />
      </g>
      <Truss x0={220} x1={1700} y={470} d={150} p={ko(t, P.plan + 0.2, 1.0)} col={C.cyan} />
      <g opacity={ko(t, tPlan - 0.2)} transform="translate(710 900)">
        <rect x={0} y={0} width={500} height={92} fill="rgba(8,11,38,.8)" stroke={C.line} strokeWidth="2" />
        <T x={16} y={36} s={26} f={BIG} c={C.white} ls={3}>PLAN A · STATE DESIGN</T>
        <T x={16} y={76} s={17} f={MONO} c={C.line} ls={2}>DRAWN: C. ELDRIDGE · THE EXPENSIVE ONE</T>
      </g>
      <T x={960} y={160} s={30} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, a(4, "engineers") - 0.1)}>ENGINEERS WHO STUDIED IT BELIEVE…</T>
      <Stamp x={960} y={330} text="IT WOULD STILL BE STANDING" t={t} at={tStand - 0.25} s={62} rot={-4} col={C.green} />
    </Bg>
  );
};
/** 180 ft down: the 1940 road is a reef now, on the National Register */
const Reef: ShotFC = ({ t, f }) => {
  const tRoad = a(5, "road"), tDown = a(6, "180"), tBot = a(6, "bottom"), tReef = a(7, "reef"), tLife = a(7, "sea"), tReg = a(7, "National");
  const wy = 310, by = 920;
  const dive = easeOut(clamp((t - P.reef) / 3));
  const fish = (i: number) => {
    const sp = 60 + (i % 4) * 22, dir = i % 2 ? 1 : -1;
    const x = (((t * sp * dir + i * 260) % 1900) + 1900) % 1900;
    const y = 560 + (i % 5) * 60 + 12 * Math.sin(t * 2 + i);
    return { x, y, dir };
  };
  return (
    <Bg f={f} cy={700}>
      <g transform={`translate(0 ${-60 * dive})`}>
        <path d={Array.from({ length: 33 }, (_, i) => `${i ? "L" : "M"}${i * 60} ${wy + 6 * Math.sin(i * 0.9 + t * 2)}`).join(" ")} stroke={C.cyan} strokeWidth="3" fill="none" />
        <T x={120} y={wy - 20} s={22} f={MONO} c={C.cyan} ls={4}>THE NARROWS · SURFACE</T>
        <path d={`M0 ${by} Q480 ${by - 40} 960 ${by - 10} T1920 ${by - 30} V1200 H0 Z`} fill="rgba(184,194,255,.1)" stroke={C.line} strokeWidth="3" />
        {/* the depth */}
        <g opacity={ko(t, tDown - 0.2, 0.4)}>
          <path d={`M1700 ${wy} V${by - 26} M1684 ${wy} H1716 M1684 ${by - 26} H1716`} stroke={C.pink} strokeWidth="3" {...drawP(ko(t, tDown - 0.2, 0.6))} />
          <T x={1690} y={(wy + by) / 2} s={60} f={BIG} c={C.pink} anchor="end" ls={3}>≈ 180 FT</T>
        </g>
        {/* the wreck: broken girder pieces on the bottom */}
        <g opacity={ko(t, tRoad - 0.2, 0.4)}>
          {[[520, by - 34, -6, 300], [860, by - 22, 4, 260], [1170, by - 30, -3, 320]].map(([x, y, r, w], i) => (
            <g key={i} transform={`rotate(${r} ${x} ${y})`}>
              <rect x={x - w / 2} y={y - 14} width={w} height={8} fill={C.white} />
              <rect x={x - w / 2} y={y - 26} width={w} height={6} fill={C.pink} opacity={0.8} />
              <rect x={x - w / 2} y={y + 4} width={w} height={6} fill={C.pink} opacity={0.8} />
              {Array.from({ length: 6 }, (_, j) => <path key={j} d={`M${x - w / 2 + 20 + j * (w - 40) / 5} ${y - 26} q${-8 + 16 * (j % 2)} ${-30 - 10 * Math.sin(t * 1.5 + j)} ${4} ${-60}`} stroke={C.green} strokeWidth="3" fill="none" opacity={ko(t, tLife - 0.2 + j * 0.05, 0.4)} />)}
            </g>
          ))}
          <Tag x={860} y={by - 30} tx={760} ty={460} text="THE ROAD FROM 1940" a={win(t, tRoad, tReef, 0.3)} />
        </g>
        <g opacity={ko(t, tLife - 0.3, 0.5)}>
          {Array.from({ length: 9 }, (_, i) => { const { x, y, dir } = fish(i); return <path key={i} d={`M${x} ${y} q${18 * dir} -14 ${36 * dir} 0 q${-18 * dir} 14 ${-36 * dir} 0 M${x} ${y} l${-12 * dir} -10 v20 z`} fill={i % 3 ? C.cyan : C.amber} opacity={0.85} />; })}
        </g>
        <T x={960} y={by + 90} s={30} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, tBot)}>THE BOTTOM OF THE NARROWS</T>
      </g>
      <g opacity={ko(t, tReef - 0.2, 0.3)}>
        <T x={960} y={170} s={64} f={BIG} c={C.green} anchor="middle" ls={5} glow>AN ARTIFICIAL REEF</T>
      </g>
      <g opacity={ko(t, tReg - 0.2, 0.4)} transform="translate(680 330)">
        <rect x={0} y={0} width={560} height={150} rx={10} fill="rgba(8,11,38,.9)" stroke={C.amber} strokeWidth="3" />
        <circle cx={70} cy={75} r={44} fill="none" stroke={C.amber} strokeWidth="4" />
        <path d="M50 75 l14 14 l28 -30" stroke={C.amber} strokeWidth="6" fill="none" />
        <T x={136} y={62} s={30} f={BIG} c={C.white} ls={3}>NATIONAL REGISTER</T>
        <T x={136} y={104} s={30} f={BIG} c={C.white} ls={3}>OF HISTORIC PLACES</T>
      </g>
    </Bg>
  );
};

/* ───────── 3D: cheaper by millions… lasted 4 months ───────── */
const FALL = { tw0: -10, twA: 0.5, twGrow: 0, twMax: 0.9, fall: 6, wind: 1, windA: 0.45 };
const Cheap = shot3D((t) => 7.6 + (t - P.cheap), {
  cue: FALL, drift: 0, shake: 0.006,
  keys: [K(7.6, [120, 80, -600], [110, 50, 0], 38), K(12, [130, 74, -550], [110, 42, 0], 33)],
}, ({ t }) => (
  <HudSvg>
    <Cap x={960} y={180} t={t} at={a(8, "cheaper") - 0.15} s={60}>CHEAPER BY MILLIONS…</Cap>
    <Cap x={960} y={980} t={t} at={a(8, "lasted") - 0.1} s={80} pink>LASTED 4 MONTHS</Cap>
  </HudSvg>
));

/* ───────── 2D: next file ───────── */
const Next: ShotFC = ({ t, f }) => {
  const t0 = P.next, tMen = a(9, "men"), tMin = a(9, "81"), tArt = a(9, "13"), tNev = a(9, "found");
  const mins = Math.min(81, Math.floor(81 * easeOut(clamp((t - tMin + 0.1) / 0.8))));
  return (
    <Bg f={f}>
      <T x={960} y={190} s={70} f={BIG} c={C.white} anchor="middle" ls={8} a={ko(t, t0 + 0.1)} glow>NEXT FILE · 003</T>
      {/* two men dressed as police: toon silhouettes */}
      {[0, 1].map((i) => (
        <g key={i} opacity={ko(t, tMen - 0.15 + i * 0.12, 0.3)} transform={`translate(${290 + i * 190} ${470 + i * 10})`}>
          <path d="M-70 330 Q-80 120 0 110 Q80 120 70 330 Z" fill="#1d2a4e" stroke={C.white} strokeWidth="4" />
          <circle cx={0} cy={40} r={60} fill="#0d1230" stroke={C.white} strokeWidth="4" />
          <path d="M-62 4 H62 L50 -22 Q0 -46 -50 -22 Z" fill="#1d2a4e" stroke={C.white} strokeWidth="4" />
          <rect x={-70} y={0} width={140} height={10} fill={C.white} />
          <circle cx={0} cy={-18} r={8} fill={C.amber} />
          <T x={0} y={60} s={60} f={BIG} c={C.white} anchor="middle">?</T>
          <path d="M-18 170 l18 -14 l18 14 l-18 14 Z" fill={C.amber} />
        </g>
      ))}
      <g opacity={ko(t, tMin - 0.15, 0.3)} transform="translate(960 520)">
        <circle r={120} fill="rgba(8,11,38,.9)" stroke={C.white} strokeWidth="4" />
        <path d={`M0 0 L${Math.sin((mins / 60) * 2 * Math.PI) * 90} ${-Math.cos((mins / 60) * 2 * Math.PI) * 90}`} stroke={C.pink} strokeWidth="6" strokeLinecap="round" />
        <T x={0} y={190} s={64} f={BIG} c={C.white} anchor="middle" ls={4}>{`${mins} MIN`}</T>
      </g>
      <g opacity={ko(t, tArt - 0.15, 0.3)}>
        {Array.from({ length: 13 }, (_, i) => {
          const c = i % 4, r = Math.floor(i / 4);
          const x = 1260 + c * 140, y = 330 + r * 140;
          const on = ko(t, tArt - 0.1 + i * 0.04, 0.2);
          return (
            <g key={i} opacity={on}>
              <rect x={x} y={y} width={110} height={120} fill="none" stroke={C.amber} strokeWidth="6" />
              <rect x={x + 12} y={y + 12} width={86} height={96} fill="none" stroke={C.line} strokeWidth="1.5" strokeDasharray="6 6" />
            </g>
          );
        })}
        <T x={1530} y={300} s={40} f={BIG} c={C.amber} anchor="middle" ls={4}>13 WORKS OF ART</T>
      </g>
      <Stamp x={1530} y={930} text="NEVER FOUND" t={t} at={tNev - 0.1} s={70} rot={-5} />
    </Bg>
  );
};
/** see you there + the end screen (room for YouTube's end cards) */
const End: ShotFC = ({ t, f }) => {
  const t0 = P.end;
  const up = ko(t, S6_TALK + 0.3, 0.8);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <g transform={`translate(0 ${-200 * up})`}>
          <Wordmark2 x={960 - 1.49 * 230} y={560} s={230} t={t} at={t0 + 0.1} />
        </g>
        <T x={960} y={980} s={40} f={BIG} c={C.white} anchor="middle" ls={6} a={win(t, a(10) - 0.1, S6_TALK + 0.4, 0.3)}>SEE YOU THERE</T>
        <T x={960} y={1010} s={22} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, S6_TALK + 0.9)}>{typed("THANKS FOR WATCHING", t, S6_TALK + 0.9, 30)}</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

const COMPS: Record<string, ShotFC> = {
  card: Card, years: Years, truss: NewTruss, tunnel: Tunnel, others: Others, plan: Plan, reef: Reef, cheap: Cheap, next: Next, end: End,
};
export const S6: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section2 n={6} comps={COMPS} frames={S6_FRAMES} t0={t0} title="THE LESSON" chromeOut={P.end} />;
export const S6_LOOK = [
  1.6, a(0, "10") + 0.8, a(0, "stiffness") + 0.3, a(1, "open") + 0.3, a(1, "through"), a(2, "tunnels") + 0.4, a(2, "built") + 0.3, a(3, "stiffened") + 0.8,
  a(4, "plan") + 0.4, a(4, "standing") + 0.3, a(6, "180") + 0.4, a(7, "sea") + 0.3, a(7, "Historic") + 0.4, a(8, "cheaper") + 0.3, a(8, "months") + 0.2,
  a(9, "81") + 0.8, a(9, "found") + 0.3, a(10) + 0.3, S6_TALK + 3,
];
void k;
