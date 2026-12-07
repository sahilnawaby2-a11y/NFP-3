// Chapter 1 · THE MOST GUARDED STREET — the diamond capital, the fortress district, the Diamond Center (3D), the vault, the ten layers
import React from "react";
import { AbsoluteFill } from "remotion";
import dots from "../../lib/geo/world-dots.json";
import { Cam } from "../../styles/paper-blueprint";
import { Heist3D } from "../h3d/Heist3D";
import { CamKey } from "../h3d/kit";
import {
  BIG, BlueBG, BlueDefs, C, CCTV, Chip, Diamond, Head, HudSvg, IRSensor, LAYERS, LEAD, MONO, Panel, RingPlan, Section, ShotFC, Stamp, T, Tag, Walker,
  clamp, drawP, easeOut, k, kb, ko, mixv, num, rnd, timing, typed, win, Wd, ChapterCard,
} from "./bp";
import words from "./words-1.json";

const W = timing(words as Wd[]);
const a = W.at;
export const S1_END = W.END;
export const S1_FRAMES = Math.round(S1_END * 30);
const F = (s: number) => Math.round(s * 30);
const TM = {
  capital: a(0, "capital"), world: a(0, "world"),
  most: a(1), rough: a(1, "rough"), few: a(1, "few"), streets: a(1, "streets"), station: a(1, "station"),
  fortress: a(2, "fortress"), cameras: a(3, "cameras"), corner: a(3, "corner"), priv: a(3, "private"), police: a(3, "police"), face: a(3, "face"),
  middle: a(4), center: a(4, "center"), offices: a(5), traders: a(5, "traders"), cutters: a(5, "cutters"), dealers: a(5, "dealers"),
  two: a(6, "two"), down: a(6, "down"), vault: a(6, "vault"),
  draw: a(7), behind: a(8), n189: a(8, "189"), safe: a(8, "safe"), each: a(9), key: a(9, "key"), three: a(9, "three"), combo: a(9, "combination"),
  reach: a(10), door: a(10, "door"), stacks: a(11, "stacks"),
  four: a(15), zero: a(15, "zero"), ninety: a(15, "ninety"), hundredM: a(16, "one"), codes: a(16, "codes"),
  plates: a(19), onDoor: a(19, "door"), onWall: a(19, "wall"), brk: a(20), alarm: a(20, "alarm"),
  lights: a(25), reports: a(25, "reports"),
  paper: a(27), nobody: a(27, "nobody"), weak: a(28, "weakness"), somebody: a(29), walk: a(29, "walk"), every: a(29, "every"),
};
const LS = [12, 13, 14, 17, 18, 21, 22, 23, 24, 26].map((si) => a(si)); // "Layer one" … "Layer ten"
const SH = { globe: LEAD - 0.15, district: TM.few - 0.35, center: TM.middle - 0.3, plan: TM.draw - 0.3, layers: LS[0] - 0.35, paper: TM.paper - 0.3 };

