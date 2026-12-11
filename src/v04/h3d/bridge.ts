// Toonprint · 002 · the 1940 Tacoma Narrows Bridge in 3D, in metres.
// Real proportions: main span 853 m, side spans 335 m, road 61 m above the water, deck 12 m wide, solid plate girders 2.4 m deep.
// The deck is driven by two mode shapes measured on the real bridge:
//   gallop  vertical standing waves (alternate halves rise and fall, ~4.5 s period)
//   twist   the one-node torsional mode of Nov 7: the centre line at midspan stays still, the halves twist in opposite
//           directions, 12 cycles a minute (0.2 Hz), amplitude growing until the suspenders fail.
// Cables follow the deck edges (the suspenders don't stretch), suspenders and lamp posts follow the girders, cars ride the road.
import * as THREE from "three";
import { mesh, place, clamp, ease, easeOut, ramp, hash, camAt, CamKey, tex } from "../../v03/h3d/kit";
import { Built, SceneOpt } from "../../v03/h3d/scenes";
import { car30 } from "./car30";
import { Cast, CastRig } from "./people";

/** a camera bolted to a car: local positions (car frame, front = +x) eased from a to b between scene times t0 and t1 */
export type RigKey = [[number, number, number], [number, number, number], number];
export type Rig = { car: number; a: RigKey; b: RigKey; t0: number; t1: number; roll?: number };
/** scene options: keyframed camera (keys) or a car rig, handheld shake (fraction of the look distance), lens blur (cInf) */
export type BridgeOpt = SceneOpt & { rig?: Rig; shake?: number; dof?: number; cast?: Cast };

/* ───────────── light: physical materials + moods (key sun from the side, cool sky fill, rim, glow + haze) ───────────── */
const SMATS = new Map<string, THREE.MeshStandardMaterial>();
/** rim colour × strength, shared by every rimmed material; set per mood when a scene is built */
const RIM = { value: new THREE.Color(0, 0, 0) };
const addRim = (m: THREE.MeshStandardMaterial) => {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = RIM;
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uRim;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float fr = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float side = 1.0 - abs(dot(normal, upV)); totalEmissiveRadiance += uRim * fr * fr * fr * side; }");
  };
  m.customProgramCacheKey = () => "rim";
};
/** a soft physical material (the name stays from the toon kit so the builders below read the same) */
const toon = (color: string, o: { map?: THREE.Texture; emissive?: string; ei?: number; side?: THREE.Side; transparent?: boolean; opacity?: number; rough?: number; flat?: boolean; norim?: boolean } = {}) => {
  const k = `${color}|${o.map?.uuid ?? ""}|${o.emissive ?? ""}|${o.ei ?? 1}|${o.side ?? 0}|${o.opacity ?? 1}|${o.rough ?? 0.86}|${o.flat ? 1 : 0}|${o.norim ? 1 : 0}`;
  let m = SMATS.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, map: o.map ?? null, emissive: o.emissive ?? "#000000", emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide,
      transparent: o.transparent, opacity: o.opacity ?? 1, roughness: o.rough ?? 0.86, metalness: 0, flatShading: !!o.flat });
    if (!o.norim) addRim(m);
    SMATS.set(k, m);
  }
  return m;
};
type Mood = { sky: [string, string, string]; sun: string; sunI: number; dir: [number, number, number]; hemi: [string, string]; hemiI: number; env: number;
  rim: string; rimI: number; fogNear: number; fogFar: number; exposure: number; lamps: number };
