// Toonprint · 002 · the people of 7 Nov 1940 as toon cards on the bridge deck (generic stand-ins, no real faces):
// the newspaper editor, the professor, the two truck drivers (front cards from the v03 toon kit), the editor crawling
// (a side card) and the three-legged cocker spaniel (a side card that rides in the car).
import * as THREE from "three";
import { Card2D } from "../../v03/h3d/cast2d";
import { INK, Outfit, Pen, SKINS, FrontOpts, Expr } from "../../v03/h3d/toon2d";

export const EDITOR: Outfit = { jacket: "#5d4a3b", pants: "#37312d", boots: INK, hat: "hair", hair: "#3b2e26", skin: SKINS[1], buttons: "#c9b48a", belt: null };
export const PROF: Outfit = { jacket: "#56607a", pants: "#343a4c", boots: INK, hat: "hair", hair: "#6a5a48", skin: SKINS[0], glasses: true, buttons: "#d9dde6", belt: null };
export const DRIVER: Outfit = { jacket: "#7a5a2a", pants: "#2f3440", boots: INK, hat: "cap", cap: "#3a3a44", skin: SKINS[2], belt: null };
export const DRIVER2: Outfit = { ...DRIVER, jacket: "#3f5a4a", cap: "#5a3a2a", skin: SKINS[3], build: "stout" };
const WHO: Record<string, Outfit> = { editor: EDITOR, prof: PROF, drv1: DRIVER, drv2: DRIVER2 };

/** a key: [scene time, deck x, deck z, mode, expression, hands preset] — x/z move linearly between keys */
export type PKey = [number, number, number, string, string?, string?];
export type Person = { who: string; keys: PKey[]; until?: number };
/** the dog rides in the car: [scene time, car-local x, y, z, pose] */
export type DKey = [number, number, number, number, string];
export type Cast = { people?: Person[]; dog?: DKey[] };

type P2 = [number, number];
const SU = 0.00216;

/* ───────── side cards: a canvas drawn by a callback ───────── */
class SideCard {
  mesh: THREE.Mesh;
  cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key = "";
  constructor(parent: THREE.Object3D, w = 600, h = 1000, px = 900) {
    this.cv = document.createElement("canvas"); this.cv.width = (px * w) / h; this.cv.height = px;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(w * SU, h * SU).translate(0, (h / 2 - 975 * (h / 1000)) * -SU, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, fog: false }));
    this.mesh.renderOrder = 2;
    parent.add(this.mesh);
  }
  draw(key: string, fn: (p: Pen) => void) {
    if (key === this.key) return;
    this.key = key;
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.setTransform(this.cv.width / 600, 0, 0, this.cv.height / 1000, 0, 0);
    fn(new Pen(g));
    this.tex.needsUpdate = true;
  }
}

/** the editor on his hands and knees, side view facing +x on the card, phase 0..1 per crawl cycle */
const drawCrawl = (p: Pen, o: Outfit, ph: number) => {
  const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2);
  const hip: P2 = [215, 770 + 6 * c], sho: P2 = [395, 760 - 6 * c];
  const skin = o.skin ?? SKINS[1];
  // far limbs first (darker)
  const knee2: P2 = [hip[0] + 10 - 28 * s, 965], foot2: P2 = [hip[0] - 120 - 20 * s, 955];
  p.line([hip, knee2, foot2], "#2b2724", 44);
  const hand2: P2 = [sho[0] + 30 + 34 * s, 968];
  p.line([sho, [sho[0] + 30 + 20 * s, 870], hand2], "#4a3d31", 36);
  // torso (jacket) and head
  p.line([hip, sho], o.jacket, 118);
  p.ell(hip[0] - 10, hip[1] + 10, 70, 58, o.pants);
  const hx = sho[0] + 92, hy = sho[1] - 52 - 4 * c;
  p.ell(hx, hy, 62, 58, skin);
  p.ell(hx - 18, hy - 30, 56, 34, o.hair ?? "#3b2e26", 0, 180, 360);
  p.dot(hx + 34, hy - 6, 8);
  p.stroke([[hx + 22, hy + 26], [hx + 44, hy + 22]], 7);
  // near limbs
  const knee: P2 = [hip[0] + 10 + 28 * s, 965], foot: P2 = [hip[0] - 120 + 20 * s, 950];
  p.line([hip, knee, foot], o.pants, 46);
  const hand: P2 = [sho[0] + 30 - 34 * s, 968];
  p.line([sho, [sho[0] + 26 - 20 * s, 872], hand], o.jacket, 40);
  p.ell(hand[0] + 6, hand[1] - 8, 20, 14, skin);
};

/** a three-legged cocker spaniel, side view facing +x: pose sit | cower | bite */
const DOG = { body: "#b5793d", dark: "#8a5526", ear: "#7a4a22" };
const drawDog = (p: Pen, pose: string, ph: number) => {
  const cow = pose === "cower" ? 1 : 0, bite = pose === "bite" ? 1 : 0;
  const by = 880 + 20 * cow, bx = 300;
  // tail, legs (one hind leg only)
  p.line([[bx - 120, by - 10], [bx - 160, by - 50 + 30 * cow + 8 * Math.sin(ph * 12)]], DOG.body, 22);
  p.line([[bx - 80, by + 20], [bx - 92, 972]], DOG.dark, 30);
  p.line([[bx + 70, by + 20], [bx + 66, 972]], DOG.dark, 28);
  p.line([[bx + 96, by + 14], [bx + 100, 972]], DOG.body, 28);
  // body
  p.ell(bx, by, 140, 62 - 6 * cow, DOG.body);
  // head + muzzle
  const hx = bx + 150 + 18 * bite, hy = by - 70 + 40 * cow - 10 * bite;
  p.ell(hx, hy, 60, 54, DOG.body);
  p.ell(hx + 56, hy + 16, 34, 24 + 8 * bite, DOG.body);
  p.dot(hx + 88, hy + 6, 9);
  if (bite) { p.stroke([[hx + 50, hy + 30], [hx + 88, hy + 28]], 6); p.poly([[hx + 60, hy + 26], [hx + 66, hy + 40], [hx + 72, hy + 26]], "#ffffff", 3); }
  // the long ear and the eye (worried when cowering)
  p.ell(hx - 22, hy + 30, 30, 56, DOG.ear, undefined, 0, 360, -10);
  p.dot(hx + 22, hy - 12, 9);
  if (cow || bite) p.stroke([[hx + 8, hy - 32], [hx + 34, hy - 26 - 6 * bite]], 6);
};

