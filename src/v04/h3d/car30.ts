// Toonprint · 002 · a late-1930s sedan, built in code: glossy clear-coated paint, chrome, whitewall tyres, bullet headlights.
// Front is +x, the car stands on y = 0, driver on the left (-z). Optional cabin interior for POV shots (eye at userData.eye).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const PAINTS = new Map<string, THREE.MeshPhysicalMaterial>();
/** clear-coated paint; FrontSide so a camera inside the cabin sees out (the open fender shells use the double-sided twin) */
const paint = (col: string, two = false) => {
  const k = col + (two ? "|2" : "");
  let m = PAINTS.get(k);
  if (!m) { m = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.34, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.07, side: two ? THREE.DoubleSide : THREE.FrontSide }); PAINTS.set(k, m); }
  return m;
};
let M: Record<string, THREE.Material> | null = null;
const mats = () => M ??= {
  chrome: new THREE.MeshStandardMaterial({ color: "#eef0f2", metalness: 1, roughness: 0.16 }),
  rubber: new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.92 }),
  white: new THREE.MeshStandardMaterial({ color: "#f1eee6", roughness: 0.6 }),
  glass: new THREE.MeshPhysicalMaterial({ color: "#2a3a46", roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.42, depthWrite: false }),
  slat: new THREE.MeshStandardMaterial({ color: "#1c1e22", roughness: 0.5 }),
  board: new THREE.MeshStandardMaterial({ color: "#26262a", roughness: 0.8 }),
  dash: new THREE.MeshStandardMaterial({ color: "#5a3a26", roughness: 0.45 }),
  cloth: new THREE.MeshStandardMaterial({ color: "#8c8274", roughness: 0.95, side: THREE.DoubleSide }),
  lensOff: new THREE.MeshStandardMaterial({ color: "#f4f1e4", roughness: 0.1, emissive: "#2a2820" }),
  lensOn: new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#ffe2a0", emissiveIntensity: 4 }),
  tailOn: new THREE.MeshStandardMaterial({ color: "#ff5040", emissive: "#ff2010", emissiveIntensity: 3 }),
  tailOff: new THREE.MeshStandardMaterial({ color: "#7a1a14", roughness: 0.3 }),
  gauge: new THREE.MeshStandardMaterial({ color: "#efe6cc", emissive: "#3a3222", roughness: 0.3 }),
};
const rb = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0], s?: [number, number, number]) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); if (s) m.scale.set(...s);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
const dome = () => new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);

