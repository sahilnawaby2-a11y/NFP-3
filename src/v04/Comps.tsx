// Toonprint · 002 · compositions
import React from "react";
import { Composition } from "remotion";
import { BridgeStills, BridgeShot } from "./h3d/Bridge3D";
import { DY, HALF } from "./h3d/bridge";

const T1 = 6.25; // a twist peak (0.2 Hz: peaks at 1.25 + 5k s), after the 4 s ease-in
const TW = { tw0: 0, twA: 0.55, twGrow: 0 };
const SHORE: [number, number, number] = [1000, 92, -40];
const CUT = HALF - 200;
export const TEST_SHOTS: BridgeShot[] = [
  { t: 5, opt: { cue: { cars: 1 }, keys: [[0, [-900, 300, 1500], [100, 50, -200], 38]], drift: 0 } },
  { t: 1.14, opt: { cue: { vA: 1.5, vN: 4, cars: 1 }, keys: [[0, [420, DY + 1.7, -2.8], [-300, DY + 0.6, -2.8], 14]], drift: 0 } },
  { t: T1, opt: { cue: { ...TW, wind: 1, windA: 0.3 }, keys: [[0, [470, DY + 10, -45], [180, DY - 2, 0], 32]], drift: 0 } },
  { t: T1, opt: { cue: { ...TW, wind: 1, windA: 0.3 }, keys: [[0, SHORE, [200, DY - 1, 0], 9.5]], drift: 0 } },
  { t: T1, opt: { cue: { tw0: 0, twA: 0.45, twGrow: 0, cars: 2, slide: 1.2, camDeck: 1 }, keys: [[0, [HALF - 110, DY + 2.2, 3.5], [HALF - 170, DY + 1, -1], 45]], drift: 0 } },
  { t: T1, opt: { cue: { tw0: 0, twA: 0.35, twGrow: 0, wind: 2, windA: 0.9, cut: CUT, windX: CUT - 0.5 }, keys: [[0, [CUT - 38, DY + 3, 6], [CUT, DY - 0.5, 6], 40]], drift: 0 } },
  { t: 7.5, opt: { cue: { ...TW, fall: 6 }, keys: [[0, [120, 85, -620], [120, 45, 0], 36]], drift: 0 } },
  { t: 11.1, opt: { cue: { ...TW, fall: 6 }, keys: [[0, [120, 85, -620], [120, 45, 0], 36]], drift: 0 } },
  { t: 40, opt: { cue: { ...TW, fall: 6 }, keys: [[0, [900, 200, -700], [0, 40, 0], 34]], drift: 0 } },
  // dusk: the galloping months (summer 1940), lamps and headlights on
  { t: 2.2, opt: { cue: { mood: 1, cars: 1, vA: 1.4, vN: 3 }, keys: [[0, [760, 120, -760], [-150, 62, 120], 30]], drift: 0 } },
  { t: 1.14, opt: { cue: { mood: 1, vA: 1.5, vN: 4, cars: 1 }, keys: [[0, [420, DY + 1.7, -2.8], [-300, DY + 0.6, -2.8], 14]], drift: 0 } },
];
export const V04Comps: React.FC = () => (
  <>
    <Composition id="V04-BridgeStills" component={BridgeStills} durationInFrames={TEST_SHOTS.length} fps={30} width={1920} height={1080} defaultProps={{ shots: TEST_SHOTS }} />
  </>
);
