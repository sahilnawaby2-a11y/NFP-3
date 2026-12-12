// Toonprint · 001 · YouTube thumbnail: the vault (3D toon scene), a short hook and the Toonprint brand (same layout as 002).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AnyScene, Heist3D } from "../h3d/Heist3D";
import { SceneOpt } from "../h3d/scenes";
import { C, MONO, Stamp, Wordmark2 } from "../../v04/ep/tp";
import { Hook } from "../../v04/ep/Thumb";

export type HShot = { id: AnyScene; t: number; opt?: SceneOpt };
type P3 = [number, number, number];
const cam = (p: P3, q: P3, fov: number): SceneOpt => ({ keys: [[0, p, q, fov]] });

/** background candidates (V03-ThumbBG renders one per frame) */
const GEM = { gems: 16, gemS: 2.2, gemZ: -1.45 };
const bx = (p: P3, q: P3, fov: number, t = 33): HShot => ({ id: "boxes", t, opt: { ...cam(p, q, fov), cue: GEM } });
const gd = (p: P3, q: P3, fov: number, t = 20.9): HShot => ({ id: "guard", t, opt: { ...cam(p, q, fov), cue: { ownCam: 1 } } });
export const THUMB1_A = bx([0.35, 0.8, 1.3], [1.55, 1.2, -2.2], 50, 40);
export const THUMB1_B = gd([1.4, 1.3, -0.5], [1.0, 1.2, -5.2], 34, 20.3);
const vn = (cue: Record<string, number> = {}, keys?: SceneOpt["keys"]): HShot => ({ id: "vaultnight", t: 1, opt: { cue, keys } });
const bn = (cue: Record<string, number> = {}, keys?: SceneOpt["keys"]): HShot => ({ id: "banknight", t: 1, opt: { cue, keys } });
export const THUMB1_BG: HShot[] = [bn(), bn({ gExpr: 0 })];
export const ThumbBG1: React.FC<{ shots: HShot[] }> = ({ shots }) => {
  const f = useCurrentFrame();
  const s = shots[Math.min(f, shots.length - 1)];
  return <Heist3D key={f} id={s.id} t={s.t} opt={s.opt} />;
};

export const Thumb1Art: React.FC<{ shot: HShot; hook?: [string, string]; s1?: number; s2?: number; stamp?: string }> = ({ shot, hook = ["$100M", "GONE."], s1 = 300, s2 = 340, stamp = "NO ALARM" }) => (
  <AbsoluteFill style={{ background: "#131624" }}>
    <AbsoluteFill style={{ filter: "contrast(1.08) saturate(1.15)" }}>
      <Heist3D id={shot.id} t={shot.t} opt={shot.opt} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 75% at 42% 52%, rgba(6,10,28,0) 55%, rgba(6,10,28,.6) 100%)" }} />
    {/* a dark corner behind the wordmark, so it reads on a busy background */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 34% 30% at 12% 10%, rgba(6,10,28,.82) 0%, rgba(6,10,28,.55) 55%, rgba(6,10,28,0) 100%)" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <Wordmark2 x={70} y={130} s={92} t={10} at={0} tag={false} />
      <text x={74} y={192} fontFamily={MONO} fontSize={26} fill={C.white} letterSpacing={5}>FILE 001 · ANTWERP · 2003</text>
      <Hook x={1860} y={500} s={s1}>{hook[0]}</Hook>
      <Hook x={1860} y={800} s={s2}>{hook[1]}</Hook>
      {stamp && <Stamp x={1840 - (stamp.length * 76 * 0.42 + 60) / 2} y={915} text={stamp} t={10} at={0} s={76} rot={-5} />}
    </svg>
  </AbsoluteFill>
);

