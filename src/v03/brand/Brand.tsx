// Toonprint · channel art: the YouTube banner (2560×1440) and the profile picture (800×800).
// The same two worlds as the episodes: toon characters (Card2D) standing in 3D on a blueprint sheet.
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, Composition } from "remotion";
import * as THREE from "three";
import { Card2D, GENIUS2, MONSTER2, KEYS2, THIEF2B, GUARD2 } from "../h3d/cast2d";
import { tex, toon, place, mesh } from "../h3d/kit";
import { sun, vaultDoor, diamond } from "../h3d/scenes";
import { B, BIG, TECH, MONO, C } from "../ep/bp";

/* ───────── 3D: the crew on a blueprint floor ───────── */
type Cam = { p: [number, number, number]; q: [number, number, number]; fov: number };

const floorTex = () =>
  tex(2048, 2048, (c) => {
    const S = 2048, cx = S / 2, cy = S / 2;
    c.clearRect(0, 0, S, S);
    c.strokeStyle = "rgba(184,194,255,1)";
    for (let i = 0; i <= 64; i++) {
      const x = (i / 64) * S;
      c.globalAlpha = i % 8 === 0 ? 0.32 : 0.12; c.lineWidth = i % 8 === 0 ? 3 : 1.5;
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, S); c.stroke();
      c.beginPath(); c.moveTo(0, x); c.lineTo(S, x); c.stroke();
    }
    // the ring plan (the layers of security) drawn under their feet
    c.globalAlpha = 0.55;
    for (let i = 0; i < 6; i++) {
      c.lineWidth = i === 5 ? 7 : 3; c.strokeStyle = i === 5 ? "#ff3d9a" : "rgba(184,194,255,1)";
      c.setLineDash(i % 2 ? [18, 18] : []);
      c.beginPath(); c.ellipse(cx, cy, 760 - i * 120, 760 - i * 120, 0, 0, Math.PI * 2); c.stroke();
    }
    c.setLineDash([]);
    // fade to nothing at the edges so the floor melts into the 2D sheet behind
    const g = c.createRadialGradient(cx, cy, S * 0.22, cx, cy, S * 0.5);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.globalAlpha = 1; c.globalCompositeOperation = "destination-in"; c.fillStyle = g; c.fillRect(0, 0, S, S);
    c.globalCompositeOperation = "source-over";
  });

type Who = "crew" | "genius";
const buildBrand = (who: Who) => {
  const S = new THREE.Scene();
  S.add(new THREE.HemisphereLight("#9fb0e6", "#2a2433", 1.1));
  sun(S, "#e6ecff", 1.1, [3, 9, 8], [0, 1, -1], 8);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: floorTex(), transparent: true, depthWrite: false }));
  fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.002, -0.6); S.add(fl);
  const cards: Card2D[] = [];
  if (who === "crew") {
    const v = vaultDoor(S, [0.05, 1.45, -2.4], 1.3); v.set(0.55, 0.4);
    // gold + diamonds spilling out of the vault
    for (let i = 0; i < 14; i++) {
      const d = diamond(i % 3 ? "#bfefff" : "#ffd6f0"); d.scale.multiplyScalar(1.6);
      S.add(place(d, [-0.9 + (i % 7) * 0.32 + (i > 6 ? 0.16 : 0), 0.08 + (i > 6 ? 0.02 : 0), -1.55 + (i > 6 ? 0.3 : 0)], [0, i, 0]));
    }
    for (let i = 0; i < 3; i++) S.add(place(mesh(new THREE.BoxGeometry(0.34, 0.11, 0.16), toon("#e2b84a"), { ink: 0.012 }), [0.55 + i * 0.05, 0.055 + i * 0.11, -1.35], [0, 0.3 * i, 0]));
    [GENIUS2, MONSTER2, KEYS2, THIEF2B, GUARD2].forEach((o, i) => cards.push(new Card2D(o, S, [3, 9, 6, 7, 4][i], 2000)));
  } else {
    cards.push(new Card2D(GENIUS2, S, 3, 2600));
  }
  return { S, cards };
};

