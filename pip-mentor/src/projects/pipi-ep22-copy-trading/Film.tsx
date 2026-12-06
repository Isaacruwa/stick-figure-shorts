import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 22 "Pipi discovers copy trading" (9:16 cartoon scene, script WRITTEN BY CLAUDE: Grandma = savage roast queen, no narrator, perfect loop).
// Pipi stands at a PHOTOCOPIER (copy trading = copying a pro). Devil (not on a shoulder) stands on top of the copier next to a big red x10 button, Angel on the floor.
// Gags: the master trader's Lamborghini / yacht / jet photos get stamped RENTED / FAKE / NOT HIS; a +900% banner; Pipi gets bunny ears (magician's rabbit) while Grandma waves a wand; the copier floods the room with red -$ sheets;
// a PERFECT COPY stamp on a -$500 sheet; a pyramid with 1,000,000 FOLLOWERS; a burning pot (copy my cooking, you'd burn it) + EP 22 stamp.
// Line indexes: PIPI 0,2,6,8,10 / GRANDMA 1,3,7,9,11 / DEVIL 4 / ANGEL 5.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968", GOLD = "#f0b84a";
const PX = 300, RX = 1200, CPX = 720, ANX = 110;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "worried", "happy", "worried", "happy", "worried", "happy", "surprised", "sad", "sad", "worried", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "happy", "sly", "worried", "sad", "sly", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "worried", "neutral", "worried", "neutral"];
const MR: Mood[] = ["neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_PHOTOS = ff(2, 0.4), T_CAPS = ff(3, 0.55), T_DEVIL = L[4].start - 8, T_X10 = ff(4, 0.5), T_ANGEL = L[5].start - 8, T_900 = ff(6, 0.3), T_WAND = L[7].start - 5, T_BUNNY = ff(7, 0.55);
const T_JAM = ff(8, 0.3), T_STAMP = ff(9, 0.55), T_PYR = ff(11, 0.25), T_POT = ff(11, 0.75);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const Copier: React.FC<{ g: number }> = ({ g }) => {
  const shake = (g >= T_X10 && g < T_X10 + 24) || (g >= T_JAM && g < T_JAM + 50) ? Math.sin(g * 2.6) * 5 : 0;
  const bar = 575 + (Math.abs(Math.sin(g * 0.08)) * 290), pressed = g >= T_X10 && g < T_X10 + 10;
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={560} y={1932} width={320} height={308} rx={16} fill="#d7dde6" stroke={INK} strokeWidth={8} />
      <rect x={550} y={1886} width={340} height={50} rx={10} fill="#aeb8c6" stroke={INK} strokeWidth={7} />
      <rect x={572} y={1896} width={296} height={30} rx={4} fill="#bfe6ff" stroke={INK} strokeWidth={3} />
      <rect x={bar} y={1894} width={8} height={34} fill={GREEN} opacity={0.9} />
      <rect x={582} y={1960} width={130} height={56} rx={8} fill="#2b3340" stroke={INK} strokeWidth={5} />
      <circle cx={606} cy={1988} r={9} fill={GREEN} /><circle cx={640} cy={1988} r={9} fill="#ffd400" /><circle cx={674} cy={1988} r={9} fill={RED} />
      <rect x={532} y={2040} width={44} height={64} rx={6} fill="#10162e" stroke={INK} strokeWidth={5} />
      <rect x={600} y={2120} width={240} height={90} rx={8} fill="#c1c9d4" stroke={INK} strokeWidth={5} />
      {g >= T_DEVIL && (
        <g transform={`translate(850 ${pressed ? 1866 : 1856})`}>
          <circle r={40} fill={RED} stroke={INK} strokeWidth={6} />
          <text x={0} y={11} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={32} fill="#fff">x10</text>
        </g>
      )}
    </g>
  );
};
const Photos: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_PHOTOS, 9), ban = pop(g, T_900, 8);
  if (k < 0.02) return null;
  const xs = [500, 720, 940];
  return (
    <g>
      <g transform={`translate(720 770) scale(${k})`}>
        <rect x={-260} y={-35} width={520} height={70} rx={14} fill="#1b2750" stroke={INK} strokeWidth={7} />
        <text x={0} y={14} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={GOLD}>MASTER TRADER</text>
      </g>
      {ban > 0.02 && (
        <g transform={`translate(720 850) scale(${ban})`}>
          <rect x={-260} y={-28} width={520} height={56} rx={12} fill={GREEN} stroke={INK} strokeWidth={6} />
          <text x={0} y={12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={36} fill="#fff">+900% THIS MONTH</text>
        </g>
      )}
      {xs.map((x, i) => (
        <g key={i} transform={`translate(${x} 985) scale(${pop(g, T_PHOTOS + i * 6, 9)})`}>
          <rect x={-100} y={-80} width={200} height={160} rx={8} fill={GOLD} stroke={INK} strokeWidth={7} />
          {i === 0 && (<g><rect x={-88} y={-68} width={176} height={136} fill="#9bd3f2" /><rect x={-88} y={30} width={176} height={38} fill="#6b7280" /><path d="M -64,24 L -40,-8 L 20,-12 L 62,6 L 68,26 Z" fill="#ffd400" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle cx={-38} cy={28} r={14} fill={INK} /><circle cx={42} cy={28} r={14} fill={INK} /></g>)}
          {i === 1 && (<g><rect x={-88} y={-68} width={176} height={136} fill="#7ec8ee" /><rect x={-88} y={20} width={176} height={48} fill="#2a78c9" /><path d="M -66,16 L 66,16 L 46,40 L -46,40 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M 0,10 L 0,-56 L 40,10 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>)}
          {i === 2 && (<g><rect x={-88} y={-68} width={176} height={136} fill="#8fd0ff" /><ellipse cx={0} cy={0} rx={70} ry={14} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M -10,-2 L -40,-44 L -22,-44 L 20,-2 Z M -10,4 L -40,46 L -22,46 L 20,4 Z" fill="#e8edf5" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>)}
          {g >= T_CAPS + i * 8 && (
            <g transform={`translate(0 74) rotate(${i === 1 ? 5 : -5}) scale(${pop(g, T_CAPS + i * 8, 7)})`}>
              <rect x={-84} y={-24} width={168} height={48} rx={8} fill="#fff" fillOpacity={0.95} stroke={RED} strokeWidth={6} />
              <text x={0} y={11} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={32} fill={RED}>{["RENTED", "FAKE", "NOT HIS"][i]}</text>
            </g>
          )}
        </g>
      ))}
    </g>
  );
};
const Sheets: React.FC<{ g: number }> = ({ g }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const t0 = 18 + i * 46, u = ramp(g, t0, t0 + 52);
    if (g >= T_DEVIL || u <= 0 || u >= 1) continue;
    out.push(<g key={`a${i}`} transform={`translate(${lerp(550, -100, u)} ${lerp(2070, 1750, u) - 150 * Math.sin(Math.PI * u)}) rotate(${u * 300})`}><rect x={-34} y={-46} width={68} height={92} rx={4} fill="#fff" stroke={INK} strokeWidth={4} /><text x={0} y={12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={32} fill={GREEN}>+$</text></g>);
  }
  for (let i = 0; i < 16; i++) {
    const t0 = T_JAM + i * 3, u = ramp(g, t0, t0 + 72);
    if (u <= 0 || u >= 1) continue;
    out.push(<g key={`b${i}`} transform={`translate(${lerp(550, -140 + (i % 5) * 90, u)} ${lerp(2070, 1350 + (i % 4) * 150, u) - 260 * Math.sin(Math.PI * u)}) rotate(${u * 420 * (i % 2 ? 1 : -1)})`} opacity={1 - ramp(u, 0.85, 1)}><rect x={-34} y={-46} width={68} height={92} rx={4} fill="#fff" stroke={INK} strokeWidth={4} /><text x={0} y={12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={32} fill={RED}>-$</text></g>);
  }
  return <g>{out}</g>;
};
const Bunny: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_BUNNY, 9);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(${PX} 1385) scale(${k})`}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 38} 0) rotate(${s * 9})`}>
          <ellipse cx={0} cy={-100} rx={27} ry={102} fill="#fff" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={-96} rx={12} ry={72} fill="#ffb7d0" />
        </g>
      ))}
      {[0, 1, 2, 3, 4].map((i) => { const a = i * 1.26 + g * 0.05, r = 150 + (i % 2) * 40; return <path key={i} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill="#ffd400" stroke={INK} strokeWidth={2} transform={`translate(${Math.cos(a) * r} ${-120 + Math.sin(a) * 90}) scale(${0.8 + 0.4 * Math.sin(g * 0.3 + i)})`} />; })}
    </g>
  );
};
const Wand: React.FC<{ g: number }> = ({ g }) => (
  <g transform="rotate(-8)">
    <line x1={0} y1={0} x2={0} y2={-140} stroke="#1b2340" strokeWidth={13} strokeLinecap="round" />
    <line x1={0} y1={-110} x2={0} y2={-140} stroke="#fff" strokeWidth={13} strokeLinecap="round" />
    <path d="M0,-176 L5,-160 L22,-154 L5,-148 L0,-132 L-5,-148 L-22,-154 L-5,-160 Z" fill="#ffd400" stroke={INK} strokeWidth={3} transform={`scale(${0.8 + 0.3 * Math.sin(g * 0.4)})`} />
  </g>
);
const Spoon: React.FC = () => (
  <g transform="rotate(-8)">
    <line x1={0} y1={0} x2={0} y2={-120} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={0} cy={-142} rx={24} ry={32} fill="#c98a4b" stroke={INK} strokeWidth={5} />
  </g>
);
const LossSheet: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_STAMP - 8, 8) * (1 - ramp(g, L[10].start - 2, L[10].start + 8)), sk = pop(g, T_STAMP, 8);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(720 1450) rotate(-4) scale(${k})`}>
      <rect x={-190} y={-230} width={380} height={460} rx={10} fill="#fff" stroke={INK} strokeWidth={8} />
      <text x={0} y={-90} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={104} fill={RED}>-$500</text>
      <text x={0} y={-30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill="#777">HIS LOSS, COPIED</text>
      {sk > 0.02 && (
        <g transform={`translate(0 110) rotate(-12) scale(${sk})`}>
          <rect x={-165} y={-52} width={330} height={104} rx={12} fill="#fff" fillOpacity={0.9} stroke={GREEN} strokeWidth={10} />
          <text x={0} y={14} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={GREEN}>PERFECT COPY</text>
        </g>
      )}
    </g>
  );
};
const Pyramid: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_PYR, 9);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(1180 1180) scale(${k})`}>
      <path d="M 0,-300 L -150,0 L 150,0 Z" fill="#e8c35a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -50,-200 L 50,-200 M -100,-100 L 100,-100" stroke={INK} strokeWidth={4} />
      {[[-60, -150], [0, -150], [60, -150], [-100, -50], [-40, -50], [40, -50], [100, -50]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={9} fill="#f2d6b0" stroke={INK} strokeWidth={3} />)}
      <circle cx={0} cy={-326} r={24} fill="#f2d6b0" stroke={INK} strokeWidth={5} /><rect x={-17} y={-334} width={34} height={11} rx={4} fill="#0a0d1a" />
      <path d="M -20,-348 L -14,-368 L -4,-352 L 0,-370 L 4,-352 L 14,-368 L 20,-348 Z" fill={GOLD} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <text x={0} y={-12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">1,000,000</text>
      <text x={0} y={22} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={22} fill="#1b2340" transform="translate(0 -20)">FOLLOWERS</text>
    </g>
  );
};
const Pot: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_POT, 9);
  if (k < 0.02) return null;
  const fl = (i: number) => 1 + 0.25 * Math.sin(g * 0.5 + i * 2);
  return (
    <g transform={`translate(955 ${GROUND}) scale(${k})`}>
      {[0, 1, 2].map((i) => { const u = ((g * 1.6 + i * 40) % 120) / 120; return <circle key={i} cx={-20 + i * 24 + Math.sin(u * 6 + i) * 10} cy={-210 - u * 150} r={22 + u * 24} fill="#3a3f4a" stroke={INK} strokeWidth={3} opacity={0.85 - u * 0.8} />; })}
      {[[-34, 1], [0, 1.3], [34, 1]].map(([dx, sc], i) => <path key={i} d="M 0,-96 Q -26,-130 -8,-170 Q 2,-146 14,-160 Q 30,-128 0,-96 Z" fill={i === 1 ? "#ffd400" : "#ff7a1a"} stroke={INK} strokeWidth={4} transform={`translate(${dx} 0) scale(${fl(i)} ${fl(i + 1) * (sc as number)})`} />)}
      <path d="M -64,-92 L -72,0 L 72,0 L 64,-92 Z" fill="#2a2f3a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={0} cy={-92} rx={64} ry={14} fill="#1b1f28" stroke={INK} strokeWidth={6} />
      <rect x={-98} y={-76} width={36} height={14} rx={6} fill="#2a2f3a" stroke={INK} strokeWidth={5} /><rect x={62} y={-76} width={36} height={14} rx={6} fill="#2a2f3a" stroke={INK} strokeWidth={5} />
      <rect x={-40} y={-60} width={80} height={32} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
      <text x={0} y={-36} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill={RED}>BURNT</text>
    </g>
  );
};

