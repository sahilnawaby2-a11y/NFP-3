// v05 · «از صفر تا ویدیو با Claude»: a 9:16 tutorial in the Paper UI style (warm paper, white cards, a dark phone,
// one orange accent). The phone shows simplified, code-drawn screens (a GitHub-like site in the browser, the Claude
// app); every tap, keystroke and stamp lands on a word of the narration (script.ts → K).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Backdrop, Chip, Fa, Ico, In, Mark, Phone, Scene, Stamp, Toggle, Win } from "../styles/paper-ui/lib/kit";
import { usePaperFonts } from "../styles/paper-ui/lib/fonts";
import { C, FA, LATIN, MONO, TimeCtx, accentA, bob, clamp, eio, eo, faNum, pop, ramp, wob } from "../styles/paper-ui/lib/theme";
import { CAPTIONS, DUR, FPS, GHOSTS, K, SC, S, E } from "./script";

export type V05Props = { times?: number[]; silent?: boolean };

const GH = { dark: "#1F2328", head: "#24292F", green: "#1F883D", blue: "#0969DA", line: "#D0D7DE", soft: "#F6F8FA", sub: "#59636E" };
const CL = { bg: "#F5F1E8", ink: "#1E1B16", orange: "#D97757", card: "#FFFFFF" };

// ── small helpers ─────────────────────────────────────────────────────────────────────────────────────────────
/** text typed out from t0 at `cps` characters per second, with a blinking caret while typing */
const typed = (txt: string, t: number, t0: number, cps = 14) => {
  const n = Math.floor(clamp((t - t0) * cps, 0, txt.length));
  return t < t0 ? "" : txt.slice(0, n);
};
const Caret: React.FC<{ t: number; on: boolean; c?: string; h?: number }> = ({ t, on, c = GH.blue, h = 24 }) =>
  on && Math.floor(t * 2.4) % 2 === 0 ? <span style={{ display: "inline-block", width: 2, height: h, background: c, marginLeft: 2, verticalAlign: "middle" }} /> : null;

/** a finger tap at (x, y) inside the phone screen: a dot that presses and a ring that opens */
const Tap: React.FC<{ t: number; t0: number; x: number; y: number }> = ({ t, t0, x, y }) => {
  const d = t - t0;
  if (d < -0.35 || d > 0.75) return null;
  const come = eo(ramp(t, t0 - 0.35, t0));
  const ring = ramp(t, t0, t0 + 0.55);
  const dot = 1 - ramp(t, t0 + 0.35, t0 + 0.75);
  return (
    <>
      <div style={{ position: "absolute", left: x - 26, top: y - 26 + (1 - come) * 70, width: 52, height: 52, borderRadius: 26, background: "rgba(17,17,22,.28)", border: "3px solid rgba(255,255,255,.9)", boxShadow: "0 6px 16px rgba(0,0,0,.25)", opacity: clamp(come * 1.5) * dot, transform: `scale(${d > 0 && d < 0.15 ? 0.82 : 1})`, zIndex: 50 }} />
      {d > 0 ? <div style={{ position: "absolute", left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 40, border: `4px solid ${C.accent}`, opacity: 1 - ring, transform: `scale(${0.4 + 1.2 * eo(ring)})`, zIndex: 49 }} /> : null}
    </>
  );
};

