import React from "react";
import { random, useCurrentFrame } from "remotion";

export const OL = "#17110f"; // outline ink
const SW = 3; // outline width (in local units, faces ~ 200 units wide)

export type Expr = {
  brow?: number; // -1 angry … 0 … +1 sad/worried
  eye?: number; // lid opening 0..1.3 (1 = normal)
  look?: [number, number]; // pupil offset -1..1
  mouth?: "smile" | "neutral" | "open" | "shout" | "frown" | "o" | "grim";
  tear?: number; // 0..1 tear trail length
  blinkSeed?: string;
};

export type Kind = "farkhunda" | "mother" | "old" | "teller" | "woman" | "man" | "hurt";

const SKIN: Record<Kind, string> = {
  farkhunda: "#c79474",
  hurt: "#b98a6c",
  mother: "#b98a6c",
  old: "#a87a5c",
  teller: "#9c6e52",
  woman: "#bf8d6e",
  man: "#a47457",
};

/** blink amount 0..1 at frame f (pure) */
const blinkAt = (f: number, seed: string) => {
  const period = 60 + Math.floor(random(seed) * 50);
  const p = (f + Math.floor(random(seed + "o") * period)) % period;
  return p < 4 ? [0.5, 1, 1, 0.5][p] : 0;
};

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
};

/** Eye centred at (x,y). side = -1 left, +1 right */
const Eye: React.FC<{ x: number; y: number; open: number; look: [number, number]; side: number; brow: number; old?: boolean; id: string }> = ({ x, y, open, look, side, brow, old, id }) => {
  const rx = 26,
    ry = 17 * open;
  const ix = x + look[0] * 9,
    iy = y + look[1] * 5;
  // brow: inner end (towards centre) goes down when angry (-1) and up when sad (+1)
  const inner = x - side * 30,
    outer = x + side * 30;
  const by = y - 36;
  const innerY = by + (-brow * 12) + (brow < 0 ? 6 : 0);
  const outerY = by - 4 + (brow > 0 ? 6 : 0);
  return (
    <g>
      <clipPath id={`ec-${id}`}>
        <ellipse cx={x} cy={y} rx={rx} ry={Math.max(0.5, ry)} />
      </clipPath>
      {ry > 1 && (
        <>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#efe8de" />
          <g clipPath={`url(#ec-${id})`}>
            <circle cx={ix} cy={iy} r={13} fill="#3a2418" />
            <circle cx={ix} cy={iy} r={7} fill="#0d0806" />
            <circle cx={ix + 4} cy={iy - 4} r={3} fill="#fff" opacity={0.85} />
            <rect x={x - rx} y={y - ry} width={rx * 2} height={ry * 0.55} fill="#000" opacity={0.18} />
          </g>
        </>
      )}
      {/* upper lid */}
      <path d={`M${x - rx - 3},${y + 1} Q${x},${y - ry * 1.25 - 3} ${x + rx + 3},${y + 1}`} fill="none" stroke={OL} strokeWidth={4.5} strokeLinecap="round" />
      {/* under-eye line */}
      <path d={`M${x - rx * 0.7},${y + ry + 7} Q${x},${y + ry + 12} ${x + rx * 0.7},${y + ry + 7}`} fill="none" stroke={OL} strokeWidth={1.6} opacity={old ? 0.7 : 0.35} />
      {old && <path d={`M${x - rx * 0.6},${y + ry + 16} Q${x},${y + ry + 22} ${x + rx * 0.6},${y + ry + 16}`} fill="none" stroke={OL} strokeWidth={1.4} opacity={0.45} />}
      {/* brow */}
      <path d={`M${inner},${innerY} Q${x},${Math.min(innerY, outerY) - 6} ${outer},${outerY}`} fill="none" stroke="#1b120e" strokeWidth={old ? 9 : 7} strokeLinecap="round" />
    </g>
  );
};

