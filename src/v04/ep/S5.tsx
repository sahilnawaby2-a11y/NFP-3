// Toonprint · 002 · chapter 5 · THE INSURANCE MAN — the bridge is gone (3D); the stack of policies, the $800,000 one
// that was worthless; the agent who kept the premiums (grand larceny); Coatsworth's claim (car $450, contents $364.40,
// Tubby included); the wreck sold as scrap for the war, the salvage in the red.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CamKey } from "../../v03/h3d/kit";
import { W, PLAN } from "./plan";
import {
  BIG, BlueBG, BlueDefs, C, ChapterCard, HudSvg, MONO, NameCard, Section2, ShotFC, Stamp, T,
  clamp, drawP, easeOut, k, ko, num, shot3D, typed, win,
} from "./tp";

const Wt = W[5];
const a = Wt.at;
const P = Object.fromEntries(PLAN[5].map((s) => [s.id, s.at]));
export const S5_FRAMES = Math.round(Wt.END * 30);
const K = (t: number, p: [number, number, number], q: [number, number, number], fov: number): CamKey => [t, p, q, fov];
const ABS = { position: "absolute" as const, left: 0, top: 0 };
const Bg: React.FC<{ f: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ f, cx = 960, cy = 540, children }) => (
  <AbsoluteFill>
    <BlueBG cx={cx} cy={cy} f={f} />
    <svg width={1920} height={1080} style={ABS}>
      <BlueDefs />
      {children}
    </svg>
  </AbsoluteFill>
);
const PAPER = "#f1ece0", INK = "#1b1f3a";

const Card: ShotFC = ({ t, f }) => <ChapterCard t={t} f={f} n={5} title="THE INSURANCE MAN" sub="WHO PAYS FOR A BRIDGE THAT FELL?" />;

/* ───────── 3D: what was left ───────── */
const Gone = shot3D((t) => 40 + (t - P.gone), {
  cue: { tw0: 0, twA: 0.55, twGrow: 0, fall: 6 }, drift: 0, shake: 0.0015,
  keys: [K(40, [820, 150, -640], [0, 40, 0], 34), K(44, [740, 126, -560], [0, 38, 0], 34)],
}, ({ t }) => (
  <HudSvg>
    <T x={960} y={170} s={64} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, a(0, "gone") - 0.2)} glow>THE BRIDGE WAS GONE</T>
    <Stamp x={960} y={900} text="WHO PAYS?" t={t} at={a(0, "pay") - 0.1} s={96} rot={-5} />
  </HudSvg>
));