/** screens inside the phone: each starts at its time and slides in from the right */
const Screens: React.FC<{ t: number; list: [number, React.ReactNode][] }> = ({ t, list }) => {
  const idx = list.reduce((m, [a], i) => (t >= a ? i : m), 0);
  return (
    <>
      {list.map(([a, node], i) => {
        if (i < idx - 1 || i > idx) return null;
        const next = list[i + 1]?.[0] ?? 1e9;
        const kin = i === 0 ? 1 : eo(ramp(t, a, a + 0.38));
        const kout = eo(ramp(t, next, next + 0.38));
        if (kout >= 1) return null;
        return <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - kin) * 420 - kout * 140}px)`, opacity: 1 - kout * 0.6, zIndex: i }}>{node}</div>;
      })}
    </>
  );
};

/** the phone's status bar + a browser address bar */
const Browser: React.FC<{ url: string; children: React.ReactNode; dark?: boolean }> = ({ url, children, dark }) => (
  <div style={{ position: "absolute", inset: 0, background: dark ? GH.dark : "#fff" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 112, background: "#F2F2F4", borderBottom: `1px solid ${GH.line}` }}>
      <div style={{ position: "absolute", left: 26, top: 16, fontFamily: LATIN, fontWeight: 600, fontSize: 17, color: "#111" }}>9:41</div>
      <div style={{ position: "absolute", left: 20, right: 20, top: 58, height: 42, borderRadius: 12, background: "#E4E4E8", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <Ico k="lock" s={18} c="#555" />
        <span style={{ fontFamily: LATIN, fontWeight: 500, fontSize: 19, color: "#222" }}>{url}</span>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 112, bottom: 0, overflow: "hidden" }}>{children}</div>
  </div>
);
/** a GitHub-like dark header bar with a wordmark (text only) */
const GhHead: React.FC<{ right?: React.ReactNode }> = ({ right }) => (
  <div style={{ height: 70, background: GH.head, display: "flex", alignItems: "center", padding: "0 18px", gap: 12 }}>
    <div style={{ width: 34, height: 34, borderRadius: 17, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LATIN, fontWeight: 900, fontSize: 18, color: GH.head }}>G</div>
    <span style={{ fontFamily: LATIN, fontWeight: 700, fontSize: 22, color: "#fff" }}>GitHub</span>
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>{right}</div>
  </div>
);
const L: React.FC<{ size?: number; w?: number; c?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = 20, w = 500, c = GH.dark, style, children }) => (
  <div style={{ fontFamily: LATIN, fontWeight: w, fontSize: size, color: c, direction: "ltr", lineHeight: 1.3, ...style }}>{children}</div>
);
const GBtn: React.FC<{ children: React.ReactNode; press?: number; color?: string; style?: React.CSSProperties; glow?: number }> = ({ children, press = 0, color = GH.green, style, glow = 0 }) => (
  <div style={{ height: 52, borderRadius: 10, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LATIN, fontWeight: 700, fontSize: 20, color: "#fff", transform: `scale(${1 - 0.07 * press})`, boxShadow: glow > 0 ? `0 0 0 ${6 * glow}px ${accentA(0.45 * glow)}` : undefined, ...style }}>{children}</div>
);
const Field: React.FC<{ label: string; value: string; t: number; active: boolean; mask?: boolean; ok?: boolean }> = ({ label, value, t, active, mask, ok }) => (
  <div style={{ marginTop: 16 }}>
    <L size={17} w={600} c={GH.sub}>{label}</L>
    <div style={{ marginTop: 6, height: 50, borderRadius: 10, border: `2px solid ${active ? GH.blue : GH.line}`, background: "#fff", display: "flex", alignItems: "center", padding: "0 14px", gap: 8 }}>
      <L size={20} w={500}>{mask ? "•".repeat(value.length) : value}</L>
      <Caret t={t} on={active} />
      {ok ? <div style={{ marginLeft: "auto" }}><Ico k="check" s={24} c={GH.green} /></div> : null}
    </div>
  </div>
);
const press = (t: number, t0: number) => ramp(t, t0, t0 + 0.08) - ramp(t, t0 + 0.08, t0 + 0.26);

/** the step header: a five-segment progress bar, then «قدم n» + the title */
const StepHead: React.FC<{ t: number; n: number; title: string; t0: number }> = ({ t, n, title, t0 }) => {
  const k = pop(t, t0 - 0.1, 0.5);
  return (
    <div style={{ position: "absolute", left: 60, width: 860, top: 236, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, opacity: clamp(k * 1.6), transform: `translateY(${(1 - k) * -40}px)` }}>
      <div style={{ display: "flex", gap: 10, direction: "rtl" }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ width: 120, height: 12, borderRadius: 6, background: i < n ? C.ink : i === n ? C.accent : "#DDD6C8", transform: i === n ? `scaleY(${1 + 0.35 * Math.exp(-Math.max(0, t - t0) * 4)})` : undefined }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, direction: "rtl" }}>
        <div style={{ padding: "8px 24px", borderRadius: 999, background: C.ink, color: "#fff", fontFamily: FA, fontWeight: 800, fontSize: 34 }}>قدم {faNum(n)}</div>
        <Fa size={44} w={800}>{title}</Fa>
      </div>
    </div>
  );
};

/** a hint pill under the step header (one at a time: give each its window [t0, until]) */
const Note: React.FC<{ t: number; t0: number; until?: number; icon?: Parameters<typeof Ico>[0]["k"]; children: React.ReactNode }> = ({ t, t0, until = 1e9, icon, children }) => {
  if (t < t0 - 0.05 || t > until + 0.25) return null;
  const k = pop(t, t0, 0.45);
  const o = eio(ramp(t, until, until + 0.25));
  return (
    <div style={{ position: "absolute", left: 60, width: 860, top: 352, display: "flex", justifyContent: "center", zIndex: 5 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 26px 10px 14px", borderRadius: 999, background: "#fff", boxShadow: "0 14px 34px rgba(60,48,20,.14)", border: `1px solid ${C.line}`, direction: "rtl", opacity: clamp(k * 1.6) * (1 - o), transform: `translateY(${(1 - k) * 24 - o * 16}px) scale(${0.85 + 0.15 * k})` }}>
        {icon ? <div style={{ width: 46, height: 46, borderRadius: 23, background: accentA(0.2), display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k={icon} s={28} c={C.accentInk} /></div> : null}
        <div style={{ fontFamily: FA, fontWeight: 700, fontSize: 32, color: C.ink, whiteSpace: "nowrap" }}>{children}</div>
      </div>
    </div>
  );
};
const Lat: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c }) => <span style={{ fontFamily: LATIN, fontWeight: 700, direction: "ltr", unicodeBidi: "isolate", color: c }}>{children}</span>;

// ── 1 · hook ──────────────────────────────────────────────────────────────────────────────────────────────────
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const icons: [Parameters<typeof Ico>[0]["k"], number, number][] = [["phone", 150, 420], ["play", 900, 400], ["chat", 140, 1290], ["bolt", 920, 1280]];
  const bubble = pop(t, K.sentence + 0.1, 0.5);
  const film = pop(t, K.video, 0.5);
  const steps = pop(t, K.steps - 0.1, 0.5);
  const ring = wob(t, K.phone, 12, 34, 2.4);
  return (
    <AbsoluteFill>
      {icons.map(([k, x, y], i) => {
        const p = pop(t, -0.3 + i * 0.04, 0.5);
        const lit = (k === "phone" && t >= K.phone) || (k === "play" && t >= K.video) || (k === "chat" && t >= K.sentence);
        return (
          <div key={k} style={{ position: "absolute", left: x - 58, top: y - 58 + bob(t, 12, 1.5, i), width: 116, height: 116, borderRadius: 34, background: lit ? C.ink : "#fff", boxShadow: "0 20px 50px rgba(60,48,20,.16)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${bob(t, 6, 1.1, i) + (k === "phone" ? ring : 0)}deg)` }}>
            <Ico k={k} s={54} c={lit ? C.accent : i % 2 ? C.accentInk : C.ink} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 40, right: 40, top: 520, textAlign: "center" }}>
        <Fa size={96}>فقط با گوشی،</Fa>
        <Fa size={200} style={{ marginTop: 10 }}>
          <span style={{ display: "inline-block", transform: `scale(${1 + 0.14 * (t >= K.sentence ? Math.exp(-(t - K.sentence) * 6) : 0)})` }}>
            با <Mark t={t} t0={K.sentence + 0.1}>یه جمله</Mark>
          </span>
        </Fa>
        <Fa size={104} style={{ marginTop: 14 }}>
          ویدیو <span style={{ color: t >= K.video ? C.accentInk : C.ink }}>بساز</span>
        </Fa>
      </div>
      {/* the sentence → the film */}
      <div style={{ position: "absolute", left: 60, width: 860, top: 1095, height: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, direction: "rtl" }}>
        {bubble > 0 ? (
          <div style={{ padding: "22px 30px", borderRadius: "30px 30px 8px 30px", background: C.ink, color: "#fff", fontFamily: FA, fontWeight: 700, fontSize: 36, opacity: clamp(bubble * 1.6), transform: `scale(${0.6 + 0.4 * bubble})` }}>این ویدیو رو بساز ✨</div>
        ) : null}
        {film > 0 ? (
          <>
            <svg width={60} height={40} viewBox="0 0 60 40" style={{ opacity: film, transform: "scaleX(-1)" }}><path d="M4 20h46M38 8l14 12-14 12" stroke={C.accentInk} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div style={{ width: 210, height: 130, borderRadius: 22, background: "linear-gradient(135deg, #2b2330, #0f1118)", boxShadow: "0 20px 40px rgba(17,17,22,.3)", position: "relative", overflow: "hidden", transform: `scale(${film})` }}>
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 14 + i * 32, top: 8, width: 18, height: 10, borderRadius: 3, background: "rgba(255,255,255,.25)" }} />)}
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 14 + i * 32, bottom: 8, width: 18, height: 10, borderRadius: 3, background: "rgba(255,255,255,.25)" }} />)}
              <div style={{ position: "absolute", left: 80, top: 40, width: 50, height: 50, borderRadius: 25, background: C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width={22} height={22} viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#1a0d05" /></svg>
              </div>
              <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${100 * ((t - K.video) % 3) / 3}%`, background: C.accent }} />
            </div>
          </>
        ) : null}
      </div>
      {steps > 0 ? (
        <div style={{ position: "absolute", left: 60, width: 860, top: 330, display: "flex", justifyContent: "center" }}>
          <Chip k={steps} dark size={34}>قدم‌به‌قدم · از صفر تا آخر</Chip>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ── 2 · the road: five steps ──────────────────────────────────────────────────────────────────────────────────
const ROAD: [Parameters<typeof Ico>[0]["k"], string, string, keyof typeof K][] = [
  ["user", "ساخت اکانت", "GitHub", "r1"],
  ["lock", "ساخت ریپوی خصوصی", "Private", "r2"],
  ["send", "آپلود ۷ فایل", "CLAUDE.md + zip", "r3"],
  ["bolt", "وصل کردن به Claude", "Code", "r4"],
  ["chat", "گفتن یه جمله", "«این ویدیو رو بساز»", "r5"],
];
const Road: React.FC<{ t: number }> = ({ t }) => {
  const head = pop(t, K.five - 0.1, 0.5);
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 860, top: 260, textAlign: "center", opacity: clamp(head * 1.6), transform: `scale(${0.8 + 0.2 * head})` }}>
        <Fa size={84}><Mark t={t} t0={K.five + 0.2}>{faNum(5)} قدم</Mark> تا ویدیو</Fa>
      </div>
      {ROAD.map(([ic, title, sub, key], i) => {
        const t0 = K[key];
        const k = pop(t, t0 - 0.15, 0.5);
        if (k <= 0) return null;
        const live = t >= t0 && (i === 4 || t < K[ROAD[i + 1][3]]);
        return (
          <div key={i} style={{ position: "absolute", left: 70, width: 840, top: 440 + i * 176, height: 150, borderRadius: 30, background: live ? C.ink : "#fff", boxShadow: "0 22px 50px rgba(60,48,20,.14)", border: `1px solid ${C.line}`, display: "flex", alignItems: "center", gap: 26, padding: "0 30px", direction: "rtl", opacity: clamp(k * 1.6), transform: `translateX(${(1 - k) * 120}px) scale(${live ? 1.03 : 1})` }}>
            <div style={{ width: 84, height: 84, flex: "0 0 84px", borderRadius: 42, background: live ? C.accent : accentA(0.18), display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA, fontWeight: 900, fontSize: 46, color: live ? "#1a0d05" : C.accentInk }}>{faNum(i + 1)}</div>
            <div>
              <Fa size={42} w={800} color={live ? "#fff" : C.ink}>{title}</Fa>
              <div style={{ marginTop: 6, fontFamily: /[a-z]/i.test(sub) && !/«/.test(sub) ? LATIN : FA, fontWeight: 600, fontSize: 26, color: live ? "rgba(255,255,255,.7)" : C.sub, direction: /«/.test(sub) ? "rtl" : "ltr", textAlign: "right" }}>{sub}</div>
            </div>
            <div style={{ marginRight: "auto" }}><Ico k={ic} s={56} c={live ? C.accent : C.sub} /></div>
          </div>
        );
      })}
    </>
  );
};

// ── 3 · GitHub = a cloud closet; Claude reads from it ─────────────────────────────────────────────────────────
const CloudScene: React.FC<{ t: number }> = ({ t }) => {
  const c = pop(t, K.closet - 0.2, 0.6);
  const files = ["CLAUDE.md", "kit-1.zip", "kit-2.zip", "kit-3.zip"];
  const cl = pop(t, K.claudeReads - 0.1, 0.5);
  const read = ramp(t, K.reads, K.reads + 1.2);
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 860, top: 260, textAlign: "center" }}>
        <Fa size={76}>گیت‌هاب = <Mark t={t} t0={K.closet + 0.3}>کمد ابری</Mark></Fa>
      </div>
      {/* the cloud */}
      <div style={{ position: "absolute", left: 90, top: 440, width: 800, height: 470, opacity: clamp(c * 1.5), transform: `scale(${0.7 + 0.3 * c}) translateY(${bob(t, 8, 0.9)}px)` }}>
        <svg width={800} height={470} viewBox="0 0 800 470" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 30px 50px rgba(60,48,20,.18))" }}>
          <path d="M170 420 C70 420 30 340 70 280 C40 200 120 130 200 160 C230 70 360 40 430 110 C500 50 640 80 650 190 C740 200 780 300 730 360 C720 410 670 420 630 420 Z" fill="#fff" stroke={C.line} strokeWidth={2} />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: LATIN, fontWeight: 800, fontSize: 40, color: C.ink }}>GitHub</div>
        <div style={{ position: "absolute", left: 140, right: 140, top: 215, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
          {files.map((f, i) => {
            const k = pop(t, K.files + i * 0.16, 0.45);
            const scan = read > 0 && read < 1 && Math.floor(read * 4) === i;
            return (
              <div key={f} style={{ padding: "12px 20px", borderRadius: 16, background: scan ? C.accent : C.bg, border: `1px solid ${C.line}`, fontFamily: LATIN, fontWeight: 700, fontSize: 24, color: C.ink, opacity: clamp(k * 1.6), transform: `translateY(${(1 - k) * -120}px)` }}>{f}</div>
            );
          })}
        </div>
      </div>
      {/* dotted line → Claude */}
      {cl > 0 ? (
        <>
          <svg width={40} height={190} style={{ position: "absolute", left: 470, top: 905 }}>
            <line x1={20} y1={0} x2={20} y2={190} stroke={C.accentInk} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" strokeDashoffset={-t * 60} opacity={cl} />
          </svg>
          <div style={{ position: "absolute", left: 300, top: 1100, width: 380, height: 150, borderRadius: 34, background: C.ink, display: "flex", alignItems: "center", gap: 22, padding: "0 30px", opacity: clamp(cl * 1.6), transform: `scale(${0.7 + 0.3 * cl})`, boxShadow: "0 30px 60px rgba(17,17,22,.3)" }}>
            <div style={{ width: 80, height: 80, borderRadius: 24, background: CL.orange, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k="bolt" s={46} c="#fff" /></div>
            <div>
              <div style={{ fontFamily: LATIN, fontWeight: 800, fontSize: 40, color: "#fff" }}>Claude</div>
              <Fa size={26} w={600} color="rgba(255,255,255,.7)">{read > 0 ? (read < 1 ? "داره می‌خونه…" : "آماده‌ی ساخت ✓") : "وصل شد"}</Fa>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
};

// ── 4 · step 1: GitHub account ────────────────────────────────────────────────────────────────────────────────
const Landing: React.FC<{ t: number }> = ({ t }) => {
  const p = press(t, K.signupBtn);
  return (
    <Browser url="github.com" dark>
      <GhHead right={<><L size={18} w={600} c="#fff">Sign in</L><div style={{ padding: "8px 16px", borderRadius: 8, border: "1.5px solid #fff", transform: `scale(${1 - 0.08 * p})`, background: t >= K.signupBtn ? "rgba(255,255,255,.18)" : "transparent" }}><L size={18} w={700} c="#fff">Sign up</L></div></>} />
      <div style={{ padding: "60px 30px 0", textAlign: "center" }}>
        <L size={44} w={800} c="#fff" style={{ lineHeight: 1.15 }}>Your projects,<br />safe in the cloud</L>
        <L size={20} w={400} c="rgba(255,255,255,.7)" style={{ marginTop: 20 }}>Store files, work with Claude,<br />from any phone.</L>
        <div style={{ marginTop: 44, height: 60, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", padding: "0 16px" }}><L size={19} c="#888">Email address</L></div>
        <GBtn style={{ marginTop: 14, height: 60 }}>Sign up for GitHub</GBtn>
        <div style={{ marginTop: 50, display: "flex", justifyContent: "center", gap: 12 }}>
          {["#8957E5", "#1F883D", "#BF8700", "#0969DA"].map((c, i) => <div key={c} style={{ width: 64, height: 64, borderRadius: 18, background: c, opacity: 0.85, transform: `translateY(${bob(t, 6, 1.6, i)}px)` }} />)}
        </div>
      </div>
      <Tap t={t} t0={K.signupBtn} x={357} y={35} />
    </Browser>
  );
};
const SignupForm: React.FC<{ t: number }> = ({ t }) => {
  const em = typed("you@gmail.com", t, K.email + 0.1, 16);
  const pw = typed("Kx7#pa55word", t, K.pass + 0.1, 18);
  const un = typed("your-name", t, K.user + 0.2, 14);
  const act = t < K.pass ? 0 : t < K.user ? 1 : 2;
  const cont = K.user + 1.6;
  return (
    <Browser url="github.com/signup">
      <GhHead />
      <div style={{ padding: "26px 28px" }}>
        <L size={30} w={800}>Create your account</L>
        <Field label="Email*" value={em} t={t} active={act === 0} ok={act > 0} />
        <Field label="Password*" value={pw} t={t} active={act === 1} mask ok={act > 1} />
        <Field label="Username*" value={un} t={t} active={act === 2} ok={t > cont} />
        {t > K.pass + 0.6 ? (
          <div style={{ marginTop: 10, display: "flex", gap: 6 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < Math.min(4, Math.floor((t - K.pass - 0.4) * 5)) ? GH.green : GH.line }} />)}</div>
        ) : null}
        <GBtn press={press(t, cont)} style={{ marginTop: 26 }}>Continue</GBtn>
      </div>
      <Tap t={t} t0={cont} x={210} y={480} />
    </Browser>
  );
};
const Verify: React.FC<{ t: number }> = ({ t }) => {
  const pick = K.human - 0.2;
  const code = "39184026";
  const n = Math.floor(clamp((t - K.enter) * 9, 0, 8));
  const codeOn = t >= K.code - 0.1;
  return (
    <Browser url="github.com/signup">
      <GhHead />
      <div style={{ padding: "24px 28px" }}>
        {!codeOn ? (
          <>
            <L size={27} w={800}>Verify your account</L>
            <L size={18} c={GH.sub} style={{ marginTop: 6 }}>Pick the image that is upright</L>
            <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {[40, -60, 0, 120, 200, -150].map((rot, i) => (
                <div key={i} style={{ height: 112, borderRadius: 14, background: GH.soft, border: `3px solid ${i === 2 && t >= pick ? GH.green : GH.line}`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                  <svg width={60} height={60} viewBox="0 0 24 24" style={{ transform: `rotate(${rot}deg)` }}><path d="M12 3 4 14h5v7h6v-7h5z" fill={["#8957E5", "#0969DA", "#1F883D", "#BF8700", "#CF222E", "#0969DA"][i]} /></svg>
                  {i === 2 && t >= pick ? <div style={{ position: "absolute", right: 6, top: 6, width: 26, height: 26, borderRadius: 13, background: GH.green, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k="check" s={18} c="#fff" /></div> : null}
                </div>
              ))}
            </div>
            <Tap t={t} t0={pick} x={334} y={233} />
          </>
        ) : (
          <>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: GH.soft, display: "flex", alignItems: "center", justifyContent: "center", margin: "6px auto 0" }}><Ico k="send" s={38} c={GH.blue} /></div>
            <L size={27} w={800} style={{ marginTop: 14, textAlign: "center" }}>Check your email</L>
            <L size={18} c={GH.sub} style={{ marginTop: 6, textAlign: "center" }}>Enter the code we sent to<br />you@gmail.com</L>
            <div style={{ marginTop: 26, display: "flex", gap: 7, justifyContent: "center" }}>
              {code.split("").map((d, i) => (
                <div key={i} style={{ width: 40, height: 56, borderRadius: 9, border: `2px solid ${i === n && n < 8 ? GH.blue : i < n ? GH.green : GH.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 700, fontSize: 26, color: GH.dark }}>{i < n ? d : ""}</div>
              ))}
            </div>
          </>
        )}
      </div>
      {/* an email notification drops in */}
      {codeOn ? (
        <div style={{ position: "absolute", left: 14, right: 14, top: -100 + 116 * eo(ramp(t, K.code, K.code + 0.4)) - 116 * eo(ramp(t, K.enter + 0.6, K.enter + 1)), padding: "14px 18px", borderRadius: 20, background: "rgba(250,250,250,.97)", boxShadow: "0 12px 30px rgba(0,0,0,.2)", zIndex: 30 }}>
          <L size={16} w={700} c={GH.sub}>MAIL · now</L>
          <L size={19} w={700}>Your GitHub launch code</L>
          <L size={19} w={500} c={GH.sub}>Code: <span style={{ fontFamily: MONO, color: GH.dark, fontWeight: 700 }}>{code}</span></L>
        </div>
      ) : null}
    </Browser>
  );
};
const Signup: React.FC<{ t: number }> = ({ t }) => {
  const done = pop(t, E(7) + 0.05, 0.4);
  return (
    <>
      <StepHead t={t} n={1} title="ساخت اکانت گیت‌هاب" t0={K.step1} />
      <Phone x={490} y={975} s={1.18} rot={bob(t, 0.8, 0.7)}>
        <Screens t={t} list={[[S(5), <Landing t={t} />], [K.email - 0.25, <SignupForm t={t} />], [K.puzzle - 0.25, <Verify t={t} />]]} />
        <Stamp k={done} text="اکانت ساخته شد ✓" color={C.green} size={44} style={{ left: "50%", top: "62%" }} />
      </Phone>
      <Note t={t} t0={K.site} until={K.human + 0.3} icon="web">توی <Lat>Safari</Lat> یا <Lat>Chrome</Lat></Note>
      <Note t={t} t0={K.human + 0.55} until={E(7)} icon="check">پازل = «آدم هستی؟»</Note>
    </>
  );
};

