import React from "react";
import { AbsoluteFill, Audio, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Body, Coffin, Head, ManSil, OL, Police, WomanFig } from "./chars";
import { Cam, Captions, Dip, Fog, Motes, Stage, Vignette, k, lerp } from "./fx";
import { Fire, KabulHills, PhoneFrame, RiverBed, Scales, Scarf, Shrine, Sky, Tawiz, Txt } from "./sets";
import { FPS, H, TOTAL_FRAMES, VO_END, W, cf, wf } from "./timing";
import { EndCardReal, HurtFace, NobodyStopped, RealIntro, Scarves, TopFire, TopStoning } from "./new";

const pre = 2; // cut 2 frames before the caption/beat
const C = (line: number, kk = 0) => cf(line, kk) - pre;

// ───────────────────────────── shots ─────────────────────────────

/** 1a — riverbank: men in a half circle around a fire, from behind */
export const S1a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} from={1.0} to={1.12} y0={0} y1={-40}>
      <Stage bg="#07080c">
        <Sky top="#06070b" bot="#1c1414" id="s1" />
        <KabulHills y={700} color="#0f1117" houseColor="#151821" lit={0.05} seed="s1h" />
        <RiverBed y={880} tint="#1d1511" />
        <ellipse cx={540} cy={1100} rx={700} ry={360} fill="#ff6a1a" opacity={0.16 + 0.03 * Math.sin(f / 2)} />
        <Fire x={540} y={1130} s={1.05} />
        {/* ring of men, back row smaller */}
        {[160, 330, 760, 930].map((x, i) => (
          <ManSil key={`b${i}`} x={x} y={900} s={0.55} seed={`r1b${i}`} rim="#b4572a" fill="#0a0807" />
        ))}
        {[-20, 230, 850, 1100].map((x, i) => (
          <ManSil key={`f${i}`} x={x} y={1240} s={1.2} seed={`r1f${i}`} rim="#c9662e" fill="#060505" />
        ))}
      </Stage>
      <Motes n={50} seed="em1" area={[200, 300, 680, 900]} />
      <Fog color="#5a4a44" opacity={0.25} y={760} seed="f1" />
    </Cam>
  );
};

/** 1b — a hand drops a scarf into the flames */
const S1b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const drop = k(f, 6, 30);
  return (
    <Cam dur={dur} from={1.04} to={1.12}>
      <Stage bg="#0a0605">
        <rect width={W} height={H} fill="#140a07" />
        <ellipse cx={540} cy={1500} rx={800} ry={600} fill="#ff6a1a" opacity={0.22} />
        <Fire x={540} y={1700} s={2.1} seed="f1b" />
        {/* arm from the top right */}
        <g transform={`translate(${lerp(760, 690, drop)},${lerp(560, 600, drop)}) rotate(-28)`}>
          <rect x={-60} y={-700} width={130} height={720} rx={50} fill="#14100e" />
          <rect x={-70} y={-60} width={150} height={60} fill="#221a16" />
          <ellipse cx={4} cy={40} rx={66} ry={54} fill="#8f6047" stroke={OL} strokeWidth={3} />
          <path d="M-40,60 Q-50,110 -30,130 M-10,70 Q-14,126 6,140 M20,66 Q24,120 40,130" stroke={OL} strokeWidth={4} fill="#8f6047" />
        </g>
        <Scarf x={lerp(640, 560, drop)} y={lerp(560, 1220, Math.pow(drop, 1.6))} s={1.6} rot={lerp(-10, 25, drop)} flutter={1 - drop * 0.6} burn={k(f, 30, 44)} />
      </Stage>
      <Motes n={60} seed="em1b" area={[100, 500, 880, 1300]} size={6} />
    </Cam>
  );
};

/** 1c — low angle: faces lit from below by the fire, blank stare */
const S1c: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const fl = 0.75 + 0.25 * Math.sin(f / 1.7) * Math.sin(f / 3.1);
  return (
    <Cam dur={dur} from={1.02} to={1.14} y0={30} y1={0}>
      <Stage bg="#050405">
        <rect width={W} height={H} fill="#0b0707" />
        {[
          [170, 760, 0.8, "a"],
          [880, 720, 0.75, "b"],
          [540, 900, 1.05, "c"],
        ].map(([x, y, s, id]) => (
          <g key={id as string} transform={`translate(${x},${y}) scale(${s})`}>
            <Body kind="man" id={`1c${id}`} light={-1} />
            <Head kind="man" id={`1c${id}`} warm={fl} light={-1} e={{ brow: -0.6, eye: 0.7, look: [0, 0.6], mouth: "grim", blinkSeed: "none" }} />
            <rect x={-200} y={-250} width={400} height={700} fill="#000" opacity={0.35} />
          </g>
        ))}
        <rect y={1100} width={W} height={820} fill="url(#up1c)" />
        <defs>
          <linearGradient id="up1c" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ff7b22" stopOpacity={0.55 * fl} />
            <stop offset="1" stopColor="#ff7b22" stopOpacity={0} />
          </linearGradient>
        </defs>
      </Stage>
      <Motes n={50} seed="em1c" area={[0, 600, 1080, 1300]} />
    </Cam>
  );
};

