// Blueprint Files · 001 · the 3D cartoon scenes of the full episode (chapters 2–4). update(t) takes CHAPTER time;
// the camera path (keys) and the story beats (cue) come from the chapter file, which reads them off the narration.
//   lobby   ch2  the trader walks past the guards' desk and says hello (two years of routine)
//   dial    ch2  a guard dials the vault code; the hidden camera above the door (his claim)
//   crew    ch2  the four nicknames in a line-up
//   lights  ch3  tape over the light sensor, then the lights go on
//   shield  ch3  a thief behind a polystyrene sheet walks up to the heat sensor
//   boxes   ch4  the hand-cranked tool opens the boxes one by one
import * as THREE from "three";
import { Card2D, THIEF2, THIEF2B, GUARD2, TRADER2, GENIUS2, MONSTER2, KEYS2 } from "./cast2d";
import { toon, flat, mesh, place, box, V, mix, clamp, ease, easeBack, ramp, hash, camAt, concreteTex, tileFloorTex, stoneTex, signTex, glow, tex } from "./kit";
import { Built, SceneOpt, sun, point, vaultDoor, boxWall, diamond, blinkAt } from "./scenes";

export type SceneId2 = "lobby" | "dial" | "crew" | "lights" | "shield" | "boxes";
const cueOf = (o: SceneOpt, name: string, d = 0) => o.cue?.[name] ?? d;

// ================= LOBBY =================
const buildLobby = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#2a2f45");
  S.add(new THREE.HemisphereLight("#f2ecff", "#5a5048", 1.35));
  sun(S, "#fff1dc", 1.2, [4, 9, 8], [0, 1, -2], 9);
  S.add(place(mesh(new THREE.BoxGeometry(16, 0.1, 10), toon("#ffffff", { map: stoneTex([8, 5], "#d9d2c4", "#a89e8e") })), [0, -0.05, 0]));
  S.add(place(mesh(new THREE.BoxGeometry(16, 4.4, 0.3), toon("#ffffff", { map: concreteTex([6, 2], "#c9c2b4") }), { ink: 0.02 }), [0, 2.2, -4]));
  // elevators
  for (const x of [-3.2, -1.4]) {
    S.add(box(1.4, 2.4, 0.08, toon("#9aa3b5"), [x, 1.2, -3.82], 0.015));
    S.add(box(0.02, 2.4, 0.1, toon("#5a6070"), [x, 1.2, -3.78], 0));
    S.add(place(new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), flat("#ffcf6a")), [x + 0.85, 1.3, -3.83]));
  }
  // the name on the wall
  S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.8), new THREE.MeshBasicMaterial({ map: signTex("DIAMOND CENTER", "RECEPTION · SECURITY", "#1d2440", "#f2d27a") })), [2.2, 3.1, -3.83]));
  // security desk (the guard sits behind it; the desk hides his legs)
  S.add(box(2.6, 1.05, 0.7, toon("#5b4636"), [2.3, 0.52, -1.3], 0.025));
  S.add(box(2.7, 0.08, 0.8, toon("#2c2420"), [2.3, 1.08, -1.3], 0.015));
  S.add(box(0.5, 0.36, 0.06, toon("#1b2030", { emissive: "#4a7bd6", ei: 0.6 }), [1.7, 1.32, -1.45], 0.01, [0, 0.4, 0]));
  // turnstiles
  for (const x of [-0.3, 0.5]) { S.add(box(0.18, 0.95, 0.9, toon("#b9c0cf"), [x, 0.47, -0.1], 0.015)); }
  // plant + ceiling lights
  S.add(place(mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.5, 14), toon("#8a5a3a"), { ink: 0.015 }), [-5.2, 0.25, -3.2]));
  S.add(place(mesh(new THREE.IcosahedronGeometry(0.55, 1), toon("#3f7a3a"), { ink: 0.02 }), [-5.2, 0.95, -3.2]));
  for (const x of [-3, 0, 3]) S.add(place(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.4), flat("#fffbea")), [x, 4.35, -1]));
  point(S, "#fff3d6", 14, [0, 3.6, 0.5], 12, false);
  const guard = new Card2D(GUARD2, S, 5, 1800);
  const guard2 = new Card2D({ ...GUARD2, moustache: undefined, skin: "#c99067" }, S, 8, 1400);
  const trader = new Card2D(TRADER2, S, 11, 2000);
  const keys = o.keys ?? [[0, [-1.5, 1.6, 6.5], [0.5, 1.3, -1], 40], [6, [1.8, 1.6, 5.5], [1.5, 1.3, -1], 36]];
  const w0 = cueOf(o, "walk0"), w1 = cueOf(o, "walk1", 5), hi = cueOf(o, "hello", 3);
  return {
    scene: S,
    update: (t) => {
      const c = camAt(o.keys ?? keys, t, 0.015, 3);
      const u = clamp((t - w0) / (w1 - w0));
      const wave = Math.max(0, Math.sin(clamp((t - hi) / 1.3) * Math.PI));
      trader.set({ x: mix(-4.6, 4.2, u), z: 0.7, fo: { mode: "stroll", phase: t * 6.5, expr: wave > 0.2 ? "smile" : "neutral", facing: wave > 0.2 ? 1 : 0, look: wave > 0.2 ? 0.8 : 0.3, blink: blinkAt(t, 2), wave: wave > 0.05 ? wave : undefined, hands: [[170, 560], null], items: ["grip", null] }, extras: [{ k: "case", at: [170, 560] }] });
      guard.set({ x: 2.0, z: -1.95, y: -0.05, fo: { mode: "stand", expr: wave > 0.2 ? "grin" : "neutral", facing: wave > 0.2 ? -1 : 0, look: wave > 0.2 ? -0.8 : 0, blink: blinkAt(t, 4), wave: wave > 0.1 ? wave * 0.8 : undefined } });
      guard2.set({ x: 3.1, z: -2.1, y: -0.08, fo: { mode: "stand", expr: "smile_closed", facing: -1, look: -0.4, blink: blinkAt(t, 7) } });
      trader.face(c.p); guard.face(c.p); guard2.face(c.p);
      return c;
    },
  };
};

