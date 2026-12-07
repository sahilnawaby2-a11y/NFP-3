// Chapter 5 · THE SANDWICH — the evidence, Speedy dumps it in the woods (3D), the E19 map, the landowner calls,
// the police in the woods (3D), DNA, five days later, and the balance: ten layers vs one sandwich
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam } from "../../styles/paper-blueprint";
import { Heist3D } from "../h3d/Heist3D";
import { CamKey } from "../h3d/kit";
import {
  BIG, BlueBG, BlueDefs, C, Chip, ChapterCard, Head, HudSvg, LEAD, MONO, Panel, RingPlan, Section, ShotFC, Stamp, T, Tag, Walker,
  clamp, drawP, easeOut, kb, ko, timing, typed, win, Wd,
} from "./bp";
import words from "./words-5.json";

const W = timing(words as Wd[]);
const a = W.at;
export const S5_END = W.END;
export const S5_FRAMES = Math.round(S5_END * 30);
const F = (s: number) => Math.round(s * 30);
const TM = {
  perfect: a(0, "perfect"), problem: a(0, "problem"), after: a(1), evidence: a(1, "evidence"),
  bags: a(2), tape: a(2, "tape"), tools: a(2, "tools"), trash: a(2, "trash"),
  speedy: a(3), nervous: a(3, "nervous"), rid: a(3, "rid"),
  instead: a(4), dumped: a(4, "dumped"), woods: a(4, "woods"), e19: a(4, "E19"), between: a(4, "between"), antwerp: a(4, "Antwerp"), brussels: a(4, "Brussels"),
  next: a(5), owned: a(5, "owned"), august: a(5, "August"), found: a(5, "found"), called: a(6, "called"), police: a(6, "police"),
  detectives: a(7), piece: a(7, "piece"), papers: a(8), video: a(8, "Videotape"), linked: a(8, "Things"), half: a(9, "half"), sandwich: a(9, "sandwich"),
  dna: a(10), tied: a(10, "tied"), team: a(10, "team"), crime: a(10, "crime"),
  on21: a(11), twentyfirst: a(11, "twenty"), five: a(11, "five"), walked: a(11, "walked"), center: a(11, "Diamond"),
  waiting: a(12), dpolice: a(12, "police"), wait: a(12, "waiting"), ten: a(13), couldnt: a(13, "couldn"), aSandwich: a(14), did: a(14, "did"),
};
const SH = { evid: LEAD - 0.15, dump: TM.speedy - 0.3, map: TM.woods + 0.1, owner: TM.next - 0.3, cops: TM.detectives - 0.3, dna: TM.dna - 0.3, back: TM.on21 - 0.3, scale: TM.ten - 0.3 };

/** a blueprint sandwich: two slices, salami, a bite out of the top */
const Sandwich: React.FC<{ x: number; y: number; s: number; a?: number; col?: string }> = ({ x, y, s, a = 1, col = C.white }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={col} strokeWidth={3 / s} strokeLinejoin="round">
    <path d="M-80 -10 Q-80 -40 -50 -40 H10 A16 16 0 0 0 40 -40 H50 Q80 -40 80 -10 Z" />
    <path d="M-84 -6 Q-60 6 -40 -6 Q-20 6 0 -6 Q20 6 40 -6 Q60 6 84 -6" stroke={C.pink} />
    {[-50, -10, 30].map((cx) => <ellipse key={cx} cx={cx} cy={4} rx={18} ry={6} stroke={C.pink} />)}
    <path d="M-80 12 H80 Q80 36 56 36 H-56 Q-80 36 -80 12 Z" />
  </g>
);
const BagIc: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={3 / s}>
    <path d="M-50 60 Q-70 0 -36 -30 L-14 -50 L14 -50 L36 -30 Q70 0 50 60 Z" /><path d="M-14 -50 L-24 -70 M14 -50 L24 -70" />
  </g>
);
const TapeIc: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={3 / s}>
    <circle r={52} /><circle r={24} /><path d="M52 0 H96 V18 H40" />
  </g>
);
const ToolIc: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a} fill="none" stroke={C.white} strokeWidth={3 / s} strokeLinecap="round">
    <path d="M-70 50 L50 -50 Q66 -64 60 -36" strokeWidth={7 / s} /><path d="M-60 -40 L40 50 M-70 -56 L-50 -30 L-36 -44 Z" />
  </g>
);

