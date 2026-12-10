// Toonprint · 002 · cold open: 7 Nov 1940 in fast 3D cuts (morning gallop → the twist → collapse), then the blueprint
// verdict (passed every calculation / killed by a steady wind and its own motion / the school answer is wrong) and the title.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { DY, HALF } from "../h3d/bridge";
import { W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, Chip, Elevation, EL, Gauge, HudSvg, MONO, Section2, ShotFC, Stamp, T, TECH, Wordmark2,
  drawP, ex, ey, k, ko, shot3D, typed, win, easeOut,
} from "./tp";

const Wt = W[0];
const a = Wt.at;
const P = Object.fromEntries(PLAN[0].map((s) => [s.id, s.at]));
export const S0_FRAMES = Math.round((Wt.END + 1.4) * 30);

// the morning: Gertie gallops in several waves, harder than usual (before the twist)
const MORN = { vA: 0.9, vN: 3, v2A: 0.35, v2N: 7, wind: 1, windA: 0.35 };
const TWIST = (A: number) => ({ tw0: -10, twA: A, twGrow: 0, twMax: 0.9, wind: 1, windA: 0.45 });
const X4 = -213; // the west quarter point: the twist is largest here
const CUT = HALF - 200;
/** scene clock: shot start → scene time t0, real speed */
const clk = (id: string, t0: number, sp = 1) => (t: number) => t0 + (t - P[id]) * sp;
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];

