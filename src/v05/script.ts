// v05 · «از صفر تا ویدیو با Claude» — a 9:16 tutorial in the Paper UI style.
// Word times come from the real narration (src/v05/vo.json, ElevenLabs alignment after tempo 1.08). No guessed times.
import VO from "./vo.json";
import CAPS from "./captions.json";

export const FPS = 30;
type VW = { w: string; s: number; e: number; line: number };
const WORDS = (VO as { words: VW[] }).words;
const clean = (w: string) => w.replace(/[:،,.؟?!"«»؛]/g, "");

/** start of word `txt` in narration line `line` (1-based); exact match first, then substring; n-th occurrence */
export const at = (line: number, txt: string, n = 0) => {
  const exact = WORDS.filter((x) => x.line === line && clean(x.w) === txt);
  const m = exact.length > n ? exact : WORDS.filter((x) => x.line === line && clean(x.w).includes(txt));
  if (!m[n]) throw new Error(`v05: no word «${txt}» in line ${line}`);
  return m[n].s;
};
export const S = (line: number) => WORDS.filter((x) => x.line === line)[0].s;
export const E = (line: number) => {
  const ws = WORDS.filter((x) => x.line === line);
  return ws[ws.length - 1].e;
};
export const VOICE_END = Math.max(...WORDS.map((w) => w.e));
export const DUR = +(VOICE_END + 1.6).toFixed(2);
export const FRAMES = Math.round(DUR * FPS);

export const SC = {
  hook: [0, S(3)],
  road: [S(3), S(4)],
  cloud: [S(4), S(5)],
  signup: [S(5), S(8)],
  repo: [S(8), S(10)],
  upload: [S(10), S(13)],
  connect: [S(13), S(15)],
  key: [S(15), S(16)],
  session: [S(16), S(18)],
  result: [S(18), S(19)],
  cta: [S(19), 999],
} as const;

export const K = {
  // hook
  phone: at(1, "گوشیت"),
  sentence: at(1, "جمله"),
  video: at(1, "ویدیو"),
  steps: at(2, "قدم‌به‌قدم"),
  zero: at(2, "صفر"),
  // road
  five: at(3, "پنج"),
  r1: at(3, "گیت‌هاب"),
  r2: at(3, "ریپو"),
  r3: at(3, "آپلود"),
  r4: at(3, "کلاد"),
  r5: at(3, "جمله"),
  // cloud
  closet: at(4, "کمد"),
  files: at(4, "فایل‌های"),
  stay: at(4, "می‌مونه"),
  claudeReads: at(4, "کلاد"),
  reads: at(4, "می‌خونه‌شون"),
  // signup
  step1: at(5, "قدم"),
  site: at(5, "سایت"),
  signupBtn: at(5, "ساین"),
  email: at(6, "ایمیلت"),
  pass: at(6, "رمز"),
  user: at(6, "اسم"),
  puzzle: at(7, "پازل"),
  human: at(7, "آدمی"),
  code: at(7, "کد"),
  enter: at(7, "وارد"),
  // repo
  step2: at(8, "قدم"),
  plus: at(8, "به‌علاوه"),
  newRepo: at(8, "نیو"),
  name: at(9, "اسم"),
  priv: at(9, "پرایوِت"),
  mine: at(9, "خودت"),
  create: at(9, "کریِیت"),
  // upload
  step3: at(10, "قدم"),
  empty: at(10, "خالی"),
  link: at(10, "آپلودینگ"),
  seven: at(11, "هفت"),
  together: at(11, "هم"),
  claudeMd: at(11, "کلاد"),
  six: at(11, "شیش"),
  wait: at(12, "صبر"),
  up: at(12, "آپلود"),
  commit: at(12, "کامیت"),
  // connect
  step4: at(13, "قدم"),
  app: at(13, "اپ"),
  codeTab: at(13, "کُد"),
  connect: at(14, "وصل"),
  allow: at(14, "اجازه"),
  repoAccess: at(14, "ریپوی"),
  // key
  narration: at(15, "نریشن"),
  eleven: at(15, "ایلِوِن"),
  settings: at(15, "تنظیمات"),
  put: at(15, "بذار"),
  // session
  step5: at(16, "قدم"),
  newSession: at(16, "جلسه‌ی"),
  pickRepo: at(16, "ریپوت"),
  write: at(16, "بنویس"),
  prompt: at(16, "این"),
  firstTime: at(17, "بار"),
  itself: at(17, "خودش"),
  setup: at(17, "راه"),
  // result
  minutes: at(18, "دقیقه"),
  getLink: at(18, "لینک"),
  open: at(18, "بازش"),
  download: at(18, "دانلود"),
  ready: at(18, "آماده‌ست"),
  // cta
  done: at(19, "همین"),
  want: at(19, "چی"),
  rest: at(19, "بقیه‌ش"),
  claudeEnd: at(19, "کلاد"),
};

export const GHOSTS: [number, string][] = [
  [-9, "VIDEO"], [S(3), "STEPS"], [S(4), "CLOUD"], [S(5), "SIGN UP"], [S(8), "REPO"], [S(10), "UPLOAD"],
  [S(13), "CONNECT"], [S(15), "KEY"], [S(16), "PROMPT"], [S(18), "READY"], [S(19), "DONE"],
];

export type CapWord = { w: string; kw: boolean; s: number; e: number };
export type Cap = { words: CapWord[]; s: number; e: number; line: number };
export const CAPTIONS = CAPS as Cap[];

/** Look frames (props { times }) */
export const LOOK = [
  0.05, K.sentence + 0.6, K.steps + 0.6, K.r5 + 0.6, K.reads + 0.6, K.signupBtn + 0.4, K.user + 0.8, K.code + 1.2,
  K.newRepo + 0.5, K.create + 0.6, K.link + 0.4, K.six + 0.6, K.commit + 0.6, K.codeTab + 0.4, K.repoAccess + 0.6,
  K.put, K.prompt + 0.8, K.setup + 0.3, K.download + 0.4, K.ready + 0.3, K.want + 0.5, DUR - 0.1,
].map((x) => +x.toFixed(3));
