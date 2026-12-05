import React from "react";
import { AbsoluteFill, Easing, random, useCurrentFrame } from "remotion";
import { FONT_TEXT } from "../fonts";
import { CAPS, FPS, H, W } from "./timing";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = Easing.out(Easing.cubic);
export const io = Easing.inOut(Easing.cubic);
/** 0→1 between frames a and b (eased) */
export const k = (f: number, a: number, b: number, e: (t: number) => number = ease) => e(clamp((f - a) / Math.max(1, b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Camera: slow push (never frozen) + optional pan + shake hits. Children are a 1080×1920 stage. */
export const Cam: React.FC<{
  dur: number;
  from?: number;
  to?: number;
  x0?: number;
  x1?: number;
  y0?: number;
  y1?: number;
  ox?: number;
  oy?: number;
  hits?: number[]; // local frames of shake hits
  hitAmp?: number;
  punch?: [number, number][]; // [frame, extra zoom]
  children: React.ReactNode;
}> = ({ dur, from = 1.0, to = 1.08, x0 = 0, x1 = 0, y0 = 0, y1 = 0, ox = 540, oy = 960, hits = [], hitAmp = 18, punch = [], children }) => {
  const f = useCurrentFrame();
  const t = io(clamp(f / dur));
  let s = lerp(from, to, t);
  for (const [pf, z] of punch) s *= 1 + z * k(f, pf, pf + 7);
  let sx = 0,
    sy = 0,
    rot = 0;
  for (const h of hits) {
    const d = f - h;
    if (d >= 0 && d < 10) {
      const a = hitAmp * Math.pow(0.72, d) * (d % 2 ? -1 : 1);
      sx += a;
      sy += a * 0.55 * (random(`h${h}`) > 0.5 ? 1 : -1);
      rot += a * 0.02;
    }
  }
  const x = lerp(x0, x1, t) + sx;
  const y = lerp(y0, y1, t) + sy;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${x}px,${y}px) rotate(${rot}deg) scale(${s})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** SVG stage helper */
export const Stage: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#0b0d12" }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, background: bg }}>
    {children}
  </svg>
);

/** Drifting fog bands (pure function of frame) */
export const Fog: React.FC<{ color?: string; opacity?: number; y?: number; seed?: string; speed?: number; count?: number }> = ({
  color = "#9aa6b8",
  opacity = 0.18,
  y = 1300,
  seed = "fog",
  speed = 0.6,
  count = 5,
}) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <filter id={`fb-${seed}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="60" />
        </filter>
      </defs>
      <g filter={`url(#fb-${seed})`} opacity={opacity}>
        {Array.from({ length: count }).map((_, i) => {
          const r = random(`${seed}${i}`);
          const r2 = random(`${seed}y${i}`);
          const w = 500 + r * 700;
          const x = ((r * 2000 + f * speed * (0.6 + r2)) % (W + w * 2)) - w;
          return <ellipse key={i} cx={x} cy={y + (r2 - 0.5) * 380} rx={w} ry={90 + r2 * 120} fill={color} />;
        })}
      </g>
    </svg>
  );
};

/** Floating embers / dust motes */
export const Motes: React.FC<{ n?: number; color?: string; seed?: string; up?: number; size?: number; area?: [number, number, number, number]; glow?: boolean }> = ({
  n = 40,
  color = "#ffb35a",
  seed = "m",
  up = 2.2,
  size = 5,
  area = [0, 0, W, H],
  glow = true,
}) => {
  const f = useCurrentFrame();
  const [ax, ay, aw, ah] = area;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs>
        <filter id={`mg-${seed}`}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {Array.from({ length: n }).map((_, i) => {
        const r1 = random(`${seed}a${i}`),
          r2 = random(`${seed}b${i}`),
          r3 = random(`${seed}c${i}`);
        const life = 60 + r3 * 90;
        const ph = ((f + r1 * life) % life) / life;
        const x = ax + r2 * aw + Math.sin((f + i * 13) / 17) * 18 * r3;
        const y = ay + ah - ph * ah * (up / 2.2) * (0.6 + r1 * 0.6);
        const o = Math.sin(ph * Math.PI) * (0.5 + r3 * 0.5);
        const s = size * (0.5 + r1);
        return (
          <g key={i} opacity={o}>
            {glow && <circle cx={x} cy={y} r={s * 2.4} fill={color} opacity={0.35} filter={`url(#mg-${seed})`} />}
            <circle cx={x} cy={y} r={s * 0.6} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

/** The reference look: heavy dark vignette that eats the frame edges + slight light flicker */
export const Vignette: React.FC<{ strength?: number; flicker?: number }> = ({ strength = 1, flicker = 0 }) => {
  const f = useCurrentFrame();
  const fl = flicker ? 1 + Math.sin(f * 0.9) * 0.02 * flicker + (random(`fl${Math.floor(f / 2)}`) - 0.5) * 0.04 * flicker : 1;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 38%, rgba(0,0,0,${0.55 * strength * fl}) 72%, rgba(0,0,0,${0.97 * strength}) 100%)`,
      }}
    />
  );
};

/** fade from/to black at shot edges */
export const Dip: React.FC<{ dur: number; inF?: number; outF?: number }> = ({ dur, inF = 0, outF = 0 }) => {
  const f = useCurrentFrame();
  const o = Math.max(inF ? 1 - k(f, 0, inF, (t) => t) : 0, outF ? k(f, dur - outF, dur, (t) => t) : 0);
  return <AbsoluteFill style={{ background: "#000", opacity: o, pointerEvents: "none" }} />;
};

/** Reference-style captions: centred, white with soft black shadow, one keyword red. */
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const idx = CAPS.findIndex((c, i) => t >= c.s - 0.04 && t < (CAPS[i + 1]?.s ?? c.e + 0.6) - 0.02);
  if (idx < 0) return null;
  const c = CAPS[idx];
  const age = t - (c.s - 0.04);
  const o = clamp(age / 0.12);
  const y = (1 - ease(clamp(age / 0.18))) * 10;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 70,
          width: W - 140,
          top: 1450 + y,
          textAlign: "center",
          direction: "rtl",
          fontFamily: FONT_TEXT,
          fontSize: 64,
          lineHeight: 1.35,
          color: "#f4f1ea",
          opacity: o,
          textShadow: "0 0 18px rgba(0,0,0,0.95), 0 3px 6px rgba(0,0,0,0.9), 0 0 3px #000",
        }}
      >
        {c.words.map((w, i) => (
          <span key={i} style={{ color: w.kw ? "#e5262d" : undefined }}>
            {w.w}
            {i < c.words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