/* ───────── 3D shots ───────── */
const Drone = shot3D(clk("drone", 0), {
  cue: MORN, drift: 0, shake: 0.0015,
  keys: [K(0, [520, 250, -980], [-60, DY, 0], 34), K(2.8, [330, 120, -560], [-120, DY - 4, 0], 36)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={0.25} out={P.deck + 1.3} big="NOVEMBER 7, 1940" small="TACOMA, WASHINGTON" smallAt={a(0, "Tacoma")} />
  </HudSvg>
));
const Deck = shot3D(clk("deck", 0), {
  cue: MORN, drift: 0, shake: 0.0025,
  keys: [K(0, [-330, DY + 1.5, -4.2], [200, DY + 2.5, -2.5], 38), K(2.0, [-292, DY + 1.45, -4.2], [240, DY + 2.5, -2.5], 38)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={P.deck - 0.05} out={P.side} big="NOVEMBER 7, 1940" small="TACOMA, WASHINGTON" smallAt={-1} />
  </HudSvg>
));
const Side = shot3D(clk("side", 1), {
  cue: MORN, drift: 0, shake: 0.001,
  keys: [K(1, [-360, 70, -760], [60, 70, 0], 48), K(5, [-230, 66, -720], [80, 68, 0], 46)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(1, "third") - 0.05} out={P.wind} big="3RD-LONGEST SUSPENSION BRIDGE" small="IN THE WORLD · OPENED JULY 1, 1940" smallAt={a(1, "world") - 0.2} />
    <g opacity={ko(t, a(1, "four") - 0.1, 0.25)} transform={`translate(1560 190)`}>
      <rect x={-150} y={-60} width={300} height={120} fill="rgba(8,11,38,.84)" stroke={C.pink} strokeWidth="2.5" />
      <T x={0} y={-24} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>AGE</T>
      <T x={0} y={40} s={64} f={BIG} c={C.pink} anchor="middle" ls={3} glow>4 MONTHS</T>
    </g>
  </HudSvg>
));
const Wind = shot3D(clk("wind", 2), {
  cue: { ...MORN, windA: 0.6 }, drift: 0, shake: 0.002,
  keys: [K(2, [-760, 18, -300], [-180, DY + 6, 0], 34), K(5, [-690, 24, -250], [-180, DY + 6, 0], 34)],
}, ({ t }) => (
  <HudSvg>
    <Gauge x={1660} y={830} t={t} at={a(2, "40") - 0.5} v={42} />
  </HudSvg>
));
const GaugeShot = shot3D(clk("gauge", 4), {
  cue: { ...MORN, windA: 0.6 }, drift: 0, shake: 0.0025,
  keys: [K(4, [-395, DY + 1.6, -4.6], [-428, DY + 60, -2], 52), K(6.5, [-388, DY + 1.6, -4.4], [-428, DY + 66, -2], 48)],
}, ({ t }) => (
  <HudSvg>
    <Gauge x={1660} y={830} t={t} at={P.gauge - 1} v={42} />
    <T x={1660} y={600} s={64} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, a(2, "Strong") - 0.05, 0.2)} glow>STRONG</T>
    <Stamp x={760} y={880} text="NOT A STORM" t={t} at={a(2, "storm") - 0.05} s={70} rot={-5} />
  </HudSvg>
));
// the twist starts on "twist": tw0 = 0 at that word, growing
const T0 = a(3, "twist") - 0.15;
const Pov = shot3D((t) => t - T0, {
  cue: { tw0: 0, twA: 0.2, twGrow: 0.06, twMax: 0.5, vA: 0.6, vN: 3, wind: 1, windA: 0.45, camDeck: 1 }, drift: 0, shake: 0.003,
  keys: [K(-2, [-150, DY + 1.5, -1.8], [-420, DY + 4, -1.8], 46), K(3, [-162, DY + 1.5, -1.8], [-420, DY + 4, -1.8], 46)],
});
// from the centre line (it stays still): the north edge climbs against the far shore…
const Rise = shot3D(clk("rise", -0.7, 1.15), {
  cue: TWIST(0.3), drift: 0, shake: 0.002,
  keys: [K(-1, [X4 + 3, DY + 1.25, -0.4], [X4 - 7, DY + 1.0, 20], 52), K(2, [X4 + 2, DY + 1.25, -0.4], [X4 - 8, DY + 1.0, 20], 52)],
}, ({ t }) => <HudSvg><Tag2 t={t} at={a(4, "rises") - 0.1} out={P.falls} text="NORTH EDGE ▲" x={1220} y={300} /></HudSvg>);
// …while the south edge drops
const Falls = shot3D(clk("falls", 0.2, 1.15), {
  cue: TWIST(0.32), drift: 0, shake: 0.002,
  keys: [K(0, [X4 + 3, DY + 1.25, 0.4], [X4 - 7, DY + 0.6, -20], 52), K(2, [X4 + 2, DY + 1.25, 0.4], [X4 - 8, DY + 0.6, -20], 52)],
}, ({ t }) => <HudSvg><Tag2 t={t} at={a(4, "falls") - 0.1} out={P.section} text="SOUTH EDGE ▼" x={700} y={760} pink /></HudSvg>);
// the deck in section: it see-saws about its centre line
const Section = shot3D(clk("section", 1.2), {
  cue: { ...TWIST(0.36), cut: CUT, wind: 0 }, drift: 0, dof: 0,
  keys: [K(1, [CUT - 22, DY + 2.4, 5], [CUT, DY - 0.4, 0.5], 44), K(4, [CUT - 18, DY + 1.6, 6.5], [CUT, DY - 0.4, 0.5], 44)],
}, ({ t }) => <HudSvg><Tag2 t={t} at={a(4, "switch") - 0.1} out={P.drone2} text="THEN THEY SWITCH" x={1240} y={250} /></HudSvg>);
const Drone2 = shot3D(clk("drone2", 0.5), {
  cue: TWIST(0.45), drift: 0, shake: 0.003,
  keys: [K(0.5, [-40, 105, -85], [-215, DY, 0], 50), K(4.5, [-105, 82, 70], [-215, DY, 0], 50)],
});
const Pov2 = shot3D(clk("pov2", 0.4), {
  cue: { ...TWIST(0.56), camDeck: 1 }, drift: 0, shake: 0.004,
  keys: [K(0, [-190, DY + 1.5, 1.6], [-420, DY + 3, 1.6], 50), K(3, [-205, DY + 1.5, 1.6], [-420, DY + 3, 1.6], 50)],
}, ({ t }) => (
  <HudSvg>
    <g opacity={ko(t, P.pov2 + 0.2, 0.25)} transform="translate(1600 180)">
      <rect x={-170} y={-50} width={340} height={100} fill="rgba(8,11,38,.84)" stroke={C.line} strokeWidth="2" />
      <T x={-150} y={-14} s={18} f={MONO} c={C.line} ls={3}>TWIST ANGLE</T>
      <T x={-150} y={34} s={48} f={BIG} c={C.pink} ls={3}>{`±${Math.round(10 + 18 * ko(t, P.pov2, 1.8))}°`}</T>
    </g>
  </HudSvg>
));
// collapse: the first piece lets go on "falls"
const TF = a(6, "falls") - 0.35;
const FALL = { tw0: -10, twA: 0.5, twGrow: 0, twMax: 0.9, fall: 6, wind: 1, windA: 0.45 };
const Collapse = shot3D((t) => 6 + (t - TF), {
  cue: FALL, drift: 0, shake: 0.006,
  keys: [K(4, [90, 58, -380], [-10, 52, 0], 42), K(9, [100, 54, -350], [-10, 40, 0], 40)],
}, ({ t }) => (
  <HudSvg>
    <Chip t={t} at={a(6, "eleven") - 0.15} out={P.splash + 0.8} big="≈ 11:00 AM" small="THE MIDDLE OF THE SPAN" smallAt={a(6, "middle") - 0.1} />
  </HudSvg>
));
const Splash = shot3D((t) => 6 + (t - TF), {
  cue: FALL, drift: 0, shake: 0.008,
  keys: [K(6, [-80, 22, -330], [40, 30, 0], 40), K(11, [-70, 20, -300], [40, 18, 0], 38)],
});

