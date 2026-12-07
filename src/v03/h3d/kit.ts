// Blueprint Files · 3D cartoon kit: toon materials (3-step ramp), ink outlines (inverted hull), painted canvas textures,
// glow sprites and small math helpers. Everything is code-made (no downloaded assets).
import * as THREE from "three";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (k: number) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
export const easeBack = (k: number) => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const hash = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------- toon shading ----------------
let RAMP: THREE.DataTexture | null = null;
const ramp3 = () => {
  if (RAMP) return RAMP;
  const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 220, 220, 220, 255, 255, 255, 255, 255]);
  RAMP = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat);
  RAMP.minFilter = RAMP.magFilter = THREE.NearestFilter;
  RAMP.needsUpdate = true;
  return RAMP;
};
const MATS = new Map<string, THREE.Material>();
export const toon = (color: string, o: { map?: THREE.Texture; emissive?: string; ei?: number; key?: string; side?: THREE.Side; transparent?: boolean; opacity?: number } = {}) => {
  const k = o.key ?? `${color}|${o.map?.uuid ?? ""}|${o.emissive ?? ""}|${o.ei ?? 0}|${o.side ?? 0}|${o.opacity ?? 1}`;
  let m = MATS.get(k);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: ramp3(), map: o.map ?? null, emissive: o.emissive ?? "#000000", emissiveIntensity: o.ei ?? 1,
      side: o.side ?? THREE.FrontSide, transparent: o.transparent, opacity: o.opacity ?? 1 });
    MATS.set(k, m);
  }
  return m;
};
export const flat = (color: string, o: { opacity?: number; additive?: boolean; map?: THREE.Texture; side?: THREE.Side; fog?: boolean } = {}) =>
  new THREE.MeshBasicMaterial({ color, map: o.map ?? null, transparent: o.opacity !== undefined || !!o.additive || !!o.map, opacity: o.opacity ?? 1,
    blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !o.additive, side: o.side ?? THREE.FrontSide, fog: o.fog ?? true });

// ---------------- ink outline (inverted hull) ----------------
const INKS = new Map<number, THREE.ShaderMaterial>();
export const inkMat = (w: number, color = "#241726") => {
  const k = Math.round(w * 10000);
  let m = INKS.get(k);
  if (!m) {
    m = new THREE.ShaderMaterial({
      uniforms: { uW: { value: w }, uC: { value: new THREE.Color(color) } },
      vertexShader: `uniform float uW; void main(){ vec3 p = position + normalize(normal) * uW; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0); }`,
      side: THREE.BackSide,
    });
    INKS.set(k, m);
  }
  return m;
};
/** a mesh plus its outline hull; returns the mesh (the hull is its child, so transforms carry it) */
export const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, o: { ink?: number; cast?: boolean; recv?: boolean } = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  if (o.ink) { const h = new THREE.Mesh(geo, inkMat(o.ink)); h.castShadow = false; h.receiveShadow = false; m.add(h); }
  return m;
};
export const place = <T extends THREE.Object3D>(o: T, p: [number, number, number], r: [number, number, number] = [0, 0, 0], s: number | [number, number, number] = 1): T => {
  o.position.set(...p); o.rotation.set(...r);
  if (typeof s === "number") o.scale.setScalar(s); else o.scale.set(...s);
  return o;
};
export const box = (w: number, h: number, d: number, mat: THREE.Material, p: [number, number, number], ink = 0, r: [number, number, number] = [0, 0, 0]) =>
  place(mesh(new THREE.BoxGeometry(w, h, d), mat, { ink }), p, r);