/** day = the morning of 7 Nov 1940 (low November sun from the SSE, about 20° up); dusk = a summer evening of the galloping months */
export const MOODS: Mood[] = [
  { sky: ["#41618a", "#8eabc7", "#dde2e1"], sun: "#ffdfb0", sunI: 3.7, dir: [0.47, 0.34, -0.81], hemi: ["#b9cce0", "#39432f"], hemiI: 0.3, env: 0.55, rim: "#dce9ff", rimI: 0.45, fogNear: 650, fogFar: 12500, exposure: 1.0, lamps: 0 },
  { sky: ["#1f2254", "#77508e", "#f4a67c"], sun: "#ff9a5c", sunI: 2.9, dir: [-0.84, 0.15, 0.52], hemi: ["#8a7fc7", "#2b2131"], hemiI: 0.35, env: 0.6, rim: "#ffbf95", rimI: 0.55, fogNear: 700, fogFar: 7000, exposure: 1.0, lamps: 1 },
  // storm = the thumbnail's 7 Nov morning: the same low sun under a dark, heavy sky (more contrast for text on top)
  { sky: ["#141d36", "#3b5272", "#a7b5bf"], sun: "#ffe4be", sunI: 3.4, dir: [0.5, 0.42, 0.75], hemi: ["#8ea3bd", "#262c24"], hemiI: 0.26, env: 0.42, rim: "#cfe0ff", rimI: 0.6, fogNear: 450, fogFar: 9000, exposure: 1.0, lamps: 0 },
];
const skyMat = (md: Mood, sd: THREE.Vector3) => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  uniforms: { cT: { value: new THREE.Color(md.sky[0]) }, cM: { value: new THREE.Color(md.sky[1]) }, cH: { value: new THREE.Color(md.sky[2]) }, cS: { value: new THREE.Color(md.sun) }, sd: { value: sd.clone().normalize() } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 cT, cM, cH, cS, sd; varying vec3 vD;
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = mix(mix(cH, cM, smoothstep(0.0, 0.13, h)), cT, smoothstep(0.13, 0.75, h));
  if (h < 0.0) c = mix(cH, cH * 0.8, smoothstep(0.0, -0.25, h));
  float a = max(dot(d, sd), 0.0);
  c += cS * (0.22 * pow(a, 6.0) + 0.5 * pow(a, 48.0)) + cS * 1.4 * smoothstep(0.99972, 0.99985, a);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`,
});


export const L = 853, HALF = L / 2, SIDE = 335, ANCH = HALF + SIDE, END = 900;
export const DY = 61; // road surface above the water
export const SAG = 71, TOP = DY + 3 + SAG; // cable low point 3 m over the road at midspan; tower tops
const GZ = 6.3; // girder outer face (half width)
const G = 9.81;

/* ───────────── motion ───────────── */
export type Cue = {
  vA: number; vN: number; vF: number; // gallop: amplitude (m), half-waves, Hz
  v2A: number; v2N: number; v2F: number; // a second vertical mode (the many-segment ripple of Nov 7 morning)
  tw0: number; twA: number; twGrow: number; twMax: number; twF: number; // twist: start, initial amp (rad), growth (rad/s), cap, Hz
  slip: number; // cable band slip moment (visual marker)
  fall: number; // the first piece lets go
  wind: number; // 0 none, 1 wide streaks, 2 close streaks over the deck
  windA: number; // streak opacity
  cars: number; // 1: opening-day traffic, 2: Nov 7 (Coatsworth's car + the tipped truck)
  slide: number; // car slide amplitude (m) for the Nov 7 car
  windX: number; // centre station of the close streaks
  hero: number; // index of the car that gets a cabin interior (POV shots), -1 none
  mood: number; // 0 day (7 Nov morning), 1 dusk (summer evening: lamps and headlights on), 2 storm (thumbnail)
  cut: number; // section cut: bridge parts with x < cut are cut away (1e9 = none), a pink cap shows the deck section
  camDeck: number; // 1: the camera is bolted to the deck at its own station (the horizon rolls)
  tipAt: number; // the delivery truck tips over at this time (-1e9: already on its side)
};
const DEF: Cue = { vA: 0, vN: 2, vF: 0.22, v2A: 0, v2N: 9, v2F: 0.6, tw0: 1e9, twA: 0.04, twGrow: 0.02, twMax: 0.7, twF: 0.2, slip: 1e9, fall: 1e9, wind: 0, windA: 0.5, cars: 0, slide: 0, windX: HALF - 150, hero: -1, mood: 0, cut: -1e9, camDeck: 0, tipAt: -1e9 };

export type Def = { w: number; th: number };
/** deck displacement at station x: vertical w (m) and roll th (rad, + lifts the +z / north edge) */
export const deformAt = (c: Cue, x: number, t: number, out: Def = { w: 0, th: 0 }): Def => {
  out.w = 0; out.th = 0;
  const s = (x + HALF) / L;
  if (s <= 0 || s >= 1) return out;
  const twOn = t < c.tw0 ? 0 : ease(ramp(t, c.tw0, c.tw0 + 4));
  const vk = 1 - 0.75 * twOn;
  out.w = vk * (c.vA * Math.sin(c.vN * Math.PI * s) * Math.sin(2 * Math.PI * c.vF * t)
    + 0.35 * c.vA * Math.sin((c.vN + 1) * Math.PI * s) * Math.sin(2 * Math.PI * c.vF * 1.31 * t + 1.1)
    + c.v2A * Math.sin(c.v2N * Math.PI * s) * Math.sin(2 * Math.PI * c.v2F * t + 0.7));
  if (twOn > 0) {
    const amp = Math.min(c.twMax, c.twA + c.twGrow * Math.max(0, t - c.tw0)) * twOn;
    out.th = amp * Math.sin(2 * Math.PI * s) * Math.sin(2 * Math.PI * c.twF * (t - c.tw0));
    out.w += 0.12 * amp * 6 * Math.sin(Math.PI * s) * Math.sin(2 * Math.PI * c.twF * 2 * (t - c.tw0));
  }
  return out;
};
const mapSec = (x: number, z: number, y: number, d: Def, o: THREE.Vector3) => {
  const cs = Math.cos(d.th), sn = Math.sin(d.th);
  return o.set(x, DY + d.w + z * sn + y * cs, z * cs - y * sn);
};
/** main cable height at station x (undeformed) */
export const cableY = (x: number) => {
  const ax = Math.abs(x);
  if (ax <= HALF) return DY + 3 + SAG * (x / HALF) ** 2;
  const u = clamp((ax - HALF) / SIDE), y1 = DY - 8; // down to the anchorage
  return TOP + (y1 - TOP) * u - 20 * 4 * u * (1 - u) * 0.5;
};

/* ───────────── textures ───────────── */
const roadTex = () => tex(256, 256, (c) => {
  c.fillStyle = "#b9b4a8"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(80,74,66,${0.04 + hash(i) * 0.06})`; c.fillRect(hash(i * 3) * 256, hash(i * 7) * 256, 2, 2); }
  c.fillStyle = "rgba(70,64,58,.35)"; c.fillRect(0, 0, 3, 256); // expansion joint every tile
  c.fillStyle = "#f4efe2"; c.fillRect(40, 124, 120, 8); // centre dash
  c.fillStyle = "rgba(60,55,50,.25)"; c.fillRect(0, 60, 256, 3); c.fillRect(0, 193, 256, 3); // wheel tracks
}, [1, 1]);
const girderTex = () => tex(256, 128, (c) => {
  c.fillStyle = "#7f978d"; c.fillRect(0, 0, 256, 128);
  c.fillStyle = "rgba(30,45,40,.35)"; for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 6, 128); // stiffeners
  c.fillStyle = "rgba(255,255,255,.10)"; c.fillRect(0, 0, 256, 10);
  c.fillStyle = "rgba(20,30,28,.35)"; c.fillRect(0, 118, 256, 10);
  for (let x = 8; x < 256; x += 16) { c.fillStyle = "rgba(25,35,32,.45)"; c.beginPath(); c.arc(x, 16, 2, 0, 7); c.arc(x, 112, 2, 0, 7); c.fill(); }
}, [1, 1]);
const underTex = () => tex(128, 128, (c) => {
  c.fillStyle = "#4f5f59"; c.fillRect(0, 0, 128, 128);
  c.fillStyle = "rgba(15,22,20,.55)"; for (let x = 0; x < 128; x += 32) c.fillRect(x, 0, 8, 128);
}, [1, 1]);
const waterTex = () => tex(512, 512, (c) => {
  c.fillStyle = "#3e6478"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = hash(i) * 512, y = hash(i * 5) * 512, w = 10 + hash(i * 9) * 40;
    c.strokeStyle = `rgba(${hash(i * 2) > 0.5 ? "190,220,232" : "30,52,66"},${0.12 + hash(i * 11) * 0.18})`; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3, x + w, y); c.stroke();
  }
}, [60, 60]);
const capTex = () => tex(1024, 1024, (c) => {
  c.clearRect(0, 0, 1024, 1024);
  for (let i = 0; i < 230; i++) {
    const x = hash(i * 13) * 1024, y = hash(i * 17) * 1024, w = 4 + hash(i * 19) * 15;
    c.strokeStyle = `rgba(255,255,255,${0.35 + hash(i * 23) * 0.45})`; c.lineWidth = 1.2 + hash(i) * 1.3;
    c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - 2.5, x + w, y); c.stroke();
  }
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 29) * 1024, y = hash(i * 31) * 1024, l = 40 + hash(i * 37) * 120;
    c.strokeStyle = `rgba(255,255,255,${0.08 + hash(i * 41) * 0.1})`; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i) - 0.5) * 6, y + l); c.stroke();
  }
}, [24, 24]);
const sprayTex = () => tex(256, 256, (c) => {
  c.clearRect(0, 0, 256, 256);
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 74);
  g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.6, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 200; i++) {
    const a = hash(i) * Math.PI * 2, r = Math.pow(hash(i * 3), 0.55) * 118, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
    c.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * (1 - r / 118)})`;
    c.beginPath(); c.arc(x, y, 1.5 + (1 - r / 118) * 7 * hash(i * 7), 0, 7); c.fill();
  }
});
const ridge = (w: number, h: number, seed: number, peaks: number, col: string, snow?: string) => {
  const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, -60);
  const N = 120, top: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = -w / 2 + u * w;
    let y = 0;
    for (let k = 0; k < peaks; k++) { const c = hash(seed + k * 7), pw = 0.05 + hash(seed + k * 11) * 0.09, ph = 0.45 + hash(seed + k * 13) * 0.55; y = Math.max(y, ph * Math.max(0, 1 - Math.abs(u - c) / pw)); }
    y = h * (0.18 + 0.82 * y) + h * 0.05 * (hash(seed * 3 + i) - 0.5) * (y > 0.2 ? 1 : 0.3);
    top.push([x, y]); sh.lineTo(x, y);
  }
  sh.lineTo(w / 2, -60); sh.lineTo(-w / 2, -60);
  g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: col, fog: false, side: THREE.DoubleSide })));
  if (snow) { // snow above 70% of the range height, with ragged lower edge
    const sn = new THREE.Shape(); let on = false;
    top.forEach(([x, y], i) => {
      const lim = h * (0.72 + 0.06 * Math.sin(i * 1.7));
      if (y > lim) { if (!on) { sn.moveTo(x, lim); on = true; } sn.lineTo(x, y); }
      else if (on) { sn.lineTo(x, lim - h * 0.03); on = false; }
    });
    if (on) sn.lineTo(top[top.length - 1][0], h * 0.7);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sn), new THREE.MeshBasicMaterial({ color: snow, fog: false, side: THREE.DoubleSide })); m.position.z = 60; g.add(m);
  }
  return g;
};
/** far scenery that ignores the fog: Mount Rainier to the south-east, the Olympics to the west, low ridges */
const scenery = (S: THREE.Scene) => {
  const face = (o: THREE.Object3D, x: number, z: number) => { o.position.set(x, -40, z); o.lookAt(0, -40, 0); S.add(o); };
  // Rainier: one broad volcano with a big snow cap
  const rn = new THREE.Group();
  const vs = new THREE.Shape(); vs.moveTo(-4200, -60);
  const vy = (u: number) => 1150 * Math.pow(Math.max(0, 1 - Math.abs(u)), 1.7) * (1 - 0.04 * Math.sin(u * 40));
  for (let i = 0; i <= 80; i++) { const u = -1 + i / 40; vs.lineTo(u * 4200, vy(u)); }
  vs.lineTo(4200, -60);
  rn.add(new THREE.Mesh(new THREE.ShapeGeometry(vs), new THREE.MeshBasicMaterial({ color: "#9aa9b7", fog: false, side: THREE.DoubleSide })));
  const cs = new THREE.Shape(); cs.moveTo(-0.42 * 4200, vy(-0.42));
  for (let i = 0; i <= 42; i++) { const u = -0.42 + i * 0.02; cs.lineTo(u * 4200, vy(u) + 2); }
  for (let i = 0; i <= 14; i++) { const u = 0.42 - i * 0.06; cs.lineTo(u * 4200, vy(0.42) - 40 - 70 * hash(i * 5)); }
  const capM = new THREE.Mesh(new THREE.ShapeGeometry(cs), new THREE.MeshBasicMaterial({ color: "#e8eef2", fog: false, side: THREE.DoubleSide })); capM.position.z = 60; rn.add(capM);
  face(rn, 8200, -7600);
  face(ridge(16000, 620, 3, 9, "#8a9aab", "#dbe3ea"), -10500, 1500);
  face(ridge(12000, 260, 21, 6, "#90a0ae"), 3500, 9500);
  for (const sx of [-1, 1]) for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 7), toon("#4c5e46"));
    m.scale.set(900 + hash(i * 13 + sx) * 900, 120 + hash(i * 17 + sx) * 160, 700 + hash(i * 19) * 600);
    m.position.set(sx * (2600 + hash(i * 23 + sx) * 1800), 20, -4200 + i * 900); S.add(m);
  }
};

/* ───────────── deck pieces (so the middle can fall in chunks) ───────────── */
type Band = { a: [number, number]; b: [number, number]; m: number };
const BANDS: Band[] = ([
  { a: [-5.6, 0], b: [5.6, 0], m: 0 },
  { a: [-6.1, 0.25], b: [-5.6, 0.25], m: 1 }, { a: [5.6, 0.25], b: [6.1, 0.25], m: 1 },
  { a: [-5.6, 0], b: [-5.6, 0.25], m: 1 }, { a: [5.6, 0.25], b: [5.6, 0], m: 1 },
  { a: [-GZ, 0.9], b: [-GZ, -1.5], m: 2 }, { a: [GZ, -1.5], b: [GZ, 0.9], m: 2 },
  { a: [-6.1, 0.25], b: [-6.1, 0.9], m: 2 }, { a: [6.1, 0.9], b: [6.1, 0.25], m: 2 },
  { a: [-6.1, -1.5], b: [-6.1, -0.6], m: 2 }, { a: [6.1, -0.6], b: [6.1, -1.5], m: 2 },
  { a: [-GZ, 0.9], b: [-6.1, 0.9], m: 3 }, { a: [6.1, 0.9], b: [GZ, 0.9], m: 3 },
  { a: [-GZ, -1.5], b: [-6.1, -1.5], m: 3 }, { a: [6.1, -1.5], b: [GZ, -1.5], m: 3 },
  { a: [-6.1, -0.6], b: [6.1, -0.6], m: 4 },
] as Band[]).sort((p, q) => p.m - q.m);

class Chunk {
  geo = new THREE.BufferGeometry();
  mesh: THREE.Mesh;
  xs: number[];
  rel = 1e9; hingeW = true; drop = 0; frozen: Def[] | null = null;
  private pos: Float32Array;
  private v = new THREE.Vector3();
  constructor(public x0: number, public x1: number, step: number, mats: THREE.Material[]) {
    const n = Math.max(2, Math.ceil((x1 - x0) / step) + 1);
    this.xs = Array.from({ length: n }, (_, i) => x0 + ((x1 - x0) * i) / (n - 1));
    const nb = BANDS.length, nv = nb * n * 2;
    this.pos = new Float32Array(nv * 3);
    const uv = new Float32Array(nv * 2), idx: number[] = [];
    let m = -1;
    BANDS.forEach((b, j) => {
      if (b.m !== m) { if (m >= 0) this.geo.groups[this.geo.groups.length - 1].count = idx.length - this.geo.groups[this.geo.groups.length - 1].start; this.geo.addGroup(idx.length, 0, b.m); m = b.m; }
      for (let i = 0; i < n; i++) {
        const k = (j * n + i) * 2;
        uv[k * 2] = this.xs[i] / 12; uv[k * 2 + 1] = 0; uv[k * 2 + 2] = this.xs[i] / 12; uv[k * 2 + 3] = 1;
        if (i < n - 1) idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    });
    this.geo.groups[this.geo.groups.length - 1].count = idx.length - this.geo.groups[this.geo.groups.length - 1].start;
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    this.geo.setIndex(idx);
    this.mesh = new THREE.Mesh(this.geo, mats);
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  /** rigid motion after release: hinge down, then fall */
  M = new THREE.Matrix4(); private R = new THREE.Matrix4(); private T = new THREE.Matrix4();
  update(c: Cue, t: number, dyEdge: (x: number) => number) {
    const n = this.xs.length, d: Def = { w: 0, th: 0 };
    const released = t >= this.rel;
    if (released && !this.frozen) this.frozen = this.xs.map((x) => deformAt(c, x, this.rel));
    let hx = 0, hy = 0, ang = 0, drop = 0, roll = 0;
    if (released) {
      const tau = t - this.rel, h1 = 1.1;
      ang = (this.hingeW ? -1 : 1) * 0.55 * ease(Math.min(1, tau / h1));
      const tf = Math.max(0, tau - h1 * 0.7);
      drop = 0.5 * G * tf * tf;
      hx = this.hingeW ? this.x0 : this.x1; hy = DY;
      roll = 0.25 * Math.sin(tau * 1.3) * Math.min(1, tf);
      this.drop = drop;
      this.T.makeTranslation(hx, hy, 0); this.R.makeRotationZ(ang); this.M.multiplyMatrices(this.T, this.R);
      this.R.makeRotationX(roll); this.M.multiply(this.R);
      this.T.makeTranslation(-hx, -hy, 0); this.M.multiply(this.T);
      this.T.makeTranslation(0, -drop, 0); this.M.premultiply(this.T);
    }
    BANDS.forEach((b, j) => {
      for (let i = 0; i < n; i++) {
        const x = this.xs[i];
        const dd = released ? this.frozen![i] : deformAt(c, x, t, d);
        const sideDrop = released ? 0 : dyEdge(x);
        for (let e = 0; e < 2; e++) {
          const p = e ? b.b : b.a;
          mapSec(x, p[0], p[1], dd, this.v); this.v.y += sideDrop;
          if (released) this.v.applyMatrix4(this.M);
          const k = ((j * n + i) * 2 + e) * 3;
          this.pos[k] = this.v.x; this.pos[k + 1] = this.v.y; this.pos[k + 2] = this.v.z;
        }
      }
    });
    this.geo.attributes.position.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.mesh.visible = !(released && drop > DY + 30);
  }
}

/* ───────────── a deformable tube (main cables) ───────────── */
class Tube {
  geo = new THREE.BufferGeometry(); mesh: THREE.Mesh; private pos: Float32Array; private seg = 7;
  constructor(public n: number, public r: number, mat: THREE.Material) {
    const S = this.seg, nv = n * S;
    this.pos = new Float32Array(nv * 3);
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < S; k++) {
      const a = i * S + k, b = i * S + ((k + 1) % S), c = a + S, d = b + S;
      idx.push(a, c, b, b, c, d);
    }
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); this.geo.setIndex(idx);
    this.mesh = new THREE.Mesh(this.geo, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true;
  }
  private T = new THREE.Vector3(); private N = new THREE.Vector3(); private B = new THREE.Vector3(); private Z = new THREE.Vector3(0, 0, 1);
  set(pts: THREE.Vector3[]) {
    const S = this.seg;
    for (let i = 0; i < this.n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(this.n - 1, i + 1)];
      this.T.subVectors(b, a).normalize(); this.N.crossVectors(this.T, this.Z).normalize(); this.B.crossVectors(this.T, this.N);
      for (let k = 0; k < S; k++) {
        const an = (k / S) * Math.PI * 2, cs = Math.cos(an) * this.r, sn = Math.sin(an) * this.r, q = (i * S + k) * 3;
        this.pos[q] = pts[i].x + this.N.x * cs + this.B.x * sn; this.pos[q + 1] = pts[i].y + this.N.y * cs + this.B.y * sn; this.pos[q + 2] = pts[i].z + this.N.z * cs + this.B.z * sn;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}

/* ───────────── static pieces ───────────── */
const taperBox = (w0: number, d0: number, w1: number, d1: number, h: number) => {
  const g = new THREE.BoxGeometry(1, h, 1).translate(0, h / 2, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const k = p.getY(i) / h; p.setX(i, p.getX(i) * (w0 + (w1 - w0) * k)); p.setZ(i, p.getZ(i) * (d0 + (d1 - d0) * k)); }
  g.computeVertexNormals();
  return g;
};
const beam = (a: THREE.Vector3, b: THREE.Vector3, w: number, mat: THREE.Material, ink = 0) => {
  const l = a.distanceTo(b);
  const m = mesh(new THREE.BoxGeometry(w, l, w), mat, { ink });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return m;
};
const tower = (x: number) => {
  const g = new THREE.Group(); g.position.set(x, 12, 0);
  const steel = toon("#7d958a"), dark = toon("#5e736a");
  const H = TOP + 3 - 12;
  for (const z of [-7.6, 7.6]) g.add(place(mesh(taperBox(4.6, 3.6, 3.2, 2.6, H), steel, { ink: 0.18 }), [0, 0, z]));
  for (const y of [H - 3, DY + 52 - 12, DY + 26 - 12, DY - 4.5 - 12]) g.add(place(mesh(new THREE.BoxGeometry(3, y > H - 4 ? 4 : 3, 15.2), dark, { ink: 0.14 }), [0, y, 0]));
  // x-bracing below the deck
  const yb = DY - 6 - 12;
  for (const xs of [-1.2, 1.2]) {
    g.add(beam(new THREE.Vector3(xs, 2, -7.4), new THREE.Vector3(xs, yb, 7.4), 1.1, dark, 0.08));
    g.add(beam(new THREE.Vector3(xs, 2, 7.4), new THREE.Vector3(xs, yb, -7.4), 1.1, dark, 0.08));
  }
  // diagonal bracing above the deck (between the deck strut and the mid strut)
  for (const xs of [-1.2, 1.2]) {
    g.add(beam(new THREE.Vector3(xs, DY + 26 - 12, -7.2), new THREE.Vector3(xs, DY + 52 - 12, 7.2), 0.9, dark, 0.06));
    g.add(beam(new THREE.Vector3(xs, DY + 26 - 12, 7.2), new THREE.Vector3(xs, DY + 52 - 12, -7.2), 0.9, dark, 0.06));
  }
  for (const z of [-GZ, GZ]) g.add(place(mesh(new THREE.BoxGeometry(5, 2.4, 2.2), toon("#6f857b"), { ink: 0.1 }), [0, H + 0.6, z])); // saddles
  return g;
};
let GLOW: THREE.Texture | null = null;
/** additive soft glow (lamp halos, headlights) */
const glowMat = (col: string, op: number) => {
  GLOW ??= tex(128, 128, (cx) => { const g = cx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,255,255,.55)"); g.addColorStop(0.5, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.clearRect(0, 0, 128, 128); cx.fillStyle = g; cx.fillRect(0, 0, 128, 128); }, [1, 1]);
  return new THREE.SpriteMaterial({ map: GLOW, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
};
let GRASS: THREE.Texture | null = null;
/** meadow patches in world metres (the extruded bluff's UVs are world coordinates) */
const grassTex = () => GRASS ??= tex(512, 512, (cx) => {
  cx.fillStyle = "#5d6c45"; cx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    const x = hash(i * 3 + 1) * 512, y = hash(i * 7 + 2) * 512, r = 18 + hash(i * 11) * 70;
    const g = cx.createRadialGradient(x, y, 0, x, y, r), col = ["93,112,64", "78,96,58", "104,110,66", "70,86,52"][i % 4];
    g.addColorStop(0, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`); cx.fillStyle = g;
    for (const [ox, oy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { cx.save(); cx.translate(ox, oy); cx.fillRect(x - r, y - r, r * 2, r * 2); cx.restore(); }
  }
  for (let i = 0; i < 2600; i++) { cx.fillStyle = `rgba(${hash(i) > 0.5 ? "120,136,80" : "52,66,42"},.35)`; cx.fillRect(hash(i * 13) * 512, hash(i * 17) * 512, 2, 2); }
}, [1 / 160, 1 / 160]);
/** ground height of the bluff at |x| (shore profile below) */
const groundAt = (ax: number) => (ax < 770 ? -6 : ax < 800 ? 0.5 + ((ax - 772) / 28) * 2.5 : ax < 835 ? 3 + ((ax - 800) / 35) * 37 : ax < 868 ? 40 + ((ax - 835) / 33) * 26 : 66 + ((ax - 868) / 232) * 6);
/** ink hull that respects clipping planes */
const clipInk = (w: number, col: THREE.Color) => new THREE.ShaderMaterial({
  uniforms: { uW: { value: w }, uC: { value: col.clone() } }, clipping: true, side: THREE.BackSide,
  vertexShader: `#include <clipping_planes_pars_vertex>
uniform float uW; void main(){ vec3 p = position + normalize(normal) * uW; vec4 mvPosition = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <clipping_planes_vertex>
}`,
  fragmentShader: `#include <clipping_planes_pars_fragment>
uniform vec3 uC; void main(){
#include <clipping_planes_fragment>
gl_FragColor = vec4(uC, 1.0); }`,
});
/** merge plain position-only geometries */
const mergeGeos = (gs: THREE.BufferGeometry[]) => {
  const pos: number[] = [], idx: number[] = [];
  for (const g0 of gs) {
    const g = g0, p = g.attributes.position.array as ArrayLike<number>, base = pos.length / 3;
    for (let i = 0; i < p.length; i++) pos.push(p[i]);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < p.length / 3; i++) idx.push(base + i);
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.setIndex(idx); return out;
};
const shore = (sign: number) => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[770, -6], [772, 0.5], [800, 3], [835, 40], [868, 66], [1100, 72], [5000, 80], [5000, -6]];
  P.forEach(([x, y], i) => (i ? s.lineTo(sign * x, y) : s.moveTo(sign * x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 9000, bevelEnabled: false, steps: 1 }).translate(0, 0, -4500);
  return mesh(geo, toon("#ffffff", { map: grassTex(), norim: true, rough: 0.95 }), { ink: 0 });
};
const trees = (sign: number, n: number, seed: number) => {
  const geo = mergeGeos([new THREE.CylinderGeometry(0.5, 0.7, 4, 5).translate(0, 2, 0), new THREE.ConeGeometry(4.6, 8.5, 7).translate(0, 6.5, 0),
    new THREE.ConeGeometry(3.6, 7.5, 7).translate(0, 10.5, 0), new THREE.ConeGeometry(2.4, 6.5, 7).translate(0, 14.5, 0)]).toNonIndexed();
  geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, toon("#ffffff", { flat: true, rough: 0.95 }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
  const groundY = (ax: number) => (ax < 835 ? 40 + (ax - 800) : ax < 868 ? 40 + ((ax - 835) / 33) * 26 : 66 + ((ax - 868) / 232) * 6);
  for (let i = 0; i < n; i++) {
    const r = hash(i * 7 + seed), r2 = hash(i * 13 + seed * 3), r3 = hash(i * 31 + seed * 5);
    let ax = r < 0.12 ? 800 + (r / 0.12) * 62 : 840 + Math.pow((r - 0.12) / 0.88, 2.1) * 2500, z = (r2 - 0.5) * 4200;
    if (Math.abs(z) < 90 && ax < 1200) z += 120 * Math.sign(z || 1); // keep the approach road and the toll plaza clear
    const y = groundY(ax) - 1;
    const s = 0.8 + r3 * 0.9;
    p.set(sign * ax, y, z); sc.set(s, s * (0.9 + hash(i) * 0.5), s); q.identity();
    m.compose(p, q, sc); im.setMatrixAt(i, m);
    col.set(["#2f4a33", "#38563a", "#294230", "#41603f"][i % 4]); im.setColorAt(i, col);
  }
  im.castShadow = false; im.receiveShadow = true;
  return im;
};
/** a 1940 sedan: body, cabin, fenders, wheels (faces +x) */
export const car = (col: string, lit = 0) => {
  const g = new THREE.Group(), b = toon(col, { rough: 0.5 }), dk = toon("#1d1b22"), gl = toon("#a9c3cf", { rough: 0.15 });
  g.add(place(mesh(new THREE.BoxGeometry(4.7, 0.75, 1.8), b, { ink: 0.035 }), [0, 0.7, 0]));
  g.add(place(mesh(new THREE.BoxGeometry(2.4, 0.8, 1.62), b, { ink: 0.035 }), [-0.35, 1.45, 0]));
  g.add(place(mesh(new THREE.BoxGeometry(2.3, 0.55, 1.66), gl), [-0.35, 1.47, 0]));
  g.add(place(mesh(new THREE.BoxGeometry(1.2, 0.4, 1.7), b, { ink: 0.03 }), [1.75, 1.08, 0], [0, 0, -0.18])); // hood slope
  for (const [x, z] of [[1.45, 0.82], [1.45, -0.82], [-1.5, 0.82], [-1.5, -0.82]]) g.add(place(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 14), dk, { ink: 0.02 }), [x, 0.42, z], [Math.PI / 2, 0, 0]));
  if (lit) for (const z of [0.6, -0.6]) {
    g.add(place(mesh(new THREE.BoxGeometry(0.12, 0.24, 0.34), toon("#fff6d8", { emissive: "#ffe6a8", ei: 3 })), [2.37, 0.85, z]));
    g.add(place(mesh(new THREE.BoxGeometry(0.1, 0.18, 0.26), toon("#ff5a4a", { emissive: "#ff2a1a", ei: 2.5 })), [-2.37, 0.85, z]));
    const hl = new THREE.Sprite(glowMat("#ffe2a6", 0.9)); hl.scale.setScalar(2.6); hl.position.set(2.6, 0.85, z); g.add(hl);
    const tl = new THREE.Sprite(glowMat("#ff4a3a", 0.7)); tl.scale.setScalar(1.3); tl.position.set(-2.55, 0.85, z); g.add(tl);
  }
  return g;
};
export const truck = () => {
  // a 1930s delivery truck: a tall cargo box, a two-tone cab, a long hood with a chrome grille, round lamps, fenders
  const g = new THREE.Group();
  const B = (sz: [number, number, number], col: string, p: [number, number, number], ink = 0) => g.add(place(mesh(new THREE.BoxGeometry(...sz), toon(col), ink ? { ink } : {}), p));
  B([4.2, 2.45, 2.3], "#ddd3b6", [-1.05, 2.05, 0], 0.04); // cargo box
  B([4.24, 0.26, 2.34], "#a8323a", [-1.05, 1.55, 0]); // red band
  B([4.24, 0.1, 2.34], "#a8323a", [-1.05, 3.08, 0]);
  B([6.9, 0.3, 1.8], "#26232a", [0.2, 0.74, 0]); // chassis
  B([1.45, 1.55, 2.05], "#3d5b7a", [1.9, 1.62, 0], 0.04); // cab
  B([1.5, 0.12, 2.1], "#2c435b", [1.9, 2.45, 0]); // cab roof lip
  for (const z of [1.035, -1.035]) B([0.8, 0.55, 0.02], "#18222d", [2.0, 1.98, z]); // side windows
  B([0.02, 0.55, 1.7], "#18222d", [2.63, 1.98, 0]); // windscreen
  B([1.35, 0.9, 1.45], "#3d5b7a", [3.3, 1.3, 0], 0.03); // hood
  B([0.08, 0.86, 1.0], "#cfc9bb", [4.0, 1.3, 0]); // grille
  for (let i = -3; i <= 3; i++) B([0.1, 0.7, 0.03], "#7d786d", [4.02, 1.3, i * 0.13]);
  for (const z of [0.95, -0.95]) {
    B([1.5, 0.32, 0.42], "#1f2a36", [3.25, 0.92, z]); // front fender
    B([1.2, 0.3, 0.4], "#1f2a36", [-2.2, 0.95, z * 1.05]); // rear fender
    B([0.55, 0.1, 0.32], "#26232a", [2.0, 0.62, z * 1.0]); // running board
    g.add(place(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 16), toon("#f2ecd6", { emissive: "#fff3cf", ei: 0.25 })), [3.95, 1.62, z * 0.7], [0, 0, Math.PI / 2]));
  }
  B([0.14, 0.16, 2.15], "#cfc9bb", [4.12, 0.74, 0]); // bumper
  for (const [x, z] of [[3.25, 1], [3.25, -1], [-2.2, 1.02], [-2.2, -1.02], [-1.4, 1.02], [-1.4, -1.02]]) g.add(place(mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.3, 16), toon("#1d1b22"), { ink: 0.02 }), [x, 0.47, z], [Math.PI / 2, 0, 0]));
  for (const [x, z] of [[3.25, 1.16], [3.25, -1.16], [-2.2, 1.18], [-2.2, -1.18]]) g.add(place(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 12), toon("#b9b2a2")), [x, 0.47, z], [Math.PI / 2, 0, 0]));
  return g;
};