/* ───────── 2D: the policies ───────── */
const Policy: React.FC<{ x: number; y: number; rot: number; amt?: string; a?: number }> = ({ x, y, rot, amt, a: op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    <rect x={-170} y={-220} width={340} height={440} fill={PAPER} stroke={INK} strokeWidth="3" />
    <rect x={-150} y={-200} width={300} height={400} fill="none" stroke={INK} strokeWidth="1.5" opacity={0.4} />
    <T x={0} y={-150} s={30} f={BIG} c={INK} anchor="middle" ls={3}>INSURANCE POLICY</T>
    <T x={0} y={-118} s={14} f={MONO} c={INK} anchor="middle" ls={2}>TACOMA NARROWS BRIDGE</T>
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-130} y={-80 + i * 26} width={260 - (i % 3) * 50} height={7} fill={INK} opacity={0.18} />)}
    {amt && <T x={0} y={150} s={58} f={BIG} c={INK} anchor="middle" ls={3}>{amt}</T>}
  </g>
);
const Stack: ShotFC = ({ t, f }) => {
  const t0 = P.stack, tPaid = a(1, "paid"), tOne = a(2, "one"), tAmt = a(2, "800"), tW = a(2, "worthless");
  const n = 7;
  const pull = easeOut(k(t, tOne - 0.1, 0.6));
  return (
    <Bg f={f}>
      <T x={960} y={160} s={34} f={MONO} c={C.line} anchor="middle" ls={8} a={ko(t, a(1, "insured") - 0.1)}>THE STATE HAD INSURED IT</T>
      {Array.from({ length: n }, (_, i) => {
        const p = ko(t, t0 + 0.2 + i * 0.09, 0.3);
        const hero = i === 4;
        const fan = (i - (n - 1) / 2);
        const x = 960 + fan * 150 + (hero ? -fan * 150 + 0 : 0) * pull, y = 600 - Math.abs(fan) * 6 - (hero ? 40 * pull : 0);
        const sc = hero ? 1 + 0.25 * pull : 1 - 0.25 * pull;
        const op = hero ? 1 : 1 - 0.55 * pull;
        return (
          <g key={i} transform={`translate(${x} ${y + 40 * (1 - p)}) scale(${sc})`} opacity={p * op}>
            <Policy x={0} y={0} rot={fan * 4 * (hero ? 1 - pull : 1)} amt={hero && t > tAmt - 0.15 ? "$800,000" : undefined} />
            {!hero && (
              <g opacity={ko(t, tPaid - 0.1 + i * 0.07, 0.2)} transform={`rotate(${-8 + i * 3})`}>
                <rect x={-90} y={40} width={180} height={64} rx={6} fill="none" stroke="#1f9e62" strokeWidth="5" />
                <T x={0} y={88} s={44} f={BIG} c="#1f9e62" anchor="middle" ls={4}>PAID ✓</T>
              </g>
            )}
          </g>
        );
      })}
      <Stamp x={960} y={640} text="WORTHLESS" t={t} at={tW - 0.05} s={110} rot={-10} />
    </Bg>
  );
};

