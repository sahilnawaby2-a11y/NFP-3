// Blueprint Files · the 3D cartoon scenes of the cold open. Every scene is a THREE.Scene + update(t) that poses the cast
// and returns the camera for GLOBAL film time t (seconds, the narration clock from words.json).
//   street  0 – 8.6   night in the diamond district, the thief sneaks; the camera cranes down the cut-away ground to the vault
//   guard   17.7 – 23 Monday morning: the guard finds the vault door open, the boxes emptied
//   spray   31 – 36.6 a thief blinds the heat/motion sensor with a can of hairspray
//   woods   36.6 – 41 the trash bags in the woods, the half-eaten sandwich, the police officer
import * as THREE from "three";
import { Card2D, THIEF2, THIEF2B, GUARD2, COP2 } from "./cast2d";
import {
  toon, flat, mesh, place, box, V, mix, clamp, ease, easeOut, easeBack, ramp, hash, camAt, CamKey,
  cobbleTex, stoneTex, facadeTex, facadeGlow, strataTex, concreteTex, tileFloorTex, grassTex, signTex, glow, puffTex,
} from "./kit";

export const blinkAt = (t: number, i: number) => ((Math.floor(t * 30) + i * 17) % 83 < 3 ? 1 : 0);
export type SceneId = "street" | "guard" | "spray" | "woods";
/** per-use options: a camera path of its own, a time remap (global t = t0 + (t - from)), cast on/off */
export type SceneOpt = { keys?: CamKey[]; remap?: [number, number]; noCast?: boolean; drift?: number; cue?: Record<string, number>; dump?: boolean };
export type Built = { scene: THREE.Scene; update: (t: number) => { p: THREE.Vector3; q: THREE.Vector3; fov: number } };

