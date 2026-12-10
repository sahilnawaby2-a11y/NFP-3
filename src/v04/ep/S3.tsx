// Toonprint · 002 · chapter 3 · NOVEMBER SEVENTH — the morning wind, the cable band slips, the twist (centre line,
// opposite halves, 5 s period), the people on the deck (editor, dog, truck drivers, professor) and the fall; the film.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { DY, HALF, TOP } from "../h3d/bridge";
import { Cast } from "../h3d/people";
import { W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, ChapterCard, Chip, Gauge, HudSvg, MONO, NameCard, Section2, ShotFC, Stamp, T, TECH,
  drawP, easeOut, ko, shot3D, typed, win, mixv, clamp,
} from "./tp";

const Wt = W[3];
const a = Wt.at;
const P = Object.fromEntries(PLAN[3].map((s) => [s.id, s.at]));
export const S3_FRAMES = Math.round(Wt.END * 30);
const F = (s: number) => Math.round(s * 30);
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];
const clk = (id: string, t0: number, sp = 1) => (t: number) => t0 + (t - P[id]) * sp;
const CUT = HALF - 200;
const MORN = { vA: 1.0, vN: 3, v2A: 0.45, v2N: 7, wind: 1, windA: 0.5 };
const TW = (A: number) => ({ tw0: -10, twA: A, twGrow: 0, twMax: 0.9, wind: 1, windA: 0.45 });

/* ───────── the people (chapter seconds = scene seconds) ───────── */
const CX = HALF - 137; // the editor's car
const tGet = a(12, "Coatsworth"), tBack = a(13), tThrown = a(13, "thrown"), tCrawl = a(14);
const tTips = a(15, "tips"), tDrv = a(15, "Its"), tProf = a(16), tReach = a(17, "reaches"), tOpen = a(17, "opens"), tBite = a(18, "bites"), tStag = a(19);
const CAST: Cast = {
  people: [
    {
      who: "editor", keys: [
        [tGet, CX + 1.6, 0.4, "stand", "shock"],
        [tGet + 0.9, CX + 1.8, 0.5, "march", "shock"],
        [tBack - 0.1, CX + 5.5, 0.9, "stand", "nervous"],
        [tBack + 0.3, CX + 5.5, 0.9, "march", "nervous"],
        [tThrown, CX + 2.6, 0.6, "fall", "shock", "up"],
        [tCrawl - 0.2, CX + 2.4, 0.6, "crawl"],
        [tCrawl + 60, CX + 2.4 + 0.45 * 60, 0.6, "crawl"],
      ],
    },
    { who: "drv1", keys: [[tDrv, HALF - 58, 0.2, "stand", "shock"], [tDrv + 0.5, HALF - 57.6, 0.0, "march", "nervous"], [tDrv + 30, HALF - 15, -0.6, "march", "nervous"]] },
    { who: "drv2", keys: [[tDrv + 0.3, HALF - 61, -0.4, "stand", "shock"], [tDrv + 0.8, HALF - 60.4, -0.6, "march", "nervous"], [tDrv + 30, HALF - 19, -1.4, "march", "nervous"]] },
    {
      who: "prof", keys: [
        [tProf - 0.4, CX + 11, 0.6, "march", "stern"],
        [tReach + 0.2, CX + 1.2, 0.2, "stand", "nervous", "reach"],
        [tBite, CX + 1.2, 0.2, "stand", "pained", "hurt"],
        [tStag, CX + 1.4, 0.3, "stroll", "pained", "hurt"],
        [tStag + 3, CX + 6.5, 0.8, "stroll", "dazed"],
      ],
    },
  ],
  dog: [
    [0, -0.9, 1.12, 0, "sit"],
    [tGet - 0.6, -0.9, 1.08, 0.1, "cower"],
    [tOpen, -0.3, 0.85, -0.75, "cower"],
    [tBite - 0.05, -0.15, 0.8, -0.98, "bite"],
    [tBite + 0.9, -0.5, 0.8, -0.5, "cower"],
  ],
};
const DECKP = { ...TW(0.42), cars: 2, slide: 1.3, tipAt: tTips, camDeck: 1 }; // the camera rides the deck: it never dips under the tilted road, and the horizon rolls
const pc = (keys: CamKey[], extra: object = {}) => ({ cue: DECKP, cast: CAST, drift: 0, keys, ...extra });