/** 2a — home, morning: calendar "28 Esfand" + sabzeh by the window */
const S2a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} from={1.0} to={1.08} x0={20} x1={-20}>
      <Stage bg="#2a211b">
        <rect width={W} height={H} fill="#3a2d24" />
        <rect y={1250} width={W} height={700} fill="#4b3427" />
        {/* window */}
        <rect x={140} y={300} width={460} height={640} fill="#bcd0d8" stroke="#2a1d15" strokeWidth={18} />
        <path d="M370,300 L370,940 M140,620 L600,620" stroke="#2a1d15" strokeWidth={12} />
        <path d="M140,300 L600,300 L600,940 L140,940Z" fill="#fff3d6" opacity={0.25 + 0.05 * Math.sin(f / 20)} />
        <path d="M600,300 L1080,900 L1080,1500 L600,940Z" fill="#ffe7b0" opacity={0.08} />
        {/* calendar */}
        <g transform="translate(800,420) rotate(2)">
          <rect x={-130} y={-30} width={260} height={300} fill="#efe6d4" stroke={OL} strokeWidth={4} />
          <rect x={-130} y={-30} width={260} height={70} fill="#b23a2e" />
          <Txt x={0} y={25} size={44} color="#fff">اسفند</Txt>
          <Txt x={0} y={200} size={150} color="#2a1d15" font={FONT_NUM}>۲۸</Txt>
          <circle cx={0} cy={-46} r={10} fill="#555" />
        </g>
        {/* table + sabzeh + apple + teapot */}
        <rect x={100} y={1180} width={880} height={36} fill="#5e3f2c" />
        <g transform={`translate(420,1180)`}>
          <ellipse cx={0} cy={0} rx={150} ry={30} fill="#d8c9a8" stroke={OL} strokeWidth={3} />
          {Array.from({ length: 60 }).map((_, i) => {
            const r = random(`sb${i}`);
            const x = (r - 0.5) * 260,
              h = 120 + random(`sbh${i}`) * 90;
            const sway = Math.sin(f / 12 + i) * 4;
            return <path key={i} d={`M${x},-6 Q${x + sway},${-h / 2} ${x + sway * 2 + (r - 0.5) * 20},${-h}`} stroke={i % 3 ? "#6fae3a" : "#8cc84f"} strokeWidth={6} fill="none" strokeLinecap="round" />;
          })}
          <path d="M-150,0 Q0,40 150,0" stroke="#b03a30" strokeWidth={8} fill="none" />
        </g>
        <circle cx={700} cy={1140} r={44} fill="#c0392b" stroke={OL} strokeWidth={3} />
        <path d="M700,1096 Q706,1080 716,1076" stroke="#4a3020" strokeWidth={5} fill="none" />
        <path d="M800,1180 L800,1090 Q850,1060 900,1090 L900,1180Z" fill="#2f6b8a" stroke={OL} strokeWidth={3} />
        {/* steam */}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${835 + i * 12},${1060 - ((f * 2 + i * 30) % 90)} q12,-20 0,-40`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.3} />
        ))}
      </Stage>
      <Motes n={30} seed="dust2" color="#ffe9c0" area={[140, 300, 700, 900]} size={3} glow={false} up={0.6} />
    </Cam>
  );
};

/** 2b — mother at home, Farkhunda at the door, smiling, leaving */
const S2b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const turn = k(f, dur - 40, dur - 10);
  return (
    <Cam dur={dur} from={1.0} to={1.1} x0={0} x1={-40}>
      <Stage bg="#2a211b">
        <rect width={W} height={H} fill="#33281f" />
        {/* door with bright morning outside */}
        <rect x={560} y={260} width={420} height={1100} fill="#f3e6c8" />
        <rect x={560} y={260} width={420} height={1100} fill="none" stroke="#24180f" strokeWidth={22} />
        <path d="M980,260 L1080,220 L1080,1400 L980,1360Z" fill="#5a3d2a" />
        <rect y={1360} width={W} height={600} fill="#45301f" />
        <path d="M560,1360 L980,1360 L1080,1920 L420,1920Z" fill="#f6dca0" opacity={0.18} />
        {/* Farkhunda in the doorway (silhouette-ish against light) */}
        <g transform={`translate(770,760) scale(1.55)`}>
          <Body kind="farkhunda" id="2bF" light={-1} />
          <Head kind="farkhunda" id="2bF" light={-1} e={{ mouth: "smile", look: [lerp(-0.8, 0.6, turn), 0], brow: 0.15 }} />
        </g>
        {/* mother in foreground left, back to us 3/4 */}
        <g transform={`translate(230,1180) scale(1.9)`}>
          <Body kind="mother" id="2bM" />
          <Head kind="mother" id="2bM" e={{ mouth: "smile", look: [0.8, -0.1], brow: 0.3 }} />
        </g>
      </Stage>
      <Vignette strength={0.7} />
    </Cam>
  );
};

/** 3a — Farkhunda portrait, holding a green Quran; 3b — scales of justice appear as her dream */
const S3: React.FC<{ dur: number; dream: number }> = ({ dur, dream }) => {
  const f = useCurrentFrame();
  const d = k(f, dream, dream + 30);
  return (
    <Cam dur={dur} from={1.0} to={1.1} y0={0} y1={30}>
      <Stage bg="#14161d">
        <rect width={W} height={H} fill="#1b1e27" />
        <circle cx={540} cy={700} r={620} fill="#3b3a44" opacity={0.6} />
        <g opacity={d} transform={`translate(0,${(1 - d) * 40})`}>
          <circle cx={540} cy={520} r={460} fill="#d9b35a" opacity={0.12} />
          <Scales x={540} y={560} s={1.05} tilt={Math.sin(f / 20) * 3} />
        </g>
        <g transform={`translate(540,1020) scale(2.3)`}>
          <Body kind="farkhunda" id="3F" />
          <Head kind="farkhunda" id="3F" e={{ mouth: d > 0.3 ? "smile" : "neutral", look: [0, lerp(0.1, -0.9, d)], brow: 0.1 }} />
        </g>
        {/* Quran held at chest */}
        <g transform={`translate(540,1500) rotate(-4)`}>
          <rect x={-170} y={-120} width={340} height={230} rx={10} fill="#1f5a3c" stroke={OL} strokeWidth={5} />
          <rect x={-140} y={-92} width={280} height={174} rx={6} fill="none" stroke="#d9b35a" strokeWidth={5} />
          <circle cx={0} cy={-5} r={44} fill="none" stroke="#d9b35a" strokeWidth={5} />
          <ellipse cx={-190} cy={20} rx={46} ry={34} fill="#c79474" stroke={OL} strokeWidth={3} />
          <ellipse cx={190} cy={20} rx={46} ry={34} fill="#c79474" stroke={OL} strokeWidth={3} />
        </g>
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 4a — the shrine, Kabul hills behind; Farkhunda small walking towards it */
const S4a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} from={1.12} to={1.0} y0={-60} y1={0}>
      <Stage bg="#2b3340">
        <Sky top="#4a5566" bot="#a7a9a6" id="s4" />
        <KabulHills y={760} color="#5d5f62" houseColor="#7a7b7a" lit={0} seed="s4h" scale={0.9} />
        <Shrine x={540} y={1080} s={0.82} />
        <rect y={1230} width={W} height={700} fill="#5d5a55" />
        <rect y={1230} width={W} height={10} fill="#3d3a36" />
        {/* pigeons */}
        {Array.from({ length: 9 }).map((_, i) => {
          const r = random(`pg${i}`);
          const x = ((r * 1400 + f * (2 + r * 2)) % 1300) - 100;
          const y = 300 + random(`pgy${i}`) * 300 + Math.sin(f / 6 + i) * 10;
          const w = Math.sin(f / 1.5 + i) * 14;
          return <path key={i} d={`M${x - 22},${y + w} Q${x - 8},${y - 8} ${x},${y} Q${x + 8},${y - 8} ${x + 22},${y + w}`} stroke="#2a2d33" strokeWidth={5} fill="none" />;
        })}
        <WomanFig x={lerp(300, 470, f / dur)} y={1440} s={0.75} walk={1} />
        {/* passers-by */}
        <WomanFig x={lerp(900, 760, f / dur)} y={1380} s={0.6} walk={1} color="#3b66a4" burqa />
        <ManSil x={lerp(80, 160, f / dur)} y={1500} s={0.5} seed="p4a" fill="#2b2b2e" rim="#6d6d70" />
      </Stage>
      <Fog color="#c9c6bd" opacity={0.2} y={900} seed="f4" />
      <Vignette strength={0.8} />
    </Cam>
  );
};

/** 4b — the fortune-teller selling amulets to women in burqas */
const S4b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hand = k(f, 20, 40);
  return (
    <Cam dur={dur} from={1.0} to={1.1} x0={20} x1={-30}>
      <Stage bg="#2b2218">
        <rect width={W} height={H} fill="#3a2f22" />
        <path d="M0,0 L1080,0 L1080,700 Q540,560 0,700Z" fill="#2a2119" />
        <rect y={1200} width={W} height={800} fill="#5c3b2a" />
        {/* carpet pattern */}
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={60 + i * 160} y={1260} width={120} height={600} fill="none" stroke="#8c3b2a" strokeWidth={8} opacity={0.6} />
        ))}
        {/* teller seated behind a cloth of amulets */}
        <g transform="translate(330,830) scale(1.45)">
          <Body kind="teller" id="4bT" />
          <Head kind="teller" id="4bT" e={{ mouth: "smile", look: [0.7, 0.2], brow: -0.2 }} light={1} />
        </g>
        <rect x={40} y={1130} width={660} height={160} fill="#7a2e26" stroke={OL} strokeWidth={4} />
        {Array.from({ length: 9 }).map((_, i) => (
          <Tawiz key={i} x={90 + (i % 5) * 120} y={1180 + Math.floor(i / 5) * 70} s={0.8} rot={(random(`tw${i}`) - 0.5) * 40} />
        ))}
        {/* hand offering an amulet */}
        <g transform={`translate(${lerp(560, 650, hand)},1050)`}>
          <ellipse cx={0} cy={0} rx={40} ry={30} fill="#9c6e52" stroke={OL} strokeWidth={3} />
          <Tawiz x={30} y={-30} s={0.9} rot={10} />
        </g>
        {/* women in blue burqas, queueing */}
        {[0, 1, 2].map((i) => (
          <WomanFig key={i} x={800 + i * 120} y={1000 + i * 30} s={1.25 - i * 0.15} color={i === 1 ? "#2f4f7f" : "#3b66a4"} face={i === 1 ? "#2f4f7f" : "#3b66a4"} arm={i === 0 ? -hand * 0.8 : 0} burqa />
        ))}
      </Stage>
      <Motes n={20} seed="d4b" color="#ffd9a0" size={3} glow={false} up={0.4} />
      <Vignette strength={0.9} />
    </Cam>
  );
};

/** 5a — Farkhunda confronts him, pointing at the amulets */
const S5a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = k(f, 4, 16);
  return (
    <Cam dur={dur} from={1.04} to={1.14}>
      <Stage bg="#2b2218">
        <rect width={W} height={H} fill="#352a1f" />
        <rect y={1250} width={W} height={700} fill="#5c3b2a" />
        <g transform="translate(330,760) scale(1.7)">
          <Body kind="farkhunda" id="5F" />
          {/* pointing arm */}
          <g transform={`rotate(${lerp(30, -8, p)} 120 260)`}>
            <path d="M120,260 L460,250" stroke="#16151b" strokeWidth={64} strokeLinecap="round" />
            <ellipse cx={480} cy={250} rx={34} ry={26} fill="#c79474" stroke={OL} strokeWidth={3} />
            <path d="M500,244 L560,236" stroke="#c79474" strokeWidth={16} strokeLinecap="round" />
          </g>
          <Head kind="farkhunda" id="5F" e={{ brow: -0.45, mouth: f > 6 ? "open" : "neutral", look: [0.9, 0.2] }} />
        </g>
        <rect x={560} y={1220} width={560} height={140} fill="#7a2e26" stroke={OL} strokeWidth={4} />
        {Array.from({ length: 5 }).map((_, i) => (
          <Tawiz key={i} x={620 + i * 100} y={1290} s={0.9} rot={(random(`tw5${i}`) - 0.5) * 40} />
        ))}
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** close-up of a single face (generic) */
const CloseUp: React.FC<{
  dur: number;
  kind: Parameters<typeof Head>[0]["kind"];
  id: string;
  e: Parameters<typeof Head>[0]["e"];
  bg?: string;
  glow?: string;
  s?: number;
  y?: number;
  hits?: number[];
  punch?: [number, number][];
  warm?: number;
  light?: number;
  over?: React.ReactNode;
  from?: number;
  to?: number;
}> = ({ dur, kind, id, e, bg = "#16141a", glow = "#3a3440", s = 3.4, y = 860, hits, punch, warm = 0, light = 1, over, from = 1.0, to = 1.12 }) => (
  <Cam dur={dur} from={from} to={to} hits={hits} punch={punch} oy={y}>
    <Stage bg={bg}>
      <rect width={W} height={H} fill={bg} />
      <circle cx={540} cy={y - 80} r={700} fill={glow} opacity={0.55} />
      <g transform={`translate(540,${y}) scale(${s})`}>
        <Body kind={kind} id={id} light={light} />
        <Head kind={kind} id={id} e={e} warm={warm} light={light} />
      </g>
      {over}
    </Stage>
    <Vignette />
  </Cam>
);

/** 6a — the custodian at the shrine gate, holding up burnt pages, shouting */
const S6a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const up = k(f, 0, 12);
  return (
    <Cam dur={dur} from={1.0} to={1.1} hits={[2]} hitAmp={10}>
      <Stage bg="#3b3f45">
        <Sky top="#565c66" bot="#8d8e8a" id="s6" />
        <Shrine x={540} y={1320} s={1.3} />
        <rect y={1400} width={W} height={600} fill="#5d5a55" />
        <g transform="translate(540,900) scale(1.75)">
          <Body kind="old" id="6O" />
          {/* raised arm with pages */}
          <g transform={`rotate(${lerp(40, 0, up)} 150 220)`}>
            <path d="M150,220 L260,-80" stroke="#6b5a43" strokeWidth={60} strokeLinecap="round" />
            <ellipse cx={268} cy={-110} rx={34} ry={30} fill="#a87a5c" stroke={OL} strokeWidth={3} />
            <g transform="translate(270,-190) rotate(8)">
              <path d="M-70,-60 L60,-70 L70,60 L-60,70Z" fill="#cdbf9e" stroke={OL} strokeWidth={3} />
              <path d="M-70,-60 L-20,-64 L-40,10 L-60,70Z" fill="#1d130c" />
              <path d="M30,-68 L60,-70 L70,0 L40,-20Z" fill="#2a1a10" />
              {[-30, -10, 10, 30].map((ly) => (
                <path key={ly} d={`M-30,${ly} L50,${ly - 4}`} stroke="#4a3a2a" strokeWidth={3} />
              ))}
              <path d={`M-40,-70 q10,-30 -4,-60`} stroke="#9aa" strokeWidth={6} fill="none" opacity={0.35} transform={`translate(0,${-(f % 30)})`} />
            </g>
          </g>
          <Head kind="old" id="6O" e={{ brow: -1, mouth: "shout", eye: 1.15, look: [0, 0] }} />
        </g>
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 6c — burnt pages in the hand, ember edge glowing */
const S6c: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} from={1.06} to={1.2} hits={[wf(6, "آتیش") - C(6, 2)]} hitAmp={16}>
      <Stage bg="#0c0a09">
        <rect width={W} height={H} fill="#120e0c" />
        <g transform="translate(540,860) rotate(-6) scale(4.2)">
          <path d="M-90,-110 L80,-120 L94,110 L-80,120Z" fill="#cdbf9e" stroke={OL} strokeWidth={2} />
          <path d="M-90,-110 L-20,-114 L-46,0 L-30,60 L-80,120Z" fill="#1a100a" />
          <path d="M-20,-114 L-46,0 L-30,60 L-80,120" stroke="#ff7a22" strokeWidth={3 + Math.sin(f / 2) * 1.2} fill="none" />
          <path d="M40,-118 L80,-120 L86,-10 L56,-40Z" fill="#1d120b" />
          <path d="M40,-118 L56,-40 L86,-10" stroke="#ff8a2a" strokeWidth={2.5} fill="none" opacity={0.8} />
          {[-70, -45, -20, 5, 30, 55, 80].map((ly) => (
            <path key={ly} d={`M-10,${ly} L76,${ly - 4}`} stroke="#5a4632" strokeWidth={2.2} strokeDasharray="10 4 3 4" />
          ))}
        </g>
        <ellipse cx={360} cy={860} rx={300} ry={600} fill="#ff6a1a" opacity={0.08} />
      </Stage>
      <Motes n={30} seed="e6c" area={[200, 300, 500, 900]} size={5} />
      <Fog color="#665" opacity={0.25} y={500} seed="f6c" speed={1.4} />
      <Vignette />
    </Cam>
  );
};

/** 7a — one sentence: the custodian alone from behind, the street ahead, silence */
const S7a: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} from={1.0} to={1.06}>
    <Stage bg="#1d2027">
      <Sky top="#2a2f38" bot="#6c6b68" id="s7a" />
      <KabulHills y={900} color="#3b3e44" houseColor="#4b4d52" lit={0} seed="s7h" />
      <rect y={1150} width={W} height={800} fill="#3e3c39" />
      <path d="M440,1150 L640,1150 L1080,1920 L0,1920Z" fill="#4a4844" />
      <ManSil x={540} y={1300} s={1.2} seed="s7old" fill="#0e0d0c" rim="#76706a" />
    </Stage>
    <Fog color="#9a9892" opacity={0.3} y={1100} seed="f7a" />
    <Vignette />
  </Cam>
);

/** 7b — the crowd grows, layer by layer, phones up; Farkhunda small at the gate */
const S7b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const rows = [
    { y: 1060, s: 0.42, n: 10, start: 0 },
    { y: 1180, s: 0.6, n: 8, start: 14 },
    { y: 1340, s: 0.85, n: 6, start: 30 },
    { y: 1560, s: 1.2, n: 5, start: 48 },
    { y: 1820, s: 1.6, n: 4, start: 66 },
  ];
  return (
    <Cam dur={dur} from={1.0} to={1.1} y0={0} y1={-30}>
      <Stage bg="#2d323b">
        <Sky top="#454b55" bot="#8a8984" id="s7b" />
        <Shrine x={540} y={1010} s={0.7} tone={0.4} />
        <rect y={1000} width={W} height={950} fill="#4e4b46" />
        <WomanFig x={540} y={1000} s={0.5} />
        {rows.map((r, ri) =>
          Array.from({ length: r.n }).map((_, i) => {
            const st = r.start + i * 3;
            const a = k(f, st, st + 10);
            if (a <= 0) return null;
            const x = ((i + 0.5) / r.n) * W + (random(`c7${ri}${i}`) - 0.5) * 60;
            return (
              <g key={`${ri}-${i}`} opacity={a} transform={`translate(0,${(1 - a) * 40})`}>
                <ManSil x={x} y={r.y} s={r.s} seed={`c7${ri}${i}`} phone={0.45} fill={`rgb(${10 + ri * 2},${11 + ri * 2},${14 + ri * 2})`} rim="#7c8696" />
              </g>
            );
          }),
        )}
      </Stage>
      <Fog color="#8f8d88" opacity={0.18} y={1000} seed="f7b" />
      <Vignette />
    </Cam>
  );
};

/** 8b — POV: a phone recording her; she raises her hand to the lens */
const S8b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const shakeX = Math.sin(f / 3.3) * 10 + Math.sin(f / 1.7) * 4;
  const shakeY = Math.cos(f / 2.9) * 8;
  const hand = k(f, wf(8, "برادر") - C(8, 1) - 6, wf(8, "برادر") - C(8, 1) + 10);
  const secs = 12 + Math.floor(f / FPS);
  return (
    <Cam dur={dur} from={1.0} to={1.06}>
      <Stage bg="#050506">
        <rect width={W} height={H} fill="#08080a" />
        {/* other phones glowing around */}
        {[
          [80, 1600],
          [1000, 1500],
          [60, 300],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={120} fill="#9cc4ff" opacity={0.12} />
        ))}
        <PhoneFrame x={130} y={250} w={820} h={1420} rot={-3 + Math.sin(f / 9)}>
          <g transform={`translate(${shakeX},${shakeY})`}>
            <rect x={0} y={0} width={1080} height={1920} fill="#6b6a66" />
            <rect x={0} y={1200} width={1080} height={700} fill="#4a4844" />
            {/* men around her, blurred */}
            <ManSil x={200} y={1100} s={1.0} seed="pv1" fill="#2a2a2c" rim="#555" />
            <ManSil x={900} y={1060} s={1.1} seed="pv2" fill="#262628" rim="#555" />
            <g transform={`translate(540,880) scale(2.4)`}>
              <Body kind="farkhunda" id="8bF" />
              <Head kind="farkhunda" id="8bF" e={{ brow: 1, eye: 1.2, mouth: "open", tear: k(f, 10, 50), look: [0, 0] }} />
            </g>
            {/* her palm towards the lens */}
            <g opacity={hand} transform={`translate(${lerp(760, 600, hand)},${lerp(1700, 1080, hand)}) scale(${lerp(1, 2.2, hand)})`}>
              <path d="M-90,120 L-90,-20 Q-90,-60 -64,-60 L-64,-130 Q-64,-160 -40,-160 Q-16,-160 -16,-130 L-16,-170 Q-16,-200 8,-200 Q32,-200 32,-170 L32,-140 Q32,-166 56,-166 Q80,-166 80,-136 L80,-60 L110,-90 Q140,-110 150,-80 L90,60 Q70,120 30,130Z" fill="#c79474" stroke={OL} strokeWidth={4} />
            </g>
          </g>
          {/* UI */}
          <circle cx={230} cy={360} r={18} fill="#e5262d" opacity={f % 24 < 14 ? 1 : 0.2} />
          <text x={262} y={374} fontSize={40} fill="#fff" fontFamily="monospace">
            REC 00:{String(secs).padStart(2, "0")}
          </text>
          <rect x={160} y={300} width={760} height={1320} fill="none" stroke="#fff" strokeWidth={2} opacity={0.25} />
        </PhoneFrame>
      </Stage>
      <Vignette strength={0.8} />
    </Cam>
  );
};

/** 9a — the low roof: police pulling her up, crowd below */
const S9a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const up = k(f, 0, 30);
  return (
    <Cam dur={dur} from={1.0} to={1.1} y0={0} y1={40}>
      <Stage bg="#3c4049">
        <Sky top="#4d535d" bot="#8f8e8a" id="s9a" />
        {/* shed */}
        <rect x={180} y={820} width={720} height={700} fill="#6a5e4e" stroke={OL} strokeWidth={4} />
        <rect x={150} y={790} width={780} height={40} fill="#4d4337" stroke={OL} strokeWidth={4} />
        <rect x={420} y={1080} width={200} height={440} fill="#2a241d" />
        <Police x={330} y={640} s={0.42} />
        <Police x={760} y={640} s={0.42} rim="#777" />
        <g transform={`translate(560,${lerp(900, 700, up)})`}>
          <WomanFig x={0} y={0} s={0.55} />
        </g>
        {Array.from({ length: 12 }).map((_, i) => (
          <ManSil key={i} x={(i / 11) * W} y={1460 + (i % 3) * 70} s={0.8 + (i % 3) * 0.2} seed={`c9${i}`} phone={0.3} stick={0.35} rim="#6c7686" />
        ))}
      </Stage>
      <Fog color="#7f7c77" opacity={0.2} y={1500} seed="f9a" />
      <Vignette />
    </Cam>
  );
};

/** 9b — sticks and planks rising from below */
const S9b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} from={1.04} to={1.14} hits={[6, 18]} hitAmp={14}>
      <Stage bg="#5d636d">
        <Sky top="#5a606a" bot="#a3a29d" id="s9b" />
        <rect x={0} y={420} width={W} height={60} fill="#4d4337" stroke={OL} strokeWidth={4} />
        <g transform="translate(540,300) scale(0.9)">
          <WomanFig x={0} y={0} s={1} />
        </g>
        {Array.from({ length: 9 }).map((_, i) => {
          const r = random(`stk${i}`);
          const a = Math.sin(f / (3 + r * 2) + r * 10) * 22 + (r - 0.5) * 40;
          const rise = k(f, i * 2, i * 2 + 12);
          return (
            <g key={i} transform={`translate(${80 + i * 115},${2000 - rise * 200}) rotate(${a})`}>
              <rect x={-12} y={-1300 + r * 300} width={24 + r * 18} height={1300} rx={6} fill="#24190f" stroke="#0c0805" strokeWidth={3} />
            </g>
          );
        })}
        {Array.from({ length: 7 }).map((_, i) => (
          <ManSil key={i} x={(i / 6) * W} y={1700} s={1.4} seed={`c9b${i}`} fill="#08090b" rim="#4b525e" />
        ))}
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 9c — her hand gripping the roof edge, slipping */
const S9c: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const slip = k(f, 10, dur - 4, (t) => t * t);
  return (
    <Cam dur={dur} from={1.06} to={1.16} hits={[dur - 6]} hitAmp={10}>
      <Stage bg="#2b2f37">
        <Sky top="#3a3f48" bot="#6d6c69" id="s9c" />
        <rect x={0} y={760} width={W} height={120} fill="#5b5043" stroke={OL} strokeWidth={5} />
        <rect x={0} y={880} width={W} height={1100} fill="#3c352c" />
        <g transform={`translate(560,${780 + slip * 260})`}>
          <rect x={-90} y={60} width={180} height={1200} fill="#16151b" />
          <path d={`M-110,40 Q-110,${-40 + slip * 40} -60,${-50 + slip * 60} L60,${-50 + slip * 60} Q110,${-40 + slip * 40} 110,40 L110,100 L-110,100Z`} fill="#c79474" stroke={OL} strokeWidth={5} />
          {[-70, -24, 22, 68].map((fx) => (
            <path key={fx} d={`M${fx},${-40 + slip * 60} L${fx},${-90 + slip * 90}`} stroke="#c79474" strokeWidth={34} strokeLinecap="round" />
          ))}
          {[-70, -24, 22, 68].map((fx) => (
            <path key={`o${fx}`} d={`M${fx - 17},${-40 + slip * 60} L${fx - 17},${-90 + slip * 90} M${fx + 17},${-40 + slip * 60} L${fx + 17},${-90 + slip * 90}`} stroke={OL} strokeWidth={3} />
          ))}
        </g>
        {/* scratch marks */}
        <path d={`M500,800 L500,${800 + slip * 60} M540,800 L540,${800 + slip * 70} M590,800 L590,${800 + slip * 50}`} stroke="#2a221a" strokeWidth={6} opacity={slip} />
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 9d — her black scarf falls into the dark crowd */
const S9d: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / dur;
  return (
    <Cam dur={dur} from={1.0} to={1.08}>
      <Stage bg="#0a0b0e">
        <Sky top="#2c313a" bot="#0b0c0f" id="s9d" />
        <Scarf x={540 + Math.sin(f / 9) * 120} y={lerp(200, 1250, t)} s={1.8} rot={Math.sin(f / 7) * 40} flutter={1} />
        {Array.from({ length: 8 }).map((_, i) => (
          <ManSil key={i} x={(i / 7) * W} y={1500 + (i % 2) * 90} s={1.5} seed={`c9d${i}`} fill="#040405" rim="#2b2f36" />
        ))}
      </Stage>
      <Fog color="#444a55" opacity={0.3} y={1400} seed="f9d" />
      <Vignette />
      <Dip dur={dur} outF={8} />
    </Cam>
  );
};

/** 10a — car headlights tearing through dust */
const S10a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = lerp(1400, -500, f / dur);
  return (
    <Cam dur={dur} from={1.0} to={1.06} hits={[4, 12, 22]} hitAmp={6}>
      <Stage bg="#1d1c1d">
        <Sky top="#2f3036" bot="#5b5650" id="s10a" />
        <rect y={1100} width={W} height={900} fill="#3a3632" />
        <path d={`M${x - 100},1200 L${x - 1300},900 L${x - 1300},1500Z`} fill="#fff2cc" opacity={0.18} />
        <g transform={`translate(${x},1180)`}>
          <path d="M-300,40 L-260,-90 L-150,-170 L150,-170 L230,-80 L320,-60 L330,40Z" fill="#141416" stroke={OL} strokeWidth={4} />
          <path d="M-140,-150 L-40,-150 L-40,-90 L-210,-90Z M-20,-150 L130,-150 L190,-90 L-20,-90Z" fill="#3b4250" opacity={0.7} />
          <circle cx={-190} cy={50} r={56} fill="#0a0a0a" stroke="#333" strokeWidth={8} />
          <circle cx={200} cy={50} r={56} fill="#0a0a0a" stroke="#333" strokeWidth={8} />
          <ellipse cx={-300} cy={-20} rx={22} ry={16} fill="#fff8de" />
          <circle cx={-300} cy={-20} r={80} fill="#fff4c8" opacity={0.25} />
        </g>
        {/* dust trail */}
        {Array.from({ length: 14 }).map((_, i) => (
          <circle key={i} cx={x + 300 + i * 60} cy={1200 - random(`du${i}`) * 80} r={60 + i * 12} fill="#8d8273" opacity={0.18 - i * 0.01} />
        ))}
      </Stage>
      <Fog color="#7d7365" opacity={0.3} y={1150} seed="f10a" speed={3} />
      <Vignette />
    </Cam>
  );
};

/** 10b — the empty road: one shoe left behind, a long drag mark into the distance */
const S10b: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} from={1.0} to={1.12} y0={0} y1={-20}>
    <Stage bg="#2a2928">
      <Sky top="#3d3e42" bot="#7a746b" id="s10b" />
      <KabulHills y={760} color="#4a4a4c" houseColor="#5a5a5b" lit={0} seed="s10h" />
      <path d="M470,860 L610,860 L1300,1920 L-220,1920Z" fill="#44413d" />
      <path d="M470,860 L610,860 L1300,1920 L-220,1920Z" fill="url(#road10)" />
      <defs>
        <linearGradient id="road10" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.4} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d="M540,870 L520,1920" stroke="#2a2320" strokeWidth={40} opacity={0.5} />
      <path d="M560,870 L600,1920" stroke="#2a2320" strokeWidth={16} opacity={0.35} />
      {/* shoe */}
      <ellipse cx={520} cy={1300} rx={260} ry={70} fill="#d8cdb8" opacity={0.12} />
      <g transform="translate(520,1290) rotate(-12) scale(1.3)">
        <path d="M-110,20 C-110,-30 -60,-50 -10,-40 L60,-60 C100,-66 120,-40 116,-10 L110,30 C40,46 -60,46 -110,20Z" fill="#2c2830" stroke="#0a0809" strokeWidth={4} />
        <path d="M-100,4 C-60,-30 20,-40 100,-40" stroke="#5a5560" strokeWidth={4} fill="none" />
        <path d="M-40,-36 L60,-56" stroke="#3a3842" strokeWidth={6} />
      </g>
    </Stage>
    <Fog color="#9a9286" opacity={0.25} y={950} seed="f10b" speed={0.8} />
    <Vignette />
  </Cam>
);

/** 10c — policemen standing still, watching */
const S10c: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} from={1.12} to={1.0}>
    <Stage bg="#33353a">
      <Sky top="#4b4f57" bot="#9a958c" id="s10c" />
      <rect y={1300} width={W} height={700} fill="#4a4641" />
      {[140, 400, 680, 940].map((x, i) => (
        <Police key={i} x={x} y={760 + (i % 2) * 30} s={1.05} seed={`po${i}`} rim="#8c8f96" />
      ))}
    </Stage>
    <Fog color="#a39d92" opacity={0.25} y={1300} seed="f10c" />
    <Vignette />
  </Cam>
);

/** 11a — her phone on the ground, a hand picks it up */
const S11a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pick = k(f, dur * 0.45, dur * 0.85);
  return (
    <Cam dur={dur} from={1.04} to={1.12}>
      <Stage bg="#1d1b19">
        <rect width={W} height={H} fill="#2e2b27" />
        {Array.from({ length: 40 }).map((_, i) => (
          <ellipse key={i} cx={random(`g11${i}`) * W} cy={random(`g11y${i}`) * H} rx={10 + random(`g11r${i}`) * 30} ry={6 + random(`g11q${i}`) * 14} fill="#1a1815" opacity={0.6} />
        ))}
        {/* footprints */}
        {Array.from({ length: 8 }).map((_, i) => (
          <ellipse key={`fp${i}`} cx={150 + i * 120} cy={400 + (i % 2) * 90 + i * 40} rx={34} ry={70} fill="#24211d" transform={`rotate(${-20 + i * 4} ${150 + i * 120} ${400 + (i % 2) * 90 + i * 40})`} />
        ))}
        <g transform={`translate(540,${lerp(1100, 700, pick)}) rotate(${lerp(-18, 0, pick)})`}>
          <rect x={-120} y={-230} width={240} height={460} rx={34} fill="#0d0d10" stroke="#3a3a42" strokeWidth={6} />
          <rect x={-104} y={-210} width={208} height={420} rx={22} fill="#1b2233" />
          <path d="M-104,-60 L20,-210 M-40,210 L104,40" stroke="#9aa" strokeWidth={3} opacity={0.6} />
        </g>
        {/* hand */}
        <g opacity={k(f, dur * 0.3, dur * 0.45)} transform={`translate(${lerp(900, 640, k(f, dur * 0.3, dur * 0.5))},${lerp(1100, 700, pick) + 40})`}>
          <rect x={60} y={-60} width={700} height={150} rx={70} fill="#1a1612" />
          <ellipse cx={40} cy={20} rx={90} ry={70} fill="#8f6047" stroke={OL} strokeWidth={4} />
        </g>
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 11b — the call screen: «پدر» … calling */
const S11b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const ring = (f % 24) / 24;
  return (
    <Cam dur={dur} from={1.0} to={1.1}>
      <Stage bg="#060607">
        <rect width={W} height={H} fill="#070708" />
        <PhoneFrame x={200} y={300} w={680} h={1060} rot={Math.sin(f * 1.7) * (f % 24 < 8 ? 0.6 : 0)}>
          <rect x={200} y={300} width={680} height={1060} fill="#18202e" />
          <circle cx={540} cy={640} r={130 + ring * 90} fill="none" stroke="#6fd18c" strokeWidth={4} opacity={1 - ring} />
          <circle cx={540} cy={640} r={130} fill="#2b3547" />
          <circle cx={540} cy={604} r={46} fill="#5b6b86" />
          <path d="M456,716 Q540,640 624,716" fill="#5b6b86" />
          <Txt x={540} y={880} size={92} color="#fff">پدر</Txt>
          <Txt x={540} y={955} size={46} color="#9fb0c8">در حال تماس…</Txt>
          <circle cx={540} cy={1200} r={66} fill="#e5262d" />
          <path d="M505,1210 Q540,1180 575,1210" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />
        </PhoneFrame>
        {/* bloody? no — just a dark smear of dust on the glass */}
        <ellipse cx={720} cy={540} rx={90} ry={40} fill="#3a2a22" opacity={0.5} transform="rotate(-30 720 540)" />
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 12a — ash in the wind: the burnt pieces were amulets, not Quran pages */
const S12a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <Cam dur={dur} from={1.0} to={1.12}>
      <Stage bg="#1e1c1a">
        <rect width={W} height={H} fill="#2b2824" />
        <circle cx={540} cy={900} r={600} fill="#4a443c" opacity={0.5} />
        {Array.from({ length: 16 }).map((_, i) => {
          const r = random(`a12${i}`);
          const x = 140 + r * 800 + f * (0.6 + r) * 2;
          const y = 520 + random(`a12y${i}`) * 900 - f * r * 1.2;
          return <Tawiz key={i} x={x} y={y} s={1.3 + r} rot={(r - 0.5) * 90 + f * r} burnt={i % 3 === 0 ? 1 : 0.2} />;
        })}
      </Stage>
      <Motes n={40} seed="a12m" color="#c9c3b8" size={4} glow={false} up={0.8} />
      <Vignette />
    </Cam>
  );
};

/** 12b — the verdict page: «بی‌گناه» stamp */
const S12b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const st = wf(15, "نزده") - C(15, 2) - 2;
  const sk = k(f, st, st + 5, (t) => t);
  return (
    <Cam dur={dur} from={1.0} to={1.08} hits={[st + 4]} hitAmp={12}>
      <Stage bg="#16130f">
        <rect width={W} height={H} fill="#1d1914" />
        <g transform="translate(540,880) rotate(-3)">
          <rect x={-380} y={-520} width={760} height={1040} fill="#e8dfcb" stroke={OL} strokeWidth={4} />
          <Txt x={0} y={-410} size={44} color="#3a2e22">وزارت حج و ارشاد</Txt>
          <rect x={-300} y={-380} width={600} height={4} fill="#3a2e22" />
          <Txt x={0} y={-290} size={58} color="#1d1610">فرخنده ملک‌زاده</Txt>
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={-300} y={-200 + i * 62} width={i % 3 === 2 ? 380 : 600} height={14} rx={7} fill="#9c8f78" opacity={0.6} />
          ))}
          {sk > 0 && (
            <g transform={`rotate(-12) scale(${lerp(1.8, 1, sk)})`} opacity={sk}>
              <rect x={-260} y={250} width={520} height={170} rx={16} fill="none" stroke="#c4262d" strokeWidth={14} />
              <Txt x={0} y={370} size={110} color="#c4262d">بی‌گناه</Txt>
            </g>
          )}
        </g>
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 13a — funeral: women in black carry the coffin */
const S13a: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const x = lerp(140, -60, f / dur);
  return (
    <Cam dur={dur} from={1.0} to={1.08}>
      <Stage bg="#5c6068">
        <Sky top="#6c717a" bot="#b7b4ac" id="s13" />
        <KabulHills y={900} color="#7d7b77" houseColor="#8e8b85" lit={0} seed="s13h" />
        <rect y={1250} width={W} height={700} fill="#6d6458" />
        {/* graves */}
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={40 + i * 110} y={1180 + (i % 3) * 20} width={14} height={70} fill="#4b4741" />
        ))}
        {/* men standing back on the right */}
        {[860, 960, 1050].map((mx, i) => (
          <ManSil key={i} x={mx} y={1150} s={0.55} seed={`m13${i}`} fill="#3b3c40" rim="#8c8c8c" />
        ))}
        <g transform={`translate(${x},0)`}>
          <Coffin x={560} y={1000} s={1} />
          {[0, 1, 2, 3, 4].map((i) => (
            <WomanFig key={i} x={330 + i * 120} y={1120 + (i % 2) * 14} s={0.95} walk={1} />
          ))}
          {[0, 1, 2].map((i) => (
            <WomanFig key={`b${i}`} x={160 + i * 110} y={1170} s={0.85} walk={1} />
          ))}
        </g>
      </Stage>
      <Fog color="#d7d2c8" opacity={0.25} y={1100} seed="f13" />
      <Vignette strength={0.8} />
    </Cam>
  );
};

/** 13b — a man's hand reaches for the coffin, a woman's raised palm stops it */
const S13b: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const reach = k(f, 4, 26);
  const stop = k(f, 18, 30);
  return (
    <Cam dur={dur} from={1.04} to={1.12} hits={[28]} hitAmp={6}>
      <Stage bg="#4e535b">
        <rect width={W} height={H} fill="#5a5e66" />
        <Coffin x={540} y={760} s={1.5} />
        {/* man's arm from the right, open hand reaching */}
        <g transform={`translate(${lerp(1400, 820, reach)},1130) rotate(-8)`}>
          <rect x={20} y={-55} width={800} height={120} rx={56} fill="#3c3f46" />
          <path d="M40,-40 L-60,-70 Q-90,-74 -90,-50 Q-88,-34 -60,-30 L-100,-24 Q-130,-20 -126,6 Q-120,24 -96,20 L-104,40 Q-122,62 -100,74 Q-84,82 -64,62 L-40,70 Q-30,90 -6,84 L40,60Z" fill="#a47457" stroke={OL} strokeWidth={4} />
        </g>
        {/* woman's arm from the left, palm up and out: stop */}
        <g transform={`translate(${lerp(-500, 330, stop)},1180)`}>
          <rect x={-800} y={-50} width={800} height={130} rx={60} fill="#141318" />
          <g transform="translate(60,-30) scale(1.5)">
            <path d="M-70,90 L-70,-10 Q-70,-50 -50,-50 L-50,-110 Q-50,-134 -30,-134 Q-10,-134 -10,-110 L-10,-140 Q-10,-164 10,-164 Q30,-164 30,-140 L30,-116 Q30,-138 50,-138 Q70,-138 70,-112 L70,-40 L92,-64 Q116,-80 124,-56 L74,50 Q58,96 26,104Z" fill="#c08f70" stroke={OL} strokeWidth={3} />
          </g>
        </g>
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 14 — the empty street at dusk, the scarf lying on the road; slow push */
const S14: React.FC<{ dur: number }> = ({ dur }) => (
  <Cam dur={dur} from={1.0} to={1.18} oy={1250}>
    <Stage bg="#101217">
      <Sky top="#141821" bot="#463a38" id="s14" />
      <KabulHills y={880} color="#1d2029" houseColor="#252935" lit={0.14} seed="s14h" />
      <path d="M470,960 L610,960 L1300,1920 L-220,1920Z" fill="#23211f" />
      <ellipse cx={560} cy={1300} rx={330} ry={90} fill="#c9b8a8" opacity={0.12} />
      <Scarf x={560} y={1280} s={1.3} rot={8} />
    </Stage>
    <Fog color="#5b5560" opacity={0.3} y={1000} seed="f14" />
    <Motes n={20} seed="m14" color="#d0c6bb" size={3} glow={false} up={0.4} />
    <Vignette />
  </Cam>
);

/** end card: name + date */
export const EndCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = k(f, 6, 30);
  const b = k(f, 24, 48);
  return (
    <AbsoluteFill style={{ background: "#000", direction: "rtl", fontFamily: FONT_TEXT, color: "#efe9df", alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: a, transform: `translateY(${(1 - a) * 20}px)`, fontSize: 92, letterSpacing: 0 }}>فرخنده ملک‌زاده</div>
      <div style={{ opacity: b, fontSize: 48, marginTop: 30, color: "#b9b2a6" }}>۲۸ اسفند ۱۳۹۳ · کابل</div>
      <div style={{ opacity: b, width: 120, height: 4, background: "#e5262d", marginTop: 40 }} />
    </AbsoluteFill>
  );
};

// ───────────────────────────── timeline ─────────────────────────────

const END = Math.round(VO_END * FPS);

type Shot = { from: number; el: (dur: number) => React.ReactNode };
export const SHOTS: Shot[] = [
  { from: 0, el: (d) => <RealIntro dur={d} /> },
  { from: C(1, 2), el: (d) => <S1b dur={d} /> },
  { from: C(1, 3), el: (d) => <S1c dur={d} /> },
  { from: C(2, 0), el: (d) => <S2a dur={d} /> },
  { from: C(2, 1), el: (d) => <S2b dur={d} /> },
  { from: C(3, 0), el: (d) => <S3 dur={d} dream={cf(3, 2) - C(3, 0)} /> },
  { from: C(4, 0), el: (d) => <S4a dur={d} /> },
  { from: C(4, 2), el: (d) => <S4b dur={d} /> },
  { from: C(5, 0), el: (d) => <S5a dur={d} /> },
  {
    from: C(5, 1),
    el: (d) => <CloseUp dur={d} kind="teller" id="5T" e={{ brow: -0.9, eye: 0.65, mouth: "grim", look: [-0.6, 0] }} bg="#231a12" glow="#5a3b22" />,
  },
  { from: C(6, 0), el: (d) => <S6a dur={d} /> },
  {
    from: C(6, 1),
    el: (d) => (
      <CloseUp dur={d} kind="old" id="6Oc" e={{ brow: -1, mouth: "shout", eye: 1.2 }} bg="#2a2c31" glow="#55585e" hits={[wf(6, "آمریکاییه") - C(6, 1)]} punch={[[wf(6, "آمریکاییه") - C(6, 1), 0.08]]} s={3.6} />
    ),
  },
  { from: C(6, 2), el: (d) => <S6c dur={d} /> },
  { from: C(7, 0), el: (d) => <S7a dur={d} /> },
  { from: C(7, 1), el: (d) => <S7b dur={d} /> },
  {
    from: C(8, 0),
    el: (d) => <CloseUp dur={d} kind="farkhunda" id="8F" e={{ brow: 0.8, eye: 1.15, mouth: "open", look: [0.4, -0.1] }} bg="#1c1e24" glow="#4a4d57" over={null} />,
  },
  { from: C(8, 1), el: (d) => <S8b dur={d} /> },
  { from: C(9, 0), el: (d) => <S9a dur={d} /> },
  { from: C(9, 1), el: (d) => <S9b dur={d} /> },
  { from: C(9, 2), el: (d) => <S9c dur={d} /> },
  { from: C(9, 3), el: (d) => <S9d dur={d} /> },
  { from: C(10, 0), el: (d) => <S10a dur={d} /> },
  { from: C(10, 1), el: (d) => <S10b dur={d} /> },
  { from: C(10, 2), el: (d) => <S10c dur={d} /> },
  { from: C(11, 0), el: (d) => <TopStoning dur={d} stonesAt={C(11, 2) - C(11, 0)} /> },
  { from: C(12, 0), el: (d) => <HurtFace dur={d} /> },
  { from: C(12, 2), el: (d) => <NobodyStopped dur={d} /> },
  { from: C(13, 0), el: (d) => <Scarves dur={d} /> },
  { from: C(13, 1), el: (d) => <TopFire dur={d} /> },
  { from: C(14, 0), el: (d) => <S11a dur={d} /> },
  { from: C(14, 2), el: (d) => <S11b dur={d} /> },
  { from: C(15, 0), el: (d) => <S12a dur={d} /> },
  { from: C(15, 1), el: (d) => <S12b dur={d} /> },
  { from: C(16, 0), el: (d) => <S13a dur={d} /> },
  { from: C(16, 1), el: (d) => <S13b dur={d} /> },
  {
    from: C(16, 2),
    el: (d) => (
      <CloseUp
        dur={d}
        kind="woman"
        id="13W"
        e={{ brow: 0.9, eye: 1.0, mouth: "open", tear: 0.8, look: [0.3, 0], blinkSeed: "w13" }}
        s={2.9}
        y={900}
        bg="#3d4048"
        glow="#6a6d75"
        hits={[cf(16, 3) - C(16, 2)]}
        punch={[[cf(16, 3) - C(16, 2), 0.1]]}
      />
    ),
  },
  { from: C(17, 0), el: (d) => <S14 dur={d} /> },
  { from: END, el: (d) => <EndCardReal dur={d} /> },
];

export const V01: React.FC<{ silent?: boolean }> = ({ silent }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => {
      const to = SHOTS[i + 1]?.from ?? TOTAL_FRAMES;
      const dur = to - s.from;
      return (
        <Sequence key={i} from={s.from} durationInFrames={dur}>
          {s.el(dur)}
        </Sequence>
      );
    })}
    <Sequence from={0} durationInFrames={END}>
      <Captions />
    </Sequence>
    {!silent && <Audio src={staticFile("v01/mix.wav")} />}
  </AbsoluteFill>
);

export const V01_LOOK_SECONDS = [0.5, 4.5, 6.5, 9, 12, 15, 18, 21, 24.5, 28, 30, 32, 34, 36, 37.5, 41, 43, 47, 50, 52, 53.5, 55, 57, 59, 61, 64, 66.5, 69, 71.5, 74, 76.5, 79, 81, 83, 86.5];

/** -Look: frame i shows the film at times[i] seconds (cheap stills for checking) */
export const V01Look: React.FC<{ times: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const t = times[Math.min(f, times.length - 1)];
  return (
    <Sequence from={f - Math.round(t * FPS)}>
      <V01 silent />
    </Sequence>
  );
};