// ---------------- shared pieces ----------------
export const skyDome = (stops: [number, string][], stars = 0) => {
  const g = new THREE.Group();
  const cv = document.createElement("canvas"); cv.width = 4; cv.height = 512;
  const c = cv.getContext("2d")!, gr = c.createLinearGradient(0, 0, 0, 512);
  for (const [k, col] of stops) gr.addColorStop(k, col);
  c.fillStyle = gr; c.fillRect(0, 0, 4, 512);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  g.add(new THREE.Mesh(new THREE.SphereGeometry(400, 32, 24), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })));
  if (stars) {
    const p: number[] = [];
    for (let i = 0; i < stars; i++) { const a = hash(i) * Math.PI * 2, e = 0.15 + hash(i * 3) * 1.2, r = 380; p.push(r * Math.cos(e) * Math.cos(a), r * Math.sin(e), r * Math.cos(e) * Math.sin(a)); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: "#dfe6ff", size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })));
  }
  g.renderOrder = -10;
  return g;
};
export const sun = (scene: THREE.Scene, color: string, I: number, pos: [number, number, number], target: [number, number, number], half: number, mapSize = 2048) => {
  const d = new THREE.DirectionalLight(color, I);
  d.position.set(...pos); d.target.position.set(...target);
  d.castShadow = true; d.shadow.mapSize.set(mapSize, mapSize);
  const sc = d.shadow.camera; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 1; sc.far = 200;
  d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03;
  scene.add(d, d.target);
  return d;
};
export const point = (scene: THREE.Object3D, color: string, I: number, p: [number, number, number], dist = 14, shadow = false) => {
  const l = new THREE.PointLight(color, I, dist, 1.4);
  l.position.set(...p); l.castShadow = shadow;
  if (shadow) { l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.002; }
  scene.add(l);
  return l;
};
export const lamp = (parent: THREE.Object3D, x: number, z: number, h = 4.2, arm = 1) => {
  const Mpole = toon("#23283a");
  parent.add(place(mesh(new THREE.CylinderGeometry(0.07, 0.11, h, 10), Mpole, { ink: 0.02 }), [x, h / 2, z]));
  parent.add(place(mesh(new THREE.CylinderGeometry(0.035, 0.035, arm, 8), Mpole, { ink: 0.015 }), [x, h - 0.1, z + arm / 2], [Math.PI / 2, 0, 0]));
  parent.add(place(mesh(new THREE.ConeGeometry(0.32, 0.36, 12, 1, true), Mpole, { ink: 0.02 }), [x, h - 0.3, z + arm], [0, 0, 0]));
  parent.add(place(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), flat("#ffe3a6")), [x, h - 0.45, z + arm]));
  const g = place(glow("#ffb85c", 3.2, 0.85), [x, h - 0.5, z + arm]); parent.add(g);
  // light pool on the ground (soft decal)
  parent.add(place(new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), flat("#ffb45a", { opacity: 0.16, additive: true })), [x, 0.03, z + arm], [-Math.PI / 2, 0, 0]));
  return [x, h - 0.6, z + arm] as [number, number, number];
};
/** a townhouse facing +z: facade texture on the front, stepped gable or flat roof with cornice */
export const house = (parent: THREE.Object3D, x: number, z: number, w: number, h: number, d: number, col: string, seed: number, gable: boolean, rows: number, cols: number) => {
  const f = facadeTex(rows, cols, col, seed, 0.3, true), e = facadeGlow(rows, cols, seed, 0.3);
  const side = toon(new THREE.Color(col).offsetHSL(0, 0, -0.08).getStyle());
  const front = new THREE.MeshToonMaterial({ color: "#ffffff", map: f, emissive: "#ffffff", emissiveMap: e, emissiveIntensity: 0.9, gradientMap: (toon("#fff") as THREE.MeshToonMaterial).gradientMap });
  const m = place(mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, front, side] as unknown as THREE.Material, { ink: 0.035 }), [x, h / 2, z - d / 2]);
  parent.add(m);
  const Mc = toon(new THREE.Color(col).offsetHSL(0, -0.1, 0.12).getStyle());
  if (gable) {
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const sw = w * (1 - (i + 1) / (steps + 1)), sh = 0.75;
      parent.add(box(sw, sh, 0.5, i % 2 ? side : Mc, [x, h + sh / 2 + i * sh, z - 0.25], 0.03));
    }
    // pitched roof behind the gable
    const roof = new THREE.CylinderGeometry(0.01, w * 0.55, steps * 0.75, 4, 1);
    parent.add(place(mesh(roof, toon("#5b3a36"), { ink: 0.03 }), [x, h + steps * 0.375, z - d / 2], [0, Math.PI / 4, 0], [1, 1, (d / w) * 1.2]));
  } else {
    parent.add(box(w + 0.3, 0.35, d + 0.3, Mc, [x, h + 0.17, z - d / 2], 0.03));
  }
};
/** the vault door (round, faces +z). open 0..1 swings it on its right hinge toward +z */
export const vaultDoor = (parent: THREE.Object3D, p: [number, number, number], R = 1.35) => {
  const steel = toon("#9aa3b5"), dark = toon("#4a5163"), brass = toon("#d8b04a"), Mframe = toon("#6d7588");
  const frame = place(mesh(new THREE.TorusGeometry(R + 0.12, 0.2, 14, 48), Mframe, { ink: 0.03 }), [p[0], p[1], p[2] + 0.05]);
  parent.add(frame);
  // a dark opening behind the door
  parent.add(place(new THREE.Mesh(new THREE.CircleGeometry(R + 0.02, 48), toon("#20232e")), [p[0], p[1], p[2] - 0.02]));
  const hinge = place(new THREE.Group(), [p[0] + R + 0.05, p[1], p[2] + 0.12]);
  const door = place(new THREE.Group(), [-R - 0.05, 0, 0.2]);
  door.add(place(mesh(new THREE.CylinderGeometry(R, R, 0.45, 48), steel, { ink: 0.03 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  door.add(place(mesh(new THREE.CylinderGeometry(R * 0.78, R * 0.78, 0.08, 48), toon("#aeb6c7"), { ink: 0.015 }), [0, 0, 0.26], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; door.add(place(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 10), dark, { ink: 0.01 }), [Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, 0.25], [Math.PI / 2, 0, 0])); }
  // locking bolts on the edge (visible when open)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; door.add(place(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.35, 10), toon("#c9ced9"), { ink: 0.01 }), [Math.cos(a) * (R + 0.08), Math.sin(a) * (R + 0.08), 0], [0, 0, a + Math.PI / 2])); }
  const wheel = new THREE.Group(); wheel.position.set(0.0, 0, 0.36);
  wheel.add(mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 32), brass, { ink: 0.012 }));
  for (let i = 0; i < 3; i++) wheel.add(place(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.84, 8), brass, { ink: 0.01 }), [0, 0, 0], [0, 0, (i * Math.PI) / 3]));
  wheel.add(place(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 20), brass, { ink: 0.012 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  door.add(wheel);
  // combination dial (upper left)
  const dial = place(new THREE.Group(), [-0.6, 0.62, 0.32]);
  dial.add(place(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 32), toon("#2b2f3b"), { ink: 0.01 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  dial.add(place(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 32), toon("#e9e4d6")), [0, 0, 0.01], [Math.PI / 2, 0, 0]));
  door.add(dial);
  hinge.add(door);
  // hinge barrels
  for (const y of [-0.8, 0.8]) parent.add(place(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 14), Mframe, { ink: 0.015 }), [p[0] + R + 0.1, p[1] + y, p[2] + 0.2]));
  parent.add(hinge);
  return { set: (open: number, spin = 0) => { hinge.rotation.y = -open * 1.75; wheel.rotation.z = spin; dial.rotation.z = spin * 1.7; } };
};
/** a wall of safe-deposit boxes (faces +z, centred on p), `open` indexes are dark holes with the little door hanging open */
export const boxWall = (parent: THREE.Object3D, p: [number, number, number], cols: number, rows: number, cw: number, chh: number, open: Set<number>, ry = 0) => {
  const g = place(new THREE.Group(), p, [0, ry, 0]);
  const W = cols * cw, H = rows * chh;
  g.add(box(W + 0.24, H + 0.24, 0.5, toon("#7f889c"), [0, H / 2, -0.25], 0.03));
  const Mdoor = toon("#c3cad6"), Mhole = toon("#14161d"), Mkey = toon("#d2a84a");
  const dg = new THREE.BoxGeometry(cw * 0.9, chh * 0.86, 0.05), kg = new THREE.CylinderGeometry(0.025, 0.025, 0.04, 8);
  const closed: THREE.Matrix4[] = [], hung: THREE.Matrix4[] = [], keys: THREE.Matrix4[] = [], holes: THREE.Matrix4[] = [];
  const q = new THREE.Quaternion(), s1 = V(1, 1, 1);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, x = -W / 2 + cw * (c + 0.5), y = chh * (r + 0.5);
    if (open.has(i)) {
      holes.push(new THREE.Matrix4().compose(V(x, y, 0.005), q, s1));
      const a = -1.6 - hash(i) * 0.7;
      const m = new THREE.Matrix4().compose(V(x - cw * 0.45, y, 0.03), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), s1);
      hung.push(m.multiply(new THREE.Matrix4().makeTranslation(cw * 0.45, 0, 0)));
    } else {
      closed.push(new THREE.Matrix4().compose(V(x, y, 0.03), q, s1));
      keys.push(new THREE.Matrix4().compose(V(x + cw * 0.3, y, 0.06), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), s1));
    }
  }
  const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[]) => {
    if (!list.length) return;
    const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((x, i) => m.setMatrixAt(i, x));
    m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  inst(dg, Mdoor, closed); inst(dg, Mdoor, hung); inst(kg, Mkey, keys);
  inst(new THREE.BoxGeometry(cw * 0.9, chh * 0.86, 0.02), Mhole, holes);
  parent.add(g);
  return g;
};
export const diamond = (col = "#bfefff") => {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshToonMaterial({ color: col, emissive: col, emissiveIntensity: 0.35 }));
  m.scale.set(1, 0.8, 1);
  return m;
};
// ================= STREET =================
const buildStreet = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.add(skyDome([[0, "#0a0f2a"], [0.42, "#1b2552"], [0.5, "#3a3f78"], [0.58, "#141a3a"], [1, "#0d1124"]], 900));
  S.fog = new THREE.Fog("#1a2148", 30, 95);
  S.add(new THREE.HemisphereLight("#8fa2e6", "#2a2238", 1.5));
  sun(S, "#b9c8ff", 1.6, [-14, 26, 22], [0, -3, -2], 26);
  // moon
  const moon = place(new THREE.Mesh(new THREE.CircleGeometry(7, 40), flat("#f4f1e0", { fog: false })), [-90, 120, -300]);
  moon.lookAt(0, 0, 0); S.add(moon); S.add(place(glow("#9fb0ff", 70, 0.6), [-90, 120, -298]));
  // ground: road, sidewalks, curbs
  const W = 90;
  const road = place(mesh(new THREE.BoxGeometry(W, 0.4, 5.6), toon("#ffffff", { map: cobbleTex([22, 1.4], "#3b4156", 3) })), [0, -0.2, 0.2]);
  S.add(road);
  const Mside = toon("#ffffff", { map: stoneTex([30, 1], "#7d8193", "#5b5e6e") });
  S.add(place(mesh(new THREE.BoxGeometry(W, 0.55, 2.2), Mside), [0, -0.12, -3.7]));
  S.add(place(mesh(new THREE.BoxGeometry(W, 0.55, 2.4), Mside), [0, -0.12, 4.2]));
  // tram rails
  for (const z of [0.2, 1.4]) S.add(place(mesh(new THREE.BoxGeometry(W, 0.03, 0.08), toon("#9aa0b0")), [0, 0.01, z]));
  // the cut-away earth under the street (diorama), with the two basement levels at x -5..5
  const Mearth = toon("#ffffff", { map: strataTex() });
  const earth = (x0: number, x1: number, y0: number, y1: number, z0 = -16, z1 = 5.4) => S.add(place(mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), Mearth, { ink: 0.03 }), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]));
  earth(-45, -5.4, -11, -0.4); earth(5.4, 45, -11, -0.4); earth(-5.4, 5.4, -1.4, -0.4); earth(-5.4, 5.4, -5.6, -4.4); earth(-5.4, 5.4, -11, -9.0);
  earth(-5.4, 5.4, -9, -0.4, -16, -8.6);
  // grass/edge lip on the cut
  S.add(place(mesh(new THREE.BoxGeometry(W, 0.12, 0.2), toon("#3a3f52")), [0, -0.42, 5.4]));
  // level -1: service garage (concrete), crates, pipes
  const Mcon = toon("#ffffff", { map: concreteTex([4, 1], "#8c90a0") }), Mfloor1 = toon("#ffffff", { map: concreteTex([5, 3], "#6f7383") });
  S.add(place(mesh(new THREE.BoxGeometry(10.8, 0.05, 14), Mfloor1), [0, -4.38, -1.6]));
  S.add(place(mesh(new THREE.PlaneGeometry(10.8, 3), Mcon), [0, -2.9, -8.55]));
  for (let i = 0; i < 4; i++) S.add(box(0.9, 0.9, 0.9, toon("#b98a55"), [-3.8 + i * 0.55 + (i > 1 ? 1.2 : 0), -3.93 + (i === 1 ? 0.9 : 0), -6.8 + (i % 2) * 0.4], 0.02));
  S.add(place(mesh(new THREE.CylinderGeometry(0.12, 0.12, 10.8, 10), toon("#c9654a"), { ink: 0.015 }), [0, -1.75, -8.2], [0, 0, Math.PI / 2]));
  S.add(place(mesh(new THREE.CylinderGeometry(0.09, 0.09, 10.8, 10), toon("#5b8fc9"), { ink: 0.015 }), [0, -2.05, -8.25], [0, 0, Math.PI / 2]));
  S.add(place(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.3), flat("#e8f2ff")), [2.3, -1.48, -4]));
  point(S, "#cfe0ff", 14, [2.3, -2.0, -3.5], 10);
  // stairs from -1 down to -2 (right side)
  for (let i = 0; i < 7; i++) S.add(box(1.4, 0.18, 0.5, toon("#9da2b2"), [4.3, -4.5 - i * 0.18, -4.6 - i * 0.45], 0.012));
  // level -2: the vault (tiled floor, steel walls, the round door on the back wall, box walls on the sides)
  S.add(place(mesh(new THREE.BoxGeometry(10.8, 0.05, 14), toon("#ffffff", { map: tileFloorTex([6, 8]) })), [0, -8.98, -1.6]));
  S.add(place(mesh(new THREE.PlaneGeometry(10.8, 3.4), toon("#ffffff", { map: concreteTex([5, 1.5], "#a3a9b8") })), [0, -7.3, -8.55]));
  vaultDoor(S, [0, -7.25, -8.5], 1.3).set(0);
  boxWall(S, [-5.35, -8.95, -3.8], 8, 6, 0.42, 0.5, new Set(), Math.PI / 2);
  boxWall(S, [5.35, -8.95, -3.8], 8, 6, 0.42, 0.5, new Set(), -Math.PI / 2);
  S.add(place(new THREE.Mesh(new THREE.BoxGeometry(3, 0.08, 0.3), flat("#fff4d8")), [0, -5.65, -4.5]));
  point(S, "#ffe6b8", 22, [0, -6.0, -3.5], 12, false);
  // red sensor LEDs in the vault (alive)
  const leds: THREE.Mesh[] = [];
  for (const x of [-4.6, 4.6]) { const l = place(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), flat("#ff3d5a")), [x, -5.9, -8.3]); S.add(l); leds.push(l); S.add(box(0.4, 0.28, 0.2, toon("#e6e8ee"), [x, -5.9, -8.45], 0.012)); }
  // buildings on the far side of the street
  const D = 8;
  house(S, 0, -4.8, 12, 15, D, "#b8b4ae", 7, false, 7, 9);
  const sign = place(new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.1), new THREE.MeshBasicMaterial({ map: signTex("DIAMOND CENTER", "SCHUPSTRAAT · ANTWERPEN", "#101935", "#f2d27a"), fog: false })), [0, 4.2, -4.75]);
  S.add(sign); S.add(place(glow("#f2d27a", 9, 0.25), [0, 4.2, -4.5]));
  // canopy over the entrance
  S.add(box(4.2, 0.18, 1.4, toon("#2b3248"), [0, 3.0, -4.1], 0.02));
  const cols = ["#a8554a", "#c9b08a", "#7d8fa8", "#b7765a", "#d1c3a4", "#8a6a8f", "#9d4c42", "#c4a67a"];
  let xL = -6.2, k = 0;
  while (xL > -46) { const w = 4 + hash(k * 7) * 2.6, h = 8 + hash(k * 3) * 5; house(S, xL - w / 2 - 0.05, -4.8, w, h, D, cols[k % cols.length], 20 + k, hash(k * 11) > 0.35, Math.round(h / 2.6), Math.max(2, Math.round(w / 1.6))); xL -= w + 0.1; k++; }
  let xR = 6.2;
  while (xR < 46) { const w = 4 + hash(k * 7) * 2.6, h = 8 + hash(k * 3) * 5; house(S, xR + w / 2 + 0.05, -4.8, w, h, D, cols[k % cols.length], 20 + k, hash(k * 11) > 0.35, Math.round(h / 2.6), Math.max(2, Math.round(w / 1.6))); xR += w + 0.1; k++; }
  // street lamps (front sidewalk, arms over the road)
  const L1 = lamp(S, -14.5, 4.6, 4.4, -1.2), L2 = lamp(S, 3.5, 4.6, 4.4, -1.2), L3 = lamp(S, 14.5, 4.6, 4.4, -1.2);
  point(S, "#ffb35c", 34, L1, 11, true); point(S, "#ffb35c", 34, L2, 11, false); point(S, "#ffb35c", 26, L3, 11, false);
  // parked car silhouette (cartoon) and a bin
  const car = new THREE.Group();
  car.add(box(3.4, 0.7, 1.5, toon("#8c2f3a"), [0, 0.55, 0], 0.025));
  car.add(box(2.0, 0.6, 1.4, toon("#8c2f3a"), [-0.2, 1.15, 0], 0.025));
  car.add(box(1.85, 0.42, 1.42, toon("#9fd2ff", { emissive: "#2a3a66", ei: 0.4 }), [-0.2, 1.17, 0], 0));
  for (const [x, z] of [[-1.1, 0.72], [1.1, 0.72], [-1.1, -0.72], [1.1, -0.72]]) car.add(place(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 18), toon("#17181e"), { ink: 0.015 }), [x, 0.33, z], [Math.PI / 2, 0, 0]));
  S.add(place(car, [9.5, 0, 2.3]));
  S.add(place(mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.9, 14), toon("#3d6b4f"), { ink: 0.02 }), [-11, 0.6, -2.9]));
  // the thief with his bag
  const thief = new Card2D(THIEF2, S, 4, 1600, "#d3d8f4");
  const keys: CamKey[] = [
    [0.0, [-17, 4.2, 9.0], [-3, 2.2, -1], 38],
    [2.8, [-10.5, 2.2, 8.6], [-4.2, 1.3, 1.0], 34],
    [4.7, [-4.6, 1.55, 6.6], [-3.0, 1.35, 1.0], 30],
    [6.1, [1.0, -0.6, 17.5], [0.2, -2.8, 0], 40],
    [7.6, [0.6, -5.7, 12.5], [0, -6.9, -2], 38],
    [8.8, [0.2, -6.4, 9.8], [0, -7.0, -4], 34],
  ];
  return {
    scene: S,
    update: (t) => {
      // the thief: tiptoes along the road (0-4.3), stops, looks over his shoulder to us with a "shh" (3.9-5.3), slips off right
      const walk1 = ramp(t, 0, 4.3), x = mix(-10.5, -3.3, walk1);
      const stop = t > 4.3 && t < 5.4;
      const x2 = t > 5.4 ? x + (t - 5.4) * 1.7 : x;
      const lookBack = ease(ramp(t, 3.9, 4.4)) * (1 - ease(ramp(t, 5.2, 5.6)));
      const shh = ease(ramp(t, 4.2, 4.55)) * (1 - ease(ramp(t, 5.1, 5.4)));
      const c = camAt(o.keys ?? keys, t, o.drift ?? 0.03, 2), hc = thief.head[1], moving = !stop;
      thief.mesh.visible = thief.shadow.visible = !o.noCast;
      const sack: [number, number] = [150, 640];
      thief.set({
        x: x2, z: 1.1,
        fo: { mode: moving ? "stroll" : "stand", phase: t * 7, expr: lookBack > 0.5 ? "smug" : "stern", facing: lookBack > 0.5 ? 0 : 1, look: lookBack > 0.5 ? 0 : 0.7,
          blink: blinkAt(t, 1), tilt: moving ? 4 : 0,
          hands: [sack, shh > 0.3 ? [318, hc + 50] : null], items: ["grip", shh > 0.3 ? "point" : null] },
        extras: [{ k: "sack", at: sack }],
      });
      thief.face(c.p);
      const blink = Math.floor(t * 2) % 2 === 0;
      for (const l of leds) l.visible = blink;
      return c;
    },
  };
};

