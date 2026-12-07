// Chapter 2 · THE MAN WITH AN OFFICE — the dossier (name card only, no face), the rented office, two years of hellos (3D),
// the routines, the hidden camera (3D, his claim), what we know, the four nicknames (3D line-up)
import React from "react";
import { AbsoluteFill } from "remotion";
import dots from "../../lib/geo/world-dots.json";
import { Cam } from "../../styles/paper-blueprint";
import { Heist3D } from "../h3d/Heist3D";
import { CamKey } from "../h3d/kit";
import {
  BIG, BlueBG, BlueDefs, C, Chip, ChapterCard, Head, HudSvg, LEAD, MONO, Section, ShotFC, Stamp, T, Tag, Walker,
  clamp, drawP, k, kb, ko, mixv, rnd, timing, typed, win, Wd,
} from "./bp";
import words from "./words-2.json";

const W = timing(words as Wd[]);
const a = W.at;
export const S2_END = W.END;
export const S2_FRAMES = Math.round(S2_END * 30);
const F = (s: number) => Math.round(s * 30);
const TM = {
  name: a(0, "leonardo"), italian: a(1), polite: a(1, "polite"), dressed: a(1, "well"), turned: a(2, "turned"), thief: a(2, "professional"), group: a(2, "loose"), press: a(2, "press"), school: a(2, "school"), turin: a(2, "turin"),
  didnt: a(3), brk: a(3, "break"), rented: a(4, "rented"), office: a(4, "office"), withOffice: a(5), box: a(5, "box"), withBox: a(6), money: a(6, "money"), right: a(6, "right"), walk: a(6, "walk"), vault: a(6, "vault"),
  years: a(7), two: a(7, "two"), trader: a(7, "trader"), hello: a(8, "hello"), guards: a(8, "guards"),
  routines: a(9, "routines"), who: a(9, "who"), when: a(9, "when"), how: a(9, "how"),
  told: a(10), journalist: a(10, "journalist"), camera: a(10, "camera"), above: a(10, "above"), filmed: a(11), dialed: a(11, "dialed"), footage: a(11, "footage"), stored: a(11, "stored"), ext: a(11, "fire"),
  version: a(12), prove: a(12, "prove"),
  know: a(13), feb: a(13, "february"), knew: a(13, "knew"), better: a(13, "better"), guarded: a(13, "guarded"),
  nick: a(14, "nicknames"), genius: a(15), alarmX: a(15, "alarm"), monster: a(16), huge: a(16, "huge"), locks: a(16, "locks"), engines: a(16, "engines"), drive: a(16, "drive"),
  king: a(17), forgers: a(17, "forgers"), speedy: a(18, "speedy"), friend: a(18, "oldest"), nervous: a(18, "nervous"), remember: a(19),
};
const SH = { file: LEAD - 0.15, office: TM.didnt - 0.3, lobby: TM.years - 0.3, routine: a(9) - 0.25, dial: TM.told - 0.3, known: TM.know - 0.3, crew: a(14) - 0.3 };