const Mouth: React.FC<{ m: Expr["mouth"]; y: number; open?: number }> = ({ m = "neutral", y, open = 0 }) => {
  const lip = "#8a4f45";
  switch (m) {
    case "smile":
      return <path d={`M-30,${y - 4} Q0,${y + 16} 30,${y - 4}`} fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />;
    case "frown":
      return <path d={`M-26,${y + 6} Q0,${y - 8} 26,${y + 6}`} fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />;
    case "grim":
      return <path d={`M-28,${y} L28,${y}`} fill="none" stroke={OL} strokeWidth={4} strokeLinecap="round" />;
    case "o":
      return <ellipse cx={0} cy={y + 4} rx={11} ry={14 + open * 6} fill="#2a0f0c" stroke={OL} strokeWidth={3} />;
    case "open":
      return (
        <g>
          <path d={`M-24,${y} Q0,${y - 6} 24,${y} Q0,${y + 26 + open * 10} -24,${y}Z`} fill="#2a0f0c" stroke={OL} strokeWidth={3} />
          <path d={`M-16,${y + 2} L16,${y + 2}`} stroke="#e9e2d4" strokeWidth={4} />
        </g>
      );
    case "shout":
      return (
        <g>
          <path d={`M-36,${y - 6} Q0,${y - 18} 36,${y - 6} Q30,${y + 50 + open * 14} 0,${y + 54 + open * 14} Q-30,${y + 50 + open * 14} -36,${y - 6}Z`} fill="#250b09" stroke={OL} strokeWidth={3.5} />
          <path d={`M-28,${y - 6} Q0,${y - 14} 28,${y - 6} L26,${y + 2} Q0,${y - 4} -26,${y + 2}Z`} fill="#e6dccb" />
          <ellipse cx={0} cy={y + 38 + open * 10} rx={16} ry={9} fill="#7a2c28" />
        </g>
      );
    default:
      return (
        <g>
          <path d={`M-22,${y} Q0,${y + 5} 22,${y}`} fill="none" stroke={OL} strokeWidth={3.5} strokeLinecap="round" />
          <path d={`M-12,${y + 9} Q0,${y + 13} 12,${y + 9}`} fill="none" stroke={lip} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        </g>
      );
  }
};

/**
 * A head in the reference's flat-vector look. Local coords: face ellipse centred at 0,0 (rx 100, ry 128).
 * Light comes from `light` side (-1 left / +1 right); `warm` tints it orange (fire / lamp).
 */
