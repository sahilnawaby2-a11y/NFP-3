// Blueprint Files · 001 · chapter compositions (each chapter renders on its own; ffmpeg joins them after the cold open)
import React from "react";
import { Composition } from "remotion";
import { LookOf } from "./bp";
import { V03_FRAMES } from "../Video";
import { S1, S1_FRAMES, S1_LOOK } from "./S1";
import { S2, S2_FRAMES, S2_LOOK } from "./S2";
import { S3, S3_FRAMES, S3_LOOK } from "./S3";
import { S4, S4_FRAMES, S4_LOOK } from "./S4";
import { S5, S5_FRAMES, S5_LOOK } from "./S5";
import { S6, S6_FRAMES, S6_LOOK } from "./S6";
import { THUMB1_A, THUMB1_B, THUMB1_BG, THUMB1_BANK, THUMB1_BANK2, THUMB1_REF, THUMB1_REF2, Thumb1Art, Thumb1Bank, Thumb1Ref, ThumbBG1 } from "./Thumb1";

const CH: [string, React.FC<{ t0?: number }>, number, number[]][] = [
  ["S1", S1, S1_FRAMES, S1_LOOK],
  ["S2", S2, S2_FRAMES, S2_LOOK],
  ["S3", S3, S3_FRAMES, S3_LOOK],
  ["S4", S4, S4_FRAMES, S4_LOOK],
  ["S5", S5, S5_FRAMES, S5_LOOK],
  ["S6", S6, S6_FRAMES, S6_LOOK],
];
export const EpComps: React.FC = () => (
  <>
    <Composition id="V03-ThumbBG" component={ThumbBG1} durationInFrames={THUMB1_BG.length} fps={30} width={1920} height={1080} defaultProps={{ shots: THUMB1_BG }} />
    <Composition id="V03-Thumb" component={Thumb1Art} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB1_A }} />
    <Composition id="V03-Thumb-B" component={Thumb1Art} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB1_B, hook: ["10 LAYERS.", "0 ALARMS."], s1: 230, s2: 250, stamp: "FEB 2003" }} />
    <Composition id="V03-Thumb-R" component={Thumb1Ref} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB1_REF }} />
    <Composition id="V03-Thumb-R2" component={Thumb1Ref} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB1_REF2, hook: "0 ALARMS", s1: 230, stamp: "10 LAYERS" }} />
    <Composition id="V03-Thumb-Bank" component={Thumb1Bank} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB1_BANK }} />
    <Composition id="V03-Thumb-Bank2" component={Thumb1Bank} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ shot: THUMB1_BANK2, hook: "0 ALARMS", s1: 190, stamp: "10 LAYERS" }} />
    {CH.map(([id, Comp, frames, look], j) => {
      // episode timecode: the cold open, then every chapter before this one
      const t0 = (V03_FRAMES + CH.slice(0, j).reduce((n, c) => n + c[2], 0)) / 30;
      const C0: React.FC = () => <Comp t0={t0} />;
      return (
        <React.Fragment key={id}>
          <Composition id={`V03E-${id}`} component={C0} durationInFrames={frames} fps={30} width={1920} height={1080} />
          <Composition id={`V03E-${id}-Look`} component={LookOf(C0)} durationInFrames={look.length} fps={30} width={1920} height={1080} defaultProps={{ times: look }} />
        </React.Fragment>
      );
    })}
  </>
);