// ================= DIAL (a guard dials the code; the hidden camera above the door) =================
const buildDial = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#141827");
  S.fog = new THREE.Fog("#141827", 10, 26);
  S.add(new THREE.HemisphereLight("#cfd8ff", "#3a3440", 1.25));
  sun(S, "#fff0d8", 1.1, [-3, 8, 6], [0, 1, -2], 8);
  S.add(place(mesh(new THREE.BoxGeometry(12, 0.1, 8), toon("#ffffff", { map: tileFloorTex([6, 4]) })), [0, -0.05, 0]));
  S.add(place(mesh(new THREE.BoxGeometry(12, 4, 0.3), toon("#ffffff", { map: concreteTex([6, 1.7], "#9aa0b2") }), { ink: 0.02 }), [0, 2, -3]));
  const door = vaultDoor(S, [0, 1.5, -2.85], 1.25);
  // the hidden camera above the door and the cable down to the fire extinguisher
  const cam = new THREE.Group(); cam.position.set(0.2, 3.25, -2.75);
  cam.add(box(0.22, 0.12, 0.14, toon("#2a2d36"), [0, 0, 0.07], 0.008));
  cam.add(place(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 12), toon("#111318"), { ink: 0.005 }), [0, -0.02, 0.16], [Math.PI / 2, 0, 0]));
  const led = place(new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), flat("#ff3355")), [0.08, 0.03, 0.15]); cam.add(led);
  S.add(cam);
  const camGlow = place(glow("#ff3d9a", 0.6, 0), [0.2, 3.25, -2.55]); S.add(camGlow);
  const ext = new THREE.Group(); ext.position.set(2.3, 0, -2.6);
  ext.add(place(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 18), toon("#d23a32"), { ink: 0.012 }), [0, 0.42, 0]));
  ext.add(place(mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon("#d23a32"), { ink: 0.01 }), [0, 0.73, 0]));
  ext.add(box(0.12, 0.1, 0.12, toon("#2a2d36"), [0, 0.86, 0], 0.006));
  ext.add(place(mesh(new THREE.TorusGeometry(0.12, 0.02, 6, 16, Math.PI), toon("#2a2d36")), [0.12, 0.82, 0], [0, 0, -Math.PI / 2]));
  S.add(ext);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.3, 3.25, -2.82), V(1.4, 3.3, -2.82), V(2.3, 3.0, -2.82), V(2.3, 0.95, -2.75)]), 40, 0.012, 6), toon("#2a2d36"));
  const cableMat = cable.material as THREE.MeshToonMaterial;
  S.add(cable);
  S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.34), new THREE.MeshBasicMaterial({ map: signTex("VAULT", "LEVEL −2 · AUTHORISED ONLY", "#1a1f33", "#f2d27a", 768, 200) })), [-2.2, 2.6, -2.84]));
  for (const x of [-3, 3]) S.add(place(new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 0.3), flat("#fffbea")), [x, 3.95, -1]));
  point(S, "#fff3d6", 12, [0, 3.2, 0.5], 10, false);
  const guard = new Card2D(GUARD2, S, 5, 2000);
  const keys = o.keys ?? [[0, [-3, 1.5, 3], [0, 1.5, -2], 40]];
  const reveal = cueOf(o, "camera", 2), stored = cueOf(o, "stored", 4);
  return {
    scene: S,
    update: (t) => {
      const c = camAt(o.keys ?? keys, t, 0.012, 6), hc = guard.head[1];
      // the guard turns the dial left/right (four numbers)
      const spin = Math.sin(t * 2.2) * 1.4 + Math.sin(t * 0.9) * 0.8;
      door.set(0, spin);
      const turn = Math.sin(t * 2.2) * 6;
      guard.set({ x: -0.75, z: -1.95, fo: { mode: "stand", expr: "neutral", facing: 1, look: 0.7, lookY: -0.2, blink: blinkAt(t, 3), headTilt: 3,
        hands: [[440 + turn, hc + 40], [470 + turn, hc + 90]], items: ["grip", "grip"] } });
      guard.face(c.p);
      led.visible = Math.floor(t * 2) % 2 === 0;
      (camGlow.material as THREE.SpriteMaterial).opacity = 0.9 * ease(ramp(t, reveal, reveal + 0.4)) * (0.6 + 0.4 * Math.sin(t * 6));
      cableMat.emissive.set("#ff3d9a"); cableMat.emissiveIntensity = 0.9 * ease(ramp(t, stored - 0.3, stored + 0.3));
      return c;
    },
  };
};

