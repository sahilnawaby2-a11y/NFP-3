import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FONT_TEXT } from "../fonts";
import { OL } from "./chars";
import { W, H } from "./timing";

export const Sky: React.FC<{ top: string; bot: string; id: string; h?: number }> = ({ top, bot, id, h = H }) => (
  <>
    <defs>
      <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bot} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={h + 200} fill={`url(#sky-${id})`} />
  </>
);

/** Kabul: hills packed with small flat-roof houses, a few lit windows */
export const KabulHills: React.FC<{ y: number; color?: string; lit?: number; seed?: string; houseColor?: string; scale?: number }> = ({
  y,
  color = "#2a2f3b",
  lit = 0.12,
  seed = "kh",
  houseColor = "#363c4a",
  scale = 1,
}) => {
  const f = useCurrentFrame();
  const houses: React.ReactNode[] = [];
  for (let i = 0; i < 150; i++) {
    const r1 = random(`${seed}x${i}`),
      r2 = random(`${seed}y${i}`);
    const hx = -100 + r1 * (W + 200);
    // hill profile
    const prof = y - 260 * Math.exp(-Math.pow((hx - 300) / 380, 2)) - 200 * Math.exp(-Math.pow((hx - 900) / 300, 2));
    const hy = prof + 20 + r2 * (y + 260 - prof);
    const w = (26 + random(`${seed}w${i}`) * 30) * scale,
      h = (18 + random(`${seed}h${i}`) * 18) * scale;
    const l = random(`${seed}l${i}`) < lit;
    const flick = l ? 0.75 + 0.25 * Math.sin(f / 7 + i) : 0;
    houses.push(
      <g key={i}>
        <rect x={hx} y={hy} width={w} height={h} fill={houseColor} opacity={0.9} />
        <rect x={hx} y={hy} width={w} height={3} fill="#000" opacity={0.25} />
        {l && <rect x={hx + w * 0.35} y={hy + h * 0.35} width={w * 0.25} height={h * 0.35} fill="#ffc46b" opacity={flick} />}
      </g>,
    );
  }
  return (
    <g>
      <path
        d={`M-200,${y + 400} L-200,${y - 40} C100,${y - 320} 420,${y - 300} 620,${y - 80} C760,${y - 260} 1000,${y - 300} 1300,${y - 60} L1300,${y + 400}Z`}
        fill={color}
      />
      {houses}
    </g>
  );
};

/** Shah-Do Shamshira: two-storey ochre facade, arched windows, central dome, small towers */
export const Shrine: React.FC<{ x: number; y: number; s?: number; tone?: number }> = ({ x, y, s = 1, tone = 1 }) => {
  const ochre = tone > 0.5 ? "#c9a24e" : "#7d6a40";
  const ochreD = tone > 0.5 ? "#9b7a35" : "#544628";
  const arch = (ax: number, ay: number, w: number, h: number, key: string, lit = false) => (
    <g key={key}>
      <path d={`M${ax},${ay + h} L${ax},${ay + w / 2} A${w / 2},${w / 2} 0 0 1 ${ax + w},${ay + w / 2} L${ax + w},${ay + h}Z`} fill={lit ? "#3a2a18" : "#22211f"} stroke={ochreD} strokeWidth={6} />
      {lit && <path d={`M${ax + 8},${ay + h} L${ax + 8},${ay + w / 2 + 6} A${w / 2 - 8},${w / 2 - 8} 0 0 1 ${ax + w - 8},${ay + w / 2 + 6} L${ax + w - 8},${ay + h}Z`} fill="#e7a24a" opacity={0.35} />}
    </g>
  );
  const arches: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++) arches.push(arch(-430 + i * 180, -330, 120, 190, `u${i}`));
  for (let i = 0; i < 5; i++) arches.push(arch(-430 + i * 180, -80, 120, 220, `d${i}`, i === 2));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* dome */}
      <ellipse cx={0} cy={-470} rx={150} ry={120} fill={ochre} stroke={OL} strokeWidth={4} />
      <path d="M-150,-470 Q0,-430 150,-470 L150,-440 L-150,-440Z" fill={ochreD} />
      <rect x={-6} y={-640} width={12} height={60} fill="#b8a05a" />
      <circle cx={0} cy={-650} r={14} fill="#d4b860" />
      {/* towers */}
      {[-470, 470].map((tx) => (
        <g key={tx}>
          <rect x={tx - 40} y={-560} width={80} height={700} fill={ochre} stroke={OL} strokeWidth={4} />
          <ellipse cx={tx} cy={-560} rx={52} ry={40} fill={ochreD} stroke={OL} strokeWidth={4} />
          <rect x={tx - 18} y={-500} width={36} height={70} rx={18} fill="#22211f" />
        </g>
      ))}
      {/* body */}
      <rect x={-460} y={-420} width={920} height={560} fill={ochre} stroke={OL} strokeWidth={4} />
      <rect x={-460} y={-420} width={920} height={30} fill={ochreD} />
      <rect x={-460} y={-120} width={920} height={18} fill={ochreD} />
      {/* pediment */}
      <path d="M-200,-420 L0,-520 L200,-420Z" fill={ochre} stroke={OL} strokeWidth={4} />
      <circle cx={0} cy={-460} r={22} fill="#2d6b54" stroke={OL} strokeWidth={3} />
      {arches}
      {/* shading down the facade */}
      <rect x={-460} y={-420} width={920} height={560} fill="#000" opacity={tone > 0.5 ? 0.12 : 0.35} />
      {/* steps */}
      <rect x={-500} y={140} width={1000} height={26} fill="#8d8578" />
      <rect x={-540} y={166} width={1080} height={26} fill="#7a7367" />
    </g>
  );
};