/* ───────── A · the file (no face: a name card) + Turin → Antwerp ───────── */
const EU = (lon: number, lat: number): [number, number] => [1080 + ((lon + 10) / 40) * 740, 250 + ((60 - lat) / 24) * 600];
const File: ShotFC = ({ t, f }) => {
  const rows: [string, string, number, boolean?][] = [
    ["NAME", "LEONARDO NOTARBARTOLO", TM.name],
    ["NATIONALITY", "ITALIAN", TM.italian],
    ["MANNER", "POLITE", TM.polite],
    ["DRESS", "WELL DRESSED", TM.dressed],
    ["PROFESSION", "PROFESSIONAL THIEF", TM.thief, true],
  ];
  const tu = EU(7.69, 45.07), an = EU(4.4, 51.22);
  const mapA = ko(t, TM.group - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={560} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH.file), 700, 540, 1.12], [F(TM.turned), 760, 540, 1.0], [F(SH.office) + 10, 960, 540, 1.0]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* the folder */}
          <g opacity={ko(t, SH.file, 0.4)} transform={`translate(0 ${20 * (1 - ko(t, SH.file, 0.5))})`}>
            <path d="M200 190 H430 L460 220 H960 V900 H200 Z" fill="rgba(8,11,38,.9)" stroke={C.line} strokeWidth="2.5" />
            <T x={225} y={215} s={18} f={MONO} c={C.line} ls={3}>SUBJECT FILE · 001-A</T>
            {/* photo slot: deliberately empty (we never draw real faces) */}
            <rect x={240} y={260} width={220} height={270} fill="rgba(184,194,255,.05)" stroke={C.line} strokeWidth="2" strokeDasharray="8 6" />
            <circle cx={350} cy={360} r={52} fill="none" stroke={C.dim} strokeWidth="3" />
            <path d="M262 520 Q350 420 438 520" fill="none" stroke={C.dim} strokeWidth="3" />
            <T x={350} y={372} s={56} f={BIG} c={C.dim} anchor="middle">?</T>
            <T x={350} y={556} s={15} f={MONO} c={C.dim} anchor="middle" ls={2}>NAME CARD ONLY</T>
            {rows.map(([lab, val, at, pink], i) => (
              <g key={lab} opacity={ko(t, at - 0.1, 0.25)}>
                <T x={500} y={290 + i * 70} s={17} f={MONO} c={C.line} ls={3}>{lab}</T>
                <T x={500} y={326 + i * 70} s={34} f={BIG} c={pink ? C.pink : C.white} ls={2} glow={pink}>{typed(val, t, at, 26)}</T>
                <line x1={500} y1={338 + i * 70} x2={930} y2={338 + i * 70} stroke={C.line} strokeWidth="1" opacity=".25" />
              </g>
            ))}
            <T x={240} y={640} s={17} f={MONO} c={C.line} ls={3} a={ko(t, TM.group)}>KNOWN ASSOCIATES</T>
            <T x={240} y={684} s={40} f={BIG} c={C.white} ls={2} a={ko(t, TM.school - 0.1)}>{typed('"THE SCHOOL OF TURIN"', t, TM.school - 0.1, 26)}</T>
            <T x={240} y={716} s={18} c={C.line} ls={2} a={ko(t, TM.press)}>A LOOSE GROUP · NAME GIVEN BY THE PRESS</T>
          </g>
          {/* Europe: Turin → Antwerp */}
          <g opacity={mapA}>
            <rect x={1060} y={230} width={780} height={640} fill="rgba(8,11,38,.75)" stroke={C.line} strokeWidth="2" />
            {(dots as [number, number][]).filter(([lon, lat]) => lon >= -10 && lon <= 30 && lat >= 36 && lat <= 60).map(([lon, lat], i) => {
              const [x, y] = EU(lon, lat);
              return <rect key={i} x={x - 16} y={y - 22} width={32} height={46} rx={4} fill={C.line} opacity={0.16} />;
            })}
            <path d={`M${tu[0]} ${tu[1]} Q${(tu[0] + an[0]) / 2 + 120} ${(tu[1] + an[1]) / 2} ${an[0]} ${an[1]}`} fill="none" stroke={C.pink} strokeWidth="3.5" {...(k(t, TM.turin, 1) < 1 ? drawP(ko(t, TM.turin, 1)) : { strokeDasharray: "10 8" })} />
            <circle cx={tu[0]} cy={tu[1]} r={10} fill={C.pink} filter="url(#softGlow)" opacity={ko(t, TM.turin - 0.2)} />
            <circle cx={an[0]} cy={an[1]} r={10} fill={C.white} filter="url(#softGlow)" />
            <T x={tu[0] + 20} y={tu[1] + 8} s={26} c={C.pink} ls={3} a={ko(t, TM.turin - 0.2)}>TURIN</T>
            <T x={an[0] + 20} y={an[1] - 10} s={26} c={C.white} ls={3}>ANTWERP</T>
            <T x={1080} y={262} s={17} f={MONO} c={C.line} ls={3}>MAP 03 · EUROPE</T>
          </g>
        </svg>
      </Cam>
      <HudSvg>
        <Stamp x={700} y={830} text="PROFESSIONAL THIEF" t={t} at={TM.thief + 0.5} s={56} rot={-6} out={TM.group + 0.3} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── B · he didn't break in, he rented an office (elevation + the chain office → box → vault) ───────── */
