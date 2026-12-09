import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 24 "Pipi bought the quantum dip" (9:16 cartoon scene, script WRITTEN BY CLAUDE, no narrator, perfect loop).
// HOOK RULE (owner, ep 21 worked because NFP was on screen in the first frame): FRAME 0 MUST SHOW THE TRENDING KEYWORD BIG. Here: a large news TV reading BREAKING NEWS / BITCOIN / QUANTUM FEARS + a cracked Bitcoin coin with a red arrow.
// FACTS (checked 2026-12-08 via web search): Bitcoin sold off hard on FEARS that quantum computing could one day break crypto encryption (+ an NSA warning, an AI rumor); no quantum computer has broken Bitcoin; OpenAI/Anthropic comments eased the fear and crypto bounced.
// So the on-screen text says FEARS and "NO HACK REPORTED"; the Angel says it out loud. No price is shown on screen (prices change by the hour).
// Gags: quantum chandelier thought bubble, a microwave blinking 12:00, a sad hacker ("PASSWORD: PIPI"), the Devil on top of the TV with a BUY THE DIP x10 sign, the Angel's FEAR / NOT A HACK sign, the RENT envelope flying into the trade,
// a flickering HOME / HOMELESS sign (Schrodinger's tenant), a dead cat that bounces (dead cat bounce), and the quantum chandelier showing ERROR: STUPIDITY OVERFLOW on the last line (+ EP 24 stamp).
// Line indexes: PIPI 0,2,6,8,10 / GRANDMA 1,3,7,9,11 / DEVIL 4 / ANGEL 5.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968", GOLD = "#f0b84a", QGOLD = "#d9a441";
const PX = 300, RX = 1200, TVX = 720, TVY = 900, ANX = 110;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["worried", "worried", "surprised", "worried", "happy", "worried", "worried", "sad", "happy", "worried", "worried", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "happy", "sly", "happy", "sly", "sly", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "neutral", "neutral", "worried", "neutral"];
const MR: Mood[] = ["neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_QC0 = ff(0, 0.55), T_MW = ff(1, 0.5), T_HACK = ff(3, 0.55), T_DEVIL = L[4].start - 8, T_ANGEL = L[5].start - 8, T_RENT = ff(6, 0.4), T_SCH = ff(7, 0.45), T_KNOCK = ff(7, 0.8);
const T_BOUNCE = ff(8, 0.2), T_CAT = ff(9, 0.35), T_QC = ff(11, 0.35), T_ERR = ff(11, 0.75);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const TV: React.FC<{ g: number }> = ({ g }) => {
  const scroll = (g * 4) % 900, pulse = 0.5 + 0.5 * Math.abs(Math.sin(g * 0.15));
  return (
    <g>
      <rect x={TVX - 290} y={TVY - 180} width={580} height={380} rx={24} fill="#2b3340" stroke={INK} strokeWidth={9} />
      <rect x={TVX - 266} y={TVY - 156} width={532} height={332} rx={12} fill="#10214a" />
      <rect x={TVX - 266} y={TVY - 156} width={532} height={50} fill={RED} opacity={0.55 + 0.45 * pulse} />
      <text x={TVX} y={TVY - 118} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#fff">BREAKING NEWS</text>
      <text x={TVX} y={TVY - 22} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={104} fill="#ffd400">BITCOIN</text>
      <text x={TVX} y={TVY + 56} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={58} fill="#ff6b7a">QUANTUM FEARS</text>
      <path d={`M ${TVX - 240},${TVY + 82} l 70,-6 l 40,22 l 60,-14 l 40,34 l 70,-20 l 50,30`} fill="none" stroke="#ff6b7a" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" opacity={0.9} />
      <rect x={TVX - 266} y={TVY + 136} width={532} height={40} fill="#fff" />
      <text x={TVX + 266 - scroll} y={TVY + 166} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#1b2340">CRYPTO SELLS OFF ON QUANTUM FEARS • NO HACK REPORTED • CRYPTO SELLS OFF ON QUANTUM FEARS • NO HACK REPORTED •</text>
      <rect x={TVX - 266} y={TVY + 136} width={0} height={40} />
      <rect x={TVX - 330} y={TVY - 190} width={40} height={400} fill="#e9d2a6" /><rect x={TVX + 290} y={TVY - 190} width={50} height={400} fill="#e9d2a6" />
      <rect x={TVX - 80} y={TVY + 200} width={160} height={18} rx={6} fill="#2b3340" stroke={INK} strokeWidth={5} />
    </g>
  );
};
const Coin: React.FC<{ g: number }> = ({ g }) => (
  <g transform={`translate(1180 1010) rotate(${Math.sin(g * 0.12) * 6})`}>
    <circle r={96} fill={GOLD} stroke={INK} strokeWidth={9} /><circle r={74} fill="none" stroke="#fff6c8" strokeWidth={5} />
    <text x={0} y={36} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={116} fill="#7a5a14">B</text>
    <path d="M -10,-92 L 14,-40 L -12,-6 L 20,40 L -4,92" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <g transform="translate(120 30)"><path d="M -18,-70 L 18,-70 L 18,0 L 40,0 L 0,56 L -40,0 L -18,0 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" transform={`translate(0 ${(g * 2) % 24})`} /></g>
  </g>
);
const Chandelier: React.FC<{ g: number }> = ({ g }) => (
  <g>
    <line x1={0} y1={-600} x2={0} y2={0} stroke={INK} strokeWidth={6} />
    {[[18, 96], [70, 74], [122, 52], [170, 32]].map(([y, rx], i) => <g key={i}><ellipse cx={0} cy={y} rx={rx} ry={14} fill={QGOLD} stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={y - 4} rx={rx * 0.7} ry={6} fill="#f6dc8a" /></g>)}
    {[-40, -14, 14, 40].map((x, i) => <line key={i} x1={x} y1={22} x2={x * 0.6} y2={176} stroke={INK} strokeWidth={4} />)}
    <circle cx={0} cy={196} r={18} fill="#8fd0ff" stroke={INK} strokeWidth={5} opacity={0.7 + 0.3 * Math.sin(g * 0.4)} />
    {[0, 1, 2, 3].map((i) => <path key={i} d="M0,-9 L2.5,-2.5 L9,0 L2.5,2.5 L0,9 L-2.5,2.5 L-9,0 L-2.5,-2.5 Z" fill="#ffd400" transform={`translate(${Math.cos(g * 0.2 + i * 1.6) * 80} ${60 + Math.sin(g * 0.3 + i) * 70}) scale(${0.7 + 0.5 * Math.sin(g * 0.4 + i)})`} />)}
  </g>
);
const QBubble: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_QC0, 9) * (1 - ramp(g, L[1].start - 2, L[1].start + 8));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(300 1160) scale(${k})`}>
      <circle cx={0} cy={190} r={12} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={6} cy={150} r={20} fill="#fff" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={190} ry={125} fill="#fff" stroke={INK} strokeWidth={6} />
      <g transform="translate(0 -92) scale(0.8)"><Chandelier g={g} /></g>
      <text x={0} y={86} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={36} fill={RED}>QUANTUM!</text>
    </g>
  );
};
const Microwave: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_MW, 9) * (1 - ramp(g, L[3].start - 2, L[3].start + 8));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(910 ${GROUND}) scale(${k})`}>
      <rect x={-100} y={-120} width={200} height={20} fill="#a8794a" stroke={INK} strokeWidth={5} /><rect x={-86} y={-100} width={14} height={100} fill="#a8794a" stroke={INK} strokeWidth={4} /><rect x={72} y={-100} width={14} height={100} fill="#a8794a" stroke={INK} strokeWidth={4} />
      <rect x={-96} y={-240} width={192} height={120} rx={10} fill="#d7dde6" stroke={INK} strokeWidth={6} />
      <rect x={-84} y={-228} width={116} height={96} rx={6} fill="#10162e" stroke={INK} strokeWidth={4} />
      <text x={-26} y={-168} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill="#2fe08a" opacity={Math.floor(g / 15) % 2 === 0 ? 1 : 0.15}>12:00</text>
      <circle cx={66} cy={-190} r={12} fill="#9aa3ad" stroke={INK} strokeWidth={4} /><circle cx={66} cy={-156} r={8} fill={RED} stroke={INK} strokeWidth={3} />
    </g>
  );
};
const Hacker: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_HACK, 9);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(640 ${GROUND}) scale(${k})`}>
      <path d="M -60,0 L -50,-110 Q 0,-150 50,-110 L 60,0 Z" fill="#1f2430" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={0} cy={-150} r={46} fill="#1f2430" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={-148} rx={30} ry={26} fill="#0a0d1a" />
      <circle cx={-12} cy={-152} r={6} fill="#fff" /><circle cx={12} cy={-152} r={6} fill="#fff" /><path d="M -12,-134 q 12,-8 24,0" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M 24,-146 q 6,14 0,20 q -8,-6 0,-20 z" fill="#8fd0ff" stroke={INK} strokeWidth={2} transform={`translate(0 ${(g * 2) % 30})`} />
      <rect x={-56} y={-64} width={112} height={66} rx={6} fill="#2b3340" stroke={INK} strokeWidth={5} /><rect x={-48} y={-58} width={96} height={46} rx={3} fill="#10162e" />
      <text x={0} y={-30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={13} fill="#2fe08a">PASSWORD: PIPI</text>
      <g transform="translate(-10 -240)">
        <path d="M -20,70 L 0,36 L 24,62 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-190} y={-44} width={380} height={86} rx={22} fill="#fff" stroke={INK} strokeWidth={6} />
        <text x={0} y={-6} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">PASSWORD: PIPI</text>
        <text x={0} y={28} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={28} fill={RED}>...I QUIT</text>
      </g>
    </g>
  );
};
const Phone: React.FC<{ g: number }> = ({ g }) => {
  const up = g >= T_BOUNCE, flat = g >= T_CAT;
  return (
    <g transform="rotate(6)">
      <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-282} width={140} height={254} rx={12} fill={up ? "#0f1f19" : "#2a0f16"} />
      <text x={0} y={-244} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#ffd400">BTC</text>
      {!up && <path d="M -56,-210 L -36,-196 L -18,-170 L 0,-150 L 20,-120 L 40,-96 L 56,-72" fill="none" stroke="#ff6b7a" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />}
      {up && !flat && (<g><path d="M -56,-90 L -34,-110 L -12,-100 L 12,-150 L 34,-140 L 56,-200" fill="none" stroke="#2fe08a" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" /><text x={0} y={-52} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill="#2fe08a">BOUNCE!</text></g>)}
      {flat && (<g><path d="M -56,-120 L -20,-124 L 20,-118 L 56,-122" fill="none" stroke="#9aa3ad" strokeWidth={8} strokeLinecap="round" /><text x={0} y={-62} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#9aa3ad">...</text></g>)}
    </g>
  );
};
const DevilSign: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-110} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <rect x={-135} y={-300} width={270} height={190} rx={14} fill={RED} stroke={INK} strokeWidth={7} />
    <text x={0} y={-236} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={42} fill="#fff">BUY THE DIP</text>
    <text x={0} y={-150} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={90} fill="#ffd400">10x</text>
  </g>
);
const AngelSign: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-100} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <rect x={-150} y={-290} width={300} height={190} rx={14} fill="#fff" stroke={INK} strokeWidth={7} />
    <text x={0} y={-226} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={60} fill={RED}>FEAR</text>
    <text x={0} y={-150} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={GREEN}>NOT A HACK</text>
  </g>
);
const Rent: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_RENT, T_RENT + 30);
  if (u <= 0 || u >= 1) return null;
  return (
    <g transform={`translate(${lerp(300, 640, u)} ${lerp(1780, 1700, u) - 260 * Math.sin(Math.PI * u)}) rotate(${u * 360})`}>
      <rect x={-60} y={-40} width={120} height={80} rx={6} fill="#fffbea" stroke={INK} strokeWidth={5} /><path d="M -60,-40 L 0,10 L 60,-40" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <text x={0} y={30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill={RED}>RENT</text>
    </g>
  );
};
const Schro: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_SCH, 9) * (1 - ramp(g, L[8].start - 2, L[8].start + 8));
  if (k < 0.02) return null;
  const home = Math.floor((g - T_SCH) / 9) % 2 === 0;
  const kn = pop(g, T_KNOCK, 7) * (1 - ramp(g, L[8].start - 2, L[8].start + 8));
  return (
    <g>
      <g transform={`translate(${PX} 1760) scale(${k}) rotate(-3)`}>
        <path d="M -70,-80 L -50,-120 M 70,-80 L 50,-120" stroke={INK} strokeWidth={5} />
        <rect x={-150} y={-52} width={300} height={104} rx={14} fill="#fff" stroke={INK} strokeWidth={7} />
        <text x={0} y={16} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={homeFs(home)} fill={home ? GREEN : RED}>{home ? "HOME" : "HOMELESS"}</text>
      </g>
      {kn > 0.02 && (
        <g transform={`translate(1000 1560) scale(${kn}) rotate(8)`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={72} fill={RED} stroke={INK} strokeWidth={8} paintOrder="stroke">KNOCK</text>
          <text x={20} y={72} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={72} fill={RED} stroke={INK} strokeWidth={8} paintOrder="stroke">KNOCK</text>
        </g>
      )}
    </g>
  );
};
const homeFs = (home: boolean) => (home ? 64 : 44);
const Cat: React.FC<{ g: number }> = ({ g }) => {
  const u = g - T_CAT;
  if (u < 0 || u > 95) return null;
  const hop = Math.abs(Math.sin(u * 0.17)) * 260 * Math.exp(-u / 38), x = lerp(820, 520, ramp(g, T_CAT, T_CAT + 90));
  return (
    <g transform={`translate(${x} ${GROUND - 70 - hop}) rotate(${Math.sin(u * 0.2) * 14})`}>
      <path d="M 54,6 q 50,-20 36,-60" fill="none" stroke="#8a8f99" strokeWidth={12} strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={62} ry={38} fill="#a9afb9" stroke={INK} strokeWidth={6} />
      <circle cx={-66} cy={-22} r={30} fill="#a9afb9" stroke={INK} strokeWidth={6} /><path d="M -88,-44 L -82,-72 L -62,-48 M -62,-48 L -46,-70 L -44,-42" fill="#a9afb9" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -78,-32 l 12,12 m 0,-12 l -12,12 M -58,-32 l 12,12 m 0,-12 l -12,12" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M -30,30 L -34,76 M 20,30 L 24,76 M -80,-6 L -108,-32" stroke="#8a8f99" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};
const QC: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_QC, 9), er = pop(g, T_ERR, 8);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(900 1180) scale(${k})`}>
      <Chandelier g={g} />
      {er > 0.02 && (
        <g transform={`translate(0 330) scale(${er})`}>
          <path d="M -20,-52 L 0,-86 L 24,-52 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-200} y={-50} width={400} height={110} rx={20} fill="#fff" stroke={RED} strokeWidth={8} />
          <text x={0} y={-8} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill={RED}>ERROR:</text>
          <text x={0} y={38} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">STUPIDITY OVERFLOW</text>
        </g>
      )}
      {er > 0.02 && [0, 1, 2].map((i) => { const u = ((g * 1.4 + i * 36) % 100) / 100; return <circle key={i} cx={-30 + i * 30 + Math.sin(u * 6 + i) * 10} cy={170 - u * 120} r={14 + u * 22} fill="#3a3f4a" stroke={INK} strokeWidth={3} opacity={0.8 - u * 0.75} />; })}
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
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, dvk = pop(g, T_DEVIL, 8), ank = pop(g, T_ANGEL, 8);
  return (
    <g>
      <Room />
      <TV g={g} />
      <Coin g={g} />
      <Microwave g={g} />
      <Hacker g={g} />
      <QC g={g} />
      {dvk > 0.02 && (
        <Devil x={TVX + 140} y={TVY - 180} s={0.8 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 11 ? 0.5 : 0} bob={Math.sin(g / 7) * 3}
          armR={105} armL={14} holdR={<DevilSign />} />
      )}
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 0]} bob={Math.sin(g / 14) * 3} headTilt={3}
        sweat={c <= 6 ? 0.6 : 0.3} armR={40} elbowR={60} armL={c === 8 ? 110 + 25 * Math.sin(g * 0.5) : 12} holdR={<Phone g={g} />} />
      <Schro g={g} />
      {ank > 0.02 && (
        <Angel x={ANX} y={GROUND} s={0.8 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={105} armL={14} holdR={<AngelSign />} />
      )}
      <QBubble g={g} />
      <Rent g={g} />
      <Cat g={g} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [700, 1450, 1.15], a2: [700, 1450, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [800, 1650, 1.15], b2: [800, 1650, 1.2] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [700, 1700, 1.2], b2: [700, 1700, 1.25] },
  { a: [840, 800, 2.0], a2: [840, 800, 2.2] },
  { a: [140, 1950, 2.2], a2: [140, 1950, 2.4] },
  { a: [450, 1650, 1.2], a2: [450, 1650, 1.35] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [330, 1700, 1.9], b2: [330, 1700, 2.05] },
  { a: [450, 1700, 2.0], a2: [450, 1700, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [650, 1750, 1.15], b2: [650, 1750, 1.2] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.25, b: [900, 1450, 1.1], b2: [900, 1450, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_DEVIL + 8, T_HACK, T_KNOCK, T_CAT, T_ERR].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 24</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 3), "sfx_thump", 0.5], [at(0, 12), "sfx_sad", 0.3], [T_QC0, "sfx_sparkle", 0.4],
  [T_MW, "sfx_pop", 0.5], [L[1].end + 1, "sfx_burn", 0.6], [T_HACK, "sfx_pop", 0.5], [T_HACK + 6, "sfx_sad", 0.3], [L[3].end + 1, "sfx_burn", 0.7], [L[3].end + 7, "sfx_rimshot", 0.45],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4], [T_RENT, "sfx_whoosh", 0.5], [T_RENT + 28, "sfx_coin", 0.5],
  [T_SCH, "sfx_pop", 0.5], [T_SCH + 9, "sfx_click", 0.4], [T_SCH + 18, "sfx_click", 0.4], [T_KNOCK, "sfx_thump", 0.6], [T_KNOCK + 6, "sfx_thump", 0.6], [L[7].end + 1, "sfx_burn", 0.7], [L[7].end + 7, "sfx_rimshot", 0.5],
  [T_BOUNCE, "sfx_boing", 0.6], [T_CAT, "sfx_boing", 0.6], [T_CAT + 14, "sfx_boing", 0.5], [T_CAT + 30, "sfx_boing", 0.4], [L[9].end + 1, "sfx_burn", 0.7],
  [T_QC, "sfx_pop", 0.5], [T_QC + 3, "sfx_sparkle", 0.4], [T_ERR, "sfx_thump", 0.8], [T_ERR + 3, "sfx_sad", 0.4], [L[11].end + 1, "sfx_burn", 0.8], [L[11].end + 7, "sfx_rimshot", 0.5], [at(11, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep24-quantum-dip/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
