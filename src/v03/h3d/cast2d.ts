// Blueprint Files · the cast as toon3d-style flat ink cards (src/styles/toon3d look), plus their hand-held props
// drawn on the same canvas. A Card2D is a camera-facing billboard in the 3D scene; it redraws only when its pose changes.
import * as THREE from "three";
import { Pen, bodyFront, headOnCard, INK, SKINS, Outfit, FrontOpts } from "./toon2d";

export const THIEF2: Outfit = { jacket: "#2b2d3a", pants: "#262833", boots: INK, hat: "beanie", hatCol: "#4a5068", mask: "#141218", skin: SKINS[1], belt: null };
export const THIEF2B: Outfit = { jacket: "#4a3b5c", pants: "#2a2632", boots: INK, hat: "beanie", hatCol: "#7a3a34", mask: "#141218", skin: SKINS[3], belt: null, build: "stout" };
export const GUARD2: Outfit = { jacket: "#3a5a8c", pants: "#26324f", boots: INK, hat: "peaked", hatCol: "#22304f", cockade: "#c9a33a", plume: "#e8c45a",
  moustache: "#5a3a22", build: "stout", buttons: "#e8c45a", belt: null, skin: SKINS[0] };
export const TRADER2: Outfit = { jacket: "#3b4256", pants: "#2a2f40", boots: INK, hat: "hair", hair: "#4a3a30", skin: SKINS[1], buttons: "#c9ced9", belt: null };
export const GENIUS2: Outfit = { jacket: "#2f5d63", pants: "#23303a", boots: INK, hat: "beanie", hatCol: "#3f7f86", mask: "#141218", glasses: true, skin: SKINS[0], belt: null };
export const MONSTER2: Outfit = { jacket: "#5a3d2e", pants: "#2b2a30", boots: INK, hat: "beanie", hatCol: "#3a3a44", mask: "#141218", skin: SKINS[2], belt: null, build: "stout" };
export const KEYS2: Outfit = { jacket: "#6a5a2a", pants: "#2a2a32", boots: INK, hat: "beanie", hatCol: "#c9a33a", mask: "#141218", skin: SKINS[1], belt: null };
export const COP2: Outfit = { jacket: "#28324d", pants: "#1e2436", boots: INK, hat: "peaked", hatCol: "#1c2236", cockade: "#d9dde6", plume: "#d9dde6",
  buttons: "#d9dde6", belt: null, skin: SKINS[3] };

type P2 = [number, number];
/** extra things drawn after the body, in card units (600 x 1000, soles at y 975) */
export type Extra =
  | { k: "spray"; at: P2; ang: number }
  | { k: "sack"; at: P2 }
  | { k: "torch"; at: P2; ang: number }
  | { k: "cup"; at: P2 }
  | { k: "glass"; at: P2; ang: number }
  | { k: "case"; at: P2 }
  | { k: "keys"; at: P2 }
  | { k: "tape"; at: P2 }
  | { k: "crank"; at: P2; ang: number };

const MAIN: Record<string, string> = { spray: "#e0457a" };
export const drawExtra = (p: Pen, e: Extra) => {
  const g = p.g;
  const [x, y] = e.at;
  g.save(); g.translate(x, y);
  if ("ang" in e) g.rotate(e.ang);
  if (e.k === "spray") {
    // hairspray can, nozzle up (-y)
    p.poly([[-15, -62], [15, -62], [15, 18], [-15, 18]], MAIN.spray, 5);
    p.poly([[-15, -20], [15, -20], [15, -4], [-15, -4]], "#f6e7a8", 0);
    p.poly([[-12, -76], [12, -76], [15, -62], [-15, -62]], "#c9ced9", 5);
    p.poly([[-5, -90], [9, -90], [9, -76], [-5, -76]], "#ffffff", 4);
    p.stroke([[-9, -52], [-9, 10]], 3, "rgba(255,255,255,0.55)");
  } else if (e.k === "sack") {
    p.poly([[-6, -10], [6, -10], [12, 14], [-12, 14]], "#6a4a32", 5);
    const pts: P2[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; pts.push([Math.cos(a) * 62 * (1 + 0.06 * Math.sin(a * 3)), 72 + Math.sin(a) * 66]); }
    p.poly(pts, "#7a5638", 6);
    p.stroke([[-30, 40], [-12, 64]], 3, "#5a3e28"); p.stroke([[22, 60], [36, 92]], 3, "#5a3e28");
    p.ell(0, 72, 18, 18, "#e8c45a", 3); p.g.fillStyle = INK; p.g.font = "bold 26px sans-serif"; p.g.textAlign = "center"; p.g.textBaseline = "middle"; p.g.fillText("$", 0, 73);
  } else if (e.k === "torch") {
    p.poly([[-9, -10], [9, -10], [9, 60], [-9, 60]], "#2a2d36", 4);
    p.poly([[-15, -30], [15, -30], [9, -10], [-9, -10]], "#2a2d36", 4);
    p.ell(0, -30, 15, 5, "#fff3c4", 3);
  } else if (e.k === "cup") {
    p.poly([[-20, -26], [20, -26], [16, 26], [-16, 26]], "#f3efe4", 5);
    p.poly([[-20, -26], [20, -26], [19, -18], [-19, -18]], "#8a5a3a", 3);
    p.arc(22, 0, 10, 12, -80, 80, 5);
  } else if (e.k === "glass") {
    p.poly([[-7, 0], [7, 0], [7, 70], [-7, 70]], "#7a4a2a", 4);
    p.ell(0, -42, 44, 44, "rgba(207,233,255,0.45)", 7);
    p.arc(-12, -54, 22, 22, 200, 260, 4, "rgba(255,255,255,0.8)");
  } else if (e.k === "case") {
    p.poly([[-8, -12], [8, -12], [8, 4], [-8, 4]], "#3a2a1e", 4);
    p.poly([[-58, 4], [58, 4], [58, 86], [-58, 86]], "#6b4a2e", 6);
    p.stroke([[-58, 40], [58, 40]], 3, "#4a3220"); p.poly([[-8, 32], [8, 32], [8, 48], [-8, 48]], "#d8b04a", 3);
  } else if (e.k === "keys") {
    p.ell(0, 14, 22, 22, null, 5);
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(-0.6 + i * 0.4); p.poly([[-5, 30], [5, 30], [5, 92], [-5, 92]], "#d8b04a", 4); p.poly([[5, 74], [18, 74], [18, 82], [5, 82]], "#d8b04a", 3); p.ell(0, 30, 11, 11, "#d8b04a", 4); g.restore(); }
  } else if (e.k === "tape") {
    p.ell(0, 0, 30, 30, "#e9e2c9", 6); p.ell(0, 0, 13, 13, "#8a8478", 4); p.poly([[24, -8], [70, -18], [72, -4], [26, 6]], "#e9e2c9", 4);
  } else if (e.k === "crank") {
    p.stroke([[0, 0], [0, -70]], 9, "#9aa3b5"); p.stroke([[0, -70], [60, -70]], 9, "#9aa3b5"); p.ell(60, -70, 12, 12, "#c9654a", 4);
  }
  g.restore();
};

