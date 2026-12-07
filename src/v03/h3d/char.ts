// Blueprint Files · chunky 3D cartoon characters (big head, bean body, ink outlines, toon ramp). Built from primitives,
// posed every frame by set(pose). Faces +z. Feet at y = 0. Generic cartoon people only (no real likeness).
import * as THREE from "three";
import { toon, mesh, place, mix, clamp } from "./kit";

export type Expr = "neutral" | "sneaky" | "shock" | "worried" | "focus" | "happy" | "smug";
export type Look = {
  skin: string; shirt: string; pants: string; shoes: string; hair?: string;
  hat?: "beanie" | "guard" | "police" | "none"; hatCol?: string; badge?: string;
  mask?: boolean; mustache?: string; stout?: number; gloves?: string; stripes?: string; tie?: string;
};
export type Pose = {
  x: number; y?: number; z: number; yaw?: number; lean?: number; side?: number;
  /** walk phase (radians) and amplitude 0..1 */
  walk?: number; amp?: number; tiptoe?: number;
  /** arms: [forward raise, outward raise, elbow-ish twist] radians */
  armL?: [number, number, number?]; armR?: [number, number, number?];
  head?: [number, number, number?]; look?: [number, number];
  expr?: Expr; blink?: number; squash?: number; bob?: number;
};

const EX: Record<Expr, { lid: number; by: number; bu: number; mouth: "smile" | "o" | "flat" | "grin" | "smirk"; pupil: number }> = {
  neutral: { lid: 0.12, by: 0, bu: 0, mouth: "smile", pupil: 1 },
  sneaky: { lid: 0.42, by: -0.02, bu: -0.55, mouth: "smirk", pupil: 1 },
  shock: { lid: -0.05, by: 0.07, bu: 0.35, mouth: "o", pupil: 0.72 },
  worried: { lid: 0.05, by: 0.03, bu: 0.7, mouth: "flat", pupil: 0.95 },
  focus: { lid: 0.32, by: -0.015, bu: -0.25, mouth: "flat", pupil: 1 },
  happy: { lid: 0.1, by: 0.02, bu: 0.1, mouth: "grin", pupil: 1 },
  smug: { lid: 0.38, by: 0.0, bu: -0.2, mouth: "smirk", pupil: 1 },
};

const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 6, 14);
const sph = (r: number, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);
const INK = 0.012;