export const Head: React.FC<{ kind: Kind; e?: Expr; light?: number; warm?: number; id: string; f0?: number }> = ({ kind, e = {}, light = 1, warm = 0, id }) => {
  const f = useCurrentFrame();
  const skin = SKIN[kind];
  const old = kind === "old" || kind === "mother";
  const bl = e.blinkSeed === "none" ? 0 : blinkAt(f, e.blinkSeed ?? id);
  const open = (e.eye ?? 1) * (1 - bl);
  const look = e.look ?? [0, 0];
  const brow = e.brow ?? 0;
  const gid = `g-${id}`;
  const scarf = kind === "mother" ? "#e7e1d6" : kind === "farkhunda" || kind === "woman" ? "#16151b" : null;
  const scarfHi = kind === "mother" ? "#fbf8f2" : "#2b2a34";
  const scarfLo = kind === "mother" ? "#b9b2a6" : "#0a0a0e";
  return (
    <g>
      <defs>
        <radialGradient id={gid} cx={0.5 + light * 0.18} cy={0.4} r={0.75}>
          <stop offset="0" stopColor={shade(skin, 26)} />
          <stop offset="0.6" stopColor={skin} />
          <stop offset="1" stopColor={shade(skin, -48)} />
        </radialGradient>
        <linearGradient id={`${gid}s`} x1={light > 0 ? 1 : 0} x2={light > 0 ? 0 : 1} y1="0" y2="0.3">
          <stop offset="0" stopColor={scarfHi} />
          <stop offset="0.55" stopColor={scarf ?? "#000"} />
          <stop offset="1" stopColor={scarfLo} />
        </linearGradient>
      </defs>
      {/* scarf back / hair */}
      {scarf && (
        <path
          d="M-150,260 C-170,120 -150,-90 -112,-150 C-70,-212 70,-212 112,-150 C150,-90 170,120 150,260 Z"
          fill={`url(#${gid}s)`}
          stroke={OL}
          strokeWidth={SW}
        />
      )}
      {!scarf && kind !== "hurt" && <path d="M-104,-30 C-110,-120 -60,-160 0,-160 C60,-160 110,-120 104,-30 Z" fill="#1d1612" />}
      {kind === "hurt" && (
        <path
          d={`M-170,330 C-210,200 -190,40 -150,-80 C-120,-170 -60,-205 10,-200 C90,-196 150,-150 170,-60 C200,60 ${215 + Math.sin(f / 5) * 6},200 ${180 + Math.sin(f / 7) * 8},330 L120,300 C140,200 120,120 110,60 L-110,60 C-120,140 -140,220 -120,320Z`}
          fill="#121014"
          stroke={OL}
          strokeWidth={SW}
        />
      )}
      {/* neck */}
      {!scarf && <rect x={-42} y={90} width={84} height={90} fill={shade(skin, -30)} />}
      {/* ears */}
      {!scarf && (
        <>
          <ellipse cx={-102} cy={10} rx={16} ry={28} fill={shade(skin, -18)} stroke={OL} strokeWidth={SW} />
          <ellipse cx={102} cy={10} rx={16} ry={28} fill={shade(skin, -18)} stroke={OL} strokeWidth={SW} />
        </>
      )}
      {/* face */}
      <path d="M-100,-20 C-100,-110 -60,-140 0,-140 C60,-140 100,-110 100,-20 C100,60 70,120 0,132 C-70,120 -100,60 -100,-20Z" fill={`url(#${gid})`} stroke={OL} strokeWidth={SW} />
      {/* cheek / jaw shading on the dark side */}
      <path d={`M${-light * 100},-20 C${-light * 100},60 ${-light * 70},118 0,130 C${-light * 40},100 ${-light * 78},50 ${-light * 84},-30Z`} fill="#000" opacity={0.14} />
      {warm > 0 && <path d="M-100,-20 C-100,-110 -60,-140 0,-140 C60,-140 100,-110 100,-20 C100,60 70,120 0,132 C-70,120 -100,60 -100,-20Z" fill="#ff7a1a" opacity={0.28 * warm} style={{ mixBlendMode: "overlay" }} />}
      {/* wrinkles */}
      {old && (
        <g stroke={OL} strokeWidth={1.6} fill="none" opacity={0.5}>
          <path d="M-50,-92 Q0,-100 50,-92" />
          <path d="M-40,-80 Q0,-86 40,-80" />
          <path d="M-40,40 Q-52,68 -40,92" />
          <path d="M40,40 Q52,68 40,92" />
        </g>
      )}
      <Eye x={-42} y={-12} open={open} look={look} side={-1} brow={brow} old={old} id={`${id}l`} />
      <Eye x={42} y={-12} open={open} look={look} side={1} brow={brow} old={old} id={`${id}r`} />
      {/* nose */}
      <path d="M4,-4 Q14,34 10,44 Q0,50 -10,46" fill="none" stroke={OL} strokeWidth={2.4} opacity={0.55} />
      <circle cx={-9} cy={46} r={2.6} fill={OL} opacity={0.6} />
      <circle cx={11} cy={46} r={2.6} fill={OL} opacity={0.6} />
      {/* beard */}
      {(kind === "old" || kind === "teller" || kind === "man") && (
        <path
          d={kind === "old" ? "M-100,0 C-104,90 -70,190 0,214 C70,190 104,90 100,0 C90,60 60,64 30,58 Q0,50 -30,58 C-60,64 -90,60 -100,0Z" : "M-100,10 C-100,80 -60,150 0,160 C60,150 100,80 100,10 C90,60 60,70 30,64 Q0,58 -30,64 C-60,70 -90,60 -100,10Z"}
          fill={kind === "old" ? "#cfc9c0" : "#1e1712"}
          stroke={OL}
          strokeWidth={SW}
        />
      )}
      {(kind === "old" || kind === "teller" || kind === "man") && (
        <path d="M-40,62 Q0,52 40,62 Q20,70 0,68 Q-20,70 -40,62Z" fill={kind === "old" ? "#e4dfd7" : "#0f0b08"} />
      )}
      <g transform={kind === "old" || kind === "teller" || kind === "man" ? "translate(0,6)" : ""}>
        <Mouth m={e.mouth} y={kind === "old" || kind === "teller" || kind === "man" ? 82 : 80} open={e.mouth === "shout" ? Math.abs(Math.sin(f * 0.6)) : 0} />
      </g>
      {/* injuries: blood and dirt (the "hurt" head) */}
      {kind === "hurt" && (
        <g>
          <g fill="#5a4430" opacity={0.45}>
            <ellipse cx={58} cy={52} rx={30} ry={18} />
            <ellipse cx={-70} cy={-70} rx={22} ry={14} />
            <ellipse cx={20} cy={112} rx={26} ry={10} />
            <ellipse cx={-30} cy={30} rx={10} ry={7} />
          </g>
          <path d="M-20,-140 C-30,-110 -10,-96 -24,-70 C-36,-46 -60,-40 -66,-6 C-70,30 -86,60 -80,110 L-62,112 C-66,70 -50,40 -44,10 C-38,-20 -18,-40 -8,-70 C2,-100 4,-120 6,-140Z" fill="#7e0d11" opacity={0.92} />
          <path d="M-14,-132 C-20,-108 -8,-96 -18,-74" stroke="#c1272d" strokeWidth={4} fill="none" opacity={0.8} />
          <path d="M40,-130 C46,-100 34,-80 50,-40 C60,-14 64,10 58,40 L70,42 C78,10 74,-20 66,-46 C56,-80 64,-104 60,-132Z" fill="#8a1015" opacity={0.85} />
          <path d="M6,40 C10,58 4,70 12,84 C16,96 8,104 14,118 L24,116 C20,100 28,92 22,80 C16,66 22,56 18,42Z" fill="#7e0d11" opacity={0.9} />
          <circle cx={-52} cy={64} r={9} fill="#8a1015" opacity={0.8} />
          <circle cx={74} cy={-6} r={7} fill="#8a1015" opacity={0.75} />
          {/* hair strands over the forehead */}
          <path d="M-90,-110 C-60,-150 -10,-150 20,-120 C-10,-130 -40,-110 -60,-70 C-70,-90 -80,-100 -90,-110Z" fill="#121014" />
          <path d="M40,-150 C80,-130 96,-90 92,-40 C80,-80 60,-110 30,-120Z" fill="#121014" />
          <path d="M-40,-120 C-60,-80 -66,-40 -60,0" stroke="#121014" strokeWidth={5} fill="none" />
        </g>
      )}
      {/* tear */}
      {(e.tear ?? 0) > 0 && (
        <g>
          <path d={`M-48,10 Q-52,${10 + 70 * (e.tear ?? 0)} -46,${14 + 80 * (e.tear ?? 0)}`} fill="none" stroke="#d9e6ee" strokeWidth={5} opacity={0.75} strokeLinecap="round" />
          <ellipse cx={-46} cy={18 + 84 * (e.tear ?? 0)} rx={6} ry={8} fill="#e8f1f6" opacity={0.85} />
        </g>
      )}
      {/* scarf front band framing the face */}
      {scarf && (
        <path
          d="M-112,140 C-128,40 -122,-96 -70,-140 C-36,-166 36,-166 70,-140 C122,-96 128,40 112,140 L96,138 C108,40 100,-80 60,-118 C28,-140 -28,-140 -60,-118 C-100,-80 -108,40 -96,138Z"
          fill={`url(#${gid}s)`}
          stroke={OL}
          strokeWidth={SW}
        />
      )}
      {/* turban */}
      {kind === "old" && (
        <g>
          <path d="M-118,-70 C-130,-170 -60,-212 0,-212 C60,-212 130,-170 118,-70 C80,-96 -80,-96 -118,-70Z" fill="#ebe5da" stroke={OL} strokeWidth={SW} />
          <g stroke="#b7aea0" strokeWidth={3} fill="none">
            <path d="M-112,-100 Q0,-150 110,-120" />
            <path d="M-100,-140 Q0,-180 96,-160" />
            <path d="M-70,-180 Q10,-200 60,-196" />
          </g>
        </g>
      )}
      {kind === "teller" && <path d="M-96,-78 C-96,-150 96,-150 96,-78 Q0,-96 -96,-78Z" fill="#3b2f52" stroke={OL} strokeWidth={SW} />}
      {kind === "teller" && <path d="M-80,-110 L80,-110" stroke="#c9a640" strokeWidth={4} strokeDasharray="6 8" />}
    </g>
  );
};