// ================= CREW (the four nicknames, line-up) =================
const heightTex = () => tex(512, 512, (c) => {
  c.fillStyle = "#8d93a6"; c.fillRect(0, 0, 512, 512);
  c.strokeStyle = "rgba(20,22,32,.75)"; c.fillStyle = "rgba(20,22,32,.85)"; c.font = "bold 22px sans-serif";
  for (let i = 0; i <= 10; i++) { const y = 512 - i * 46; c.lineWidth = i % 2 ? 2 : 4; c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); c.fillText(`${(i * 0.75).toFixed(1)} m`, 8, y - 8); }
});
const buildCrew = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#10131f");
  S.add(new THREE.HemisphereLight("#9fb0e6", "#2a2433", 0.8));
  sun(S, "#e6ecff", 0.9, [0, 9, 8], [0, 1, -1], 8);
  S.add(place(mesh(new THREE.BoxGeometry(14, 0.1, 8), toon("#ffffff", { map: concreteTex([6, 3], "#5d6274") })), [0, -0.05, 0]));
  const ht = heightTex(); ht.wrapS = THREE.RepeatWrapping; ht.repeat.set(4, 1);
  S.add(place(mesh(new THREE.BoxGeometry(14, 4.6, 0.2), toon("#ffffff", { map: ht }), { ink: 0.02 }), [0, 2.3, -1.6]));
  const X = [-1.8, -0.6, 0.6, 1.8];
  const cards = [new Card2D(GENIUS2, S, 3, 1800), new Card2D(MONSTER2, S, 9, 1800), new Card2D(KEYS2, S, 6, 1800), new Card2D(THIEF2B, S, 7, 1800)];
  // number plates on the floor + spot pools
  const pools: THREE.Mesh[] = [];
  X.forEach((x, i) => {
    S.add(place(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.26), new THREE.MeshBasicMaterial({ map: signTex(`0${i + 1}`, "", "#1a1f33", "#f2d27a", 256, 128) })), [x, 0.012, -0.35], [-Math.PI / 2, 0, 0]));
    const pl = place(new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), flat("#fff2c4", { opacity: 0, additive: true })), [x, 0.015, -0.85], [-Math.PI / 2, 0, 0]);
    S.add(pl); pools.push(pl);
  });
  const spots = X.map((x) => place(glow("#fff2c4", 2.6, 0), [x, 3.6, -1.3]));
  spots.forEach((g) => S.add(g));
  point(S, "#ffe9c4", 6, [0, 3.2, 1], 9, false);
  const keys = o.keys ?? [[0, [0, 1.5, 6], [0, 1.2, -1], 40]];
  const on = [cueOf(o, "c0"), cueOf(o, "c1", 3), cueOf(o, "c2", 6), cueOf(o, "c3", 9)], all = cueOf(o, "all", 12), rem = cueOf(o, "remember", 14), three = cueOf(o, "three", 1e9), konly = cueOf(o, "konly", 1e9);
  return {
    scene: S,
    update: (t) => {
      const c = camAt(o.keys ?? keys, t, 0.012, 8);
      const act = t >= konly ? 2 : t >= three ? -3 : t >= rem ? 3 : t >= all ? -1 : on.reduce((a, s, i) => (t >= s - 0.1 ? i : a), -2);
      cards.forEach((cd, i) => {
        const lit = act === -3 ? (i === 2 ? 0.32 : 1) : act === -2 ? 0.7 : act === -1 ? 1 : i === act ? 1 : 0.32;
        (cd.mesh.material as THREE.MeshBasicMaterial).color.setScalar(lit);
        (spots[i].material as THREE.SpriteMaterial).opacity = i === act ? 0.55 : 0;
        (pools[i].material as THREE.MeshBasicMaterial).opacity = i === act ? 0.22 : 0;
        const step = i === act ? easeBack(ramp(t, on[i] ?? 0, (on[i] ?? 0) + 0.4)) * 0.35 : 0;
        const shake = i === 3 ? Math.sin(t * 47) * 0.012 : 0;
        const hc = cd.head[1];
        cd.set({
          x: X[i] + shake, z: -0.85 + step, scale: i === 1 ? 1.2 : 1,
          fo: {
            mode: "stand", seed: [3, 9, 6, 7][i], blink: blinkAt(t, i + 2),
            expr: i === 3 ? "nervous" : i === 1 ? "stern" : i === 0 ? "smug" : "smile_closed",
            look: i === 3 ? Math.sin(t * 2.3) * 0.8 : 0, facing: 0,
            ...(i === 2 ? { hands: [[170, 560], [430, hc + 120]] as [[number, number], [number, number]], items: ["grip", "grip"] as ["grip", "grip"] } : {}),
          },
          extras: i === 2 ? [{ k: "keys", at: [430, hc + 120] }] : [],
        });
        cd.face(c.p);
      });
      return c;
    },
  };
};

