// v05 · builds audio.json for tools/doc-mix.mjs from the film's own event times (script.ts K), so every click,
// pop and stamp lands on the frame where it happens. Run: npx tsx videos/05-claude-tutorial/make-audio.ts
import fs from "node:fs";
import { K, S, E, DUR } from "../../src/v05/script";

const X = "public/sfx-lib/", KC = "public/kenney/ui/";
const sfx: [string, number, number, number][] = [];
const add = (f: string, t: number, v: number, off = 0) => sfx.push([f, +t.toFixed(3), v, off]);
// scene changes: a soft whoosh
for (const n of [3, 4, 5, 8, 10, 13, 15, 16, 18, 19]) add(X + "whoosh.wav", S(n) - 0.05, 0.35, 0.25);
// pops: cards and pills arriving
for (const t of [K.sentence + 0.1, K.video, K.steps - 0.1, K.five - 0.1, K.r1 - 0.15, K.r2 - 0.15, K.r3 - 0.15, K.r4 - 0.15, K.r5 - 0.15, K.closet - 0.2, K.files, K.files + 0.32, K.claudeReads - 0.1,
  K.site, K.human + 0.55, K.plus + 0.1, K.mine, K.seven, K.wait, K.app + 0.2, K.repoAccess, K.eleven - 0.2, K.put + 0.1, K.newSession, K.firstTime + 0.1, K.getLink - 0.2, K.download + 0.2, K.want - 0.4, K.rest - 0.1])
  add(X + "pop.wav", t, 0.45);
// taps (same times as <Tap> in Video.tsx)
for (const t of [K.signupBtn, K.user + 1.6, K.human - 0.2, K.plus, K.newRepo + 0.25, K.priv + 0.2, K.create + 0.2, K.link + 0.4, K.commit + 0.3, K.codeTab, K.connect, K.repoAccess + 0.1, E(14) + 0.05, K.pickRepo + 0.2, K.prompt + 1.0, K.open + 0.1])
  add(KC + "click1.ogg", t, 0.9);
// typing
for (const t of [K.email + 0.1, K.pass + 0.1, K.user + 0.2, K.name, K.write + 0.2, K.write + 1.0]) add(X + "type.wav", t, 0.3);
add(X + "ticks.wav", K.enter, 0.3);
for (let i = 0; i < 7; i++) add(X + "paper.wav", K.together + i * 0.13, 0.3);
// stamps + done
for (const t of [E(7) + 0.05, E(12) + 0.05, E(14) + 0.3]) add(X + "stamp.wav", t + 0.15, 0.5);
add(X + "notif.wav", K.code, 0.4);
add(X + "notif.wav", K.getLink - 0.2, 0.4);
add(X + "chime.wav", K.ready, 0.45);
add(X + "chime.wav", K.done + 0.1, 0.5);
for (let i = 1; i <= 5; i++) add(X + "pop.wav", K.done + 0.2 + i * 0.1, 0.35);
add(KC + "switch1.ogg", K.put, 0.6);

const audio = {
  vo: "public/v05/vo.wav",
  voJson: "src/v05/vo.json",
  length: DUR,
  music: [["public/music/happy-beats-business-moves-vol-1-by-ende-dot-app.mp3", "0", 0.3, "end", 1.4]],
  sfx,
  musicBase: 0.09,
  musicLift: 0.18,
  musicEq: "equalizer=f=1800:t=q:w=1.2:g=-5,equalizer=f=3500:t=q:w=1:g=-3",
  sfxGain: 0.5,
};
fs.writeFileSync("videos/05-claude-tutorial/audio.json", JSON.stringify(audio, null, 1));
console.log("sfx", sfx.length, "dur", DUR);
