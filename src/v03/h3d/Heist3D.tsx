// Blueprint Files · one ThreeCanvas that renders a 3D cartoon scene at global film time t.
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { BUILD, SceneId } from "./scenes";

const World: React.FC<{ id: SceneId; t: number }> = ({ id, t }) => {
  const { gl, camera } = useThree();
  const W = useMemo(() => BUILD[id](), [id]);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.NoToneMapping;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const c = W.update(t), cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(c.p); cam.lookAt(c.q); cam.fov = c.fov; cam.near = 0.05; cam.far = 900; cam.updateProjectionMatrix();
  }, [t, W, gl, camera]);
  useFrame(() => gl.render(W.scene, camera), 1);
  return null;
};

let FONTS_OK: Promise<unknown> | null = null;
const useFontsReady = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("h3d fonts"));
  useEffect(() => {
    FONTS_OK ??= Promise.all(([["Bebas Neue", "fonts/BebasNeue-Regular.ttf"], ["Chakra Petch", "fonts/ChakraPetch-SemiBold.ttf"]] as const)
      .map(([n, f]) => new FontFace(n, `url('${staticFile(f)}')`).load().then((x) => document.fonts.add(x)))).catch(() => null);
    FONTS_OK.then(() => { setOk(true); continueRender(h); });
  }, [h]);
  return ok;
};

export const Heist3D: React.FC<{ id: SceneId; t: number }> = ({ id, t }) => {
  const { width, height } = useVideoConfig();
  const ok = useFontsReady();
  return (
    <AbsoluteFill style={{ background: "#0b0f22" }}>
      {ok && (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, powerPreference: "high-performance", stencil: false }} camera={{ fov: 40, near: 0.05, far: 900 }}>
          <World id={id} t={t} />
        </ThreeCanvas>
      )}
    </AbsoluteFill>
  );
};

/** stills for approval: one [scene, time] per frame */
export const H3D_STILLS: [SceneId, number][] = [["street", 0.2], ["street", 4.7], ["street", 8.4], ["guard", 20.6], ["guard", 22.9], ["spray", 32.2], ["spray", 35.7], ["woods", 37.9], ["woods", 40.0]];
export const Heist3DStills: React.FC<{ stills?: [SceneId, number][] }> = ({ stills = H3D_STILLS }) => {
  const f = useCurrentFrame();
  const [id, t] = stills[Math.min(f, stills.length - 1)];
  return <Heist3D key={id} id={id} t={t} />;
};
