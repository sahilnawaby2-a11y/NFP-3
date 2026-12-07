// Chapter 4 · THE WEEKEND — the calendar, the boxes (3D, hand-cranked), the loot, the drive home,
// Monday morning (3D, the guard scene again), no alarm / no broken wall / no tunnel
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam } from "../../styles/paper-blueprint";
import { Heist3D } from "../h3d/Heist3D";
import { CamKey } from "../h3d/kit";
import {
  BIG, BlueBG, BlueDefs, Bond, C, Cash, Chip, ChapterCard, Diamond, GoldBar, Head, HudSvg, LEAD, MONO, Panel, RingJ, RingPlan, Section, ShotFC, Silver, Stamp, T, Tag, Walker,
  clamp, drawP, easeOut, kb, ko, timing, win, Wd,
} from "./bp";
import words from "./words-4.json";

const W = timing(words as Wd[]);
const a = W.at;
export const S4_END = W.END;
export const S4_FRAMES = Math.round(S4_END * 30);
const F = (s: number) => Math.round(s * 30);
const TM = {
  weekend: a(0, "weekend"), d15: a(0, "fifteenth"), d16: a(0, "sixteenth"), feb: a(0, "February"),
  val: a(1, "Valentine"), quiet: a(2, "quiet"), vault: a(2, "vault"), closed: a(2, "closed"), monday0: a(2, "Monday"),
  inside: a(3), slow: a(3, "slow"), each: a(4), keyLock: a(4, "key"), combo: a(4, "combination"),
  team: a(5), brought: a(5, "brought"), crank: a(5, "hand"), built: a(5, "built"), opened: a(5, "opened"), one: a(5, "one"),
  n109: a(6, "109"), outOf: a(6, "out"), n189: a(6, "189"),
  loose: a(7), gold: a(7, "Gold"), silver: a(7, "Silver"), jewel: a(7, "Jewellery"), cash: a(7, "Cash"), bonds: a(7, "Bonds"),
  walked: a(8), fortune: a(8, "fortune"), bags: a(8, "bags"), drove: a(9), apt: a(9, "apartment"), antwerp: a(9, "Antwerp"),
  monday: a(10), mOpened: a(10, "opened"), hung: a(11), floor: a(12), papers: a(12, "papers"), gems: a(12, "gems"), small: a(12, "small"),
  noAlarm: a(13), noWall: a(13, "No", 1), noTunnel: a(13, "No", 2), just: a(14), politely: a(14, "politely"),
};
const SH = { cal: LEAD - 0.15, box: TM.inside - 0.3, crank: TM.team - 0.3, loot: TM.loose - 0.3, route: TM.walked - 0.3, monday: TM.monday - 0.3, none: TM.noAlarm - 0.3 };