// ================= GUARD (Monday morning, the door is open) =================
const buildGuard = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#1d2030");
  S.add(new THREE.HemisphereLight("#d9e2ff", "#4a4a52", 1.2));
  const key = sun(S, "#fff1dc", 1.3, [3, 9, 8], [0, 1, -3], 9);
  key.shadow.mapSize.set(2048, 2048);
  // room: x -4..4, z -5..4, door on the back wall (z = -5)
  S.add(place(mesh(new THREE.BoxGeometry(8.4, 0.1, 10), toon("#ffffff", { map: tileFloorTex([5, 6]) })), [0, -0.05, -0.5]));
  const Mwall = toon("#ffffff", { map: concreteTex([4, 1.6], "#b3b8c6") });
  const back = new THREE.Shape(); back.moveTo(-4.2, 0); back.lineTo(4.2, 0); back.lineTo(4.2, 3.6); back.lineTo(-4.2, 3.6); back.lineTo(-4.2, 0);
  const hole = new THREE.Path(); hole.absarc(0, 1.55, 1.38, 0, Math.PI * 2, true); back.holes.push(hole);
  const bw = place(mesh(new THREE.ExtrudeGeometry(back, { depth: 0.6, bevelEnabled: false }), Mwall, { ink: 0.02 }), [0, 0, -5.6]);
  (bw.geometry as THREE.BufferGeometry).computeVertexNormals();
  S.add(bw);
  S.add(place(mesh(new THREE.BoxGeometry(8.4, 0.3, 10), toon("#8b92a3")), [0, 3.75, -0.5]));
  // the corridor behind the door: bright (morning lights on)
  S.add(place(mesh(new THREE.BoxGeometry(6, 0.1, 5), toon("#cfd3db")), [0, -0.05, -8.2]));
  S.add(place(mesh(new THREE.PlaneGeometry(6, 4), toon("#e9e4d6")), [0, 2, -10.6]));
  for (const s of [-1, 1]) S.add(place(mesh(new THREE.PlaneGeometry(5, 4), toon("#ddd8ca"), {}), [s * 2.6, 2, -8.2], [0, -s * Math.PI / 2, 0]));
  point(S, "#fff4dc", 30, [0, 3.0, -8.0], 9, false);
  S.add(place(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.3), flat("#ffffff")), [0, 3.5, -8.2]));
  const door = vaultDoor(S, [0, 1.55, -5.05], 1.28);
  // box walls (left and right): 109 of 189 open in the story; here the left wall nearly all open, the right half
  const openL = new Set<number>(), openR = new Set<number>();
  for (let i = 0; i < 90; i++) { if (hash(i * 3.1) < 0.82) openL.add(i); if (hash(i * 7.7) < 0.5) openR.add(i); }
  boxWall(S, [-4.0, 0.05, -1.2], 15, 6, 0.4, 0.52, openL, Math.PI / 2);
  boxWall(S, [4.0, 0.05, -1.2], 15, 6, 0.4, 0.52, openR, -Math.PI / 2);
  // mess on the floor: emptied box trays, papers, a few dropped diamonds, a bag of tools
  const Mtray = toon("#9aa3b5");
  for (let i = 0; i < 14; i++) {
    const x = (hash(i * 5) - 0.5) * 6.4, z = -3.8 + hash(i * 9) * 6.2;
    if (Math.abs(x) < 1.0 && z < -1.5) continue;
    S.add(box(0.34, 0.12, 0.5, Mtray, [x, 0.06, z], 0.012, [0, hash(i) * 3, hash(i * 2) > 0.7 ? 1.2 : 0]));
  }
  for (let i = 0; i < 22; i++) { const x = (hash(i * 13) - 0.5) * 7, z = -3.6 + hash(i * 17) * 6.5; S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.36), toon("#f2efe6", { side: THREE.DoubleSide })), [x, 0.012 + i * 0.0004, z], [-Math.PI / 2, 0, hash(i) * 3])); }
  for (let i = 0; i < 6; i++) { const d = diamond(); d.position.set((hash(i * 23) - 0.5) * 4, 0.05, -1 + hash(i * 29) * 3); d.rotation.set(0.3, hash(i) * 3, 0); S.add(d); }
  // ceiling lights (morning, on)
  for (const z of [-3, 0.5]) S.add(place(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.3), flat("#fffbea")), [0, 3.58, z]));
  point(S, "#fff3d6", 24, [0, 3.2, -1.2], 10, false);
  // the guard in the doorway, flashlight in hand, coffee left
  const guard = new Card2D(GUARD2, S, 5, 2400);
  // the coffee cup he drops (3D once it leaves his hand)
  const cup = new THREE.Group();
  cup.add(place(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.13, 14), toon("#f3efe4"), { ink: 0.008 }), [0, 0, 0]));
  cup.add(place(mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.035, 14), toon("#8a5a3a")), [0, 0.05, 0]));
  S.add(cup);
  const keys: CamKey[] = [
    [17.6, [0.4, 1.45, 3.6], [0, 1.45, -5], 44],
    [19.9, [0.1, 1.45, 0.2], [0, 1.4, -5.2], 34],
    [20.3, [0.08, 1.42, -1.4], [0, 1.4, -5.2], 34],
    [21.4, [0.05, 1.42, -1.5], [0, 1.4, -5.2], 34],
    [22.5, [1.6, 1.7, 0.6], [-4, 1.4, -1.6], 46],
    [23.4, [1.8, 1.75, 0.4], [-4, 1.35, -1.4], 44],
  ];
  return {
    scene: S,
    update: (t) => {
      door.set(0.9, 0.4);
      // walks in with his coffee (17.7-19.6), freezes on "open" (20.11): the jump, the cup flies, then stares at the boxes
      const walkIn = ramp(t, 17.6, 19.5);
      const shock = easeBack(ramp(t, 19.95, 20.3));
      const jump = Math.max(0, Math.sin(clamp((t - 20.0) / 0.4) * Math.PI)) * 0.25;
      const turn = ease(ramp(t, 21.6, 22.4));
      const c = camAt(o.keys ?? keys, t, 0.012, 5), hc = guard.head[1], up = shock > 0.05;
      const gz = mix(-7.4, -4.7, easeOut(walkIn));
      guard.set({
        x: 0.05, z: gz, y: jump,
        fo: { mode: t < 19.5 ? "stroll" : "stand", phase: t * 7, expr: t > 19.95 ? "shock" : "neutral", blink: t < 19.9 ? blinkAt(t, 2) : 0,
          facing: turn > 0.5 ? -1 : 0, look: -turn, tilt: -shock * 3,
          hands: up ? [[mix(170, 120, shock), mix(560, hc - 20, shock)], [mix(430, 480, shock), mix(560, hc - 20, shock)]] : [[170, 560], null],
          items: up ? ["fist", "fist"] : ["grip", null] },
        extras: t < 20.0 ? [{ k: "cup", at: [170, 548] }] : [],
      });
      guard.face(c.p);
      // the cup: flies up out of his hand on the jump and lands on the floor
      const ft = t - 20.0;
      cup.visible = ft > 0;
      if (ft > 0) {
        const k = Math.min(ft, 0.75);
        cup.position.set(0.05 - 0.28 - k * 0.9, 1.0 + 2.6 * k - 4.9 * k * k + jump, gz + 0.2 + k * 0.6);
        if (ft > 0.75) cup.position.y = 0.06;
        cup.rotation.set(Math.min(ft, 0.75) * 9, 0, ft > 0.75 ? Math.PI / 2 : Math.min(ft, 0.75) * 6);
      }
      return o.cue?.ownCam ? c : camAt(keys, t, 0.012, 5); // ownCam: the thumbnail's camera (the episode keeps its keys)
    },
  };
};