/* ───────────── wind streaks ───────────── */
/** wind-tunnel smoke lines in the vertical slice x = xc: they part around the deck's H section (riding its tilt),
 *  stay torn off over the top and under the bottom, and shed a wavy wake behind it; ends fade out */
class Wind {
  group = new THREE.Group();
  private lines: { y: number; ph: number; geo: THREE.BufferGeometry; pos: Float32Array }[] = [];
  private NZ = 320; private z0 = -46; private z1 = 74;
  private d: Def = { w: 0, th: 0 };
  tex: THREE.Texture;
  constructor(public cue: Cue, public xc: number, n = 17) {
    const t = tex(512, 8, (cx) => { for (let x = 0; x < 512; x++) { const a = 0.5 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin((x / 512) * Math.PI * 2 * 3), 3); cx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; cx.fillRect(x, 0, 1, 8); } });
    t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1); this.tex = t;
    const mat = new THREE.MeshBasicMaterial({ map: t, color: "#ffffff", vertexColors: true, transparent: true, opacity: cue.windA, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false });
    for (let i = 0; i < n; i++) {
      const y = -8 + (16 * (i + 0.5)) / n;
      const geo = new THREE.BufferGeometry(), pos = new Float32Array(this.NZ * 2 * 3), uv = new Float32Array(this.NZ * 2 * 2), col = new Float32Array(this.NZ * 2 * 4), idx: number[] = [];
      for (let k = 0; k < this.NZ; k++) {
        const u = k / (this.NZ - 1), a = Math.min(1, u / 0.12, (1 - u) / 0.18);
        uv.set([u, 0, u, 1], k * 4); col.set([1, 1, 1, a, 1, 1, 1, a], k * 8);
        if (k < this.NZ - 1) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); geo.setAttribute("color", new THREE.BufferAttribute(col, 4)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 5; this.group.add(m);
      this.lines.push({ y, ph: hash(i * 5 + 3) * 6.28, geo, pos });
    }
  }
  /** height of a smoke line (upstream offset h0 from the deck centre) at z */
  yAt(h0: number, ph: number, z: number, t: number) {
    const d = deformAt(this.cue, this.xc, t, this.d);
    const hc = h0 + 0.3, near = Math.exp(-Math.abs(hc) / 4.5);
    const sgn = hc >= 0 ? 1 : -1;
    const lead = ease(clamp((z + 17) / 10.5)); // rises to full just at the windward edge (z = -6.6)
    const wake = z > 6.6 ? Math.exp(-(z - 6.6) / 26) : 1;
    let y = h0 + sgn * 3.3 * Math.exp(-Math.abs(hc) / 3.2) * lead * wake;
    if (z > 6.6) { // shed vortices: top and bottom rows alternate
      const zz = z - 6.6;
      y += (1.3 + 4 * Math.abs(d.th)) * near * (1 - Math.exp(-zz / 5)) * Math.exp(-zz / 38) * Math.sin(0.34 * zz - 6.3 * t + (sgn > 0 ? 0 : Math.PI) + ph * 0.15);
    }
    y += clamp(z, -8, 8) * Math.sin(d.th) * near * lead; // the stream rides the tilted deck
    return DY + d.w * near + y;
  }
  update(t: number) {
    this.tex.offset.x = -t * 0.9;
    for (const ln of this.lines) {
      for (let k = 0; k < this.NZ; k++) {
        const z = this.z0 + ((this.z1 - this.z0) * k) / (this.NZ - 1), y = this.yAt(ln.y, ln.ph, z, t), w = 0.075;
        ln.pos.set([this.xc, y - w, z, this.xc, y + w, z], k * 6);
      }
      ln.geo.attributes.position.needsUpdate = true;
    }
  }
}

