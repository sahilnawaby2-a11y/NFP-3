// Chapter 6 · THE RECEIPT — what the heist really cost, printed line by line; the sentences (3D crew line-up);
// diamonds never seen again; the outro + next file + end-screen space
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, Sparkle } from "../../styles/paper-blueprint";
import dots from "../../lib/geo/world-dots.json";
import { Heist3D } from "../h3d/Heist3D";
import { CamKey } from "../h3d/kit";
import {
  BIG, BlueBG, BlueDefs, C, Chip, ChapterCard, Diamond, Head, HudSvg, LEAD, MONO, Section, ShotFC, Stamp, T, TECH,
  kb, ko, rnd, timing, typed, win, Wd,
} from "./bp";
import words from "./words-6.json";

const W = timing(words as Wd[]);
const a = W.at;
export const S6_TALK = W.END;
const ENDSCREEN = 8;
export const S6_END = W.END + ENDSCREEN;
export const S6_FRAMES = Math.round(S6_END * 30);
const F = (s: number) => Math.round(s * 30);
const TM = {
  what: a(0), cost: a(0, "cost"), time: a(1), years: a(1, "More"), tools: a(2), tape: a(2, "Tape"), crowbar: a(2, "crowbar"), poly: a(2, "polystyrene"), alu: a(2, "aluminum"), hair: a(2, "one"),
  boxes: a(3), n109: a(3, "109"), taken: a(4), more: a(4, "More"), per: a(4, "according"),
  says: a(5), twenty: a(5, "twenty"), fraud: a(5, "insurance"), experts: a(6), vault: a(7), couldnt: a(7, "couldn"),
  sentences: a(8), ten: a(8, "Ten"), five: a(8, "Five"), king: a(9), never: a(9, "never"),
  paid: a(10), nothing: a(10, "nothing"), found: a(11), almost: a(11, "almost"), most: a(12), seen: a(12, "seen"),
  somewhere: a(13), now: a(13, "right"), tens: a(13, "tens"), beat: a(14, "beat"), lost: a(14, "lost"), lunch: a(14, "lunch"),
  im: a(15), every: a(15, "Every"), draw: a(15, "draw"), layer: a(15, "layer"), next: a(16), bridge: a(16, "bridge"), danced: a(16, "danced"), death: a(16, "death"),
};
const SH = { rec: LEAD - 0.15, court: TM.sentences - 0.3, rec2: TM.paid - 0.3, world: TM.somewhere - 0.3, outro: TM.im - 0.3 };

