import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 27 "Pipi's 2027 resolution" (9:16, script by Claude, perfect loop).
// Facts (web search 2027-01-01): stock markets closed today for New Year; crypto trades 24/7. No prices on screen.
// Line indexes: PIPI 0,2,6,10 / GRANDMA 1,3,7,9,11 / DEVIL 4,8 / ANGEL 5.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968";
const PX = 300, RX = 1200, TVX = 880, TVY = 900, ANX = 110, PILEX = 700, BX = 420, BY = 1100;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "worried", "happy", "worried", "happy", "worried", "happy", "sad", "happy", "worried", "neutral", "happy"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "sly", "sly", "happy", "sad", "sad", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "worried", "neutral", "happy", "happy"];
const MR: Mood[] = ["neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_NOTES = ff(1, 0.25), T_HOME = ff(1, 0.7), T_OLD = ff(3, 0.3), T_SOUP = ff(3, 0.7), T_DEVIL = L[4].start - 8, T_ANGEL = L[5].start - 8, T_SPREAD = ff(7, 0.25), T_SIT = ff(9, 0.65), T_WRITE = ff(11, 0.4);

const Txt: React.FC<{ x?: number; y: number; s: number; c?: string; children: React.ReactNode }> = ({ x = 0, y, s, c = "#1b2340", children }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={s} fill={c}>{children}</text>
);
const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const TV: React.FC<{ g: number }> = ({ g }) => {
  const scroll = (g * 4) % 1000, pulse = 0.5 + 0.5 * Math.abs(Math.sin(g * 0.15));
  const tick = "HAPPY NEW YEAR • STOCK MARKETS CLOSED JAN 1 • BACK MONDAY JAN 4 • HAPPY NEW YEAR • STOCK MARKETS CLOSED JAN 1";
  return (
    <g>
      <rect x={TVX - 290} y={TVY - 180} width={580} height={380} rx={24} fill="#2b3340" stroke={INK} strokeWidth={9} />
      <svg x={TVX - 266} y={TVY - 156} width={532} height={332} viewBox="0 0 532 332">
        <rect width={532} height={332} fill="#10214a" />
        <rect width={532} height={54} fill={RED} opacity={0.55 + 0.45 * pulse} />
        <Txt x={266} y={39} s={34} c="#fff">MARKETS CLOSED</Txt>
        <Txt x={266} y={150} s={100} c="#fff">NEW YEAR</Txt>
        <Txt x={266} y={272} s={130} c="#ffd400">2027</Txt>
        <rect y={292} width={532} height={40} fill="#fff" />
        <text x={532 - scroll} y={322} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#1b2340">{tick}</text>
      </svg>
      <rect x={TVX - 80} y={TVY + 200} width={160} height={18} rx={6} fill="#2b3340" stroke={INK} strokeWidth={5} />
    </g>
  );
};
const Board: React.FC<{ g: number; on: number; off: number; children: React.ReactNode }> = ({ g, on, off, children }) => {
  const k = pop(g, on, 9) * (1 - ramp(g, off, off + 8));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(${BX} ${BY}) scale(${k})`}>
      <rect x={-170} y={-135} width={340} height={270} rx={14} fill="#fff" stroke={INK} strokeWidth={8} />
      {children}
    </g>
  );
};
const Boards: React.FC<{ g: number }> = ({ g }) => (
  <g>
    <Board g={g} on={T_NOTES} off={L[2].start - 4}>
      <Txt y={-75} s={44}>WALLET</Txt>
      <Txt y={30} s={80} c={RED}>LINT</Txt>
      <Txt y={100} s={32}>(and one button)</Txt>
    </Board>
    <Board g={g} on={L[2].start + 4} off={T_OLD - 8}>
      <Txt y={-78} s={46}>THE PLAN</Txt>
      <path d="M -130,90 Q 30,80 70,20 T 130,-55" fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" />
      <Txt x={-40} y={10} s={44} c={GREEN}>+10% DAILY</Txt>
    </Board>
    <Board g={g} on={T_OLD} off={T_SOUP - 8}>
      <Txt y={-62} s={40}>BEST STREAK</Txt>
      <Txt y={55} s={120} c={RED}>2</Txt>
      <Txt y={108} s={32}>DAYS</Txt>
    </Board>
    <Board g={g} on={T_SOUP} off={L[4].start - 8}>
      <Txt y={-55} s={48}>DAY 2:</Txt>
      <Txt y={30} s={64} c={RED}>SUNDAY</Txt>
      <Txt y={100} s={32}>?!</Txt>
    </Board>
    <Board g={g} on={T_SPREAD} off={L[8].start - 8}>
      <Txt y={-60} s={56}>JAN 1</Txt>
      <Txt y={30} s={70} c={RED}>CLOSED</Txt>
      <Txt y={98} s={32}>Pipi is safe today</Txt>
    </Board>
    <Board g={g} on={L[9].start + 4} off={L[10].start - 4}>
      <Txt y={-35} s={90} c={GREEN}>EXIT</Txt>
      <path d="M -100,50 L 60,50 L 60,15 L 130,70 L 60,125 L 60,90 L -100,90 Z" fill={GREEN} stroke={INK} strokeWidth={6} />
    </Board>
    <Board g={g} on={T_WRITE} off={FILM_FRAMES}>
      <Txt y={-75} s={46}>2027 PLAN</Txt>
      <Txt y={-8} s={40} c={GREEN}>SMALL RISK</Txt>
      <Txt y={48} s={40} c={GREEN}>GOOD SETUPS</Txt>
      <Txt y={108} s={34} c={RED}>until Monday?</Txt>
    </Board>
  </g>
);
const Pile: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_DEVIL, 8) * (1 - ramp(g, L[10].start - 4, L[10].start + 6));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(${PILEX} ${GROUND}) scale(${k})`}>
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-110 + (i % 2) * 16} y={-24 * (i + 1)} width={204} height={24} rx={3} fill="#fdfcf5" stroke={INK} strokeWidth={5} />)}
    </g>
  );
};
const Sign: React.FC<{ a: string; b: string; bg: string; ca: string; cb: string }> = ({ a, b, bg, ca, cb }) => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-110} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <rect x={-145} y={-300} width={290} height={190} rx={14} fill={bg} stroke={INK} strokeWidth={7} />
    <Txt y={-230} s={42} c={ca}>{a}</Txt>
    <Txt y={-150} s={64} c={cb}>{b}</Txt>
  </g>
);
const Timer: React.FC<{ g: number }> = ({ g }) => (
  <g transform={`rotate(${Math.sin(g * 0.8) * 10})`}>
    <line x1={0} y1={0} x2={0} y2={-90} stroke="#b9763b" strokeWidth={10} strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4 + g * 0.05, r = 38 + 14 * Math.abs(Math.sin(g * 0.3 + i)); return <line key={i} x1={Math.cos(a) * 12} y1={-100 + Math.sin(a) * 12} x2={Math.cos(a) * r} y2={-100 + Math.sin(a) * r} stroke={i % 2 ? RED : "#ffd400"} strokeWidth={8} strokeLinecap="round" />; })}
  </g>
);
const BuySell: React.FC = () => (
  <g>
    <rect x={-48} y={-150} width={96} height={150} rx={16} fill="#2b3340" stroke={INK} strokeWidth={6} />
    <rect x={-36} y={-100} width={72} height={48} rx={10} fill={GREEN} />
    <Txt y={-65} s={32} c="#fff">BUY</Txt>
  </g>
);
const Confetti: React.FC<{ g: number }> = ({ g }) => (
  <g>
    {Array.from({ length: 36 }).map((_, i) => { const x = (i * 173) % 1440, y = 500 + ((i * 241 + g * (5 + (i % 4))) % 1800); return <rect key={i} x={x} y={y} width={18} height={10} fill={["#ffd400", RED, GREEN, "#3aa0ff"][i % 4]} transform={`rotate(${g * 6 + i * 40} ${x + 9} ${y + 5})`} />; })}
  </g>
);
const Spoon: React.FC = () => (
  <g transform="rotate(-8)">
    <line x1={0} y1={0} x2={0} y2={-120} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={0} cy={-142} rx={24} ry={32} fill="#c98a4b" stroke={INK} strokeWidth={5} />
  </g>
);