/** Bust/torso under a head (local coords match Head). */
export const Body: React.FC<{ kind: Kind; id: string; light?: number }> = ({ kind, id, light = 1 }) => {
  const c =
    kind === "farkhunda" || kind === "woman"
      ? ["#1b1a21", "#09090c"]
      : kind === "mother"
        ? ["#5a4a52", "#2d2329"]
        : kind === "old"
          ? ["#6b5a43", "#3a2f22"]
          : kind === "teller"
            ? ["#3d4a3c", "#1d241d"]
            : ["#3c3f46", "#1c1d22"];
  return (
    <g>
      <defs>
        <linearGradient id={`b-${id}`} x1={light > 0 ? 1 : 0} x2={light > 0 ? 0 : 1} y1="0" y2="0">
          <stop offset="0" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </linearGradient>
      </defs>
      <path d="M-60,150 C-170,180 -230,240 -250,420 L-262,900 L262,900 L250,420 C230,240 170,180 60,150Z" fill={`url(#b-${id})`} stroke={OL} strokeWidth={SW} />
      {kind === "old" && <path d="M-40,180 L-60,900 M40,180 L60,900" stroke="#2a2118" strokeWidth={6} />}
      {kind === "mother" && <path d="M-150,170 C-120,300 120,300 150,170 L180,200 C140,360 -140,360 -180,200Z" fill="#e7e1d6" stroke={OL} strokeWidth={SW} />}
    </g>
  );
};