/* ───────── A · the receipt ───────── */
type Line = { at: number; l: string; r?: string; rAt?: number; kind?: "head" | "item" | "sub" | "rule" | "total" | "note"; pink?: boolean; big?: string };
const LINES: Line[] = [
  { at: SH.rec + 0.2, l: "BLUEPRINT FILES · FILE 001", kind: "head" },
  { at: SH.rec + 0.5, l: "THE HEIST OF THE CENTURY", kind: "head" },
  { at: SH.rec + 0.8, l: "ANTWERP DIAMOND CENTER · FEB 2003", kind: "sub" },
  { at: TM.cost - 0.3, l: "", kind: "rule" },
  { at: TM.time, l: "TIME IN THE BUILDING", r: "2+ YEARS", rAt: TM.years + 0.3, big: "2+ YEARS" },
  { at: TM.tools, l: "TOOLS" },
  { at: TM.tape - 0.1, l: "  TAPE", r: "1", rAt: TM.tape + 0.2, kind: "sub" },
  { at: TM.crowbar - 0.1, l: "  CROWBAR", r: "1", rAt: TM.crowbar + 0.2, kind: "sub" },
  { at: TM.poly - 0.1, l: "  POLYSTYRENE SHEET", r: "1", rAt: TM.poly + 0.3, kind: "sub" },
  { at: TM.alu - 0.1, l: "  ALUMINUM PLATE", r: "1", rAt: TM.alu + 0.3, kind: "sub" },
  { at: TM.hair - 0.1, l: "  CAN OF HAIRSPRAY", r: "1", rAt: TM.hair + 0.5, kind: "sub", pink: true, big: "1 CAN" },
  { at: TM.boxes, l: "BOXES OPENED", r: "109 / 189", rAt: TM.n109, big: "109" },
  { at: TM.taken, l: "TAKEN (INVESTIGATORS)", r: "$100,000,000+", rAt: TM.more, big: "$100M+" },
  { at: TM.says, l: "TAKEN (HIS CLAIM)", r: "~$20,000,000", rAt: TM.twenty, big: "~$20M" },
  { at: TM.fraud - 0.2, l: "  “AN INSURANCE FRAUD”", kind: "sub" },
  { at: TM.vault, l: "NOTE: THE VAULT COULD NOT", kind: "note" },
  { at: TM.couldnt, l: "GET FULL INSURANCE", kind: "note" },
  { at: SH.court - 0.2, l: "", kind: "rule" },
  { at: TM.paid, l: "PAID BACK TO VICTIMS", r: "$0", rAt: TM.nothing },
  { at: TM.found, l: "DIAMONDS RECOVERED", r: "ALMOST NONE", rAt: TM.almost, big: "ALMOST NONE" },
  { at: TM.most - 0.2, l: "", kind: "rule" },
  { at: TM.most, l: "MOST OF THEM", r: "NEVER SEEN AGAIN", rAt: TM.seen - 0.2, kind: "total" },
];
const LH = (l: Line) => (l.kind === "rule" ? 36 : l.kind === "head" ? 66 : l.kind === "total" ? 84 : 60);
const YS = LINES.reduce<number[]>((acc, l, i) => [...acc, i ? acc[i - 1] + LH(LINES[i - 1]) : 0], []);
const INK = "#1b1f3a", PAPER = "#eef0f6", RX = 500, RW = 900;
const Receipt: ShotFC = ({ t, f }) => {
  // the newest line sits just above the printer slot
  const scroll = LINES.reduce((s, l, i) => s + (i ? (YS[i] - YS[i - 1]) * ko(t, l.at - 0.1, 0.35) : 0), 0);
  const top = 730 - scroll - LH(LINES[Math.max(0, LINES.filter((l) => t >= l.at - 0.1).length - 1)]);
  const shown = LINES.filter((l) => t >= l.at - 0.1);
  const bottom = YS[shown.length - 1] + LH(LINES[shown.length - 1] ?? LINES[0]) + 30;
  const zig = Array.from({ length: RW / 20 + 1 }, (_, i) => `${RX + i * 20} ${top - 30 + (i % 2 ? 0 : 14)}`).join(" L");
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <g opacity={ko(t, SH.rec, 0.3)}>
          <path d={`M${RX} ${top + bottom} V${top - 30} L${zig} V${top + bottom} Z`} fill={PAPER} filter="url(#softGlow)" />
          {LINES.map((l, i) => {
            if (t < l.at - 0.1) return null;
            const y = top + YS[i] + LH(l) - 18;
            if (l.kind === "rule") return <path key={i} d={`M${RX + 30} ${y - 10} H${RX + RW - 30}`} stroke={INK} strokeWidth="2" strokeDasharray="8 8" />;
            const head = l.kind === "head", total = l.kind === "total", sub = l.kind === "sub", note = l.kind === "note";
            const col = l.pink ? "#d61f72" : INK;
            return (
              <g key={i}>
                <T x={head ? RX + RW / 2 : RX + 36} y={y} s={head ? 46 : total ? 46 : sub ? 32 : 36} f={head || total ? BIG : MONO} c={note ? "#5a6290" : col} anchor={head ? "middle" : "start"} ls={head ? 5 : 1} weight={sub || note ? 400 : 600}>
                  {typed(l.l, t, l.at - 0.1, 48)}
                </T>
                {l.r && t >= (l.rAt ?? l.at) && (
                  <T x={RX + RW - 36} y={y} s={total ? 46 : 36} f={total ? BIG : MONO} c={total || l.pink ? "#d61f72" : col} anchor="end" weight={700} ls={1}>{typed(l.r, t, l.rAt ?? l.at, 30)}</T>
                )}
              </g>
            );
          })}
          {/* the printer */}
          <rect x={RX - 60} y={815} width={RW + 120} height={300} rx={18} fill="#262b52" stroke={C.line} strokeWidth="2" />
          <rect x={RX - 10} y={808} width={RW + 20} height={14} rx={4} fill="#0a0d24" />
          <circle cx={RX + RW + 20} cy={870} r={8} fill={t % 0.5 < 0.25 ? C.green : "#1d5a3a"} />
          <T x={RX - 20} y={878} s={18} f={MONO} c={C.line} ls={3}>COST OF THE CENTURY</T>
        </g>
        {/* the latest figure, large */}
        {(() => {
          const L = LINES.filter((l) => l.big && t >= (l.rAt ?? l.at) && t < (l.rAt ?? l.at) + 4.2).pop();
          if (!L) return null;
          const at = L.rAt ?? L.at, op = ko(t, at - 0.05, 0.3) * (1 - ko(t, at + 3.9, 0.3));
          return (
            <g opacity={op} transform={`translate(1665 ${520 - 20 * ko(t, at, 0.4)})`}>
              <T x={0} y={0} s={L.big!.length > 7 ? 76 : 110} f={BIG} c={L.pink || L.kind === "total" ? C.pink : C.white} anchor="middle" glow ls={3}>{L.big}</T>
              <T x={0} y={60} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>{L.l.trim().replace(/[“”"]/g, "")}</T>
            </g>
          );
        })()}
        {/* the doubted claim */}
        <Stamp x={1665} y={500} text="DOUBTED" t={t} at={TM.experts + 0.2} s={84} rot={-10} out={TM.vault + 0.4} />
        <Head x={1665} y={300} text="EXPERTS DON'T BUY IT" t={t} at={TM.experts} s={40} out={TM.vault + 0.3} />
        <Head x={300} y={250} text="WHAT DID IT" t={t} at={TM.what + 0.1} s={64} out={TM.time - 0.2} />
        <Head x={300} y={330} text="REALLY COST?" t={t} at={TM.cost - 0.2} s={64} pink out={TM.time - 0.2} />
        <T x={260} y={560} s={150} f={BIG} c={C.white} anchor="middle" glow a={win(t, TM.nothing - 0.1, TM.found - 0.3, 0.3)}>$0</T>
        <T x={260} y={620} s={26} c={C.line} anchor="middle" ls={4} a={win(t, TM.nothing, TM.found - 0.3, 0.3)}>TO THE VICTIMS</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── B · the sentences (3D: the crew line-up again) ───────── */
const COURT_KEYS: CamKey[] = [
  [SH.court, [0, 1.3, 6.4], [0, 0.85, -1], 46],
  [TM.five, [0, 1.15, 5.2], [0, 0.82, -1], 48],
  [TM.king, [0.35, 1.0, 3.2], [0.6, 0.85, -0.9], 38],
  [SH.rec2 + 0.5, [0.4, 1.0, 3.0], [0.6, 0.86, -0.9], 36],
];
const SENT: [string, number, number][] = [["THE GENIUS", 300, 0], ["THE MONSTER", 740, 1], ["THE KING OF KEYS", 1180, 2], ["SPEEDY", 1620, 3]];
const Court: ShotFC = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="crew" t={t} opt={{ keys: COURT_KEYS, cue: { c0: 1e9, c1: 1e9, c2: 1e9, c3: 1e9, all: 1e9, remember: 1e9, three: TM.five - 0.1, konly: TM.king } }} />
    <HudSvg>
      <Chip t={t} at={TM.sentences} out={1e9} big="10 YEARS · NOTARBARTOLO" small="THE INSIDE MAN" smallAt={TM.ten + 0.6} y={200} />
      {SENT.map(([n, x, i]) => {
        const keys = i === 2;
        const op = keys ? ko(t, TM.king - 0.1) : ko(t, TM.five - 0.1 + i * 0.12) * (1 - ko(t, TM.king - 0.2, 0.3));
        return (
          <g key={n} opacity={op} transform={keys ? "translate(-220 0)" : undefined}>
            <rect x={x - 200} y={905} width={400} height={110} fill="rgba(8,11,38,.86)" stroke={keys ? C.pink : C.line} strokeWidth="2" />
            <T x={x} y={958} s={46} f={BIG} c={C.white} anchor="middle" ls={3}>{n}</T>
            <T x={x} y={995} s={20} c={keys ? C.pink : C.line} anchor="middle" ls={3}>{keys ? "NEVER IDENTIFIED" : "5 YEARS"}</T>
          </g>
        );
      })}
      <T x={1080} y={330} s={200} f={BIG} c={C.pink} anchor="middle" glow a={ko(t, TM.never - 0.1) * (0.85 + 0.15 * Math.sin(t * 6))}>?</T>
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── C · somewhere out there: tens of millions in diamonds ───────── */
const PX = (lon: number, lat: number): [number, number] => [960 + lon * 4.6, 560 - lat * 4.6];
const GEMS = Array.from({ length: 34 }, (_, i) => {
  const d = (dots as [number, number][])[Math.floor(rnd(i * 13.7) * (dots as unknown[]).length)];
  return { p: PX(d[0], d[1]), at: TM.somewhere + 0.2 + rnd(i * 3.3) * 3.6 };
});
const World: ShotFC = ({ t, f }) => {
  const lunch = ko(t, TM.lost - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH.world), 960, 540, 1.08], [F(TM.tens), 960, 540, 1.0], [F(TM.lost), 960, 560, 0.94], [F(SH.outro) + 10, 960, 560, 0.94]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {(dots as [number, number][]).map(([lon, lat], i) => { const [x, y] = PX(lon, lat); return <circle key={i} cx={x} cy={y} r={3.1} fill={C.line} opacity={0.35 * ko(t, SH.world + ((lon + 180) / 360) * 0.6, 0.4)} />; })}
          {GEMS.map((g, i) => {
            const p = kb(t, g.at, 0.4);
            return p > 0 ? <g key={i}><Diamond x={g.p[0]} y={g.p[1]} s={0.24 * p} col={i % 5 ? C.white : C.pink} /><Sparkle x={g.p[0]} y={g.p[1] - 14} s={6 + 3 * Math.sin(f / 6 + i)} f={f + i * 7} color={C.white} /></g> : null;
          })}
        </svg>
      </Cam>
      <HudSvg>
        <Head x={960} y={170} text="SOMEWHERE OUT THERE · RIGHT NOW" t={t} at={TM.somewhere} s={60} />
        <Chip t={t} at={TM.tens - 0.1} out={1e9} big="TENS OF MILLIONS" small="IN DIAMONDS · STILL UNACCOUNTED FOR" smallAt={TM.tens + 0.6} y={980} />
        <g opacity={ko(t, TM.beat - 0.1)} transform="translate(1450 930)">
          <T x={0} y={0} s={52} f={BIG} c={C.white} anchor="middle" ls={4}>BEAT 10 LAYERS</T>
          <T x={0} y={60} s={52} f={BIG} c={C.pink} anchor="middle" ls={4} a={lunch}>LOST TO LUNCH</T>
        </g>
        <Stamp x={960} y={560} text="LOST TO LUNCH" t={t} at={TM.lunch} s={130} rot={-7} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── D · outro: the channel, the next file (a bridge that oscillates), end-screen space ───────── */
const Bridge: React.FC<{ x: number; y: number; t: number; amp: number; a?: number }> = ({ x, y, t, amp, a = 1 }) => {
  const N = 40, L = 900;
  const dy = (i: number) => Math.sin((i / N) * Math.PI) * Math.sin(t * 3.2) * amp;
  const tw = (i: number) => Math.sin((i / N) * Math.PI * 2) * Math.sin(t * 3.2 + 1) * amp * 0.5;
  const deck = Array.from({ length: N + 1 }, (_, i) => `${x - L / 2 + (i * L) / N} ${y + dy(i)}`).join(" L");
  const deck2 = Array.from({ length: N + 1 }, (_, i) => `${x - L / 2 + (i * L) / N} ${y + 22 + dy(i) + tw(i)}`).join(" L");
  const towers = [x - L * 0.3, x + L * 0.3];
  const cable = (x0: number, x1: number, sag: number) => `M${x0} ${y - 170} Q${(x0 + x1) / 2} ${y - 170 + sag} ${x1} ${y - 170}`;
  return (
    <g opacity={a} fill="none" stroke={C.white} strokeWidth="3">
      <path d={`M${x - L / 2 - 40} ${y + 160} H${x + L / 2 + 40}`} stroke={C.line} strokeWidth="1.5" strokeDasharray="6 8" />
      {towers.map((tx) => <path key={tx} d={`M${tx - 14} ${y + 160} V${y - 180} M${tx + 14} ${y + 160} V${y - 180} M${tx - 14} ${y - 120} H${tx + 14}`} />)}
      <path d={cable(towers[0], towers[1], 150)} /><path d={`M${x - L / 2} ${y - 10} Q${x - L * 0.4} ${y - 60} ${towers[0]} ${y - 170}`} /><path d={`M${x + L / 2} ${y - 10} Q${x + L * 0.4} ${y - 60} ${towers[1]} ${y - 170}`} />
      {Array.from({ length: 15 }, (_, i) => { const hx = towers[0] + ((i + 1) * (towers[1] - towers[0])) / 16; const u = (hx - towers[0]) / (towers[1] - towers[0]); const cy = y - 170 + 150 * 4 * u * (1 - u) * 0.5 * 2 * 0.5; const di = Math.round(((hx - (x - L / 2)) / L) * N); return <path key={i} d={`M${hx} ${cy} V${y + dy(di)}`} strokeWidth="1.5" opacity=".7" />; })}
      <path d={`M${deck}`} strokeWidth="5" stroke={C.pink} filter="url(#softGlow)" />
      <path d={`M${deck2}`} strokeWidth="2.5" opacity=".8" />
    </g>
  );
};
const Outro: ShotFC = ({ t, f }) => {
  const logo = ko(t, TM.im - 0.2, 0.6), up = ko(t, TM.next - 0.4, 0.7);
  const amp = 8 + 34 * ko(t, TM.danced, 1.6);
  const es = 1 - 0.7 * ko(t, S6_TALK + 0.6, 1.0); // end-screen: quieter, room for the watch-next cards
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg a={es}>
        <g transform={`translate(0 ${-250 * up})`} opacity={logo}>
          <g transform="translate(960 470)">
            {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-(260 + i * 60)} y={-(110 + i * 30)} width={(520 + i * 120)} height={(220 + i * 60)} rx={18} fill="none" stroke={i === 0 ? C.pink : C.line} strokeWidth={i === 0 ? 3 : 1.2} opacity={(i === 0 ? 0.9 : 0.3) * ko(t, TM.im + i * 0.06, 0.4)} strokeDasharray={i % 2 ? "8 8" : undefined} />)}
          </g>
          <T x={960} y={500} s={150} f={BIG} c={C.white} anchor="middle" ls={10} glow>BLUEPRINT FILES</T>
          <T x={960} y={570} s={28} f={TECH} c={C.line} anchor="middle" ls={6}>{typed("EVERY WEEK · A FAMOUS DISASTER OR HEIST", t, TM.every - 0.1, 40)}</T>
          <T x={960} y={620} s={34} f={BIG} c={C.pink} anchor="middle" ls={8} a={ko(t, TM.layer - 0.2)}>DRAWN LAYER BY LAYER</T>
        </g>
        <g opacity={up}>
          <T x={960} y={510} s={26} f={MONO} c={C.pink} anchor="middle" ls={8}>NEXT FILE · 002</T>
          <Bridge x={960} y={690} t={t} amp={amp} />
          <T x={960} y={960} s={64} f={BIG} c={C.white} anchor="middle" ls={5}>{typed("THE BRIDGE THAT DANCED ITSELF TO DEATH", t, TM.bridge - 0.2, 26)}</T>
        </g>
      </HudSvg>
    </AbsoluteFill>
  );
};

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={6} title="THE RECEIPT" sub="WHAT THE HEIST OF THE CENTURY REALLY COST" />;
export const S6_SHOTS: [number, ShotFC][] = [[0, Card], [SH.rec, Receipt], [SH.court, Court], [SH.rec2, Receipt], [SH.world, World], [SH.outro, Outro]];
export const S6: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section shots={S6_SHOTS} frames={S6_FRAMES} t0={t0} ch={6} title="THE RECEIPT" chromeOut={SH.outro} />;
export const S6_LOOK = [3.6, 8.0, 12.5, 15.6, 18.8, 21.5, 27.0, 30.2, 33.8, 37.5, 39.6, 41.8, 44.9, 47.8, 50.4, 53.0, 55.5, 58.4, 60.2, 62.5, 66.0, 69.6, 71.8, 76.0];