const BrandWorld: React.FC<{ who: Who; cam: Cam }> = ({ who, cam }) => {
  const { gl, camera } = useThree();
  const W = useMemo(() => buildBrand(who), [who]);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.SRGBColorSpace; gl.setClearColor(0x000000, 0);
    const c = camera as THREE.PerspectiveCamera, P = new THREE.Vector3(...cam.p);
    c.position.copy(P); c.lookAt(new THREE.Vector3(...cam.q)); c.fov = cam.fov; c.near = 0.05; c.far = 200; c.updateProjectionMatrix();
    if (who === "crew") {
      // genius · monster · keys · nervous one … and the guard who never noticed, dozing at the edge
      const X = [-1.55, -0.62, 0.32, 1.22, 2.25], Z = [-0.55, -0.85, -0.5, -0.8, -0.45];
      W.cards.forEach((cd, i) => {
        const hc = cd.head[1];
        cd.set({
          x: X[i], z: Z[i], scale: i === 1 ? 1.2 : i === 4 ? 1.05 : 1, mirror: i === 4,
          fo: {
            mode: "stand", seed: [3, 9, 6, 7, 4][i], blink: i === 4 ? 1 : 0,
            expr: (["smug", "stern", "grin", "nervous", "neutral"] as const)[i], look: i === 3 ? 0.7 : i === 0 ? 0.35 : 0, facing: 0,
            ...(i === 2 ? { hands: [[170, 560], [430, hc + 120]] as [[number, number], [number, number]], items: ["grip", "grip"] as ["grip", "grip"] } : {}),
          },
          extras: i === 2 ? [{ k: "keys", at: [430, hc + 120] }] : i === 1 ? [{ k: "sack", at: [470, 640] }] : i === 4 ? [{ k: "cup", at: [440, 600] }] : [],
        });
        cd.face(P);
      });
    } else {
      W.cards[0].set({ x: 0, z: 0, fo: { mode: "stand", seed: 3, blink: 0, expr: "smug", look: 0.25, facing: 0 } });
      W.cards[0].face(P);
    }
  }, [W, gl, camera, cam, who]);
  useFrame(() => gl.render(W.S, camera), 1);
  return null;
};

const Layer3D: React.FC<{ who: Who; cam: Cam; x: number; y: number; w: number; h: number }> = ({ who, cam, x, y, w, h }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
    <ThreeCanvas width={w} height={h} gl={{ antialias: true, alpha: true, stencil: false, preserveDrawingBuffer: true }} camera={{ fov: cam.fov }}>
      <BrandWorld who={who} cam={cam} />
    </ThreeCanvas>
  </div>
);

/* ───────── 2D: the blueprint sheet ───────── */
const Sheet: React.FC<{ w: number; h: number; cx: number; cy: number; rings?: number[] }> = ({ w, h, cx, cy, rings = [300, 470, 650, 860] }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <radialGradient id="bgG" cx={cx / w} cy={cy / h} r="0.75">
        <stop offset="0" stopColor={B.bg1} /><stop offset=".45" stopColor="#10154a" /><stop offset="1" stopColor={B.bg0} />
      </radialGradient>
      <pattern id="gs" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 L0 0 0 40" fill="none" stroke={B.line} strokeWidth="1" opacity=".07" /></pattern>
      <pattern id="gl" width="200" height="200" patternUnits="userSpaceOnUse"><path d="M200 0 L0 0 0 200" fill="none" stroke={B.line} strokeWidth="1.2" opacity=".12" /></pattern>
    </defs>
    <rect width={w} height={h} fill="url(#bgG)" />
    <rect width={w} height={h} fill="url(#gs)" />
    <rect width={w} height={h} fill="url(#gl)" />
    <g fill="none" stroke={B.line}>
      {rings.map((r, i) => <circle key={r} cx={cx} cy={cy} r={r} strokeWidth="1.4" opacity={0.13 - i * 0.02} strokeDasharray={i % 2 ? "4 12" : undefined} />)}
      {Array.from({ length: 144 }, (_, i) => {
        const a = (i / 144) * Math.PI * 2, r1 = rings[1], r2 = r1 + (i % 12 === 0 ? 26 : 12);
        return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} strokeWidth="1.4" opacity=".16" />;
      })}
    </g>
  </svg>
);

