// Toonprint · 002 · YouTube thumbnail: the twisting bridge (3D, storm light), the editor in shock, a short hook and the brand.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Bridge3D, BridgeShot } from "../h3d/Bridge3D";
import { DY, HALF } from "../h3d/bridge";
import { BIG, C, MONO, Stamp, Wordmark2 } from "./tp";

const T = 6.25; // a twist peak (0.2 Hz: peaks at 1.25 + 5k s), after the 4 s ease-in
const TW = { tw0: 0, twA: 0.55, twGrow: 0, wind: 1, windA: 0.35 };
const CX = HALF - 137; // the editor's car
type PK = [number, number, number, string, string?, string?];
const ED = (x: number, z: number, arm?: string) => ({ people: [{ who: "editor", keys: [[0, x, z, "stand", "shock", arm] as PK] }] });
const NOV = { ...TW, cars: 2, slide: 1.2 };
const CAM: [number, number, number] = [CX + 12.5, DY + 0.35, 2.6];

/** the background: on the tilted road by the sliding car, the editor with his hands up; storm light (mood 2) */
export const THUMB_SHOT: BridgeShot = { t: T, opt: { cue: { ...NOV, mood: 2 }, cast: ED(CX + 9.6, 2.7, "up"), keys: [[0, CAM, [CX, DY + 1.4, -2.2], 50]], drift: 0 } };
export const THUMB_BG: BridgeShot[] = [THUMB_SHOT];

/** big hook text: cream letters, a navy outline and a pink offset (the TOON letters of the wordmark) */
export const Hook: React.FC<{ x: number; y: number; s: number; children: string }> = ({ x, y, s, children }) => (
  <g>
    <text x={x + s * 0.035} y={y + s * 0.04} textAnchor="end" fontFamily={BIG} fontSize={s} fill={C.pink} letterSpacing={s * 0.02} stroke="#141d36" strokeWidth={s * 0.06} paintOrder="stroke" strokeLinejoin="round">{children}</text>
    <text x={x} y={y} textAnchor="end" fontFamily={BIG} fontSize={s} fill="#fff7e8" letterSpacing={s * 0.02} stroke="#141d36" strokeWidth={s * 0.06} paintOrder="stroke" strokeLinejoin="round">{children}</text>
  </g>
);

export const ThumbArt: React.FC<{ shot: BridgeShot; hook?: [string, string]; s1?: number; stamp?: string }> = ({ shot, hook = ["JUST", "WIND."], s1 = 240, stamp = "40 MPH" }) => (
  <AbsoluteFill style={{ background: "#141d36" }}>
    <AbsoluteFill style={{ filter: "contrast(1.08) saturate(1.15)" }}>
      <Bridge3D t={shot.t} opt={shot.opt} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 75% at 42% 52%, rgba(6,10,28,0) 55%, rgba(6,10,28,.6) 100%)" }} />
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      <Wordmark2 x={70} y={130} s={92} t={10} at={0} tag={false} />
      <text x={74} y={192} fontFamily={MONO} fontSize={26} fill={C.white} letterSpacing={5}>FILE 002 · TACOMA · 1940</text>
      <Hook x={1860} y={500} s={s1}>{hook[0]}</Hook>
      <Hook x={1860} y={800} s={340}>{hook[1]}</Hook>
      {stamp && <Stamp x={1840 - (stamp.length * 76 * 0.42 + 60) / 2} y={915} text={stamp} t={10} at={0} s={76} rot={-5} />}
    </svg>
  </AbsoluteFill>
);