/* ───────── 3D shots ───────── */
const Wind = shot3D(clk("wind", 0), {
  cue: { ...MORN, windA: 0.65 }, drift: 0, shake: 0.002,
  keys: [K(0, [-820, 26, -420], [-120, DY + 10, 0], 32), K(5, [-720, 30, -330], [-120, DY + 10, 0], 32)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(0) - 0.1} out={P.gallop + 0.6} big="NOV 7 · MORNING" small="THE NARROWS" smallAt={a(0, "Narrows") - 0.1} />
    <Gauge x={1660} y={830} t={t} at={a(0, "40") - 0.6} v={42} />
  </HudSvg>
));
const Gallop = shot3D(clk("gallop", 0), {
  cue: MORN, drift: 0, shake: 0.003,
  keys: [K(0, [140, DY + 1.6, -4.4], [-320, DY + 2.5, -2.5], 40), K(4, [104, DY + 1.55, -4.4], [-360, DY + 2.5, -2.5], 40)],
}, ({ t }) => (
  <HudSvg>
    <Stamp x={1450} y={880} text="HARDER THAN USUAL" t={t} at={a(1, "Harder") - 0.05} s={60} rot={-4} />
  </HudSvg>
));
const T0 = a(5, "twist") - 0.2;
const Twist = shot3D((t) => t - T0, {
  cue: { tw0: 0, twA: 0.22, twGrow: 0.05, twMax: 0.45, vA: 0.8, vN: 3, wind: 1, windA: 0.45, camDeck: 1 }, drift: 0, shake: 0.003,
  keys: [K(-3, [-150, DY + 1.5, 1.8], [-420, DY + 4, 1.8], 46), K(3, [-164, DY + 1.5, 1.8], [-420, DY + 4, 1.8], 46)],
}, ({ t }) => (
  <HudSvg>
    <T x={960} y={930} s={60} f={BIG} c={C.white} anchor="middle" ls={4} a={win(t, a(5), a(5, "And") - 0.05, 0.15)}>BOUNCE</T>
    <T x={960} y={930} s={60} f={BIG} c={C.pink} anchor="middle" ls={4} a={ko(t, a(5, "twist") - 0.05, 0.2)} glow>TWIST</T>
  </HudSvg>
));
// the section cut: the centre line (pink dot) stays put while the edges swap
const Center = shot3D(clk("center", 0.6), {
  cue: { ...TW(0.38), cut: CUT, wind: 0 }, drift: 0,
  keys: [K(0, [CUT - 30, DY + 1.5, 0.5], [CUT, DY - 0.4, 0], 42), K(7, [CUT - 26, DY + 1.2, 1.2], [CUT, DY - 0.4, 0], 42)],
}, ({ t }) => {
  const on = ko(t, a(6, "center") - 0.1, 0.3);
  return (
    <HudSvg>
      <g opacity={on}>
        <circle cx={960} cy={598} r={16} fill="none" stroke={C.pink} strokeWidth="5" />
        <circle cx={960} cy={598} r={5} fill={C.pink} />
        <path d="M960 120 V1000" stroke={C.pink} strokeWidth="2.5" strokeDasharray="12 10" opacity={0.75} />
        <T x={990} y={170} s={30} f={MONO} c={C.pink} ls={3}>CENTRE LINE</T>
        <T x={990} y={206} s={22} f={MONO} c={C.line} ls={3} a={ko(t, a(6, "still") - 0.1)}>STAYS STILL</T>
      </g>
      <T x={330} y={300} s={56} f={BIG} c={C.white} anchor="middle" ls={3} a={win(t, a(7, "lifts") - 0.1, a(7, "Then"), 0.2)}>ONE EDGE ▲</T>
      <T x={1590} y={860} s={56} f={BIG} c={C.pink} anchor="middle" ls={3} a={win(t, a(7, "drops") - 0.1, a(7, "Then"), 0.2)}>THE OTHER ▼</T>
      <T x={960} y={960} s={60} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, a(7, "swap") - 0.1, 0.2)}>THEN THEY SWAP</T>
    </HudSvg>
  );
});
// from high over the west tower: the two halves roll against each other
const Halves = shot3D(clk("halves", 0.4), {
  cue: TW(0.48), drift: 0, shake: 0.002,
  keys: [K(0, [-HALF - 70, 150, -60], [0, DY, 0], 44), K(4, [-HALF - 40, 135, -40], [0, DY, 0], 44)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(8, "opposite") - 0.15} out={P.period + 1} big="OPPOSITE DIRECTIONS" small="WEST HALF ↺ · EAST HALF ↻" smallAt={a(8, "opposite") + 0.3} />
  </HudSvg>
));
const Coats = shot3D((t) => t, pc([K(P.coats, [CX - 6, DY + 1.0, 3.6], [CX, DY + 0.9, -2.6], 38), K(P.tubby, [CX - 3.5, DY + 1.0, 3.4], [CX, DY + 0.9, -2.6], 38)], { cue: { ...DECKP, slide: 0.35 }, dof: 8, shake: 0.003 }), ({ t }) => (
  <HudSvg>
    <NameCard x={90} y={920} t={t} at={a(10, "Leonard") - 0.1} out={P.tubby + 0.1} name="LEONARD COATSWORTH" role="EDITOR · TACOMA NEWS TRIBUNE" />
  </HudSvg>
));
const Tubby = shot3D((t) => t, pc([K(P.tubby, [CX + 0.4, DY + 1.8, 2.3], [CX + 0.9, DY + 1.4, -2.6], 30), K(P.slide, [CX + 0.6, DY + 1.75, 1.9], [CX + 0.9, DY + 1.4, -2.6], 27)], { cue: { ...DECKP, slide: 0.35, hero: 0, camDeck: 0 }, dof: 0, shake: 0.002,
  // inside the car, from the passenger seat looking back at the rear seat: wherever the car slides, Tubby stays in frame
  rig: { car: 0, a: [[0.6, 1.52, 0.32], [-1.0, 1.0, -0.05], 64], b: [[0.45, 1.5, 0.28], [-1.0, 0.98, -0.05], 58], t0: P.tubby, t1: P.slide, roll: 1 } }), ({ t }) => (
  <HudSvg>
    <NameCard x={90} y={920} t={t} at={a(11, "dog") - 0.1} out={P.slide + 0.1} name="TUBBY" role="THREE-LEGGED COCKER SPANIEL" pink />
  </HudSvg>
));
const Slide = shot3D((t) => t, pc([K(P.slide, [CX + 12, DY + 1.7, 1.2], [CX + 1, DY + 0.8, -1.2], 42), K(P.thrown, [CX + 11, DY + 1.6, 1.6], [CX + 1.5, DY + 0.8, -0.8], 42)], { shake: 0.004 }));
const Thrown = shot3D((t) => t, pc([K(P.thrown, [CX + 9, DY + 1.1, 3.6], [CX + 3.5, DY + 1.0, 0.2], 40), K(P.crawl, [CX + 8.5, DY + 1.0, 3.4], [CX + 3, DY + 0.8, 0.4], 40)], { shake: 0.005 }));
const Crawl = shot3D((t) => t, pc([K(P.crawl, [CX + 8.5, DY + 0.55, 1.8], [CX + 3, DY + 0.45, 0.6], 40), K(P.truck, [CX + 10.5, DY + 0.55, 2.0], [CX + 5, DY + 0.45, 0.6], 40)], { dof: 9, shake: 0.004 }));
const Truck = shot3D((t) => t, pc([K(P.truck, [HALF - 44, DY + 2.1, -4.2], [HALF - 59, DY + 1.3, 1.6], 42), K(P.prof, [HALF - 42, DY + 2.0, -3.6], [HALF - 59, DY + 1.3, 0.6], 42)], { shake: 0.004 }));
const Prof = shot3D((t) => t, pc([K(P.prof, [CX - 3.5, DY + 1.45, 3.0], [CX + 9, DY + 1.2, 0.4], 40), K(P.door, [CX - 3, DY + 1.4, 2.8], [CX + 5, DY + 1.2, 0.4], 40)], { dof: 7, shake: 0.003 }), ({ t }) => (
  <HudSvg>
    <NameCard x={90} y={920} t={t} at={a(16, "Professor") - 0.1} out={P.door + 0.1} name="PROF. F. B. FARQUHARSON" role="UNIVERSITY OF WASHINGTON" />
  </HudSvg>
));
const Door = shot3D((t) => t, pc([K(P.door, [CX + 4.6, DY + 1.35, 2.6], [CX + 0.6, DY + 1.0, -1.0], 40), K(P.bite, [CX + 3.8, DY + 1.3, 2.3], [CX + 0.6, DY + 1.0, -1.0], 38)], { dof: 8, shake: 0.003 }));
const Bite = shot3D((t) => t, pc([K(P.bite, [CX - 3.4, DY + 1.2, 1.4], [CX + 0.7, DY + 0.95, -0.7], 40), K(P.back, [CX - 3.0, DY + 1.2, 1.2], [CX + 0.7, DY + 0.95, -0.7], 37)], { dof: 9, shake: 0.004 }));
const Back = shot3D((t) => t, pc([K(P.back, [CX + 12, DY + 1.4, 2.6], [CX + 3, DY + 1.0, 0.2], 42), K(P.snap, [CX + 12.5, DY + 1.4, 2.8], [CX + 4, DY + 1.0, 0.4], 42)], { shake: 0.004 }));
// the fall: the first piece lets go 1.2 s into "snap"
const TF = P.snap + 1.4;
const FALL = { tw0: -10, twA: 0.52, twGrow: 0, twMax: 0.9, fall: 6, wind: 1, windA: 0.45, cars: 2, slide: 1.3 };
const Snap = shot3D((t) => 6 + (t - TF), {
  cue: FALL, drift: 0, shake: 0.005,
  keys: [K(3, [HALF - 34, TOP - 38, -15], [120, DY - 2, 0], 42), K(10, [HALF - 36, TOP - 40, -14], [100, DY - 12, 0], 40)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(20) - 0.1} out={P.fall + 0.6} big="≈ 11:00 AM" small="SUSPENDERS SNAP · ONE AFTER ANOTHER" smallAt={a(20, "suspenders") - 0.1} />
  </HudSvg>
));
const Fall = shot3D((t) => 6 + (t - TF), {
  cue: FALL, drift: 0, shake: 0.007,
  keys: [K(8, [-110, 16, -360], [60, 26, 0], 38), K(14, [-100, 14, -330], [60, 14, 0], 36)],
});