const Office: ShotFC = ({ t, f }) => {
  const bx = 560, by = 160, bw = 420, fl = 8, fh = 62; // building: 8 floors above ground (ground y = by + fl*fh)
  const gy = by + fl * fh; // 656
  const lit = ko(t, TM.rented - 0.1, 0.3);
  const path = ko(t, TM.box - 0.3, 0.9);
  const vaultOK = ko(t, TM.right - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <BlueBG cx={770} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH.office), 770, 540, 1.06], [F(TM.rented), 860, 520, 1.0], [F(TM.withBox), 900, 560, 1.0], [F(SH.lobby) + 10, 900, 600, 1.08]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* building */}
          <rect x={bx} y={by} width={bw} height={fl * fh} fill="rgba(184,194,255,.04)" stroke={C.white} strokeWidth="3" {...drawP(ko(t, SH.office, 0.9))} />
          {Array.from({ length: fl * 6 }, (_, i) => {
            const c = i % 6, r = Math.floor(i / 6), our = r === 3 && c === 4;
            return <rect key={i} x={bx + 22 + c * 66} y={by + 14 + r * fh} width={44} height={36} fill={our ? `rgba(255,200,90,${0.85 * lit})` : "none"} stroke={our && lit > 0.3 ? C.amber : C.line} strokeWidth={our ? 2.5 : 1.2} opacity={our ? 1 : 0.5 * ko(t, SH.office + 0.3 + r * 0.05)} filter={our && lit > 0.3 ? "url(#softGlow)" : undefined} />;
          })}
          <T x={bx + bw / 2} y={by - 14} s={20} f={MONO} c={C.line} anchor="middle" ls={3}>DIAMOND CENTER · ELEVATION</T>
          {/* ground + two basement levels */}
          <path d={`M300 ${gy} H1280`} stroke={C.line} strokeWidth="3" />
          <rect x={bx} y={gy} width={bw} height={90} fill="rgba(184,194,255,.03)" stroke={C.line} strokeWidth="2" strokeDasharray="8 6" />
          <rect x={bx} y={gy + 90} width={bw} height={130} fill="rgba(184,194,255,.05)" stroke={C.white} strokeWidth="2.5" />
          <T x={bx - 14} y={gy + 54} s={16} f={MONO} c={C.line} anchor="end" ls={2}>−1</T>
          <T x={bx - 14} y={gy + 160} s={16} f={MONO} c={C.white} anchor="end" ls={2}>−2 VAULT</T>
          {Array.from({ length: 24 }, (_, i) => {
            const hit = i === 9;
            const on = hit && path > 0.95;
            return <rect key={i} x={bx + 150 + (i % 8) * 32} y={gy + 110 + Math.floor(i / 8) * 34} width={26} height={28} fill={on ? "rgba(255,61,154,.35)" : "none"} stroke={on ? C.pink : C.line} strokeWidth={on ? 2.5 : 1.2} />;
          })}
          <circle cx={bx + 75} cy={gy + 155} r={44} fill={vaultOK > 0.5 ? "rgba(93,255,168,.12)" : C.bg} stroke={vaultOK > 0.5 ? C.green : C.white} strokeWidth="3" />
          <path d={`M${bx + 55} ${gy + 155} H${bx + 95} M${bx + 75} ${gy + 135} V${gy + 175}`} stroke={C.white} strokeWidth="3" transform={`rotate(${t * 40} ${bx + 75} ${gy + 155})`} />
          {/* the walk from the office down to the box */}
          <path d={`M${bx + 22 + 4 * 66 + 22} ${by + 14 + 3 * fh + 36} V${gy - 20} H${bx + bw + 40} V${gy + 125} H${bx + 150 + 32 + 13}`} fill="none" stroke={C.pink} strokeWidth="3" {...(path < 1 ? drawP(path) : { strokeDasharray: "10 8" })} />
          {/* "break in": crowbar, crossed out */}
          <g opacity={win(t, TM.didnt - 0.1, TM.rented + 0.4, 0.25)} transform="translate(330 380)">
            <path d="M0 0 L120 -120 Q140 -140 160 -120" fill="none" stroke={C.white} strokeWidth="9" strokeLinecap="round" />
            <path d="M-10 10 L-30 4" stroke={C.white} strokeWidth="9" strokeLinecap="round" />
            <g opacity={ko(t, TM.brk + 0.2, 0.2)}><path d="M-40 -150 L190 40 M190 -150 L-40 40" stroke={C.pink} strokeWidth="10" strokeLinecap="round" /></g>
            <T x={70} y={90} s={30} f={BIG} c={C.pink} anchor="middle" ls={3} a={ko(t, TM.brk)}>BREAK IN</T>
          </g>
          <Tag x={bx + 22 + 4 * 66 + 44} y={by + 14 + 3 * fh + 18} tx={1180} ty={300} text="OFFICE · RENTED ✓" a={ko(t, TM.office - 0.1, 0.3)} s={30} />
        </svg>
      </Cam>
      <HudSvg>
        {/* the chain */}
        {([["AN OFFICE", TM.withOffice - 0.1], ["A SAFE DEPOSIT BOX", TM.box], ["THE RIGHT TO WALK INTO THE VAULT", TM.right]] as [string, number][]).map(([l, at], i) => (
          <g key={l} opacity={ko(t, at, 0.3)} transform={`translate(${1260} ${560 + i * 130})`}>
            <rect x={0} y={-50} width={590} height={78} fill={i === 2 ? "rgba(255,61,154,.14)" : "rgba(8,11,38,.88)"} stroke={i === 2 ? C.pink : C.line} strokeWidth="2" />
            <T x={22} y={5} s={i === 2 ? 30 : 40} f={BIG} c={i === 2 ? C.pink : C.white} ls={2}>{l}</T>
            {i < 2 && <path d={`M40 34 V74 M30 62 L40 76 L50 62`} stroke={C.line} strokeWidth="2.5" fill="none" opacity={ko(t, [TM.box, TM.right][i] - 0.2)} />}
          </g>
        ))}
        <T x={1270} y={470} s={20} f={MONO} c={C.line} ls={3} a={ko(t, TM.withOffice)}>WHAT THE RENT BOUGHT</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── C · two years of hellos (3D lobby) ───────── */
