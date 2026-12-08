import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile, useCurrentFrame } from "remotion";
import { FONT_NUM, FONT_TEXT } from "../fonts";
import { Body, Head, ManSil, OL } from "./chars";
import { Fire, Scarf, Sky } from "./sets";
import { Cam, Fog, Motes, Stage, Vignette, k, lerp } from "./fx";
import { FPS, H, W } from "./timing";

// ───────── intro: the real photo, «based on a true story» ─────────

/** film grain + scratches, a fresh pattern every 2 frames */
const Grain: React.FC<{ o?: number }> = ({ o = 0.22 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "overlay", opacity: o }}>
      <filter id={`gr${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#gr${seed})`} />
      {random(`sc${seed}`) > 0.6 && <rect x={random(`sx${seed}`) * W} y={0} width={2} height={H} fill="#fff" opacity={0.5} />}
    </svg>
  );
};

export const RealIntro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // flicker like an old projector, a hard glitch in the first frames and one more on the cut-out
  const flick = 0.86 + 0.14 * random(`fl${f}`);
  const glitch = f < 5 || (f > dur - 10 && f < dur - 6) ? 1 : 0;
  const shift = glitch ? (random(`g${f}`) - 0.5) * 60 : 0;
  const push = lerp(1.0, 1.1, f / dur);
  const t1 = k(f, 4, 16);
  const t2 = k(f, 12, 26);
  const red = 0.25 + 0.15 * Math.sin(f / 3);
  const img = staticFile("v01/real.jpg");
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {/* blurred fill behind */}
      <Img src={img} style={{ position: "absolute", left: -420, top: 0, width: 1920, height: 1920, objectFit: "cover", filter: "grayscale(1) blur(40px) brightness(0.35)" }} />
      {/* the photo */}
      <AbsoluteFill style={{ transform: `scale(${push}) translateX(${shift}px)`, transformOrigin: "540px 900px" }}>
        <Img src={img} style={{ position: "absolute", left: 0, top: 420, width: 1080, height: 1080, filter: `grayscale(1) contrast(1.25) brightness(${0.95 * flick})` }} />
        {glitch > 0 && (
          <Img src={img} style={{ position: "absolute", left: 18, top: 420, width: 1080, height: 1080, mixBlendMode: "screen", opacity: 0.35, filter: "grayscale(1) sepia(1) hue-rotate(-50deg) saturate(6)", clipPath: `inset(${30 + random(`c${f}`) * 50}% 0 ${10 + random(`d${f}`) * 20}% 0)` }} />
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 48%, rgba(0,0,0,0) 40%, rgba(60,0,0,${red}) 75%, rgba(0,0,0,0.95) 100%)` }} />
      <Grain />
      {/* title */}
      <div style={{ position: "absolute", top: 120, width: W, textAlign: "center", direction: "rtl", fontFamily: FONT_TEXT, color: "#efe9df", textShadow: "0 0 20px #000, 0 2px 6px #000" }}>
        <div style={{ fontSize: 58, opacity: t1 * flick, letterSpacing: 0 }}>بر اساس داستان واقعی</div>
        <div style={{ fontFamily: FONT_NUM, fontSize: 104, marginTop: 6, opacity: t2, color: "#e5262d", transform: `scale(${lerp(1.25, 1, t2)})` }}>افغانستان</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────── the riverbank, seen from above ─────────

const Pebbles: React.FC<{ seed: string }> = ({ seed }) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#4b4238" />
    {Array.from({ length: 260 }).map((_, i) => {
      const x = -300 + random(`${seed}x${i}`) * (W + 600),
        y = -300 + random(`${seed}y${i}`) * (H + 600);
      const r = 8 + random(`${seed}r${i}`) * 26;
      const c = ["#5b5246", "#3d362e", "#6a6054", "#2f2a24"][i % 4];
      return <ellipse key={i} cx={x} cy={y} rx={r * 1.3} ry={r} fill={c} transform={`rotate(${random(`${seed}a${i}`) * 180} ${x} ${y})`} />;
    })}
  </g>
);

/** a man seen from straight above: shoulders + both arms, head with cap/turban and the face side visible; one arm throws */
const TopMan: React.FC<{ x: number; y: number; ang: number; seed: string; throwing?: boolean; s?: number; step?: number }> = ({ x, y, ang, seed, throwing = true, s = 1, step = 0 }) => {
  const f = useCurrentFrame();
  const per = 18 + Math.floor(random(seed) * 14);
  const ph = ((f + Math.floor(random(seed + "o") * per)) % per) / per;
  const arm = throwing ? (ph < 0.6 ? ph / 0.6 : 1 - (ph - 0.6) / 0.4) : 0.15; // raise back, then snap forward
  const hat = random(seed + "h");
  const shirt = ["#8d8372", "#5b6355", "#3a3631", "#a49a86", "#4a4f5c"][Math.floor(random(seed + "c") * 5)];
  const dx = Math.cos(ang) * step,
    dy = Math.sin(ang) * step;
  // local frame: forward (towards her) is -y
  return (
    <g transform={`translate(${x + dx},${y + dy})`}>
      <g transform={`translate(22,30) rotate(${(ang * 180) / Math.PI + 90}) scale(${s})`} opacity={0.4}>
        <path d="M-92,10 C-92,-28 92,-28 92,10 C92,40 -92,40 -92,10Z" fill="#000" />
      </g>
      <g transform={`rotate(${(ang * 180) / Math.PI + 90}) scale(${s})`}>
        {/* left arm, forward and down */}
        <path d="M-74,0 C-86,-30 -70,-70 -54,-86" stroke={shirt} strokeWidth={30} strokeLinecap="round" fill="none" />
        <circle cx={-52} cy={-90} r={15} fill="#a5785c" stroke={OL} strokeWidth={2.5} />
        {/* throwing arm: swings from behind the shoulder (+y) to forward (-y) */}
        <g transform={`translate(70,0) rotate(${lerp(-25, 150, arm)})`}>
          <path d="M0,0 L0,96" stroke={shirt} strokeWidth={30} strokeLinecap="round" />
          <circle cx={0} cy={104} r={16} fill="#a5785c" stroke={OL} strokeWidth={2.5} />
          {throwing && ph < 0.62 && <ellipse cx={0} cy={118} rx={22} ry={17} fill="#6f685e" stroke={OL} strokeWidth={3} />}
        </g>
        {/* shoulders */}
        <path d="M-92,12 C-96,-26 -40,-34 0,-34 C40,-34 96,-26 92,12 C88,36 -88,36 -92,12Z" fill={shirt} stroke={OL} strokeWidth={3} />
        <path d="M-60,-10 C-20,-22 20,-22 60,-10" stroke="#000" strokeOpacity={0.18} strokeWidth={6} fill="none" />
        {/* head: face/beard visible on the forward side */}
        <ellipse cx={0} cy={-34} rx={22} ry={18} fill={random(seed + "b") < 0.6 ? "#1d1612" : "#a5785c"} stroke={OL} strokeWidth={2.5} />
        <circle cx={0} cy={-6} r={34} fill={hat < 0.35 ? "#e7e1d3" : hat < 0.6 ? "#6d5e49" : "#17110d"} stroke={OL} strokeWidth={3} />
        {hat < 0.35 && <path d="M-26,-14 C-10,8 10,8 26,-14 M-30,2 C-10,22 14,20 30,0" stroke="#bdb3a2" strokeWidth={4} fill="none" />}
        {hat >= 0.35 && hat < 0.6 && <circle cx={0} cy={-6} r={24} fill="none" stroke="#4e4232" strokeWidth={5} />}
      </g>
    </g>
  );
};

/** her, seen from above: curled on her side in black, hair loose */
const TopHer: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const shake = Math.sin(f * 1.3) * 2;
  return (
    <g transform={`translate(${x + shake},${y}) scale(${s}) rotate(-20)`}>
      <ellipse cx={-40} cy={14} rx={190} ry={90} fill="#4a0b0e" opacity={0.55} />
      <path d="M-110,-10 C-110,-50 -40,-60 10,-44 C60,-30 110,-30 120,10 C126,46 70,56 20,44 C-30,34 -110,40 -110,-10Z" fill="#141318" stroke={OL} strokeWidth={3} />
      <path d="M-40,-30 C-10,-70 40,-70 60,-40" stroke="#141318" strokeWidth={30} strokeLinecap="round" fill="none" />
      <circle cx={70} cy={-46} r={14} fill="#b98a6c" />
      <circle cx={-130} cy={-6} r={32} fill="#121014" stroke={OL} strokeWidth={3} />
      <path d="M-150,-30 C-180,-10 -176,30 -150,40 M-140,-36 C-170,-40 -190,0 -170,30" stroke="#121014" strokeWidth={10} fill="none" />
      <ellipse cx={-118} cy={0} rx={10} ry={14} fill="#b98a6c" />
    </g>
  );
};

/** stones in flight from the ring to the centre (deterministic schedule) */
const Stones: React.FC<{ men: { x: number; y: number }[]; cx: number; cy: number; rate?: number; from?: number }> = ({ men, cx, cy, rate = 3, from = 0 }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  for (let i = 0; i * rate < f - from + 12; i++) {
    const t0 = from + i * rate;
    const p = (f - t0) / 11;
    if (p < 0 || p > 1) continue;
    const m = men[Math.floor(random(`sm${i}`) * men.length)];
    const ex = cx + (random(`sex${i}`) - 0.5) * 120,
      ey = cy + (random(`sey${i}`) - 0.5) * 70;
    const x = lerp(m.x, ex, p),
      y = lerp(m.y, ey, p);
    const lift = Math.sin(p * Math.PI); // closer to the camera mid-flight
    const r = 22 + random(`sr${i}`) * 14;
    out.push(
      <g key={i}>
        <ellipse cx={x + 30 * lift} cy={y + 40 * lift} rx={r} ry={r * 0.7} fill="#000" opacity={0.3} />
        <ellipse cx={x} cy={y} rx={r * (1 + lift * 0.8)} ry={r * 0.8 * (1 + lift * 0.8)} fill="#c9c1b2" stroke="#1a1612" strokeWidth={4} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

const ring = (n: number, cx: number, cy: number, rx: number, ry: number, off = 0) =>
  Array.from({ length: n }).map((_, i) => {
    const a = off + (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx * (0.9 + random(`rg${i}`) * 0.2), y: cy + Math.sin(a) * ry * (0.9 + random(`rh${i}`) * 0.2), a: a + Math.PI };
  });

/** 11 — from above: the ring of men closes around her and the stones start */
export const TopStoning: React.FC<{ dur: number; stonesAt: number; closeIn?: boolean; hitsEvery?: number }> = ({ dur, stonesAt, closeIn = true }) => {
  const f = useCurrentFrame();
  const cx = 540,
    cy = 900;
  const c = closeIn ? k(f, 0, Math.min(dur, stonesAt + 10)) : 1;
  const inner = ring(10, cx, cy, lerp(560, 300, c), lerp(600, 330, c), 0.2);
  const outer = ring(16, cx, cy, lerp(800, 520, c), lerp(900, 560, c), 0.05);
  const hits: number[] = [];
  for (let t = stonesAt + 11; t < dur; t += 6) hits.push(t);
  return (
    <Cam dur={dur} from={1.0} to={1.16} hits={hits} hitAmp={5}>
      <AbsoluteFill style={{ transform: `rotate(${lerp(-6, 6, f / dur)}deg)`, transformOrigin: "540px 900px" }}>
        <Stage bg="#2b2620">
          <Pebbles seed="pb" />
          <TopHer x={cx} y={cy} s={1.6} />
          {f >= stonesAt && <Stones men={inner} cx={cx} cy={cy} rate={4} from={stonesAt} />}
          {outer.map((m, i) => (
            <TopMan key={`o${i}`} x={m.x} y={m.y} ang={m.a} seed={`to${i}`} throwing={false} s={1.05} />
          ))}
          {inner.map((m, i) => (
            <TopMan key={`i${i}`} x={m.x} y={m.y} ang={m.a} seed={`ti${i}`} throwing={f >= stonesAt} s={1.1} />
          ))}
        </Stage>
      </AbsoluteFill>
      <Fog color="#6b6156" opacity={0.18} y={900} seed="ftop" />
      <Vignette />
    </Cam>
  );
};

/** 12a — her face: blood and dust, pleading; stones flash past the lens */
export const HurtFace: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hits = [8, 26, 41, 60, 77, 96, 112].filter((h) => h < dur);
  return (
    <Cam dur={dur} from={1.0} to={1.12} hits={hits} hitAmp={9} oy={860}>
      <Stage bg="#1a1614">
        <rect width={W} height={H} fill="#211c18" />
        <circle cx={540} cy={760} r={650} fill="#4a3c32" opacity={0.5} />
        <g transform="translate(540,880) scale(3.2)">
          <Body kind="farkhunda" id="12H" />
          <Head kind="hurt" id="12H" e={{ brow: 1, eye: 1.05, mouth: "open", tear: k(f, 0, 40), look: [0.2, -0.5], blinkSeed: "h12" }} />
        </g>
        {/* stones flying past the camera, motion-blurred */}
        {hits.map((h, i) => {
          const p = (f - h + 4) / 5;
          if (p < 0 || p > 1) return null;
          const side = i % 2 ? 1 : -1;
          return <ellipse key={i} cx={540 + side * lerp(700, -200, p)} cy={lerp(300, 1500, p) + i * 40} rx={140} ry={60} fill="#5d564c" opacity={0.8} transform={`rotate(${side * 30} 540 900)`} style={{ filter: "blur(10px)" }} />;
        })}
      </Stage>
      <Motes n={40} seed="dust12" color="#b5a48c" size={4} glow={false} up={0.6} />
      <Vignette />
    </Cam>
  );
};

/** 12b — «nobody stopped»: from the ground looking up, men raise stones over her against the smoky sky */
export const Raiser: React.FC<{ x: number; y: number; s: number; seed: string; lift: number }> = ({ x, y, s, seed, lift }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 5 + random(seed) * 6) * 0.08;
  const up = Math.min(1, lift + bob);
  return (
    <g>
      <ManSil x={x} y={y} s={s} seed={seed} fill="#080706" rim="#a2502a" />
      {/* both arms up, a stone over the head */}
      <g transform={`translate(${x},${y}) scale(${s})`}>
        <path d={`M-110,90 C-120,${20 - 160 * up} -70,${-120 - 150 * up} -40,${-150 - 160 * up}`} stroke="#080706" strokeWidth={46} strokeLinecap="round" fill="none" />
        <path d={`M110,90 C120,${20 - 160 * up} 70,${-120 - 150 * up} 40,${-150 - 160 * up}`} stroke="#080706" strokeWidth={46} strokeLinecap="round" fill="none" />
        <ellipse cx={0} cy={-190 - 170 * up} rx={86} ry={64} fill="#0d0b09" />
        <path d={`M-60,${-220 - 170 * up} Q0,${-262 - 170 * up} 60,${-222 - 170 * up}`} stroke="#c0602c" strokeWidth={6} fill="none" opacity={0.7} />
      </g>
    </g>
  );
};

export const NobodyStopped: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const lift = k(f, 0, 16);
  return (
    <Cam dur={dur} from={1.0} to={1.14} oy={1300} hits={[dur - 4]} hitAmp={24}>
      <Stage bg="#120a08">
        <defs>
          <radialGradient id="ns-sky" cx="0.5" cy="0.55" r="0.7">
            <stop offset="0" stopColor="#6b3320" />
            <stop offset="0.5" stopColor="#2a140e" />
            <stop offset="1" stopColor="#0b0706" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#ns-sky)" />
        {/* dust in the air */}
        {Array.from({ length: 5 }).map((_, i) => (
          <ellipse key={i} cx={((i * 260 + f * (1.5 + i * 0.3)) % 1500) - 200} cy={700 + i * 90} rx={380} ry={110} fill="#8a5a3c" opacity={0.08} />
        ))}
        <Raiser x={180} y={1180} s={1.25} seed="ns1" lift={lift} />
        <Raiser x={900} y={1160} s={1.3} seed="ns2" lift={k(f, 4, 20)} />
        <Raiser x={540} y={1060} s={1.0} seed="ns3" lift={k(f, 2, 18)} />
        <Raiser x={-40} y={1500} s={1.7} seed="ns4" lift={k(f, 6, 22)} />
        <Raiser x={1130} y={1520} s={1.7} seed="ns5" lift={k(f, 8, 24)} />
        {/* her black scarf in the foreground, on the stones */}
        <rect x={0} y={1640} width={W} height={300} fill="#0a0706" />
        <Scarf x={540} y={1700} s={2.4} rot={-6} flutter={0.2} />
        {f > dur - 5 && <rect width={W} height={H} fill="#000" />}
      </Stage>
      <Vignette />
    </Cam>
  );
};

/** 13a — «in the end…»: men throw their scarves into the centre, from above */
export const Scarves: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cx = 540,
    cy = 900;
  const men = ring(10, cx, cy, 400, 440, 0.3);
  return (
    <Cam dur={dur} from={1.0} to={1.08}>
      <AbsoluteFill style={{ transform: `rotate(${lerp(4, -2, f / dur)}deg)`, transformOrigin: "540px 900px" }}>
        <Stage bg="#1e1a16">
          <Pebbles seed="pb3" />
          <rect width={W} height={H} fill="#000" opacity={0.45} />
          <TopHer x={cx} y={cy} s={1.5} />
          {men.map((m, i) => {
            const t0 = 4 + i * 3;
            const p = k(f, t0, t0 + 14);
            const x = lerp(m.x, cx + (random(`scx${i}`) - 0.5) * 120, p),
              y = lerp(m.y, cy + (random(`scy${i}`) - 0.5) * 80, p);
            return (
              <g key={i}>
                {p > 0 && (
                  <path
                    transform={`translate(${x},${y}) rotate(${i * 37}) scale(${lerp(1.6, 1, p)})`}
                    d={`M-90,-14 C-40,${-60 + Math.sin(f / 2 + i) * 16} 40,-50 90,0 C60,46 -50,46 -90,-14Z`}
                    fill={["#6b5a43", "#2f4f7f", "#ebe5da", "#3d4a3c"][i % 4]}
                    stroke={OL}
                    strokeWidth={3}
                  />
                )}
                <TopMan x={m.x} y={m.y} ang={m.a} seed={`sc${i}`} throwing={false} s={1.5} />
              </g>
            );
          })}
        </Stage>
      </AbsoluteFill>
      <Vignette />
    </Cam>
  );
};

/** 13b — «they set her on fire»: the fire roars up in the middle of the ring of men (never her body) */
export const TopFire: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bloom = k(f, 0, 9);
  const fl = 0.85 + 0.15 * Math.sin(f / 1.6) * Math.sin(f / 2.7);
  const back = k(f, 0, 30);
  return (
    <Cam dur={dur} from={1.12} to={1.0} y0={40} y1={-30} hits={[1, 3]} hitAmp={16}>
      <Stage bg="#0b0605">
        <Sky top="#0a0605" bot="#3a160c" id="tf" />
        {/* smoke column */}
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={`sm${i}`} cx={540 + Math.sin(f / 9 + i) * 60 + i * 12} cy={1050 - i * 140 - (f % 40) * 2} r={(160 + i * 40) * bloom} fill="#1c1411" opacity={0.55} />
        ))}
        <ellipse cx={540} cy={1180} rx={760 * bloom} ry={460 * bloom} fill="#ff6a1a" opacity={0.22 * fl} />
        <rect x={0} y={1200} width={W} height={720} fill="#140b08" />
        <g transform={`translate(0,0)`}>
          <Fire x={540} y={1230} s={1.7 * bloom + 0.01} seed="tf13" />
        </g>
        <ellipse cx={540} cy={1240} rx={600} ry={120} fill="#ff8a2a" opacity={0.18 * fl} />
        {/* the ring, backs to us, stepping away from the heat */}
        {[-60, 200, 880, 1140].map((x, i) => (
          <ManSil key={`b${i}`} x={x + (x < 540 ? -60 : 60) * back} y={1150} s={0.75} seed={`tf${i}`} fill="#060404" rim="#ff8a3a" />
        ))}
        {[60, 1020].map((x, i) => (
          <ManSil key={`f${i}`} x={x + (x < 540 ? -90 : 90) * back} y={1420} s={1.5} seed={`tg${i}`} fill="#030202" rim="#ff9a4a" />
        ))}
      </Stage>
      <Motes n={80} seed="em13" area={[160, 300, 760, 1000]} size={6} up={3} />
      <Vignette />
    </Cam>
  );
};

/** end card with her real portrait (left half of the photo) */
export const EndCardPhoto: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = k(f, 2, 26);
  const b = k(f, 20, 44);
  const c = k(f, 30, 54);
  return (
    <AbsoluteFill style={{ background: "#000", direction: "rtl", fontFamily: FONT_TEXT, color: "#efe9df", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 330,
          height: 660,
          borderRadius: 14,
          overflow: "hidden",
          opacity: a,
          transform: `scale(${lerp(1.06, 1, a) + (f / Math.max(1, dur)) * 0.03})`,
          boxShadow: "0 0 80px rgba(229,38,45,0.25)",
          backgroundImage: `url(${staticFile("v01/real.jpg")})`,
          backgroundSize: "680px 680px",
          backgroundPosition: "0px 0px",
          filter: "grayscale(1) contrast(1.1)",
        }}
      />
      <div style={{ opacity: b, fontSize: 88, marginTop: 50 }}>فرخنده ملک‌زاده</div>
      <div style={{ opacity: c, fontSize: 46, marginTop: 20, color: "#b9b2a6" }}>۲۸ اسفند ۱۳۹۳ · کابل</div>
      <div style={{ opacity: c, width: 120, height: 4, background: "#e5262d", marginTop: 36 }} />
    </AbsoluteFill>
  );
};

export const _fps = FPS;

/** ending: the real footage (letterboxed 1080×1440 at y 240), a blurred copy fills the bars; «real scenes» tag + her name */
export const EndReal: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const vid = staticFile("v01/real-end.mp4");
  const inA = k(f, 0, 8);
  const tag = k(f, 4, 14);
  const a = k(f, 20, 40);
  const b = k(f, 34, 54);
  const out = k(f, dur - 10, dur);
  const dot = 0.5 + 0.5 * Math.sin(f / 3);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo src={vid} muted style={{ position: "absolute", left: -180, top: -320, width: 1440, height: 2560, filter: "blur(36px) brightness(0.35) grayscale(0.4)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: inA, clipPath: "inset(242px 0 242px 0)" }}>
        <OffthreadVideo src={vid} muted style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />
      </AbsoluteFill>
      {/* soft dark ramps so the texts read */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 16%, rgba(0,0,0,0) 74%, rgba(0,0,0,0.85) 90%)" }} />
      <Grain o={0.12} />
      {/* real-scenes tag, top right */}
      <div style={{ position: "absolute", top: 120, right: 60, direction: "rtl", fontFamily: FONT_TEXT, fontSize: 40, color: "#fff", opacity: tag, display: "flex", alignItems: "center", gap: 16, background: "rgba(0,0,0,0.55)", padding: "10px 24px", borderRadius: 10, borderRight: "6px solid #e5262d" }}>
        <span style={{ width: 18, height: 18, borderRadius: 9, background: "#e5262d", opacity: dot, display: "inline-block" }} />
        صحنه‌های واقعی
      </div>
      {/* name + date in the bottom bar */}
      <div style={{ position: "absolute", top: 1660, width: W, textAlign: "center", direction: "rtl", fontFamily: FONT_TEXT, color: "#efe9df", textShadow: "0 0 18px #000, 0 2px 6px #000" }}>
        <div style={{ opacity: a, fontSize: 80, transform: `translateY(${(1 - a) * 14}px)` }}>فرخنده ملک‌زاده</div>
        <div style={{ opacity: b, fontSize: 42, marginTop: 10, color: "#c9c2b6" }}>۲۸ اسفند ۱۳۹۳ · کابل</div>
        <div style={{ opacity: b, width: 120, height: 4, background: "#e5262d", margin: "26px auto 0" }} />
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: out }} />
    </AbsoluteFill>
  );
};