// ── 5 · step 2: new private repository ────────────────────────────────────────────────────────────────────────
const Home: React.FC<{ t: number }> = ({ t }) => {
  const menu = pop(t, K.plus + 0.25, 0.35);
  const hl = t >= K.newRepo - 0.1;
  return (
    <Browser url="github.com">
      <GhHead right={<><div style={{ width: 46, height: 40, borderRadius: 8, border: "1.5px solid rgba(255,255,255,.5)", display: "flex", alignItems: "center", justifyContent: "center", background: t >= K.plus ? "rgba(255,255,255,.2)" : "transparent", transform: `scale(${1 - 0.1 * press(t, K.plus)})` }}><L size={30} w={500} c="#fff" style={{ lineHeight: 1 }}>+</L></div><div style={{ width: 36, height: 36, borderRadius: 18, background: "#D97757" }} /></>} />
      <div style={{ padding: "24px 26px" }}>
        <L size={24} w={800}>Home</L>
        <div style={{ marginTop: 16, padding: 18, borderRadius: 12, border: `1px solid ${GH.line}`, background: GH.soft }}>
          <L size={19} w={700}>Create your first project</L>
          <L size={17} c={GH.sub} style={{ marginTop: 6 }}>Ready to start building? Create a repository for a new idea.</L>
        </div>
        {[0, 1, 2].map((i) => <div key={i} style={{ marginTop: 14, height: 70, borderRadius: 12, border: `1px solid ${GH.line}`, padding: "14px 18px" }}><div style={{ width: 200 - i * 40, height: 12, borderRadius: 6, background: "#E6EAEF" }} /><div style={{ marginTop: 12, width: 290 - i * 30, height: 10, borderRadius: 5, background: "#EEF1F4" }} /></div>)}
      </div>
      {menu > 0 ? (
        <div style={{ position: "absolute", right: 60, top: 64, width: 260, borderRadius: 12, background: "#fff", boxShadow: "0 16px 40px rgba(0,0,0,.22)", border: `1px solid ${GH.line}`, padding: "8px 0", opacity: clamp(menu * 1.6), transform: `translateY(${(1 - menu) * -16}px) scale(${0.92 + 0.08 * menu})`, transformOrigin: "100% 0", zIndex: 20 }}>
          {["New repository", "Import repository", "New codespace", "New gist", "New organization"].map((x, i) => (
            <div key={x} style={{ padding: "12px 18px", background: i === 0 && hl ? GH.blue : "transparent" }}><L size={19} w={i === 0 ? 700 : 500} c={i === 0 && hl ? "#fff" : GH.dark}>{x}</L></div>
          ))}
        </div>
      ) : null}
      <Tap t={t} t0={K.plus} x={333} y={35} />
      <Tap t={t} t0={K.newRepo + 0.25} x={240} y={96} />
    </Browser>
  );
};
const NewRepo: React.FC<{ t: number }> = ({ t }) => {
  const nm = typed("video-kit", t, K.name, 12);
  const priv = t >= K.priv + 0.2;
  const cr = K.create + 0.2;
  return (
    <Browser url="github.com/new">
      <GhHead />
      <div style={{ padding: "22px 26px" }}>
        <L size={27} w={800}>Create a new repository</L>
        <Field label="Repository name*" value={nm} t={t} active={t < K.priv} ok={nm.length === 9} />
        {nm.length === 9 ? <L size={16} w={600} c={GH.green} style={{ marginTop: 6 }}>video-kit is available.</L> : <div style={{ height: 27 }} />}
        <div style={{ marginTop: 16, borderRadius: 12, border: `1px solid ${GH.line}` }}>
          {[["Public", "Anyone on the internet can see"], ["Private", "Only you can see this repository"]].map(([a, b], i) => {
            const on = i === 1 ? priv : !priv;
            return (
              <div key={a} style={{ padding: "16px 16px", display: "flex", gap: 14, alignItems: "center", borderTop: i ? `1px solid ${GH.line}` : undefined, background: i === 1 && priv ? "#FFF8F2" : "transparent" }}>
                <div style={{ width: 26, height: 26, borderRadius: 13, border: `2px solid ${on ? GH.blue : "#8C959F"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{on ? <div style={{ width: 13, height: 13, borderRadius: 7, background: GH.blue }} /> : null}</div>
                {i === 1 ? <Ico k="lock" s={26} c={GH.dark} /> : <Ico k="web" s={26} c={GH.dark} />}
                <div><L size={20} w={700}>{a}</L><L size={15} c={GH.sub}>{b}</L></div>
              </div>
            );
          })}
        </div>
        <GBtn press={press(t, cr)} glow={t > K.create - 0.6 && t < cr + 0.3 ? 1 : 0} style={{ marginTop: 26 }}>Create repository</GBtn>
      </div>
      <Tap t={t} t0={K.priv + 0.2} x={55} y={376} />
      <Tap t={t} t0={cr} x={210} y={466} />
    </Browser>
  );
};
const Repo: React.FC<{ t: number }> = ({ t }) => (
  <>
    <StepHead t={t} n={2} title="ساخت ریپوی خصوصی" t0={K.step2} />
    <Phone x={490} y={975} s={1.18} rot={bob(t, 0.8, 0.7)}>
      <Screens t={t} list={[[S(8), <Home t={t} />], [K.name - 0.3, <NewRepo t={t} />]]} />
    </Phone>
    <Note t={t} t0={K.plus + 0.1} until={K.mine - 0.25} icon="star"><Lat>+</Lat> بالای صفحه، سمت راست</Note>
    <Note t={t} t0={K.mine} until={E(9)} icon="lock">فقط خودت می‌بینیش</Note>
  </>
);

// ── 6 · step 3: upload the seven files ────────────────────────────────────────────────────────────────────────
const FILES = ["CLAUDE.md", "video-kit-claude-1-of-6.zip", "video-kit-claude-2-of-6.zip", "video-kit-claude-3-of-6.zip", "video-kit-claude-4-of-6.zip", "video-kit-claude-5-of-6.zip", "video-kit-claude-6-of-6.zip"];
const SIZES = ["2 KB", "19 MB", "21 MB", "20 MB", "21 MB", "21 MB", "12 MB"];
const EmptyRepo: React.FC<{ t: number }> = ({ t }) => (
  <Browser url="github.com/you/video-kit">
    <GhHead />
    <div style={{ padding: "22px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <L size={26} w={800}>video-kit</L>
        <div style={{ padding: "3px 12px", borderRadius: 999, border: `1px solid ${GH.line}` }}><L size={15} w={600} c={GH.sub}>Private</L></div>
      </div>
      <div style={{ marginTop: 18, padding: 18, borderRadius: 12, background: "#DDF4FF", border: "1px solid #B6E3FF" }}>
        <L size={19} w={700}>Quick setup</L>
        <L size={18} c={GH.dark} style={{ marginTop: 10, lineHeight: 1.6 }}>
          Get started by creating a new file or{" "}
          <span style={{ position: "relative", color: GH.blue, fontWeight: 700, textDecoration: "underline" }}>
            <span style={{ position: "absolute", left: -6, right: -6, top: -2, bottom: -2, borderRadius: 6, background: accentA(0.45), transformOrigin: "0 50%", transform: `scaleX(${eo(ramp(t, K.link - 0.3, K.link + 0.1))})` }} />
            <span style={{ position: "relative" }}>uploading an existing file</span>
          </span>
          .
        </L>
      </div>
      {[0, 1, 2].map((i) => <div key={i} style={{ marginTop: 14, height: 56, borderRadius: 10, background: GH.soft, border: `1px solid ${GH.line}` }} />)}
    </div>
    <Tap t={t} t0={K.link + 0.4} x={150} y={252} />
  </Browser>
);
const Upload: React.FC<{ t: number }> = ({ t }) => {
  const shown = (i: number) => pop(t, K.together + i * 0.13, 0.35);
  const prog = (i: number) => eio(ramp(t, K.wait - 0.2 + i * 0.22, K.up + 0.3 + i * 0.16));
  const cm = K.commit + 0.3;
  return (
    <Browser url="github.com/you/video-kit/upload">
      <GhHead />
      <div style={{ padding: "16px 20px" }}>
        <div style={{ height: 80, borderRadius: 12, border: `2px dashed ${GH.line}`, display: "flex", alignItems: "center", justifyContent: "center", background: t > K.together ? "#F0FFF4" : GH.soft }}>
          <L size={17} w={600} c={GH.sub}>Drag files here or <span style={{ color: GH.blue }}>choose your files</span></L>
        </div>
        <div style={{ marginTop: 10 }}>
          {FILES.map((f, i) => {
            const k = shown(i);
            if (k <= 0) return null;
            const md = i === 0 && t >= K.claudeMd - 0.1 && t < K.six;
            const zp = i > 0 && t >= K.six - 0.1 && t < K.wait;
            const p = prog(i);
            return (
              <div key={f} style={{ height: 66, borderBottom: `1px solid ${GH.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 8px", opacity: clamp(k * 1.6), transform: `translateX(${(1 - k) * 60}px)`, background: md || zp ? accentA(0.18) : "transparent", borderRadius: 8 }}>
                <div style={{ width: 34, height: 40, borderRadius: 6, background: i === 0 ? "#EAEEF2" : "#FFF1E5", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LATIN, fontWeight: 800, fontSize: 11, color: i === 0 ? GH.sub : C.accentInk }}>{i === 0 ? "MD" : "ZIP"}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <L size={15.5} w={600} style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f}</L>
                  <div style={{ marginTop: 5, height: 5, borderRadius: 3, background: "#EAEEF2" }}><div style={{ width: `${100 * p}%`, height: 5, borderRadius: 3, background: p >= 1 ? GH.green : GH.blue }} /></div>
                </div>
                {p >= 1 ? <Ico k="check" s={22} c={GH.green} /> : <L size={13} c={GH.sub}>{SIZES[i]}</L>}
              </div>
            );
          })}
        </div>
        <GBtn press={press(t, cm)} glow={t > K.commit - 0.5 && t < cm + 0.3 ? 1 : 0} style={{ marginTop: 14 }}>Commit changes</GBtn>
      </div>
      <Tap t={t} t0={cm} x={210} y={678} />
    </Browser>
  );
};
const UploadScene: React.FC<{ t: number }> = ({ t }) => {
  const ok = pop(t, E(12) + 0.05, 0.4);
  const count = Math.min(7, Math.max(0, Math.floor((t - K.together) / 0.13) + 1));
  return (
    <>
      <StepHead t={t} n={3} title="آپلود فایل‌ها" t0={K.step3} />
      <Phone x={490} y={975} s={1.18} rot={bob(t, 0.8, 0.7)}>
        <Screens t={t} list={[[S(10), <EmptyRepo t={t} />], [K.seven - 0.3, <Upload t={t} />]]} />
        <Stamp k={ok} text="آپلود شد ✓" color={C.green} size={52} style={{ left: "50%", top: "48%" }} />
      </Phone>
      <Note t={t} t0={K.seven} until={K.wait - 0.25} icon="send">{faNum(Math.max(1, count))} از {faNum(7)} فایل</Note>
      <Note t={t} t0={K.wait} until={E(12)} icon="clock">تا آخر صبر کن</Note>
    </>
  );
};

// ── 7 · step 4: connect Claude ────────────────────────────────────────────────────────────────────────────────
const ClaudeTop: React.FC<{ title?: string }> = ({ title = "Claude" }) => (
  <div style={{ height: 112, padding: "52px 22px 0", display: "flex", alignItems: "center", gap: 12, background: CL.bg, borderBottom: "1px solid rgba(0,0,0,.06)" }}>
    <div style={{ width: 40, height: 40, borderRadius: 12, background: CL.orange, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k="bolt" s={24} c="#fff" /></div>
    <L size={24} w={800} c={CL.ink}>{title}</L>
  </div>
);
const ClaudeApp: React.FC<{ t: number }> = ({ t }) => {
  const codeOn = t >= K.codeTab;
  return (
    <div style={{ position: "absolute", inset: 0, background: CL.bg }}>
      <ClaudeTop />
      <div style={{ padding: "22px 22px" }}>
        {codeOn ? (
          <>
            <L size={26} w={800} c={CL.ink}>Code</L>
            <L size={17} c="#7A7265" style={{ marginTop: 6 }}>Work on your repositories in the cloud.</L>
            <div style={{ marginTop: 22, padding: 20, borderRadius: 18, background: "#fff", border: "1px solid rgba(0,0,0,.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: GH.head, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LATIN, fontWeight: 900, fontSize: 20, color: "#fff" }}>G</div>
                <L size={20} w={700} c={CL.ink}>Connect GitHub</L>
              </div>
              <L size={16} c="#7A7265" style={{ marginTop: 8 }}>Let Claude read and update your repos.</L>
              <div style={{ marginTop: 16, height: 50, borderRadius: 12, background: CL.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.07 * press(t, K.connect)})` }}><L size={19} w={700} c="#fff">Connect</L></div>
            </div>
          </>
        ) : (
          <>
            <L size={28} w={800} c={CL.ink} style={{ marginTop: 60, textAlign: "center" }}>How can I help you today?</L>
            <div style={{ marginTop: 30, height: 60, borderRadius: 18, background: "#fff", border: "1px solid rgba(0,0,0,.08)", padding: "0 18px", display: "flex", alignItems: "center" }}><L size={18} c="#9A9285">Message Claude…</L></div>
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: "#fff", borderTop: "1px solid rgba(0,0,0,.08)", display: "flex", justifyContent: "space-around", alignItems: "center", paddingBottom: 14 }}>
        {[["chat", "Chat"], ["code", "Code"], ["user", "Projects"]].map(([ic, n]) => {
          const on = n === "Code" ? codeOn : n === "Chat" ? !codeOn : false;
          return (
            <div key={n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <Ico k={ic as Parameters<typeof Ico>[0]["k"]} s={28} c={on ? CL.orange : "#9A9285"} />
              <L size={14} w={on ? 800 : 500} c={on ? CL.orange : "#9A9285"}>{n}</L>
            </div>
          );
        })}
      </div>
      <Tap t={t} t0={K.codeTab} x={210} y={800} />
      <Tap t={t} t0={K.connect} x={210} y={352} />
    </div>
  );
};
const Authorize: React.FC<{ t: number }> = ({ t }) => {
  const tick = t >= K.repoAccess + 0.1;
  const go = E(14) + 0.05;
  return (
    <Browser url="github.com/apps/claude">
      <GhHead />
      <div style={{ padding: "22px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: CL.orange, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k="bolt" s={30} c="#fff" /></div>
          <L size={25} w={800}>Install Claude</L>
        </div>
        <L size={17} c={GH.sub} style={{ marginTop: 10 }}>Choose which repositories Claude can use.</L>
        <div style={{ marginTop: 18, borderRadius: 12, border: `1px solid ${GH.line}` }}>
          {[["All repositories", false], ["Only select repositories", true]].map(([a, on], i) => (
            <div key={a as string} style={{ padding: 16, display: "flex", gap: 12, alignItems: "center", borderTop: i ? `1px solid ${GH.line}` : undefined }}>
              <div style={{ width: 24, height: 24, borderRadius: 12, border: `2px solid ${on ? GH.blue : "#8C959F"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{on ? <div style={{ width: 12, height: 12, borderRadius: 6, background: GH.blue }} /> : null}</div>
              <L size={18} w={600}>{a as string}</L>
            </div>
          ))}
          <div style={{ margin: "0 16px 16px", padding: "12px 14px", borderRadius: 10, border: `2px solid ${tick ? GH.green : GH.line}`, display: "flex", alignItems: "center", gap: 10, background: tick ? "#F0FFF4" : "#fff" }}>
            <Ico k="lock" s={22} c={GH.dark} />
            <L size={19} w={700}>you/video-kit</L>
            <div style={{ marginLeft: "auto", width: 26, height: 26, borderRadius: 6, background: tick ? GH.green : "#fff", border: `2px solid ${tick ? GH.green : "#8C959F"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{tick ? <Ico k="check" s={18} c="#fff" /> : null}</div>
          </div>
        </div>
        <GBtn press={press(t, go)} style={{ marginTop: 22 }}>Install &amp; Authorize</GBtn>
      </div>
      <Tap t={t} t0={K.repoAccess + 0.1} x={353} y={347} />
      <Tap t={t} t0={go} x={210} y={424} />
    </Browser>
  );
};
const Connect: React.FC<{ t: number }> = ({ t }) => {
  const ok = pop(t, E(14) + 0.3, 0.4);
  return (
    <>
      <StepHead t={t} n={4} title="وصل کردن به Claude" t0={K.step4} />
      <Phone x={490} y={975} s={1.18} rot={bob(t, 0.8, 0.7)}>
        <Screens t={t} list={[[S(13), <ClaudeApp t={t} />], [K.allow - 0.25, <Authorize t={t} />]]} />
        <Stamp k={ok} text="وصل شد ✓" color={C.green} size={56} style={{ left: "50%", top: "70%" }} />
      </Phone>
      <Note t={t} t0={K.app + 0.2} until={K.repoAccess - 0.25} icon="phone">اپ <Lat>Claude</Lat> ← تب <Lat>Code</Lat></Note>
      <Note t={t} t0={K.repoAccess} until={E(14)} icon="check">فقط همین ریپو کافیه</Note>
    </>
  );
};

// ── 8 · the ElevenLabs key (optional) ─────────────────────────────────────────────────────────────────────────
const KeyScene: React.FC<{ t: number }> = ({ t }) => {
  const on = eio(ramp(t, K.put, K.put + 0.3));
  const dots = Math.floor(clamp((t - K.settings - 0.2) * 14, 0, 16));
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 860, top: 250, display: "flex", justifyContent: "center" }}>
        <Chip k={pop(t, S(15) - 0.1)} size={34}>اختیاری · برای <span style={{ color: C.accentInk }}>نریشن</span></Chip>
      </div>
      <div style={{ position: "absolute", left: 60, width: 860, top: 350, textAlign: "center" }}>
        <Fa size={70}>کلید <Mark t={t} t0={K.eleven + 0.1}><Lat>ElevenLabs</Lat></Mark></Fa>
      </div>
      <In t={t} t0={K.eleven - 0.2} style={{ left: 70, top: 520, width: 840, height: 640 }}>
        <Win x={0} y={0} w={840} h={640} title={<Fa size={28} w={700}>تنظیمات محیط</Fa>} tabs={["Network", "Secrets"]} tab={t >= K.settings ? 1 : 0}>
          <div style={{ padding: "26px 34px" }}>
            <L size={22} w={700} c={C.sub}>Network secret</L>
            <div style={{ marginTop: 14, padding: "18px 22px", borderRadius: 18, border: `2px solid ${t >= K.settings ? C.accent : C.line}`, display: "flex", alignItems: "center", gap: 16 }}>
              <Ico k="web" s={36} c={C.ink} />
              <L size={26} w={700} c={C.ink}>api.elevenlabs.io</L>
            </div>
            <div style={{ marginTop: 14, padding: "18px 22px", borderRadius: 18, border: `1px solid ${C.line}`, background: "#FBFAF7", display: "flex", alignItems: "center", gap: 16 }}>
              <Ico k="lock" s={36} c={C.accentInk} />
              <L size={30} w={700} c={C.ink} style={{ letterSpacing: 4 }}>{"•".repeat(dots)}</L>
              <div style={{ marginLeft: "auto" }}><Toggle on={on} /></div>
            </div>
            <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 14, direction: "rtl" }}>
              <Ico k="lock" s={34} c={C.red} />
              <Fa size={30} w={700} color={C.red}>کلید رو هیچ‌وقت توی چت نفرست</Fa>
            </div>
          </div>
        </Win>
      </In>
      <In t={t} t0={K.put + 0.1} style={{ left: 60, width: 860, top: 1210 }}>
        <div style={{ display: "flex", justifyContent: "center" }}><Chip k={1} size={32}>بدون کلید هم ویدیو ساخته می‌شه، فقط بی‌نریشن</Chip></div>
      </In>
    </>
  );
};

// ── 9 · step 5: a new session + one sentence ──────────────────────────────────────────────────────────────────
const MSG = "این ویدیو رو بساز: یه ریلز ۶۰ ثانیه‌ای درباره‌ی…";
const NewSession: React.FC<{ t: number }> = ({ t }) => {
  const repoPick = t >= K.pickRepo + 0.2;
  const msg = typed(MSG, t, K.write + 0.2, 24);
  const send = K.prompt + 1.0;
  return (
    <div style={{ position: "absolute", inset: 0, background: CL.bg }}>
      <ClaudeTop title="New session" />
      <div style={{ padding: "22px 22px" }}>
        {[["Repository", repoPick ? "you/video-kit" : "Select…"], ["Environment", "Default"]].map(([a, b], i) => (
          <div key={a} style={{ marginTop: i ? 12 : 0, padding: "14px 16px", borderRadius: 14, background: "#fff", border: `2px solid ${i === 0 && t >= K.pickRepo && t < K.write ? CL.orange : "rgba(0,0,0,.08)"}`, display: "flex", alignItems: "center", gap: 10 }}>
            <L size={15} w={600} c="#9A9285">{a}</L>
            <L size={18} w={700} c={CL.ink} style={{ marginLeft: "auto" }}>{b}</L>
            <svg width={16} height={16} viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" stroke="#9A9285" strokeWidth={3} fill="none" /></svg>
          </div>
        ))}
      </div>
      {t >= send ? (
        <div style={{ position: "absolute", right: 18, top: 300, maxWidth: 330, padding: "14px 18px", borderRadius: "20px 20px 6px 20px", background: CL.ink, transform: `scale(${pop(t, send, 0.35)})`, transformOrigin: "100% 100%" }}>
          <Fa size={21} w={600} color="#fff" style={{ lineHeight: 1.5 }}>{MSG}</Fa>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 22, minHeight: 66, borderRadius: 22, background: "#fff", border: `2px solid ${t >= K.write && t < send ? CL.orange : "rgba(0,0,0,.08)"}`, display: "flex", alignItems: "center", padding: "10px 12px 10px 18px", gap: 10 }}>
        <div style={{ flex: 1, direction: "rtl", textAlign: "right" }}>
          {t < send && msg ? <span style={{ fontFamily: FA, fontWeight: 600, fontSize: 20, color: CL.ink, lineHeight: 1.5 }}>{msg}<Caret t={t} on c={CL.orange} h={22} /></span> : <L size={18} c="#9A9285" style={{ textAlign: "left" }}>Describe a task…</L>}
        </div>
        <div style={{ width: 46, height: 46, borderRadius: 23, background: CL.orange, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.12 * press(t, send)})` }}>
          <svg width={22} height={22} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <Tap t={t} t0={K.pickRepo + 0.2} x={210} y={160} />
      <Tap t={t} t0={send} x={380} y={805} />
    </div>
  );
};
const Working: React.FC<{ t: number }> = ({ t }) => {
  const steps: [string, number][] = [["باز کردن ۶ فایل zip", K.itself], ["نصب ابزارها", K.itself + 1.0], ["خوندن مهارت‌ها", K.setup], ["نوشتن متن و صدا", K.setup + 0.9], ["ساخت و رندر ویدیو", K.setup + 1.8]];
  return (
    <div style={{ position: "absolute", inset: 0, background: CL.bg }}>
      <ClaudeTop title="video-kit" />
      <div style={{ padding: "18px 20px" }}>
        <div style={{ marginLeft: "auto", maxWidth: 330, padding: "12px 16px", borderRadius: "18px 18px 6px 18px", background: CL.ink }}>
          <Fa size={19} w={600} color="#fff" style={{ lineHeight: 1.5 }}>{MSG}</Fa>
        </div>
        <div style={{ marginTop: 18, padding: "16px 18px", borderRadius: 18, background: "#fff", border: "1px solid rgba(0,0,0,.08)", direction: "rtl" }}>
          <Fa size={22} w={800} color={CL.ink}>بار اول: نصب کیت…</Fa>
          {steps.map(([s, a], i) => {
            const k = pop(t, a - 0.3, 0.35);
            if (k <= 0) return null;
            const done = t >= a + 0.7;
            return (
              <div key={s} style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12, opacity: clamp(k * 1.6), transform: `translateX(${(1 - k) * -40}px)` }}>
                <div style={{ width: 30, height: 30, borderRadius: 15, background: done ? GH.green : "transparent", border: done ? "none" : `3px solid ${CL.orange}`, borderTopColor: done ? undefined : "transparent", transform: done ? undefined : `rotate(${t * 360}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>{done ? <Ico k="check" s={20} c="#fff" /> : null}</div>
                <Fa size={21} w={600} color={CL.ink}>{s}</Fa>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
const Session: React.FC<{ t: number }> = ({ t }) => (
  <>
    <StepHead t={t} n={5} title="یه جمله، و تمام" t0={K.step5} />
    <Phone x={490} y={975} s={1.18} rot={bob(t, 0.8, 0.7)}>
      <Screens t={t} list={[[S(16), <NewSession t={t} />], [K.firstTime - 0.1, <Working t={t} />]]} />
    </Phone>
    <Note t={t} t0={K.newSession} until={K.firstTime - 0.2} icon="cal">جلسه‌ی تازه + ریپوت</Note>
    <Note t={t} t0={K.firstTime + 0.1} until={E(17) + 0.3} icon="bolt">فقط بار اول</Note>
  </>
);

// ── 10 · the result: a link → download → the film ────────────────────────────────────────────────────────────
const Result: React.FC<{ t: number }> = ({ t }) => {
  const dl = ramp(t, K.download, K.download + 1.0);
  const player = t >= K.ready - 0.25;
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 860, top: 250, display: "flex", justifyContent: "center", opacity: 1 - ramp(t, K.download, K.download + 0.2) }}>
        <Chip k={pop(t, K.minutes - 0.2)} dark size={34}>چند دقیقه بعد…</Chip>
      </div>
      <Phone x={490} y={975} s={1.18} rot={bob(t, 0.8, 0.7)}>
        <div style={{ position: "absolute", inset: 0, background: CL.bg }}>
          <ClaudeTop title="video-kit" />
          {!player ? (
            <div style={{ padding: "22px 20px" }}>
              <In t={t} t0={K.getLink - 0.2} dy={40} style={{ left: 20, right: 20, top: 134 }}>
                <div style={{ padding: "18px 20px", borderRadius: 20, background: "#fff", border: "1px solid rgba(0,0,0,.08)", direction: "rtl" }}>
                  <Fa size={24} w={800} color={CL.ink}>ویدیوت آماده‌ست ✅</Fa>
                  <div style={{ marginTop: 14, display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ width: 120, height: 200, borderRadius: 14, background: C.bg, border: `1px solid ${C.line}`, position: "relative", overflow: "hidden", flex: "0 0 120px" }}>
                      <div style={{ position: "absolute", left: 10, right: 10, top: 40, height: 14, borderRadius: 7, background: C.ink }} />
                      <div style={{ position: "absolute", left: 22, right: 22, top: 64, height: 12, borderRadius: 6, background: C.accent }} />
                      <div style={{ position: "absolute", left: 36, top: 100, width: 48, height: 48, borderRadius: 24, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={20} height={20} viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill={C.accent} /></svg></div>
                    </div>
                    <div>
                      <L size={18} w={800} c={CL.ink}>video.mp4</L>
                      <L size={15} c="#7A7265">1080×1920 · 2:00</L>
                      <L size={15} c="#7A7265">phone version · 18 MB</L>
                    </div>
                  </div>
                  <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "#F4F0E8", direction: "ltr", border: `2px solid ${t >= K.open ? CL.orange : "transparent"}` }}>
                    <L size={16} w={700} c={GH.blue}>download · video.mp4</L>
                    <L size={14} c="#7A7265">github.com/you/video-kit/…</L>
                  </div>
                  {dl > 0 ? (
                    <div style={{ marginTop: 16, direction: "ltr" }}>
                      <div style={{ height: 10, borderRadius: 5, background: "#EAE4D8" }}><div style={{ width: `${100 * eio(dl)}%`, height: 10, borderRadius: 5, background: dl >= 1 ? GH.green : CL.orange }} /></div>
                      <L size={15} w={600} c="#7A7265" style={{ marginTop: 6 }}>{dl >= 1 ? "Saved to Photos" : `Downloading… ${Math.round(100 * eio(dl))}%`}</L>
                    </div>
                  ) : null}
                </div>
              </In>
              <Tap t={t} t0={K.open + 0.1} x={210} y={435} />
            </div>
          ) : (
            <div style={{ position: "absolute", left: 0, right: 0, top: 112, bottom: 0, background: "#0d0d11", transform: `scale(${0.9 + 0.1 * eo(ramp(t, K.ready - 0.25, K.ready + 0.2))})` }}>
              {/* a tiny paper-ui frame playing inside the phone */}
              <div style={{ position: "absolute", left: 20, right: 20, top: 60, bottom: 120, borderRadius: 18, background: C.bg, overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
                  <Fa size={44}>ویدیوی <Mark t={t} t0={K.ready + 0.2}>تو</Mark></Fa>
                  <Fa size={26} w={600} color={C.sub} style={{ marginTop: 14 }}>ساخته‌شده با Claude</Fa>
                </div>
                {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 60 + i * 95, top: 330 + bob(t, 10, 2, i), width: 70, height: 70, borderRadius: 20, background: i === 1 ? C.ink : "#fff", boxShadow: "0 10px 20px rgba(60,48,20,.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k={(["play", "star", "bolt"] as const)[i]} s={36} c={i === 1 ? C.accent : C.accentInk} /></div>)}
              </div>
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 70, height: 6, borderRadius: 3, background: "rgba(255,255,255,.25)" }}><div style={{ width: `${100 * clamp((t - K.ready) / 4)}%`, height: 6, borderRadius: 3, background: C.accent }} /></div>
            </div>
          )}
        </div>
      </Phone>
      <Note t={t} t0={K.download + 0.2} icon="phone"><Lat>Share</Lat> ← <Lat>Save Video</Lat></Note>
    </>
  );
};

// ── 11 · call to action ───────────────────────────────────────────────────────────────────────────────────────
const Cta: React.FC<{ t: number }> = ({ t }) => {
  const a = pop(t, K.done - 0.1, 0.5);
  const b = pop(t, K.want - 0.4, 0.5);
  const c = pop(t, K.rest - 0.1, 0.5);
  return (
    <>
      <div style={{ position: "absolute", left: 40, right: 40, top: 360, textAlign: "center", opacity: clamp(a * 1.5), transform: `scale(${0.7 + 0.3 * a})` }}>
        <Fa size={210}><Mark t={t} t0={K.done + 0.15}>همین!</Mark></Fa>
      </div>
      <div style={{ position: "absolute", left: 60, width: 860, top: 720, display: "flex", justifyContent: "center", gap: 14, direction: "rtl" }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const k = pop(t, K.done + 0.2 + i * 0.1, 0.4);
          return <div key={i} style={{ width: 120, height: 120, borderRadius: 34, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, boxShadow: "0 16px 40px rgba(17,17,22,.25)" }}><Ico k="check" s={60} c={C.accent} /></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 60, width: 860, top: 900, textAlign: "center", opacity: clamp(b * 1.5), transform: `translateY(${(1 - b) * 40}px)` }}>
        <Fa size={72}>فقط بگو <span style={{ color: C.accentInk }}>چی می‌خوای</span></Fa>
      </div>
      <In t={t} t0={K.rest - 0.1} style={{ left: 250, top: 1080, width: 480, height: 150 }}>
        <div style={{ height: 150, borderRadius: 36, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, boxShadow: `0 24px 50px ${accentA(0.3)}`, transform: `scale(${1 + 0.05 * Math.sin(t * 3) * c})` }}>
          <div style={{ width: 84, height: 84, borderRadius: 26, background: CL.orange, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico k="bolt" s={48} c="#fff" /></div>
          <Fa size={50} w={800} color="#fff">بقیه‌ش با <Lat>Claude</Lat></Fa>
        </div>
      </In>
    </>
  );
};

// ── captions (from captions.json: shown words, keyword spans, real times) ─────────────────────────────────────
const isLat = (w: string) => /^[A-Za-z0-9.+#\- ]+$/.test(w);
const CAP_BOTTOM = 1665;
const Captions: React.FC<{ t: number }> = ({ t }) => {
  if (t < S(2) - 0.1) return null;
  const ch = CAPTIONS.find((c) => t >= c.s - 0.03 && t < c.e);
  if (!ch) return null;
  const k = eo(ramp(t, ch.s - 0.03, ch.s + 0.18));
  // consecutive Latin words («Sign up», «Commit changes») become one left-to-right group, so RTL flow keeps their order
  const ws: { w: string; kw: boolean; s: number }[] = [];
  for (const x of ch.words) {
    const w = x.w.replace(/[.،,؛:!؟?]$/, "").replace(/^\*|\*$/g, "");
    const prev = ws[ws.length - 1];
    if (prev && isLat(w) && isLat(prev.w)) prev.w += " " + w;
    else ws.push({ w, kw: x.kw, s: x.s });
  }
  return (
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 1920 - CAP_BOTTOM, display: "flex", justifyContent: "center" }}>
      <div style={{ maxWidth: 960, padding: "12px 30px", borderRadius: 28, background: "rgba(255,255,255,.95)", boxShadow: "0 16px 40px rgba(60,48,20,.14)", border: `1px solid ${C.line}`, direction: "rtl", fontFamily: FA, fontWeight: 700, fontSize: 48, lineHeight: 1.35, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 20}px) scale(${0.94 + 0.06 * k})` }}>
        {ws.map((w, i) => {
          const lat = isLat(w.w);
          return (
            <span key={i} style={{ display: "inline-block", marginLeft: i < ws.length - 1 ? 13 : 0, color: t >= w.s - 0.03 ? (w.kw ? C.accentInk : C.ink) : "rgba(17,17,22,.25)", fontFamily: lat ? LATIN : FA, direction: lat ? "ltr" : "rtl" }}>
              {lat ? w.w : faNum(w.w)}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const V05At: React.FC<{ t: number }> = ({ t }) => {
  const punches = [K.sentence, K.five, K.closet, K.signupBtn, K.code, K.plus, K.create, K.link, K.commit, K.codeTab, K.connect, K.put, K.prompt, K.download, K.done];
  const pk = punches.reduce((m, p) => (t >= p ? Math.max(m, Math.exp(-(t - p) * 7)) : m), 0);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <Backdrop t={t} ghosts={GHOSTS} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.015 * Math.sin(t * 0.4) + 0.02 * pk}) rotate(${0.2 * Math.sin(t * 0.33)}deg)`, transformOrigin: "50% 48%" }}>
        <Scene t={t} win={SC.hook}><Hook t={t} /></Scene>
        <Scene t={t} win={SC.road}><Road t={t} /></Scene>
        <Scene t={t} win={SC.cloud}><CloudScene t={t} /></Scene>
        <Scene t={t} win={SC.signup}><Signup t={t} /></Scene>
        <Scene t={t} win={SC.repo}><Repo t={t} /></Scene>
        <Scene t={t} win={SC.upload}><UploadScene t={t} /></Scene>
        <Scene t={t} win={SC.connect}><Connect t={t} /></Scene>
        <Scene t={t} win={SC.key}><KeyScene t={t} /></Scene>
        <Scene t={t} win={SC.session}><Session t={t} /></Scene>
        <Scene t={t} win={SC.result}><Result t={t} /></Scene>
        <Scene t={t} win={SC.cta}><Cta t={t} /></Scene>
      </AbsoluteFill>
      <Captions t={t} />
    </AbsoluteFill>
  );
};

export const V05: React.FC<V05Props> = ({ times, silent }) => {
  const frame = useCurrentFrame();
  const ok = usePaperFonts();
  const t = times ? times[Math.min(frame, times.length - 1)] : frame / FPS;
  if (!ok) return <AbsoluteFill style={{ background: C.bg }} />;
  return (
    <TimeCtx.Provider value={{ t, frame }}>
      <V05At t={t} />
      {!times && !silent ? <Audio src={staticFile("v05/mix.wav")} /> : null}
    </TimeCtx.Provider>
  );
};
export const V05_DUR = DUR;