// ================= SPRAY (the heat/motion sensor and the hairspray) =================
const buildSpray = (): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#0e1222");
  S.fog = new THREE.Fog("#0e1222", 10, 26);
  S.add(new THREE.HemisphereLight("#7d8fd6", "#221c2e", 1.0));
  sun(S, "#9fb2ff", 0.8, [-4, 8, 6], [0, 1, -2], 8);
  // corridor in front of the vault: floor, back wall with the vault door far right, sensor high on the wall
  S.add(place(mesh(new THREE.BoxGeometry(14, 0.1, 8), toon("#ffffff", { map: tileFloorTex([7, 4]) })), [0, -0.05, 0]));
  S.add(place(mesh(new THREE.BoxGeometry(14, 4, 0.3), toon("#ffffff", { map: concreteTex([6, 1.7], "#8d93a6") }), { ink: 0.02 }), [0, 2, -3]));
  S.add(place(mesh(new THREE.BoxGeometry(0.3, 4, 8), toon("#ffffff", { map: concreteTex([3, 1.7], "#7f8599") }), { ink: 0.02 }), [-6, 2, 0]));
  vaultDoor(S, [4.0, 1.5, -2.85], 1.25).set(0);
  // the sensor box (high on the wall), red lens, detection cone
  const sensor = new THREE.Group(); sensor.position.set(-0.6, 2.3, -2.75);
  sensor.add(box(0.62, 0.42, 0.34, toon("#e9ebf1"), [0, 0, 0.17], 0.02));
  sensor.add(place(mesh(new THREE.SphereGeometry(0.13, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon("#3a0d18", { emissive: "#ff2a4a", ei: 0.6 }), { ink: 0.01 }), [0, -0.06, 0.34], [Math.PI / 2, 0, 0]));
  const led = place(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), flat("#ff3355")), [0.22, 0.13, 0.35]); sensor.add(led);
  const lensGlow = place(glow("#ff2a4a", 0.9, 0.9), [0, -0.06, 0.45]); sensor.add(lensGlow);
  const coneMat = new THREE.MeshBasicMaterial({ color: "#ff3355", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const cone = place(new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.6, 32, 1, true), coneMat), [0, -1.9, 1.3], [-0.6, 0, 0]);
  sensor.add(cone);
  const fogDisc = place(new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: "#b9bfd2", transparent: true, opacity: 0 })), [0, -0.06, 0.48]);
  sensor.add(fogDisc);
  S.add(sensor);
  S.add(place(mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.0, 6), toon("#3a3f52")), [-0.6, 3.5, -2.82]));
  // a little warning plaque
  S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.34), new THREE.MeshBasicMaterial({ map: signTex("HEAT · MOTION", "SENSOR 04", "#1a1f33", "#ff6b7d", 768, 200) })), [0.75, 2.3, -2.84]));
  // dim night light + the thieves' torch (warm) on the floor
  point(S, "#ffc98a", 10, [-2.2, 0.6, 1.2], 7, false);
  const torch = place(glow("#ffcf8a", 2.4, 0.5), [-2.2, 0.25, 1.2]); S.add(torch);
  S.add(place(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), toon("#2a2d36"), { ink: 0.01 }), [-2.2, 0.06, 1.2], [0, 0, Math.PI / 2]));
  // mist puffs
  const puffs: THREE.Sprite[] = [];
  for (let i = 0; i < 26; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex(), color: "#c9cee0", transparent: true, opacity: 0, depthWrite: false, fog: false }));
    S.add(s); puffs.push(s);
  }
  // the thief (and his partner, waiting at the back)
  const thief = new Card2D(THIEF2, S, 4, 2000, "#d6daf2");
  const buddy = new Card2D(THIEF2B, S, 7, 1400, "#c9cdea");
  const keys: CamKey[] = [
    [30.9, [-4.6, 1.25, 0.6], [0.6, 1.2, -1.8], 42],
    [33.6, [-4.2, 1.35, -0.9], [-0.5, 1.6, -2.2], 40],
    [35.0, [-3.9, 1.35, -1.3], [-0.75, 1.5, -2.3], 38],
    [36.0, [-3.5, 1.4, -1.45], [-0.75, 1.6, -2.35], 37],
    [36.8, [-3.4, 1.42, -1.5], [-0.75, 1.62, -2.35], 36],
  ];
  return {
    scene: S,
    update: (t) => {
      const inn = ramp(t, 31.0, 33.4);
      const reach = ease(ramp(t, 33.7, 34.6));
      const spray = ramp(t, 35.1, 36.4);
      const spraying = t > 35.1 && t < 36.4;
      const c = camAt(keys, t, 0.015, 7), hc = thief.head[1];
      const hand: [number, number] = [mix(170, 150, reach), mix(560, hc - 150, reach)], ang = -0.55 * reach;
      thief.set({
        x: mix(2.8, -0.7, inn), z: mix(-1.5, -1.85, inn), y: reach * 0.04,
        fo: { mode: t < 33.4 ? "stroll" : "stand", phase: t * 7, expr: spraying ? "stern" : t > 36.4 ? "smug" : "stern", facing: reach > 0.3 ? -1 : 0,
          look: -0.5 * reach, lookY: -0.9 * reach, blink: blinkAt(t, 3), headTilt: -6 * reach,
          hands: [hand, null], items: ["grip", null] },
        extras: reach > 0.05 ? [{ k: "spray", at: hand, ang }] : [],
      });
      buddy.set({ x: 2.7, z: -1.0, fo: { mode: "stand", expr: "nervous", facing: -1, look: -0.8, blink: blinkAt(t, 5) } });
      thief.face(c.p); buddy.face(c.p);
      // the sensor: armed (cone + blinking LED) until the mist covers the lens
      const blind = clamp((t - 35.4) / 0.8);
      coneMat.opacity = 0.12 * (1 - blind) * (0.85 + 0.15 * Math.sin(t * 9));
      lensGlow.material.opacity = 0.9 * (1 - blind);
      led.visible = blind > 0.9 ? true : Math.floor(t * 2.5) % 2 === 0;
      (led.material as THREE.MeshBasicMaterial).color.set(blind > 0.9 ? "#3aff8a" : "#ff3355");
      (fogDisc.material as THREE.MeshBasicMaterial).opacity = 0.7 * blind;
      // mist: puffs leave the nozzle toward the lens, grow and drift
      const noz = thief.cardToWorld([hand[0] + 90 * Math.sin(ang), hand[1] - 90 * Math.cos(ang)]);
      const lens = sensor.localToWorld(V(0, -0.06, 0.4));
      puffs.forEach((s, i) => {
        const born = 35.1 + i * 0.05, age = t - born;
        if (age < 0 || spray <= 0) { (s.material as THREE.SpriteMaterial).opacity = 0; return; }
        const k = clamp(age / 0.6);
        s.position.copy(noz).lerp(lens, easeOut(k)).add(V((hash(i) - 0.5) * 0.3 * k, (hash(i * 3) - 0.3) * 0.25 * k + age * 0.05, (hash(i * 5) - 0.5) * 0.2 * k));
        s.scale.setScalar(0.1 + k * 0.32 + age * 0.08);
        (s.material as THREE.SpriteMaterial).opacity = Math.max(0, 0.32 * (1 - clamp((age - 0.8) / 1.4)));
      });
      return c;
    },
  };
};