/* ───────── 2D shots ───────── */
const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={3} title="NOVEMBER SEVENTH" sub="THE LAST MORNING · 7 NOV 1940" />;

/** the cable band at midspan slips; the cable halves go uneven; bounce turns into twist */
const Band: ShotFC = ({ t, f }) => {
  const t10 = a(2), slip = a(3, "slips"), uneven = a(4, "two"), change = a(4, "motion");
  const sl = ko(t, slip - 0.1, 0.5);
  const hand = mixv(t, t10, t10 + 1.6, 0, 1);
  // side view: the main cable (a gentle curve) over the deck, the band and its two diagonal ties
  const cy = (x: number) => 700 - ((x - 960) / 600) ** 2 * 280; // the cable sags: lowest (3 ft over the deck) at midspan
  const bx = 960 - 70 * sl;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={520} f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <BlueDefs />
        {/* clock */}
        <g transform="translate(250 250)" opacity={ko(t, P.band, 0.3)}>
          <circle r={110} fill="rgba(8,11,38,.82)" stroke={C.line} strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${Math.sin((i * Math.PI) / 6) * 92} ${-Math.cos((i * Math.PI) / 6) * 92} L${Math.sin((i * Math.PI) / 6) * 104} ${-Math.cos((i * Math.PI) / 6) * 104}`} stroke={C.line} strokeWidth="4" />)}
          <path d={`M0 0 L${Math.sin(((10 + hand * 0.12) / 12) * 2 * Math.PI) * 55} ${-Math.cos(((10 + hand * 0.12) / 12) * 2 * Math.PI) * 55}`} stroke={C.white} strokeWidth="8" strokeLinecap="round" />
          <path d={`M0 0 L${Math.sin(hand * 0.12 * 2 * Math.PI) * 82} ${-Math.cos(hand * 0.12 * 2 * Math.PI) * 82}`} stroke={C.pink} strokeWidth="5" strokeLinecap="round" />
          <circle r={8} fill={C.pink} />
          <T x={0} y={160} s={30} f={BIG} c={C.white} anchor="middle" ls={3}>SHORTLY AFTER 10:00</T>
        </g>
        {/* the cable */}
        <g opacity={ko(t, P.band + 0.2, 0.4)}>
          <path d={Array.from({ length: 41 }, (_, i) => { const x = 380 + i * 29; return `${i ? "L" : "M"}${x} ${cy(x)}`; }).join(" ")} stroke={C.white} strokeWidth="26" fill="none" opacity={0.95} />
          <path d={Array.from({ length: 41 }, (_, i) => { const x = 380 + i * 29; return `${i ? "L" : "M"}${x} ${cy(x) - 7}`; }).join(" ")} stroke={C.bg} strokeWidth="3" fill="none" strokeDasharray="14 10" />
          <T x={1500} y={cy(1500) - 40} s={24} f={MONO} c={C.line} ls={3}>NORTH MAIN CABLE</T>
          {/* deck + suspenders */}
          <rect x={380} y={820} width={1160} height={44} fill="rgba(184,194,255,.08)" stroke={C.line} strokeWidth="2.5" />
          {Array.from({ length: 21 }, (_, i) => { const x = 400 + i * 56; if (Math.abs(x - 960) < 60) return null; return <path key={i} d={`M${x} ${cy(x) + 12} V820`} stroke={C.line} strokeWidth="2" opacity={0.6} />; })}
          <T x={400} y={900} s={22} f={MONO} c={C.line} ls={3}>DECK · MIDSPAN</T>
        </g>
        {/* the band and its ties */}
        <g opacity={ko(t, a(3) - 0.1, 0.3)}>
          <path d={`M${bx} ${cy(bx) + 14} L760 820 M${bx} ${cy(bx) + 14} L1160 820`} stroke={sl > 0.3 ? C.pink : C.cyan} strokeWidth="4" />
          <rect x={bx - 34} y={cy(bx) - 30} width={68} height={60} rx={8} fill={sl > 0.3 ? "rgba(255,61,154,.25)" : "rgba(158,240,255,.2)"} stroke={sl > 0.3 ? C.pink : C.cyan} strokeWidth="4" />
          {[-18, 0, 18].map((d) => <circle key={d} cx={bx + d} cy={cy(bx) - 18} r={5} fill={C.white} />)}
          <T x={bx + 52} y={cy(bx) + 62} s={24} f={MONO} c={sl > 0.3 ? C.pink : C.cyan} ls={3}>CABLE BAND</T>
          {sl > 0 && <path d={`M1030 ${cy(1030) - 70} H${1030 - 120 * sl} l18 -12 M${1030 - 120 * sl} ${cy(1030) - 70} l18 12`} stroke={C.pink} strokeWidth="5" fill="none" opacity={sl} />}
        </g>
        {/* uneven halves */}
        <g opacity={ko(t, uneven - 0.1, 0.3)}>
          <path d={`M380 ${cy(380) - 80} H${bx - 6}`} stroke={C.pink} strokeWidth="3" />
          <path d={`M${bx + 6} ${cy(1540) - 80} H1540`} stroke={C.line} strokeWidth="3" />
          <T x={(380 + bx) / 2} y={cy(380) - 96} s={30} f={BIG} c={C.pink} anchor="middle" ls={3}>WEST HALF +</T>
          <T x={(bx + 1540) / 2} y={cy(1540) - 96} s={30} f={BIG} c={C.line} anchor="middle" ls={3}>EAST HALF −</T>
        </g>
        {/* motion changes: bounce → twist */}
        <g transform="translate(1660 250)" opacity={ko(t, change - 0.2, 0.3)}>
          <rect x={-170} y={-120} width={340} height={240} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
          {(() => {
            const tw = ko(t, change + 0.3, 0.4);
            const y = (1 - tw) * 26 * Math.sin(t * 5), r = tw * 22 * Math.sin(t * 3.2);
            return (
              <g transform={`translate(0 ${y + 10}) rotate(${r})`}>
                <rect x={-110} y={-14} width={220} height={28} fill="rgba(184,194,255,.15)" stroke={tw > 0.5 ? C.pink : C.white} strokeWidth="4" />
                <circle r={5} fill={C.pink} />
              </g>
            );
          })()}
          <T x={0} y={-82} s={22} f={MONO} c={C.line} anchor="middle" ls={3}>DECK MOTION</T>
          <T x={0} y={100} s={34} f={BIG} c={ko(t, change + 0.3, 0.4) > 0.5 ? C.pink : C.white} anchor="middle" ls={3}>{ko(t, change + 0.3, 0.4) > 0.5 ? "TWIST" : "BOUNCE"}</T>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={960} y={170} text="SOMETHING SMALL BREAKS" t={t} at={a(2, "breaks") - 0.1} s={54} rot={-3} out={a(3) + 0.4} />
        <Stamp x={960} y={980} text="SLIP" t={t} at={slip} s={86} rot={-6} out={uneven - 0.2} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/** twist angle over time: one twist every ~5 s, each bigger */
const Period: ShotFC = ({ t, f }) => {
  const s0 = P.period, x0 = 220, x1 = 1700, y0 = 560, span = 26; // seconds on the axis
  const px = (s: number) => x0 + (s / span) * (x1 - x0);
  const draw = clamp((t - s0 - 0.2) / 3.2);
  const pts: string[] = [];
  for (let i = 0; i <= 300 * draw; i++) {
    const s = (i / 300) * span, A = 40 + 7.5 * s;
    pts.push(`${i ? "L" : "M"}${px(s).toFixed(1)} ${(y0 - A * Math.sin((2 * Math.PI * s) / 5)).toFixed(1)}`);
  }
  const big = a(9, "bigger");
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <BlueDefs />
        <g opacity={ko(t, s0, 0.3)}>
          <path d={`M${x0} ${y0} H${x1 + 40} M${x0} 230 V890`} stroke={C.line} strokeWidth="2.5" />
          {Array.from({ length: 6 }, (_, i) => <g key={i}><path d={`M${px(i * 5)} ${y0 - 8} V${y0 + 8}`} stroke={C.line} strokeWidth="2" /><T x={px(i * 5)} y={y0 + 40} s={20} f={MONO} c={C.line} anchor="middle">{`${i * 5}s`}</T></g>)}
          <T x={x0 - 20} y={240} s={22} f={MONO} c={C.line} anchor="end" ls={2}>TWIST</T>
          <T x={x1 + 40} y={y0 - 16} s={22} f={MONO} c={C.line} anchor="end" ls={2}>TIME</T>
        </g>
        <path d={pts.join(" ")} stroke={C.pink} strokeWidth="5" fill="none" filter="url(#softGlow)" />
        {/* one period */}
        <g opacity={ko(t, a(9, "5") - 0.2, 0.3)}>
          <path d={`M${px(1.25)} 250 V300 M${px(6.25)} 250 V300 M${px(1.25)} 275 H${px(6.25)}`} stroke={C.white} strokeWidth="3" />
          <T x={(px(1.25) + px(6.25)) / 2} y={258} s={40} f={BIG} c={C.white} anchor="middle" ls={3}>≈ 5 SECONDS</T>
        </g>
        {/* growing envelope */}
        <path d={`M${px(0)} ${y0 - 40} L${px(span)} ${y0 - 40 - 7.5 * span}`} stroke={C.cyan} strokeWidth="2.5" strokeDasharray="10 8" opacity={ko(t, big - 0.3, 0.4)} />
        <T x={px(span) - 10} y={y0 - 40 - 7.5 * span - 18} s={30} f={BIG} c={C.cyan} anchor="end" ls={3} a={ko(t, big - 0.2, 0.3)}>EACH ONE BIGGER</T>
      </svg>
    </AbsoluteFill>
  );
};

/** the film: two men from a camera shop; 16 fps shot, 24 fps played → 50% too fast */
const Film: ShotFC = ({ t, f }) => {
  const s22 = P.film, s24 = a(24), sixteen = a(24, "16"), tf = a(24, "24");
  const roll = t * 260;
  return (
    <AbsoluteFill>
      <BlueBG cx={760} cy={520} f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <BlueDefs />
        {/* a 1940 film camera on a tripod */}
        <g transform="translate(470 470)" opacity={ko(t, s22, 0.4)} stroke={C.white} strokeWidth="3.5" fill="none">
          <rect x={-150} y={-60} width={300} height={170} rx={10} fill="rgba(184,194,255,.06)" {...drawP(ko(t, s22, 0.6))} />
          {[-80, 80].map((x) => (
            <g key={x} transform={`translate(${x} -130) rotate(${roll * (x < 0 ? 1 : 1.1)})`}>
              <circle r={70} {...drawP(ko(t, s22 + 0.2, 0.6))} />
              {[0, 120, 240].map((r) => <path key={r} d={`M0 0 L${Math.cos((r * Math.PI) / 180) * 58} ${Math.sin((r * Math.PI) / 180) * 58}`} strokeWidth="3" />)}
            </g>
          ))}
          <path d="M150 0 h60 v70 h-60" />
          <circle cx={240} cy={35} r={34} />
          <path d="M-20 110 L-90 330 M20 110 L90 330 M0 110 V330" strokeWidth="3" />
          <T x={0} y={200} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>16 MM · HAND-CRANKED</T>
        </g>
        <g opacity={ko(t, s22 + 0.3, 0.3)}>
          <T x={470} y={140} s={22} f={MONO} c={C.line} anchor="middle" ls={4}>A LOCAL CAMERA SHOP</T>
        </g>
        {/* film strip */}
        <g opacity={ko(t, a(23) - 0.2, 0.4)}>
          <rect x={900} y={300} width={920} height={170} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
          {Array.from({ length: 8 }, (_, i) => {
            const x = 910 + ((i * 130 - (t * 90) % 130) + 1040) % 1040;
            return (
              <g key={i}>
                <rect x={x} y={322} width={110} height={126} fill="rgba(184,194,255,.08)" stroke={C.line} strokeWidth="2" />
                <path d={`M${x + 10} 420 L${x + 40} 400 L${x + 70} 404 L${x + 100} 384`} stroke={C.white} strokeWidth="3" fill="none" transform={`rotate(${8 * Math.sin(i + t)} ${x + 55} 400)`} />
              </g>
            );
          })}
          <T x={900} y={286} s={22} f={MONO} c={C.line} ls={3}>SHOWN TO ENGINEERING STUDENTS EVER SINCE</T>
        </g>
        {/* the speed maths */}
        <g opacity={ko(t, s24 - 0.1, 0.3)} transform="translate(1360 690)">
          <rect x={-460} y={-130} width={920} height={300} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
          <T x={-420} y={-70} s={24} f={MONO} c={C.line} ls={3}>SHOT AT</T>
          <T x={-420} y={10} s={90} f={BIG} c={C.white} ls={3} a={ko(t, sixteen - 0.1, 0.3)}>16 FPS</T>
          <T x={40} y={-70} s={24} f={MONO} c={C.line} ls={3}>COPIED AS</T>
          <T x={40} y={10} s={90} f={BIG} c={C.white} ls={3} a={ko(t, tf - 0.1, 0.3)}>24 FPS</T>
          <T x={0} y={120} s={44} f={BIG} c={C.pink} anchor="middle" ls={3} a={ko(t, tf + 0.5, 0.3)}>24 ÷ 16 = 1.5×</T>
        </g>
      </svg>
      <HudSvg>
        <Chip t={t} at={a(22, "Barney") - 0.1} out={a(23) + 0.2} big="BARNEY ELLIOTT" small="+ HARBINE MONROE · FILMED IT ALL" smallAt={a(22, "Harbine") - 0.1} y={1000} />
        <Stamp x={1360} y={460} text="+50% TOO FAST" t={t} at={a(24, "50") - 0.05} s={64} rot={-5} out={s24 - 0.1} />
        <Stamp x={1640} y={940} text="+50% TOO FAST" t={t} at={tf + 0.9} s={54} rot={-4} />
      </HudSvg>
    </AbsoluteFill>
  );
};

const COMPS: Record<string, ShotFC> = {
  card: Card, wind: Wind, gallop: Gallop, band: Band, twist: Twist, center: Center, halves: Halves, period: Period,
  coats: Coats, tubby: Tubby, slide: Slide, thrown: Thrown, crawl: Crawl, truck: Truck, prof: Prof, door: Door, bite: Bite, back: Back,
  snap: Snap, fall: Fall, film: Film,
};
export const S3: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section2 n={3} comps={COMPS} frames={S3_FRAMES} t0={t0} title="NOVEMBER SEVENTH" />;
export const S3_LOOK = [
  1.6, P.wind + 1.5, P.gallop + 1.6, a(3, "slips") + 0.5, a(4, "motion") + 0.8, P.twist + 1.2, a(6, "still"), a(7, "swap") + 0.3, P.halves + 1.5, P.period + 3.5,
  P.coats + 1.4, P.tubby + 1.4, a(12, "gets") + 0.4, tThrown + 0.3, tCrawl + 1.0, tTips + 0.8, tDrv + 1.2, P.prof + 1.6, tOpen + 0.3, tBite + 0.3, tStag + 0.8,
  P.snap + 2.5, P.fall + 1.5, a(22, "Harbine"), tf0(),
];
function tf0() { return a(24, "24") + 1.2; }
void F; void TECH; void typed; void easeOut; void DY;
