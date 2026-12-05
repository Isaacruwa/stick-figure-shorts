import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 21 "Pipi traded the news" (9:16 cartoon scene, script WRITTEN BY CLAUDE in the style of the owner's scripts, no narrator, perfect loop).
// 3 AM living room: a news TV (BREAKING NEWS / NFP) and a night window on the wall. Pipi stands with his phone (NFP countdown). Grandma walks in. The Devil stands on top of the TV holding a FREE MONEY sign (not on a shoulder), the Angel stands on the floor.
// Gags: Grandma's dream bubble of sleeping farmers + a sleeping chicken (non-farm payroll), flashing BUY / SELL buttons, a flipping coin, the phone spikes then shows -$150, a little STOP LOSS sign hops out of the window,
// a stopwatch then a PERSONAL BEST medal ("fastest you've ever finished anything") + EP 21 stamp. Line indexes: PIPI 0,2,6,8,10 / GRANDMA 1,3,7,9,11 / DEVIL 4 / ANGEL 5.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#2fe08a", GOLD = "#f0b84a";
const PX = 360, RX = 1200, TVX = 650, TVY = 900, ANX = 110;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "worried", "happy", "neutral", "happy", "worried", "surprised", "worried", "happy", "worried", "sad", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "happy", "sly", "happy", "sly", "sly", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "worried", "neutral", "worried", "neutral"];
const MR: Mood[] = ["neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_WALK = ff(0, 0.5), T_ARRIVE = T_WALK + 44, T_DREAM = ff(3, 0.35), T_DEVIL = L[4].start - 8, T_ANGEL = L[5].start - 8, T_BTN = L[6].start, T_COIN = ff(7, 0.3);
const T_SPIKE = ff(8, 0.3), T_JUMP = ff(9, 0.5), T_LOSS = ff(10, 0.35), T_MEDAL = ff(11, 0.55);

const Room: React.FC<{ g: number }> = ({ g }) => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
    <rect x={1010} y={630} width={320} height={340} rx={14} fill="#8a5a2e" stroke={INK} strokeWidth={8} />
    <rect x={1030} y={650} width={280} height={300} rx={6} fill="#1b2a5a" />
    {[[1070, 700], [1140, 760], [1200, 690], [1280, 790], [1090, 850], [1250, 880]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={3 + (i % 2)} fill="#fff" opacity={0.6 + 0.4 * Math.sin(g * 0.2 + i)} />)}
    <circle cx={1245} cy={725} r={32} fill="#fff6c8" /><circle cx={1257} cy={715} r={28} fill="#1b2a5a" />
    <line x1={1170} y1={650} x2={1170} y2={950} stroke="#8a5a2e" strokeWidth={8} /><rect x={1000} y={950} width={340} height={22} rx={8} fill="#a8794a" stroke={INK} strokeWidth={6} />
    <path d="M 1030,650 q 30,150 0,300 l -30,0 l 0,-300 z M 1310,650 q -30,150 0,300 l 30,0 l 0,-300 z" fill="#d9283b" stroke={INK} strokeWidth={4} opacity={0.9} />
  </g>
);
const TV: React.FC<{ g: number }> = ({ g }) => {
  const scroll = (g * 4) % 760;
  return (
    <g>
      <rect x={TVX - 220} y={TVY - 135} width={440} height={290} rx={20} fill="#2b3340" stroke={INK} strokeWidth={8} />
      <rect x={TVX - 200} y={TVY - 115} width={400} height={250} rx={10} fill="#10214a" />
      <text x={TVX - 180} y={TVY - 40} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={78} fill="#ffd400">NFP</text>
      <text x={TVX + 188} y={TVY - 70} textAnchor="end" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill={RED}>3:00 AM</text>
      <rect x={TVX - 200} y={TVY + 28} width={400} height={50} fill={RED} opacity={0.5 + 0.5 * Math.abs(Math.sin(g * 0.15))} />
      <text x={TVX} y={TVY + 66} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#fff">BREAKING NEWS</text>
      <rect x={TVX - 200} y={TVY + 84} width={400} height={40} fill="#fff" />
      <text x={TVX + 200 - scroll} y={TVY + 114} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#1b2340">JOBS DATA OUT NOW • MARKETS MOVING • JOBS DATA OUT NOW • MARKETS MOVING •</text>
      <rect x={TVX - 200} y={TVY + 84} width={0} height={40} />
      <rect x={TVX - 250} y={TVY - 140} width={30} height={300} fill="#e9d2a6" /><rect x={TVX + 220} y={TVY - 140} width={40} height={300} fill="#e9d2a6" />
      <rect x={TVX - 60} y={TVY + 155} width={120} height={16} rx={6} fill="#2b3340" stroke={INK} strokeWidth={5} />
    </g>
  );
};
const Phone: React.FC<{ g: number }> = ({ g }) => {
  const spike = g >= T_SPIKE && g < T_LOSS, loss = g >= T_LOSS;
  return (
    <g transform="rotate(6)">
      <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-282} width={140} height={254} rx={12} fill={loss ? "#7a1020" : "#101727"} />
      {!spike && !loss && (
        <g>
          <text x={0} y={-248} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#ffd400">NFP</text>
          <text x={0} y={-190} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={54} fill="#fff">0:03</text>
          <rect x={-62} y={-96} width={58} height={36} rx={8} fill="#1fa968" stroke={INK} strokeWidth={3} /><text x={-33} y={-70} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#fff">BUY</text>
          <rect x={4} y={-96} width={58} height={36} rx={8} fill={RED} stroke={INK} strokeWidth={3} /><text x={33} y={-70} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#fff">SELL</text>
        </g>
      )}
      {spike && (
        <g>
          <path d="M -58,-110 L -30,-120 L -10,-100 L 10,-230 L 28,-90 L 56,-250" fill="none" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
          <text x={0} y={-60} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={13} fill="#ffd1d6">STOP LOSS SKIPPED</text>
        </g>
      )}
      {loss && (
        <g>
          <text x={0} y={-176} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={42} fill="#fff">-$150</text>
          <text x={0} y={-122} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#ffd1d6">IN 1.0 SEC</text>
        </g>
      )}
    </g>
  );
};
const DevilSign: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-110} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <rect x={-125} y={-290} width={250} height={180} rx={14} fill={GREEN} stroke={INK} strokeWidth={7} />
    <text x={0} y={-212} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={58} fill="#fff">FREE</text>
    <text x={0} y={-148} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={58} fill="#ffd400">MONEY</text>
  </g>
);
const Dream: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_DREAM, 9), out = 1 - ramp(g, L[4].start - 2, L[4].start + 10);
  if (k < 0.02 || out <= 0) return null;
  return (
    <g transform={`translate(1060 1150) scale(${k})`} opacity={out}>
      <circle cx={80} cy={142} r={13} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={50} cy={110} r={22} fill="#fff" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={200} ry={125} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={-130} y={20} width={64} height={58} rx={10} fill="#4a78c9" stroke={INK} strokeWidth={4} />
      <circle cx={-98} cy={4} r={30} fill="#f2d6b0" stroke={INK} strokeWidth={4} />
      <path d="M -112,2 q 8,6 16,0 M -92,2 q 8,6 16,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={-98} cy={-20} rx={50} ry={11} fill="#e8c35a" stroke={INK} strokeWidth={4} /><ellipse cx={-98} cy={-32} rx={28} ry={18} fill="#e8c35a" stroke={INK} strokeWidth={4} />
      <ellipse cx={70} cy={40} rx={46} ry={34} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={100} cy={4} r={20} fill="#fff" stroke={INK} strokeWidth={5} /><path d="M 90,-14 q 6,-18 14,-4 q 8,-14 12,6" fill={RED} stroke={INK} strokeWidth={3} /><path d="M 116,6 L 134,10 L 116,16 Z" fill="#ffd400" stroke={INK} strokeWidth={3} />
      <path d="M 92,2 q 6,4 12,0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      {[0, 1, 2].map((i) => <text key={i} x={-20 + i * 36} y={-50 - i * 16 - (g * 0.5 + i * 5) % 12} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={32 + i * 8} fill="#7aa7e6" stroke={INK} strokeWidth={4} paintOrder="stroke">Z</text>)}
    </g>
  );
};
const Buttons: React.FC<{ g: number }> = ({ g }) => {
  if (g < T_BTN || g > L[6].end + 8) return null;
  const buy = Math.floor((g - T_BTN) / 12) % 2 === 0, k = 1 + 0.12 * Math.abs(Math.sin((g - T_BTN) * 0.26));
  return (
    <g>
      <g transform={`translate(610 1400) scale(${buy ? k : 0.85}) rotate(-6)`}><rect x={-84} y={-40} width={168} height={80} rx={20} fill="#1fa968" stroke={INK} strokeWidth={7} /><text x={0} y={16} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={54} fill="#fff">BUY</text></g>
      <g transform={`translate(790 1500) scale(${!buy ? k : 0.85}) rotate(6)`}><rect x={-84} y={-40} width={168} height={80} rx={20} fill={RED} stroke={INK} strokeWidth={7} /><text x={0} y={16} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={54} fill="#fff">SELL</text></g>
    </g>
  );
};
const Coin: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_COIN, T_COIN + 56);
  if (u <= 0 || u >= 1) return null;
  const sx = Math.abs(Math.cos(g * 0.55)), heads = Math.cos(g * 0.55) > 0;
  return (
    <g transform={`translate(${1090 - 110 * u} ${1650 - 520 * Math.sin(Math.PI * u)}) scale(${Math.max(0.08, sx)} 1)`}>
      <circle r={42} fill={heads ? GOLD : "#d8d8d8"} stroke={INK} strokeWidth={6} />
      <text x={0} y={14} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill="#7a5a14">{heads ? "H" : "T"}</text>
    </g>
  );
};
const StopLoss: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_JUMP, T_JUMP + 56);
  const x = lerp(1170, 1250, u), y = u < 0.35 ? lerp(930, 930 - 220 * Math.sin((u / 0.35) * Math.PI * 0.5), 1) : lerp(710, 690, ramp(u, 0.35, 1)), sc = u < 0.5 ? 1 : lerp(1, 0.15, ramp(u, 0.5, 1));
  if (g < T_JUMP - 30 || u >= 1) return null;
  const idle = g < T_JUMP, hop = idle ? Math.abs(Math.sin(g * 0.3)) * 6 : 0;
  const pts: string[] = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; pts.push(`${Math.cos(a) * 46},${Math.sin(a) * 46}`); }
  const leg = Math.sin(g * 0.9) * 18;
  return (
    <g transform={`translate(${idle ? 1170 : x} ${(idle ? 880 : y - 50) - hop}) scale(${sc})`}>
      <path d={`M -14,40 L ${-14 + leg},84 M 14,40 L ${14 - leg},84`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d={`M -44,0 L ${-74},${-20 + (idle ? 0 : -20)} M 44,0 L 74,${-20 + (idle ? 0 : -20)}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <polygon points={pts.join(" ")} fill={RED} stroke="#fff" strokeWidth={6} /><polygon points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={3} />
      <text x={0} y={9} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#fff">STOP</text>
    </g>
  );
};
const Watch: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_LOSS, 9), mk = pop(g, T_MEDAL, 9);
  return (
    <g>
      {k > 0.02 && (
        <g transform={`translate(360 1140) scale(${k})`}>
          <rect x={-12} y={-92} width={24} height={20} rx={4} fill="#9aa3ad" stroke={INK} strokeWidth={4} />
          <circle r={62} fill="#fff" stroke={INK} strokeWidth={7} />
          <text x={0} y={14} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill={RED}>1.0s</text>
        </g>
      )}
      {mk > 0.02 && (
        <g>
          <g transform={`translate(360 1265) scale(${mk})`}>
            <rect x={-190} y={-26} width={380} height={52} rx={12} fill="#ffd400" stroke={INK} strokeWidth={6} />
            <text x={0} y={12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#1b2340">PERSONAL BEST!</text>
          </g>
          <g transform={`translate(360 1700) scale(${mk})`}>
            <path d="M -60,-70 L 0,40 L 60,-70" fill="none" stroke={RED} strokeWidth={14} strokeLinejoin="round" />
            <circle cx={0} cy={60} r={50} fill={GOLD} stroke={INK} strokeWidth={7} /><circle cx={0} cy={60} r={36} fill="none" stroke="#fff6c8" strokeWidth={4} />
            <text x={0} y={76} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill="#7a5a14">1s</text>
          </g>
        </g>
      )}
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
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3;
  const dvk = pop(g, T_DEVIL, 8), ank = pop(g, T_ANGEL, 8);
  const rMoving = g < T_ARRIVE, rx = lerp(1750, RX, eio(ramp(g, T_WALK, T_ARRIVE)));
  return (
    <g>
      <Room g={g} />
      <TV g={g} />
      <StopLoss g={g} />
      <Dream g={g} />
      {dvk > 0.02 && (
        <Devil x={TVX} y={TVY - 135} s={0.8 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 11 ? 0.5 : 0} bob={Math.sin(g / 7) * 3}
          armR={105} armL={14} holdR={<DevilSign />} />
      )}
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 0]} bob={Math.sin(g / 14) * 3} headTilt={c === 6 ? 8 * Math.sin(g * 0.5) : 3}
        sweat={c >= 6 ? 0.5 : 0} armR={40} elbowR={60} armL={c === 6 ? 90 + 25 * Math.sin(g * 0.5) : 12} holdR={<Phone g={g} />} />
      {ank > 0.02 && (
        <Angel x={ANX} y={GROUND} s={0.8 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={talking(g, "ANGEL") > 0 ? 100 + 22 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <Buttons g={g} />
      <Watch g={g} />
      <Grandma x={rx} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={rMoving ? Math.abs(Math.sin(g * 0.55)) * 5 : gb} headTilt={yap > 0 ? 3 : 0}
        walk={g >= T_WALK && rMoving ? g * 0.55 : undefined} armR={yap > 0 && !rMoving ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
      <Coin g={g} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [600, 1500, 1.15], a2: [560, 1500, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [420, 1620, 2.0], a2: [420, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [800, 1400, 1.1], b2: [800, 1400, 1.15] },
  { a: [650, 700, 2.1], a2: [650, 700, 2.3] },
  { a: [200, 1950, 2.2], a2: [200, 1950, 2.4] },
  { a: [500, 1600, 1.5], a2: [500, 1600, 1.7] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [900, 1500, 1.15], b2: [900, 1500, 1.2] },
  { a: [420, 1620, 2.0], a2: [420, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [1100, 1300, 1.2], b2: [1100, 1300, 1.25] },
  { a: [420, 1500, 1.9], a2: [420, 1500, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.3, b: [560, 1550, 1.1], b2: [560, 1550, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_ARRIVE, T_DEVIL + 8, T_SPIKE, T_LOSS, T_MEDAL].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 21</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3], [T_WALK, "sfx_whoosh", 0.3], [T_ARRIVE, "sfx_thump", 0.4],
  [L[1].end + 1, "sfx_burn", 0.6], [T_DREAM, "sfx_pop", 0.5], [L[3].end + 1, "sfx_burn", 0.7], [L[3].end + 7, "sfx_rimshot", 0.4],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4],
  [T_BTN + 6, "sfx_click", 0.4], [T_BTN + 30, "sfx_click", 0.4], [T_BTN + 54, "sfx_click", 0.4], [T_BTN + 78, "sfx_click", 0.4],
  [T_COIN, "sfx_whoosh", 0.4], [T_COIN + 40, "sfx_coin", 0.5], [L[7].end + 1, "sfx_burn", 0.7],
  [T_SPIKE, "sfx_boing", 0.5], [T_JUMP, "sfx_whoosh", 0.5], [T_JUMP + 30, "sfx_pop", 0.4], [L[9].end + 1, "sfx_burn", 0.7], [L[9].end + 7, "sfx_rimshot", 0.45],
  [T_LOSS, "sfx_thump", 0.8], [T_LOSS + 3, "sfx_sad", 0.4], [T_MEDAL, "sfx_pop", 0.5], [T_MEDAL + 3, "sfx_ding", 0.4], [L[11].end + 1, "sfx_burn", 0.7], [L[11].end + 7, "sfx_rimshot", 0.5], [at(11, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep21-news-trading/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