const LOBBY_KEYS: CamKey[] = [
  [SH.lobby, [-3.2, 1.55, 6.4], [-1.0, 1.3, -1], 44],
  [TM.hello, [0.6, 1.5, 5.0], [1.6, 1.3, -1.2], 38],
  [SH.routine + 0.5, [1.3, 1.5, 4.6], [2.0, 1.35, -1.4], 36],
];
const Lobby: ShotFC = ({ t }) => {
  const days = Math.round(730 * clamp((t - TM.two + 0.2) / (SH.routine - TM.two)));
  return (
    <AbsoluteFill>
      <Heist3D id="lobby" t={t} opt={{ keys: LOBBY_KEYS, cue: { walk0: SH.lobby, walk1: SH.routine + 0.6, hello: TM.hello - 0.2 } }} />
      <HudSvg>
        <Chip t={t} at={TM.years + 0.1} out={1e9} big={days > 0 ? `DAY ${days}${days >= 730 ? "+" : ""}` : "DAY 1"} small="MORE THAN TWO YEARS · JUST ANOTHER TRADER" smallAt={TM.trader - 0.4} />
        <Tag x={1250} y={420} tx={1450} ty={250} text={'"HELLO"'} a={win(t, TM.hello, SH.routine, 0.2)} s={34} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── D · the routines: who, when, how ───────── */
const Routine: ShotFC = ({ t, f }) => {
  const cols: [string, number][] = [["WHO", TM.who], ["WHEN", TM.when], ["HOW", TM.how]];
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={560} f={f} />
      <HudSvg>
        <Head x={960} y={230} text="LEARNING THE ROUTINES" t={t} at={SH.routine + 0.1} s={84} />
        {cols.map(([l, at], i) => {
          const x = 400 + i * 560, al = kb(t, at - 0.1, 0.35);
          return (
            <g key={l} opacity={ko(t, at - 0.15, 0.25)} transform={`translate(${x} 600) scale(${0.85 + 0.15 * al})`}>
              <rect x={-220} y={-250} width={440} height={480} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
              <T x={0} y={-180} s={64} f={BIG} c={C.pink} anchor="middle" ls={6} glow>{l}</T>
              {i === 0 && (
                <g>
                  <Walker x={-60} y={60} s={1.1} phase={0} col={C.white} />
                  <path d="M-80 -54 H-40 L-44 -66 H-76 Z" fill={C.bg} stroke={C.white} strokeWidth="3" />
                  <Walker x={60} y={60} s={1.1} phase={0} col={C.line} />
                  <path d="M40 -54 H80 L76 -66 H44 Z" fill={C.bg} stroke={C.line} strokeWidth="3" />
                  <T x={0} y={120} s={20} f={MONO} c={C.line} anchor="middle" ls={2}>OPENS THE VAULT</T>
                </g>
              )}
              {i === 1 && (
                <g>
                  <circle cx={0} cy={-10} r={90} fill="none" stroke={C.white} strokeWidth="4" />
                  {Array.from({ length: 12 }, (_, j) => <line key={j} x1={Math.cos(j * 0.5236) * 76} y1={-10 + Math.sin(j * 0.5236) * 76} x2={Math.cos(j * 0.5236) * 86} y2={-10 + Math.sin(j * 0.5236) * 86} stroke={C.white} strokeWidth="3" />)}
                  <line x1={0} y1={-10} x2={Math.cos(t * 3) * 64} y2={-10 + Math.sin(t * 3) * 64} stroke={C.pink} strokeWidth="4" />
                  <line x1={0} y1={-10} x2={Math.cos(t * 0.25) * 44} y2={-10 + Math.sin(t * 0.25) * 44} stroke={C.white} strokeWidth="5" />
                  <T x={0} y={120} s={20} f={MONO} c={C.line} anchor="middle" ls={2}>EVERY DAY · SAME TIME</T>
                </g>
              )}
              {i === 2 && (
                <g transform={`rotate(${Math.sin(t * 2) * 60} 0 -10)`}>
                  <circle cx={0} cy={-10} r={90} fill={C.bg} stroke={C.white} strokeWidth="4" />
                  {Array.from({ length: 20 }, (_, j) => <line key={j} x1={Math.cos(j * 0.314) * 74} y1={-10 + Math.sin(j * 0.314) * 74} x2={Math.cos(j * 0.314) * 86} y2={-10 + Math.sin(j * 0.314) * 86} stroke={C.line} strokeWidth={j % 5 ? 1.5 : 3} />)}
                  <circle cx={0} cy={-10} r={26} fill="none" stroke={C.white} strokeWidth="3" />
                </g>
              )}
              {i === 2 && <T x={0} y={120} s={20} f={MONO} c={C.line} anchor="middle" ls={2}>DIAL · KEY · DOOR</T>}
              {[0, 1, 2].map((j) => <path key={j} d={`M-170 ${160 + j * 22} H${-170 + 340 * (0.6 + 0.4 * rnd(i * 7 + j))}`} stroke={C.line} strokeWidth="2" opacity=".5" {...drawP(ko(t, at + 0.3 + j * 0.2, 0.5))} />)}
            </g>
          );
        })}
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── E · the hidden camera (3D) — his claim ───────── */
const Dial: ShotFC = ({ t }) => {
  const pov = t > TM.camera + 0.25 && t < TM.ext - 0.3;
  const keys: CamKey[] = pov
    ? [[TM.camera, [0.3, 3.45, -1.7], [-0.8, 1.1, -1.4], 70], [TM.ext, [0.3, 3.45, -1.7], [-0.75, 1.05, -1.35], 64]]
    : t < TM.camera
      ? [[SH.dial, [-3.6, 1.55, 2.6], [-0.4, 1.6, -2.4], 42], [TM.camera, [-2.4, 1.9, 1.2], [0.0, 2.6, -2.6], 38]]
      : [[TM.ext - 0.3, [2.2, 1.5, 1.6], [1.6, 1.6, -2.7], 46], [TM.version, [0.8, 1.9, 2.6], [1.0, 2.0, -2.7], 50], [SH.known + 0.5, [0.2, 1.8, 3.6], [0.4, 1.8, -2.7], 50]];
  const sec = Math.max(0, t - TM.camera);
  return (
    <AbsoluteFill>
      <Heist3D id="dial" t={t} opt={{ keys, cue: { camera: TM.camera, stored: TM.stored } }} />
      {pov && (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,.65) 100%)", mixBlendMode: "multiply" }} />
      )}
      <HudSvg>
        {pov && (
          <g>
            <rect x={60} y={120} width={1800} height={840} fill="none" stroke={C.white} strokeWidth="2" opacity=".6" />
            <circle cx={120} cy={175} r={12} fill="#ff3355" opacity={Math.floor(t * 2) % 2 ? 1 : 0.2} />
            <T x={145} y={186} s={30} f={MONO} c={C.white} ls={3}>REC</T>
            <T x={1830} y={186} s={26} f={MONO} c={C.white} anchor="end" ls={2}>{`CAM ?? · 00:${String(Math.floor(sec)).padStart(2, "0")}:${String(Math.floor((sec % 1) * 30)).padStart(2, "0")}`}</T>
            <T x={120} y={930} s={22} f={MONO} c={C.white} ls={3}>ABOVE THE VAULT DOOR</T>
            <Tag x={760} y={560} tx={1250} ty={760} text="THE GUARD DIALS THE CODE" a={ko(t, TM.dialed - 0.1, 0.3)} pink s={28} />
          </g>
        )}
        {!pov && t > TM.ext - 0.3 && <Tag x={1180} y={600} tx={1420} ty={330} text="FOOTAGE → FIRE EXTINGUISHER" a={ko(t, TM.ext - 0.1, 0.3)} pink s={28} />}
        <Chip t={t} at={SH.dial + 0.15} out={TM.camera + 0.2} big="HIS STORY" small="AS TOLD TO A JOURNALIST, YEARS LATER" smallAt={TM.journalist} />
        <Stamp x={960} y={190} text="HIS CLAIM · UNPROVEN" t={t} at={TM.version} s={64} rot={-5} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── F · what we do know ───────── */
const Known: ShotFC = ({ t, f }) => {
  const items: [string, number][] = [["THE LAYOUT", TM.knew], ["THE ROUTINE", TM.knew + 0.5], ["THE PEOPLE", TM.better], ["THE GAPS", TM.guarded - 0.3]];
  const cx = 640, cy = 580;
  return (
    <AbsoluteFill>
      <BlueBG cx={cx} cy={cy} f={f} />
      <Cam f={f} keys={[[F(SH.known), cx, cy, 1.15], [F(TM.knew), 900, 560, 1.0], [F(SH.crew) + 10, 900, 560, 1.04]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* the vault plan, fully annotated */}
          <rect x={cx - 380} y={cy - 280} width={760} height={520} fill="rgba(184,194,255,.04)" stroke={C.white} strokeWidth="3" {...drawP(ko(t, SH.known, 0.9))} />
          {Array.from({ length: 3 }, (_, side) => Array.from({ length: side === 1 ? 14 : 9 }, (_, i) => {
            const p = ko(t, SH.known + 0.4 + i * 0.03, 0.3);
            const [x, y, w, h] = side === 0 ? [cx - 370, cy - 250 + i * 48, 40, 42] : side === 2 ? [cx + 330, cy - 250 + i * 48, 40, 42] : [cx - 320 + i * 46, cy - 270, 40, 40];
            return <rect key={`${side}-${i}`} x={x} y={y} width={w} height={h} fill="none" stroke={C.line} strokeWidth="1.4" opacity={0.8 * p} />;
          }))}
          <circle cx={cx} cy={cy + 240} r={70} fill={C.bg} stroke={C.white} strokeWidth="3" />
          {/* dimension lines */}
          {[[cx - 380, cy + 320, cx + 380, cy + 320, "?.?? m"], [cx + 440, cy - 280, cx + 440, cy + 240, "?.?? m"]].map(([x1, y1, x2, y2, l], i) => (
            <g key={i} opacity={ko(t, TM.feb + i * 0.3, 0.4)}>
              <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={C.line} strokeWidth="1.5" />
              <path d={`M${x1} ${(y1 as number) - 10} v20 M${x2} ${(y2 as number) - 10} v20`} stroke={C.line} strokeWidth="1.5" transform={i ? `rotate(90 ${x1} ${y1})` : undefined} />
              <T x={((x1 as number) + (x2 as number)) / 2 + (i ? 16 : 0)} y={((y1 as number) + (y2 as number)) / 2 - 10} s={18} f={MONO} c={C.line} anchor={i ? "start" : "middle"} ls={2}>{l as string}</T>
            </g>
          ))}
          {/* sensors + paths marked */}
          {[[cx - 250, cy - 120], [cx + 240, cy - 160], [cx - 40, cy + 40]].map(([x, y], i) => (
            <g key={i} opacity={ko(t, TM.knew + 0.3 + i * 0.25, 0.3)}>
              <circle cx={x} cy={y} r={16} fill="none" stroke={C.pink} strokeWidth="3" />
              <circle cx={x} cy={y} r={30 + 8 * Math.sin(t * 4 + i)} fill="none" stroke={C.pink} strokeWidth="1.5" opacity=".5" />
            </g>
          ))}
          <path d={`M${cx} ${cy + 170} C${cx - 60} ${cy + 60} ${cx - 200} ${cy} ${cx - 300} ${cy - 160}`} fill="none" stroke={C.pink} strokeWidth="3" {...(k(t, TM.better, 1) < 1 ? drawP(ko(t, TM.better, 1)) : { strokeDasharray: "10 8" })} />
        </svg>
      </Cam>
      <HudSvg>
        <Chip t={t} at={TM.feb - 0.1} out={1e9} big="BY FEBRUARY 2003" small="WHAT WE DO KNOW" smallAt={TM.know} y={220} x={1180} />
        {items.map(([l, at], i) => (
          <g key={l} opacity={ko(t, at, 0.25)} transform={`translate(1200 ${380 + i * 90})`}>
            <rect x={0} y={-40} width={36} height={36} fill={C.pink} />
            <path d="M7 -22 l9 10 l14 -18" stroke={C.bg} strokeWidth="4" fill="none" />
            <T x={56} y={-8} s={46} f={BIG} c={C.white} ls={3}>{l}</T>
          </g>
        ))}
        <T x={1200} y={790} s={26} c={C.pink} ls={3} a={ko(t, TM.guarded - 0.2)}>{typed("BETTER THAN THE GUARDS", t, TM.better, 30)}</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── G · the four nicknames (3D line-up) ───────── */
const CREW_KEYS: CamKey[] = [
  [SH.crew, [0, 1.3, 6.2], [0, 0.85, -1], 46],
  [TM.genius, [0, 1.0, 4.7], [0, 0.78, -1], 50],
  [TM.speedy, [0.2, 1.0, 4.6], [0.2, 0.78, -1], 50],
  [TM.remember, [1.45, 0.95, 2.3], [1.8, 0.82, -0.9], 34],
  [W.END, [1.55, 0.95, 2.0], [1.8, 0.84, -0.9], 32],
];
const NAMES: [string, string, number, number][] = [
  ["THE GENIUS", "ALARM EXPERT", 300, 0],
  ["THE MONSTER", "LOCKS · ENGINES · DRIVES ANYTHING", 740, 1],
  ["THE KING OF KEYS", "KEY FORGER", 1180, 2],
  ["SPEEDY", "OLDEST FRIEND · NERVOUS", 1620, 3],
];
const Crew: ShotFC = ({ t }) => {
  const at = [TM.genius, TM.monster, TM.king, TM.speedy];
  const sub = [TM.alarmX, TM.huge, TM.forgers, TM.nervous];
  const out = TM.remember - 0.3;
  return (
    <AbsoluteFill>
      <Heist3D id="crew" t={t} opt={{ keys: CREW_KEYS, cue: { c0: at[0], c1: at[1], c2: at[2], c3: at[3], all: 1e9, remember: TM.remember } }} />
      <HudSvg>
        <Chip t={t} at={SH.crew + 0.2} out={TM.genius - 0.2} big="THE TEAM" small="NICKNAMES · IN HIS TELLING" smallAt={TM.nick - 0.4} />
        {NAMES.map(([n, s, x, i]) => (
          <g key={n} opacity={win(t, at[i] - 0.1, i === 3 ? 1e9 : out, 0.25) * (i === 3 && t > TM.remember ? 0 : 1)}>
            <rect x={x - 200} y={905} width={400} height={110} fill="rgba(8,11,38,.86)" stroke={t >= at[i] && (i === 3 || t < (at[i + 1] ?? 1e9)) ? C.pink : C.line} strokeWidth="2" />
            <T x={x} y={958} s={48} f={BIG} c={C.white} anchor="middle" ls={3}>{n}</T>
            <T x={x} y={995} s={18} c={C.line} anchor="middle" ls={2}>{typed(s, t, sub[i] - 0.2, 40)}</T>
          </g>
        ))}
        <Stamp x={1340} y={880} text="REMEMBER HIM" t={t} at={TM.remember + 0.1} s={84} rot={-6} />
      </HudSvg>
    </AbsoluteFill>
  );
};

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={2} title="THE MAN WITH AN OFFICE" sub="HE DIDN'T BREAK IN. HE MOVED IN." />;
export const S2_SHOTS: [number, ShotFC][] = [[0, Card], [SH.file, File], [SH.office, Office], [SH.lobby, Lobby], [SH.routine, Routine], [SH.dial, Dial], [SH.known, Known], [SH.crew, Crew]];
export const S2: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section shots={S2_SHOTS} frames={S2_FRAMES} t0={t0} ch={2} title="THE MAN WITH AN OFFICE" />;
export const S2_LOOK = [4.0, 7.5, 12.5, 16.5, 19.0, 21.5, 26.0, 29.5, 32.5, 35.5, 39.5, 43.5, 46.5, 50.5, 55.0, 58.0, 62.0, 65.0, 69.0, 74.0, 78.0, 80.8];
void mixv;
