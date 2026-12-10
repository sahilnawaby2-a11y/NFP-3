// Toonprint · 002 · chapter compositions (each renders on its own; ffmpeg joins them in order)
import React from "react";
import { Composition } from "remotion";
import { LookOf } from "./tp";
import { S0, S0_FRAMES, S0_LOOK } from "./S0";
import { S1, S1_FRAMES, S1_LOOK } from "./S1";
import { S2, S2_FRAMES, S2_LOOK } from "./S2";
import { S3, S3_FRAMES, S3_LOOK } from "./S3";
import { S4, S4_FRAMES, S4_LOOK } from "./S4";
import { S5, S5_FRAMES, S5_LOOK } from "./S5";
import { S6, S6_FRAMES, S6_LOOK } from "./S6";

const CH: [string, React.FC<{ t0?: number }>, number, number[]][] = [
  ["S0", S0, S0_FRAMES, S0_LOOK],
  ["S1", S1, S1_FRAMES, S1_LOOK],
  ["S2", S2, S2_FRAMES, S2_LOOK],
  ["S3", S3, S3_FRAMES, S3_LOOK],
  ["S4", S4, S4_FRAMES, S4_LOOK],
  ["S5", S5, S5_FRAMES, S5_LOOK],
  ["S6", S6, S6_FRAMES, S6_LOOK],
];
export const Ep2Comps: React.FC = () => (
  <>
    {CH.map(([id, Comp, frames, look], j) => {
      const t0 = CH.slice(0, j).reduce((n, c) => n + c[2], 0) / 30; // episode clock at this chapter's start
      const C0: React.FC = () => <Comp t0={t0} />;
      return (
        <React.Fragment key={id}>
          <Composition id={`V04E-${id}`} component={C0} durationInFrames={frames} fps={30} width={1920} height={1080} />
          <Composition id={`V04E-${id}-Look`} component={LookOf(C0)} durationInFrames={look.length} fps={30} width={1920} height={1080} defaultProps={{ times: look }} />
        </React.Fragment>
      );
    })}
  </>
);