// ================= the vault from inside (LIGHTS, SHIELD) =================
const vaultInside = (S: THREE.Scene) => {
  S.add(place(mesh(new THREE.BoxGeometry(8.4, 0.1, 10), toon("#ffffff", { map: tileFloorTex([5, 6]) })), [0, -0.05, -0.5]));
  S.add(place(mesh(new THREE.BoxGeometry(8.4, 3.8, 0.3), toon("#ffffff", { map: concreteTex([4, 1.6], "#b3b8c6") }), { ink: 0.02 }), [0, 1.9, -5.1]));
  S.add(place(mesh(new THREE.BoxGeometry(8.4, 0.3, 10), toon("#8b92a3")), [0, 3.85, -0.5]));
  boxWall(S, [-4.0, 0.05, -1.2], 15, 6, 0.4, 0.52, new Set(), Math.PI / 2);
  boxWall(S, [4.0, 0.05, -1.2], 15, 6, 0.4, 0.52, new Set(), -Math.PI / 2);
  boxWall(S, [0, 0.05, -4.92], 12, 4, 0.4, 0.52, new Set(), 0);
  const panels: THREE.Mesh[] = [];
  for (const z of [-3, 0.5]) { const m = place(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.3), flat("#5a5e6a")), [0, 3.68, z]); S.add(m); panels.push(m); }
  return panels;
};
const buildLights = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  const bg = new THREE.Color("#07080f"); S.background = bg;
  const hemi = new THREE.HemisphereLight("#d9e2ff", "#4a4a52", 0.12); S.add(hemi);
  const key = sun(S, "#fff1dc", 0.0, [3, 9, 8], [0, 1, -3], 9);
  const panels = vaultInside(S);
  const room = point(S, "#fff3d6", 0, [0, 3.2, -1.2], 12, false);
  // the light sensor (left part of the back wall, above the boxes)
  const sens = new THREE.Group(); sens.position.set(-2.4, 2.75, -4.93);
  sens.add(box(0.36, 0.24, 0.14, toon("#e6e8ee"), [0, 0, 0.07], 0.012));
  const eye = place(new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), flat("#7fd0ff")), [0, 0, 0.14], [Math.PI / 2, 0, 0]);
  sens.add(eye);
  const tape = place(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.12), toon("#e9e2c9", { side: THREE.DoubleSide })), [0, 0, 0.16], [0, 0, 0.15]);
  const tape2 = place(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.12), toon("#e9e2c9", { side: THREE.DoubleSide })), [0, -0.02, 0.165], [0, 0, -0.2]);
  sens.add(tape, tape2); S.add(sens);
  const eyeGlow = place(glow("#7fd0ff", 0.5, 0.8), [-2.4, 2.75, -4.7]); S.add(eyeGlow);
  // torches
  const torch = place(glow("#ffcf8a", 1.8, 0.7), [0, 0, 0]); S.add(torch);
  const tl = point(S, "#ffc98a", 3.5, [0, 1, 0], 6, false);
  const thief = new Card2D(THIEF2, S, 4, 2000, "#ffffff");
  const buddy = new Card2D(THIEF2B, S, 7, 1600, "#ffffff");
  // a crate he stands on
  S.add(box(0.7, 0.42, 0.6, toon("#b98a55"), [-2.25, 0.21, -4.35], 0.015));
  const keys = o.keys ?? [[0, [1.5, 1.6, 3.5], [-1.8, 1.9, -4.5], 40]];
  const tp = cueOf(o, "tape", 1), on = cueOf(o, "on", 3);
  return {
    scene: S,
    update: (t) => {
      const c = camAt(o.keys ?? keys, t, 0.012, 4), hc = thief.head[1];
      const reach = ease(ramp(t, tp - 0.9, tp - 0.2));
      const L = ease(ramp(t, on, on + 0.25)) * (0.85 + 0.15 * (t < on + 0.5 ? Math.round(Math.sin(t * 60) * 0.5 + 0.5) : 1));
      hemi.intensity = 0.12 + 1.1 * L; key.intensity = 1.2 * L; room.intensity = 22 * L;
      bg.set(L > 0.5 ? "#1d2030" : "#07080f");
      panels.forEach((p) => (p.material as THREE.MeshBasicMaterial).color.set(L > 0.5 ? "#fffbea" : "#5a5e6a"));
      tape.visible = t > tp; tape2.visible = t > tp + 0.25; eye.visible = t <= tp;
      (eyeGlow.material as THREE.SpriteMaterial).opacity = t > tp ? 0 : 0.8;
      thief.set({ x: -2.25, z: -4.3, y: 0.42, fo: { mode: "stand", expr: t > on + 0.3 ? "smug" : "stern", facing: t > on + 0.3 ? 0 : -1, look: t > on + 0.3 ? 0 : -0.4, lookY: -0.8 * reach * (t < on ? 1 : 0), blink: blinkAt(t, 2),
        hands: [[mix(170, 200, reach), mix(560, hc - 170, reach)], null], items: ["grip", null] }, extras: t < tp ? [{ k: "tape", at: [mix(170, 200, reach), mix(560, hc - 170, reach)] }] : [] });
      buddy.set({ x: 1.7, z: -3.3, fo: { mode: "stand", expr: t > on + 0.3 ? "grin" : "nervous", facing: -1, look: -0.6, blink: blinkAt(t, 6), hands: [[170, 520], null], items: ["grip", null] }, extras: [{ k: "torch", at: [170, 520], ang: -0.9 }] });
      thief.face(c.p); buddy.face(c.p);
      const tw = buddy.cardToWorld([120, 470]);
      torch.position.copy(tw); tl.position.copy(tw); (torch.material as THREE.SpriteMaterial).opacity = 0.7 * (1 - L); tl.intensity = 3.5 * (1 - L);
      return c;
    },
  };
};
const buildShield = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#0b0d18");
  S.fog = new THREE.Fog("#0b0d18", 9, 22);
  S.add(new THREE.HemisphereLight("#d9e2ff", "#4a4a52", 0.9));
  sun(S, "#fff1dc", 0.8, [3, 9, 8], [0, 1, -3], 9);
  vaultInside(S);
  point(S, "#fff3d6", 12, [0, 3.2, -1.2], 12, false);
  // the heat/motion sensor on the back wall (right), cone towards the room
  const sensor = new THREE.Group(); sensor.position.set(1.6, 2.85, -4.9);
  sensor.add(box(0.5, 0.34, 0.28, toon("#e9ebf1"), [0, 0, 0.14], 0.015));
  sensor.add(place(mesh(new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon("#3a0d18", { emissive: "#ff2a4a", ei: 0.6 }), { ink: 0.01 }), [0, -0.05, 0.28], [Math.PI / 2, 0, 0]));
  const coneMat = new THREE.MeshBasicMaterial({ color: "#ff3355", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  sensor.add(place(new THREE.Mesh(new THREE.ConeGeometry(2.6, 4.2, 32, 1, true), coneMat), [0, -1.7, 1.9], [-0.95, 0, 0]));
  const led = place(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), flat("#ff3355")), [0.18, 0.11, 0.29]); sensor.add(led);
  S.add(sensor);
  // the polystyrene sheet
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.9, 0.07), toon("#f4f6fb"));
  S.add(sheet);
  for (let i = 0; i < 6; i++) { const b = place(new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), flat("#d9dde8")), [(hash(i) - 0.5) * 0.8, (hash(i * 3) - 0.5) * 1.5, 0.04]); sheet.add(b); }
  const thief = new Card2D(THIEF2, S, 4, 2000, "#ffffff");
  const keys = o.keys ?? [[0, [3.5, 1.6, 3.5], [0, 1.4, -3], 42]];
  const w0 = cueOf(o, "walk0"), w1 = cueOf(o, "walk1", 5), fix = cueOf(o, "fix", 6);
  return {
    scene: S,
    update: (t) => {
      const c = camAt(o.keys ?? keys, t, 0.012, 5), hc = thief.head[1];
      const u = ease(ramp(t, w0, w1));
      const x = mix(-2.2, 1.35, u), z = mix(2.2, -3.6, u);
      const put = ease(ramp(t, fix, fix + 1.0));
      thief.set({ x, z, fo: { mode: u > 0 && u < 1 ? "stroll" : "stand", phase: t * 4, expr: put > 0.9 ? "smug" : "stern", facing: 1, look: 0.6, lookY: -0.6 * put, blink: blinkAt(t, 3),
        hands: [[200, mix(500, hc - 60, put)], [400, mix(500, hc - 60, put)]], items: ["grip", "grip"] } });
      thief.face(c.p);
      // the sheet: carried in front of him (between him and the sensor), then lifted up onto the sensor
      const carry = V(x - 0.15, 1.0, z - 0.4), onS = V(1.6, 2.75, -4.66);
      sheet.position.copy(carry).lerp(onS, put);
      sheet.rotation.set(0, mix(0.35, 0, put), 0);
      sheet.scale.setScalar(mix(1, 0.52, put));
      coneMat.opacity = 0.12 * (1 - put) * (0.85 + 0.15 * Math.sin(t * 9));
      led.visible = Math.floor(t * 2.5) % 2 === 0;
      return c;
    },
  };
};