/** a floating label with a leader dot, for the 3D beats */
const Tag2: React.FC<{ t: number; at: number; out: number; text: string; x: number; y: number; pink?: boolean }> = ({ t, at, out, text, x, y, pink }) => {
  const p = k(t, at, 0.2) * (1 - k(t, out, 0.2));
  if (p <= 0) return null;
  const w = text.length * 27 + 50;
  return (
    <g opacity={p} transform={`translate(${x} ${y + 14 * (1 - easeOut(k(t, at, 0.3)))})`}>
      <rect x={-w / 2} y={-46} width={w} height={78} fill="rgba(8,11,38,.84)" stroke={pink ? C.pink : C.line} strokeWidth="2.5" />
      <T x={0} y={16} s={52} f={BIG} c={pink ? C.pink : C.white} anchor="middle" ls={3}>{text}</T>
    </g>
  );
};

/* ───────── 2D: the verdict ───────── */
const CHECKS = ["STATIC WIND LOAD", "DEFLECTION THEORY", "CABLE STRESS", "TOWER LOAD", "DECK STIFFNESS"];
const Calc: ShotFC = ({ t, f }) => {
  const s7 = a(7), s8 = a(8), mv = a(8, "own");
  const tw = ko(t, mv - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <BlueBG cx={760} cy={480} f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <BlueDefs />
        <g transform={`translate(0 ${-60 + 10 * Math.sin(t * 0.6)})`}>
          <Elevation ground={ko(t, P.calc, 0.5)} towers={ko(t, P.calc + 0.1, 0.5)} cables={ko(t, P.calc + 0.25, 0.6)} hangers={ko(t, P.calc + 0.35, 0.8)} deck={ko(t, P.calc + 0.3, 0.6)}
            twist={tw * 2.2} tt={t * 2 * Math.PI * 0.45} hi={tw > 0.05 ? "deck" : null} />
        </g>
        {/* the calculation sheet */}
        <g opacity={ko(t, s7 - 0.1, 0.3)} transform="translate(1290 150)">
          <rect x={0} y={0} width={520} height={400} fill="rgba(8,11,38,.88)" stroke={C.line} strokeWidth="2" />
          <T x={24} y={42} s={20} f={MONO} c={C.line} ls={3}>CALCULATIONS · 1938</T>
          {CHECKS.map((c, i) => {
            const at = s7 + 0.25 + i * 0.28;
            return (
              <g key={c} opacity={ko(t, at - 0.1, 0.2)}>
                <T x={24} y={100 + i * 58} s={26} c={C.white} ls={2}>{c}</T>
                <path d={`M450 ${86 + i * 58} l12 12 l24 -26`} stroke={C.green} strokeWidth="5" fill="none" {...drawP(ko(t, at, 0.25))} />
              </g>
            );
          })}
        </g>
        {/* steady wind: straight arrows */}
        <g opacity={win(t, s8 - 0.1, 99, 0.3)}>
          {Array.from({ length: 6 }, (_, i) => {
            const y = 330 + i * 52, x0 = 60 + ((t * 260 + i * 90) % 220);
            return <path key={i} d={`M${x0} ${y} h170 l-16 -10 M${x0 + 170} ${y} l-16 10`} stroke={C.cyan} strokeWidth="3.5" fill="none" opacity={0.85} />;
          })}
          <T x={70} y={300} s={22} f={MONO} c={C.cyan} ls={3}>STEADY WIND · 42 MPH</T>
        </g>
      </svg>
      <HudSvg>
        <Stamp x={600} y={190} text="PASSED" t={t} at={a(7, "passed") - 0.05} s={70} rot={-7} out={s8 - 0.1} col={C.green} />
        <Stamp x={560} y={880} text="KILLED BY A STEADY WIND" t={t} at={a(8, "killed")} s={56} rot={-4} />
        <Stamp x={1290} y={960} text="+ ITS OWN MOVEMENT" t={t} at={mv - 0.1} s={56} rot={3} />
      </HudSvg>
    </AbsoluteFill>
  );
};

