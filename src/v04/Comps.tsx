// Toonprint · 002 · compositions
import React from "react";
import { Composition } from "remotion";
import { BridgeStills, BridgeShot, BridgeReel, ReelShot, reelFrames } from "./h3d/Bridge3D";
import { DY, HALF } from "./h3d/bridge";
import { Ep2Comps } from "./ep/Comps";
import { THUMB_BG, THUMB_SHOT, ThumbArt } from "./ep/Thumb";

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
// camera language test (after the user's car / camera reference): quick cuts, every shot moving
const DUSK = { mood: 1, cars: 1, vA: 1.4, vN: 3, hero: 2 };
const NOV7 = { tw0: 0, twA: 0.5, twGrow: 0 };
export const REEL: ReelShot[] = [
  // drone swoops down behind a car driving into the sunset on the galloping deck
  { dur: 2.4, t: 3, opt: { cue: DUSK, rig: { car: 2, a: [[-75, 48, 30], [25, 0, 0], 38], b: [[-30, 15, 11], [25, 0, 0], 40], t0: 3, t1: 5.4 }, shake: 0.002 } },
  // low tracking shot beside the car, the road heaving behind it
  { dur: 2.0, t: 5.4, opt: { cue: DUSK, rig: { car: 2, a: [[4.6, 0.5, -3.3], [0, 0.85, 0], 34], b: [[2.2, 0.55, -3.0], [-0.5, 0.9, 0], 34], t0: 5.4, t1: 7.4 }, dof: 9, shake: 0.004 } },
  // POV from the driver's seat: the road ahead rises and falls
  { dur: 2.2, t: 7.4, opt: { cue: DUSK, rig: { car: 2, a: [[-0.34, 1.47, -0.38], [20, 1.25, -0.3], 60], b: [[-0.18, 1.47, -0.38], [20, 1.1, -0.3], 56], t0: 7.4, t1: 9.6, roll: 1 } } },
  // close, low push-in on a lamp as the deck lifts it
  { dur: 1.6, t: 9.6, opt: { cue: DUSK, keys: [[9.6, [53, DY + 3.2, 3.2], [40, DY + 6.6, 6.2], 40], [11.2, [48, DY + 3.4, 4.0], [40, DY + 6.8, 6.2], 40]], drift: 0, dof: 11, shake: 0.003 } },
  // 7 November: drone arcs round the twisting span
  { dur: 2.4, t: 4.0, opt: { cue: NOV7, keys: [[4.0, [-55, 100, -75], [-215, DY, 0], 50], [6.4, [-95, 86, 62], [-215, DY, 0], 50]], drift: 0, shake: 0.003 } },
  // on the deck, low, by the abandoned car: the horizon rolls
  { dur: 2.2, t: 5.2, opt: { cue: { ...NOV7, twA: 0.45, cars: 2, slide: 1.2, camDeck: 1 }, keys: [[5.2, [HALF - 117, DY + 1.0, 2.2], [HALF - 137, DY + 0.9, -2.6], 44], [7.4, [HALF - 123, DY + 0.95, 0.6], [HALF - 137, DY + 0.9, -2.6], 44]], drift: 0, dof: 10, shake: 0.004 } },
  // the wind tunnel cut, trucking along the section
  { dur: 2.0, t: 6.0, opt: { cue: { ...NOV7, twA: 0.35, wind: 2, windA: 0.9, cut: CUT, windX: CUT - 0.5 }, keys: [[6.0, [CUT - 40, DY + 4, 2], [CUT, DY - 0.5, 6], 40], [8.0, [CUT - 34, DY + 2.5, 9], [CUT, DY - 0.5, 7], 40]], drift: 0 } },
  // collapse, long lens from the shore, handheld
  { dur: 3.2, t: 6.8, opt: { cue: { ...NOV7, fall: 6 }, keys: [[6.8, [120, 80, -600], [110, 50, 0], 38], [10.0, [130, 76, -560], [110, 44, 0], 33]], drift: 0, shake: 0.006 } },
];
export const V04Comps: React.FC = () => (
  <>
    <Composition id="V04-Reel" component={BridgeReel} durationInFrames={reelFrames(REEL, 30)} fps={30} width={1280} height={720} defaultProps={{ shots: REEL }} />
    <Ep2Comps />
    <Composition id="V04-ThumbBG" component={BridgeStills} durationInFrames={THUMB_BG.length} fps={30} width={1920} height={1080} defaultProps={{ shots: THUMB_BG }} />
    <Composition id="V04-Thumb" component={ThumbArt} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB_SHOT }} />
    <Composition id="V04-Thumb-B" component={ThumbArt} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB_SHOT, hook: ["4 MONTHS", "OLD."], s1: 200, stamp: "NOV 7, 1940" }} />
    <Composition id="V04-BridgeStills" component={BridgeStills} durationInFrames={TEST_SHOTS.length} fps={30} width={1920} height={1080} defaultProps={{ shots: TEST_SHOTS }} />
  </>
);
