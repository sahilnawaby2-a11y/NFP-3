// Toonprint · 002 · chapter 2 · GALLOPING GERTIE — moving before it was finished, the dusk gallop with traffic (drone,
// swoop, POV over the hood, low tracking), the three failed fixes, Farquharson's wind tunnel (bounce… then twist),
// his warning, the report of 2 November and the five days that were left.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { DY } from "../h3d/bridge";
import { W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, ChapterCard, Chip, Elevation, HudSvg, MONO, NameCard, Panel, Section2, ShotFC, Stamp, T, Tag,
  clamp, drawP, easeOut, k, ko, shot3D, typed, win,
} from "./tp";

const Wt = W[2];
const a = Wt.at;
const P = Object.fromEntries(PLAN[2].map((s) => [s.id, s.at]));
export const S2_FRAMES = Math.round(Wt.END * 30);
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];
const ABS = { position: "absolute" as const, left: 0, top: 0 };
const clk = (id: string, t0: number) => (t: number) => t0 + (t - P[id]);
const DUSK = { mood: 1, cars: 1, vA: 1.4, vN: 3, hero: 2 };

/* ───────── 2D: moving before it was finished ───────── */
const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={2} title="GALLOPING GERTIE" sub="SUMMER 1940 · FOUR MONTHS OF WAVES" />;
const SC = 1.6, BY = 700;
const Build: ShotFC = ({ t, f }) => {
  const t0 = P.build;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={560} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g transform={`translate(960 ${BY}) scale(${SC}) translate(-960 -760)`}>
          <Elevation ground={1} towers={1} cables={1} hangers={0.62 + 0.25 * k(t, t0, 2.4)} deck={0.55 + 0.3 * k(t, t0, 2.4)} twist={4 * ko(t, a(0, "moving") - 0.2, 0.6)} tt={t * 1.4} lw={0.7} />
        </g>
        {/* a crane on the half-built deck */}
        <g stroke={C.amber} strokeWidth="3" fill="none" opacity={ko(t, t0 + 0.2)} transform="translate(1180 540)">
          <path d="M0 80 V-40 M-8 -40 H120 M0 -30 L40 -40 M110 -40 V30" />
          <rect x={102} y={30} width={16} height={12} fill={C.amber} />
        </g>
      </svg>
      <HudSvg>
        <Chip t={t} at={t0 + 0.15} out={1e9} big="1940" small="STILL UNDER CONSTRUCTION" smallAt={t0 + 0.4} y={230} />
        <Stamp x={1350} y={300} text="ALREADY MOVING" t={t} at={a(0, "finished") - 0.1} s={58} rot={-5} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── 3D: the galloping summer (dusk, traffic) ───────── */
const Dusk = shot3D(clk("dusk", 1.5), {
  cue: DUSK, drift: 0, shake: 0.0015,
  keys: [K(1.5, [760, 130, -780], [-150, 62, 120], 30), K(6.5, [640, 105, -640], [-150, 62, 120], 30)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(1, "light") - 0.2} out={P.gertie + 0.1} big="A LIGHT BREEZE" small="THE ROAD RISES AND FALLS · WAVES SEVERAL FEET HIGH" smallAt={a(1, "rise") - 0.1} />
  </HudSvg>
));
const Gertie = shot3D(clk("gertie", 3), {
  cue: DUSK, shake: 0.002,
  rig: { car: 2, a: [[-75, 48, 30], [25, 0, 0], 38], b: [[-30, 15, 11], [25, 0, 0], 40], t0: 3, t1: 3 + (P.opened - P.gertie) },
}, ({ t }) => (
  <HudSvg>
    <T x={960} y={190} s={30} f={MONO} c={C.line} anchor="middle" ls={8} a={win(t, a(2, "nickname") - 0.2, 1e9)}>WHAT THE WORKERS CALLED IT</T>
    <Stamp x={960} y={300} text="GALLOPING GERTIE" t={t} at={a(2, "Galloping") - 0.05} s={96} rot={-4} />
  </HudSvg>
));
const Opened = shot3D(clk("opened", 1), {
  cue: DUSK, drift: 0, shake: 0.002,
  keys: [K(1, [-330, DY + 34, -140], [20, DY, 0], 38), K(6, [-230, DY + 24, -118], [80, DY, 0], 38)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(3, "July") - 0.1} out={1e9} big="JULY 1, 1940" small="OPEN · STILL GALLOPING" smallAt={a(3, "kept") - 0.1} />
  </HudSvg>
));
// POV over the hood of a westbound car: the oncoming car ahead sinks into a dip and rises again
const Pov = shot3D(clk("pov", 3), {
  cue: DUSK, rig: { car: 2, a: [[-0.34, 1.47, -0.38], [20, 1.25, -0.3], 58], b: [[-0.2, 1.47, -0.38], [20, 1.15, -0.3], 54], t0: 3, t1: 3 + (P.ride - P.pov), roll: 1 },
}, ({ t }) => (
  <HudSvg>
    <T x={960} y={940} s={50} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, a(4, "sink") - 0.1)} glow>THE CAR AHEAD SINKS ▼</T>
    <T x={960} y={1000} s={50} f={BIG} c={C.pink} anchor="middle" ls={4} a={ko(t, a(4, "rise") - 0.1)} glow>…AND RISES ▲</T>
  </HudSvg>
));
const Ride = shot3D(clk("ride", 5.4), {
  cue: DUSK, dof: 9, shake: 0.004,
  rig: { car: 2, a: [[4.6, 0.5, -3.3], [0, 0.85, 0], 34], b: [[2.0, 0.55, -3.0], [-0.5, 0.9, 0], 34], t0: 5.4, t1: 5.4 + (P.fixA - P.ride) },
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(5, "ride") - 0.3} out={1e9} big="JUST FOR THE RIDE" />
  </HudSvg>
));