/** the reference layout (user's two refs): the guard yelling in front with his torch, the red crew caught in the beam behind */
export const THUMB1_REF = vn({ gExpr: 1 });
export const THUMB1_REF2 = vn({ gExpr: 0 });
export const Thumb1Ref: React.FC<{ shot: HShot; hook?: string; s1?: number; stamp?: string; tip?: [number, number] }> = ({ shot, hook = "$100M", s1 = 250, stamp = "NO ALARM", tip = [826, 764] }) => (
  <AbsoluteFill style={{ background: "#0b0e1c" }}>
    <AbsoluteFill style={{ filter: "contrast(1.1) saturate(1.2)" }}>
      <Heist3D id={shot.id} t={shot.t} opt={shot.opt} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at 50% 55%, rgba(6,10,28,0) 55%, rgba(6,10,28,.55) 100%)" }} />
    {/* the torch: a soft beam toward the crew and a glare at the lens */}
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="bm" gradientUnits="userSpaceOnUse" x1={tip[0]} y1={tip[1]} x2={1800} y2={640}>
          <stop offset="0" stopColor="#fff3d6" stopOpacity={0.75} />
          <stop offset="0.5" stopColor="#ffe9c4" stopOpacity={0.26} />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="gl">
          <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="0.18" stopColor="#fff6dc" stopOpacity={0.85} />
          <stop offset="0.5" stopColor="#ffe6b0" stopOpacity={0.22} />
          <stop offset="1" stopColor="#ffe6b0" stopOpacity={0} />
        </radialGradient>
        <filter id="bb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={24} /></filter>
      </defs>
      <polygon points={`${tip[0]},${tip[1] - 12} 1920,300 1920,1080 1450,1080 ${tip[0]},${tip[1] + 14}`} fill="url(#bm)" filter="url(#bb)" />
      <circle cx={tip[0] + 8} cy={tip[1]} r={170} fill="url(#gl)" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 34% 30% at 12% 10%, rgba(6,10,28,.7) 0%, rgba(6,10,28,.4) 55%, rgba(6,10,28,0) 100%)" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <Wordmark2 x={70} y={130} s={92} t={10} at={0} tag={false} />
      <text x={74} y={192} fontFamily={MONO} fontSize={26} fill={C.white} letterSpacing={5}>FILE 001 · ANTWERP · 2003</text>
      <Hook x={1860} y={300} s={s1}>{hook}</Hook>
      {stamp && <Stamp x={1840 - (stamp.length * 76 * 0.42 + 60) / 2} y={382} text={stamp} t={10} at={0} s={76} rot={-5} />}
    </svg>
  </AbsoluteFill>
);

/** outside the bank (user's brief): two of the crew climbing ropes up the facade, one caught on the street with his hands up,
 *  the guard in front with his torch on them; the hook sits low right on the dark street, the stamp on the dark house beside the bank */
export const THUMB1_BANK = bn({ gExpr: 1 });
export const THUMB1_BANK2 = bn({ gExpr: 0 });
export const Thumb1Bank: React.FC<{ shot: HShot; hook?: string; s1?: number; stamp?: string; tip?: [number, number] }> = ({ shot, hook = "$100M", s1 = 210, stamp = "NO ALARM", tip = [868, 702] }) => (
  <AbsoluteFill style={{ background: "#0b0e1c" }}>
    <AbsoluteFill style={{ filter: "contrast(1.08) saturate(1.15)" }}>
      <Heist3D id={shot.id} t={shot.t} opt={shot.opt} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, rgba(6,10,28,0) 58%, rgba(6,10,28,.5) 100%)" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id="bk" gradientUnits="userSpaceOnUse" x1={tip[0]} y1={tip[1]} x2={1720} y2={300}>
          <stop offset="0" stopColor="#fff3d6" stopOpacity={0.7} />
          <stop offset="0.45" stopColor="#ffe9c4" stopOpacity={0.22} />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="gk">
          <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="0.18" stopColor="#fff6dc" stopOpacity={0.85} />
          <stop offset="0.5" stopColor="#ffe6b0" stopOpacity={0.22} />
          <stop offset="1" stopColor="#ffe6b0" stopOpacity={0} />
        </radialGradient>
        <filter id="bkb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={26} /></filter>
      </defs>
      <polygon points={`${tip[0]},${tip[1] - 12} 1500,0 1920,0 1920,760 ${tip[0]},${tip[1] + 14}`} fill="url(#bk)" filter="url(#bkb)" />
      <circle cx={tip[0] + 8} cy={tip[1] - 2} r={160} fill="url(#gk)" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 34% 28% at 11% 8%, rgba(6,10,28,.88) 0%, rgba(6,10,28,.6) 55%, rgba(6,10,28,0) 100%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 34% 26% at 86% 92%, rgba(6,10,28,.55) 0%, rgba(6,10,28,0) 100%)" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <Wordmark2 x={70} y={130} s={92} t={10} at={0} tag={false} />
      <text x={74} y={192} fontFamily={MONO} fontSize={26} fill={C.white} letterSpacing={5}>FILE 001 · ANTWERP · 2003</text>
      <Hook x={1860} y={968} s={s1}>{hook}</Hook>
      {stamp && <Stamp x={1840 - (stamp.length * 70 * 0.42 + 60) / 2} y={735} text={stamp} t={10} at={0} s={70} rot={-5} />}
    </svg>
  </AbsoluteFill>
);