// ================= WOODS (the trash bags and the half-eaten sandwich) =================
export const sandwich = () => {
  // top view outline with two bites taken out of the right end, extruded as stacked layers
  const shape = (inset = 0) => {
    const s = new THREE.Shape(), L = 0.34 - inset, Wd = 0.12 - inset;
    s.moveTo(-L, -Wd); s.lineTo(L - 0.06, -Wd);
    s.absarc(L - 0.03, -Wd + 0.05, 0.07, -Math.PI / 2, Math.PI * 0.75, true); // bite 1
    s.absarc(L - 0.05, Wd - 0.05, 0.075, -Math.PI * 0.75, Math.PI / 2, true);  // bite 2
    s.lineTo(-L, Wd); s.absarc(-L, 0, Wd, Math.PI / 2, -Math.PI / 2, false);
    return s;
  };
  const g = new THREE.Group();
  const layer = (y: number, h: number, mat: THREE.Material, inset: number, bevel: number, ink = 0.006) => {
    const geo = new THREE.ExtrudeGeometry(shape(inset), { depth: h, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, y, 0); geo.computeVertexNormals();
    g.add(mesh(geo, mat, { ink }));
  };
  layer(0.0, 0.03, toon("#d9a45e"), 0, 0.012);           // bottom bread
  layer(0.035, 0.012, toon("#7cbf4a"), -0.012, 0.0);     // lettuce (overhangs)
  layer(0.05, 0.016, toon("#c4443e"), 0.004, 0.0);       // salami
  layer(0.07, 0.01, toon("#f2c94c"), 0.01, 0.0);         // cheese
  layer(0.085, 0.045, toon("#e0aa5f"), 0, 0.02);         // top bread
  // sesame + crust stripes
  for (let i = 0; i < 9; i++) g.add(place(new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), toon("#fbefd2")), [-0.25 + i * 0.05, 0.155, (hash(i) - 0.5) * 0.12], [0, 0, 0], [1.4, 0.6, 1]));
  return g;
};
const buildWoods = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.add(skyDome([[0, "#5b86c9"], [0.45, "#a9c6e8"], [0.52, "#f3dcb0"], [1, "#6c7a4a"]]));
  S.fog = new THREE.Fog("#c6d3c9", 14, 60);
  S.add(new THREE.HemisphereLight("#dbe8ff", "#5a6a3a", 1.3));
  sun(S, "#fff0d0", 2.2, [6, 12, 7], [0, 0, 0], 10);
  S.add(place(mesh(new THREE.CircleGeometry(60, 48), toon("#ffffff", { map: grassTex([30, 30]) })), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  // trees
  const Mbark = toon("#7a5232"), greens = ["#3f7a3a", "#4e8a40", "#356b33"];
  const tree = (x: number, z: number, s: number, i: number) => {
    const g = place(new THREE.Group(), [x, 0, z], [0, hash(i) * 3, 0], s);
    g.add(place(mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.6, 8), Mbark, { ink: 0.02 }), [0, 0.8, 0]));
    if (hash(i * 7) > 0.45) for (let k = 0; k < 3; k++) g.add(place(mesh(new THREE.ConeGeometry(1.1 - k * 0.25, 1.4, 9), toon(greens[(i + k) % 3]), { ink: 0.025 }), [0, 1.6 + k * 0.75, 0]));
    else { g.add(place(mesh(new THREE.IcosahedronGeometry(1.1, 1), toon(greens[i % 3]), { ink: 0.025 }), [0, 2.3, 0])); g.add(place(mesh(new THREE.IcosahedronGeometry(0.7, 1), toon(greens[(i + 1) % 3]), { ink: 0.02 }), [0.6, 2.8, 0.2])); }
    S.add(g);
  };
  let n = 0;
  for (let i = 0; i < 70; i++) { const a = hash(i * 3) * Math.PI * 2, r = 4.5 + hash(i * 5) * 22; const x = Math.cos(a) * r, z = Math.sin(a) * r - 3; if (z > 2.5 && Math.abs(x) < 7) continue; tree(x, z, 0.9 + hash(i) * 0.7, n++); }
  // bushes
  for (let i = 0; i < 18; i++) { const x = (hash(i * 31) - 0.5) * 14, z = -2 - hash(i * 37) * 8; S.add(place(mesh(new THREE.IcosahedronGeometry(0.5, 1), toon(greens[i % 3]), { ink: 0.02 }), [x, 0.3, z], [0, 0, 0], [1.3, 0.8, 1])); }
  // a far motorway barrier hint
  S.add(box(40, 0.4, 0.15, toon("#c9ccd4"), [0, 0.6, -14], 0.02)); for (let i = -10; i < 10; i++) S.add(box(0.1, 0.6, 0.1, toon("#8f93a0"), [i * 2, 0.3, -14], 0.01));
  // the trash bags (torn), papers, tapes, envelopes, the sandwich
  const Mbag = toon("#2b2e36");
  const bag = (x: number, z: number, s: number, r: number) => {
    const g = place(new THREE.Group(), [x, 0, z], [0, r, 0], s);
    g.add(place(mesh(new THREE.SphereGeometry(0.45, 18, 14), Mbag, { ink: 0.02 }), [0, 0.32, 0], [0, 0, 0.2], [1.2, 0.75, 1]));
    g.add(place(mesh(new THREE.ConeGeometry(0.12, 0.25, 8), Mbag, { ink: 0.015 }), [-0.45, 0.45, 0], [0, 0, 1.1]));
    S.add(g);
  };
  bag(-1.5, -0.9, 1, 0.4); bag(0.5, -1.9, 0.85, 2.0); bag(-2.3, -2.0, 0.9, 1.0);
  for (let i = 0; i < 26; i++) {
    const x = -1.6 + hash(i * 11) * 3.2, z = -1.2 + hash(i * 13) * 2.4;
    if (Math.hypot(x - 0.55, z - 0.45) < 0.45) continue;
    const kind = i % 4;
    if (kind === 0) S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), toon("#f4f0e4", { side: THREE.DoubleSide })), [x, 0.012, z], [-Math.PI / 2, 0, hash(i) * 3]));
    else if (kind === 1) S.add(box(0.19, 0.025, 0.11, toon("#1d1f26"), [x, 0.015, z], 0.006, [0, hash(i) * 3, 0])); // video tape
    else if (kind === 2) S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.15), toon("#e8d8b0", { side: THREE.DoubleSide })), [x, 0.014, z], [-Math.PI / 2, 0, hash(i) * 3])); // envelope
    else { const d = diamond("#d9f6ff"); d.position.set(x, 0.04, z); d.scale.setScalar(0.6); S.add(d); }
  }
  const sw = sandwich(); place(sw, [0.55, 0.01, 0.45], [0, -0.5, 0], 1); S.add(sw);
  const swGlow = place(glow("#fff2b8", 0.9, 0), [0.55, 0.12, 0.45]); S.add(swGlow);
  // the police officer, kneeling with a magnifying glass
  const cop = new Card2D(COP2, S, 6, 2400);
  const keys: CamKey[] = [
    [36.5, [3.8, 2.4, 5.2], [-0.2, 0.7, -0.6], 40],
    [38.1, [2.6, 1.5, 3.6], [0.25, 0.65, -0.2], 36],
    [39.2, [1.9, 0.75, 2.1], [0.45, 0.4, 0.15], 34],
    [40.2, [1.7, 0.52, 1.8], [0.4, 0.42, 0.05], 33],
    [41.2, [1.65, 0.5, 1.75], [0.4, 0.42, 0.05], 32],
  ];
  if (o.dump) {
    // night before: the car with an open boot, Speedy throws the last bag, looks around
    cop.mesh.visible = cop.shadow.visible = false; swGlow.visible = false; sw.visible = false;
    S.background = new THREE.Color("#1a2340");
    const car = place(new THREE.Group(), [3.0, 0, -1.4], [0, -0.5, 0]);
    car.add(box(3.4, 0.7, 1.5, toon("#3d4f6e"), [0, 0.55, 0], 0.025));
    car.add(box(2.0, 0.6, 1.4, toon("#3d4f6e"), [0.2, 1.15, 0], 0.025));
    car.add(box(1.85, 0.42, 1.42, toon("#9fd2ff", { emissive: "#2a3a66", ei: 0.4 }), [0.2, 1.17, 0], 0));
    car.add(place(box(0.9, 0.08, 1.4, toon("#3d4f6e"), [0, 0, 0], 0.02), [-1.9, 1.2, 0], [0, 0, -1.1]));
    for (const [x, z] of [[-1.1, 0.72], [1.1, 0.72], [-1.1, -0.72], [1.1, -0.72]]) car.add(place(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 18), toon("#17181e"), { ink: 0.015 }), [x, 0.33, z], [Math.PI / 2, 0, 0]));
    for (const x of [1.72]) for (const z of [-0.45, 0.45]) car.add(place(glow("#ffe9b0", 1.2, 0.8), [x, 0.6, z]));
    S.add(car);
    const speedy = new Card2D(THIEF2B, S, 7, 2000, "#dfe4ff");
    const fly = new THREE.Group();
    fly.add(place(mesh(new THREE.SphereGeometry(0.45, 18, 14), Mbag, { ink: 0.02 }), [0, 0.32, 0], [0, 0, 0.2], [1.2, 0.75, 1]));
    fly.scale.setScalar(0.8); S.add(fly);
    const keys2: CamKey[] = o.keys ?? [[0, [4.5, 1.8, 5], [0.5, 0.8, -1], 40]];
    const th = o.cue?.throw ?? 1;
    return {
      scene: S,
      update: (t) => {
        const c = camAt(o.keys ?? keys2, t, 0.012, 9), hc = speedy.head[1];
        const wind = ease(ramp(t, th - 0.6, th)), k = clamp((t - th) / 0.55);
        const look = Math.sin(t * 2.6) * (t > th + 0.6 ? 1 : 0.3);
        speedy.set({ x: 1.3, z: -0.5, fo: { mode: "stand", expr: "nervous", facing: t > th + 0.6 ? (look > 0 ? 1 : -1) : -1, look: t > th + 0.6 ? look : -0.6, blink: blinkAt(t, 5), tilt: -6 * wind,
          hands: t < th ? [wind > 0.05 ? [mix(200, 120, wind), mix(520, hc - 40, wind)] : null, [mix(450, 330, wind), mix(600, hc - 40, wind)]] : [null, null], items: t < th ? [wind > 0.05 ? "grip" : null, "grip"] : [null, null] } });
        speedy.face(c.p);
        const hw = speedy.cardToWorld([mix(470, 240, wind), mix(640, 480, wind)]);
        if (t < th) { fly.position.copy(hw).add(V(0, -0.35, 0)); fly.rotation.set(0, 0, 0); }
        else { fly.position.set(mix(hw.x, -0.6, k), Math.max(0, mix(hw.y - 0.35, 0, k) + 1.6 * Math.sin(k * Math.PI)), mix(hw.z, -0.4, k)); fly.rotation.set(k * 3, 0, k * 2); }
        return c;
      },
    };
  }
  return {
    scene: S,
    update: (t) => {
      // the officer kneels by the bags (36.6-37.7), on "caught" (37.72) the double take, then leans in with the glass to the sandwich
      const take = easeBack(ramp(t, 37.6, 37.95));
      const lean = ease(ramp(t, 38.4, 39.4));
      const c = camAt(o.keys ?? keys, t, 0.01, 9), hc = cop.head[1];
      const hand: [number, number] = [mix(420, 455, lean), mix(600, 640, lean)];
      // kneeling in the grass: the card stands low, the ground hides his legs
      cop.set({
        x: 0.2, z: -0.25, y: -0.62,
        fo: { mode: "stand", expr: t > 37.6 ? (lean > 0.5 ? "stern" : "shock") : "neutral", lookY: 0.9 * lean, look: 0.3 * lean, facing: lean > 0.5 ? 1 : 0,
          blink: blinkAt(t, 4), tilt: 5 * lean, headTilt: 4 * lean - 3 * take,
          hands: [take > 0.2 && lean < 0.5 ? [150, hc + 20] : null, hand], items: [take > 0.2 && lean < 0.5 ? "point" : null, "grip"] },
        extras: [{ k: "glass", at: hand, ang: 0.25 }],
      });
      cop.face(c.p);
      swGlow.material.opacity = 0.35 * ease(ramp(t, 39.4, 39.9));
      return c;
    },
  };
};

/** a scene used again later with its own clock: global time = remap[0] + (t - remap[1]) */
const remapped = (b: (o: SceneOpt) => Built) => (o: SceneOpt = {}): Built => {
  const B = b(o);
  if (!o.remap) return B;
  const [g0, from] = o.remap;
  return { scene: B.scene, update: (t) => B.update(g0 + (t - from)) };
};
export const BUILD: Record<SceneId, (o?: SceneOpt) => Built> = { street: buildStreet, guard: remapped(buildGuard), spray: remapped(buildSpray), woods: remapped(buildWoods) };
