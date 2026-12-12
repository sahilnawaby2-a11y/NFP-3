// Toonprint · 001 · the thumbnail's own set (not used in the episode): the vault at night, lights off,
// the crew in red jumpsuits caught in the guard's flashlight. Layout after the user's two reference thumbnails:
// a big face in the foreground with a torch, the thieves with their loot in the beam behind.
import * as THREE from "three";
import { Card2D, GUARD2 } from "./cast2d";
import { INK, Outfit, SKINS } from "./toon2d";
import { Built, SceneOpt, boxWall, diamond, house, lamp, point, skyDome, sun, vaultDoor } from "./scenes";
import { box, camAt, cobbleTex, concreteTex, flat, glow, hash, mesh, place, stoneTex, tex, tileFloorTex, toon } from "./kit";

const RED = (skin: string, hatCol: string, build?: Outfit["build"]): Outfit =>
  ({ jacket: "#d8322b", pants: "#b02a25", boots: INK, hat: "beanie", hatCol, mask: "#141218", skin, belt: null, buttons: "#f0d9a0", build });
export const CREW_RED = [RED(SKINS[1], "#8f1f1b"), RED(SKINS[3], "#d8322b", "stout"), RED(SKINS[2], "#2b2d3a")];

const cue = (o: SceneOpt, k: string, d: number) => o.cue?.[k] ?? d;

export const buildVaultNight = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#0b0e1c");
  S.add(new THREE.HemisphereLight("#5a6ea8", "#141420", cue(o, "amb", 0.32)));
  // room: back wall at z = -3, the box wall in front of it, the open vault door to the right
  S.add(place(mesh(new THREE.BoxGeometry(12, 0.1, 9), toon("#ffffff", { map: tileFloorTex([6, 4.5]) })), [0, -0.05, -0.5]));
  S.add(place(mesh(new THREE.BoxGeometry(12, 4.2, 0.3), toon("#ffffff", { map: concreteTex([6, 1.8], "#9aa0b2") }), { ink: 0.02 }), [0, 2.1, -3.25]));
  const open = new Set<number>(); for (let i = 0; i < 16 * 7; i++) if (hash(i * 5.3) < 0.86) open.add(i);
  boxWall(S, [0.2, 0.05, -2.75], 16, 7, 0.42, 0.5, open);
  const door = vaultDoor(S, [5.0, 1.5, -3.0], 1.25); door.set(0.85, 0.3);
  // loot on the floor: loose stones and emptied trays
  for (let i = 0; i < 22; i++) {
    const k = 1.6 + hash(i * 31) * 1.2, x = 0.7 + hash(i * 37) * 3.4, z = -2.3 + hash(i * 41) * 1.4;
    const d = diamond(i % 3 ? "#6fdcff" : "#c8f6ff"); d.scale.multiplyScalar(k); d.position.set(x, 0.06 * k, z); d.rotation.set(0.35, hash(i * 43) * 3, 0.2); S.add(d);
    S.add(place(glow(i % 2 ? "#8fe6ff" : "#ffffff", 0.24 * k, 0.35), [x, 0.07 * k, z + 0.04]));
  }
  for (let i = 0; i < 6; i++) S.add(box(0.34, 0.1, 0.5, toon("#9aa3b5"), [0.6 + hash(i * 7) * 3.6, 0.05, -2.3 + hash(i * 11) * 1.3], 0.012, [0, hash(i) * 3, 0]));
  // the crew, in the light
  const crew = CREW_RED.map((c, i) => new Card2D(c, S, 3 + i * 4, 2000));
  // the guard, close to the lens
  const guard = new Card2D(GUARD2, S, 5, 2600, cue(o, "gTint", 0) ? "#dfe4f2" : "#ffffff");
  // the torch: a warm spot that lights the crew and the wall behind them
  const spot = new THREE.SpotLight("#ffeccc", cue(o, "spotI", 45), 14, 0.42, 0.75, 1.2);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.002;
  S.add(spot, spot.target);
  // (the visible beam and the lens glare are drawn over the still in screen space: Thumb1.tsx)
  point(S, "#ffe6c0", cue(o, "fill", 2), [2.2, 1.7, -1.2], 5, false);
  const keys = o.keys ?? [[0, [0, 1.35, 2.3], [1.1, 1.45, -3], 44]];
  return {
    scene: S,
    update: (t) => {
      const c = camAt(keys, t, 0, 1);
      const gx = cue(o, "gx", -0.36), gz = cue(o, "gz", 0.75), gs = cue(o, "gs", 1), hg = guard.head[1];
      const hand: [number, number] = [cue(o, "hx", 520), hg + cue(o, "hy", 120)];
      guard.set({ x: gx, z: gz, y: cue(o, "gy", -0.08), scale: gs,
        fo: { mode: "stand", expr: (["shock", "yell", "stern"] as const)[cue(o, "gExpr", 0)], facing: 1, look: 0.7, blink: 0, hands: [[150, hg + 330], hand], items: [null, "fist"] },
        extras: [{ k: "torch", at: hand, ang: cue(o, "tAng", 1.45) }] });
      guard.face(c.p);
      const tip = guard.cardToWorld([hand[0] + 34, hand[1] - 6]);
      spot.position.copy(tip);
      spot.target.position.set(cue(o, "sx", 2.2), cue(o, "sy", 1.0), -2.2); spot.target.updateMatrixWorld();
      const pose = [
        { x: 1.35, z: -1.8, expr: "grin" as const, look: -0.5, sack: true },
        { x: 2.3, z: -2.05, expr: "laugh" as const, look: -0.6, sack: true },
        { x: 3.25, z: -1.75, expr: "shock" as const, look: -0.7, sack: false },
      ];
      crew.forEach((cd, i) => {
        const p = pose[i], hc = cd.head[1];
        cd.set({ x: p.x, z: p.z, fo: { mode: "stand", expr: p.expr, facing: -1, look: p.look, blink: 0, ...(p.sack ? { hands: [[160, 600], null], items: ["grip", null] } : { hands: [[150, hc - 30], [450, hc - 30]], items: ["fist", "fist"] }) },
          extras: p.sack ? [{ k: "sack", at: [160, 600] }] : [] });
        cd.face(c.p);
      });
      return c;
    },
  };
};

