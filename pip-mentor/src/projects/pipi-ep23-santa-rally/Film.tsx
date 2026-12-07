import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 23 "Pipi wrote Santa a letter" (the SANTA RALLY) (9:16 cartoon scene, script WRITTEN BY CLAUDE, no narrator, perfect loop).
// Chosen after the Instagram numbers: the top episodes were a named, recognisable trading situation (NFP, demo account, averaging down) + one big visual that works with the sound off.
// Christmas living room: a tree hung with green candlestick ornaments (they turn red and fall when the market dumps), the Devil stands on the tree top (not on a shoulder), the Angel on the floor, Pipi wears a Santa hat and holds his wish-list letter.
// Gags: Grandma's NICE LIST (Pipi failed twice), the electricity bill with a rising red arrow, a HO HO HO bubble, ornaments crash, Santa's sleigh + reindeer flying away, an OUT OF STOCK brain gift on the last line (+ EP 23 stamp).
// Line indexes: PIPI 0,2,6,8,10 / GRANDMA 1,3,7,9,11 / DEVIL 4 / ANGEL 5.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968", GOLD = "#f0b84a";
const PX = 560, RX = 1200, TREEX = 110, TOPY = 1140, ANX = 380;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "worried", "happy", "worried", "happy", "worried", "happy", "worried", "sad", "worried", "sad", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "happy", "sly", "worried", "sly", "sly", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "worried", "neutral", "neutral", "neutral"];
const MR: Mood[] = ["neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_LIST = ff(1, 0.3), T_BILL = ff(3, 0.55), T_DEVIL = L[4].start - 8, T_ANGEL = L[5].start - 8, T_HO = ff(6, 0.5), T_DUMP = ff(8, 0.2), T_SLEIGH = ff(9, 0.35), T_BRAIN = ff(11, 0.45);

const ORN: [number, number][] = [[110, 1290], [60, 1410], [165, 1420], [20, 1550], [110, 1570], [200, 1580], [-20, 1740], [90, 1780], [215, 1770], [-70, 1960], [60, 2000], [180, 1990], [300, 1960]];
const Tree: React.FC<{ g: number }> = ({ g }) => (
  <g>
    <rect x={TREEX - 40} y={2100} width={80} height={140} fill="#7a4a22" stroke={INK} strokeWidth={7} />
    <path d={`M ${TREEX},1380 L ${TREEX - 150},1800 L ${TREEX + 150},1800 Z`} fill="#1f8a4c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${TREEX},1620 L ${TREEX - 220},2110 L ${TREEX + 220},2110 Z`} fill="#27a35c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${TREEX},1150 L ${TREEX - 100},1470 L ${TREEX + 100},1470 Z`} fill="#1a7a42" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${TREEX},1100 l 12,28 l 30,4 l -22,20 l 6,30 l -26,-15 l -26,15 l 6,-30 l -22,-20 l 30,-4 z`} fill="#ffd400" stroke={INK} strokeWidth={4} />
    {[[40, 1700], [180, 1700], [10, 2050], [210, 2050]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={["#ff5a6a", "#5ab8ff", "#ffd400", "#ff8fb8"][i]} stroke={INK} strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(g * 0.2 + i)} />)}
  </g>
);
const Candles: React.FC<{ g: number }> = ({ g }) => (
  <g>
    {ORN.map(([x, y], i) => {
      const dumped = g >= T_DUMP + i * 3, t = Math.max(0, g - (T_DUMP + i * 3)), fall = Math.min(2205 - y, 0.5 * 2.4 * t * t), cy = y + (dumped ? fall : 0);
      const col = dumped ? RED : GREEN;
      return (
        <g key={i} transform={`translate(${x} ${cy}) rotate(${dumped ? Math.min(60, t * 5) * (i % 2 ? 1 : -1) : 0})`}>
          <line x1={0} y1={-34} x2={0} y2={34} stroke={INK} strokeWidth={4} />
          <rect x={-10} y={-20} width={20} height={42} rx={3} fill={col} stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);
const Letter: React.FC = () => (
  <g transform="rotate(8)">
    <rect x={-72} y={-210} width={144} height={190} rx={6} fill="#fffbea" stroke={INK} strokeWidth={5} />
    <text x={0} y={-182} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill={RED}>DEAR SANTA,</text>
    {["RALLY", "LAMBO", "YACHT"].map((w, i) => <text key={w} x={-52} y={-144 + i * 36} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={28} fill="#1b2340">{w}</text>)}
    <text x={0} y={-30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#777">PLEASE!!!</text>
  </g>
);
const Sack: React.FC = () => (
  <g>
    <path d="M -50,0 Q -66,-70 -26,-90 L 26,-90 Q 66,-70 50,0 Z" fill="#c8a46a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -28,-90 q 28,-26 56,0" fill="#b08a52" stroke={INK} strokeWidth={5} />
    <text x={0} y={-28} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill={RED}>x10</text>
  </g>
);
const SantaHat: React.FC<{ g: number }> = ({ g }) => (
  <g transform={`translate(${PX} ${1392 + Math.sin(g / 14) * 3}) rotate(8)`}>
    <path d="M -76,0 Q -62,-130 40,-170 Q 78,-110 76,0 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={2} rx={90} ry={20} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={44} cy={-176} r={22} fill="#fff" stroke={INK} strokeWidth={5} />
  </g>
);
const NiceList: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_LIST, 9) * (1 - ramp(g, L[3].start - 2, L[3].start + 8));
  if (k < 0.02) return null;
  const sx = pop(g, T_LIST + 14, 8), sy = pop(g, T_LIST + 24, 8);
  return (
    <g transform={`translate(985 1500) scale(${k}) rotate(-3)`}>
      <rect x={-130} y={-220} width={260} height={440} rx={12} fill="#fffbea" stroke={INK} strokeWidth={7} />
      <text x={0} y={-170} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={GREEN}>NICE LIST</text>
      <text x={-100} y={-96} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#1b2340">ANNA</text><path d="M 52,-108 l 14,16 l 28,-34" fill="none" stroke={GREEN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <text x={-100} y={-36} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#1b2340">BEN</text><path d="M 52,-48 l 14,16 l 28,-34" fill="none" stroke={GREEN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <text x={-100} y={34} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={RED}>PIPI</text>
      <g transform={`translate(38 20) scale(${Math.max(0.01, sx)})`}><path d="M -20,-24 L 20,24 M 20,-24 L -20,24" stroke={RED} strokeWidth={11} strokeLinecap="round" /></g>
      <g transform={`translate(90 20) scale(${Math.max(0.01, sy)})`}><path d="M -20,-24 L 20,24 M 20,-24 L -20,24" stroke={RED} strokeWidth={11} strokeLinecap="round" /></g>
      <text x={0} y={120} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#777">CHECKED TWICE</text>
    </g>
  );
};
const Bill: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_BILL, 9) * (1 - ramp(g, L[4].start - 2, L[4].start + 8));
  if (k < 0.02) return null;
  const up = ((g - T_BILL) * 4) % 90;
  return (
    <g transform={`translate(1010 1380) scale(${k}) rotate(4)`}>
      <rect x={-110} y={-140} width={220} height={270} rx={8} fill="#fff" stroke={INK} strokeWidth={7} />
      <text x={0} y={-96} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill="#1b2340">ELECTRICITY</text>
      <text x={0} y={-56} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#777">BILL</text>
      <text x={0} y={34} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={72} fill={RED}>$$$</text>
      <path d={`M 70,${100 - up * 0.3} l -22,30 l 14,0 l 0,24 l 16,0 l 0,-24 l 14,0 z`} fill={RED} stroke={INK} strokeWidth={3} transform="translate(-20 -50)" />
    </g>
  );
};
const Ho: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_HO, 9) * (1 - ramp(g, L[7].start - 4, L[7].start + 6));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(${PX + 20} 1090) scale(${k}) rotate(-5)`}>
      <path d="M -30,86 L 0,40 L 24,76 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-210} y={-60} width={420} height={110} rx={50} fill={RED} stroke={INK} strokeWidth={8} />
      <text x={0} y={22} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={74} fill="#fff">HO HO HO!</text>
    </g>
  );
};
const Dump: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_DUMP, 8);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(860 940) scale(${k}) rotate(-6)`}>
      <rect x={-170} y={-70} width={340} height={140} rx={16} fill="#fff" stroke={RED} strokeWidth={10} />
      <text x={0} y={30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={100} fill={RED}>-80%</text>
    </g>
  );
};
const Sleigh: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_SLEIGH, T_SLEIGH + 100);
  if (u <= 0 || u >= 1) return null;
  const x = lerp(1900, -700, u), y = 860 + Math.sin(g * 0.15) * 14, leg = Math.sin(g * 0.6) * 18;
  const deer = (dx: number, k: number) => (
    <g transform={`translate(${dx} 0)`}>
      <path d={`M -26,30 L ${-26 + leg * k},76 M 30,30 L ${30 - leg * k},76`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={62} ry={34} fill="#a8794a" stroke={INK} strokeWidth={6} />
      <circle cx={-68} cy={-28} r={25} fill="#a8794a" stroke={INK} strokeWidth={6} />
      <path d="M -76,-50 l -14,-34 m 14,34 l 8,-30 M -62,-50 l 6,-34 m -6,34 l 18,-28" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
      <circle cx={-92} cy={-22} r={10} fill={RED} stroke={INK} strokeWidth={3} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M -330,-4 L -20,-4 M -230,-4 L -110,-4" stroke={INK} strokeWidth={5} />
      {deer(-340, 1)}{deer(-220, -1)}
      <path d="M 0,-30 L 170,-30 Q 200,-30 190,10 L 170,50 L 10,50 Q -14,20 0,-30 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -10,64 Q 90,86 200,56" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
      <circle cx={100} cy={-58} r={28} fill="#f2d6b0" stroke={INK} strokeWidth={5} />
      <path d="M 76,-70 Q 100,-150 124,-70 Z" fill={RED} stroke={INK} strokeWidth={5} /><circle cx={100} cy={-26} r={22} fill="#fff" stroke={INK} strokeWidth={4} />
      <path d={`M 128,-40 L 170,${-80 + Math.sin(g * 0.9) * 14}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};
const BrainGift: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_BRAIN, 9), st = pop(g, T_BRAIN + 14, 8);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(800 ${GROUND}) scale(${k})`}>
      <rect x={-100} y={-160} width={200} height={160} rx={10} fill="#d9283b" stroke={INK} strokeWidth={7} /><rect x={-14} y={-160} width={28} height={160} fill="#ffd400" /><rect x={-100} y={-96} width={200} height={26} fill="#ffd400" />
      <g transform="translate(0 -250)">
        <ellipse cx={-30} cy={0} rx={52} ry={42} fill="#ffb7d0" stroke={INK} strokeWidth={6} /><ellipse cx={30} cy={0} rx={52} ry={42} fill="#ffb7d0" stroke={INK} strokeWidth={6} />
        <path d="M 0,-40 L 0,40 M -50,-10 q 20,12 40,-6 M 14,10 q 20,-14 40,4 M -44,18 q 16,-12 32,2" fill="none" stroke="#e06a98" strokeWidth={5} strokeLinecap="round" />
      </g>
      {st > 0.02 && (
        <g transform={`translate(0 -150) rotate(-14) scale(${st})`}>
          <rect x={-190} y={-44} width={380} height={88} rx={10} fill="#fff" fillOpacity={0.92} stroke={RED} strokeWidth={9} />
          <text x={0} y={16} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={54} fill={RED}>OUT OF STOCK</text>
        </g>
      )}
    </g>
  );
};
const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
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
      <Tree g={g} />
      <Candles g={g} />
      {dvk > 0.02 && (
        <Devil x={TREEX} y={TOPY} s={0.8 * dvk} facing={1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 11 ? 0.5 : 0} bob={Math.sin(g / 7) * 3}
          armR={105} armL={14} holdR={<Sack />} />
      )}
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 0]} bob={Math.sin(g / 14) * 3} headTilt={3}
        sweat={c >= 8 ? 0.5 : 0} armR={40} elbowR={60} armL={c === 6 ? 110 + 20 * Math.sin(g * 0.5) : 12} holdR={<Letter />} />
      <SantaHat g={g} />
      {ank > 0.02 && (
        <Angel x={ANX} y={GROUND} s={0.8 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={talking(g, "ANGEL") > 0 ? 100 + 22 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <NiceList g={g} />
      <Bill g={g} />
      <Ho g={g} />
      <Dump g={g} />
      <Sleigh g={g} />
      <BrainGift g={g} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [560, 1650, 1.15], a2: [520, 1650, 1.3] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [820, 1500, 1.1], b2: [820, 1500, 1.15] },
  { a: [540, 1620, 2.0], a2: [540, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [900, 1400, 1.15], b2: [900, 1400, 1.2] },
  { a: [110, 1250, 2.0], a2: [110, 1250, 2.2] },
  { a: [380, 1950, 2.2], a2: [380, 1950, 2.4] },
  { a: [540, 1500, 1.9], a2: [540, 1500, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [420, 1650, 1.15], a2: [420, 1650, 1.25] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [700, 1300, 1.0], b2: [700, 1300, 1.05] },
  { a: [540, 1620, 2.0], a2: [540, 1620, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.3, b: [800, 1700, 1.1], b2: [800, 1700, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_DEVIL + 8, T_HO, T_DUMP, T_BRAIN].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 23</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3], [at(0, 20), "sfx_sparkle", 0.3],
  [T_LIST, "sfx_pop", 0.5], [T_LIST + 14, "sfx_thump", 0.5], [T_LIST + 24, "sfx_thump", 0.5], [L[1].end + 1, "sfx_burn", 0.7], [L[1].end + 7, "sfx_rimshot", 0.4],
  [T_BILL, "sfx_pop", 0.5], [L[3].end + 1, "sfx_burn", 0.7], [L[3].end + 7, "sfx_rimshot", 0.45],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4],
  [T_HO, "sfx_boing", 0.6], [L[7].end + 1, "sfx_burn", 0.7],
  [T_DUMP, "sfx_thump", 0.8], [T_DUMP + 3, "sfx_sad", 0.4], [T_DUMP + 12, "sfx_tap", 0.4], [T_DUMP + 24, "sfx_tap", 0.4], [T_DUMP + 36, "sfx_tap", 0.4],
  [T_SLEIGH, "sfx_whoosh", 0.6], [T_SLEIGH + 30, "sfx_sparkle", 0.4], [L[9].end + 1, "sfx_burn", 0.8], [L[9].end + 7, "sfx_rimshot", 0.5],
  [T_BRAIN, "sfx_pop", 0.5], [T_BRAIN + 14, "sfx_thump", 0.8], [T_BRAIN + 17, "sfx_sad", 0.3], [L[11].end + 1, "sfx_burn", 0.8], [L[11].end + 7, "sfx_rimshot", 0.5], [at(11, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep23-santa-rally/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
