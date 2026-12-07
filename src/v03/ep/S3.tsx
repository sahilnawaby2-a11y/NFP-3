// Chapter 3 · THE PLAN, LAYER BY LAYER — hairspray on the heat sensor, the aluminium plate on the magnetic seal, code + key,
// tape on the light sensor (3D), the polystyrene shield (3D), the crowbar; fooled vs broken
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam } from "../../styles/paper-blueprint";
import { Heist3D } from "../h3d/Heist3D";
import { CamKey } from "../h3d/kit";
import {
  BIG, BlueBG, BlueDefs, C, Chip, ChapterCard, Head, HudSvg, IRSensor, LAYERS, LEAD, MONO, Panel, RingPlan, Section, ShotFC, Stamp, T, Tag, Walker,
  clamp, drawP, easeOut, k, kb, ko, rnd, timing, typed, win, Wd,
} from "./bp";
import words from "./words-3.json";

const W = timing(words as Wd[]);
const a = W.at;
export const S3_END = W.END;
export const S3_FRAMES = Math.round(S3_END * 30);
const F = (s: number) => Math.round(s * 30);
const TM = {
  beat: a(0, "beat"), heat: a(1), warm: a(1, "warm"), moving: a(1, "moving"),
  before: a(2), visit: a(2, "normal"), believed: a(2, "believed"), sprayed: a(2, "sprayed"), hair: a(2, "hairspray"),
  film: a(3, "film"), lens: a(3, "lens"), looks: a(4, "looks"), fine: a(4, "fine"), less: a(4, "less"),
  seal: a(5), week: a(6), off: a(6, "off"), unscrewed: a(6, "unscrewed"), tape: a(6, "tape"),
  night: a(7), alu: a(7, "aluminum"), across: a(7, "across"), halves: a(8, "halves"), felt: a(8, "felt"), dopen: a(8, "open"), knew: a(9, "knew"), closed: a(9, "closed"),
  combo: a(10), code: a(10, "code"), longKey: a(10, "long"), how: a(11), argued: a(11, "argued"),
  light: a(12), ltape: a(12, "tape"), on: a(13, "on"), blind: a(14), every: a(14, "everything"),
  heat2: a(15), thief: a(16), poly: a(16, "polystyrene"), cold: a(16, "cold"), hid: a(16, "hid"), fixed: a(17, "fixed"),
  gate: a(18), trick: a(18, "trick"), crowbar: a(18, "crowbar"),
  ten: a(19), broken: a(20, "broken"), fooled: a(20, "fooled"), matters: a(21, "matters"), screams: a(22, "screams"), quiet: a(22, "quiet"), fooledA: a(22, "fooled"),
};
const SH = { beat: LEAD - 0.15, heat: TM.heat - 0.3, seal: TM.seal - 0.3, code: TM.combo - 0.3, lights: TM.light - 0.3, shield: TM.heat2 - 0.3, gate: TM.gate - 0.3, fooled: TM.ten - 0.3, alarms: a(21) - 0.3 };

/** bottom strip: the layers beaten so far in this chapter */
const DONE: [number, number][] = [[6, TM.less], [4, TM.closed], [2, TM.code], [3, TM.longKey], [8, TM.on], [9, TM.crowbar]];
const Strip: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {LAYERS.map((l, i) => {
      const d = DONE.find(([j]) => j === i);
      const hit = d ? ko(t, d[1], 0.3) : 0;
      return (
        <g key={l} transform={`translate(${190 + i * 158} 1012)`}>
          <rect x={0} y={-22} width={146} height={34} fill={hit > 0.5 ? "rgba(255,61,154,.22)" : "rgba(8,11,38,.8)"} stroke={hit > 0.5 ? C.pink : C.dim} strokeWidth="1.6" />
          <T x={73} y={1} s={13} f={MONO} c={hit > 0.5 ? C.pink : C.line} anchor="middle" ls={1}>{`${String(i + 1).padStart(2, "0")} ${l.split(" ")[0]}`}</T>
        </g>
      );
    })}
  </g>
);

