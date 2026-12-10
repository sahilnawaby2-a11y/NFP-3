// Toonprint · 002 · one ThreeCanvas that renders the bridge world at scene time t (metres, far camera plane).
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { SceneOpt } from "../../v03/h3d/scenes";
import { buildBridge } from "./bridge";

export type BridgeShot = { t: number; opt: SceneOpt };

const World: React.FC<{ t: number; opt: SceneOpt }> = ({ t, opt }) => {
  const { gl, camera } = useThree();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const W = useMemo(() => {
    const w = buildBridge(opt);
    // image-based fill: the sky dome alone, prefiltered, lights every surface (cool from above, warm from the horizon)
    const pm = new THREE.PMREMGenerator(gl);
    w.scene.environment = pm.fromScene(w.scene.userData.skyScene as THREE.Scene, 0.02, 1, 1000).texture;
    w.scene.environmentIntensity = (w.scene.userData.env as number) ?? 1;
    pm.dispose();
    return w;
  }, [JSON.stringify(opt.cue ?? {})]);
  const box = useMemo<SceneOpt>(() => ({}), []);
  useLayoutEffect(() => {
    Object.assign(box, opt);
    gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = (W.scene.userData.exposure as number) ?? 1; gl.outputColorSpace = THREE.SRGBColorSpace; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true;
    const c = W.update(t), cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(c.p); cam.up.copy((c as { up?: THREE.Vector3 }).up ?? new THREE.Vector3(0, 1, 0)); cam.lookAt(c.q); cam.fov = c.fov; cam.near = 0.3; cam.far = 14000; cam.updateProjectionMatrix();
  }, [t, W, gl, camera, opt, box]);
  useFrame(() => gl.render(W.scene, camera), 1);
  return null;
};

export const Bridge3D: React.FC<{ t: number; opt: SceneOpt }> = ({ t, opt }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#b8c4ce" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, stencil: false }} camera={{ fov: 34, near: 0.3, far: 14000 }}>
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