/* ───────── 2D: the fixes ───────── */
const FIX: [string, string, string][] = [["1", "TIE-DOWN CABLES", "SNAPPED"], ["2", "DIAGONAL STAYS", "NO CHANGE"], ["3", "SHOCK ABSORBERS", "NEVER WORKED"]];
const fixAt = () => [a(7) - 0.1, a(8) - 0.1, a(9) - 0.1];
const fixRes = () => [a(7, "snapped") - 0.05, a(8, "Nothing") - 0.05, a(9, "never") - 0.05];
const FixList: React.FC<{ t: number }> = ({ t }) => {
  const on = fixAt(), res = fixRes();
  return (
    <g opacity={ko(t, P.fixA + 0.1, 0.3)}>
      <Panel x={80} y={200} w={560} h={520} title="1940 · CALM IT DOWN" />
      {FIX.map(([n, name, out], i) => {
        const y = 330 + i * 140, p = ko(t, on[i], 0.3), r = ko(t, res[i], 0.25);
        return (
          <g key={n} opacity={0.25 + 0.75 * p}>
            <circle cx={140} cy={y - 14} r={28} fill="none" stroke={C.line} strokeWidth="2.5" />
            <T x={140} y={y - 2} s={36} f={BIG} c={C.white} anchor="middle">{n}</T>
            <T x={190} y={y} s={40} f={BIG} c={C.white} ls={3}>{name}</T>
            <g opacity={r}>
              <path d={`M188 ${y - 16} H${190 + name.length * 17}`} stroke={C.pink} strokeWidth="4" {...drawP(r)} />
              <T x={192} y={y + 44} s={30} f={BIG} c={C.pink} ls={4}>{`✕ ${out}`}</T>
            </g>
          </g>
        );
      })}
    </g>
  );
};
/** the deck's heave in the drawings (px), larger after a failed fix */
const heave = (t: number, amp: number) => amp * Math.sin(t * 1.5);
const FixA: ShotFC = ({ t, f }) => {
  const tFix = a(7), tSnap = a(7, "snapped");
  const sn = k(t, tSnap - 0.05, 0.5);
  const h = heave(t, 16 + 10 * sn);
  const anchors = [880, 1040, 1200];
  const bx = 1600, by = 660;
  return (
    <AbsoluteFill>
      <BlueBG cx={1200} cy={520} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <FixList t={t} />
        <g opacity={win(t, P.fixA + 0.2, tFix - 0.1, 0.3)}>
          <T x={1240} y={420} s={100} f={BIG} c={C.white} anchor="middle" ls={5} glow>NOT AMUSED</T>
          <T x={1240} y={500} s={34} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, a(6, "calm") - 0.1)}>PLAN: CALM IT DOWN</T>
        </g>
        <g opacity={ko(t, tFix - 0.1, 0.35)}>
          {/* side span over the shore: girder, shore slope, the concrete block */}
          <path d={`M720 ${430 + h * 0.6} Q1100 ${430 + h} 1480 ${470}`} stroke={C.white} strokeWidth="9" fill="none" />
          <path d="M1240 860 L1500 700 L1860 640" stroke={C.line} strokeWidth="3" fill="none" />
          <path d="M1240 860 L1500 700 L1860 640 V900 H1240 Z" fill="rgba(184,194,255,.06)" />
          <rect x={bx - 90} y={by - 40} width={180} height={90} fill="rgba(184,194,255,.2)" stroke={C.white} strokeWidth="3" transform={`rotate(-9 ${bx} ${by})`} />
          <T x={bx} y={by + 100} s={34} f={BIG} c={C.white} anchor="middle" ls={3}>50-TON CONCRETE BLOCK</T>
          <T x={bx} y={by + 132} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>ON THE SHORE</T>
          {anchors.map((x, i) => {
            const y0 = 430 + h * (0.6 + 0.4 * ((x - 720) / 760)) - 4;
            const mx = (x + bx) / 2, my = (y0 + by) / 2;
            if (sn <= 0) return <path key={x} d={`M${x} ${y0} L${bx - 40 + i * 20} ${by - 30}`} stroke={C.cyan} strokeWidth="3.5" />;
            const c = easeOut(sn);
            return (
              <g key={x} stroke={C.pink} strokeWidth="3.5" fill="none">
                <path d={`M${x} ${y0} Q${mx - 40 * c} ${my + 80 * c} ${mx - 30 * c} ${my + 120 * c}`} />
                <path d={`M${bx - 40 + i * 20} ${by - 30} Q${mx + 40 * c} ${my + 60 * c} ${mx + 30 * c} ${my + 110 * c}`} />
              </g>
            );
          })}
          <Tag x={1040} y={500} tx={860} ty={620} text="TIE-DOWN CABLES" a={win(t, a(7, "cables") - 0.1, tSnap - 0.1, 0.25)} />
        </g>
      </svg>
      <HudSvg>
        <Stamp x={1250} y={250} text="SNAPPED" t={t} at={tSnap - 0.05} s={80} rot={-6} />
      </HudSvg>
    </AbsoluteFill>
  );
};
const FixB: ShotFC = ({ t, f }) => {
  const tNo = a(8, "Nothing");
  const h = heave(t, 26);
  const cy = (x: number) => 620 - ((x - 1260) / 520) ** 2 * 330 + h * 0.4;
  const dy = (x: number) => 720 + h * Math.cos(((x - 1260) / 520) * Math.PI * 0.5);
  return (
    <AbsoluteFill>
      <BlueBG cx={1200} cy={520} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <FixList t={t} />
        <path d={Array.from({ length: 41 }, (_, i) => { const x = 740 + i * 26; return `${i ? "L" : "M"}${x} ${cy(x).toFixed(1)}`; }).join(" ")} stroke={C.white} strokeWidth="6" fill="none" />
        {Array.from({ length: 19 }, (_, i) => { const x = 760 + i * 56; if (Math.abs(x - 1260) < 50) return null; return <path key={i} d={`M${x} ${cy(x)} V${dy(x)}`} stroke={C.line} strokeWidth="2" opacity={0.6} />; })}
        <path d={Array.from({ length: 41 }, (_, i) => { const x = 740 + i * 26; return `${i ? "L" : "M"}${x} ${dy(x).toFixed(1)}`; }).join(" ")} stroke={C.white} strokeWidth="10" fill="none" />
        <g stroke={C.cyan} strokeWidth="4" opacity={ko(t, a(8, "diagonal") - 0.15, 0.3)} {...{}}>
          <path d={`M1260 ${cy(1260) + 6} L1120 ${dy(1120)} M1260 ${cy(1260) + 6} L1400 ${dy(1400)}`} />
          <circle cx={1260} cy={cy(1260)} r={12} fill={C.cyan} />
        </g>
        <Tag x={1190} y={(cy(1190) + dy(1190)) / 2} tx={980} ty={420} text="DIAGONAL STAYS · MIDSPAN" a={ko(t, a(8, "stays") - 0.1, 0.3)} />
        <T x={1260} y={880} s={24} f={MONO} c={C.line} anchor="middle" ls={4}>THE ROAD · STILL HEAVING</T>
      </svg>
      <HudSvg>
        <Stamp x={1290} y={250} text="NOTHING CHANGED" t={t} at={tNo - 0.05} s={66} rot={-5} />
      </HudSvg>
    </AbsoluteFill>
  );
};
const FixC: ShotFC = ({ t, f }) => {
  const tSand = a(9, "sandblasted"), tSeal = a(9, "seals"), tNever = a(9, "never");
  const h = heave(t, 14);
  const tx = 900, deckY = 600 + h;
  const leak = k(t, tSeal - 0.1, 0.3);
  return (
    <AbsoluteFill>
      <BlueBG cx={1200} cy={520} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <FixList t={t} />
        {/* the tower leg and the deck meeting it */}
        <path d={`M${tx - 14} 180 V940 M${tx + 14} 180 V940`} stroke={C.white} strokeWidth="5" />
        <T x={tx} y={160} s={24} f={MONO} c={C.line} anchor="middle" ls={4}>TOWER</T>
        <path d={`M${tx + 30} ${deckY} H1840`} stroke={C.white} strokeWidth="12" />
        <T x={1640} y={deckY + 50} s={22} f={MONO} c={C.line} ls={4}>DECK</T>
        {/* the hydraulic shock absorber between them */}
        <g opacity={ko(t, a(9, "hydraulic") - 0.15, 0.3)}>
          <rect x={tx + 30} y={480} width={220} height={52} rx={8} fill="rgba(158,240,255,.16)" stroke={leak > 0 ? C.pink : C.cyan} strokeWidth="4" />
          <path d={`M${tx + 250} 506 L${tx + 330} ${deckY - 6}`} stroke={C.cyan} strokeWidth="9" />
          <circle cx={tx + 330} cy={deckY - 6} r={10} fill={C.cyan} />
        </g>
        <Tag x={tx + 140} y={480} tx={tx + 300} ty={330} text="HYDRAULIC SHOCK ABSORBER" a={ko(t, a(9, "absorbers") - 0.1, 0.3)} pink={leak > 0} />
        {/* sandblasting before the paint: a spray of grit at the seals */}
        <g opacity={win(t, tSand - 0.2, tSeal + 1.2, 0.3)}>
          <path d={`M1420 300 L1300 420`} stroke={C.amber} strokeWidth="10" strokeLinecap="round" />
          {Array.from({ length: 46 }, (_, i) => {
            const u = ((t * 1.6 + i * 0.137) % 1), sp = (i % 7) / 7 - 0.5;
            const x = 1300 - u * (300 + 60 * sp), y = 420 + u * (70 + 90 * sp);
            return <circle key={i} cx={x} cy={y} r={2.6} fill={C.amber} opacity={1 - u * 0.7} />;
          })}
          <T x={1440} y={290} s={24} f={MONO} c={C.amber} ls={3}>SANDBLASTING · BEFORE PAINT</T>
        </g>
        {/* the seals give: oil drips */}
        <g opacity={leak}>
          {Array.from({ length: 6 }, (_, i) => {
            const u = ((t - tSeal) * 0.9 + i / 6) % 1;
            return <path key={i} d={`M${tx + 80 + i * 26} ${536 + u * 330} q-6 12 0 16 q6 -4 0 -16`} fill={C.pink} opacity={leak * (1 - u)} />;
          })}
          <T x={tx + 140} y={940} s={34} f={BIG} c={C.pink} anchor="middle" ls={4}>SEALS DAMAGED</T>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={1400} y={810} text="NEVER WORKED" t={t} at={tNever - 0.05} s={70} rot={-6} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── 2D: the professor and the wind tunnel ───────── */
const ModelH: React.FC<{ x: number; y: number; s: number; rot: number; dy: number; col?: string }> = ({ x, y, s, rot, dy, col = C.pink }) => (
  <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${s})`}>
    <rect x={-100} y={-8} width={200} height={10} fill={C.white} />
    <rect x={-106} y={-20} width={10} height={40} fill="rgba(255,61,154,.5)" stroke={col} strokeWidth={3 / s} />
    <rect x={96} y={-20} width={10} height={40} fill="rgba(255,61,154,.5)" stroke={col} strokeWidth={3 / s} />
    <circle r={4 / s} fill={C.pink} />
  </g>
);
const Prof: ShotFC = ({ t, f }) => {
  const t0 = P.prof, tTun = a(11, "wind"), tMod = a(11, "scale");
  const fan = t * 14;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={480} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g opacity={ko(t, t0 + 0.1, 0.4)}>
          <T x={960} y={190} s={30} f={MONO} c={C.line} anchor="middle" ls={8}>UNIVERSITY OF WASHINGTON · SEATTLE</T>
        </g>
        {/* the campus hall, until the tunnel is drawn */}
        <g opacity={ko(t, t0 + 0.2, 0.5) * (1 - k(t, a(11, "built") - 0.4, 0.4))} stroke={C.white} fill="none" strokeWidth="3">
          <path d="M560 760 H1360 M600 760 V480 H1320 V760 M560 480 L960 320 L1360 480 Z" {...drawP(ko(t, t0 + 0.2, 1.2))} />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${660 + i * 86} 500 V740`} strokeWidth="6" opacity={ko(t, t0 + 0.6 + i * 0.06, 0.3)} />)}
          <circle cx={960} cy={420} r={34} strokeWidth="2.5" opacity={ko(t, t0 + 1.0)} />
          <path d="M880 760 V640 Q960 590 1040 640 V760" strokeWidth="3" opacity={ko(t, t0 + 1.1)} />
        </g>
        {/* the tunnel: intake, fan, test section, diffuser */}
        <g opacity={ko(t, a(11, "built") - 0.3, 0.4)} stroke={C.white} fill="none" strokeWidth="4">
          <path d={`M200 300 L420 380 H1500 L1760 300 M200 780 L420 700 H1500 L1760 780`} {...drawP(ko(t, a(11, "built") - 0.3, 1.0))} />
          <g transform={`translate(330 540)`}>
            <circle r={150} stroke={C.line} strokeWidth="2" />
            {[0, 1, 2, 3].map((i) => <path key={i} d="M0 0 C40 -40 30 -120 0 -140 C-20 -100 -20 -40 0 0" fill="rgba(184,194,255,.18)" stroke={C.white} strokeWidth="3" transform={`rotate(${fan * 57 + i * 90})`} />)}
            <circle r={18} fill={C.white} />
          </g>
          <rect x={820} y={380} width={320} height={320} stroke={C.cyan} strokeWidth="3" strokeDasharray="14 10" />
          <T x={980} y={735} s={22} f={MONO} c={C.cyan} anchor="middle" ls={4}>TEST SECTION</T>
        </g>
        <g opacity={ko(t, tTun - 0.1, 0.4)}>
          {[430, 480, 540, 600, 650].map((y, i) => <path key={y} d={`M480 ${y} H1480`} stroke={C.white} strokeWidth="2.5" strokeDasharray="30 24" strokeDashoffset={-(t * 220 + i * 19)} opacity={0.55} />)}
          <T x={1540} y={548} s={30} f={BIG} c={C.white} ls={4}>WIND →</T>
        </g>
        <g opacity={ko(t, tMod - 0.2, 0.4)}>
          <ModelH x={980} y={540} s={1.1} rot={0} dy={2 * Math.sin(t * 3)} />
          <Tag x={1080} y={520} tx={1180} ty={300} text="SCALE MODEL OF THE BRIDGE" a={ko(t, tMod, 0.3)} pink />
        </g>
      </svg>
      <HudSvg>
        <NameCard x={90} y={960} t={t} at={a(10, "Frederick") - 0.15} out={1e9} name="PROF. F. B. FARQUHARSON" role="UNIVERSITY OF WASHINGTON" />
        <T x={960} y={260} s={64} f={BIG} c={C.white} anchor="middle" ls={5} a={win(t, a(10, "professor") - 0.15, a(11, "built") - 0.3, 0.25)} glow>THEY HIRED A PROFESSOR</T>
        <T x={960} y={260} s={64} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, a(11, "built") - 0.2)} glow>A WIND TUNNEL</T>
      </HudSvg>
    </AbsoluteFill>
  );
};
/** inside the test section: the model bounces… and once in a while, twists */
const Model: ShotFC = ({ t, f }) => {
  const tTw = a(13, "twisted"), tElse = a(13, "something");
  const tw = k(t, tTw - 0.3, 0.8);
  const bounce = (1 - tw) * 34 * Math.sin(t * 4.2);
  const rot = tw * 26 * Math.sin((t - tTw) * 3.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={520} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <rect x={400} y={200} width={1120} height={660} fill="rgba(8,11,38,.5)" stroke={C.cyan} strokeWidth="3" strokeDasharray="14 10" />
        <T x={420} y={236} s={22} f={MONO} c={C.cyan} ls={4}>TEST SECTION · END VIEW</T>
        {[300, 380, 460, 540, 620, 700, 780].map((y, i) => <path key={y} d={`M420 ${y} H1500`} stroke={C.white} strokeWidth="2" strokeDasharray="30 24" strokeDashoffset={-(t * 240 + i * 23)} opacity={0.3} />)}
        <path d="M600 540 H1320" stroke={C.line} strokeWidth="1.5" strokeDasharray="6 8" opacity={0.6} />
        <ModelH x={960} y={540} s={2.6} rot={rot} dy={bounce} col={tw > 0.5 ? C.pink : C.white} />
        {/* the bounce / twist read-out */}
        <g transform="translate(1660 400)">
          <rect x={-110} y={-90} width={220} height={260} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
          <path d={`M-80 ${40 - bounce * 1.4} H80`} stroke={C.white} strokeWidth="6" opacity={1 - tw} />
          <path d={`M-80 ${40 - Math.tan((rot * Math.PI) / 180) * 80} L80 ${40 + Math.tan((rot * Math.PI) / 180) * 80}`} stroke={C.pink} strokeWidth="6" opacity={tw} />
          <T x={0} y={-50} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>MOTION</T>
          <T x={0} y={140} s={40} f={BIG} c={tw > 0.5 ? C.pink : C.white} anchor="middle" ls={4}>{tw > 0.5 ? "TWIST" : "BOUNCE"}</T>
        </g>
      </svg>
      <HudSvg>
        <T x={960} y={150} s={58} f={BIG} c={C.white} anchor="middle" ls={4} a={win(t, a(12) - 0.1, tElse - 0.2, 0.25)} glow>MOST OF THE TIME: UP AND DOWN</T>
        <T x={960} y={150} s={58} f={BIG} c={C.pink} anchor="middle" ls={4} a={ko(t, tElse - 0.1)} glow>ONCE IN A WHILE…</T>
        <Stamp x={960} y={940} text="IT TWISTED" t={t} at={tTw - 0.05} s={74} rot={-4} />
      </HudSvg>
    </AbsoluteFill>
  );
};
/** his warning (paraphrased, as the narration says) */
const Quote: ShotFC = ({ t, f }) => {
  const t0 = P.quote;
  const L = ["IF THAT KIND OF MOTION", "EVER HAPPENED ON THE REAL BRIDGE,", "IT WOULD BE THE END OF IT."];
  const at = [a(14, "if"), a(14, "ever"), a(14, "it")];
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g opacity={0.18}><ModelH x={960} y={560} s={5} rot={18 * Math.sin(t * 1.6)} dy={0} /></g>
        <T x={300} y={330} s={200} f={BIG} c={C.pink} a={ko(t, t0 + 0.1)}>“</T>
        {L.map((l, i) => <T key={i} x={360} y={430 + i * 110} s={i === 2 ? 92 : 76} f={BIG} c={i === 2 ? C.pink : C.white} ls={4} glow={i === 2}>{typed(l, t, at[i] - 0.1, 32)}</T>)}
        <T x={364} y={800} s={24} f={MONO} c={C.line} ls={4} a={ko(t, a(14, "end") + 0.2)}>— F. B. FARQUHARSON, LATER · IN SHORT</T>
      </svg>
    </AbsoluteFill>
  );
};
/** the calendar: report done 2 November; five days later */
const Cal: ShotFC = ({ t, f }) => {
  const t0 = P.cal, tRep = a(15, "finished"), tList = a(15, "list"), tFive = a(16);
  const cx0 = 180, cy0 = 330, cw = 120, ch = 100; // grid: Sun..Sat; 1 Nov 1940 was a Friday
  const cell = (d: number) => { const i = d + 4; return [cx0 + (i % 7) * cw, cy0 + Math.floor(i / 7) * ch] as const; };
  const hop = Math.min(5, Math.floor(clamp((t - tFive + 0.1) / 0.9) * 5.999));
  return (
    <AbsoluteFill>
      <BlueBG cx={760} cy={520} f={f} />
      <svg width={1920} height={1080} style={ABS}>
        <BlueDefs />
        <g opacity={ko(t, t0 + 0.05, 0.3)}>
          <T x={cx0} y={230} s={64} f={BIG} c={C.white} ls={5}>NOVEMBER 1940</T>
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <T key={i} x={cx0 + i * cw + cw / 2} y={290} s={26} f={MONO} c={C.line} anchor="middle">{d}</T>)}
          {Array.from({ length: 30 }, (_, i) => {
            const d = i + 1, [x, y] = cell(d);
            const big = d === 2 || d === 7;
            return (
              <g key={d}>
                <rect x={x + 4} y={y + 4} width={cw - 8} height={ch - 8} fill="rgba(184,194,255,.05)" stroke={C.line} strokeWidth="1.2" opacity={0.6} />
                <T x={x + 16} y={y + 42} s={big ? 40 : 30} f={BIG} c={d === 7 && hop >= 5 ? C.pink : C.white}>{String(d)}</T>
              </g>
            );
          })}
          {/* 2 Nov circled */}
          <g opacity={ko(t, a(15, "November") - 0.1, 0.3)}>
            <ellipse cx={cell(2)[0] + cw / 2} cy={cell(2)[1] + ch / 2} rx={58} ry={46} fill="none" stroke={C.cyan} strokeWidth="4" {...drawP(ko(t, a(15, "November") - 0.1, 0.5))} />
          </g>
          {/* the hop to the 7th */}
          {Array.from({ length: hop }, (_, i) => {
            const [x0, y0] = cell(2 + i), [x1, y1] = cell(3 + i);
            return <path key={i} d={`M${x0 + cw / 2} ${y0 + 20} Q${(x0 + x1) / 2 + cw / 2} ${Math.min(y0, y1) - 40} ${x1 + cw / 2} ${y1 + 20}`} stroke={C.pink} strokeWidth="3" fill="none" strokeDasharray="8 7" />;
          })}
          {hop >= 5 && <ellipse cx={cell(7)[0] + cw / 2} cy={cell(7)[1] + ch / 2} rx={58} ry={46} fill="none" stroke={C.pink} strokeWidth="6" />}
          <T x={cx0 + 3.5 * cw} y={cy0 + 5 * ch + 70} s={56} f={BIG} c={C.pink} anchor="middle" ls={5} a={ko(t, tFive - 0.1)} glow>+5 DAYS</T>
        </g>
        {/* the report */}
        <g opacity={ko(t, tRep - 0.2, 0.35)} transform={`translate(${1130 + 60 * (1 - easeOut(k(t, tRep - 0.2, 0.5)))} 200) rotate(3)`}>
          <rect x={0} y={0} width={640} height={640} fill="rgba(240,236,224,.95)" />
          <T x={40} y={70} s={40} f={BIG} c="#1b1f3a" ls={4}>WIND TUNNEL STUDY</T>
          <T x={40} y={110} s={22} f={MONO} c="#1b1f3a" ls={2}>F. B. FARQUHARSON · 2 NOV 1940</T>
          <path d="M40 130 H600" stroke="#1b1f3a" strokeWidth="2" />
          <T x={40} y={200} s={30} f={BIG} c={C.pink} ls={3} a={ko(t, tList - 0.1)}>RECOMMENDED FIXES</T>
          <T x={40} y={260} s={26} f={MONO} c="#1b1f3a">{typed("1. CUT HOLES IN THE SOLID GIRDERS", t, tList + 0.1, 40)}</T>
          <T x={40} y={310} s={26} f={MONO} c="#1b1f3a">{typed("   SO THE WIND PASSES THROUGH", t, tList + 0.9, 40)}</T>
          <T x={40} y={370} s={26} f={MONO} c="#1b1f3a">{typed("2. OR ADD FAIRINGS TO SHAPE", t, tList + 1.6, 40)}</T>
          <T x={40} y={420} s={26} f={MONO} c="#1b1f3a">{typed("   THE DECK FOR THE WIND", t, tList + 2.3, 40)}</T>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
