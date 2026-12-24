import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 25 "Pipi bought gold" (9:16 cartoon scene, script WRITTEN BY CLAUDE, no narrator, perfect loop).
// HOOK RULE: FRAME 0 shows the trending keyword BIG: a news TV reading BREAKING NEWS / GOLD / FED HIKE BETS (+ ticker). Facts (web search 2026-12-23): the Fed hiked on 9 Dec, markets price more hikes, the dollar is strong, gold has slid to
// multi-week lows two weeks running, the PCE inflation report is due this week. No prices on screen. The Angel's line is the true bit: gold pays no interest, so rising rates are a headwind.
// Gags: gold bar on the floor (turns into a ROCK + a VAULT with a fee tag), PIPI'S HAIRLINE chart with an arrow at his one hair, Devil on a pile of gold bars with a GOLD SALE 10x sign, Angel's GOLD PAYS NO INTEREST sign,
// a PCE calendar page, the three milk cartons (ep 17 callback), a falling GOLD chart with a 3-WEEK LOW banner, Pipi cradling the pet rock, a couch with a SAFE HAVEN / RENT sign on the last line (+ EP 25 stamp).
// Line indexes: PIPI 0,2,6,8,10 / GRANDMA 1,3,7,9,11 / DEVIL 4 / ANGEL 5.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968", GOLD = "#f0b84a";
const PX = 300, RX = 1200, TVX = 880, TVY = 900, ANX = 110, BARX = 540, PILEX = 700, BX = 420, BY = 1100;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "worried", "happy", "worried", "happy", "worried", "happy", "sad", "sad", "sad", "worried", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "sly", "sly", "sly", "sly", "sly", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "worried", "neutral", "neutral", "neutral"];
const MR: Mood[] = ["neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_HAIR = ff(1, 0.6), T_ROCK = ff(3, 0.45), T_VAULT = ff(3, 0.7), T_DEVIL = L[4].start - 8, T_ANGEL = L[5].start - 8, T_PCE = ff(6, 0.4), T_MILK = ff(7, 0.6), T_LOW = ff(8, 0.4), T_HOLD = L[9].start, T_SAFE = ff(11, 0.45);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const TV: React.FC<{ g: number }> = ({ g }) => {
  const scroll = (g * 4) % 1000, pulse = 0.5 + 0.5 * Math.abs(Math.sin(g * 0.15));
  return (
    <g>
      <rect x={TVX - 290} y={TVY - 180} width={580} height={380} rx={24} fill="#2b3340" stroke={INK} strokeWidth={9} />
      <rect x={TVX - 266} y={TVY - 156} width={532} height={332} rx={12} fill="#10214a" />
      <rect x={TVX - 266} y={TVY - 156} width={532} height={50} fill={RED} opacity={0.55 + 0.45 * pulse} />
      <text x={TVX} y={TVY - 118} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#fff">BREAKING NEWS</text>
      <text x={TVX} y={TVY - 6} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={124} fill="#ffd400">GOLD</text>
      <text x={TVX} y={TVY + 62} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={54} fill="#ff6b7a">FED HIKE BETS</text>
      <path d={`M ${TVX - 240},${TVY + 84} l 70,-6 l 40,22 l 60,-14 l 40,34 l 70,-20 l 50,30`} fill="none" stroke="#ff6b7a" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />
      <rect x={TVX - 266} y={TVY + 136} width={532} height={40} fill="#fff" />
      <text x={TVX + 266 - scroll} y={TVY + 166} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#1b2340">GOLD SLIDES • DOLLAR STRONG • PCE INFLATION REPORT THIS WEEK • GOLD SLIDES • DOLLAR STRONG • PCE INFLATION REPORT THIS WEEK •</text>
      <rect x={TVX - 330} y={TVY - 190} width={40} height={400} fill="#e9d2a6" /><rect x={TVX + 290} y={TVY - 190} width={50} height={400} fill="#e9d2a6" />
      <rect x={TVX - 80} y={TVY + 200} width={160} height={18} rx={6} fill="#2b3340" stroke={INK} strokeWidth={5} />
    </g>
  );
};
const Bar: React.FC<{ x: number; y: number; s?: number; g?: number }> = ({ x, y, s = 1, g = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -110,0 L -80,-90 L 80,-90 L 110,0 Z" fill="#ffd24a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -76,-80 L 70,-80 L 62,-60 L -66,-60 Z" fill="#fff3b0" opacity={0.8} />
    <text x={0} y={-24} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#7a5a14">GOLD</text>
    <path d="M 70,-110 l 6,16 l 16,6 l -16,6 l -6,16 l -6,-16 l -16,-6 l 16,-6 z" fill="#fff" stroke={INK} strokeWidth={2} transform={`scale(${0.7 + 0.4 * Math.sin(g * 0.3)})`} />
  </g>
);
const FloorGold: React.FC<{ g: number }> = ({ g }) => {
  if (g >= T_HOLD) return null;
  const rock = g >= T_ROCK, k = pop(g, T_ROCK, 8), vk = pop(g, T_VAULT, 9) * (1 - ramp(g, L[4].start - 6, L[4].start + 4));
  return (
    <g>
      {!rock && <Bar x={BARX} y={GROUND} g={g} />}
      {rock && (
        <g transform={`translate(${BARX} ${GROUND}) scale(${Math.max(0.01, k)})`}>
          <path d="M -100,0 L -90,-60 L -40,-96 L 30,-90 L 90,-50 L 104,0 Z" fill="#8a8f99" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -40,-96 L -10,-50 L 30,-90 M -10,-50 L -20,0" fill="none" stroke="#6b7079" strokeWidth={5} />
          <rect x={-50} y={-50} width={100} height={34} rx={6} fill="#fff" stroke={INK} strokeWidth={4} /><text x={0} y={-26} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill={RED}>ROCK</text>
        </g>
      )}
      {vk > 0.02 && (
        <g transform={`translate(830 ${GROUND}) scale(${vk})`}>
          <rect x={-110} y={-230} width={220} height={230} rx={14} fill="#9aa3ad" stroke={INK} strokeWidth={8} />
          <circle cx={0} cy={-130} r={54} fill="#6b7079" stroke={INK} strokeWidth={7} /><circle cx={0} cy={-130} r={12} fill={INK} /><path d="M 0,-130 L 0,-166" stroke="#ffd400" strokeWidth={7} strokeLinecap="round" />
          <text x={0} y={-184} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#fff">VAULT</text>
          <g transform="translate(70 -30) rotate(10)"><rect x={-70} y={-24} width={140} height={48} rx={8} fill="#fff59a" stroke={INK} strokeWidth={4} /><text x={0} y={9} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill={RED}>FEE: $$</text></g>
        </g>
      )}
    </g>
  );
};
const Board: React.FC<{ children: React.ReactNode; k: number; w?: number }> = ({ children, k, w = 330 }) => (
  <g transform={`translate(${BX} ${BY}) scale(${k})`}>
    <rect x={-w / 2} y={-130} width={w} height={260} rx={14} fill="#fff" stroke={INK} strokeWidth={8} />
    {children}
  </g>
);
const Hair: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_HAIR, 9) * (1 - ramp(g, L[2].end - 2, L[2].end + 8));
  if (k < 0.02) return null;
  return (
    <g>
      <Board k={k}>
        <text x={0} y={-86} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">PIPI'S HAIRLINE</text>
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-120 + i * 42} y={-60 + i * 22} width={22} height={30 + i * 8} fill={RED} stroke={INK} strokeWidth={3} />)}
        <text x={96} y={104} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={RED}>-99%</text>
      </Board>
      <g transform={`translate(${PX + 6} 1290) scale(${k})`}><path d="M -22,-30 L -8,-30 L -8,-80 L 8,-80 L 8,-30 L 22,-30 L 0,6 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
    </g>
  );
};
const Cal: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_PCE, 9) * (1 - ramp(g, L[7].start - 2, L[7].start + 8));
  if (k < 0.02) return null;
  return (
    <Board k={k} w={300}>
      <rect x={-150} y={-130} width={300} height={64} rx={12} fill={RED} stroke={INK} strokeWidth={6} />
      <text x={0} y={-84} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill="#fff">THIS WEEK</text>
      <text x={0} y={30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={104} fill="#1b2340">PCE</text>
      <text x={0} y={92} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#777">INFLATION</text>
    </Board>
  );
};
const LowChart: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_LOW, 9) * (1 - ramp(g, L[9].start + 30, L[9].start + 40));
  if (k < 0.02) return null;
  return (
    <Board k={k}>
      <rect x={-150} y={-118} width={300} height={236} rx={8} fill="#10162e" />
      <text x={-130} y={-80} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#ffd400">GOLD</text>
      <path d="M -130,-50 L -80,-30 L -40,-44 L 0,10 L 40,-6 L 90,60 L 130,40" fill="none" stroke="#ff6b7a" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <g transform="translate(0 84) rotate(-3)"><rect x={-138} y={-26} width={276} height={52} rx={8} fill="#ffd400" stroke={INK} strokeWidth={5} /><text x={0} y={12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill={RED}>3-WEEK LOW</text></g>
    </Board>
  );
};
const Pile: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_DEVIL, 8) * (1 - ramp(g, L[6].start - 4, L[6].start + 6));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(${PILEX} ${GROUND}) scale(${k})`}>
      <Bar x={-70} y={0} s={0.8} /><Bar x={70} y={0} s={0.8} /><Bar x={0} y={-72} s={0.8} g={g} />
    </g>
  );
};
const DevilSign: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-110} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <rect x={-135} y={-300} width={270} height={190} rx={14} fill={RED} stroke={INK} strokeWidth={7} />
    <text x={0} y={-236} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={46} fill="#fff">GOLD SALE</text>
    <text x={0} y={-150} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={90} fill="#ffd400">10x</text>
  </g>
);
const AngelSign: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-100} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <rect x={-150} y={-290} width={300} height={190} rx={14} fill="#fff" stroke={INK} strokeWidth={7} />
    <text x={0} y={-226} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={52} fill={GOLD}>GOLD PAYS</text>
    <text x={0} y={-150} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={48} fill={RED}>NO INTEREST</text>
  </g>
);
const PetRock: React.FC = () => (
  <g>
    <path d="M -56,-20 L -50,-62 L -16,-86 L 30,-80 L 58,-44 L 62,-14 Z" fill="#8a8f99" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={-14} cy={-52} r={11} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={22} cy={-50} r={11} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-12} cy={-50} r={5} fill={INK} /><circle cx={24} cy={-48} r={5} fill={INK} />
    <path d="M -10,-26 q 14,-12 28,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Milk: React.FC<{ g: number }> = ({ g }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = pop(g, T_MILK + i * 9, 8) * (1 - ramp(g, L[9].start, L[9].start + 8));
      if (k < 0.02) return null;
      return (
        <g key={i} transform={`translate(${860 + i * 66} ${GROUND}) scale(${k * 0.9})`}>
          <path d="M -30,0 L -30,-84 L -14,-104 L 14,-104 L 30,-84 L 30,0 Z" fill="#fbfbf8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-30} y={-58} width={60} height={36} fill="#5ab8ff" stroke={INK} strokeWidth={4} />
          <text x={0} y={-33} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#fff">MILK</text>
        </g>
      );
    })}
  </g>
);
const Haven: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_SAFE, 9);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(900 ${GROUND}) scale(${k})`}>
      <rect x={-190} y={-250} width={380} height={250} rx={40} fill="#7a3b3b" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={-120} width={300} height={120} rx={20} fill="#9b4a4a" stroke={INK} strokeWidth={8} />
      <rect x={-210} y={-170} width={70} height={170} rx={28} fill="#8a4646" stroke={INK} strokeWidth={8} /><rect x={140} y={-170} width={70} height={170} rx={28} fill="#8a4646" stroke={INK} strokeWidth={8} />
      <rect x={-180} y={-420} width={360} height={110} rx={14} fill="#1b2750" stroke={INK} strokeWidth={7} />
      <text x={0} y={-370} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={46} fill={GOLD}>SAFE HAVEN</text>
      <text x={0} y={-326} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#fff">RENT: $$$</text>
    </g>
  );
};
const Spoon: React.FC = () => (
  <g transform="rotate(-8)">
    <line x1={0} y1={0} x2={0} y2={-120} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={0} cy={-142} rx={24} ry={32} fill="#c98a4b" stroke={INK} strokeWidth={5} />
  </g>
);