/** outside the bank at night: two of the crew climbing ropes up the facade, one caught on the pavement, the guard's torch on them */
export const buildBankNight = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.add(skyDome([[0, "#0a0f2a"], [0.42, "#1b2552"], [0.5, "#36407a"], [0.58, "#141a3a"], [1, "#0d1124"]], 700));
  S.add(new THREE.HemisphereLight("#8fa2e6", "#2a2238", cue(o, "amb", 0.9)));
  sun(S, "#b9c8ff", cue(o, "moon", 1.1), [-14, 26, 22], [1.5, 2, -4], 14);
  const moon = place(new THREE.Mesh(new THREE.CircleGeometry(7, 40), flat("#f4f1e0", { fog: false })), [-60, 150, -300]);
  moon.lookAt(0, 0, 0); S.add(moon); S.add(place(glow("#9fb0ff", 70, 0.6), [-60, 150, -298]));
  // street (foreground) and pavement (in front of the bank)
  S.add(place(mesh(new THREE.BoxGeometry(40, 0.4, 7), toon("#ffffff", { map: cobbleTex([10, 1.8], "#3b4156", 3) })), [0, -0.2, 1.0]));
  const Mside = toon("#ffffff", { map: stoneTex([14, 1], "#7d8193", "#5b5e6e") });
  S.add(place(mesh(new THREE.BoxGeometry(40, 0.3, 3.2), Mside), [0, -0.05, -3.1]));
  // the bank (built at full size, then scaled about the foot of its facade: a cartoon bank, smaller than life)
  const BX = cue(o, "bx", 1.6), FZ = -4.6, K = cue(o, "bk", 0.8), B = new THREE.Group();
  // the bank: a stone block with a columned portico, a dark name band and a pediment
  const Mstone = toon("#ffffff", { map: stoneTex([4, 3], "#d9cdb6", "#a89a82") }), Mcol = toon("#ece3cf"), Mtrim = toon("#cbbfa6");
  B.add(place(mesh(new THREE.BoxGeometry(12, 6.0, 3), Mstone, { ink: 0.03 }), [BX, 3.0, FZ - 1.5]));
  B.add(box(12.3, 0.35, 3.3, Mtrim, [BX, 6.05, FZ - 1.5], 0.03));
  // barred windows on the wings
  for (const sx of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    const x = BX + sx * (3.9 + c * 1.3), y = 1.6 + r * 2.5;
    B.add(box(0.8, 1.4, 0.06, toon("#1d2236"), [x, y, FZ + 0.02], 0.01));
    for (let b = 0; b < 4; b++) B.add(box(0.035, 1.4, 0.05, toon("#3a4052"), [x - 0.3 + b * 0.2, y, FZ + 0.06], 0));
    B.add(box(0.95, 0.12, 0.2, Mtrim, [x, y - 0.76, FZ + 0.1], 0.01));
  }
  // steps
  for (let i = 0; i < 3; i++) B.add(box(6.2 - i * 0.3, 0.16, 1.0 - i * 0.25, Mtrim, [BX, 0.08 + i * 0.16, FZ + 0.75 - i * 0.12], 0.012));
  // columns
  const colX = [-2.2, -1.32, -0.44, 0.44, 1.32, 2.2];
  for (const cx of colX) {
    B.add(place(mesh(new THREE.CylinderGeometry(0.2, 0.23, 3.7, 20), Mcol, { ink: 0.02 }), [BX + cx, 0.48 + 1.85, FZ + 0.55]));
    B.add(box(0.56, 0.16, 0.56, Mtrim, [BX + cx, 0.56, FZ + 0.55], 0.012));
    B.add(box(0.56, 0.16, 0.56, Mtrim, [BX + cx, 4.26, FZ + 0.55], 0.012));
  }
  // the door between the middle columns, a warm lamp over it
  B.add(box(1.5, 2.6, 0.08, toon("#4a3426"), [BX, 1.78, FZ + 0.04], 0.015));
  B.add(box(0.05, 2.6, 0.1, toon("#2a1d16"), [BX, 1.78, FZ + 0.06], 0));
  // name band: dark navy with gold letters (readable from the thumbnail)
  B.add(box(5.4, 0.95, 0.75, Mtrim, [BX, 4.8, FZ + 0.5], 0.025));
  const sign = tex(1024, 178, (g) => {
    g.fillStyle = "#1c2540"; g.fillRect(0, 0, 1024, 178);
    g.strokeStyle = "#f2cf6e"; g.lineWidth = 7; g.strokeRect(12, 12, 1000, 154);
    g.fillStyle = "#f2cf6e"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = '146px "Bebas Neue", sans-serif'; g.letterSpacing = "22px"; g.fillText("BANK", 524, 96);
    for (const x of [150, 874]) { g.beginPath(); g.moveTo(x, 62); g.lineTo(x + 22, 89); g.lineTo(x, 116); g.lineTo(x - 22, 89); g.closePath(); g.fill(); }
  });
  B.add(place(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.8), new THREE.MeshBasicMaterial({ map: sign })), [BX, 4.8, FZ + 0.885]));
  // pediment
  const tri = new THREE.Shape(); tri.moveTo(-2.9, 0); tri.lineTo(2.9, 0); tri.lineTo(0, 1.15); tri.lineTo(-2.9, 0);
  B.add(place(mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.7, bevelEnabled: false }), Mtrim, { ink: 0.03 }), [BX, 5.27, FZ + 0.15]));
  B.position.set(BX * (1 - K), 0, FZ * (1 - K)); B.scale.setScalar(K); S.add(B);
  // warm uplights on the portico (so the bank reads at night)
  point(S, "#ffd9a0", cue(o, "up", 9), [BX, 0.6, FZ + 1.5], 6, false);
  point(S, "#ffd9a0", cue(o, "up", 9) * 0.6, [BX, 4.4, FZ + 2.0], 5, false);
  // neighbours and a street lamp
  house(S, BX - 10.5, FZ - 0.4, 8, 8.5, 5, "#6a5f78", 11, false, 4, 4);
  house(S, BX + 11, FZ - 0.4, 9, 9.5, 5, "#5f6f80", 12, false, 4, 4);
  lamp(S, -2.6, -2.0, 4.4, 0.6);
  // the ropes from the cornice
  const ropes = [BX + K * cue(o, "r1", 3.3), BX + K * cue(o, "r2", 4.55)];
  const Mrope = toon("#c9a36a");
  for (const rx of ropes) S.add(place(mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.0 * K, 8), Mrope, { ink: 0.008 }), [rx, 3.0 * K + 0.2, FZ + 0.26]));
  for (const rx of ropes) S.add(box(0.2, 0.1, 0.26, toon("#3a4052"), [rx, 6.05 * K, FZ + 0.12], 0.01)); // the grapnel over the cornice
  // spilled loot on the pavement
  for (let i = 0; i < 12; i++) {
    const k = 1.8 + hash(i * 31) * 1.2, x = 0.4 + hash(i * 37) * 2.2, z = -2.6 + hash(i * 41) * 0.9;
    const d = diamond(i % 3 ? "#6fdcff" : "#c8f6ff"); d.scale.multiplyScalar(k); d.position.set(x, 0.1 + 0.06 * k, z); d.rotation.set(0.35, hash(i * 43) * 3, 0.2); S.add(d);
    S.add(place(glow(i % 2 ? "#8fe6ff" : "#ffffff", 0.24 * k, 0.4), [x, 0.1 + 0.07 * k, z + 0.04]));
  }
  const [c1, c2, c3] = CREW_RED;
  const climb1 = new Card2D(c1, S, 3, 1800), climb2 = new Card2D(c3, S, 11, 1800), caught = new Card2D(c2, S, 7, 2200);
  const guard = new Card2D(GUARD2, S, 5, 2600);
  const spot = new THREE.SpotLight("#ffeccc", cue(o, "spotI", 32), 18, 0.5, 0.75, 1.1);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.002;
  S.add(spot, spot.target);
  const keys = o.keys ?? [[0, [0.6, 1.3, 0.6], [2.2, 1.95, -4.5], 54]];
  return {
    scene: S,
    update: (t) => {
      const c = camAt(keys, t, 0, 1);
      const gx = cue(o, "gx", 0.36), gz = cue(o, "gz", -0.64), hg = guard.head[1];
      const hand: [number, number] = [cue(o, "hx", 520), hg + cue(o, "hy", 110)];
      guard.set({ x: gx, z: gz, y: cue(o, "gy", 0.04),
        fo: { mode: "stand", expr: (["shock", "yell", "stern"] as const)[cue(o, "gExpr", 1)], facing: 1, look: 0.7, lookY: -0.3, blink: 0, hands: [[150, hg + 330], hand], items: [null, "fist"] },
        extras: [{ k: "torch", at: hand, ang: cue(o, "tAng", 1.2) }] });
      guard.face(c.p);
      const tip = guard.cardToWorld([hand[0] + 30, hand[1] - 14]);
      spot.position.copy(tip);
      spot.target.position.set(cue(o, "sx", 3.2), cue(o, "sy", 2.0), -3.6); spot.target.updateMatrixWorld();
      // climbers: both hands on the rope over the head, looking back down at the light
      const climber = (cd: Card2D, rx: number, y: number, expr: "grin" | "nervous" | "shock", seed: number) => {
        const hc = cd.head[1];
        cd.set({ x: rx, z: FZ + 0.36, y, scale: cue(o, "cs", 1.25), fo: { mode: "stand", expr, facing: -1, look: -0.7, lookY: 0.4, blink: 0, hands: [[282, hc - 150], [318, hc - 250]], items: ["grip", "grip"], seed } });
        cd.face(c.p);
      };
      climber(climb1, ropes[0], cue(o, "y1", 1.75), "grin", 3);
      climber(climb2, ropes[1], cue(o, "y2", 0.85), "nervous", 11);
      // caught on the pavement: turned to the guard, hands up, scared; his sack dropped at his feet
      const hc = caught.head[1];
      caught.set({ x: cue(o, "cx", 1.77), z: cue(o, "cz", -2.2), fo: { mode: "stand", expr: "shock", facing: -1, look: -0.8, blink: 0, hands: [[140, hc - 40], [460, hc - 40]], items: ["fist", "fist"] },
        extras: [{ k: "sack", at: [470, 850] }] });
      caught.face(c.p);
      return c;
    },
  };
};