/* the wordmark: TOON is a cartoon (solid, inked, bouncy) · PRINT is a blueprint (outlined, with construction lines) */
const Wordmark: React.FC<{ x: number; y: number; s: number; tag?: boolean }> = ({ x, y, s, tag = true }) => {
  const toonL = ["T", "O", "O", "N"], rot = [-5, 3, -3, 6], dy = [0, -6, 4, -4];
  const lw = s * 0.42; // Bebas letter advance, roughly
  const printX = x + lw * 4 + s * 0.06;
  return (
    <g>
      {/* construction lines through the whole word */}
      <g stroke={B.line} fill="none" opacity=".35" strokeWidth="1.6">
        <line x1={x - 40} y1={y - s * 0.72} x2={printX + lw * 5.2 + 40} y2={y - s * 0.72} strokeDasharray="6 10" />
        <line x1={x - 40} y1={y + 4} x2={printX + lw * 5.2 + 40} y2={y + 4} strokeDasharray="6 10" />
        <line x1={printX - 6} y1={y - s * 0.95} x2={printX - 6} y2={y + s * 0.25} strokeDasharray="4 8" />
      </g>
      {toonL.map((L, i) => (
        <g key={i} transform={`translate(${x + i * lw + lw / 2} ${y + dy[i]}) rotate(${rot[i]})`}>
          <text x={7} y={9} textAnchor="middle" fontFamily={BIG} fontSize={s} fill={C.pink}>{L}</text>
          <text x={0} y={0} textAnchor="middle" fontFamily={BIG} fontSize={s} fill="#fff7e8" stroke="#241726" strokeWidth={s * 0.035} paintOrder="stroke" strokeLinejoin="round">{L}</text>
        </g>
      ))}
      <text x={printX} y={y} fontFamily={BIG} fontSize={s} fill="rgba(184,194,255,.08)" stroke={B.line} strokeWidth={s * 0.012} letterSpacing={s * 0.02}>PRINT</text>
      {/* dimension line under PRINT */}
      <g stroke={B.line} strokeWidth="1.6" opacity=".6">
        <line x1={printX} y1={y + s * 0.16} x2={printX + lw * 5.15} y2={y + s * 0.16} />
        <line x1={printX} y1={y + s * 0.1} x2={printX} y2={y + s * 0.22} />
        <line x1={printX + lw * 5.15} y1={y + s * 0.1} x2={printX + lw * 5.15} y2={y + s * 0.22} />
      </g>
      {tag && (
        <>
          <text x={x + 4} y={y + s * 0.42} fontFamily={TECH} fontSize={s * 0.135} fill={B.white} letterSpacing={s * 0.03}>HEISTS · DISASTERS · CRIMES</text>
          <text x={x + 4} y={y + s * 0.62} fontFamily={BIG} fontSize={s * 0.17} fill={C.pink} letterSpacing={s * 0.035}>DRAWN LAYER BY LAYER</text>
        </>
      )}
    </g>
  );
};

/* ───────── banner 2560×1440 · TV shows it all, desktop 2560×423, phone only the middle 1546×423 ───────── */
export const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: B.bg0 }}>
    <Sheet w={2560} h={1440} cx={1010} cy={760} />
    {/* margin notes for the big screens (outside the safe area) */}
    <svg width={2560} height={1440} style={{ position: "absolute", left: 0, top: 0 }}>
      <g fill={B.line} fontFamily={MONO} fontSize="22" opacity=".45" letterSpacing="3">
        <text x={120} y={150}>SHEET 001 · ANTWERP DIAMOND CENTRE</text>
        <text x={120} y={185}>SCALE 1:100 · REV. C</text>
        <text x={2440} y={1300} textAnchor="end">DRAWN BY TOONPRINT</text>
        <text x={2440} y={1335} textAnchor="end">CASE FILES · LAYER BY LAYER</text>
      </g>
      <g stroke={B.line} fill="none" strokeWidth="2" opacity=".4">
        <path d="M60 110 V60 H110 M2450 60 H2500 V110 M2500 1330 V1380 H2450 M110 1380 H60 V1330" />
      </g>
    </svg>
    <Layer3D who="crew" x={370} y={330} w={1200} h={780} cam={{ p: [0.3, 1.7, 7.4], q: [0.3, 1.1, -0.8], fov: 34 }} />
    <svg width={2560} height={1440} style={{ position: "absolute", left: 0, top: 0 }}>
      <Wordmark x={1370} y={740} s={172} />
    </svg>
  </AbsoluteFill>
);

/* ───────── profile picture 800×800 (shown as a circle) ───────── */
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{ background: B.bg0 }}>
    <Sheet w={800} h={800} cx={400} cy={400} rings={[250, 330, 372, 520]} />
    <svg width={800} height={800} style={{ position: "absolute", left: 0, top: 0 }}>
      <circle cx={400} cy={400} r={372} fill="none" stroke={C.pink} strokeWidth="6" opacity=".9" />
      <circle cx={400} cy={400} r={352} fill="none" stroke={B.line} strokeWidth="2" opacity=".5" strokeDasharray="6 10" />
    </svg>
    <Layer3D who="genius" x={0} y={0} w={800} h={800} cam={{ p: [0, 1.5, 2.75], q: [0, 1.18, 0], fov: 30 }} />
  </AbsoluteFill>
);

export const BrandComps: React.FC = () => (
  <>
    <Composition id="Brand-Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Brand-Avatar" component={Avatar} durationInFrames={1} fps={30} width={800} height={800} />
  </>
);