/* ───────── A · a perfect plan, one problem: evidence ───────── */
const Evidence: ShotFC = ({ t, f }) => {
  const pile = ko(t, TM.trash - 0.1, 0.8);
  const items: [string, number, React.FC<{ x: number; y: number; s: number; a?: number }>][] = [["BAGS", TM.bags, BagIc], ["TAPE", TM.tape, TapeIc], ["TOOLS", TM.tools, ToolIc]];
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <g opacity={1 - ko(t, TM.after - 0.2, 0.5)}>
          <g opacity={0.6}><RingPlan cx={960} cy={560} sc={0.75} t={t} f={f} show={() => 1} beat={(i) => ko(t, TM.perfect - 0.3 + i * 0.05, 0.2)} beatWord={() => "OK"} labels={0} /></g>
          <Head x={960} y={200} text="A PERFECT PLAN" t={t} at={TM.perfect - 0.15} s={92} />
          <T x={960} y={960} s={60} f={BIG} c={C.pink} anchor="middle" ls={8} a={ko(t, TM.problem - 0.15)} glow>ONE PROBLEM</T>
        </g>
        <g opacity={ko(t, TM.after - 0.1, 0.4)}>
          <Head x={960} y={200} text="AFTER IT'S OVER…" t={t} at={TM.after - 0.1} s={70} out={TM.bags - 0.2} />
          {items.map(([name, at, Ic], i) => {
            const x0 = 520 + i * 440, y0 = 520, p = kb(t, at - 0.15, 0.35);
            const x = x0 + (960 - x0) * pile, y = y0 + 120 * pile;
            return (
              <g key={name} opacity={clamp(p)}>
                <Ic x={x} y={y + (1 - pile) * Math.sin(f / 18 + i) * 8} s={1.6 * p * (1 - 0.4 * pile)} />
                <T x={x0} y={y0 + 170} s={54} f={BIG} c={C.white} anchor="middle" ls={6} a={1 - pile}>{name}</T>
              </g>
            );
          })}
          <g opacity={pile}>
            <path d="M760 760 Q700 560 840 470 H1080 Q1220 560 1160 760 Z" fill="none" stroke={C.line} strokeWidth="3" strokeDasharray="12 8" />
            <T x={960} y={850} s={56} f={BIG} c={C.white} anchor="middle" ls={6}>THE TRASH OF A WEEKEND'S WORK</T>
          </g>
        </g>
        <Stamp x={1500} y={330} text="EVIDENCE" t={t} at={TM.evidence + 0.1} s={92} rot={-8} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── B · Speedy dumps it (3D woods, night) ───────── */
const DUMP_KEYS: CamKey[] = [
  [SH.dump, [1.0, 1.5, 4.6], [1.4, 0.95, -0.8], 42],
  [TM.rid, [1.0, 1.4, 3.6], [1.3, 1.0, -0.8], 40],
  [TM.instead, [3.6, 1.8, 3.8], [0.8, 0.9, -0.8], 40],
  [TM.dumped + 0.6, [2.5, 2.4, 6.2], [0.4, 0.6, -1.0], 44],
  [SH.map + 0.5, [2.4, 2.6, 6.8], [0.4, 0.6, -1.0], 44],
];
const Dump: ShotFC = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="woods" t={t} opt={{ dump: true, keys: DUMP_KEYS, cue: { throw: TM.dumped + 0.15 } }} />
    <HudSvg>
      <Chip t={t} at={TM.speedy} out={TM.instead - 0.2} big="SPEEDY · THE NERVOUS ONE" small="JOB: GET RID OF THE TRASH" smallAt={TM.rid - 0.8} />
      <Chip t={t} at={TM.instead + 0.2} out={1e9} big="INSTEAD: DUMPED" small="IN A PATCH OF WOODS" smallAt={TM.woods - 0.4} />
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── C · the E19 between Antwerp and Brussels ───────── */
const E19Map: ShotFC = ({ t, f }) => {
  const road = ko(t, TM.e19 - 0.2, 1.0);
  const pin = kb(t, TM.between + 0.6, 0.4);
  const E19 = "M960 160 C980 300 900 420 950 560 S1010 800 960 940";
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={560} f={f} />
      <Cam f={f} keys={[[F(SH.map), 960, 540, 1.0], [F(TM.brussels), 960, 560, 1.12], [F(SH.owner) + 10, 960, 560, 1.15]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <g transform="translate(250 0)">
          {Array.from({ length: 70 }, (_, i) => { const x = 500 + ((i * 137) % 920), y = 140 + ((i * 89) % 820); return <circle key={i} cx={x} cy={y} r={2} fill={C.faint} />; })}
          <path d={E19} fill="none" stroke={C.white} strokeWidth="10" opacity=".25" />
          <path d={E19} fill="none" stroke={C.white} strokeWidth="5" {...drawP(road)} filter="url(#softGlow)" />
          <g transform="translate(1040 560)" opacity={ko(t, TM.e19)}><rect x={-46} y={-26} width={92} height={52} rx={8} fill="#1f7a3a" stroke={C.white} strokeWidth="3" /><T x={0} y={14} s={36} f={BIG} c={C.white} anchor="middle">E19</T></g>
          {[["ANTWERP", 960, 160, TM.antwerp], ["BRUSSELS", 960, 940, TM.brussels]].map(([n, x, y, at]) => (
            <g key={n as string} opacity={ko(t, (at as number) - 0.2)}>
              <circle cx={x as number} cy={y as number} r={16} fill={C.bg} stroke={C.white} strokeWidth="4" />
              <T x={(x as number) - 40} y={(y as number) + 14} s={52} f={BIG} c={C.white} anchor="end" ls={5}>{n as string}</T>
            </g>
          ))}
          {/* the woods */}
          <g transform="translate(860 620)" opacity={ko(t, TM.woods - 0.3)}>
            {Array.from({ length: 9 }, (_, i) => <path key={i} transform={`translate(${(i % 3) * 34 - 34} ${Math.floor(i / 3) * 30 - 30})`} d="M0 -18 L12 6 H-12 Z" fill="none" stroke={C.green} strokeWidth="2.5" />)}
          </g>
          <g transform={`translate(860 ${560 - 40 * pin}) scale(${pin})`}>
            <path d="M0 0 C-30 -40 -30 -70 0 -70 C30 -70 30 -40 0 0 Z" fill={C.pink} filter="url(#softGlow)" /><circle cx={0} cy={-46} r={10} fill={C.bg} />
          </g>
          <T x={780} y={460} s={34} f={BIG} c={C.pink} anchor="end" ls={4} a={ko(t, TM.between + 0.7)}>THE DUMP SITE</T>
          </g>
        </svg>
      </Cam>
      <HudSvg>
        <Chip t={t} at={TM.e19 - 0.1} out={1e9} big="BESIDE THE E19 MOTORWAY" small="BETWEEN ANTWERP AND BRUSSELS" smallAt={TM.between} y={980} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── D · the landowner finds it, calls the police ───────── */
const Owner: ShotFC = ({ t, f }) => {
  const ring = Math.max(0, t - TM.called);
  return (
    <AbsoluteFill>
      <BlueBG cx={760} cy={540} f={f} />
      <HudSvg>
        {/* the morning sun rising over the plot of land */}
        <g opacity={ko(t, SH.owner)}>
          <path d="M140 760 H1800" stroke={C.line} strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`translate(${200 + i * 140} 760)`} d="M0 0 V-40 M-22 -20 L0 -70 L22 -20 Z" fill="none" stroke={C.green} strokeWidth="2" opacity=".6" />)}
          <circle cx={1720} cy={760 - 220 * ko(t, SH.owner, 2.5)} r={70} fill="none" stroke={C.amber} strokeWidth="4" filter="url(#softGlow)" />
          <T x={170} y={190} s={30} f={MONO} c={C.amber} ls={4} a={ko(t, TM.next)}>THE NEXT MORNING</T>
        </g>
        {/* name card only: no face */}
        <g transform={`translate(560 ${470 + 30 * (1 - ko(t, TM.owned - 0.2))})`} opacity={ko(t, TM.owned - 0.2)}>
          <rect x={-340} y={-150} width={680} height={300} fill="rgba(8,11,38,.92)" stroke={C.white} strokeWidth="3" />
          <rect x={-310} y={-120} width={150} height={190} fill="none" stroke={C.dim} strokeWidth="2" strokeDasharray="8 8" />
          <T x={-235} y={-15} s={16} f={MONO} c={C.dim} anchor="middle" ls={2}>NAME CARD</T>
          <T x={-130} y={-70} s={18} f={MONO} c={C.line} ls={3}>LANDOWNER</T>
          <T x={-130} y={0} s={64} f={BIG} c={C.white} ls={4}>{typed("AUGUST VAN CAMP", t, TM.august - 0.1, 22)}</T>
          <T x={-130} y={50} s={20} c={C.line} ls={2} a={ko(t, TM.found)}>FOUND THE TRASH ON HIS LAND</T>
        </g>
        {/* the phone */}
        <g transform="translate(1340 480)" opacity={ko(t, TM.called - 0.3)}>
          <rect x={-80} y={-150} width={160} height={300} rx={22} fill="rgba(8,11,38,.92)" stroke={C.white} strokeWidth="4" />
          <T x={0} y={-60} s={22} f={MONO} c={C.line} anchor="middle" ls={2}>CALLING</T>
          <T x={0} y={0} s={58} f={BIG} c={C.white} anchor="middle" ls={3}>POLICE</T>
          <circle cx={0} cy={90} r={24} fill={C.green} />
          {[0, 1, 2].map((i) => { const r = 100 + (((ring * 140) + i * 60) % 180); return ring > 0 ? <circle key={i} r={r} fill="none" stroke={C.pink} strokeWidth="3" opacity={0.6 * (1 - (r - 100) / 180)} /> : null; })}
        </g>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── E · detectives in the woods (3D, the cold-open scene again) + the evidence log ───────── */
const COP_FROM = TM.half; // global 39.2 (glass to the sandwich) lands on "half-eaten"
const COP_KEYS: CamKey[] = [
  [39.2 - (TM.half - SH.cops), [3.2, 2.6, 6.4], [-0.2, 0.5, -0.6], 42],
  [36.5, [3.8, 2.4, 5.2], [-0.2, 0.7, -0.6], 40],
  [38.1, [2.6, 1.5, 3.6], [0.25, 0.65, -0.2], 36],
  [39.2, [1.9, 0.75, 2.1], [0.45, 0.4, 0.15], 34],
  [40.2, [1.7, 0.52, 1.8], [0.4, 0.42, 0.05], 33],
  [41.2, [1.65, 0.5, 1.75], [0.4, 0.42, 0.05], 32],
];
const LOG: [string, number, boolean][] = [["PAPERS · DIAMOND CENTER", TM.papers, false], ["VIDEOTAPE", TM.video, false], ["LINKED TO NOTARBARTOLO", TM.linked, false], ["HALF-EATEN SALAMI SANDWICH", TM.half, true]];
const Cops: ShotFC = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="woods" t={t} opt={{ remap: [39.2, COP_FROM], keys: COP_KEYS }} />
    <HudSvg>
      <Chip t={t} at={TM.detectives} out={TM.papers - 0.3} big="DETECTIVES" small="PIECE BY PIECE" smallAt={TM.piece - 0.2} y={200} />
      <g opacity={win(t, TM.papers - 0.4, TM.half + 0.8, 0.3)}>
        <Panel x={1240} y={110} w={620} h={330} title="EVIDENCE LOG" />
        {LOG.map(([s, at, hot], i) => (
          <g key={s} opacity={ko(t, at - 0.15, 0.3)}>
            <rect x={1270} y={176 + i * 62} width={28} height={28} fill="none" stroke={hot ? C.pink : C.line} strokeWidth="2.5" />
            {t > at + 0.3 && <path d={`M${1276} ${190 + i * 62} l8 9 l14 -18`} fill="none" stroke={hot ? C.pink : C.green} strokeWidth="4" />}
            <T x={1316} y={200 + i * 62} s={30} f={BIG} c={hot ? C.pink : C.white} ls={3}>{typed(s, t, at - 0.1, 34)}</T>
          </g>
        ))}
      </g>
      <Chip t={t} at={TM.sandwich - 0.1} out={1e9} big="EXHIBIT: A SANDWICH" small="SALAMI · HALF-EATEN" smallAt={TM.sandwich + 0.3} />
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── F · DNA ───────── */
const Dna: ShotFC = ({ t, f }) => {
  const scan = clamp((t - TM.dna) / 2.2);
  const match = ko(t, TM.tied - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <Sandwich x={420} y={540} s={2.2} a={ko(t, SH.dna)} />
        <path d={`M300 ${470 + 160 * scan} H540`} stroke={C.cyan} strokeWidth="3" opacity={scan < 1 ? 0.9 : 0} filter="url(#softGlow)" />
        {/* the helix */}
        <g opacity={ko(t, TM.dna - 0.1)}>
          {Array.from({ length: 28 }, (_, i) => {
            const y = 180 + i * 26, ph = i * 0.45 + f / 14, x1 = 960 + Math.sin(ph) * 90, x2 = 960 - Math.sin(ph) * 90;
            const on = i / 28 < scan;
            return <g key={i} opacity={on ? 1 : 0.25}><path d={`M${x1} ${y} H${x2}`} stroke={i % 3 ? C.line : C.pink} strokeWidth="3" /><circle cx={x1} cy={y} r={6} fill={C.white} /><circle cx={x2} cy={y} r={6} fill={C.white} /></g>;
          })}
        </g>
        {/* the match readout */}
        <g opacity={ko(t, TM.tied - 0.3)}>
          <Panel x={1260} y={300} w={540} h={420} title="DNA COMPARISON" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={1300 + i * 46} y={380} width={30} height={60 + ((i * 37) % 80)} fill="none" stroke={C.line} strokeWidth="2" />)}
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={1300 + i * 46} y={540} width={30} height={(60 + ((i * 37) % 80)) * match} fill={C.pink} opacity=".8" />)}
          <T x={1530} y={706} s={30} f={MONO} c={C.white} anchor="middle" ls={4} a={match}>SAMPLE ↔ THE TEAM</T>
        </g>
        <Stamp x={1530} y={470} text="MATCH" t={t} at={TM.team} s={110} rot={-8} />
        <Head x={960} y={990} text="TIED THE TEAM TO THE CRIME" t={t} at={TM.crime - 0.6} s={60} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── G · five days later he walks back in ───────── */
const Back: ShotFC = ({ t, f }) => {
  const day = 16 + Math.min(5, Math.floor(clamp((t - TM.twentyfirst) / 1.6) * 5));
  const walk = clamp((t - TM.walked + 0.2) / 2.0);
  const cops = ko(t, TM.dpolice - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        {/* the date flips 16 → 21 */}
        <g transform="translate(330 330)" opacity={ko(t, SH.back)}>
          <rect x={-150} y={-140} width={300} height={300} fill="rgba(8,11,38,.9)" stroke={C.white} strokeWidth="3" />
          <rect x={-150} y={-140} width={300} height={64} fill={C.pink} />
          <T x={0} y={-94} s={40} f={BIG} c={C.white} anchor="middle" ls={8}>FEB 2003</T>
          <T x={0} y={100} s={170} f={BIG} c={C.white} anchor="middle">{day}</T>
          <T x={0} y={230} s={40} f={BIG} c={C.pink} anchor="middle" ls={6} a={ko(t, TM.five - 0.1)}>5 DAYS LATER</T>
        </g>
        {/* the Diamond Center front */}
        <g opacity={ko(t, TM.walked - 0.6)}>
          <rect x={900} y={300} width={900} height={560} fill="rgba(8,11,38,.6)" stroke={C.line} strokeWidth="2" />
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={940 + (i % 8) * 106} y={330 + Math.floor(i / 8) * 90} width={70} height={56} fill="none" stroke={C.faint} strokeWidth="1.5" />)}
          <rect x={1260} y={640} width={180} height={220} fill="none" stroke={C.white} strokeWidth="3" />
          <T x={1350} y={620} s={26} f={MONO} c={C.white} anchor="middle" ls={4}>DIAMOND CENTER</T>
          <Walker x={980 + walk * 360} y={860} s={1.1} phase={t * 8} a={walk < 1 ? 1 : 0.8} />
          <Tag x={980 + walk * 360} y={740} tx={1020 + walk * 360} ty={260} text="NOTARBARTOLO" a={win(t, TM.walked, TM.wait, 0.3)} />
          {[1180, 1520].map((x, i) => (
            <g key={x} transform={`translate(${x} 860)`} opacity={cops}>
              <Walker x={0} y={0} s={1.1} phase={0} col={C.pink} flip={i === 1} />
              <path d="M-14 -128 h28 l-6 -14 h-16 Z" fill={C.pink} />
            </g>
          ))}
        </g>
        <Chip t={t} at={TM.dpolice - 0.1} out={1e9} big="THE DIAMOND POLICE" small="WERE WAITING FOR HIM" smallAt={TM.wait - 0.3} />
        <Stamp x={1350} y={200} text="ARRESTED" t={t} at={TM.wait + 0.5} s={96} rot={-6} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── H · the balance: ten layers vs one sandwich ───────── */
const Scale: ShotFC = ({ t, f }) => {
  const tip = easeOut(clamp((t - TM.aSandwich - 0.1) / 0.8));
  const ang = -8 + 26 * tip; // + = the right pan (the sandwich) drops
  const L: [number, number] = [960 - 420 * Math.cos((ang * Math.PI) / 180), 380 - 420 * Math.sin((ang * Math.PI) / 180)];
  const R: [number, number] = [960 + 420 * Math.cos((ang * Math.PI) / 180), 380 + 420 * Math.sin((ang * Math.PI) / 180)];
  const pan = (x: number, y: number, kids: React.ReactNode) => (
    <g>
      <path d={`M${x} ${y} L${x - 150} ${y + 220} M${x} ${y} L${x + 150} ${y + 220}`} stroke={C.line} strokeWidth="2" />
      <path d={`M${x - 180} ${y + 220} Q${x} ${y + 290} ${x + 180} ${y + 220} Z`} fill="rgba(8,11,38,.9)" stroke={C.white} strokeWidth="3" />
      {kids}
    </g>
  );
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <path d="M960 380 V900 M820 900 H1100" stroke={C.white} strokeWidth="6" />
        <path d={`M${L[0]} ${L[1]} L${R[0]} ${R[1]}`} stroke={C.white} strokeWidth="8" filter="url(#softGlow)" />
        <circle cx={960} cy={380} r={14} fill={C.pink} />
        {pan(L[0], L[1], <g transform={`translate(${L[0]} ${L[1] + 150})`}><RingPlan cx={0} cy={0} sc={0.3} t={t} f={f} show={() => 1} labels={0} /></g>)}
        {pan(R[0], R[1], <Sandwich x={R[0]} y={R[1] + 190} s={1.2} a={ko(t, TM.aSandwich - 0.3)} />)}
        <T x={L[0]} y={L[1] + 340} s={44} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, TM.ten)}>10 LAYERS OF SECURITY</T>
        <T x={R[0]} y={R[1] + 340} s={44} f={BIG} c={C.pink} anchor="middle" ls={5} a={ko(t, TM.aSandwich)}>ONE SANDWICH</T>
        <Head x={960} y={150} text="COULDN'T STOP THEM" t={t} at={TM.couldnt - 0.2} s={70} out={TM.aSandwich - 0.1} />
        <Head x={960} y={150} text="A SANDWICH DID." t={t} at={TM.did - 0.25} s={96} pink />
      </HudSvg>
    </AbsoluteFill>
  );
};

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={5} title="THE SANDWICH" sub="THE TRASH OF A WEEKEND'S WORK" />;
export const S5_SHOTS: [number, ShotFC][] = [[0, Card], [SH.evid, Evidence], [SH.dump, Dump], [SH.map, E19Map], [SH.owner, Owner], [SH.cops, Cops], [SH.dna, Dna], [SH.back, Back], [SH.scale, Scale]];
export const S5: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section shots={S5_SHOTS} frames={S5_FRAMES} t0={t0} ch={5} title="THE SANDWICH" />;
export const S5_LOOK = [3.6, 6.6, 8.8, 10.8, 13.0, 16.5, 18.3, 20.5, 22.6, 25.0, 27.5, 29.5, 31.5, 34.5, 37.0, 39.5, 41.0, 43.0, 44.8, 47.0, 50.5, 54.3, 56.5, 59.2];