const HANDS: Record<string, Partial<FrontOpts>> = {
  reach: { hands: [null, [520, 560]], items: [null, "point"] },
  up: { hands: [[150, 380], [450, 380]] },
  hurt: { hands: [null, [380, 420]], items: [null, "fist"] },
};

export class CastRig {
  cards: { p: Person; c: Card2D; side?: SideCard }[] = [];
  dog?: SideCard;
  private tmp = new THREE.Vector3();
  constructor(parent: THREE.Object3D, public cast: Cast) {
    (cast.people ?? []).forEach((p, i) => {
      const c = new Card2D(WHO[p.who], parent, 3 + i * 2, 900);
      const needSide = p.keys.some((k) => k[3] === "crawl");
      this.cards.push({ p, c, side: needSide ? new SideCard(parent) : undefined });
    });
    if (cast.dog) this.dog = new SideCard(parent, 600, 1000, 700);
  }
  /** deck: (x, z) → world point on the road surface; car: the editor's car group */
  update(t: number, cam: THREE.Vector3, deck: (x: number, z: number, out: THREE.Vector3) => THREE.Vector3, car?: THREE.Object3D) {
    for (const { p, c, side } of this.cards) {
      const K = p.keys;
      const on = t >= K[0][0] && t <= (p.until ?? 1e9);
      c.mesh.visible = c.shadow.visible = on;
      if (side) side.mesh.visible = false;
      if (!on) continue;
      let i = 0;
      while (i < K.length - 1 && t > K[i + 1][0]) i++;
      const A = K[i], B = K[Math.min(i + 1, K.length - 1)];
      const u = A === B ? 0 : Math.min(1, Math.max(0, (t - A[0]) / (B[0] - A[0])));
      const x = A[1] + (B[1] - A[1]) * u, z = A[2] + (B[2] - A[2]) * u;
      // walked distance → gait phase
      let dist = 0;
      for (let j = 0; j < i; j++) dist += Math.hypot(K[j + 1][1] - K[j][1], K[j + 1][2] - K[j][2]);
      dist += Math.hypot(x - A[1], z - A[2]);
      const mode = A[3], expr = (A[4] ?? "neutral") as Expr;
      const w = deck(x, z, this.tmp);
      // which way is he going on screen (for the side cards and mirroring)
      const dx = B[1] - A[1], dz = B[2] - A[2];
      const toCam = new THREE.Vector3(cam.x - w.x, 0, cam.z - w.z).normalize();
      const right = new THREE.Vector3(toCam.z, 0, -toCam.x); // screen-right as seen from the camera
      const goingRight = dx * right.x + dz * right.z >= 0;
      if (mode === "crawl" && side) {
        c.mesh.visible = false; c.shadow.visible = true;
        side.mesh.visible = true;
        side.draw(`${(dist / 0.9) % 1}`.slice(0, 5) + goingRight, (pen) => drawCrawl(pen, WHO[p.who], dist / 0.9));
        side.mesh.position.copy(w); side.mesh.scale.set(goingRight ? 1 : -1, 1, 1);
        side.mesh.rotation.set(0, Math.atan2(toCam.x, toCam.z), 0);
        c.shadow.position.set(w.x, w.y + 0.03, w.z);
        continue;
      }
      const fo: FrontOpts = { mode: mode as FrontOpts["mode"], expr, phase: dist / 1.5, blink: (t * 0.7) % 1 < 0.05, ...(A[5] ? HANDS[A[5]] : {}) };
      c.set({ x: w.x, y: w.y, z: w.z, fo, mirror: !goingRight && mode !== "stand" });
      c.face(cam);
      c.shadow.position.set(w.x, w.y + 0.03, w.z);
    }
    const D = this.cast.dog;
    if (D && this.dog && car) {
      let i = 0;
      while (i < D.length - 1 && t > D[i + 1][0]) i++;
      const k = D[i];
      car.updateMatrixWorld();
      const w = car.localToWorld(this.tmp.set(k[1], k[2], k[3]));
      this.dog.mesh.position.copy(w);
      const toCam = new THREE.Vector3(cam.x - w.x, 0, cam.z - w.z).normalize();
      this.dog.mesh.rotation.set(0, Math.atan2(toCam.x, toCam.z), 0);
      // the dog faces the door (car-local +z) → on screen: right if +z points screen-right
      const zW = new THREE.Vector3(0, 0, 1).transformDirection(car.matrixWorld);
      const right = new THREE.Vector3(toCam.z, 0, -toCam.x);
      this.dog.mesh.scale.set((zW.x * right.x + zW.z * right.z >= 0 ? 1 : -1) * 1.1, 1.1, 1.1); // a cocker spaniel: about 40 cm at the shoulder
      this.dog.draw(`${k[4]}${Math.floor(t * 8)}`, (pen) => drawDog(pen, k[4], t));
    }
  }
}