/** River wall + dry riverbed with stones (Kabul river) */
export const RiverBed: React.FC<{ y: number; tint?: string }> = ({ y, tint = "#3a2e26" }) => {
  const stones: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const r1 = random(`st${i}`),
      r2 = random(`st2${i}`);
    const sx = r1 * W,
      sy = y + 40 + Math.pow(r2, 0.7) * (H - y);
    const sz = 8 + (sy - y) * 0.05 * (0.5 + random(`st3${i}`));
    stones.push(<ellipse key={i} cx={sx} cy={sy} rx={sz * 1.4} ry={sz * 0.7} fill="#1b1612" opacity={0.65} />);
  }
  return (
    <g>
      <rect x={-100} y={y} width={W + 200} height={H - y + 100} fill={tint} />
      <rect x={-100} y={y - 120} width={W + 200} height={120} fill="#4a4540" />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect key={i} x={-80 + i * 90} y={y - 120} width={86} height={58} fill="none" stroke="#2d2a27" strokeWidth={3} />
      ))}
      {stones}
    </g>
  );
};

/** Stylised fire (layered flame tongues, flickers per frame) */
export const Fire: React.FC<{ x: number; y: number; s?: number; seed?: string }> = ({ x, y, s = 1, seed = "fire" }) => {
  const f = useCurrentFrame();
  const tongue = (i: number, col: string, hMul: number, wMul: number) => {
    const r = random(`${seed}${i}`);
    const h = (220 + r * 200) * hMul * (0.85 + 0.15 * Math.sin(f / 2.3 + i * 1.7) + 0.08 * Math.sin(f / 1.1 + i));
    const w = (70 + r * 50) * wMul;
    const cx = (r - 0.5) * 260 * wMul + Math.sin(f / 3 + i) * 10;
    const lean = Math.sin(f / 4 + i * 2) * 26;
    return <path key={`${col}${i}`} d={`M${cx - w},0 C${cx - w},${-h * 0.4} ${cx + lean - w * 0.2},${-h * 0.7} ${cx + lean},${-h} C${cx + lean + w * 0.2},${-h * 0.7} ${cx + w},${-h * 0.4} ${cx + w},0Z`} fill={col} />;
  };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={420} ry={90} fill="#ff7b22" opacity={0.18} />
      {Array.from({ length: 7 }).map((_, i) => tongue(i, "#b8341a", 1.15, 1))}
      {Array.from({ length: 6 }).map((_, i) => tongue(i + 10, "#ee7a22", 0.85, 0.8))}
      {Array.from({ length: 5 }).map((_, i) => tongue(i + 20, "#ffd06a", 0.5, 0.55))}
      <ellipse cx={0} cy={6} rx={330} ry={28} fill="#1a0c06" />
    </g>
  );
};