/** Dark crowd silhouette of one man: head + shoulders, with optional hat and raised phone */
export const ManSil: React.FC<{ x: number; y: number; s?: number; seed: string; phone?: number; fill?: string; rim?: string; stick?: number }> = ({
  x,
  y,
  s = 1,
  seed,
  phone = 0,
  fill = "#0b0c10",
  rim = "#3a4558",
  stick = 0,
}) => {
  const f = useCurrentFrame();
  const r = random(seed);
  const hat = r < 0.33 ? "pakol" : r < 0.55 ? "cap" : r < 0.7 ? "turban" : "none";
  const sway = Math.sin(f / (9 + r * 8) + r * 9) * 6;
  const wide = 0.9 + random(seed + "w") * 0.3;
  const ph = phone > 0 && random(seed + "p") < phone;
  const sk = stick > 0 && random(seed + "s") < stick;
  const armSwing = sk ? Math.sin(f / 4 + r * 7) * 0.6 : 0;
  return (
    <g transform={`translate(${x + sway},${y}) scale(${s})`}>
      {sk && (
        <g transform={`translate(${70 * wide},-40) rotate(${-30 + armSwing * 50})`}>
          <rect x={-6} y={-330} width={14} height={330} rx={5} fill="#1a1410" />
          <path d="M-16,0 L16,0 L22,-150 L-10,-150Z" fill={fill} />
        </g>
      )}
      <path
        d={`M${-150 * wide},400 C${-150 * wide},120 ${-110 * wide},70 -46,52 L-30,10 L30,10 L46,52 C${110 * wide},70 ${150 * wide},120 ${150 * wide},400Z`}
        fill={fill}
      />
      <ellipse cx={0} cy={-40} rx={56} ry={66} fill={fill} />
      {hat === "pakol" && <path d="M-64,-60 C-70,-120 70,-120 64,-60 C70,-80 -70,-80 -64,-60Z M-66,-70 Q0,-140 66,-70 Q0,-58 -66,-70Z" fill={fill} />}
      {hat === "cap" && <path d="M-58,-66 C-58,-130 58,-130 58,-66 L96,-58 L58,-50 Z" fill={fill} />}
      {hat === "turban" && <ellipse cx={0} cy={-92} rx={72} ry={46} fill={fill} />}
      {/* rim light */}
      <path d={`M54,-70 C64,-30 56,0 40,12`} stroke={rim} strokeWidth={5} fill="none" opacity={0.8} />
      <path d={`M${120 * wide},120 C${140 * wide},170 ${150 * wide},260 ${150 * wide},400`} stroke={rim} strokeWidth={6} fill="none" opacity={0.6} />
      {ph && (
        <g transform={`translate(${-40 + r * 80},-190) rotate(${(r - 0.5) * 16})`}>
          <path d={`M-10,190 L-6,40`} stroke={fill} strokeWidth={30} strokeLinecap="round" />
          <rect x={-34} y={-30} width={68} height={120} rx={10} fill="#0a0a0a" />
          <rect x={-29} y={-24} width={58} height={106} rx={6} fill="#bcd6ff" opacity={0.9} />
          <circle cx={0} cy={30} r={70} fill="#9cc4ff" opacity={0.12} />
        </g>
      )}
    </g>
  );
};