export type CardPose = {
  x: number; y?: number; z: number; scale?: number; mirror?: boolean;
  fo: FrontOpts; extras?: Extra[];
};

const SU = 0.00216; // world metres per card unit (toon3d's scale)
export class Card2D {
  mesh: THREE.Mesh;
  shadow: THREE.Mesh;
  private cv: HTMLCanvasElement;
  private tex: THREE.CanvasTexture;
  private key = "";
  head: [number, number, number];
  constructor(public o: Outfit, parent: THREE.Object3D, public seed = 3, px = 1200, tint = "#ffffff") {
    this.cv = document.createElement("canvas"); this.cv.width = px * 0.6; this.cv.height = px;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU).translate(0, (1000 / 2 - 975) * -SU, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, color: tint, side: THREE.DoubleSide, fog: false }));
    this.mesh.renderOrder = 2;
    // a depth-only stand-in so the card can cast a soft shadow on the floor
    this.mesh.castShadow = false;
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), new THREE.MeshBasicMaterial({ color: "#120c1a", transparent: true, opacity: 0.32, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.set(1, 0.55, 1);
    parent.add(this.mesh, this.shadow);
    this.head = headOnCard(o, seed, "stand");
  }
  /** card units -> local metres (for placing 3D things at a hand) */
  static toLocal(c: P2): [number, number] { return [(c[0] - 300) * SU, (975 - c[1]) * SU]; }
  set(p: CardPose) {
    const s = p.scale ?? 1;
    this.mesh.position.set(p.x, p.y ?? 0, p.z);
    this.mesh.scale.set(p.mirror ? -s : s, s, s);
    this.shadow.position.set(p.x, Math.max(0, p.y ?? 0) * 0 + 0.012, p.z);
    this.shadow.scale.set(s, 0.55 * s, s);
    const fo: FrontOpts = { seed: this.seed, ...p.fo };
    const key = JSON.stringify([fo, p.extras ?? []], (_k, v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v));
    if (key === this.key) return;
    this.key = key;
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.setTransform(this.cv.width / 600, 0, 0, this.cv.height / 1000, 0, 0);
    const pen = new Pen(g);
    const ex = p.extras ?? [];
    bodyFront(pen, this.o, fo);
    pen.rot = null;
    for (const e of ex) drawExtra(pen, e);
    this.tex.needsUpdate = true;
  }
  /** turn to face the camera position (about y only) */
  face(cam: THREE.Vector3) {
    const dx = cam.x - this.mesh.position.x, dz = cam.z - this.mesh.position.z;
    this.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
    this.mesh.updateMatrixWorld(true);
  }
  /** a point in card units -> world (call after face) */
  cardToWorld(c: P2) { const [x, y] = Card2D.toLocal(c); return this.mesh.localToWorld(new THREE.Vector3(x, y, 0.02)); }
  headWorld() { const [x, y] = Card2D.toLocal([this.head[0], this.head[1]]); return new THREE.Vector3(this.mesh.position.x + x * this.mesh.scale.x, this.mesh.position.y + y * this.mesh.scale.y, this.mesh.position.z); }
}