/* ───────── 2D: the agent (a generic toon stand-in, no face of the real man) ───────── */
const Agent: React.FC<{ x: number; y: number; s?: number; smug: number; t: number }> = ({ x, y, s = 1, smug, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 3}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-110 360 Q-120 150 0 140 Q120 150 110 360 Z" fill="#2c3554" stroke={C.white} strokeWidth="5" />
    <path d="M-30 150 L0 210 L30 150" fill="#eef0f6" stroke={C.white} strokeWidth="4" />
    <path d="M0 175 L-12 196 L0 290 L12 196 Z" fill={C.pink} />
    <circle cx={0} cy={60} r={78} fill="#f2dcc6" stroke={C.white} strokeWidth="5" />
    <path d="M-120 0 Q0 -24 120 0" stroke={C.white} strokeWidth="5" fill="#2c3554" />
    <path d="M-72 -2 Q-70 -90 0 -96 Q70 -90 72 -2 Z" fill="#2c3554" stroke={C.white} strokeWidth="5" />
    <rect x={-72} y={-28} width={144} height={18} fill={C.pink} />
    <circle cx={-26} cy={50} r={7} fill={INK} />
    <circle cx={26} cy={50} r={7} fill={INK} />
    <path d={smug > 0.5 ? "M-30 92 Q10 112 36 84" : "M-24 96 H24"} stroke={INK} strokeWidth="5" fill="none" />
    <path d={`M-28 ${38 - 6 * smug} L-14 ${40 - 2 * smug} M14 ${40 - 2 * smug} L30 ${36 - 8 * smug}`} stroke={INK} strokeWidth="4" />
  </g>
);
const AgentShot: ShotFC = ({ t, f }) => {
  const tName = a(3, "Hallett"), tPrem = a(3, "premiums"), tThink = a(4, "thought"), tCh = a(5, "charged"), tLar = a(5, "larceny");
  const flow = k(t, tPrem - 0.3, 0.3);
  const bub = ko(t, tThink - 0.2, 0.35) * (1 - k(t, tCh - 0.2, 0.3));
  return (
    <Bg f={f}>
      {/* the state's office and the insurance company */}
      <g opacity={ko(t, P.agent + 0.1)}>
        <rect x={1420} y={300} width={360} height={200} fill="rgba(8,11,38,.8)" stroke={C.line} strokeWidth="2.5" />
        <T x={1600} y={390} s={40} f={BIG} c={C.white} anchor="middle" ls={3}>STATE OF</T>
        <T x={1600} y={440} s={40} f={BIG} c={C.white} anchor="middle" ls={3}>WASHINGTON</T>
        <rect x={1420} y={700} width={360} height={200} fill="rgba(8,11,38,.8)" stroke={C.line} strokeWidth="2.5" strokeDasharray="12 8" />
        <T x={1600} y={810} s={40} f={BIG} c={C.line} anchor="middle" ls={3}>INSURANCE CO.</T>
        <path d="M1600 500 V700" stroke={C.line} strokeWidth="3" strokeDasharray="10 8" opacity={1 - 0.7 * flow} />
        {flow > 0 && <path d="M1570 570 l60 60 m0 -60 l-60 60" stroke={C.pink} strokeWidth="7" />}
      </g>
      {/* the premiums go into his pocket instead */}
      <g opacity={flow}>
        <path d="M1420 420 C1100 420 900 520 760 640" stroke={C.amber} strokeWidth="3" fill="none" strokeDasharray="10 8" />
        {Array.from({ length: 6 }, (_, i) => {
          const u = (((t - tPrem) * 0.55 + i / 6) % 1 + 1) % 1;
          const x = (1 - u) ** 3 * 1420 + 3 * (1 - u) ** 2 * u * 1100 + 3 * (1 - u) * u * u * 900 + u ** 3 * 760;
          const y = (1 - u) ** 3 * 420 + 3 * (1 - u) ** 2 * u * 420 + 3 * (1 - u) * u * u * 520 + u ** 3 * 640;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${u * 40 - 20})`} opacity={1 - Math.max(0, u - 0.85) * 6}>
              <rect x={-34} y={-18} width={68} height={36} rx={4} fill="#d9f2df" stroke="#1f9e62" strokeWidth="3" />
              <T x={0} y={9} s={24} f={BIG} c="#1f9e62" anchor="middle">$</T>
            </g>
          );
        })}
        <T x={1060} y={400} s={30} f={MONO} c={C.amber} anchor="middle" ls={4}>THE PREMIUMS</T>
      </g>
      <Agent x={600} y={480} s={1.15} smug={ko(t, tPrem, 0.3)} t={t} />
      {/* his bet: a brand-new bridge never falls */}
      <g opacity={bub}>
        {[[760, 360, 14], [800, 320, 20]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="rgba(8,11,38,.9)" stroke={C.white} strokeWidth="3" />)}
        <ellipse cx={1000} cy={230} rx={230} ry={120} fill="rgba(8,11,38,.94)" stroke={C.white} strokeWidth="3" />
        <path d="M820 260 H1180 M870 260 V170 M1130 260 V170 M870 172 Q1000 260 1130 172" stroke={C.white} strokeWidth="4" fill="none" />
        <T x={1000} y={310} s={30} f={BIG} c={C.pink} anchor="middle" ls={3}>IT'LL NEVER FALL</T>
      </g>
      <g opacity={ko(t, tCh - 0.2, 0.3)} transform="translate(1000 160) rotate(-3)">
        <rect x={0} y={0} width={360} height={220} fill={PAPER} stroke={INK} strokeWidth="3" />
        <T x={24} y={52} s={34} f={BIG} c={INK} ls={3}>CHARGE SHEET</T>
        {Array.from({ length: 4 }, (_, i) => <rect key={i} x={24} y={84 + i * 28} width={300 - (i % 2) * 70} height={8} fill={INK} opacity={0.2} />)}
      </g>
      <NameCard x={90} y={980} t={t} at={tName - 0.15} out={1e9} name="HALLETT FRENCH" role="INSURANCE AGENT · KEPT THE PREMIUMS" pink />
      <Stamp x={1180} y={330} text="GRAND LARCENY" t={t} at={tLar - 0.1} s={62} rot={-6} />
    </Bg>
  );
};

/* ───────── 2D: Coatsworth's claim ───────── */
const Claim: ShotFC = ({ t, f }) => {
  const t0 = P.claim, tCar = a(7, "car"), tCon = a(8, "contents"), tTub = a(8, "Tubby");
  const rows: [number, string, string, number, boolean?][] = [
    [tCar - 0.1, "AUTOMOBILE", "$450.00", 450],
    [tCon - 0.1, "CAR'S CONTENTS", "$364.40", 364.4],
    [tTub - 0.15, "  INCL. TUBBY (DOG)", "", 0, true],
  ];
  const pr = ko(t, t0 + 0.1, 0.6);
  const H = 160 + 90 * rows.filter((r) => t > r[0]).length + (t > tTub + 0.6 ? 120 : 0);
  const total = rows.reduce((s, r) => s + (t > r[0] + 0.3 ? r[3] : 0), 0);
  return (
    <Bg f={f}>
      <g opacity={pr} transform={`translate(600 ${130 - 20 * (1 - pr)}) scale(1.2)`}>
        <rect x={0} y={0} width={600} height={Math.max(220, H)} fill={PAPER} />
        <path d={`M0 ${Math.max(220, H)} ${Array.from({ length: 21 }, (_, i) => `L${i * 30} ${Math.max(220, H) + (i % 2 ? 12 : 0)}`).join(" ")}`} fill={PAPER} />
        <T x={300} y={64} s={46} f={BIG} c={INK} anchor="middle" ls={5}>INSURANCE CLAIM</T>
        <T x={300} y={102} s={20} f={MONO} c={INK} anchor="middle" ls={3}>{typed("CLAIMANT: L. COATSWORTH", t, t0 + 0.4, 40)}</T>
        <path d="M30 128 H570" stroke={INK} strokeWidth="2" strokeDasharray="6 6" />
        {rows.map(([at, l, r, , sub], i) => (
          <g key={l} opacity={ko(t, at, 0.2)}>
            <T x={40} y={200 + i * 90} s={sub ? 26 : 34} f={sub ? MONO : BIG} c={sub ? C.pink : INK} ls={3}>{l}</T>
            {r && <T x={560} y={200 + i * 90} s={40} f={BIG} c={INK} anchor="end" ls={3}>{typed(r, t, at + 0.2, 20)}</T>}
            {sub && (
              <g transform={`translate(440 ${188 + i * 90})`}>
                {[[0, 0, 16], [-20, -22, 8], [-6, -30, 8], [10, -30, 8], [24, -22, 8]].map(([x, y, rr], j) => <circle key={j} cx={x} cy={y} r={rr} fill={C.pink} />)}
              </g>
            )}
          </g>
        ))}
        {t > tTub + 0.6 && (
          <g opacity={ko(t, tTub + 0.6, 0.3)}>
            <path d={`M30 ${H - 90} H570`} stroke={INK} strokeWidth="3" />
            <T x={40} y={H - 30} s={40} f={BIG} c={INK} ls={4}>TOTAL</T>
            <T x={560} y={H - 30} s={52} f={BIG} c={INK} anchor="end" ls={3}>{`$${total.toFixed(2)}`}</T>
          </g>
        )}
      </g>
      <T x={300} y={540} s={30} f={MONO} c={C.line} anchor="middle" ls={4} a={ko(t, a(6, "claim") - 0.1)}>HE SENT IN A CLAIM, TOO</T>
    </Bg>
  );
};

/* ───────── 2D: the wreck — scrap for the war, the salvage in the red ───────── */
const Scrap: ShotFC = ({ t, f }) => {
  const t0 = P.scrap, tSt = a(10, "steel"), tWar = a(10, "war"), tCost = a(11, "cost"), tEarn = a(11, "earned");
  const cost = 1, earn = 0.62;
  const bars = ko(t, tCost - 0.2, 0.8);
  return (
    <Bg f={f}>
      <T x={960} y={170} s={64} f={BIG} c={C.white} anchor="middle" ls={5} a={ko(t, t0 + 0.1)} glow>AND THE WRECK ITSELF?</T>
      {/* cable coils and tower steel → scrap → the war */}
      <g opacity={ko(t, tSt - 0.2, 0.4)}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${260 + i * 130} 520)`}>
            {[0, 1, 2, 3].map((j) => <ellipse key={j} cx={0} cy={0} rx={56 - j * 10} ry={30 - j * 5} fill="none" stroke={C.white} strokeWidth="5" />)}
          </g>
        ))}
        {[0, 1, 2].map((i) => <path key={i} d={`M200 ${620 + i * 34} H600 M200 ${640 + i * 34} H600`} stroke={C.line} strokeWidth="6" />)}
        <T x={400} y={770} s={26} f={MONO} c={C.line} anchor="middle" ls={4}>CABLES · TOWERS</T>
        <path d="M640 580 H860" stroke={C.pink} strokeWidth="6" {...drawP(ko(t, a(10, "sold") - 0.1, 0.5))} />
        <path d="M836 560 l26 20 l-26 20" stroke={C.pink} strokeWidth="6" fill="none" opacity={ko(t, a(10, "sold") + 0.3)} />
        <T x={750} y={540} s={34} f={BIG} c={C.pink} anchor="middle" ls={4} a={ko(t, a(10, "scrap") - 0.1)}>SCRAP</T>
        <T x={750} y={640} s={34} f={BIG} c={C.white} anchor="middle" ls={4} a={ko(t, tWar - 0.1)}>FOR THE WAR</T>
      </g>
      {/* the ledger */}
      <g opacity={ko(t, tCost - 0.3, 0.3)} transform="translate(1040 330)">
        <rect x={0} y={0} width={720} height={520} fill="rgba(8,11,38,.86)" stroke={C.line} strokeWidth="2" />
        <T x={30} y={56} s={26} f={MONO} c={C.line} ls={4}>SALVAGE · THE STATE'S LEDGER</T>
        <rect x={60} y={420 - 300 * cost * bars} width={220} height={300 * cost * bars} fill="rgba(255,61,154,.5)" stroke={C.pink} strokeWidth="3" />
        <rect x={420} y={420 - 300 * earn * bars * ko(t, tEarn - 0.3, 0.5)} width={220} height={300 * earn * bars * ko(t, tEarn - 0.3, 0.5)} fill="rgba(93,255,168,.3)" stroke={C.green} strokeWidth="3" />
        <T x={170} y={470} s={40} f={BIG} c={C.pink} anchor="middle" ls={4}>COST</T>
        <T x={530} y={470} s={40} f={BIG} c={C.green} anchor="middle" ls={4}>EARNED</T>
      </g>
      <Stamp x={1400} y={940} text="IN THE RED" t={t} at={tEarn - 0.05} s={74} rot={-5} />
    </Bg>
  );
};

const COMPS: Record<string, ShotFC> = { card: Card, gone: Gone, stack: Stack, agent: AgentShot, claim: Claim, scrap: Scrap };
export const S5: React.FC<{ t0?: number }> = ({ t0 = 0 }) => <Section2 n={5} comps={COMPS} frames={S5_FRAMES} t0={t0} title="THE INSURANCE MAN" />;
export const S5_LOOK = [
  1.6, a(0, "pay") + 0.4, a(1, "paid") + 0.6, a(2, "800") + 0.5, a(2, "worthless") + 0.4, a(3, "Hallett") + 0.5, a(3, "premiums") + 0.8, a(4, "never") + 0.2,
  a(5, "larceny") + 0.4, a(7, "450") + 0.6, a(8, "Tubby") + 0.4, Wt.at(9) - 0.5, a(10, "war") + 0.3, a(11, "earned") + 0.5,
];
void clamp; void num; void win;
