import React from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, staticFile } from "remotion";
import { FONT_NUM } from "../fonts";
import { Body, Head } from "./chars";
import { Raiser, TopStoning } from "./new";

// a heavy weight for the cover's small lines (loaded only here)
const h = delayRender("cover font");
new FontFace("VazirBlack", `url('${staticFile("fonts/Vazirmatn-Black.ttf")}') format('truetype')`)
  .load()
  .then((f) => {
    document.fonts.add(f);
    continueRender(h);
  })
  .catch(() => continueRender(h));

export type CoverProps = { line1: string; line2: string; red: 1 | 2 };

/** Reel / Shorts cover 1080×1920. Everything that matters sits in the centre 1080×1350 (the 4:5 grid crop). */
export const V01Cover: React.FC<CoverProps> = ({ line1, line2, red }) => {
  const img = staticFile("v01/real.jpg");
  return (
    <AbsoluteFill style={{ background: "#0a0606", overflow: "hidden" }}>
      {/* the stoning from above, mid-throw, as the backdrop */}
      <AbsoluteFill style={{ transform: "scale(0.95)", transformOrigin: "540px 900px", filter: "saturate(0.9) brightness(0.85) contrast(1.1)" }}>
        <Sequence from={-70} durationInFrames={200}>
          <TopStoning dur={120} stonesAt={20} />
        </Sequence>
      </AbsoluteFill>
      {/* red heat from below + dark top so the photo pops */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 78%, rgba(190,20,20,0.38) 0%, rgba(0,0,0,0) 70%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 20%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.15) 64%, rgba(0,0,0,0.9) 100%)" }} />

      {/* top tag */}
      <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ direction: "rtl", fontFamily: "VazirBlack", fontSize: 44, color: "#fff", background: "#c4161c", padding: "8px 30px 12px", borderRadius: 8, boxShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
          داستان واقعی · کابل
        </div>
      </div>

      {/* the real portrait: a torn photo, grayscale, red glow */}
      <div style={{ position: "absolute", left: 250, top: 400, width: 580, transform: "rotate(-3deg)" }}>
        <div style={{ position: "absolute", inset: -14, background: "#e9e3d6", boxShadow: "0 0 70px rgba(220,30,30,0.55), 0 20px 50px rgba(0,0,0,0.8)", clipPath: "polygon(0 2%, 9% 0, 22% 1.5%, 40% 0, 63% 1%, 80% 0, 100% 1.5%, 99% 30%, 100% 62%, 98.5% 100%, 70% 98.5%, 45% 100%, 20% 98.6%, 0 100%, 1.2% 70%, 0 40%)" }} />
        <div
          style={{
            position: "relative",
            width: 580,
            height: 720,
            backgroundImage: `url(${img})`,
            backgroundSize: "1180px 1180px",
            backgroundPosition: "-10px -60px",
            filter: "grayscale(1) contrast(1.25) brightness(1.05)",
          }}
        />
        {/* red «innocent» stamp across the corner */}
        <div
          style={{
            position: "absolute",
            right: -70,
            bottom: 40,
            transform: "rotate(-14deg)",
            direction: "rtl",
            fontFamily: FONT_NUM,
            fontSize: 92,
            lineHeight: 1.1,
            color: "#e3262d",
            border: "8px solid #e3262d",
            borderRadius: 14,
            padding: "0 26px 6px",
            background: "rgba(10,4,4,0.55)",
            textShadow: "0 0 18px rgba(0,0,0,0.6)",
          }}
        >
          بی‌گناه
        </div>
      </div>
      <Img src={img} style={{ display: "none" }} />

      {/* headline */}
      <div style={{ position: "absolute", top: 1170, width: "100%", textAlign: "center", direction: "rtl", fontFamily: FONT_NUM, lineHeight: 1.05, textShadow: "0 6px 0 #000, 0 0 30px rgba(0,0,0,0.9)" }}>
        <div style={{ fontSize: 150, color: red === 1 ? "#ff2a30" : "#fff" }}>{line1}</div>
        <div style={{ fontSize: 150, color: red === 2 ? "#ff2a30" : "#fff" }}>{line2}</div>
      </div>

      {/* channel mark */}
      <div style={{ position: "absolute", bottom: 330, width: "100%", textAlign: "center", fontFamily: "serif", letterSpacing: 8, fontSize: 30, color: "rgba(240,234,224,0.75)" }}>
        <span style={{ color: "#c81c22" }}>☾ </span>BLOODMOON
      </div>
    </AbsoluteFill>
  );
};