// ================= BOXES (the hand-cranked tool, one box after another) =================
const buildBoxes = (o: SceneOpt = {}): Built => {
  const S = new THREE.Scene();
  S.background = new THREE.Color("#131624");
  S.add(new THREE.HemisphereLight("#d9e2ff", "#4a4a52", 1.0));
  sun(S, "#fff1dc", 1.1, [3, 8, 7], [0, 1.2, -2], 7);
  S.add(place(mesh(new THREE.BoxGeometry(10, 0.1, 8), toon("#ffffff", { map: tileFloorTex([5, 4]) })), [0, -0.05, 0]));
  S.add(place(mesh(new THREE.BoxGeometry(10, 4, 0.3), toon("#ffffff", { map: concreteTex([5, 1.6], "#b3b8c6") }), { ink: 0.02 }), [0, 2, -2.6]));
  point(S, "#fff3d6", 16, [0, 3.0, 0.5], 10, false);
  // a wall of boxes with individual little doors (hinged left)
  const cols = 14, rows = 7, cw = 0.42, chh = 0.5, W = cols * cw, x0 = -W / 2, y0 = 0.25;
  S.add(box(W + 0.24, rows * chh + 0.24, 0.5, toon("#7f889c"), [0, y0 + (rows * chh) / 2, -2.45], 0.03));
  const Mdoor = toon("#c3cad6"), Mhole = toon("#14161d"), Mkey = toon("#d2a84a");
  const doors: THREE.Group[] = [], sparks: THREE.Sprite[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + cw * (c + 0.5), y = y0 + chh * (r + 0.5);
    S.add(box(cw * 0.9, chh * 0.86, 0.02, Mhole, [x, y, -2.19], 0));
    const hinge = place(new THREE.Group(), [x - cw * 0.45, y, -2.17]);
    const d = place(mesh(new THREE.BoxGeometry(cw * 0.9, chh * 0.86, 0.05), Mdoor, { ink: 0.006 }), [cw * 0.45, 0, 0.025]);
    hinge.add(d); hinge.add(place(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 8), Mkey), [cw * 0.75, 0, 0.06], [Math.PI / 2, 0, 0]));
    S.add(hinge); doors.push(hinge);
    const sp = place(glow("#bfefff", 0.5, 0), [x, y, -2.05]); S.add(sp); sparks.push(sp);
  }
  // order: from the thief outwards (around col 6, row 2)
  const order = doors.map((_, i) => i).sort((a, b) => Math.hypot((a % cols) - 6, Math.floor(a / cols) - 2.5) + hash(a) * 1.2 - (Math.hypot((b % cols) - 6, Math.floor(b / cols) - 2.5) + hash(b) * 1.2));
  // loose diamonds on the floor
  for (let i = 0; i < 10; i++) { const d = diamond(); d.position.set((hash(i * 23) - 0.5) * 3, 0.05, -1.6 + hash(i * 29) * 1.2); d.rotation.set(0.3, hash(i) * 3, 0); S.add(d); }
  // thumbnail only (cue gems > 0): bigger stones spilled in front of the crew; the episode never sets it
  for (let i = 0; i < cueOf(o, "gems", 0); i++) {
    const k = cueOf(o, "gemS", 2.2) * (0.75 + hash(i * 31) * 0.5), x = -0.4 + hash(i * 37) * 2.6, z = cueOf(o, "gemZ", -1.05) + hash(i * 41) * 0.75;
    const d = diamond(i % 3 ? "#6fdcff" : "#c8f6ff"); d.scale.multiplyScalar(k);
    d.position.set(x, 0.06 * k, z); d.rotation.set(0.35, hash(i * 43) * 3, 0.2); S.add(d);
    S.add(place(glow(i % 2 ? "#8fe6ff" : "#ffffff", 0.26 * k, 0.4), [x, 0.07 * k, z + 0.04]));
  }
  const thief = new Card2D(THIEF2, S, 4, 2000, "#ffffff");
  const buddy = new Card2D(THIEF2B, S, 7, 1800, "#ffffff");
  const keys = o.keys ?? [[0, [0, 1.5, 3.5], [0, 1.3, -2], 40]];
  const s0 = cueOf(o, "open0", 1), rate = cueOf(o, "rate", 2.5), fast = cueOf(o, "fast", 1e9), cap = cueOf(o, "max", 1e9), rate2 = cueOf(o, "rate2", rate * 4);
  return {
    scene: S,
    update: (t) => {
      const c = camAt(o.keys ?? keys, t, 0.012, 7), hc = thief.head[1];
      // how many are open: steady, then faster after `fast`
      const n = Math.min(cap, t < s0 ? 0 : t < fast ? (t - s0) * rate : (fast - s0) * rate + (t - fast) * rate2);
      order.forEach((idx, j) => {
        const p = clamp(n - j);
        doors[idx].rotation.y = -1.7 * easeBack(p) - (p > 0.99 ? hash(idx) * 0.4 : 0);
        (sparks[idx].material as THREE.SpriteMaterial).opacity = p > 0 ? 0.8 * Math.max(0, 1 - (n - j) * 0.7) : 0;
      });
      const crank = t * 6;
      const hand: [number, number] = [430 + Math.cos(crank) * 22, hc + 120 + Math.sin(crank) * 22];
      thief.set({ x: -0.15, z: -1.55, fo: { mode: "stand", expr: "stern", facing: 1, look: 0.5, lookY: -0.2, blink: blinkAt(t, 2), hands: [[400, hc + 140], hand], items: ["grip", "grip"] }, extras: [{ k: "crank", at: [400, hc + 140], ang: crank * 0.15 }] });
      buddy.set({ x: 1.25, z: -1.35, fo: { mode: "stand", expr: "grin", facing: -1, look: -0.6, blink: blinkAt(t, 6), hands: [[160, 600], null], items: ["grip", null] }, extras: [{ k: "sack", at: [160, 600] }] });
      thief.face(c.p); buddy.face(c.p);
      return c;
    },
  };
};

export const BUILD2: Record<SceneId2, (o?: SceneOpt) => Built> = { lobby: buildLobby, dial: buildDial, crew: buildCrew, lights: buildLights, shield: buildShield, boxes: buildBoxes };