/* ───────── A · the diamond capital of the world (dot map, routes into Antwerp) ───────── */
const PX = (lon: number, lat: number): [number, number] => [960 + lon * 4.6, 560 - lat * 4.6];
const ANT = PX(4.4, 51.2);
const SOURCES: [string, number, number][] = [["CANADA", -110, 64], ["RUSSIA", 115, 64], ["BOTSWANA", 24, -22], ["DR CONGO", 23, -6], ["ANGOLA", 18, -10], ["AUSTRALIA", 127, -17], ["SOUTH AFRICA", 26, -29], ["NAMIBIA", 16, -26]];
const Globe: ShotFC = ({ t, f }) => {
  const z = mixv(t, TM.streets - 0.2, SH.district + 0.4, 1, 4.2);
  return (
    <AbsoluteFill>
      <BlueBG cx={ANT[0]} cy={ANT[1]} f={f} />
      <Cam f={f} keys={[[F(SH.globe), 960, 560, 1.06], [F(TM.most), 960, 540, 1.0], [F(TM.streets - 0.2), 900, 500, 1.04], [F(SH.district) + 10, ANT[0], ANT[1], z]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {(dots as [number, number][]).map(([lon, lat], i) => {
            const [x, y] = PX(lon, lat);
            const p = ko(t, SH.globe + (lon + 180) / 360 * 0.9, 0.4);
            return <circle key={i} cx={x} cy={y} r={3.1} fill={C.line} opacity={0.42 * p} />;
          })}
          {[-60, -30, 0, 30, 60].map((lat) => <path key={lat} d={`M${PX(-180, lat)[0]} ${PX(0, lat)[1]} H${PX(180, lat)[0]}`} stroke={C.line} strokeWidth="1" opacity=".12" strokeDasharray="4 8" />)}
          {SOURCES.map(([n, lon, lat], i) => {
            const [x, y] = PX(lon, lat);
            const at = TM.rough + i * 0.16;
            const mx = (x + ANT[0]) / 2, my = Math.min(y, ANT[1]) - 140 - Math.abs(x - ANT[0]) * 0.12;
            const d = `M${x} ${y} Q${mx} ${my} ${ANT[0]} ${ANT[1]}`;
            const p = ko(t, at, 0.9);
            // a gem travelling along the arc
            const u = clamp((t - at - 0.2) / 1.4);
            const q = (aa: number, b: number, c: number) => (1 - u) * (1 - u) * aa + 2 * (1 - u) * u * b + u * u * c;
            return (
              <g key={n} opacity={ko(t, at - 0.2, 0.3)}>
                <circle cx={x} cy={y} r="7" fill={C.white} />
                <T x={x} y={y + 30} s={18} f={MONO} c={C.line} anchor="middle" ls={2}>{n}</T>
                <path d={d} fill="none" stroke={C.pink} strokeWidth="2.2" opacity=".75" {...drawP(p)} />
                {u > 0 && u < 1 && <Diamond x={q(x, mx, ANT[0])} y={q(y, my, ANT[1])} s={0.22} />}
              </g>
            );
          })}
          <circle cx={ANT[0]} cy={ANT[1]} r={12 + 4 * Math.sin(t * 5)} fill={C.pink} filter="url(#softGlow)" opacity={ko(t, LEAD, 0.3)} />
          <circle cx={ANT[0]} cy={ANT[1]} r={30 + 30 * ((t * 1.2) % 1)} fill="none" stroke={C.pink} strokeWidth="2" opacity={(1 - ((t * 1.2) % 1)) * ko(t, LEAD, 0.3)} />
        </svg>
      </Cam>
      <HudSvg a={1 - k(t, TM.streets, 0.3)}>
        <Tag x={ANT[0] + 10} y={ANT[1] - 6} tx={ANT[0] + 160} ty={ANT[1] - 190} text="ANTWERP" a={ko(t, LEAD + 0.1, 0.35)} pink s={34} />
        <Panel x={1240} y={760} w={600} h={150} a={ko(t, TM.capital - 0.1, 0.3)}>
          <T x={1270} y={835} s={64} f={BIG} c={C.white} ls={3}>{typed("DIAMOND CAPITAL", t, TM.capital, 24)}</T>
          <T x={1272} y={880} s={26} c={C.line} ls={4}>{typed("OF THE WORLD", t, TM.world, 30)}</T>
        </Panel>
        <T x={120} y={985} s={20} f={MONO} c={C.line} ls={3} a={ko(t, TM.rough)}>{typed("ROUGH DIAMONDS → ANTWERP", t, TM.rough, 34)}</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── B · the fortress district (streets, cameras, guards, police) ───────── */
const STREETS: [string, number, number, number, number, number, number, number][] = [
  // name, x1, y1, x2, y2, label x, y, rot
  ["PELIKAANSTRAAT", 760, 120, 800, 980, 742, 560, 87],
  ["HOVENIERSSTRAAT", 560, 460, 1500, 560, 1060, 492, 6],
  ["SCHUPSTRAAT", 600, 650, 1420, 740, 1120, 690, 6],
  ["RIJFSTRAAT", 980, 300, 1040, 980, 1052, 900, 86],
  ["KIEVITPLEIN", 380, 820, 1700, 960, 1360, 916, 6],
  ["DE KEYSERLEI", 820, 260, 1800, 180, 1460, 207, -5],
];
const cross = (A: number[], Bx: number[]) => {
  const [, x1, y1, x2, y2] = A, [, x3, y3, x4, y4] = Bx;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  if (Math.abs(d) < 1e-6) return null;
  const u = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d, v = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d;
  return u >= -0.02 && u <= 1.02 && v >= -0.02 && v <= 1.02 ? [x1 + u * (x2 - x1), y1 + u * (y2 - y1)] : null;
};
const CORNERS = (() => {
  const L: [number, number][] = [];
  STREETS.forEach((s, i) => STREETS.forEach((q, j) => { if (j > i) { const p = cross(s as unknown as number[], q as unknown as number[]); if (p) L.push(p as [number, number]); } }));
  return L;
})();
const Shield: React.FC<{ x: number; y: number; s: number; a: number; col?: string }> = ({ x, y, s, a, col = C.white }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a}>
    <path d="M0 -22 L18 -15 V2 Q18 16 0 24 Q-18 16 -18 2 V-15 Z" fill={C.bg} stroke={col} strokeWidth="3" />
    <path d="M-8 0 L-2 7 L9 -7" stroke={col} strokeWidth="3" fill="none" />
  </g>
);
const Badge: React.FC<{ x: number; y: number; s: number; a: number }> = ({ x, y, s, a }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={a}>
    <path d={Array.from({ length: 12 }, (_, i) => { const r = i % 2 ? 11 : 24, an = (i / 12) * Math.PI * 2 - Math.PI / 2; return `${i ? "L" : "M"}${Math.cos(an) * r} ${Math.sin(an) * r}`; }).join(" ") + "Z"} fill={C.bg} stroke={C.amber} strokeWidth="3" />
    <circle r="6" fill={C.amber} />
  </g>
);
const District: ShotFC = ({ t, f }) => {
  const dIn = ko(t, SH.district, 0.9);
  return (
    <AbsoluteFill>
      <BlueBG cx={1000} cy={560} f={f} />
      <Cam f={f} keys={[[F(SH.district), 1000, 560, 1.35], [F(TM.fortress), 1000, 560, 1.0], [F(TM.middle) + 10, 960, 560, 1.12]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* blocks */}
          {[[420, 520, 300, 100], [880, 330, 80, 140], [1100, 300, 360, 160], [620, 560, 160, 70], [1080, 580, 300, 120], [430, 700, 300, 90], [1080, 780, 330, 110], [860, 800, 130, 90]].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill="rgba(184,194,255,.05)" stroke={C.line} strokeWidth="1.4" opacity={0.5 * ko(t, SH.district + 0.2 + i * 0.05, 0.4)} />
          ))}
          {/* the station */}
          <g opacity={ko(t, TM.station - 0.1, 0.35)}>
            <rect x={1500} y={240} width={250} height={150} fill="rgba(184,194,255,.08)" stroke={C.white} strokeWidth="2.5" />
            <path d="M1500 240 Q1625 160 1750 240" fill="none" stroke={C.white} strokeWidth="2.5" />
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={1520 + i * 52} y1={300} x2={1520 + i * 52} y2={390} stroke={C.line} strokeWidth="1.2" opacity=".6" />)}
            <T x={1625} y={430} s={22} c={C.white} anchor="middle" ls={3}>CENTRAL STATION</T>
          </g>
          {STREETS.map(([n, x1, y1, x2, y2, lx, ly, r], i) => (
            <g key={n}>
              <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={C.line} strokeWidth="16" opacity={0.12 * dIn} strokeLinecap="round" />
              <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={C.line} strokeWidth="2.5" {...drawP(ko(t, SH.district + i * 0.12, 0.8))} />
              <g transform={`rotate(${r} ${lx} ${ly})`}><T x={lx} y={ly} s={15} f={MONO} c={C.line} anchor="middle" ls={2} a={0.8 * ko(t, SH.district + 0.6 + i * 0.1)}>{n}</T></g>
            </g>
          ))}
          {/* the flow of gems along the streets */}
          {Array.from({ length: 26 }, (_, i) => {
            const s = STREETS[[1, 2, 3, 0, 5][i % 5]];
            const u = ((t - SH.district) * 0.09 + rnd(i * 3.3)) % 1;
            if (t < TM.few) return null;
            return <Diamond key={i} x={s[1] + (s[3] - s[1]) * u} y={s[2] + (s[4] - s[2]) * u} s={0.14} a={0.85 * Math.sin(u * Math.PI) * (1 - k(t, TM.cameras, 0.5) * 0.6)} />;
          })}
          {/* the fortress ring */}
          <rect x={360} y={120} width={1460} height={880} rx={30} fill="none" stroke={C.pink} strokeWidth="3" opacity={0.8 * ko(t, TM.fortress, 0.4)} {...(k(t, TM.fortress, 1) < 1 ? drawP(ko(t, TM.fortress, 1)) : { strokeDasharray: "18 10", strokeDashoffset: -t * 30 })} />
          {/* cameras on every corner */}
          {CORNERS.map(([x, y], i) => (
            <g key={i}>
              <CCTV x={x} y={y - 30} s={0.45} pan={Math.sin(t * 1.6 + i) * 35 + (i % 2 ? 180 : 0)} a={kb(t, TM.cameras + i * 0.07, 0.3)} />
            </g>
          ))}
          {/* private security: shields patrolling the streets */}
          {Array.from({ length: 6 }, (_, i) => {
            const s = STREETS[[1, 2, 0, 3, 1, 2][i]];
            const u = 0.15 + 0.7 * (0.5 + 0.5 * Math.sin((t - TM.priv) * 0.35 + i * 1.7));
            return <Shield key={i} x={s[1] + (s[3] - s[1]) * u} y={s[2] + (s[4] - s[2]) * u} s={0.9} a={kb(t, TM.priv + i * 0.08, 0.3)} />;
          })}
          {/* police */}
          {[[600, 470], [1260, 630], [900, 880], [1350, 520]].map(([x, y], i) => <Badge key={i} x={x} y={y} s={1} a={kb(t, TM.police + i * 0.1, 0.3)} />)}
        </svg>
      </Cam>
      <HudSvg>
        <Panel x={70} y={700} w={520} h={250} a={ko(t, TM.fortress - 0.1, 0.3)} title="A FORTRESS OF ITS OWN">
          {([["CAMERAS ON EVERY CORNER", TM.cameras], ["PRIVATE SECURITY FORCE", TM.priv], ["POLICE · EVERY FACE KNOWN", TM.police]] as [string, number][]).map(([l, at], i) => (
            <g key={l} opacity={ko(t, at, 0.25)}>
              <rect x={96} y={770 + i * 56} width={26} height={26} fill={C.pink} />
              <path d={`M${101} ${783 + i * 56} l7 7 l11 -14`} stroke={C.bg} strokeWidth="3.5" fill="none" />
              <T x={138} y={791 + i * 56} s={24} c={C.white} ls={1.5}>{l}</T>
            </g>
          ))}
        </Panel>
        <T x={1850} y={1000} s={18} f={MONO} c={C.line} anchor="end" ls={3} a={0.8 * ko(t, SH.district + 0.4)}>DIAMOND DISTRICT · ANTWERPEN · MAP 02</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── C · the Antwerp Diamond Center (3D): the sign, the offices, down to the vault ───────── */
const CENTER_KEYS: CamKey[] = [
  [SH.center, [-3.5, 1.7, 11.5], [0, 3.2, -5], 46],
  [TM.center + 0.6, [-1.2, 1.9, 9.6], [0, 4.0, -5], 42],
  [TM.offices, [0.6, 6.5, 12.5], [0, 9.0, -5], 44],
  [TM.dealers + 0.6, [1.4, 10.5, 12.5], [0, 10.5, -5], 46],
  [TM.two, [1.0, 0.4, 17.5], [0.2, -2.6, 0], 42],
  [TM.vault, [0.6, -5.4, 12.5], [0, -6.9, -2], 38],
  [SH.plan + 0.5, [0.2, -6.4, 9.6], [0, -7.0, -4], 34],
];
const DepthGauge: React.FC<{ t: number; at: number; out: number; depth: number }> = ({ t, at, out, depth }) => {
  const al = win(t, at, out, 0.3);
  if (al <= 0) return null;
  const x = 1760, y0 = 260, y1 = 820, Y = (m: number) => y0 + (m / 10) * (y1 - y0);
  return (
    <g opacity={al}>
      <path d={`M${x} ${y0} L${x} ${y1}`} stroke={C.line} strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${x - (i % 5 ? 8 : 16)} ${Y(i)} L${x} ${Y(i)}`} stroke={C.line} strokeWidth="1.6" />)}
      {([[0, "STREET"], [3, "LEVEL −1"], [7.5, "LEVEL −2 · VAULT"]] as [number, string][]).map(([m, l]) => (
        <T key={l} x={x - 26} y={Y(m) + 7} s={20} c={depth >= m - 0.3 ? C.white : C.dim} anchor="end" ls={1.5}>{l}</T>
      ))}
      <g transform={`translate(${x} ${Y(clamp(depth, 0, 10))})`}>
        <path d="M6 0 L22 -10 L22 10 Z" fill={C.pink} filter="url(#softGlow)" />
        <T x={28} y={8} s={22} c={C.pink} f={MONO}>{`-${depth.toFixed(1)} m`}</T>
      </g>
    </g>
  );
};
const Center: ShotFC = ({ t }) => {
  const depth = clamp(mixv(t, TM.two, TM.vault + 0.6, 0, 7.5), 0, 8);
  return (
    <AbsoluteFill>
      <Heist3D id="street" t={t} opt={{ keys: CENTER_KEYS, noCast: true, drift: 0.02 }} />
      <HudSvg>
        <Chip t={t} at={TM.middle} out={TM.offices - 0.2} big="ANTWERP DIAMOND CENTER" small="HOVENIERSSTRAAT · DIAMOND DISTRICT" smallAt={TM.center + 0.3} />
        <g opacity={win(t, TM.offices, TM.two - 0.3, 0.25)}>
          {(["TRADERS", "CUTTERS", "DEALERS"] as const).map((l, i) => {
            const at = [TM.traders, TM.cutters, TM.dealers][i];
            return <Tag key={l} x={700 + i * 260} y={560 + (i % 2) * 70} tx={560 + i * 330} ty={300} text={l} a={ko(t, at - 0.05, 0.25)} s={30} />;
          })}
          <Panel x={70} y={820} w={380} h={110} a={ko(t, TM.offices - 0.1, 0.25)}>
            <T x={100} y={895} s={60} f={BIG} c={C.white} ls={3}>OFFICES UPSTAIRS</T>
          </Panel>
        </g>
        <DepthGauge t={t} at={TM.two - 0.2} out={1e9} depth={depth} />
        <Tag x={975} y={480} tx={640} ty={330} text="THE VAULT · 2 FLOORS DOWN" a={ko(t, TM.vault, 0.3)} pink s={28} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── D · "Let's draw it": the box wall, one box, the door ───────── */
const GX = 300, GY = 250, CW = 40, CH = 50; // 21 x 9 boxes
const Plan: ShotFC = ({ t, f }) => {
  const nShown = Math.round(189 * easeOut(clamp((t - TM.behind) / (TM.safe + 0.4 - TM.behind))));
  const pick = 8 * 21 + 13; // the box we zoom on (row 8, col 13)
  const zoom = win(t, TM.each - 0.2, TM.reach - 0.2, 0.5);
  const stack = ko(t, TM.stacks - 0.2, 0.9);
  const letters = (i: number) => String.fromCharCode(65 + Math.floor(rnd(Math.floor(t * 9) + i * 13) * 26));
  const doorX = GX + 10.5 * CW, doorY = 860;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={540} f={f} />
      <Cam f={f} keys={[[F(SH.plan), 760, 520, 1.0], [F(TM.behind), 760, 500, 1.0], [F(TM.each), 900, 520, 1.0], [F(TM.reach), 760, 600, 0.95], [F(TM.stacks), doorX, doorY - 60, 1.25], [F(SH.layers) + 10, doorX, doorY - 60, 1.6]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          {/* the vault room outline (drawn by the pen) */}
          <path d={`M${GX - 40} ${GY - 60} H${GX + 21 * CW + 40} V${doorY - 120} H${doorX + 130} M${doorX - 130} ${doorY - 120} H${GX - 40} Z`} fill="none" stroke={C.white} strokeWidth="3" {...drawP(ko(t, SH.plan + 0.1, 1.1))} />
          <T x={GX - 40} y={GY - 78} s={20} f={MONO} c={C.line} ls={3} a={ko(t, TM.draw + 0.3)}>VAULT · LEVEL −2 · PLAN</T>
          {/* 189 boxes */}
          {Array.from({ length: 189 }, (_, i) => {
            if (i >= nShown) return null;
            const c = i % 21, r = Math.floor(i / 21), hit = i === pick;
            return <rect key={i} x={GX + c * CW + 3} y={GY + r * CH + 3} width={CW - 6} height={CH - 6} rx={2} fill={hit && zoom > 0 ? "rgba(255,61,154,.25)" : "rgba(184,194,255,.06)"} stroke={hit && zoom > 0 ? C.pink : C.line} strokeWidth={hit && zoom > 0 ? 2.5 : 1.3} />;
          })}
          {/* the door */}
          <g opacity={ko(t, TM.reach - 0.1, 0.35)}>
            <circle cx={doorX} cy={doorY} r={100} fill={C.bg} stroke={C.white} strokeWidth="4" filter="url(#softGlow)" />
            <circle cx={doorX} cy={doorY} r={72} fill="none" stroke={C.line} strokeWidth="2" />
            {[0, 60, 120].map((r) => <line key={r} x1={doorX - 40} y1={doorY} x2={doorX + 40} y2={doorY} stroke={C.white} strokeWidth="3" transform={`rotate(${r + t * 20} ${doorX} ${doorY})`} />)}
            <T x={doorX} y={doorY + 140} s={24} c={C.white} anchor="middle" ls={4}>THE DOOR</T>
          </g>
          {/* the security stacking up at the door: ten rings */}
          {Array.from({ length: 10 }, (_, i) => (
            <circle key={i} cx={doorX} cy={doorY} r={115 + i * 14} fill="none" stroke={i % 2 ? C.line : C.pink} strokeWidth="2" opacity={0.85 * clamp(stack * 10 - i)} strokeDasharray={i % 3 === 1 ? "6 6" : undefined} />
          ))}
        </svg>
      </Cam>
      <HudSvg>
        <Panel x={1240} y={200} w={600} h={180} a={win(t, TM.behind, TM.reach - 0.2)}>
          <T x={1270} y={330} s={140} f={BIG} c={C.white} glow>{num(nShown)}</T>
          <T x={1500} y={290} s={30} c={C.line} ls={4}>SAFE DEPOSIT</T>
          <T x={1500} y={330} s={30} c={C.line} ls={4}>BOXES</T>
        </Panel>
        {/* one box, big */}
        <g opacity={zoom} transform={`translate(${1240} ${430})`}>
          <rect x="0" y="0" width="600" height="380" fill="rgba(8,11,38,.9)" stroke={C.pink} strokeWidth="2" />
          <T x={20} y={34} s={20} f={MONO} c={C.pink} ls={3}>BOX 182 · DETAIL</T>
          <rect x="40" y="60" width="520" height="290" rx="6" fill="none" stroke={C.white} strokeWidth="3" />
          {/* key lock */}
          <g opacity={ko(t, TM.key - 0.1, 0.3)}>
            <circle cx="150" cy="190" r="22" fill="none" stroke={C.white} strokeWidth="3" />
            <rect x="142" y="205" width="16" height="44" fill="none" stroke={C.white} strokeWidth="3" />
            <T x={150} y={300} s={22} c={C.line} anchor="middle" ls={2}>KEY LOCK</T>
          </g>
          {/* three letter wheels */}
          <g opacity={ko(t, TM.three - 0.1, 0.3)}>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <rect x={280 + i * 84} y={150} width="70" height="90" rx="4" fill={C.bg} stroke={C.white} strokeWidth="3" />
                <T x={315 + i * 84} y={215} s={60} f={BIG} c={C.white} anchor="middle">{t < TM.combo + 0.6 + i * 0.25 ? letters(i) : "?"}</T>
              </g>
            ))}
            <T x={399} y={300} s={22} c={C.line} anchor="middle" ls={2}>3-LETTER COMBINATION</T>
          </g>
        </g>
        <Head x={960} y={1000} text="THE SECURITY STACKS UP HERE" t={t} at={TM.stacks - 0.1} s={60} />
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── E · the ten layers: the ring plan (left) + one drawing per layer (right) ───────── */
const cur = (t: number) => { let i = -1; LS.forEach((s, j) => { if (t >= s - 0.15) i = j; }); return i; };
const PXc = 1450, PYc = 600; // centre of the detail drawing
const LayerArt: React.FC<{ i: number; t: number; f: number; s0: number }> = ({ i, t, f, s0 }) => {
  const lt = t - s0;
  if (i === 0) {
    // a guarded building in a guarded district
    return (
      <g>
        {[-1, 0, 1].map((r) => <path key={r} d={`M${PXc - 330} ${PYc + r * 130} H${PXc + 330}`} stroke={C.line} strokeWidth="10" opacity=".12" />)}
        {[-1, 0, 1].map((c) => <path key={c} d={`M${PXc + c * 200} ${PYc - 230} V${PYc + 230}`} stroke={C.line} strokeWidth="10" opacity=".12" />)}
        <rect x={PXc - 80} y={PYc - 120} width="160" height="200" fill={C.bg} stroke={C.white} strokeWidth="3" {...drawP(ko(lt, 0.2, 0.8))} />
        {Array.from({ length: 12 }, (_, j) => <rect key={j} x={PXc - 62 + (j % 3) * 44} y={PYc - 104 + Math.floor(j / 3) * 44} width="30" height="28" fill="none" stroke={C.line} strokeWidth="1.5" opacity={ko(lt, 0.5 + j * 0.04)} />)}
        <rect x={PXc - 300} y={PYc - 220} width="600" height="440" rx="20" fill="none" stroke={C.pink} strokeWidth="3" strokeDasharray="14 10" strokeDashoffset={-t * 30} opacity={ko(lt, 1.2)} />
        {[0, 1, 2, 3].map((j) => {
          const u = (lt * 0.12 + j / 4) % 1, per = 2 * (600 + 440);
          let d = u * per, x = PXc - 300, y = PYc - 220;
          if (d < 600) x += d; else if ((d -= 600) < 440) { x += 600; y += d; } else if ((d -= 440) < 600) { x += 600 - d; y += 440; } else { y += 440 - (d - 600); }
          return <Walker key={j} x={x} y={y + 50} s={0.45} phase={lt * 9 + j} col={C.white} a={ko(lt, 1.4 + j * 0.1)} />;
        })}
      </g>
    );
  }
  if (i === 1) {
    return (
      <g>
        <rect x={PXc - 300} y={PYc - 200} width="600" height="400" fill="none" stroke={C.line} strokeWidth="2" opacity=".5" />
        <path d={`M${PXc - 300} ${PYc - 30} H${PXc + 300}`} stroke={C.line} strokeWidth="2" strokeDasharray="6 6" opacity=".5" />
        <T x={PXc - 285} y={PYc - 170} s={18} f={MONO} c={C.line} ls={2}>OUTSIDE</T>
        <T x={PXc - 285} y={PYc + 10} s={18} f={MONO} c={C.line} ls={2}>INSIDE</T>
        <CCTV x={PXc - 220} y={PYc - 120} s={0.7} pan={20 + Math.sin(lt * 1.3) * 25} a={kb(lt, 0.3, 0.3)} />
        <CCTV x={PXc + 220} y={PYc - 120} s={0.7} pan={20 + Math.sin(lt * 1.1 + 1) * 25} a={kb(lt, 0.5, 0.3)} flip />
        <CCTV x={PXc - 220} y={PYc + 70} s={0.7} pan={25 + Math.sin(lt * 1.5 + 2) * 25} a={kb(lt, 1.0, 0.3)} />
        <CCTV x={PXc + 220} y={PYc + 70} s={0.7} pan={25 + Math.sin(lt * 1.2 + 3) * 25} a={kb(lt, 1.2, 0.3)} flip />
      </g>
    );
  }
  if (i === 2) {
    const R = 190, cx = PXc, cy = PYc - 40;
    const spin = Math.sin(lt * 1.3) * 140 + lt * 25;
    const big = ko(t, TM.hundredM - 0.05, TM.codes + 0.3 - TM.hundredM);
    const val = Math.round(Math.pow(big, 3) * 100000000);
    const slots = k(t, TM.four - 0.1, 0.3);
    return (
      <g>
        <g opacity={1 - slots} transform={`translate(${-120 * slots} 0)`}>
          <circle cx={cx} cy={cy} r={R} fill={C.bg} stroke={C.white} strokeWidth="3" filter="url(#softGlow)" />
          <g transform={`rotate(${spin} ${cx} ${cy})`}>
            {Array.from({ length: 100 }, (_, j) => {
              const an = (j / 100) * Math.PI * 2 - Math.PI / 2, r2 = j % 10 === 0 ? R - 28 : R - 14;
              return <line key={j} x1={cx + Math.cos(an) * (R - 4)} y1={cy + Math.sin(an) * (R - 4)} x2={cx + Math.cos(an) * r2} y2={cy + Math.sin(an) * r2} stroke={C.line} strokeWidth={j % 10 === 0 ? 2.5 : 1.1} />;
            })}
            {Array.from({ length: 10 }, (_, j) => {
              const an = (j / 10) * Math.PI * 2 - Math.PI / 2;
              return <g key={j} transform={`translate(${cx + Math.cos(an) * (R - 52)} ${cy + Math.sin(an) * (R - 52)}) rotate(${(j / 10) * 360})`}><T x={0} y={9} s={24} f={BIG} c={C.white} anchor="middle">{String(j * 10)}</T></g>;
            })}
          </g>
          <circle cx={cx} cy={cy} r={40} fill={C.bg} stroke={C.white} strokeWidth="3" />
          <path d={`M${cx - 10} ${cy - R - 22} L${cx + 10} ${cy - R - 22} L${cx} ${cy - R - 2} Z`} fill={C.pink} />
        </g>
        <g opacity={slots * (1 - 0.6 * big)}>
          {Array.from({ length: 4 }, (_, j) => {
            const v = Math.floor(rnd(Math.floor(t * 12) * 7 + j) * 100);
            return (
              <g key={j} opacity={ko(t, TM.four + j * 0.15, 0.2)}>
                <rect x={PXc - 250 + j * 130} y={PYc - 150} width="110" height="110" fill={C.bg} stroke={C.line} strokeWidth="2.5" />
                <T x={PXc - 195 + j * 130} y={PYc - 63} s={78} f={BIG} c={C.white} anchor="middle">{String(v).padStart(2, "0")}</T>
              </g>
            );
          })}
          <T x={PXc} y={PYc + 10} s={24} f={MONO} c={C.line} anchor="middle" ls={3} a={ko(t, TM.zero)}>EACH FROM 00 TO 99</T>
        </g>
        <g opacity={big}>
          <T x={PXc} y={PYc + 170} s={120} f={BIG} c={C.white} anchor="middle" glow>{num(val)}</T>
          <T x={PXc} y={PYc + 220} s={28} c={C.pink} anchor="middle" ls={6}>POSSIBLE CODES</T>
          <T x={PXc} y={PYc + 262} s={20} f={MONO} c={C.line} anchor="middle" ls={2} a={ko(t, TM.codes)}>100 × 100 × 100 × 100</T>
        </g>
      </g>
    );
  }
  if (i === 3) {
    // the long two-part key slides together; the keyhole turns only when the code is right
    const join = ko(lt, 0.9, 0.8), turn = ko(lt, 3.0, 0.5);
    const keyD = "M0 -26 a26 26 0 1 0 0.1 0 Z M26 -8 H280 V8 H26";
    return (
      <g>
        <g transform={`translate(${PXc - 330 + 40 * (1 - join)} ${PYc - 60})`} opacity={ko(lt, 0.2, 0.3)}>
          <path d={keyD} fill="none" stroke={C.white} strokeWidth="3" />
          <circle cx="0" cy="0" r="10" fill="none" stroke={C.line} strokeWidth="2" />
        </g>
        <g transform={`translate(${PXc - 50 - 60 * (1 - join)} ${PYc - 60})`} opacity={ko(lt, 0.4, 0.3)}>
          <path d="M0 -8 H300 V8 H0 Z" fill="none" stroke={C.white} strokeWidth="3" />
          {[0, 1, 2, 3, 4].map((j) => <path key={j} d={`M${200 + j * 20} 8 v${12 + (j % 3) * 10} h12 v${-12 - (j % 3) * 10}`} fill="none" stroke={C.white} strokeWidth="3" />)}
        </g>
        <T x={PXc} y={PYc - 120} s={22} f={MONO} c={C.line} anchor="middle" ls={3} a={ko(lt, 0.4)}>{join > 0.95 ? "TWO PARTS · ONE KEY" : "PART A  +  PART B"}</T>
        <g transform={`translate(${PXc} ${PYc + 120})`} opacity={ko(lt, 1.8, 0.3)}>
          <circle r="80" fill={C.bg} stroke={C.white} strokeWidth="3" />
          <g transform={`rotate(${turn * 90})`}><circle cy="-14" r="14" fill="none" stroke={C.white} strokeWidth="3" /><rect x="-6" y="-2" width="12" height="36" fill="none" stroke={C.white} strokeWidth="3" /></g>
          <T x={130} y={-10} s={24} c={C.white} ls={2}>CODE ✓</T>
          <T x={130} y={26} s={24} c={turn > 0.5 ? C.green : C.line} ls={2}>{turn > 0.5 ? "KEY TURNS" : "KEY …"}</T>
        </g>
      </g>
    );
  }
  if (i === 4) {
    // the magnetic seal: door plate + wall plate, field lines; "break the field" -> the door moves, ALARM
    const brk = ko(t, TM.brk + 0.4, 0.6);
    const alarm = t > TM.alarm;
    const dx = 100 * brk;
    return (
      <g>
        <rect x={PXc - 320} y={PYc - 200} width="300" height="400" fill="rgba(184,194,255,.05)" stroke={C.line} strokeWidth="2" />
        <T x={PXc - 300} y={PYc - 170} s={18} f={MONO} c={C.line} ls={2}>WALL</T>
        <g transform={`translate(${dx} 0)`}>
          <rect x={PXc + 10} y={PYc - 200} width="300" height="400" fill="rgba(184,194,255,.05)" stroke={C.white} strokeWidth="2.5" />
          <T x={PXc + 290} y={PYc - 170} s={18} f={MONO} c={C.line} anchor="end" ls={2}>DOOR</T>
          <rect x={PXc + 14} y={PYc - 40} width="56" height="80" fill={C.bg} stroke={C.white} strokeWidth="3" />
          <T x={PXc + 42} y={PYc + 8} s={22} f={MONO} c={C.white} anchor="middle">S</T>
        </g>
        <rect x={PXc - 80} y={PYc - 40} width="56" height="80" fill={C.bg} stroke={C.white} strokeWidth="3" />
        <T x={PXc - 52} y={PYc + 8} s={22} f={MONO} c={C.white} anchor="middle">N</T>
        {[20, 45, 70].map((r, j) => (
          <g key={r} opacity={(1 - brk) * (0.45 + 0.55 * Math.abs(Math.sin(t * 4 - j)))}>
            <path d={`M${PXc - 52} ${PYc - 40} C${PXc - 52} ${PYc - 40 - r * 1.5} ${PXc + 42} ${PYc - 40 - r * 1.5} ${PXc + 42} ${PYc - 40}`} fill="none" stroke={C.pink} strokeWidth="2" />
            <path d={`M${PXc - 52} ${PYc + 40} C${PXc - 52} ${PYc + 40 + r * 1.5} ${PXc + 42} ${PYc + 40 + r * 1.5} ${PXc + 42} ${PYc + 40}`} fill="none" stroke={C.pink} strokeWidth="2" />
          </g>
        ))}
        <Tag x={PXc + 42} y={PYc - 45} tx={PXc + 150} ty={PYc - 260} text="ON THE DOOR" a={ko(t, TM.onDoor - 0.1, 0.25) * (1 - brk)} s={22} />
        <Tag x={PXc - 52} y={PYc - 45} tx={PXc - 150} ty={PYc - 260} text="ON THE WALL" a={ko(t, TM.onWall - 0.1, 0.25) * (1 - brk)} s={22} />
        {alarm && (
          <g opacity={0.6 + 0.4 * Math.sin(t * 18)}>
            <rect x={PXc - 200} y={PYc + 230} width="400" height="70" fill="rgba(255,61,154,.2)" stroke={C.pink} strokeWidth="3" />
            <T x={PXc} y={PYc + 282} s={52} f={BIG} c={C.pink} anchor="middle" ls={8} glow>ALARM</T>
          </g>
        )}
      </g>
    );
  }
  if (i === 5) {
    // seismograph: calm line, then a drill makes it spike
    const drill = lt > 1.6;
    const pts = Array.from({ length: 120 }, (_, j) => {
      const x = PXc - 320 + j * 5.4;
      const age = lt * 60 - j;
      const amp = drill && j > 50 ? 60 + 40 * Math.sin(j * 1.7 + f) : 4;
      return `${j ? "L" : "M"}${x} ${PYc - 20 + Math.sin(j * 1.3 + f * 0.4) * amp * (age > 0 ? 1 : 0) * clamp((lt - 0.2) * 2)}`;
    }).join(" ");
    return (
      <g>
        <rect x={PXc - 330} y={PYc - 170} width="660" height="300" fill="rgba(8,11,38,.6)" stroke={C.line} strokeWidth="2" />
        {[-120, -60, 0, 60].map((y) => <line key={y} x1={PXc - 330} x2={PXc + 330} y1={PYc - 20 + y} y2={PYc - 20 + y} stroke={C.line} opacity=".12" />)}
        <path d={pts} fill="none" stroke={drill ? C.pink : C.white} strokeWidth="2.5" filter="url(#softGlow)" />
        <g opacity={ko(lt, 1.4, 0.3)} transform={`translate(${PXc + 220} ${PYc + 220}) rotate(${-30})`}>
          <rect x="-60" y="-26" width="100" height="52" rx="8" fill={C.bg} stroke={C.white} strokeWidth="3" />
          <path d={`M40 0 H${100 + Math.sin(f * 2) * 4}`} stroke={C.white} strokeWidth="6" />
          <path d="M-40 26 V60 H0 V26" fill="none" stroke={C.white} strokeWidth="3" />
        </g>
        <T x={PXc - 320} y={PYc + 220} s={24} c={drill ? C.pink : C.line} ls={3} a={ko(lt, 0.6)}>{drill ? "DRILLING DETECTED" : "LISTENING…"}</T>
      </g>
    );
  }
  if (i === 6) {
    const wx = PXc - 260 + ((lt * 90) % 520);
    return (
      <g>
        <path d={`M${PXc - 330} ${PYc + 230} H${PXc + 330}`} stroke={C.line} strokeWidth="2" />
        <IRSensor x={PXc} y={PYc - 210} s={0.75} cone={ko(lt, 0.3, 0.4)} t={t} />
        <g opacity={ko(lt, 0.9, 0.3)}>
          <circle cx={wx} cy={PYc + 120} r={70} fill="rgba(255,61,154,.25)" filter="url(#softGlow)" />
          <Walker x={wx} y={PYc + 230} s={1.2} phase={lt * 9} col={C.pink} />
          <T x={wx} y={PYc + 30} s={20} f={MONO} c={C.pink} anchor="middle" ls={2}>37°C · MOVING</T>
        </g>
      </g>
    );
  }
  if (i === 7) {
    const sw = (lt * 120) % 360;
    return (
      <g>
        {[80, 160, 240].map((r) => <circle key={r} cx={PXc} cy={PYc} r={r} fill="none" stroke={C.line} strokeWidth="1.5" opacity=".4" />)}
        <path d={`M${PXc - 250} ${PYc} H${PXc + 250} M${PXc} ${PYc - 250} V${PYc + 250}`} stroke={C.line} strokeWidth="1" opacity=".25" />
        <g transform={`rotate(${sw} ${PXc} ${PYc})`}>
          <path d={`M${PXc} ${PYc} L${PXc + 240} ${PYc} A240 240 0 0 0 ${PXc + 240 * Math.cos(-0.5)} ${PYc + 240 * Math.sin(-0.5)} Z`} fill="rgba(255,61,154,.22)" />
          <line x1={PXc} y1={PYc} x2={PXc + 240} y2={PYc} stroke={C.pink} strokeWidth="3" filter="url(#softGlow)" />
        </g>
        {[[120, -80], [-140, 60], [60, 150]].map(([x, y], j) => {
          const an = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, d = (sw - an + 360) % 360;
          return <circle key={j} cx={PXc + x} cy={PYc + y} r="10" fill={C.pink} opacity={Math.max(0, 1 - d / 160) * ko(lt, 0.5)} />;
        })}
        <T x={PXc} y={PYc + 300} s={22} f={MONO} c={C.line} anchor="middle" ls={3}>DOPPLER · ANY MOVEMENT</T>
      </g>
    );
  }
  if (i === 8) {
    const on = t > TM.lights + 0.5;
    const rep = t > TM.reports;
    return (
      <g>
        <rect x={PXc - 300} y={PYc - 200} width="600" height="400" fill={on ? "rgba(255,232,160,.18)" : "rgba(0,0,0,.35)"} stroke={C.line} strokeWidth="2" />
        <T x={PXc - 285} y={PYc - 170} s={18} f={MONO} c={C.line} ls={2}>{on ? "VAULT · LIGHTS ON" : "VAULT · DARK"}</T>
        <g transform={`translate(${PXc} ${PYc - 90})`}>
          <circle r="40" fill={on ? "rgba(255,232,160,.8)" : C.bg} stroke={C.white} strokeWidth="3" filter={on ? "url(#softGlow)" : undefined} />
          <path d="M-18 38 H18 V60 H-18 Z" fill={C.bg} stroke={C.white} strokeWidth="3" />
          {on && Array.from({ length: 8 }, (_, j) => <line key={j} x1={Math.cos(j * 0.785) * 56} y1={Math.sin(j * 0.785) * 56} x2={Math.cos(j * 0.785) * 80} y2={Math.sin(j * 0.785) * 80} stroke={C.amber} strokeWidth="3" />)}
        </g>
        <g transform={`translate(${PXc + 220} ${PYc + 120})`}>
          <ellipse rx="44" ry="26" fill={C.bg} stroke={C.white} strokeWidth="3" />
          <circle r="14" fill={rep ? C.pink : C.line} filter={rep ? "url(#softGlow)" : undefined} />
          <T x={0} y={60} s={18} f={MONO} c={C.line} anchor="middle" ls={2}>LIGHT SENSOR</T>
        </g>
        {rep && <T x={PXc - 260} y={PYc + 150} s={44} f={BIG} c={C.pink} ls={5} glow>REPORTED</T>}
      </g>
    );
  }
  // i === 9: the inner steel gate slams down
  const down = ko(lt, 0.4, 0.5);
  return (
    <g>
      <rect x={PXc - 260} y={PYc - 220} width="520" height="440" fill="none" stroke={C.line} strokeWidth="2" />
      <g transform={`translate(0 ${-400 * (1 - down)})`}>
        {Array.from({ length: 11 }, (_, j) => <rect key={j} x={PXc - 240 + j * 46} y={PYc - 220} width="12" height="440" fill={C.bg} stroke={C.white} strokeWidth="2.5" />)}
        <rect x={PXc - 250} y={PYc - 20} width="500" height="16" fill={C.bg} stroke={C.white} strokeWidth="2.5" />
      </g>
      <g transform={`translate(${PXc} ${PYc + 40})`} opacity={ko(lt, 1.0, 0.3)}>
        <path d="M-22 -10 V-34 A22 22 0 0 1 22 -34 V-10" fill="none" stroke={C.pink} strokeWidth="6" />
        <rect x="-34" y="-12" width="68" height="56" rx="6" fill={C.bg} stroke={C.pink} strokeWidth="4" />
      </g>
      <T x={PXc} y={PYc + 290} s={26} c={C.pink} anchor="middle" ls={5} a={ko(lt, 1.2)}>LOCKED FOR THE DAY</T>
    </g>
  );
};
const Layers: ShotFC = ({ t, f }) => {
  const c = cur(t);
  return (
    <AbsoluteFill>
      <BlueBG cx={560} cy={560} f={f} />
      <HudSvg>
        <RingPlan cx={560} cy={570} sc={0.94} t={t} f={f} show={(i) => ko(t, LS[i] - 0.1, 0.6)} hot={(i) => (i === c ? ko(t, LS[i] - 0.1, 0.3) : 0)} labels={1} />
        {c >= 0 && LS.map((s0, i) => {
          const e0 = i < 9 ? LS[i + 1] - 0.15 : SH.paper + 1;
          const al = win(t, s0 - 0.15, e0, 0.25);
          if (al <= 0) return null;
          return (
            <g key={i} opacity={al}>
              <Panel x={1060} y={150} w={790} h={880} />
              <T x={1090} y={250} s={110} f={BIG} c={C.pink} glow>{String(i + 1).padStart(2, "0")}</T>
              <T x={1220} y={212} s={22} f={MONO} c={C.line} ls={4}>LAYER</T>
              <T x={1220} y={250} s={40} f={BIG} c={C.white} ls={3}>{typed(LAYERS[i], t, s0 + 0.15, 30)}</T>
              <path d="M1090 280 H1820" stroke={C.line} strokeWidth="1.5" opacity=".4" />
              <LayerArt i={i} t={t} f={f} s0={s0} />
            </g>
          );
        })}
        {/* counter */}
        <T x={560} y={1030} s={22} f={MONO} c={C.line} anchor="middle" ls={4}>{`LAYERS DRAWN ${String(c + 1).padStart(2, "0")} / 10`}</T>
      </HudSvg>
    </AbsoluteFill>
  );
};

/* ───────── F · on paper nobody gets in — but somebody walks through it every day ───────── */
const Paper: ShotFC = ({ t, f }) => {
  const u = clamp((t - TM.somebody + 0.1) / (W.END - 0.9 - TM.somebody));
  const wx = 380 + u * 580;
  const passed = (i: number) => wx > 960 - (470 - i * 41) * 0.8;
  return (
    <AbsoluteFill>
      <BlueBG cx={960} cy={560} f={f} />
      <Cam f={f} keys={[[F(SH.paper), 960, 560, 0.9], [F(TM.weak), 960, 560, 0.95], [F(TM.somebody), 800, 600, 1.1], [F(W.END), 900, 600, 1.18]]}>
        <svg width={1920} height={1080}>
          <BlueDefs />
          <RingPlan cx={960} cy={600} sc={0.8} t={t} f={f} show={() => 1} hot={(i) => (t > TM.somebody && passed(i) ? 0.9 : 0)} labels={1} />
          {t > TM.somebody - 0.2 && (
            <g>
              {Array.from({ length: Math.floor(u * 16) }, (_, j) => <ellipse key={j} cx={380 + j * 36} cy={600 + (j % 2 ? 14 : -14)} rx="9" ry="5" fill={C.pink} opacity={0.6} />)}
              <Walker x={wx} y={640} s={0.9} phase={t * 9} col={C.pink} />
            </g>
          )}
        </svg>
      </Cam>
      <HudSvg>
        <Stamp x={960} y={160} text="ON PAPER: NOBODY GETS IN" t={t} at={TM.nobody} s={64} rot={-4} out={TM.weak - 0.2} />
        <Head x={960} y={170} text="ONE WEAKNESS" t={t} at={TM.weak - 0.1} s={92} pink out={TM.somebody + 0.2} />
        <Head x={960} y={170} text="PEOPLE · EVERY DAY" t={t} at={TM.somebody + 0.3} s={84} />
      </HudSvg>
    </AbsoluteFill>
  );
};

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={1} title="THE MOST GUARDED STREET" sub="ANTWERP · THE DIAMOND DISTRICT" />;
export const S1_SHOTS: [number, ShotFC][] = [[0, Card], [SH.globe, Globe], [SH.district, District], [SH.center, Center], [SH.plan, Plan], [SH.layers, Layers], [SH.paper, Paper]];
export const S1: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section shots={S1_SHOTS} frames={S1_FRAMES} t0={t0} ch={1} title="THE MOST GUARDED STREET" />;
export const S1_LOOK = [1.6, 5.0, 9.0, 14.5, 18.0, 21.5, 25.0, 28.5, 31.5, 36.5, 40.0, 43.5, 47.5, 51.0, 56.0, 60.5, 63.5, 68.5, 73.0, 76.5, 80.0, 84.5, 88.5, 92.0, 95.5, 99.5, 103.0, 107.0];
export const S1_TM = TM;
export const S1_LS = LS;
export const S1_SH = SH;
