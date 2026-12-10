// Toonprint · 002 · one ThreeCanvas that renders the bridge world at scene time t, through a post chain:
// render → (lens blur on close shots) → bloom on lamps / sun glints → Neutral tone mapping.
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { LensBlur } from "../../styles/toon3d/lib/base/lensblur";
import { BridgeOpt, buildBridge } from "./bridge";

export type BridgeShot = { t: number; opt: BridgeOpt };

const World: React.FC<{ t: number; opt: BridgeOpt }> = ({ t, opt }) => {
  const { gl, camera, size } = useThree();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const W = useMemo(() => {
    const w = buildBridge(opt);
    // image-based fill: the sky dome alone, prefiltered, lights every surface (cool from above, warm from the horizon)
    const pm = new THREE.PMREMGenerator(gl);
    w.scene.environment = pm.fromScene(w.scene.userData.skyScene as THREE.Scene, 0.02, 1, 1000).texture;
    w.scene.environmentIntensity = (w.scene.userData.env as number) ?? 1;
    pm.dispose();
    return w;
  }, [JSON.stringify(opt.cue ?? {}), JSON.stringify(opt.cast ?? {})]);
  const dof = opt.dof ?? 0;
  const lens = useMemo(() => new LensBlur({ maxCoC: 20, nearScale: 1.2 }), []);
  const composer = useMemo(() => {
    const pc = camera as THREE.PerspectiveCamera;
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 4 });
    c.addPass(new RenderPass(W.scene, pc));
    if (dof > 0) { c.addPass(new EffectPass(pc, lens.pre)); c.addPass(new EffectPass(pc, lens.main)); }
    c.addPass(new EffectPass(pc, new BloomEffect({ intensity: 0.5, luminanceThreshold: 0.92, luminanceSmoothing: 0.2, mipmapBlur: true }), new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL })));
    return c;
  }, [gl, camera, W, lens, dof]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size.width, size.height]);
  useEffect(() => () => composer.dispose(), [composer]);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.SRGBColorSpace; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true;
    const c = W.update(t) as { p: THREE.Vector3; q: THREE.Vector3; fov: number; up?: THREE.Vector3 }, cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(c.p); cam.up.copy(c.up ?? new THREE.Vector3(0, 1, 0)); cam.lookAt(c.q); cam.fov = c.fov; cam.near = 0.3; cam.far = 14000; cam.updateProjectionMatrix();
    lens.focus = Math.max(0.5, c.p.distanceTo(c.q)); lens.cInf = dof;
  }, [t, W, gl, camera, lens, dof]);
  useFrame(() => composer.render(), 1);
  return null;
};

export const Bridge3D: React.FC<{ t: number; opt: BridgeOpt }> = ({ t, opt }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#b8c4ce" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false }} camera={{ fov: 34, near: 0.3, far: 14000 }}>
        <World t={t} opt={opt} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** approval stills: one shot per frame */
export const BridgeStills: React.FC<{ shots: BridgeShot[] }> = ({ shots }) => {
  const f = useCurrentFrame();
  const s = shots[Math.min(f, shots.length - 1)];
  return <Bridge3D key={f} t={s.t} opt={s.opt} />;
};

/** a cut sequence: each shot runs `dur` seconds from scene time t */
export type ReelShot = BridgeShot & { dur: number };
export const reelFrames = (shots: ReelShot[], fps: number) => shots.reduce((n, s) => n + Math.round(s.dur * fps), 0);
export const BridgeReel: React.FC<{ shots: ReelShot[] }> = ({ shots }) => {
  const { fps } = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill>
      {shots.map((s, i) => {
        const n = Math.round(s.dur * fps), at = from; from += n;
        return (
          <Sequence key={i} from={at} durationInFrames={n}>
            <ReelShotView s={s} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
const ReelShotView: React.FC<{ s: ReelShot }> = ({ s }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  return <Bridge3D t={s.t + f / fps} opt={s.opt} />;
};