// ---------------- painted textures ----------------
export const tex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!; draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  return t;
};
export const cobbleTex = (rep: [number, number], base = "#4a4f63", seed = 1) => tex(512, 512, (c) => {
  c.fillStyle = "#23222e"; c.fillRect(0, 0, 512, 512);
  const n = 12, s = 512 / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y % 2) * s * 0.5, j = hash(seed + x * 13 + y * 7);
    const col = new THREE.Color(base).offsetHSL(0, 0, (j - 0.5) * 0.08);
    c.fillStyle = "#" + col.getHexString();
    const r = 9;
    const X = x * s + o + 3, Y = y * s + 3, W = s - 6, H = s - 6;
    c.beginPath(); c.roundRect(X, Y, W, H, r); c.fill();
    c.fillStyle = "rgba(255,255,255,0.07)"; c.beginPath(); c.roundRect(X + 4, Y + 4, W - 14, 6, 3); c.fill();
    if (o) { c.fillStyle = "#" + col.getHexString(); c.beginPath(); c.roundRect(X - 512, Y, W, H, r); c.fill(); }
  }
}, rep);
export const stoneTex = (rep: [number, number], base = "#cfc6b8", line = "#8f8578") => tex(512, 512, (c) => {
  c.fillStyle = line; c.fillRect(0, 0, 512, 512);
  const rows = 8, h = 512 / rows;
  for (let y = 0; y < rows; y++) {
    const cols = 4, w = 512 / cols, o = (y % 2) * w * 0.5;
    for (let x = -1; x < cols; x++) {
      const col = new THREE.Color(base).offsetHSL(0, 0, (hash(x * 3 + y * 11) - 0.5) * 0.06);
      c.fillStyle = "#" + col.getHexString(); c.fillRect(x * w + o + 3, y * h + 3, w - 6, h - 6);
    }
  }
}, rep);
/** a facade: rows x cols windows, some lit (warm), the rest dark blue glass */
export const facadeTex = (rows: number, cols: number, wall: string, seed: number, litP = 0.25, door = false) => tex(512, 512, (c) => {
  c.fillStyle = wall; c.fillRect(0, 0, 512, 512);
  // brick hint
  c.strokeStyle = "rgba(0,0,0,0.08)"; c.lineWidth = 2;
  for (let y = 0; y < 512; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
  const mx = 40, my = 50, cw = (512 - 2 * mx) / cols, rh = (512 - 2 * my) / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (door && y === rows - 1 && x === Math.floor(cols / 2)) {
      c.fillStyle = "#3a2418"; c.fillRect(mx + x * cw + cw * 0.15, my + y * rh + rh * 0.1, cw * 0.7, rh * 0.9 + my); continue;
    }
    const X = mx + x * cw + cw * 0.2, Y = my + y * rh + rh * 0.16, W = cw * 0.6, H = rh * 0.68;
    const lit = hash(seed * 17 + x * 5 + y * 31) < litP;
    c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(X - 6, Y - 6, W + 12, H + 14);
    c.fillStyle = lit ? "#ffc56b" : "#1c2340"; c.fillRect(X, Y, W, H);
    if (lit) { c.fillStyle = "#ffe2a8"; c.fillRect(X + 4, Y + 4, W - 8, H * 0.45); }
    c.fillStyle = "rgba(255,255,255,0.75)"; c.fillRect(X - 6, Y + H + 2, W + 12, 6);
    c.fillStyle = lit ? "#b07a3a" : "#0e1226"; c.fillRect(X + W / 2 - 2, Y, 4, H); c.fillRect(X, Y + H * 0.45, W, 4);
  }
});
/** emissive mask for the facade (only the lit windows glow) */
export const facadeGlow = (rows: number, cols: number, seed: number, litP = 0.25) => tex(512, 512, (c) => {
  c.fillStyle = "#000"; c.fillRect(0, 0, 512, 512);
  const mx = 40, my = 50, cw = (512 - 2 * mx) / cols, rh = (512 - 2 * my) / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const X = mx + x * cw + cw * 0.2, Y = my + y * rh + rh * 0.16, W = cw * 0.6, H = rh * 0.68;
    if (hash(seed * 17 + x * 5 + y * 31) < litP) { c.fillStyle = "#ffb75a"; c.fillRect(X, Y, W, H); }
  }
});
export const strataTex = () => tex(512, 512, (c) => {
  const bands = ["#5a3f2c", "#6b4b33", "#4d3526", "#5e4430", "#463024", "#553b2a"];
  let y = 0, i = 0;
  while (y < 512) { const h = 40 + hash(i * 9) * 70; c.fillStyle = bands[i % bands.length]; c.fillRect(0, y, 512, h + 2); y += h; i++; }
  for (let k = 0; k < 160; k++) { c.fillStyle = `rgba(${hash(k) > 0.5 ? "30,20,14" : "140,110,80"},0.5)`; c.beginPath(); c.ellipse(hash(k * 3) * 512, hash(k * 7) * 512, 3 + hash(k * 5) * 9, 2 + hash(k * 2) * 5, 0, 0, 7); c.fill(); }
}, [2, 2]);
export const concreteTex = (rep: [number, number], base = "#8b8f9c") => tex(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(${hash(k) > 0.5 ? "0,0,0" : "255,255,255"},${0.03 + hash(k * 3) * 0.05})`; c.fillRect(hash(k * 5) * 256, hash(k * 7) * 256, 2, 2); }
  c.strokeStyle = "rgba(0,0,0,0.18)"; c.lineWidth = 2; c.strokeRect(1, 1, 254, 254);
}, rep);
export const tileFloorTex = (rep: [number, number]) => tex(256, 256, (c) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? "#8c8a86" : "#a7a49e"; c.fillRect(x * 128, y * 128, 128, 128); }
  c.strokeStyle = "rgba(0,0,0,0.2)"; c.lineWidth = 3; for (let i = 0; i <= 2; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, 256); c.moveTo(0, i * 128); c.lineTo(256, i * 128); c.stroke(); }
}, rep);
export const grassTex = (rep: [number, number]) => tex(256, 256, (c) => {
  c.fillStyle = "#5e8a3c"; c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 700; k++) { const g = hash(k) > 0.5; c.strokeStyle = g ? "#6f9c45" : "#4f7632"; c.lineWidth = 2; const x = hash(k * 3) * 256, y = hash(k * 7) * 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(k * 11) - 0.5) * 6, y - 8); c.stroke(); }
  for (let k = 0; k < 40; k++) { c.fillStyle = hash(k * 13) > 0.5 ? "#8a6a3a" : "#a07a42"; c.beginPath(); c.ellipse(hash(k * 17) * 256, hash(k * 19) * 256, 5, 3, hash(k) * 3, 0, 7); c.fill(); }
}, rep);
/** a sign: text on a panel */
export const signTex = (text: string, sub: string, bg: string, fg: string, w = 1024, h = 256) => {
  const t = tex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `700 ${Math.round(h * 0.38)}px "Bebas Neue", "Chakra Petch", sans-serif`; c.fillText(text, w / 2, sub ? h * 0.42 : h / 2);
    if (sub) { c.font = `600 ${Math.round(h * 0.16)}px "Chakra Petch", sans-serif`; c.fillText(sub, w / 2, h * 0.76); }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};
let GLOW: THREE.Texture | null = null;
export const glowTex = () => GLOW ??= tex(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,0.55)"); g.addColorStop(0.6, "rgba(255,255,255,0.12)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
});
export const glow = (color: string, size: number, opacity = 1) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size);
  return s;
};
let PUFF: THREE.Texture | null = null;
export const puffTex = () => PUFF ??= tex(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 60);
  g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.5, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill();
});

// ---------------- camera rig ----------------
/** key: [time, pos, target, fov]; smooth (eased) between keys, plus a light handheld drift */
export type CamKey = [number, [number, number, number], [number, number, number], number];
export const camAt = (keys: CamKey[], t: number, drift = 0.02, seed = 1) => {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = a === b ? 0 : ease(ramp(t, a[0], b[0]));
  const p = V(mix(a[1][0], b[1][0], k), mix(a[1][1], b[1][1], k), mix(a[1][2], b[1][2], k));
  const q = V(mix(a[2][0], b[2][0], k), mix(a[2][1], b[2][1], k), mix(a[2][2], b[2][2], k));
  const fov = mix(a[3], b[3], k);
  const w = (f: number, s: number) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.3 + s * 3) * 0.4;
  p.x += w(0.9, seed) * drift; p.y += w(0.7, seed + 2) * drift; q.x += w(0.8, seed + 4) * drift * 0.6; q.y += w(1.1, seed + 6) * drift * 0.6;
  return { p, q, fov };
};