// ───────── v2: in the channel-grid style (one big cartoon face, three-line headline, red keyword, «real story» pill) ─────────
export type Cover2Props = { top: string; red: string; bottom: string; hurt?: boolean };

export const V01Cover2: React.FC<Cover2Props> = ({ top, red, bottom, hurt }) => {
  const stones = [
    [210, 790, 50, -30],
    [880, 740, 44, 205],
    [420, 700, 30, -15],
    [700, 860, 36, 200],
  ];
  return (
    <AbsoluteFill style={{ background: "#07070b", overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="c2glow" cx="0.5" cy="0.47" r="0.6">
            <stop offset="0" stopColor="#a8361a" />
            <stop offset="0.38" stopColor="#4a160d" />
            <stop offset="1" stopColor="#07070b" />
          </radialGradient>
          <filter id="c2blur">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#c2glow)" />
        {/* the mob behind her, stones raised */}
        <g opacity={0.95}>
          <Raiser x={300} y={1010} s={0.7} seed="cv3" lift={0.9} />
          <Raiser x={790} y={1000} s={0.72} seed="cv4" lift={0.95} />
          <Raiser x={70} y={1060} s={1.0} seed="cv1" lift={1} />
          <Raiser x={1010} y={1050} s={1.0} seed="cv2" lift={1} />
        </g>
        {/* stones in flight, with motion streaks towards her */}
        {stones.map(([x, y, r, a], i) => (
          <g key={i} transform={`translate(${x},${y}) rotate(${a})`}>
            <path d={`M${-r * 4},${-r * 0.5} L0,${-r * 0.7} L0,${r * 0.7} L${-r * 4},${r * 0.5}Z`} fill="#c9c1b2" opacity={0.18} filter="url(#c2blur)" />
            <ellipse cx={0} cy={0} rx={r} ry={r * 0.78} fill="#9e968a" stroke="#120e0c" strokeWidth={5} />
            <path d={`M${-r * 0.5},${-r * 0.3} Q0,${-r * 0.7} ${r * 0.5},${-r * 0.35}`} stroke="#d2cabd" strokeWidth={5} fill="none" />
          </g>
        ))}
        {/* her: big, frightened, looking at us */}
        <g transform="translate(540,1250) scale(2.35)">
          <Body kind="farkhunda" id="cvB" />
          <Head kind={hurt ? "hurt" : "farkhunda"} id="cvH" e={{ brow: 1, eye: 1.25, mouth: hurt ? "open" : "o", tear: 1, look: [0, 0], blinkSeed: "cv" }} />
        </g>
      </svg>
      {/* dark band behind the headline */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,4,8,0.95) 0%, rgba(4,4,8,0.7) 24%, rgba(4,4,8,0) 37%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.75) 100%)" }} />

      {/* headline: white / RED / white */}
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", direction: "rtl", textShadow: "0 5px 0 rgba(0,0,0,0.9), 0 0 26px rgba(0,0,0,0.9)" }}>
        <div style={{ fontFamily: "VazirBlack", fontSize: 84, color: "#f4f1ea", lineHeight: 1.2 }}>{top}</div>
        <div style={{ fontFamily: FONT_NUM, fontSize: 190, color: "#e8262d", lineHeight: 1.05 }}>{red}</div>
        <div style={{ fontFamily: "VazirBlack", fontSize: 84, color: "#f4f1ea", lineHeight: 1.2 }}>{bottom}</div>
      </div>

      {/* «real story» pill + channel */}
      <div style={{ position: "absolute", bottom: 150, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ direction: "rtl", fontFamily: "VazirBlack", fontSize: 38, color: "#fff", background: "#d21f26", padding: "6px 30px 10px", borderRadius: 40 }}>داستان واقعی</div>
        <div style={{ fontFamily: "serif", letterSpacing: 6, fontSize: 28, color: "rgba(240,234,224,0.8)" }}>
          <span style={{ color: "#d21f26" }}>☾ </span>BLOODMOON
        </div>
      </div>
    </AbsoluteFill>
  );
};