/* ───────────── the scene ───────────── */
export const buildBridge = (o: BridgeOpt = {}): Built => {
  const c: Cue = { ...DEF, ...(o.cue as Partial<Cue>) };
  const S = new THREE.Scene();
  const md = MOODS[c.mood] ?? MOODS[0];
  const sunDir = new THREE.Vector3(...md.dir).normalize();
  // sky: gradient + sun glow; the same dome, alone, lights the scene as its environment (cool sky fill from above, warm horizon)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyMat(md, sunDir)); sky.renderOrder = -10; sky.frustumCulled = false;
  S.add(sky);
  const skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), skyMat(md, sunDir)));
  S.userData.skyScene = skyScene; S.userData.env = md.env; S.userData.exposure = md.exposure;
  // haze: the fog takes the colour of the sky just above the horizon, so the far shore melts into it
  const fogCol = new THREE.Color(md.sky[2]).lerp(new THREE.Color(md.sky[1]), 0.25);
  S.fog = new THREE.Fog(fogCol, md.fogNear, md.fogFar);
  S.add(new THREE.HemisphereLight(md.hemi[0], md.hemi[1], md.hemiI));
  // key: one strong low sun from the side, crisp shadows that ground everything
  const sunL = new THREE.DirectionalLight(md.sun, md.sunI);
  sunL.castShadow = true; sunL.shadow.mapSize.set(4096, 4096); sunL.shadow.bias = -0.0004; sunL.shadow.normalBias = 0.4;
  S.add(sunL, sunL.target);
  // rim: the edges catch a cool (day) or warm (dusk) outline, in shadow too (a fresnel term in every structure material)
  RIM.value.set(md.rim).multiplyScalar(md.rimI);

  // water + whitecaps (both drift with the wind, toward +z)
  const wt = waterTex(), ct = capTex();
  const water = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), toon("#ffffff", { map: wt, rough: 0.34, norim: true }));
  (water.material as THREE.MeshStandardMaterial).envMapIntensity = 0.55;
  water.rotation.x = -Math.PI / 2; water.receiveShadow = true; S.add(water);
  const caps = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000), new THREE.MeshBasicMaterial({ map: ct, transparent: true, opacity: 0, depthWrite: false }));
  caps.rotation.x = -Math.PI / 2; caps.position.y = 0.15; S.add(caps);

  S.add(shore(1), shore(-1), trees(1, 3400, 1), trees(-1, 3400, 2));
  scenery(S);
  // piers, towers, anchorages
  const b0 = S.children.length;
  for (const sx of [-1, 1]) {
    S.add(place(mesh(new THREE.BoxGeometry(22, 22, 36), toon("#a8a49a"), { ink: 0.2 }), [sx * HALF, 1, 0]));
    S.add(place(mesh(new THREE.BoxGeometry(34, 62, 44), toon("#9d998e"), { ink: 0.2 }), [sx * (ANCH + 8), DY - 34, 0]));
    for (const x of [ANCH + 40, ANCH + 75]) { const gy = groundAt(x) - 2, h = DY - 2 - gy; S.add(place(mesh(new THREE.BoxGeometry(4, h, 10), toon("#9d998e"), { ink: 0.1 }), [sx * x, gy + h / 2, 0])); }
  }
  const towers = [tower(-HALF), tower(HALF)];
  towers.forEach((tw) => S.add(tw));

  // deck: static approaches + side spans, main span in 7 pieces
  const mats = [toon("#ffffff", { map: roadTex(), side: THREE.DoubleSide }), toon("#cfcac0", { side: THREE.DoubleSide }), toon("#ffffff", { map: girderTex(), side: THREE.DoubleSide }),
    toon("#5d7268", { side: THREE.DoubleSide }), toon("#ffffff", { map: underTex(), side: THREE.DoubleSide })];
  const cuts = [-HALF, -300, -170, -40, 95, 215, 330, HALF];
  const main = cuts.slice(0, -1).map((x0, i) => new Chunk(x0, cuts[i + 1], 4, mats));
  // order of failure (the first piece to go is east of centre), hinge side, delay after `fall`
  const order: [number, boolean, number][] = [[4, true, 0], [3, false, 2.2], [5, true, 3.6], [2, false, 5.2], [1, false, 7.0], [6, true, 7.8], [0, false, 9.5]];
  order.forEach(([i, hw, dt]) => { main[i].rel = c.fall + dt; main[i].hingeW = hw; });
  const sides = [new Chunk(-END, -HALF, 6, mats), new Chunk(HALF, END, 6, mats)];
  [...main, ...sides].forEach((k) => S.add(k.mesh));

  // fallen fraction of the main span (eases in as pieces drop) → cables spring up, side spans sag, towers lean
  const fallen = (t: number) => main.reduce((a, k) => a + ((k.x1 - k.x0) / L) * ease(ramp(t, k.rel + 0.8, k.rel + 3)), 0);
  const sideSag = (x: number, F: number) => {
    const ax = Math.abs(x);
    if (ax <= HALF || ax >= ANCH) return 0;
    return -7 * F * Math.sin(Math.PI * (ax - HALF) / SIDE);
  };

  // cables
  const cabM = toon("#55675f");
  const NC = 260, cxs = Array.from({ length: NC }, (_, i) => -ANCH + (2 * ANCH * i) / (NC - 1));
  const cables = [new Tube(NC, 0.55, cabM), new Tube(NC, 0.55, cabM)];
  cables.forEach((cb) => S.add(cb.mesh));
  const cpts = [cxs.map(() => new THREE.Vector3()), cxs.map(() => new THREE.Vector3())];
  const cableDy = (x: number, t: number, F: number) => {
    const ax = Math.abs(x);
    if (ax > HALF) return -10 * F * Math.sin(Math.PI * clamp((ax - HALF) / SIDE));
    const s = (x + HALF) / L, tf = Math.max(0, t - c.fall);
    return F * (20 * Math.sin(Math.PI * s) + 9 * Math.sin(2 * Math.PI * 0.33 * tf) * Math.exp(-tf / 7) * Math.sin(Math.PI * s));
  };

  // suspenders (instanced), lamp posts
  const susX: number[] = [];
  for (let x = -HALF + 15; x < HALF - 5; x += 15) susX.push(x);
  for (let x = HALF + 15; x < ANCH - 10; x += 15) { susX.push(x); susX.push(-x); }
  const NS = susX.length * 2;
  const sus = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 5).translate(0, 0.5, 0), toon("#4b5c55"), NS);
  sus.frustumCulled = false; S.add(sus);
  const lampX: number[] = [];
  for (let x = -END + 20; x < END - 10; x += 46) if (Math.abs(Math.abs(x) - HALF) > 8) lampX.push(x);
  const poleGeo = new THREE.CylinderGeometry(0.13, 0.17, 7, 6).translate(0, 3.5, 0);
  const headGeo = new THREE.BoxGeometry(0.32, 0.24, 1.1).translate(0, 7, 0.45);
  const poles = new THREE.InstancedMesh(poleGeo, toon("#4a564f"), lampX.length * 2), heads = new THREE.InstancedMesh(headGeo, md.lamps ? toon("#fff1cf", { emissive: "#ffcf86", ei: 2.2 }) : toon("#e9e2c8"), lampX.length * 2);
  poles.frustumCulled = heads.frustumCulled = false; S.add(poles, heads);
  const halos: THREE.Sprite[] = [];
  if (md.lamps) for (let i = 0; i < lampX.length * 2; i++) { const h = new THREE.Sprite(glowMat("#ffc477", 0.85)); h.scale.setScalar(7); S.add(h); halos.push(h); }

  // traffic
  type Rider = { g: THREE.Group; x: number; z: number; dir: number; v: number; tip?: boolean };
  const riders: Rider[] = [];
  if (c.cars === 1) {
    [["#2e3f63", -260, -2.8, -1, 12], ["#7a2f2f", -120, 2.8, 1, 13], ["#26402f", 60, -2.8, -1, 12.5], ["#8a6a2a", 210, 2.8, 1, 11.5], ["#3b3b46", 330, -2.8, -1, 13]].forEach(([col, x, z, dir, v]) => {
      const g = car30(col as string, { lit: md.lamps, interior: riders.length === c.hero, glow: glowMat }); S.add(g); riders.push({ g, x: x as number, z: z as number, dir: dir as number, v: v as number });
    });
  } else if (c.cars === 2) {
    const g = car30("#5b2a33", { interior: c.hero === 0 }); S.add(g); riders.push({ g, x: HALF - 137, z: -2.6, dir: -1, v: 0 });
    const tk = truck(); S.add(tk); riders.push({ g: tk, x: HALF - 60, z: 2.2, dir: -1, v: 0, tip: true });
  }

  // the people of 7 Nov (toon cards on the deck) and the dog in the car
  const castRig = o.cast ? new CastRig(S, o.cast) : null;
  const dP = { w: 0, th: 0 };

  // section cut: clone the bridge's materials with a clip plane (ink hulls get a clipping ink), add the pink section cap
  let cap: THREE.Mesh | null = null;
  if (c.cut > -1e8) {
    const plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -c.cut), done = new Map<THREE.Material, THREE.Material>();
    const clip = (mt: THREE.Material) => {
      let k = done.get(mt);
      if (!k) {
        const u = (mt as THREE.ShaderMaterial).uniforms;
        k = u && u.uW ? clipInk(u.uW.value, u.uC.value) : mt.clone();
        k.clippingPlanes = [plane]; k.clipShadows = true; done.set(mt, k);
      }
      return k;
    };
    S.children.slice(b0).forEach((o) => o.traverse((ob) => {
      const me = ob as THREE.Mesh;
      if (me.material) me.material = Array.isArray(me.material) ? me.material.map(clip) : clip(me.material);
    }));
    const R = (z0: number, y0: number, z1: number, y1: number, e = 0) => new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(z0 - e, y0 - e), new THREE.Vector2(z1 + e, y0 - e), new THREE.Vector2(z1 + e, y1 + e), new THREE.Vector2(z0 - e, y1 + e)]));
    // the H: two 8-ft plate girders (webs + flanges), the road slab, the lower lateral bracing
    const parts: [number, number, number, number][] = [[-GZ - 0.18, -1.5, -GZ + 0.18, 0.9], [GZ - 0.18, -1.5, GZ + 0.18, 0.9], [-GZ - 0.5, 0.78, -GZ + 0.5, 0.95], [GZ - 0.5, 0.78, GZ + 0.5, 0.95],
      [-GZ - 0.5, -1.55, -GZ + 0.5, -1.38], [GZ - 0.5, -1.55, GZ + 0.5, -1.38], [-GZ, -0.15, GZ, 0.28], [-GZ, -0.66, GZ, -0.54]];
    const g = mergeGeos(parts.map((q) => R(...q))).rotateY(-Math.PI / 2), gi = mergeGeos(parts.map((q) => R(...q, 0.09))).rotateY(-Math.PI / 2);
    cap = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#ff3d9a", side: THREE.DoubleSide, fog: false, toneMapped: false }));
    const capInk = new THREE.Mesh(gi, new THREE.MeshBasicMaterial({ color: "#241726", side: THREE.DoubleSide, fog: false, toneMapped: false })); capInk.position.x = 0.04; cap.add(capInk);
    cap.frustumCulled = false; S.add(cap);
  }
  // wind
  const wind = c.wind === 2 ? new Wind(c, c.windX) : null;
  if (wind) S.add(wind.group);
  // splashes
  const splashTex = sprayTex();
  const splashes = main.map(() => {
    const g = new THREE.Group();
    for (let i = 0; i < 40; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: splashTex, color: "#f4f8fa", transparent: true, opacity: 0, depthWrite: false })); g.add(sp); }
    S.add(g); return g;
  });
  const ringTex = tex(256, 256, (cx) => { cx.clearRect(0, 0, 256, 256); cx.strokeStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 5; i++) { cx.lineWidth = 6 - i; cx.beginPath(); cx.ellipse(128, 128, 120 - i * 9, 120 - i * 9, 0, 0, 7); cx.stroke(); } });
  const rings = main.map(() => { const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, opacity: 0, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.y = 0.3; S.add(r); return r; });

  const keys: CamKey[] = o.keys ?? [[0, [1500, 420, 1250], [0, 70, 0], 34]];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), sc = new THREE.Vector3(), pA = new THREE.Vector3(), pB = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), e = new THREE.Euler();
  const d: Def = { w: 0, th: 0 };
  return {
    scene: S,
    update: (t) => {
      const cam = camAt(o.keys ?? keys, t, o.drift ?? 0.3, 4) as { p: THREE.Vector3; q: THREE.Vector3; fov: number; up?: THREE.Vector3 };
      const rg = o.rig, rr = rg ? riders[rg.car] : undefined;
      if (rr) { const xr = rr.x + rr.dir * rr.v * t; cam.q.set(xr, DY + 1, rr.z); cam.p.set(xr - rr.dir * 12, DY + 4, rr.z - 6); }
      sky.position.copy(cam.p);
      // sun + shadow box around what the camera looks at
      const dist = cam.p.distanceTo(cam.q), half = clamp(dist * 0.55, 40, 1100);
      sunL.target.position.copy(cam.q); sunL.position.copy(cam.q).addScaledVector(sunDir, half * 2 + 200);
      const sc2 = sunL.shadow.camera; sc2.left = -half; sc2.right = half; sc2.top = half; sc2.bottom = -half; sc2.near = 1; sc2.far = half * 6 + 600; sc2.updateProjectionMatrix();
      // water drifts with the wind; whitecaps grow with it
      wt.offset.set(0, -t * 0.004); ct.offset.set(t * 0.002, -t * 0.03);
      (caps.material as THREE.MeshBasicMaterial).opacity = clamp(c.windA, 0, 0.6) * (c.wind ? 1 : 0.5) * (md.lamps ? 0.25 : 1); // the galloping months were calm

      const F = fallen(t);
      for (const k of main) k.update(c, t, () => 0);
      for (const k of sides) k.update(c, t, (x) => sideSag(x, F));
      towers[0].rotation.z = 0.03 * F; towers[1].rotation.z = -0.03 * F;
      const lean = (x: number) => (Math.abs(x) >= HALF ? 0 : 0);
      // cables follow the deck edges
      for (let side = 0; side < 2; side++) {
        const zc = side ? GZ : -GZ;
        cxs.forEach((x, i) => {
          const def = deformAt(c, x, t, d);
          const live = main.every((k) => !(x >= k.x0 && x <= k.x1 && t >= k.rel));
          const ex = live ? def.w + zc * Math.sin(def.th) : 0;
          const ax = Math.abs(x), tw = ax >= HALF ? 0 : 1;
          cpts[side][i].set(x + lean(x), cableY(x) + ex * tw + cableDy(x, t, F), zc * (live ? Math.cos(def.th) : 1));
        });
        cables[side].set(cpts[side]);
      }
      // suspenders: deck girder top → cable; snapped ones dangle from the cable
      let n = 0;
      for (let side = 0; side < 2; side++) {
        const zc = side ? GZ : -GZ;
        for (const x of susX) {
          const def = deformAt(c, x, t, d);
          const piece = main.find((k) => x >= k.x0 && x <= k.x1);
          const snapT = piece ? piece.rel - 0.25 - hash(x * 3 + side) * 0.9 : 1e9;
          const ci = Math.round(((x + ANCH) / (2 * ANCH)) * (NC - 1));
          pB.copy(cpts[side][ci]);
          if (t < snapT) {
            mapSec(x, zc, 0.9, def, pA); pA.y += sideSag(x, F);
          } else {
            const tau = t - snapT, len = 6 + hash(x) * 10;
            pA.set(x + Math.sin(tau * 2.1 + x) * 2.5 * Math.exp(-tau / 4), pB.y - len * Math.min(1, 0.4 + tau), pB.z + Math.cos(tau * 1.7 + x) * 2);
          }
          dir.subVectors(pB, pA); const l = Math.max(0.01, dir.length()); dir.divideScalar(l);
          q.setFromUnitVectors(up, dir); sc.set(1, l, 1); m.compose(pA, q, sc); sus.setMatrixAt(n++, m);
        }
      }
      sus.instanceMatrix.needsUpdate = true;
      // lamp posts on the girder tops, tilting with the roll
      let li = 0;
      for (let side = 0; side < 2; side++) {
        const zc = side ? GZ - 0.1 : -GZ + 0.1;
        for (const x of lampX) {
          const piece = main.find((k) => x >= k.x0 && x <= k.x1 && t >= k.rel);
          const def = piece ? piece.frozen![Math.min(piece.frozen!.length - 1, Math.max(0, Math.round(((x - piece.x0) / (piece.x1 - piece.x0)) * (piece.xs.length - 1))))] : deformAt(c, x, t, d);
          mapSec(x, zc, 0.9, def, pA); pA.y += sideSag(x, F);
          e.set(-def.th, side ? 0 : Math.PI, 0); q.setFromEuler(e); // the deck rolls by Rx(-th) (see mapSec)
          sc.set(1, 1, 1);
          if (piece) { // ride along with the falling piece
            pA.applyMatrix4(piece.M); qa.setFromRotationMatrix(piece.M); q.premultiply(qa);
            if (piece.drop > DY + 20) sc.set(0, 0, 0);
          }
          m.compose(pA, q, sc); poles.setMatrixAt(li, m); heads.setMatrixAt(li, m);
          if (halos[li]) { halos[li].position.set(0, 6.85, 0.8).applyMatrix4(m); halos[li].visible = sc.x > 0; }
          li++;
        }
      }
      poles.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
      // riders sit on the road surface and roll with it
      for (const r of riders) {
        const x = r.x + r.dir * r.v * t;
        const def = deformAt(c, x, t, d);
        const dd = deformAt(c, x + 2, t, { w: 0, th: 0 });
        const slide = r.v === 0 && !r.tip ? -c.slide * Math.sin(def.th * 2.2) : 0;
        mapSec(x, r.z + slide, 0.02, def, pA);
        e.set(-def.th, r.dir < 0 ? Math.PI : 0, 0, "XYZ"); q.setFromEuler(e); // roll with the road (mapSec rolls by Rx(-th))
        qa.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.atan2(dd.w - def.w, 2) * r.dir); q.multiply(qa);
        if (r.tip) { const tu = c.tipAt < -1e8 ? 1 : ease(clamp((t - c.tipAt) / 0.9)); qa.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2 * 0.98 * tu); q.multiply(qa); pA.y += 1.1 * tu; }
        r.g.position.copy(pA); r.g.quaternion.copy(q);
        const piece = main.find((k) => x >= k.x0 && x <= k.x1 && t >= k.rel);
        if (piece) { r.g.position.applyMatrix4(piece.M); qa.setFromRotationMatrix(piece.M); r.g.quaternion.premultiply(qa); r.g.visible = piece.drop < DY + 10; }
      }
      if (rg && rr) {
        rr.g.updateMatrixWorld();
        const u = ease(clamp((t - rg.t0) / Math.max(0.01, rg.t1 - rg.t0)));
        cam.p.fromArray(rg.a[0]).lerp(pB.fromArray(rg.b[0]), u).applyMatrix4(rr.g.matrixWorld);
        cam.q.fromArray(rg.a[1]).lerp(pB.fromArray(rg.b[1]), u).applyMatrix4(rr.g.matrixWorld);
        cam.fov = rg.a[2] + (rg.b[2] - rg.a[2]) * u;
        if (rg.roll) cam.up = new THREE.Vector3(0, 1, 0).lerp(new THREE.Vector3(0, 1, 0).applyQuaternion(rr.g.quaternion), rg.roll).normalize();
      }
      wind?.update(t);
      if (cap) { deformAt(c, c.cut, t, d); cap.position.set(c.cut - 0.02, DY + d.w, 0); cap.rotation.set(-d.th, 0, 0); cap.visible = t < c.fall; }
      // splashes where pieces hit the water: a spray wall along the piece, then a spreading foam ring
      main.forEach((k, i) => {
        const tHit = k.rel + 1.1 * 0.7 + Math.sqrt((2 * DY) / G);
        const tau = t - tHit, g = splashes[i], ring = rings[i], len = k.x1 - k.x0;
        g.children.forEach((ch, j) => {
          const sp = ch as THREE.Sprite, mat = sp.material as THREE.SpriteMaterial;
          if (tau < 0 || tau > 10) { mat.opacity = 0; return; }
          const r1 = hash(j * 3 + i), r2 = hash(j * 7 + i * 5), xm = k.x0 + len * (0.04 + 0.92 * r1);
          const vy = 14 + r2 * 34, yy = Math.max(0, vy * tau - 0.5 * G * tau * tau);
          sp.position.set(xm, yy + 3, (r2 - 0.5) * 22 + tau * 4);
          sp.scale.setScalar(14 + 26 * easeOut(tau / 2.5) + r1 * 16);
          mat.opacity = 0.9 * ramp(tau, 0, 0.15) * (1 - ramp(tau, 2.5, 10));
        });
        const rm = ring.material as THREE.MeshBasicMaterial;
        if (tau < 0) { rm.opacity = 0; } else {
          const R = 20 + 22 * tau;
          ring.position.set((k.x0 + k.x1) / 2, 0.3, 2 + tau * 3); ring.scale.set(len + R * 2, R * 2.2, 1); rm.opacity = 0.7 * (1 - ramp(tau, 1, 16));
        }
      });
      // camera bolted to the deck: the whole frame rolls with the road at the camera's station
      if (c.camDeck) {
        const dc = deformAt(c, cam.p.x, t, { w: 0, th: 0 }), cs = Math.cos(dc.th), sn = Math.sin(dc.th);
        const roll = (v: THREE.Vector3) => { const y = v.y - DY, z = v.z; v.set(v.x, DY + dc.w + z * sn + y * cs, z * cs - y * sn); };
        roll(cam.p); roll(cam.q);
        (cam as { up?: THREE.Vector3 }).up = new THREE.Vector3(0, cs, -sn);
      }
      // handheld: a little organic drift of the aim (fraction of the look distance)
      if (o.shake) {
        const A = o.shake * cam.p.distanceTo(cam.q), nz = (f: number, sd: number) => Math.sin(t * f + sd) * 0.5 + Math.sin(t * f * 2.17 + sd * 1.7) * 0.3 + Math.sin(t * f * 4.31 + sd * 2.3) * 0.2;
        dir.copy(cam.q).sub(cam.p).normalize();
        const rt = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize(), uv = new THREE.Vector3().crossVectors(rt, dir);
        cam.q.addScaledVector(rt, nz(1.7, 1) * A).addScaledVector(uv, nz(2.1, 4) * A);
      }
      if (castRig) castRig.update(t, cam.p, (x, z, out) => mapSec(x, z, 0.02, deformAt(c, x, t, dP), out), riders[0]?.g);
      return cam;
    },
  };
};
