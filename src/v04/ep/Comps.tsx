// Toonprint · 002 · chapter compositions (each renders on its own; ffmpeg joins them in order)
import React from "react";
import { Composition } from "remotion";
import { LookOf } from "./tp";
import { S0, S0_FRAMES, S0_LOOK } from "./S0";
import { S3, S3_FRAMES, S3_LOOK } from "./S3";

const CH: [string, React.FC<{ t0?: number }>, number, number[]][] = [
  ["S0", S0, S0_FRAMES, S0_LOOK],
  ["S3", S3, S3_FRAMES, S3_LOOK],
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