// …too late: 7 November, the span twisting (drone arc)
const Late = shot3D(clk("late", 4.0), {
  cue: { tw0: 0, twA: 0.5, twGrow: 0 }, shake: 0.003, drift: 0,
  keys: [K(4.0, [-55, 100, -75], [-215, DY, 0], 50), K(6.6, [-95, 86, 62], [-215, DY, 0], 50)],
}, ({ t }) => (
  <HudSvg>
    <Stamp x={960} y={880} text="TOO LATE" t={t} at={a(16, "too") - 0.05} s={96} rot={-5} />
  </HudSvg>
));

const COMPS: Record<string, ShotFC> = {
  card: Card, build: Build, dusk: Dusk, gertie: Gertie, opened: Opened, pov: Pov, ride: Ride, fixA: FixA, fixB: FixB, fixC: FixC,
  prof: Prof, model: Model, quote: Quote, cal: Cal, late: Late,
};
export const S2: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section2 n={2} comps={COMPS} frames={S2_FRAMES} t0={t0} title="GALLOPING GERTIE" />;
export const S2_LOOK = [
  1.6, a(0, "finished") + 0.3, a(1, "several") + 0.3, a(2, "Galloping") + 0.6, a(3, "kept"), a(4, "sink") + 0.3, a(5, "ride"), a(6, "amused") + 0.2,
  a(7, "cables") + 0.4, a(7, "snapped") + 0.5, a(8, "Nothing") + 0.2, a(9, "sandblasted") + 0.4, a(9, "never") + 0.4, a(10, "Frederick") + 0.8,
  a(11, "tunnel") + 0.4, a(12, "bounced"), a(13, "twisted") + 0.4, a(14, "end") + 0.3, a(15, "list") + 1.5, a(16, "later"), a(16, "too") + 0.3,
];