const School: ShotFC = ({ t, f }) => {
  const s9 = P.school;
  const pg = ko(t, s9, 0.45);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <BlueDefs />
        <g transform={`translate(960 560) rotate(${-3 + 1.5 * (1 - pg)}) scale(${0.9 + 0.1 * pg + 0.02 * (t - s9)}) translate(-560 -360)`} opacity={pg}>
          {/* an open textbook */}
          <path d="M0 20 Q280 -10 560 30 Q840 -10 1120 20 V720 Q840 690 560 730 Q280 690 0 720 Z" fill="#eef0f6" stroke="#1b1f3a" strokeWidth="4" />
          <path d="M560 30 V730" stroke="#1b1f3a" strokeWidth="3" opacity=".5" />
          <T x={60} y={92} s={22} f={MONO} c="#4a4f70" ls={3}>PHYSICS · CHAPTER 12</T>
          <T x={60} y={170} s={78} f={BIG} c="#1b1f3a" ls={3}>RESONANCE</T>
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={60} y={210 + i * 34} width={420 - (i % 3) * 60} height={10} fill="#1b1f3a" opacity={0.18} />)}
          {/* a figure: the bridge, labelled "resonance" */}
          <rect x={620} y={90} width={440} height={260} fill="none" stroke="#1b1f3a" strokeWidth="2.5" />
          <g transform="translate(620 90) scale(0.23) translate(-40 -130)">
            <Elevation ground={1} towers={1} cables={1} hangers={1} deck={1} twist={1.4} tt={1.3} lw={2.6} ink="#1b1f3a" />
          </g>
          <T x={620} y={385} s={19} f={MONO} c="#4a4f70" ls={1}>FIG 12.4 · WIND MATCHED THE BRIDGE'S</T>
          <T x={620} y={410} s={19} f={MONO} c="#4a4f70" ls={1}>NATURAL FREQUENCY</T>
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={620} y={450 + i * 34} width={420 - (i % 2) * 90} height={10} fill="#1b1f3a" opacity={0.18} />)}
        </g>
      </svg>
      <HudSvg>
        <Stamp x={960} y={560} text="WRONG" t={t} at={a(9, "wrong") - 0.05} s={170} rot={-9} />
      </HudSvg>
    </AbsoluteFill>
  );
};