/** The black scarf (hijab) as a falling / lying cloth */
export const Scarf: React.FC<{ x: number; y: number; s?: number; rot?: number; flutter?: number; burn?: number }> = ({ x, y, s = 1, rot = 0, flutter = 0, burn = 0 }) => {
  const f = useCurrentFrame();
  const a = Math.sin(f / 3) * 30 * flutter,
    b = Math.cos(f / 4) * 24 * flutter;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M-160,${-20 + a} C-80,${-80 - b} 60,${-60 + b} 170,${-10 - a} C150,${60 + a} 120,${120 - b} 40,${140 + a} C-40,${120 + b} -120,${90 - a} -160,${-20 + a}Z`} fill="#141318" stroke={OL} strokeWidth={3} />
      <path d={`M-120,${10 + a * 0.5} C-40,${-30 - b * 0.5} 60,${-20 + b} 130,${10 - a * 0.5}`} stroke="#2e2c36" strokeWidth={6} fill="none" />
      {burn > 0 && <path d={`M100,${40} C130,${60} 150,${30} 170,${-10 - a}`} stroke="#ff8a2a" strokeWidth={8 * burn} fill="none" opacity={burn} />}
    </g>
  );
};

/** amulet papers (tawiz) — folded triangles with ink lines */
export const Tawiz: React.FC<{ x: number; y: number; s?: number; rot?: number; burnt?: number }> = ({ x, y, s = 1, rot = 0, burnt = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-50,30 L50,30 L0,-50Z" fill={burnt > 0.5 ? "#3a2a1c" : "#e9dfc6"} stroke={OL} strokeWidth={2.5} />
    <path d="M-24,14 L24,14 M-16,2 L16,2 M-8,-10 L8,-10" stroke={burnt > 0.5 ? "#1a120c" : "#5a3a26"} strokeWidth={2} />
    {burnt > 0 && <path d="M-50,30 L-20,30 L-36,10Z" fill="#120c08" opacity={burnt} />}
  </g>
);

/** smartphone frame for POV / call screens */
export const PhoneFrame: React.FC<{ children: React.ReactNode; x?: number; y?: number; w?: number; h?: number; rot?: number }> = ({ children, x = 120, y = 260, w = 840, h = 1500, rot = 0 }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x - 26} y={y - 26} width={w + 52} height={h + 52} rx={90} fill="#0c0c0e" stroke="#2a2a30" strokeWidth={6} />
    <clipPath id="phclip">
      <rect x={x} y={y} width={w} height={h} rx={66} />
    </clipPath>
    <g clipPath="url(#phclip)">{children}</g>
    <rect x={x + w / 2 - 90} y={y + 18} width={180} height={40} rx={20} fill="#050505" />
  </g>
);

export const Txt: React.FC<{ x: number; y: number; size: number; color?: string; children: React.ReactNode; anchor?: "middle" | "start" | "end"; weight?: number; opacity?: number; font?: string }> = ({
  x,
  y,
  size,
  color = "#fff",
  children,
  anchor = "middle",
  opacity = 1,
  font = FONT_TEXT,
}) => (
  <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} direction="rtl" fontFamily={font} opacity={opacity}>
    {children}
  </text>
);

/** Scales of justice (gold) */
export const Scales: React.FC<{ x: number; y: number; s?: number; tilt?: number; color?: string }> = ({ x, y, s = 1, tilt = 0, color = "#d9b35a" }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={color} fill="none" strokeWidth={8} strokeLinecap="round">
    <path d="M0,-260 L0,220 M-120,220 L120,220" />
    <circle cx={0} cy={-275} r={16} fill={color} />
    <g transform={`rotate(${tilt})`}>
      <path d="M-230,-200 L230,-200" />
      <path d="M-230,-200 L-300,-40 M-230,-200 L-160,-40 M230,-200 L160,-40 M230,-200 L300,-40" strokeWidth={4} />
      <path d="M-310,-40 Q-230,40 -150,-40Z" fill={color} opacity={0.85} />
      <path d="M150,-40 Q230,40 310,-40Z" fill={color} opacity={0.85} />
    </g>
  </g>
);