export type CarOpt = { lit?: number; interior?: boolean; glow?: (col: string, op: number) => THREE.SpriteMaterial };
export const car30 = (col: string, o: CarOpt = {}) => {
  const g = new THREE.Group(), P = paint(col), P2 = paint(col, true), m = mats();
  // wheels: tyre, whitewall, chrome hub
  for (const [x, z] of [[1.42, 0.76], [1.42, -0.76], [-1.48, 0.76], [-1.48, -0.76]]) {
    put(g, new THREE.CylinderGeometry(0.37, 0.37, 0.22, 28), m.rubber, [x, 0.37, z], [Math.PI / 2, 0, 0]);
    put(g, new THREE.CylinderGeometry(0.28, 0.28, 0.226, 28), m.white, [x, 0.37, z], [Math.PI / 2, 0, 0]);
    put(g, new THREE.CylinderGeometry(0.16, 0.16, 0.232, 20), m.chrome, [x, 0.37, z], [Math.PI / 2, 0, 0]);
  }
  // fenders: teardrop shells over the wheels, sweeping into the running boards
  for (const z of [0.75, -0.75]) {
    put(g, dome(), P2, [1.4, 0.4, z], [0, 0, 0], [0.98, 0.55, 0.27]);
    put(g, dome(), P2, [0.55, 0.4, z * 1.03], [0, 0, 0], [0.62, 0.27, 0.23]);
    put(g, dome(), P2, [-1.47, 0.4, z], [0, 0, 0], [0.86, 0.58, 0.28]);
    put(g, rb(1.5, 0.06, 0.24, 0.025), m.board, [-0.2, 0.45, z * 1.12]);
  }
  // body, hood, grille, cabin, fastback
  put(g, rb(4.0, 0.55, 1.36, 0.2), P, [-0.08, 0.8, 0]);
  put(g, rb(1.6, 0.44, 1.04, 0.2), P, [1.3, 1.1, 0], [0, 0, -0.06]);
  put(g, rb(0.2, 0.66, 0.6, 0.09), m.chrome, [2.1, 0.96, 0]);
  for (let i = 0; i < 7; i++) put(g, new THREE.BoxGeometry(0.03, 0.5, 0.025), m.slat, [2.205, 0.96, -0.24 + i * 0.08]);
  put(g, rb(2.3, 0.95, 1.46, 0.32), P, [-0.55, 1.42, 0]);
  put(g, rb(1.15, 0.8, 1.38, 0.34), P, [-1.72, 1.05, 0], [0, 0, 0.5]);
  // glass
  for (const z of [0.736, -0.736]) {
    put(g, rb(0.86, 0.42, 0.02, 0.06), m.glass, [-0.12, 1.56, z]);
    put(g, rb(0.78, 0.4, 0.02, 0.06), m.glass, [-1.02, 1.56, z]);
  }
  put(g, rb(0.02, 0.44, 1.22, 0.06), m.glass, [0.63, 1.55, 0], [0, 0, 0.34]);
  put(g, rb(0.02, 0.3, 0.86, 0.06), m.glass, [-1.73, 1.55, 0], [0, 0, -0.55]);
  // bullet headlights, bumpers, tail lights
  for (const z of [0.58, -0.58]) {
    put(g, new THREE.SphereGeometry(0.17, 20, 14), m.chrome, [1.93, 1.06, z], [0, 0, 0], [1.3, 1, 1]);
    put(g, new THREE.CircleGeometry(0.135, 20), o.lit ? m.lensOn : m.lensOff, [2.155, 1.06, z], [0, Math.PI / 2, 0]);
    put(g, new THREE.SphereGeometry(0.07, 12, 8), o.lit ? m.tailOn : m.tailOff, [-2.18, 0.98, z * 1.05]);
    if (o.lit && o.glow) {
      const h = new THREE.Sprite(o.glow("#ffe2a6", 0.9)); h.scale.setScalar(2.4); h.position.set(2.35, 1.06, z); g.add(h);
      const tl = new THREE.Sprite(o.glow("#ff4a3a", 0.75)); tl.scale.setScalar(1.1); tl.position.set(-2.3, 0.98, z); g.add(tl);
    }
  }
  put(g, rb(0.12, 0.13, 1.8, 0.05), m.chrome, [2.33, 0.5, 0]);
  put(g, rb(0.12, 0.13, 1.8, 0.05), m.chrome, [-2.36, 0.52, 0]);
  // interior for POV: dashboard, gauges, steering wheel, roof lining, door cards, A-pillars
  if (o.interior) {
    put(g, rb(0.32, 0.24, 1.34, 0.06), m.dash, [0.42, 1.1, 0]);
    for (const z of [-0.47, -0.3]) put(g, new THREE.CircleGeometry(0.045, 18), m.gauge, [0.255, 1.14, z], [0, -Math.PI / 2, 0]);
    put(g, new THREE.TorusGeometry(0.2, 0.018, 8, 32), m.slat, [0.05, 1.2, -0.38], [0, Math.PI / 2, 0.35]);
    put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.42, 8), m.slat, [0.22, 1.14, -0.38], [0, 0, 1.2]);
    put(g, new THREE.BoxGeometry(2.0, 0.03, 1.32), m.cloth, [-0.55, 1.86, 0]);
    for (const z of [0.69, -0.69]) {
      put(g, new THREE.BoxGeometry(2.2, 0.45, 0.03), m.cloth, [-0.5, 1.12, z]);
      put(g, new THREE.BoxGeometry(0.05, 0.5, 0.06), P, [0.63, 1.58, z * 0.92], [0, 0, 0.34]);
    }
    g.userData.eye = new THREE.Vector3(-0.32, 1.47, -0.38);
  }
  return g;
};