const SceneW: React.FC<{ g: number }> = ({ g }) => {
  const yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, ank = pop(g, T_ANGEL, 8);
  const dvk = pop(g, T_DEVIL, 8) * (1 - ramp(g, L[10].start - 4, L[10].start + 6)), sit = eout(ramp(g, T_SIT, T_SIT + 10));
  const hold = g < L[2].start ? <Timer g={g} /> : g >= L[6].start && g < L[8].start ? <BuySell /> : undefined;
  return (
    <g>
      <Room />
      <TV g={g} />
      <Boards g={g} />
      {g < L[2].end && <Confetti g={g} />}
      <Pile g={g} />
      {dvk > 0.02 && (
        <Devil x={PILEX} y={GROUND - 144 * dvk + 40 * sit} s={0.8 * dvk * (1 - 0.15 * sit)} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={sit} bob={Math.sin(g / 7) * 3 * (1 - sit)}
          armR={105 - 85 * sit} armL={14} holdR={sit > 0.5 ? undefined : g >= L[8].start - 3 ? <Sign a="CRYPTO" b="24/7" bg="#fff" ca="#1b2340" cb={RED} /> : <Sign a="RICH BY FEB" b="10x" bg={RED} ca="#fff" cb="#ffd400" />} />
      )}
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 0]} bob={Math.sin(g / 14) * 3} headTilt={3}
        sweat={g >= L[5].start && g < L[10].start ? 0.5 : 0} armR={hold ? 80 : 30} armL={g < L[1].start ? 100 + 20 * Math.sin(g * 0.4) : 12} holdR={hold} />
      {ank > 0.02 && (
        <Angel x={ANX} y={GROUND} s={0.8 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={105} armL={14} holdR={<Sign a="PLAN THE" b="LOSS" bg="#fff" ca="#1b2340" cb={RED} />} />
      )}
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [700, 1450, 1.15], a2: [700, 1450, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.25, b: [500, 1450, 1.25], b2: [500, 1450, 1.35] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [500, 1450, 1.25], b2: [500, 1450, 1.35] },
  { a: [700, 1850, 1.9], a2: [700, 1850, 2.05] },
  { a: [140, 1950, 2.2], a2: [140, 1950, 2.4] },
  { a: [370, 1700, 1.7], a2: [370, 1700, 1.85] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [450, 1450, 1.2], b2: [450, 1450, 1.3] },
  { a: [700, 1850, 1.9], a2: [700, 1850, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.55, b: [700, 1950, 1.8], b2: [700, 1950, 1.95] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.3, b: [600, 1500, 1.15], b2: [600, 1500, 1.22] },
];
const mk = (from: number, to: number, c0: Cam, c1: Cam, shakes: number[] = []): ShotDef => ({
  from, to, z0: 1, z1: 1,
  render: (l, p) => {
    const g = from + l, e = eio(p), cx = lerp(c0[0], c1[0], e), cy = lerp(c0[1], c1[1], e), z = lerp(c0[2], c1[2], e);
    let sx = 0, sy = 0;
    for (const b of shakes) if (g >= b) { const d = Math.exp(-(g - b) / 4) * 18; sx += Math.sin((g - b) * 2.3) * d; sy += Math.cos((g - b) * 3.1) * d * 0.7; }
    return <g transform={`translate(${VW / 2 + sx} ${VH / 2 + sy}) scale(${z}) translate(${-cx} ${-cy})`}><SceneW g={g} /></g>;
  },
});
const SHOTS: ShotDef[] = [];
for (let i = 0; i < L.length; i++) {
  const from = i === 0 ? 0 : L[i].start - 3, to = i === L.length - 1 ? FILM_FRAMES + 1 : L[i + 1].start - 3, pl = PLAN[Math.min(i, PLAN.length - 1)];
  const sh = (i === 0 ? [0] : []).concat([T_HOME, T_DEVIL + 8, T_SPREAD, T_SIT].filter((s) => s >= from && s < to));
  if (pl.split && pl.b && pl.b2) { const mid = Math.round(from + (to - from) * pl.split); SHOTS.push(mk(from, mid, pl.a, pl.a2, sh.filter((x) => x < mid)), mk(mid, to, pl.b, pl.b2, sh.filter((x) => x >= mid))); }
  else SHOTS.push(mk(from, to, pl.a, pl.a2, sh));
}

const Subs: React.FC<{ f: number }> = ({ f }) => {
  const i = L.findIndex((l) => f >= l.start - 2 && f <= l.end + 6);
  if (i < 0) return null;
  const l = L[i], words = l.text.split(" "), chunks: string[] = [];
  for (let k = 0; k < words.length; k += 4) chunks.push(words.slice(k, k + 4).join(" "));
  let acc = 0, show = chunks[chunks.length - 1];
  for (const c of chunks) { acc += c.length; if ((f - l.start) / Math.max(1, l.end - l.start) <= acc / l.text.length) { show = c; break; } }
  return <div style={{ position: "absolute", left: 80, right: 80, top: 1690, textAlign: "center", fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 92, lineHeight: 1.1, color: COL[l.who] ?? "#fff", WebkitTextStroke: "14px #0a0d1a", paintOrder: "stroke fill", textTransform: "uppercase" }}>{show}</div>;
};
const Stamp: React.FC<{ f: number }> = ({ f }) => {
  const t0 = at(L.length - 1, 0);
  if (f < t0) return null;
  const k = 1 + 0.6 * (1 - eout(ramp(f, t0, t0 + 10))), sh = Math.exp(-(f - t0) / 4) * 14 * Math.sin((f - t0) * 2.3);
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 27</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 3), "sfx_thump", 0.5], [at(0, 24), "sfx_ding", 0.4],
  [T_NOTES, "sfx_pop", 0.5], [T_HOME, "sfx_thump", 0.6], [L[1].end + 1, "sfx_burn", 0.7], [L[1].end + 7, "sfx_rimshot", 0.4],
  [T_OLD, "sfx_pop", 0.5], [T_SOUP, "sfx_sad", 0.3], [L[3].end + 1, "sfx_burn", 0.8], [L[3].end + 7, "sfx_rimshot", 0.45],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4], [at(6, 0), "sfx_coin", 0.4],
  [T_SPREAD, "sfx_buzz", 0.4], [L[7].end + 1, "sfx_burn", 0.8], [L[7].end + 7, "sfx_rimshot", 0.45],
  [T_SIT, "sfx_thud", 0.7], [T_SIT + 8, "sfx_sad", 0.4], [T_WRITE, "sfx_pop", 0.5], [T_WRITE + 3, "sfx_ding", 0.4], [L[11].end + 1, "sfx_rimshot", 0.5], [at(11, 0), "sfx_thump", 0.6],
];

const Frame: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#0e1329" }}>
    <Shots f={f} shots={SHOTS} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    <AbsoluteFill style={{ background: "#ff2d3d", opacity: 0.5 * (1 - ramp(f, 0, 10)) }} />
    <AbsoluteFill style={{ background: "#fff", opacity: 0.8 * (1 - ramp(f, 0, 5)) }} />
    <Subs f={f} />
    <Stamp f={f} />
  </AbsoluteFill>
);

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const back = ramp(f, FILM_FRAMES - 16, FILM_FRAMES - 2); // 0 -> 1: last frame == first frame
  return (
    <AbsoluteFill style={{ background: "#0e1329" }}>
      <Frame f={f} />
      {back > 0 && <AbsoluteFill style={{ opacity: back }}><Frame f={0} /></AbsoluteFill>}
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep27-new-year/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