/* ───────── A · the calendar: a long weekend in February 2003 ───────── */
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const Calendar: ShotFC = ({ t, f }) => {
  const x0 = 520, y0 = 340, cw = 126, ch = 108;
  const cell = (d: number) => { const i = d + 4; return [x0 + (i % 7) * cw, y0 + Math.floor(i / 7) * ch] as const; }; // 1 Feb 2003 = Saturday
  const wk = ko(t, TM.d15 - 0.1, 0.4), wk2 = ko(t, TM.d16 - 0.1, 0.4);
  const closed = ko(t, TM.closed - 0.2, 0.5);
  return (
    <AbsoluteFill>
      <BlueBG cx={900} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH.cal), 960, 560, 0.9], [F(TM.d15), 1060, 600, 1.12], [F(TM.quiet), 1000, 580, 1.0], [F(SH.box) + 10, 1000, 580, 1.05]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <rect x={x0 - 30} y={y0 - 140} width={cw * 7 + 60} height={ch * 5 + 170} fill="rgba(8,11,38,.7)" stroke={C.line} strokeWidth="2" opacity={ko(t, SH.cal, 0.4)} />
          <T x={x0 + (cw * 7) / 2} y={y0 - 76} s={64} f={BIG} c={C.white} anchor="middle" ls={8} a={ko(t, SH.cal + 0.1)}>FEBRUARY 2003</T>
          {DAYS.map((d, i) => <T key={d} x={x0 + i * cw + cw / 2} y={y0 - 22} s={20} f={MONO} c={i > 4 ? C.white : C.dim} anchor="middle" ls={3} a={ko(t, SH.cal + 0.2 + i * 0.03)}>{d}</T>)}
          {Array.from({ length: 28 }, (_, j) => {
            const d = j + 1, [x, y] = cell(d);
            const ap = ko(t, SH.cal + 0.3 + j * 0.02, 0.3);
            const hot = d === 15 ? wk : d === 16 ? wk2 : 0;
            const mon = d === 17 ? closed : 0;
            return (
              <g key={d} opacity={ap}>
                <rect x={x + 4} y={y + 4} width={cw - 8} height={ch - 8} fill={hot > 0 ? `rgba(255,61,154,${0.25 * hot})` : "rgba(184,194,255,.04)"} stroke={hot > 0.5 ? C.pink : mon > 0.5 ? C.white : C.faint} strokeWidth={hot > 0.5 || mon > 0.5 ? 3 : 1.2} />
                <T x={x + 16} y={y + 40} s={30} f={BIG} c={hot > 0.5 ? C.white : C.line} ls={1}>{d}</T>
              </g>
            );
          })}
          {/* the heart on the 14th */}
          {(() => { const [x, y] = cell(14), s = kb(t, TM.val - 0.05, 0.4); return s > 0 ? <path transform={`translate(${x + cw / 2 + 14} ${y + ch / 2 + 6}) scale(${s * 1.3})`} d="M0 14 C-26 -6 -18 -26 0 -14 C18 -26 26 -6 0 14 Z" fill={C.pink} filter="url(#softGlow)" /> : null; })()}
          {/* the weekend brace */}
          {(() => { const [x, y] = cell(16); const p = ko(t, TM.d16 + 0.2, 0.5); return <g opacity={p}><path d={`M${x + cw + 40} ${y + 8} H${x + cw + 56} V${y + ch - 8} H${x + cw + 40}`} fill="none" stroke={C.pink} strokeWidth="3" {...drawP(p)} /><T x={x + cw + 76} y={y + ch / 2 + 14} s={44} f={BIG} c={C.pink} ls={6}>THE WEEKEND</T></g>; })()}
          {/* Monday: vault closed until then */}
          {(() => { const [x, y] = cell(17); return <g opacity={closed}><path d={`M${x + 20} ${y + 70} h${cw - 40}`} stroke={C.white} strokeWidth="2" /><T x={x + cw / 2} y={y + 96} s={24} f={BIG} c={C.white} anchor="middle" ls={3}>VAULT OPENS</T></g>; })()}
        </svg>
      </Cam>
      <HudSvg>
        <Chip t={t} at={TM.weekend} out={TM.quiet - 0.3} big="15–16 FEBRUARY 2003" small="A SATURDAY AND A SUNDAY" smallAt={TM.feb} y={980} />
        <Chip t={t} at={TM.quiet} out={1e9} big="THE DISTRICT: QUIET" small="THE VAULT: CLOSED UNTIL MONDAY" smallAt={TM.vault} y={980} />
        {/* the sound meter of a sleeping district */}
        <g transform="translate(1560 980)" opacity={ko(t, TM.quiet - 0.2)}>
          {Array.from({ length: 16 }, (_, i) => { const h = 6 + 50 * Math.abs(Math.sin(f * 0.3 + i)) * (1 - 0.9 * ko(t, TM.quiet, 0.8)); return <rect key={i} x={i * 16} y={-h} width={10} height={h} fill={C.line} />; })}
          <T x={0} y={30} s={16} f={MONO} c={C.dim} ls={2}>DISTRICT NOISE</T>
        </g>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── B · the slow part: two locks on every box ───────── */