export class Char {
  root = new THREE.Group();
  body = new THREE.Group();
  head = new THREE.Group();
  legs: THREE.Group[] = [];
  arms: THREE.Group[] = [];
  hands: THREE.Group[] = [];
  lids: THREE.Mesh[] = [];
  pupils: THREE.Group[] = [];
  brows: THREE.Mesh[] = [];
  mouths: Record<string, THREE.Object3D> = {};
  constructor(public look: Look, parent: THREE.Object3D) {
    const L = look, st = L.stout ?? 1;
    const Mskin = toon(L.skin), Mshirt = toon(L.shirt), Mpants = toon(L.pants), Mshoe = toon(L.shoes);
    const Mdark = toon("#1a1620"), Mwhite = toon("#fbfaf6"), Mhand = toon(L.gloves ?? L.skin);
    // legs + shoes
    for (const s of [-1, 1]) {
      const g = place(new THREE.Group(), [s * 0.13 * st, 0.62, 0]);
      g.add(place(mesh(cap(0.1, 0.34), Mpants, { ink: INK }), [0, -0.28, 0]));
      g.add(place(mesh(sph(0.13), Mshoe, { ink: INK }), [0, -0.56, 0.06], [0, 0, 0], [0.95, 0.62, 1.45]));
      this.body.add(g); this.legs.push(g);
    }
    // torso (pear lathe), pants band, belt
    const prof = [[0, 0], [0.27, 0.0], [0.33, 0.14], [0.34, 0.3], [0.3, 0.46], [0.2, 0.58], [0.08, 0.63], [0, 0.63]].map(([r, y]) => new THREE.Vector2(r, y));
    let shirtMap: THREE.Texture | undefined;
    if (L.stripes) {
      const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const c = cv.getContext("2d")!;
      c.fillStyle = L.shirt; c.fillRect(0, 0, 64, 64); c.fillStyle = L.stripes; for (let y = 0; y < 64; y += 16) c.fillRect(0, y, 64, 8);
      shirtMap = new THREE.CanvasTexture(cv); shirtMap.colorSpace = THREE.SRGBColorSpace; shirtMap.wrapS = shirtMap.wrapT = THREE.RepeatWrapping; shirtMap.repeat.set(1, 1);
    }
    const torso = place(mesh(new THREE.LatheGeometry(prof, 28), shirtMap ? toon("#ffffff", { map: shirtMap }) : Mshirt, { ink: INK }), [0, 0.52, 0], [0, 0, 0], [st, 1, st * 0.92]);
    this.body.add(torso);
    this.body.add(place(mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.16, 28), Mpants, { ink: INK }), [0, 0.6, 0], [0, 0, 0], [st, 1, st * 0.92]));
    this.body.add(place(mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.045, 28), Mdark), [0, 0.69, 0], [0, 0, 0], [st, 1, st * 0.92]));
    if (L.tie) this.body.add(place(mesh(new THREE.ConeGeometry(0.05, 0.26, 4), toon(L.tie), { ink: 0.006 }), [0, 0.98, 0.3 * st], [Math.PI, 0, 0], [1, 1, 0.4]));
    if (L.badge) this.body.add(place(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 6), toon(L.badge, { emissive: L.badge, ei: 0.15 }), { ink: 0.005 }), [-0.17 * st, 0.98, 0.28 * st], [Math.PI / 2 - 0.25, 0, 0]));
    // arms (shoulder pivots) + hands
    for (const s of [-1, 1]) {
      const g = place(new THREE.Group(), [s * 0.31 * st, 1.0, 0]);
      g.add(place(mesh(cap(0.075, 0.3), L.stripes ? toon("#ffffff", { map: shirtMap }) : Mshirt, { ink: INK }), [0, -0.2, 0]));
      const h = place(new THREE.Group(), [0, -0.44, 0]);
      h.add(mesh(sph(0.095), Mhand, { ink: INK }));
      g.add(h);
      this.body.add(g); this.arms.push(g); this.hands.push(h);
    }
    // head
    this.head.position.set(0, 1.12, 0);
    const H = place(new THREE.Group(), [0, 0.3, 0]);
    this.head.add(H);
    H.add(mesh(sph(0.34, 32, 24), Mskin, { ink: 0.014 }));
    for (const s of [-1, 1]) H.add(place(mesh(sph(0.075), Mskin, { ink: INK }), [s * 0.33, 0, 0], [0, 0, 0], [0.6, 1, 1]));
    H.add(place(mesh(sph(0.065), toon(new THREE.Color(L.skin).offsetHSL(0, 0.05, -0.06).getStyle()), { ink: 0.008 }), [0, -0.05, 0.335], [0, 0, 0], [1.1, 0.95, 1]));
    if (L.mask) H.add(mesh(new THREE.SphereGeometry(0.348, 40, 20, 0, Math.PI * 2, 1.12, 0.42), Mdark));
    // eyes: white ellipsoid, pupil, highlight, lid (child of the eye so it shares the squash)
    for (const s of [-1, 1]) {
      const eye = place(mesh(sph(0.085), Mwhite, { ink: 0.008 }), [s * 0.125, 0.07, 0.3], [0, s * 0.3, 0], [1, 1.22, 0.75]);
      const pg = new THREE.Group(); eye.add(pg);
      pg.add(place(mesh(sph(0.045), Mdark, { cast: false }), [0, 0, 0.074], [0, 0, 0], [1, 1, 0.45]));
      pg.add(place(new THREE.Mesh(sph(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" })), [0.016, 0.018, 0.094]));
      const lid = mesh(new THREE.SphereGeometry(0.092, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), L.mask ? Mdark : Mskin, { cast: false });
      eye.add(lid); this.lids.push(lid); this.pupils.push(pg);
      H.add(eye);
      const brow = place(mesh(cap(0.022, 0.11), toon(L.hair ?? "#2a1d18"), { cast: false }), [s * 0.13, 0.22, 0.31], [0, s * 0.25, Math.PI / 2]);
      H.add(brow); this.brows.push(brow);
    }
    if (L.mustache) for (const s of [-1, 1]) H.add(place(mesh(sph(0.06), toon(L.mustache), { ink: 0.006 }), [s * 0.055, -0.115, 0.31], [0, 0, s * -0.35], [1.25, 0.55, 0.7]));
    // mouths (one visible at a time)
    const Mm = toon("#5a1c22"), mz = 0.305, my = -0.19;
    this.mouths.smile = place(mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 18, Math.PI), Mdark, { cast: false }), [0, my + 0.03, mz], [0.25, 0, Math.PI]);
    this.mouths.smirk = place(mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 18, Math.PI * 0.8), Mdark, { cast: false }), [0.03, my + 0.03, mz], [0.25, 0.2, Math.PI + 0.35]);
    this.mouths.flat = place(mesh(cap(0.013, 0.08), Mdark, { cast: false }), [0, my + 0.01, mz + 0.005], [0, 0, Math.PI / 2]);
    this.mouths.o = place(mesh(sph(0.07), Mm, { ink: 0.008, cast: false }), [0, my - 0.01, mz - 0.02], [0, 0, 0], [0.8, 1.05, 0.45]);
    this.mouths.grin = place(mesh(new THREE.SphereGeometry(0.085, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Mm, { ink: 0.008, cast: false }), [0, my + 0.035, mz - 0.03], [0.2, 0, 0], [1, 0.8, 0.5]);
    for (const m of Object.values(this.mouths)) H.add(m);
    // hats
    const hc = L.hatCol ?? "#22242c";
    if (L.hat === "beanie") {
      H.add(place(mesh(new THREE.SphereGeometry(0.36, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), toon(hc), { ink: INK }), [0, 0.05, 0]));
      H.add(place(mesh(new THREE.TorusGeometry(0.345, 0.05, 10, 32), toon(new THREE.Color(hc).offsetHSL(0, 0, 0.05).getStyle()), { ink: INK }), [0, 0.12, 0], [Math.PI / 2, 0, 0], [1, 1, 1]));
    } else if (L.hat === "guard" || L.hat === "police") {
      H.add(place(mesh(new THREE.CylinderGeometry(0.37, 0.33, 0.16, 32), toon(hc), { ink: INK }), [0, 0.3, 0]));
      H.add(place(mesh(new THREE.CylinderGeometry(0.4, 0.38, 0.06, 32), toon(hc), { ink: INK }), [0, 0.4, -0.01], [-0.08, 0, 0]));
      H.add(place(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 24, 1, false, -Math.PI / 2, Math.PI), toon("#111114"), { ink: 0.008 }), [0, 0.22, 0.27], [0.25, 0, 0], [1.2, 1, 0.9]));
      H.add(place(mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.04, 32), toon(L.hat === "police" ? "#e8e8ea" : "#c9a33a")), [0, 0.25, 0]));
      if (L.badge) H.add(place(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 6), toon(L.badge, { emissive: L.badge, ei: 0.2 }), { ink: 0.005 }), [0, 0.33, 0.34], [Math.PI / 2 - 0.1, 0, 0]));
    } else {
      H.add(place(mesh(new THREE.SphereGeometry(0.355, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.32), toon(L.hair ?? "#2a1d18"), { ink: INK }), [0, 0.02, -0.02]));
    }
    this.body.add(this.head);
    this.root.add(this.body);
    parent.add(this.root);
  }
  /** attach a prop to a hand (0 = left, 1 = right) */
  hold(i: number, o: THREE.Object3D) { this.hands[i].add(o); return o; }
  set(p: Pose) {
    const e = EX[p.expr ?? "neutral"];
    const walk = p.walk ?? 0, amp = p.amp ?? 0, sw = Math.sin(walk);
    this.root.position.set(p.x, (p.y ?? 0) + Math.abs(Math.cos(walk)) * 0.05 * amp + (p.bob ?? 0) + (p.tiptoe ?? 0) * 0.06, p.z);
    this.root.rotation.set(0, p.yaw ?? 0, 0);
    const sq = p.squash ?? 0;
    this.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
    this.body.rotation.set(p.lean ?? 0, 0, (p.side ?? 0) + sw * 0.04 * amp);
    this.legs[0].rotation.x = sw * 0.55 * amp; this.legs[1].rotation.x = -sw * 0.55 * amp;
    const aL = p.armL ?? [0, 0.12, 0], aR = p.armR ?? [0, 0.12, 0];
    this.arms[0].rotation.set(-aL[0] - sw * 0.45 * amp, aL[2] ?? 0, -aL[1]);
    this.arms[1].rotation.set(-aR[0] + sw * 0.45 * amp, -(aR[2] ?? 0), aR[1]);
    const hd = p.head ?? [0, 0, 0];
    this.head.rotation.set(hd[1], hd[0], hd[2] ?? 0);
    const lid = clamp(Math.max(e.lid, p.blink ?? 0), -0.1, 1);
    for (const l of this.lids) l.rotation.x = mix(-1.25, Math.PI / 2, lid);
    const lk = p.look ?? [0, 0];
    for (const pg of this.pupils) { pg.rotation.set(-lk[1] * 0.45, lk[0] * 0.5, 0); pg.children[0].scale.set(e.pupil, e.pupil, 0.45); }
    this.brows.forEach((b, i) => { const s = i === 0 ? 1 : -1; b.position.y = 0.22 + e.by; b.rotation.z = Math.PI / 2 + s * e.bu * 0.45; });
    for (const [k, m] of Object.entries(this.mouths)) m.visible = k === e.mouth;
  }
  headWorld(out = new THREE.Vector3()) { this.root.updateMatrixWorld(true); return this.head.localToWorld(out.set(0, 0.3, 0)); }
}

// ---------------- the cast ----------------
export const THIEF: Look = { skin: "#e9b48e", shirt: "#2b2d38", stripes: "#eef0f4", pants: "#262833", shoes: "#141418", hat: "beanie", hatCol: "#23242b", mask: true, gloves: "#1d1e24", hair: "#1a1410" };
export const GUARD: Look = { skin: "#f0c09a", shirt: "#3a5a8c", pants: "#26324f", shoes: "#141418", hat: "guard", hatCol: "#22304f", badge: "#e2b84a", mustache: "#5a3a22", stout: 1.14, hair: "#5a3a22", tie: "#1a2238" };
export const COP: Look = { skin: "#c98f6a", shirt: "#2a3550", pants: "#1e2436", shoes: "#111114", hat: "police", hatCol: "#1c2236", badge: "#d9dde6", hair: "#1a1410", tie: "#141824" };