const SceneW: React.FC<{ g: number }> = ({ g }) => {
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, dvk = pop(g, T_DEVIL, 8), ank = pop(g, T_ANGEL, 8);
  const wand = g >= T_WAND && g < L[7].end + 12;
  return (
    <g>
      <Room />
      <Photos g={g} />
      <Pyramid g={g} />
      <Pot g={g} />
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 0]} bob={Math.sin(g / 14) * 3} headTilt={c === 6 ? 6 : 3}
        sweat={c >= 8 ? 0.5 : 0} armR={85 + (g >= T_X10 && g < T_X10 + 12 ? 20 : 0)} elbowR={20} armL={c === 0 ? 100 + 20 * Math.sin(g * 0.4) : 12} />
      <Bunny g={g} />
      <Copier g={g} />
      {dvk > 0.02 && (
        <Devil x={CPX + 40} y={1890} s={0.8 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 11 ? 0.5 : 0} bob={Math.sin(g / 7) * 3}
          armR={g >= T_X10 - 8 && g < T_X10 + 14 ? 115 : talking(g, "DEVIL") > 0 ? 100 + 25 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      {ank > 0.02 && (
        <Angel x={ANX} y={GROUND} s={0.8 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={talking(g, "ANGEL") > 0 ? 100 + 22 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <Sheets g={g} />
      <LossSheet g={g} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={wand ? <Wand g={g} /> : <Spoon />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [600, 1650, 1.2], a2: [560, 1650, 1.4] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [640, 1400, 1.2], a2: [640, 1400, 1.28] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [640, 1400, 1.2], b2: [640, 1400, 1.28] },
  { a: [760, 1700, 2.0], a2: [760, 1700, 2.2] },
  { a: [140, 1950, 2.2], a2: [140, 1950, 2.4] },
  { a: [640, 1450, 1.2], a2: [640, 1450, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [300, 1500, 1.3], b2: [300, 1500, 1.4] },
  { a: [620, 1650, 1.15], a2: [620, 1650, 1.25] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [720, 1500, 1.1], b2: [720, 1500, 1.15] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.25, b: [920, 1500, 1.1], b2: [920, 1500, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_X10, T_BUNNY, T_JAM, T_STAMP, T_POT].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 22</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3], [at(0, 40), "sfx_tap", 0.3], [L[1].end + 1, "sfx_burn", 0.6],
  [T_PHOTOS, "sfx_pop", 0.5], [T_CAPS, "sfx_thump", 0.5], [T_CAPS + 8, "sfx_thump", 0.5], [T_CAPS + 16, "sfx_thump", 0.5], [L[3].end + 1, "sfx_burn", 0.7], [L[3].end + 7, "sfx_rimshot", 0.45],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_X10, "sfx_thump", 0.6], [T_X10 + 3, "sfx_click", 0.4], [T_ANGEL, "sfx_sparkle", 0.4],
  [T_900, "sfx_ding", 0.4], [T_900 + 4, "sfx_coin", 0.4], [T_WAND, "sfx_sparkle", 0.4], [T_BUNNY, "sfx_pop", 0.6], [T_BUNNY + 3, "sfx_sparkle", 0.5], [L[7].end + 1, "sfx_burn", 0.7], [L[7].end + 7, "sfx_rimshot", 0.5],
  [T_JAM, "sfx_thump", 0.8], [T_JAM + 2, "sfx_whoosh", 0.5], [T_JAM + 6, "sfx_sad", 0.3], [T_STAMP, "sfx_thump", 0.8], [T_STAMP + 3, "sfx_ding", 0.3], [L[9].end + 1, "sfx_burn", 0.7],
  [T_PYR, "sfx_pop", 0.5], [T_POT, "sfx_pop", 0.5], [T_POT + 3, "sfx_whoosh", 0.3], [L[11].end + 1, "sfx_burn", 0.8], [L[11].end + 7, "sfx_rimshot", 0.5], [at(11, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep22-copy-trading/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