const Title: ShotFC = ({ t, f }) => {
  const s10 = P.title, apart = a(10, "taken"), wel = a(11);
  // the drawing comes apart into its layers on "taken apart"
  const sp = ko(t, apart, 0.9) * (1 - ko(t, wel - 0.2, 0.5));
  const L = (i: number) => `translate(0 ${(i - 1.5) * 120 * sp})`;
  const out = ko(t, wel - 0.25, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <BlueDefs />
        <g opacity={1 - out} transform="translate(0 70)">
          <g transform={L(0)}><Elevation ground={0} towers={ko(t, s10, 0.5)} cables={0} hangers={0} deck={0} hi="towers" /></g>
          <g transform={L(1)}><Elevation ground={0} towers={0} cables={ko(t, s10 + 0.15, 0.6)} hangers={0} deck={0} hi="cables" /></g>
          <g transform={L(2)}><Elevation ground={0} towers={0} cables={0} hangers={ko(t, s10 + 0.25, 0.7)} deck={0} /></g>
          <g transform={L(3)}><Elevation ground={ko(t, s10, 0.5)} towers={0} cables={0} hangers={0} deck={ko(t, s10 + 0.3, 0.5)} hi="deck" /></g>
          {["TOWERS", "CABLES", "SUSPENDERS", "DECK"].map((n, i) => (
            <T key={n} x={1850} y={ey(i === 0 ? 400 : i === 1 ? 300 : i === 2 ? 240 : 200) + (i - 1.5) * 120 * sp + 8} s={22} f={MONO} c={i === 3 ? C.pink : C.line} anchor="end" ls={3} a={sp}>{`L${i + 1} · ${n}`}</T>
          ))}
        </g>
        <g opacity={1 - out} transform={`translate(960 ${250 - 10 * ko(t, s10 + 0.1, 0.5)})`}>
          <T x={0} y={0} s={150} f={BIG} c={C.white} anchor="middle" ls={8} a={ko(t, a(10, "Galloping") - 0.1, 0.3)} glow>GALLOPING GERTIE</T>
          <T x={0} y={52} s={26} f={TECH} c={C.pink} anchor="middle" ls={6} a={ko(t, apart, 0.3)}>{typed("TAKEN APART LAYER BY LAYER", t, apart, 30)}</T>
        </g>
        {/* welcome to Toonprint */}
        <g opacity={out}>
          <Wordmark2 x={960 - 1.49 * 250} y={570} s={250} t={t} at={wel - 0.1} />
          <T x={960} y={860} s={24} f={MONO} c={C.line} anchor="middle" ls={6} a={ko(t, wel + 0.9, 0.4)}>FILE 002 · TACOMA NARROWS BRIDGE · 1940</T>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const COMPS: Record<string, ShotFC> = {
  drone: Drone, deck: Deck, side: Side, wind: Wind, gauge: GaugeShot, pov: Pov, rise: Rise, falls: Falls, section: Section,
  drone2: Drone2, pov2: Pov2, collapse: Collapse, splash: Splash, calc: Calc, school: School, title: Title,
};
export const S0: React.FC<{ t0?: number }> = ({ t0 = 0 }) => (
  <Section2 n={0} comps={COMPS} frames={S0_FRAMES} t0={t0} title="COLD OPEN" chromeIn={1e9} />
);
export const S0_LOOK = [0.5, P.deck + 0.6, P.side + 1.0, P.wind + 1.4, P.gauge + 0.8, P.pov + 0.8, P.rise + 0.6, P.falls + 0.6, P.section + 0.8, P.drone2 + 1, P.pov2 + 1, P.collapse + 1.2, P.splash + 1.5, P.calc + 1.5, a(8, "own") + 0.6, a(9, "wrong") + 0.4, a(10, "taken") + 0.8, Wt.END];
export { EL, ex };