/* ───────── A · let's beat the blueprint ───────── */
const Beat: ShotFC = ({ t, f }) => (
  <AbsoluteFill>
    <BlueBG cx={960} cy={560} f={f} />
    <Cam f={f} keys={[[F(SH.beat), 960, 560, 0.85], [F(SH.heat) + 10, 1400, 380, 1.6]]}>
      <svg width={1920} height={1080}>
        <BlueDefs />
        <RingPlan cx={960} cy={560} t={t} f={f} show={() => 1} hot={(i) => (i === 6 ? ko(t, SH.heat - 0.6, 0.4) : 0)} />
        {/* the red pen */}
        <g transform={`translate(${960 + Math.cos(t * 1.7) * 380} ${560 + Math.sin(t * 2.3) * 300}) rotate(-35)`} opacity={ko(t, TM.beat - 0.2, 0.3)}>
          <path d="M0 0 L14 -40 H34 L48 0 Z" fill={C.pink} />
          <rect x={14} y={-160} width={20} height={120} fill={C.bg} stroke={C.pink} strokeWidth="3" />
        </g>
      </svg>
    </Cam>
    <HudSvg>
      <Head x={960} y={150} text="NOW LET'S BEAT IT" t={t} at={TM.beat - 0.1} s={96} pink />
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── B · hairspray on the heat sensor ───────── */
const Heat: ShotFC = ({ t, f }) => {
  const film = ko(t, TM.film - 0.1, 0.8);
  const sees = 1 - 0.75 * ko(t, TM.less - 0.1, 0.6);
  const sp = win(t, TM.hair - 0.25, TM.film + 0.4, 0.2);
  const wx = 560 + ((t * 120) % 760);
  const detected = t < TM.before && t > TM.warm;
  return (
    <AbsoluteFill>
      <BlueBG cx={900} cy={300} f={f} />
      <Cam f={f} keys={[[F(SH.heat), 900, 540, 1.0], [F(TM.before), 900, 500, 1.06], [F(TM.hair), 1020, 330, 1.6], [F(TM.looks), 960, 520, 1.0]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <path d="M300 880 H1500" stroke={C.line} strokeWidth="2" />
          <path d="M300 180 H1500" stroke={C.line} strokeWidth="2" opacity=".5" />
          <IRSensor x={900} y={260} s={1.15} cone={ko(t, SH.heat, 0.4) * sees} t={t} blocked={0} />
          {/* the film over the lens */}
          <path d="M840 240 Q900 330 960 240" fill="none" stroke="rgba(230,236,255,.85)" strokeWidth={10 * film} opacity={film} strokeLinecap="round" />
          {film > 0.1 && Array.from({ length: 8 }, (_, i) => <circle key={i} cx={850 + i * 14} cy={262 + Math.sin(i * 1.7) * 12} r={3} fill="#fff" opacity={0.5 * film} />)}
          {/* a warm body walking under it */}
          <g opacity={ko(t, TM.warm - 0.2, 0.3) * (1 - k(t, TM.before - 0.3, 0.3)) + ko(t, TM.looks, 0.3)}>
            <circle cx={wx} cy={760} r={90} fill={`rgba(255,61,154,${0.3 * (t > TM.looks ? 0.25 : 1)})`} filter="url(#softGlow)" />
            <Walker x={wx} y={880} s={1.5} phase={t * 8} col={t > TM.looks ? C.line : C.pink} />
          </g>
          {/* the spray can */}
          <g opacity={sp} transform={`translate(1110 420) rotate(${-35})`}>
            <rect x={-26} y={-20} width={52} height={150} rx="8" fill={C.bg} stroke={C.pink} strokeWidth="4" />
            <rect x={-18} y={-46} width={36} height={26} fill={C.bg} stroke={C.white} strokeWidth="3" />
            <rect x={-8} y={-62} width={18} height={16} fill={C.white} />
            <T x={0} y={70} s={20} f={MONO} c={C.pink} anchor="middle" ls={1}>HAIR</T>
          </g>
          {sp > 0 && Array.from({ length: 22 }, (_, i) => {
            const u = ((t * 1.4 + rnd(i)) % 1);
            return <circle key={i} cx={1085 - u * 170 + rnd(i * 3) * 30} cy={365 - u * 95 + (rnd(i * 5) - 0.5) * 60 * u} r={4 + u * 14} fill="rgba(230,236,255,.5)" opacity={sp * (1 - u)} />;
          })}
          {detected && <T x={wx} y={640} s={34} f={BIG} c={C.pink} anchor="middle" ls={4} glow>DETECTED</T>}
        </svg>
      </Cam>
      <HudSvg>
        <Chip t={t} at={TM.heat} out={TM.before - 0.2} big="LAYER 07 · HEAT SENSOR" small="SEES WARM BODIES MOVING" smallAt={TM.warm} />
        <Chip t={t} at={TM.before} out={TM.looks - 0.2} big="A NORMAL VISIT" small="BEFORE THE ROBBERY · IS BELIEVED TO HAVE…" smallAt={TM.believed - 0.3} />
        <Tag x={900} y={300} tx={1250} ty={170} text="A THIN FILM OVER THE LENS" a={win(t, TM.film, TM.looks - 0.1, 0.3)} pink s={28} />
        <Panel x={1300} y={300} w={540} h={250} a={ko(t, TM.looks - 0.1, 0.3)} title="SENSOR STATUS">
          <T x={1330} y={400} s={50} f={BIG} c={C.green} ls={3}>LOOKS: FINE ✓</T>
          <T x={1330} y={470} s={50} f={BIG} c={C.pink} ls={3} a={ko(t, TM.less - 0.2)}>SEES:</T>
          <rect x={1460} y={438} width={340} height={34} fill="none" stroke={C.line} strokeWidth="2" opacity={ko(t, TM.less - 0.2)} />
          <rect x={1464} y={442} width={332 * sees} height={26} fill={C.pink} opacity={ko(t, TM.less - 0.2)} />
        </Panel>
        <Strip t={t} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── C · the magnetic seal and the aluminium plate ───────── */
const Seal: ShotFC = ({ t, f }) => {
  const cx = 820, cy = 520;
  const unscrew = ko(t, TM.unscrewed - 0.1, 0.8), taped = ko(t, TM.tape - 0.1, 0.4);
  const slide = ko(t, TM.across - 0.4, 1.0);
  const open = ko(t, TM.dopen - 0.2, 1.2);
  const doorX = 220 * open;
  const ok = t > TM.closed - 0.1;
  return (
    <AbsoluteFill>
      <BlueBG cx={cx} cy={cy} f={f} />
      <Cam f={f} keys={[[F(SH.seal), cx, cy, 1.0], [F(TM.unscrewed), cx - 40, cy, 1.25], [F(TM.night), cx, cy, 1.15], [F(TM.dopen), cx + 60, cy, 1.0]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* wall (left) */}
          <rect x={cx - 520} y={cy - 320} width={480} height={640} fill="rgba(184,194,255,.05)" stroke={C.line} strokeWidth="2.5" />
          <T x={cx - 500} y={cy - 286} s={20} f={MONO} c={C.line} ls={3}>WALL</T>
          {/* door (right), swings away */}
          <g transform={`translate(${doorX} 0)`}>
            <rect x={cx + 20} y={cy - 320} width={480} height={640} fill="rgba(184,194,255,.05)" stroke={C.white} strokeWidth="3" />
            <T x={cx + 480} y={cy - 286} s={20} f={MONO} c={C.white} anchor="end" ls={3}>VAULT DOOR</T>
            <circle cx={cx + 260} cy={cy} r={80} fill="none" stroke={C.line} strokeWidth="2" opacity=".6" />
          </g>
          {/* plates: wall plate (N) fixed; door plate (S) — unscrewed and taped, so it stays */}
          <rect x={cx - 120} y={cy - 70} width={80} height={140} fill={C.bg} stroke={C.white} strokeWidth="3.5" />
          <T x={cx - 80} y={cy + 10} s={34} f={BIG} c={C.white} anchor="middle">N</T>
          <rect x={cx + 26} y={cy - 70} width={80} height={140} fill={C.bg} stroke={C.white} strokeWidth="3.5" />
          <T x={cx + 66} y={cy + 10} s={34} f={BIG} c={C.white} anchor="middle">S</T>
          {/* screws coming out */}
          {[[cx + 40, cy - 56], [cx + 92, cy - 56], [cx + 40, cy + 56], [cx + 92, cy + 56]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x + unscrew * (60 + i * 10)} ${y - unscrew * (40 + i * 20)}) rotate(${unscrew * 720})`} opacity={1 - k(t, TM.tape + 0.6, 0.4)}>
              <circle r="8" fill={C.bg} stroke={C.line} strokeWidth="2" /><path d="M-6 0 H6" stroke={C.line} strokeWidth="2" />
            </g>
          ))}
          {/* tape strips */}
          {[-40, 30].map((y, i) => <rect key={i} x={cx - 6} y={cy + y} width={140 * taped} height={22} fill="rgba(233,226,201,.85)" transform={`rotate(${i ? 6 : -5} ${cx} ${cy + y})`} />)}
          {/* the aluminium plate slides across both */}
          <g transform={`translate(${-600 * (1 - slide)} 0)`} opacity={k(t, TM.across - 0.5, 0.2)}>
            <rect x={cx - 150} y={cy - 100} width={290} height={200} rx={6} fill="rgba(210,220,240,.25)" stroke={C.cyan} strokeWidth="4" filter="url(#softGlow)" />
            <T x={cx - 5} y={cy + 135} s={22} f={MONO} c={C.cyan} anchor="middle" ls={3}>CUSTOM ALUMINIUM PLATE</T>
          </g>
          {/* the field: unbroken */}
          {[24, 50, 76].map((r, i) => (
            <g key={r} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 4 - i))}>
              <path d={`M${cx - 80} ${cy - 70} C${cx - 80} ${cy - 70 - r * 1.6} ${cx + 66} ${cy - 70 - r * 1.6} ${cx + 66} ${cy - 70}`} fill="none" stroke={C.pink} strokeWidth="2.2" />
              <path d={`M${cx - 80} ${cy + 70} C${cx - 80} ${cy + 70 + r * 1.6} ${cx + 66} ${cy + 70 + r * 1.6} ${cx + 66} ${cy + 70}`} fill="none" stroke={C.pink} strokeWidth="2.2" />
            </g>
          ))}
        </svg>
      </Cam>
      <HudSvg>
        <Chip t={t} at={TM.seal} out={TM.week - 0.2} big="LAYER 05 · MAGNETIC SEAL" />
        <Chip t={t} at={TM.week} out={TM.night - 0.2} big="EARLIER THAT WEEK" small="ALARM OFF · PLATE UNSCREWED · TAPED IN PLACE" smallAt={TM.off} />
        <Chip t={t} at={TM.night} out={1e9} big="ON THE NIGHT" />
        <Panel x={1420} y={170} w={420} h={210} a={ko(t, TM.halves - 0.2, 0.3)} title="ALARM PANEL">
          <T x={1450} y={262} s={22} f={MONO} c={C.line} ls={2}>FIELD</T>
          <T x={1810} y={262} s={22} f={MONO} c={C.green} anchor="end" ls={2}>UNBROKEN</T>
          <T x={1450} y={340} s={44} f={BIG} c={ok ? C.green : C.line} ls={3} glow={ok}>{`DOOR: ${ok ? "CLOSED ✓" : "…"}`}</T>
        </Panel>
        <Tag x={1020} y={360} tx={1380} ty={500} text="REALLY: WIDE OPEN" a={ko(t, TM.closed + 0.2, 0.3)} pink s={28} />
        <Strip t={t} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── D · the combination and the key ───────── */
const Code: ShotFC = ({ t, f }) => {
  const q = ko(t, TM.how - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={500} f={f} />
      <HudSvg>
        <g transform={`translate(0 ${-60 * q})`}>
          <T x={960} y={250} s={26} f={MONO} c={C.line} anchor="middle" ls={4} a={ko(t, SH.code + 0.1)}>LAYERS 03 + 04</T>
          {Array.from({ length: 4 }, (_, j) => (
            <g key={j} opacity={ko(t, TM.code - 0.2 + j * 0.12, 0.2)}>
              <rect x={560 + j * 140} y={300} width={120} height={120} fill={C.bg} stroke={C.green} strokeWidth="3" />
              <T x={620 + j * 140} y={392} s={86} f={BIG} c={C.green} anchor="middle">{t < TM.code + 0.6 + j * 0.15 ? String(Math.floor(rnd(Math.floor(t * 14) + j) * 100)).padStart(2, "0") : "✓"}</T>
            </g>
          ))}
          <T x={1160} y={380} s={44} f={BIG} c={C.white} ls={3} a={ko(t, TM.code)}>THE CODE</T>
          <g opacity={ko(t, TM.longKey - 0.2, 0.3)} transform={`translate(${560 + 60 * (1 - ko(t, TM.longKey - 0.2, 0.5))} 520)`}>
            <path d="M0 -30 a30 30 0 1 0 0.1 0 Z M30 -9 H520 V9 H30" fill="none" stroke={C.white} strokeWidth="3.5" />
            {[0, 1, 2, 3, 4, 5].map((j) => <path key={j} d={`M${400 + j * 20} 9 v${14 + (j % 3) * 10} h12 v${-14 - (j % 3) * 10}`} fill="none" stroke={C.white} strokeWidth="3" />)}
            <T x={600} y={14} s={44} f={BIG} c={C.white} ls={3}>THE KEY ✓</T>
          </g>
        </g>
        <g opacity={q}>
          <T x={960} y={760} s={180} f={BIG} c={C.pink} anchor="middle" glow>?</T>
          <T x={960} y={860} s={48} f={BIG} c={C.white} anchor="middle" ls={4}>{typed("HOW THEY GOT THE KEY", t, TM.how, 26)}</T>
          <T x={960} y={905} s={26} c={C.pink} anchor="middle" ls={4}>{typed("STILL ARGUED ABOUT", t, TM.argued, 30)}</T>
        </g>
        <Strip t={t} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── E · tape on the light sensor, lights on (3D) ───────── */
const LIGHT_KEYS: CamKey[] = [
  [SH.lights, [1.6, 1.7, 2.6], [-2.0, 2.2, -4.6], 44],
  [TM.ltape, [0.2, 2.2, -1.2], [-2.3, 2.6, -4.8], 40],
  [TM.on, [1.2, 1.9, 1.0], [-1.0, 1.9, -4.6], 46],
  [SH.shield + 0.5, [2.2, 1.8, 2.2], [-0.6, 1.6, -4.4], 50],
];
const Lights: ShotFC = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="lights" t={t} opt={{ keys: LIGHT_KEYS, cue: { tape: TM.ltape + 0.15, on: TM.on + 0.1 } }} />
    <HudSvg>
      <Chip t={t} at={TM.light} out={TM.on - 0.2} big="LAYER 09 · LIGHT SENSOR" small="COVERED WITH TAPE" smallAt={TM.ltape} />
      <Stamp x={1400} y={250} text="LIGHTS ON" t={t} at={TM.on + 0.15} s={76} rot={-7} out={TM.blind + 0.2} col={C.amber} />
      <Chip t={t} at={TM.blind} out={1e9} big="THE VAULT IS BLIND" small="AND NOW THEY CAN SEE EVERYTHING" smallAt={TM.every - 1.2} />
      <Strip t={t} />
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── F · the polystyrene shield (3D) + the sensor's thermal view ───────── */
const SHIELD_KEYS: CamKey[] = [
  [SH.shield, [3.9, 2.4, 5.2], [-0.4, 1.0, -0.6], 50],
  [TM.cold, [3.6, 2.2, 3.0], [0.6, 1.3, -2.4], 46],
  [TM.fixed, [2.8, 2.2, 0.4], [1.4, 2.4, -4.4], 40],
  [SH.gate + 0.5, [2.6, 2.3, 0.1], [1.5, 2.5, -4.6], 38],
];
const Thermal: React.FC<{ t: number }> = ({ t }) => {
  const hide = ko(t, TM.poly + 0.2, 0.5), fix = ko(t, TM.fixed, 1.0);
  const x0 = 1380, y0 = 170, w = 460, h = 300;
  const px = x0 + 60 + 300 * clamp((t - TM.thief) / (TM.fixed - TM.thief));
  return (
    <g opacity={ko(t, TM.thief - 0.2, 0.3)}>
      <rect x={x0} y={y0} width={w} height={h} fill="#0a0620" stroke={C.pink} strokeWidth="2" />
      <T x={x0 + 14} y={y0 + 26} s={16} f={MONO} c={C.pink} ls={2}>SENSOR VIEW · THERMAL</T>
      {fix < 0.9 ? (
        <g>
          <ellipse cx={px} cy={y0 + 170} rx={42} ry={95} fill="#ff3d9a" opacity={0.85} filter="url(#softGlow)" />
          <ellipse cx={px} cy={y0 + 170} rx={24} ry={70} fill="#ffd36a" opacity={0.9} />
          <rect x={px - 70} y={y0 + 60} width={140 * hide} height={230} fill="#2a3a8a" opacity={0.95} />
        </g>
      ) : (
        <rect x={x0 + 2} y={y0 + 34} width={w - 4} height={h - 36} fill="#2a3a8a" />
      )}
      <T x={x0 + w - 14} y={y0 + h - 14} s={18} f={MONO} c={fix > 0.9 ? C.cyan : hide > 0.5 ? C.cyan : C.pink} anchor="end" ls={2}>{fix > 0.9 ? "VIEW: COLD WALL" : hide > 0.5 ? "NO BODY HEAT" : "37°C · ALARM"}</T>
    </g>
  );
};
const Shield: ShotFC = ({ t }) => (
  <AbsoluteFill>
    <Heist3D id="shield" t={t} opt={{ keys: SHIELD_KEYS, cue: { walk0: TM.thief, walk1: TM.fixed - 0.2, fix: TM.fixed + 0.1 } }} />
    <HudSvg>
      <Chip t={t} at={TM.heat2} out={TM.cold - 0.3} big="HEAT SENSOR · INSIDE" />
      <Tag x={760} y={600} tx={520} ty={330} text="POLYSTYRENE · A COLD SHIELD" a={win(t, TM.poly, TM.fixed, 0.3)} s={28} />
      <Thermal t={t} />
      <Strip t={t} />
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── G · the inner gate: just a crowbar ───────── */
const Gate: ShotFC = ({ t, f }) => {
  const lever = ko(t, TM.crowbar - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <HudSvg>
        <g transform="translate(140 0)"><rect x={600} y={200} width={720} height={680} fill="none" stroke={C.line} strokeWidth="2" />
        {Array.from({ length: 13 }, (_, j) => {
          const bend = j === 6 || j === 7 ? lever * (j === 6 ? -60 : 60) : 0;
          return <path key={j} d={`M${630 + j * 55} 200 Q${630 + j * 55 + bend} 540 ${630 + j * 55} 880`} fill="none" stroke={C.white} strokeWidth="9" />;
        })}
        <path d="M600 520 H1320" stroke={C.white} strokeWidth="12" />
        <g transform={`translate(965 540) rotate(${-50 + 40 * lever})`} opacity={ko(t, TM.crowbar - 0.4, 0.3)}>
          <path d="M-20 0 L380 0 Q420 0 420 -40" fill="none" stroke={C.pink} strokeWidth="14" strokeLinecap="round" filter="url(#softGlow)" />
          <path d="M-20 0 L-50 -24" stroke={C.pink} strokeWidth="14" strokeLinecap="round" />
        </g></g>
        <Chip t={t} at={TM.gate} out={1e9} big="LAYER 10 · INNER GATE" small="NO TRICK." smallAt={TM.trick - 0.3} y={200} x={60} />
        <Stamp x={1100} y={940} text="JUST A CROWBAR" t={t} at={TM.crowbar + 0.3} s={72} rot={-4} />
        <Strip t={t} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── H · ten layers: fooled, not broken ───────── */
const WORD = (i: number) => (i === 9 ? "BROKEN" : [2, 3, 4, 6, 8].includes(i) ? "FOOLED" : "STAYED QUIET");
const Fooled: ShotFC = ({ t, f }) => (
  <AbsoluteFill>
    <BlueBG cx={760} cy={560} f={f} />
    <Cam f={f} keys={[[F(SH.fooled), 760, 560, 1.0], [F(SH.alarms) + 10, 760, 560, 0.95]]}>
      <svg width={1920} height={1080}>
        <BlueDefs />
        <RingPlan cx={760} cy={570} t={t} f={f} show={() => 1} beat={(i) => ko(t, TM.broken - 0.4 + i * 0.12, 0.25)} beatWord={WORD} />
      </svg>
    </Cam>
    <HudSvg>
      <T x={1600} y={300} s={160} f={BIG} c={C.white} anchor="middle" glow a={ko(t, TM.ten - 0.1)}>10</T>
      <T x={1600} y={350} s={30} c={C.line} anchor="middle" ls={6} a={ko(t, TM.ten)}>LAYERS</T>
      <T x={1600} y={520} s={84} f={BIG} c={C.line} anchor="middle" ls={4} a={ko(t, TM.broken - 0.1)}>NOT BROKEN</T>
      <path d="M1440 495 H1760" stroke={C.pink} strokeWidth="6" {...drawP(ko(t, TM.fooled - 0.4, 0.3))} />
      <T x={1600} y={640} s={110} f={BIG} c={C.pink} anchor="middle" ls={5} glow a={ko(t, TM.fooled - 0.05)}>FOOLED</T>
    </HudSvg>
  </AbsoluteFill>
);

/* ───────── I · a broken alarm screams, a fooled alarm stays quiet ───────── */
const Alarms: ShotFC = ({ t, f }) => {
  const scream = t > TM.screams;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={560} f={f} />
      <HudSvg>
        <Head x={960} y={190} text="WHY IT MATTERS" t={t} at={TM.matters - 0.4} s={80} />
        {[0, 1].map((side) => {
          const x = side ? 1010 : 160, on = side === 0 ? scream : false, al = ko(t, TM.matters + (side ? 0.5 : 0.2), 0.3);
          const pts = Array.from({ length: 90 }, (_, j) => `${j ? "L" : "M"}${x + 40 + j * 7.8} ${640 + (on ? Math.sin(j * 1.3 + f * 0.9) * (60 + 40 * Math.sin(j * 0.3 + f * 0.2)) : Math.sin(j * 0.5 + f * 0.1) * 2)}`).join(" ");
          return (
            <g key={side} opacity={al}>
              <rect x={x} y={300} width={750} height={560} fill={on ? `rgba(255,61,154,${0.08 + 0.08 * Math.sin(t * 16)})` : "rgba(8,11,38,.86)"} stroke={on ? C.pink : C.green} strokeWidth="3" />
              <T x={x + 375} y={390} s={66} f={BIG} c={side ? C.green : C.pink} anchor="middle" ls={4} glow>{side ? "FOOLED ALARM" : "BROKEN ALARM"}</T>
              <path d={pts} fill="none" stroke={on ? C.pink : C.green} strokeWidth="4" filter="url(#softGlow)" />
              <T x={x + 375} y={820} s={40} f={BIG} c={side ? C.green : C.pink} anchor="middle" ls={6}>{side ? "ALL CLEAR ✓" : "SCREAMS"}</T>
              {side === 0 && on && [0, 1, 2].map((j) => <path key={j} d={`M${x + 600 + j * 24} ${470 - j * 10} q30 ${40 + j * 10} 0 ${80 + j * 20}`} fill="none" stroke={C.pink} strokeWidth="4" opacity={0.5 + 0.5 * Math.sin(t * 12 - j)} />)}
            </g>
          );
        })}
      </HudSvg>
    </AbsoluteFill>
  );
};

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={3} title="THE PLAN, LAYER BY LAYER" sub="MOST OF IT WASN'T BROKEN. IT WAS FOOLED." />;
export const S3_SHOTS: [number, ShotFC][] = [[0, Card], [SH.beat, Beat], [SH.heat, Heat], [SH.seal, Seal], [SH.code, Code], [SH.lights, Lights], [SH.shield, Shield], [SH.gate, Gate], [SH.fooled, Fooled], [SH.alarms, Alarms]];
export const S3: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section shots={S3_SHOTS} frames={S3_FRAMES} t0={t0} ch={3} title="THE PLAN, LAYER BY LAYER" />;
export const S3_LOOK = [3.5, 7.0, 12.0, 14.5, 16.5, 19.5, 23.0, 27.5, 32.5, 36.0, 39.0, 44.0, 48.0, 51.5, 54.0, 57.0, 61.0, 65.0, 69.0, 72.5, 77.0, 80.0, 83.5];
void easeOut; void kb;