const SceneW: React.FC<{ g: number }> = ({ g }) => {
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, dvk = pop(g, T_DEVIL, 8) * (1 - ramp(g, L[6].start - 4, L[6].start + 6)), ank = pop(g, T_ANGEL, 8);
  return (
    <g>
      <Room />
      <TV g={g} />
      <Hair g={g} />
      <Cal g={g} />
      <LowChart g={g} />
      <FloorGold g={g} />
      <Pile g={g} />
      {dvk > 0.02 && (
        <Devil x={PILEX} y={GROUND - 144 * dvk} s={0.8 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={0} bob={Math.sin(g / 7) * 3}
          armR={105} armL={14} holdR={<DevilSign />} />
      )}
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 0]} bob={Math.sin(g / 14) * 3} headTilt={3}
        sweat={c >= 5 ? 0.5 : 0} armR={g >= T_HOLD ? 60 : 40} elbowR={g >= T_HOLD ? 40 : 60} armL={c === 0 ? 100 + 20 * Math.sin(g * 0.4) : 12} holdR={g >= T_HOLD ? <PetRock /> : undefined} />
      {ank > 0.02 && (
        <Angel x={ANX} y={GROUND} s={0.8 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={105} armL={14} holdR={<AngelSign />} />
      )}
      <Milk g={g} />
      <Haven g={g} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [700, 1450, 1.15], a2: [700, 1450, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [450, 1500, 1.2], b2: [450, 1500, 1.3] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [650, 1750, 1.15], b2: [650, 1750, 1.2] },
  { a: [700, 1850, 1.9], a2: [700, 1850, 2.05] },
  { a: [140, 1950, 2.2], a2: [140, 1950, 2.4] },
  { a: [450, 1450, 1.2], a2: [450, 1450, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [800, 1650, 1.15], b2: [800, 1650, 1.2] },
  { a: [550, 1650, 1.15], a2: [550, 1650, 1.25] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [330, 1700, 1.9], b2: [330, 1700, 2.05] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.25, b: [900, 1550, 1.1], b2: [900, 1550, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_ROCK, T_DEVIL + 8, T_LOW, T_SAFE].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 25</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 3), "sfx_thump", 0.5], [at(0, 20), "sfx_sparkle", 0.4],
  [T_HAIR, "sfx_pop", 0.5], [T_HAIR + 3, "sfx_sad", 0.3], [L[1].end + 1, "sfx_burn", 0.7], [L[1].end + 7, "sfx_rimshot", 0.4],
  [T_ROCK, "sfx_thump", 0.7], [T_VAULT, "sfx_pop", 0.5], [L[3].end + 1, "sfx_burn", 0.8], [L[3].end + 7, "sfx_rimshot", 0.45],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4],
  [T_PCE, "sfx_pop", 0.5], [T_PCE + 3, "sfx_ding", 0.3], [T_MILK, "sfx_pop", 0.4], [T_MILK + 9, "sfx_pop", 0.4], [T_MILK + 18, "sfx_pop", 0.4], [L[7].end + 1, "sfx_burn", 0.8], [L[7].end + 7, "sfx_rimshot", 0.45],
  [T_LOW, "sfx_thump", 0.8], [T_LOW + 3, "sfx_sad", 0.4], [T_HOLD, "sfx_pop", 0.4], [L[9].end + 1, "sfx_burn", 0.8], [L[9].end + 7, "sfx_rimshot", 0.5],
  [T_SAFE, "sfx_pop", 0.5], [T_SAFE + 3, "sfx_coin", 0.4], [L[11].end + 1, "sfx_burn", 0.8], [L[11].end + 7, "sfx_rimshot", 0.5], [at(11, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep25-gold-fed/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