/** Woman in black: full-body small figure (for wide shots) */
export const WomanFig: React.FC<{ x: number; y: number; s?: number; walk?: number; color?: string; face?: string; arm?: number; burqa?: boolean }> = ({ x, y, s = 1, walk = 0, color = "#121117", face = "#c79474", arm = 0, burqa = false }) => {
  const f = useCurrentFrame();
  const bob = walk ? Math.abs(Math.sin(f / 5)) * 6 : 0;
  const sw = walk ? Math.sin(f / 5) * 10 : 0;
  return (
    <g transform={`translate(${x},${y - bob}) scale(${s})`}>
      <path d={`M-40,-10 C-70,40 -${90 + sw},300 -${96 + sw},420 L${96 - sw},420 C${90 - sw},300 70,40 40,-10Z`} fill={color} stroke={OL} strokeWidth={3} />
      {arm !== 0 && <path d={`M30,40 L${30 + 120 * arm},${-10 - 40 * Math.abs(arm)}`} stroke={color} strokeWidth={30} strokeLinecap="round" />}
      {arm !== 0 && <circle cx={30 + 128 * arm} cy={-14 - 40 * Math.abs(arm)} r={13} fill={face} />}
      <ellipse cx={0} cy={-60} rx={52} ry={64} fill={color} stroke={OL} strokeWidth={3} />
      {burqa ? (
        <g>
          <path d="M-52,-60 C-60,40 -120,260 -130,420 L130,420 C120,260 60,40 52,-60Z" fill={color} stroke={OL} strokeWidth={3} />
          {[-80, -40, 0, 40, 80].map((px) => (
            <path key={px} d={`M${px * 0.4},0 L${px * 1.4},420`} stroke="#000" strokeWidth={3} opacity={0.22} />
          ))}
          <ellipse cx={0} cy={-60} rx={52} ry={64} fill={color} stroke={OL} strokeWidth={3} />
          <rect x={-28} y={-74} width={56} height={26} rx={6} fill="#000" opacity={0.35} />
          {[-20, -10, 0, 10, 20].map((gx) => (
            <path key={gx} d={`M${gx},-74 L${gx},-48`} stroke={color} strokeWidth={3} />
          ))}
        </g>
      ) : (
        <g>
          <ellipse cx={-4} cy={-54} rx={30} ry={38} fill={face} />
          <path d="M-20,-60 Q-14,-64 -8,-60 M2,-60 Q8,-64 14,-60" stroke={OL} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M-12,-34 Q-4,-31 4,-34" stroke={OL} strokeWidth={2.5} fill="none" opacity={0.6} />
        </g>
      )}
    </g>
  );
};

/** Police officer silhouette (peaked cap), standing, hands behind back */
export const Police: React.FC<{ x: number; y: number; s?: number; fill?: string; rim?: string; seed?: string }> = ({ x, y, s = 1, fill = "#0e1114", rim = "#55606e", seed = "p" }) => {
  const f = useCurrentFrame();
  const br = Math.sin(f / 22 + random(seed) * 6) * 2;
  return (
    <g transform={`translate(${x},${y + br}) scale(${s})`}>
      <path d="M-120,600 L-130,140 C-120,80 -80,60 -40,52 L40,52 C80,60 120,80 130,140 L120,600Z" fill={fill} />
      <rect x={-32} y={10} width={64} height={50} fill={fill} />
      <ellipse cx={0} cy={-30} rx={52} ry={60} fill={fill} />
      <path d="M-62,-62 C-64,-120 64,-120 62,-62 L92,-48 L-62,-48Z" fill={fill} />
      <rect x={-64} y={-62} width={128} height={12} fill="#1d232b" />
      <path d="M118,140 L124,600" stroke={rim} strokeWidth={5} opacity={0.5} />
      <path d="M46,-70 C60,-40 56,-10 40,8" stroke={rim} strokeWidth={4} fill="none" opacity={0.6} />
      <rect x={-120} y={300} width={240} height={14} fill="#1b1f24" />
    </g>
  );
};

/** Coffin carried on shoulders, draped in green cloth */
export const Coffin: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-330,-40 L330,-40 L310,40 L-310,40Z" fill="#2c5a3a" stroke={OL} strokeWidth={3} />
    <path d="M-330,-40 L330,-40 L320,-10 L-320,-10Z" fill="#3c7a4e" />
    <path d="M-300,40 Q-200,70 -100,40 Q0,70 100,40 Q200,70 300,40" fill="none" stroke="#c9a640" strokeWidth={5} />
    <path d="M-250,-40 L-250,40 M250,-40 L250,40" stroke="#c9a640" strokeWidth={4} opacity={0.6} />
  </g>
);