const BoxLocks: ShotFC = ({ t, f }) => {
  const kl = ko(t, TM.keyLock - 0.2, 0.4), cl = ko(t, TM.combo - 0.2, 0.4);
  const turn = Math.max(0, t - TM.combo) * 120;
  return (
    <AbsoluteFill>
      <BlueBG cx={760} cy={540} f={f} />
      <HudSvg>
        {/* rows of boxes behind, receding */}
        {Array.from({ length: 6 * 9 }, (_, i) => { const c = i % 9, r = Math.floor(i / 9); return <rect key={i} x={70 + c * 96} y={150 + r * 130} width={84} height={116} fill="none" stroke={C.faint} strokeWidth="1.2" opacity={ko(t, SH.box + (c + r) * 0.03, 0.3) * 0.7} />; })}
        {/* the big one */}
        <g transform={`translate(760 560) scale(${0.9 + 0.1 * ko(t, SH.box, 0.8)})`} opacity={ko(t, SH.box + 0.1)}>
          <rect x={-300} y={-330} width={600} height={660} fill="rgba(8,11,38,.92)" stroke={C.white} strokeWidth="3" filter="url(#softGlow)" />
          <rect x={-270} y={-300} width={540} height={600} fill="none" stroke={C.line} strokeWidth="1.5" />
          <T x={-250} y={-260} s={22} f={MONO} c={C.dim} ls={3}>BOX 0147</T>
          {/* key lock */}
          <g transform="translate(-130 60)" opacity={0.25 + 0.75 * kl}>
            <circle r={70} fill="none" stroke={C.white} strokeWidth="4" />
            <path d="M-12 -30 a14 14 0 1 1 24 0 L8 26 H-8 Z" fill={C.white} />
            <Tag x={0} y={-80} tx={-110} ty={-220} text="KEY LOCK" a={kl} />
          </g>
          {/* combination lock: three wheels */}
          <g transform="translate(130 60)" opacity={0.25 + 0.75 * cl}>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0 ${(i - 1) * 74})`}>
                <rect x={-70} y={-30} width={140} height={60} fill="none" stroke={C.white} strokeWidth="3" />
                <T x={0} y={14} s={42} f={BIG} c={C.white} anchor="middle" ls={4}>{String(Math.floor((turn / (i + 1) + i * 37) / 10) % 10)}</T>
              </g>
            ))}
            <Tag x={0} y={-120} tx={90} ty={-230} text="COMBINATION LOCK" a={cl} />
          </g>
        </g>
        <Head x={1480} y={300} text="THE SLOW PART" t={t} at={TM.slow - 0.2} s={84} />
        <T x={1480} y={370} s={26} c={C.line} anchor="middle" ls={4} a={ko(t, TM.each)}>EVERY BOX · TWO LOCKS</T>
        {/* hourglass */}
        <g transform="translate(1480 610)" opacity={ko(t, TM.slow - 0.1)}>
          <path d="M-70 -110 H70 L10 0 L70 110 H-70 L-10 0 Z" fill="none" stroke={C.white} strokeWidth="4" />
          <path d={`M${-50 + 40 * clamp((t - TM.slow) / 4)} -90 H${50 - 40 * clamp((t - TM.slow) / 4)} L0 -10 Z`} fill={C.pink} opacity=".8" />
          <path d={`M-55 100 L0 ${100 - 70 * clamp((t - TM.slow) / 4)} L55 100 Z`} fill={C.pink} opacity=".8" />
          <path d={`M0 -6 V${100 - 70 * clamp((t - TM.slow) / 4)}`} stroke={C.pink} strokeWidth="3" strokeDasharray="4 6" strokeDashoffset={-f * 2} />
        </g>
        <T x={1480} y={800} s={110} f={BIG} c={C.white} anchor="middle" glow a={ko(t, TM.combo + 0.3)}>× 189</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── C · the hand-cranked tool, box after box (3D) ───────── */
const OPEN0 = TM.brought, RATE = 2.5, FAST = TM.opened, RATE2 = 17, CAP = 57;
const doorsOpen = (t: number) => Math.min(CAP, t < OPEN0 ? 0 : t < FAST ? (t - OPEN0) * RATE : (FAST - OPEN0) * RATE + (t - FAST) * RATE2);
const CRANK_KEYS: CamKey[] = [
  [SH.crank, [2.6, 1.9, 3.4], [-0.3, 1.3, -2.0], 42],
  [TM.built, [1.3, 1.55, 1.2], [-0.4, 1.4, -2.2], 40],
  [TM.one, [0.9, 1.7, 0.9], [-0.6, 1.6, -2.2], 42],
  [TM.n109, [0, 2.1, 4.8], [0, 1.9, -2.2], 46],
  [SH.loot + 0.5, [0, 2.2, 5.4], [0, 1.9, -2.2], 46],
];
const Crank: ShotFC = ({ t }) => {
  const n = doorsOpen(t);
  const count = Math.round((109 * n) / CAP);
  return (
    <AbsoluteFill>
      <Heist3D id="boxes" t={t} opt={{ keys: CRANK_KEYS, cue: { open0: OPEN0, rate: RATE, fast: FAST, rate2: RATE2, max: CAP } }} />
      <HudSvg>
        <Chip t={t} at={TM.crank} out={TM.n109 - 0.4} big="A HAND-CRANKED TOOL" small="BUILT FOR THIS JOB" smallAt={TM.built} />
        <g opacity={ko(t, TM.opened - 0.3)}>
          <Panel x={1370} y={130} w={480} h={250} title="BOXES OPENED" />
          <T x={1610} y={290} s={120} f={BIG} c={count >= 109 ? C.pink : C.white} anchor="middle" glow ls={4}>{String(count).padStart(3, "0")}</T>
          <T x={1800} y={290} s={44} f={BIG} c={C.line} anchor="end" a={ko(t, TM.n189 - 0.1)}>/189</T>
        </g>
        <T x={1610} y={350} s={24} f={MONO} c={C.line} anchor="middle" ls={3} a={ko(t, TM.n189)}>{`${Math.round((109 / 189) * 100)}% OF THE VAULT`}</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── D · what came out of them ───────── */
const LOOT: [string, number, React.FC<{ x: number; y: number; s: number; a?: number }>][] = [
  ["LOOSE DIAMONDS", TM.loose, (p) => <g>{[[-50, 10, 0.7], [40, -10, 0.9], [0, 40, 0.55]].map(([dx, dy, s], i) => <Diamond key={i} x={p.x + dx} y={p.y + dy} s={s * p.s} a={p.a} />)}</g>],
  ["GOLD", TM.gold, (p) => <g><GoldBar {...p} /><GoldBar x={p.x + 20} y={p.y - 34} s={p.s} a={p.a} /></g>],
  ["SILVER", TM.silver, Silver],
  ["JEWELLERY", TM.jewel, RingJ],
  ["CASH", TM.cash, (p) => <g><Cash x={p.x} y={p.y + 14} s={p.s} a={p.a} /><Cash x={p.x + 14} y={p.y} s={p.s} a={p.a} /></g>],
  ["BONDS", TM.bonds, Bond],
];
const Loot: ShotFC = ({ t, f }) => (
  <AbsoluteFill>
    <BlueBG cx={960} cy={540} f={f} />
    <HudSvg>
      <Head x={960} y={170} text="WHAT CAME OUT OF THE BOXES" t={t} at={SH.loot + 0.1} s={64} />
      {LOOT.map(([name, at, Ic], i) => {
        const x = 340 + (i % 3) * 620, y = 440 + Math.floor(i / 3) * 330;
        const p = kb(t, at - 0.15, 0.4);
        return (
          <g key={name} opacity={clamp(p)}>
            <rect x={x - 250} y={y - 130} width={500} height={270} fill="rgba(8,11,38,.75)" stroke={ko(t, at, 0.6) < 1 ? C.white : C.line} strokeWidth="2" />
            <g transform={`translate(0 ${-14 + Math.sin(f / 20 + i) * 6})`}><Ic x={x} y={y - 6} s={2.1 * p} a={1} /></g>
            <T x={x} y={y + 110} s={40} f={BIG} c={C.white} anchor="middle" ls={5}>{name}</T>
            <T x={x - 236} y={y - 104} s={14} f={MONO} c={C.dim} ls={2}>{`ITEM 0${i + 1}`}</T>
          </g>
        );
      })}
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── E · out the way they came in, and home to the apartment ───────── */
const ROUTE: [number, number][] = [[560, 560], [760, 560], [760, 400], [1180, 400], [1180, 300], [1560, 300]];
const along = (pts: [number, number][], p: number) => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = clamp(p) * seg.reduce((s, x) => s + x, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const u = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u] as const; } d -= seg[i]; }
  return pts[pts.length - 1];
};
const Route: ShotFC = ({ t, f }) => {
  const out = clamp((t - TM.walked) / 3.6); // walker from the core to the outside
  const drive = easeOut(clamp((t - TM.drove - 0.2) / 2.6));
  const [cx, cy] = along(ROUTE, drive);
  const wx = 380 + out * 260, wy = 560;
  return (
    <AbsoluteFill>
      <BlueBG cx={600} cy={560} f={f} />
      <Cam f={f} keys={[[F(SH.route), 400, 560, 1.7], [F(TM.bags), 470, 560, 1.5], [F(TM.drove), 960, 520, 1.0], [F(SH.monday) + 10, 1000, 500, 1.05]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* the city grid */}
          {Array.from({ length: 12 }, (_, i) => <path key={`v${i}`} d={`M${680 + i * 110} 120 V980`} stroke={C.faint} strokeWidth="1" opacity={0.6 * ko(t, TM.walked + 1)} />)}
          {Array.from({ length: 8 }, (_, i) => <path key={`h${i}`} d={`M640 ${160 + i * 110} H1900`} stroke={C.faint} strokeWidth="1" opacity={0.6 * ko(t, TM.walked + 1)} />)}
          <RingPlan cx={380} cy={560} sc={0.42} t={t} f={f} show={() => 1} labels={0} />
          <T x={380} y={790} s={22} f={MONO} c={C.line} anchor="middle" ls={3}>DIAMOND CENTER · VAULT</T>
          {/* the way out */}
          <path d="M380 560 H640" stroke={C.pink} strokeWidth="3" {...drawP(out)} />
          {out < 1 && <Walker x={wx} y={wy + 50} s={0.8} phase={t * 9} col={C.white} />}
          {out < 1 && [0, 1].map((i) => <rect key={i} x={wx - 22 + i * 30} y={wy + 4 + Math.sin(t * 9 + i) * 3} width={26} height={30} rx={7} fill={C.pink} />)}
          <Tag x={wx} y={wy - 20} tx={wx - 30} ty={420} text="A FORTUNE IN BAGS" a={win(t, TM.fortune - 0.2, TM.drove, 0.3)} pink />
          {/* the drive */}
          <path d={ROUTE.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ")} fill="none" stroke={C.white} strokeWidth="4" {...drawP(drive)} filter="url(#softGlow)" />
          {drive > 0 && drive < 1 && (
            <g transform={`translate(${cx} ${cy})`}><rect x={-26} y={-14} width={52} height={28} rx={6} fill={C.bg} stroke={C.white} strokeWidth="3" /><circle cx={-14} cy={16} r={6} fill={C.white} /><circle cx={14} cy={16} r={6} fill={C.white} /></g>
          )}
          {/* the apartment */}
          <g transform="translate(1560 300)" opacity={ko(t, TM.apt - 0.3)}>
            <path d="M-50 40 V-20 L0 -60 L50 -20 V40 Z" fill="rgba(8,11,38,.9)" stroke={drive > 0.98 ? C.pink : C.white} strokeWidth="3" />
            <rect x={-12} y={10} width={24} height={30} fill="none" stroke={C.white} strokeWidth="2" />
            <T x={0} y={100} s={28} f={BIG} c={C.white} anchor="middle" ls={4}>NOTARBARTOLO'S APARTMENT</T>
            <T x={0} y={130} s={18} f={MONO} c={C.line} anchor="middle" ls={3}>ANTWERP</T>
          </g>
        </svg>
      </Cam>
      <HudSvg>
        <Chip t={t} at={TM.walked} out={TM.drove - 0.2} big="OUT THE WAY THEY CAME IN" small="NO ALARM BEHIND THEM" smallAt={TM.walked + 1.2} y={200} />
        <Chip t={t} at={TM.drove + 0.3} out={1e9} big="BACK TO THE APARTMENT" small="IN ANTWERP" smallAt={TM.apt} y={200} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── F · Monday morning: the guard opens the vault (3D, the cold-open scene again) ───────── */
const MON_FROM = TM.mOpened + 0.12 - (19.95 - 17.6); // the guard's jump lands just after "opened"
const MONDAY_KEYS: CamKey[] = [
  [17.6, [0.4, 1.45, 3.6], [0, 1.45, -5], 44],
  [19.9, [0.1, 1.45, 0.2], [0, 1.4, -5.2], 34],
  [20.3, [0.08, 1.42, -1.4], [0, 1.4, -5.2], 34],
  [21.4, [0.05, 1.42, -1.5], [0, 1.4, -5.2], 34],
  [22.4, [1.6, 1.7, 0.6], [-4, 1.4, -1.6], 46],
  [23.0, [1.8, 1.75, 0.4], [-4, 1.35, -1.4], 44],
  [23.8, [1.3, 1.5, 1.8], [-0.4, 0.05, -0.6], 46],
  [27.5, [0.8, 1.2, 1.2], [-0.6, 0.05, -0.9], 40],
];
const Monday: ShotFC = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="guard" t={t} opt={{ remap: [17.6, MON_FROM], keys: MONDAY_KEYS }} />
    <HudSvg>
      <Chip t={t} at={TM.monday} out={TM.hung - 0.2} big="MONDAY MORNING" small="17 FEBRUARY 2003" smallAt={TM.monday + 0.4} y={200} />
      <Chip t={t} at={TM.hung} out={TM.floor - 0.1} big="BOXES HUNG OPEN" y={200} />
      <Chip t={t} at={TM.papers - 0.2} out={1e9} big="PAPERS ON THE FLOOR" small="AND GEMS TOO SMALL TO BOTHER WITH" smallAt={TM.gems - 0.3} y={200} />
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── G · no alarm, no broken wall, no tunnel ───────── */
const Bell: React.FC = () => (
  <g fill="none" stroke={C.white} strokeWidth="5">
    <path d="M-60 50 Q-60 -60 0 -70 Q60 -60 60 50 Z" /><path d="M-80 50 H80" /><circle cx={0} cy={70} r={14} />
    <path d="M-100 -30 q-16 30 0 60 M100 -30 q16 30 0 60" opacity=".6" />
  </g>
);
const Wall: React.FC = () => (
  <g fill="none" stroke={C.white} strokeWidth="4">
    {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-90 + c * 60 + (r % 2) * 30 - 15} y={-70 + r * 36} width={56} height={30} />))}
    <path d="M-20 -70 L10 -20 L-10 10 L20 60" stroke={C.pink} strokeWidth="5" />
  </g>
);
const Tunnel: React.FC = () => (
  <g fill="none" stroke={C.white} strokeWidth="4">
    <path d="M-100 70 V0 A100 100 0 0 1 100 0 V70" /><path d="M-60 70 V10 A60 60 0 0 1 60 10 V70" opacity=".7" /><path d="M-24 70 V24 A24 24 0 0 1 24 24 V70" opacity=".5" />
    <path d="M-130 70 H130" />
  </g>
);
const NONE: [string, number, React.FC][] = [["NO ALARM", TM.noAlarm, Bell], ["NO BROKEN WALL", TM.noWall, Wall], ["NO TUNNEL", TM.noTunnel, Tunnel]];
const None: ShotFC = ({ t, f }) => (
  <AbsoluteFill>
    <BlueBG cx={960} cy={540} f={f} />
    <HudSvg>
      <g opacity={0.35 * ko(t, TM.just - 0.3, 0.6)}><RingPlan cx={960} cy={560} sc={0.95} t={t} f={f} show={() => 1} labels={0} /></g>
      {NONE.map(([name, at, Ic], i) => {
        const x = 420 + i * 540, y = 430, p = kb(t, at - 0.15, 0.35), xo = ko(t, at + 0.25, 0.3);
        const fade = 1 - 0.75 * ko(t, TM.just - 0.3, 0.5);
        return (
          <g key={name} opacity={clamp(p) * fade}>
            <g transform={`translate(${x} ${y}) scale(${p})`}><Ic /></g>
            <path d={`M${x - 130} ${y - 120} L${x + 130} ${y + 120} M${x + 130} ${y - 120} L${x - 130} ${y + 120}`} stroke={C.pink} strokeWidth="10" strokeLinecap="round" {...drawP(xo)} filter="url(#softGlow)" />
            <T x={x} y={y + 200} s={54} f={BIG} c={C.white} anchor="middle" ls={5}>{name}</T>
          </g>
        );
      })}
      <T x={960} y={760} s={40} f={BIG} c={C.line} anchor="middle" ls={8} a={ko(t, TM.just - 0.1)}>ALL TEN LAYERS · STILL STANDING</T>
      <Stamp x={960} y={560} text="POLITELY EMPTIED" t={t} at={TM.politely + 0.1} s={120} rot={-6} />
    </HudSvg>
  </AbsoluteFill>
);

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={4} title="THE WEEKEND" sub="109 BOXES. ONE HAND-CRANKED TOOL." />;
export const S4_SHOTS: [number, ShotFC][] = [[0, Card], [SH.cal, Calendar], [SH.box, BoxLocks], [SH.crank, Crank], [SH.loot, Loot], [SH.route, Route], [SH.monday, Monday], [SH.none, None]];
export const S4: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section shots={S4_SHOTS} frames={S4_FRAMES} t0={t0} ch={4} title="THE WEEKEND" />;
export const S4_LOOK = [1.5, 5.2, 7.6, 11.8, 15.0, 18.6, 21.0, 24.2, 27.0, 29.2, 32.5, 35.0, 37.5, 39.8, 42.0, 43.5, 45.0, 46.6, 48.3, 50.8, 52.6, 54.5, 56.5, 59.2];
