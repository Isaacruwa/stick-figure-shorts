import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 18 "Pipi got margin called" (9:16 cartoon scene, OWNER-WRITTEN script, no narrator, perfect loop).
// Pipi stands staring at his phone (red MARGIN CALL, then a BLOCKED stamp). Grandma walks in. The Devil is free-standing (not on a shoulder): he drops in at line 3 and holds a "charity for broke people" donation tin at line 4.
// Gags that back up the owner's lines: "$1,000 - 97%" thought bubble (so close), donation tin + falling coins, a chicken with an ENTRY sticker crosses the floor on a road strip, an EMPLOYEE OF THE MONTH frame
// (broker's #1 client), and a green PROFITABLE DECISION stamp on the last line (+ EP 18 stamp). Line indexes: PIPI 0,2,5,9 / GRANDMA 1,4,6,8,10 / DEVIL 3,7.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968", GOLD = "#f0b84a";
const PX = 360, DX = 760, RX = 1200;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["surprised", "sad", "sad", "worried", "worried", "worried", "sad", "worried", "sad", "neutral", "surprised"];
const MD: Mood[] = ["sly", "sly", "sly", "happy", "sly", "sly", "sly", "happy", "worried", "sad", "sad"];
const MR: Mood[] = ["neutral", "sly", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_WALK = at(0, 12), T_ARRIVE = T_WALK + 44, T_BLOCK = ff(1, 0.55), T_BUB = ff(2, 0.35), T_DEVIL = L[3].start - 8, T_TIN = ff(4, 0.5);
const T_CHICK = ff(6, 0.6), T_FRAME = ff(8, 0.55), T_PROFIT = ff(10, 0.5);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const Phone: React.FC<{ g: number }> = ({ g }) => {
  const flash = g < T_BLOCK ? 0.5 + 0.5 * Math.sin(g * 0.55) : 0, st = pop(g, T_BLOCK, 8), blocked = g >= T_BLOCK;
  return (
    <g transform="rotate(6)">
      <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-282} width={140} height={254} rx={12} fill={blocked ? "#3a1118" : flash > 0.5 ? "#c2162e" : "#7a1020"} />
      <text x={0} y={-228} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#fff">MARGIN</text>
      <text x={0} y={-192} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#fff">CALL</text>
      <text x={0} y={-150} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={13} fill="#ffd1d6">POSITION CLOSED</text>
      <text x={0} y={-120} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#fff" opacity={0.9}>-$100</text>
      {blocked && (
        <g transform={`translate(0 -90) rotate(-14) scale(${Math.max(0.01, st)})`}>
          <rect x={-66} y={-26} width={132} height={52} rx={8} fill="#fff" fillOpacity={0.94} stroke={RED} strokeWidth={7} />
          <text x={0} y={9} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={25} fill={RED}>BLOCKED</text>
        </g>
      )}
    </g>
  );
};
const Bubble: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_BUB, 9), out = 1 - ramp(g, L[3].start, L[3].start + 10);
  if (k < 0.02 || out <= 0) return null;
  return (
    <g transform={`translate(${PX} 1150) scale(${k})`} opacity={out}>
      <circle cx={-10} cy={150} r={14} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={-4} cy={110} r={22} fill="#fff" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={200} ry={96} fill="#fff" stroke={INK} strokeWidth={6} />
      <text x={0} y={-8} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={58} fill={GREEN}>$1,000</text>
      <rect x={-140} y={14} width={280} height={30} rx={8} fill="#e8eef6" stroke={INK} strokeWidth={4} />
      <rect x={-138} y={16} width={270} height={26} rx={6} fill={GREEN} />
      <text x={0} y={72} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={22} fill="#555">97% THERE</text>
    </g>
  );
};
const Tin: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_TIN, 8);
  if (k < 0.02) return null;
  return (
    <g transform={`scale(${k})`}>
      <rect x={-78} y={-150} width={156} height={130} rx={14} fill="#c8ced6" stroke={INK} strokeWidth={6} />
      <rect x={-78} y={-150} width={156} height={26} rx={10} fill="#9aa3ad" stroke={INK} strokeWidth={5} />
      <text x={0} y={-96} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill={RED}>FOR BROKE</text>
      <text x={0} y={-66} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill={RED}>PEOPLE</text>
      <path d="M 0,-34 c -14,-14 -30,2 0,22 c 30,-20 14,-36 0,-22 z" fill={RED} stroke={INK} strokeWidth={3} />
    </g>
  );
};
const Coins: React.FC<{ g: number }> = ({ g }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const u = ramp(g, T_TIN + 8 + i * 9, T_TIN + 8 + i * 9 + 16);
    if (u <= 0 || u >= 1) continue;
    out.push(<g key={i} transform={`translate(${DX - 120 - (i % 2) * 18} ${lerp(1300, 1900, u)})`}><circle r={16} fill={GOLD} stroke={INK} strokeWidth={4} /><text x={0} y={6} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={18} fill="#7a5a14">$</text></g>);
  }
  return <g>{out}</g>;
};
const Road: React.FC<{ g: number }> = ({ g }) => {
  const k = ramp(g, T_CHICK - 12, T_CHICK) * (1 - ramp(g, T_CHICK + 70, T_CHICK + 82));
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <rect x={-100} y={2196} width={1700} height={86} fill="#4a4f5a" stroke={INK} strokeWidth={5} />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-60 + i * 150} y={2234} width={80} height={10} fill="#ffd400" />)}
    </g>
  );
};
const Chicken: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_CHICK, T_CHICK + 62);
  if (u <= 0 || u >= 1) return null;
  const x = lerp(1560, -180, u), y = 2200 - Math.abs(Math.sin(g * 0.7)) * 18, leg = Math.sin(g * 1.1) * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(-1 1)`}>
      <path d="M -56,-70 q -40,-30 -46,-70 q 30,10 52,40 z" fill="#fff" stroke={INK} strokeWidth={5} />
      <path d={`M -10,-20 L ${-10 + leg},0 M 14,-20 L ${14 - leg},0`} stroke="#f08a2e" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={0} cy={-62} rx={62} ry={46} fill="#fff" stroke={INK} strokeWidth={6} />
      <ellipse cx={-6} cy={-60} rx={30} ry={20} fill="#f1f1f1" stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(g * 1.1) * 16} -6 -60)`} />
      <circle cx={52} cy={-102} r={28} fill="#fff" stroke={INK} strokeWidth={6} />
      <path d="M 40,-128 q 6,-22 18,-4 q 8,-18 14,6" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 78,-104 L 100,-98 L 78,-92 Z" fill="#ffd400" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={58} cy={-108} r={5} fill={INK} />
      <g transform="translate(-4 -86) rotate(-6)"><rect x={-42} y={-14} width={84} height={28} rx={5} fill="#fff59a" stroke={INK} strokeWidth={4} /><text x={0} y={6} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={17} fill="#1b2340" transform="scale(-1 1)">ENTRY</text></g>
    </g>
  );
};
const WallFrame: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_FRAME, 9);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(700 950) scale(${k})`}>
      <rect x={-170} y={-200} width={340} height={400} rx={12} fill={GOLD} stroke={INK} strokeWidth={8} />
      <rect x={-146} y={-176} width={292} height={352} rx={6} fill="#fffbea" stroke={INK} strokeWidth={4} />
      <text x={0} y={-130} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#7a5a14">EMPLOYEE OF</text>
      <text x={0} y={-96} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#7a5a14">THE MONTH</text>
      <circle cx={0} cy={-8} r={52} fill="#fff" stroke={INK} strokeWidth={5} />
      <path d="M -6,-62 q 0,-24 10,-26 M 4,-62 q 8,-18 18,-14" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={-18} cy={-14} r={5} fill={INK} /><circle cx={18} cy={-14} r={5} fill={INK} /><path d="M -18,10 Q 0,26 18,10" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <text x={0} y={92} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#1b2340">PIPI</text>
      <text x={0} y={128} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={19} fill="#777">BROKER'S #1 CLIENT</text>
    </g>
  );
};
const Profit: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_PROFIT, 8);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(700 1250) rotate(-8) scale(${k})`}>
      <rect x={-330} y={-120} width={660} height={240} rx={22} fill="#fff" fillOpacity={0.94} stroke={GREEN} strokeWidth={14} />
      <text x={0} y={-12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={104} fill={GREEN}>PROFITABLE</text>
      <text x={0} y={82} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={84} fill={GREEN}>DECISION</text>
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
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, bob = Math.sin(g / 14) * 3;
  const pipiTalks = L[Math.min(c, L.length - 1)].who === "PIPI";
  const look: [number, number] = pipiTalks ? [8, 0] : [-8, 0];
  const dvk = pop(g, T_DEVIL, 8), dy = GROUND - (1 - Math.min(1, ramp(g, T_DEVIL, T_DEVIL + 8))) * 700;
  const rMoving = g < T_ARRIVE, rx = lerp(1750, RX, eio(ramp(g, T_WALK, T_ARRIVE)));
  return (
    <g>
      <Room />
      <WallFrame g={g} />
      <Road g={g} />
      <Pipi x={PX} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={look} bob={bob} headTilt={c === 9 ? 5 : 2}
        sweat={c <= 2 ? 0.6 : 0} armR={40} elbowR={60} armL={c === 9 ? 70 + 20 * Math.sin(g * 0.5) : 12} holdR={<Phone g={g} />} />
      <Bubble g={g} />
      {dvk > 0.02 && (
        <Devil x={DX} y={dy} s={0.9 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 9 ? 0.6 : 0} bob={Math.sin(g / 7) * 3}
          armR={g >= T_TIN && c <= 6 ? 105 : talking(g, "DEVIL") > 0 ? 100 + 25 * Math.sin(g * 0.45) : 40} armL={14} holdR={g >= T_TIN && c <= 6 ? <Tin g={g} /> : undefined} />
      )}
      <Coins g={g} />
      <Grandma x={rx} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={rMoving ? Math.abs(Math.sin(g * 0.55)) * 5 : gb} headTilt={yap > 0 ? 3 : 0}
        walk={g >= T_WALK && rMoving ? g * 0.55 : undefined} armR={yap > 0 && !rMoving ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
      <Chicken g={g} />
      <Profit g={g} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [560, 1650, 1.35], a2: [520, 1650, 1.6] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [520, 1680, 2.2], b2: [520, 1680, 2.4] },
  { a: [420, 1620, 2.0], a2: [420, 1620, 2.15] },
  { a: [760, 1900, 2.2], a2: [760, 1900, 2.4] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [760, 1900, 2.2], b2: [760, 1900, 2.4] },
  { a: [420, 1620, 2.0], a2: [420, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [760, 1600, 1.15], b2: [760, 1600, 1.2] },
  { a: [760, 1900, 2.2], a2: [760, 1900, 2.4] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [700, 1450, 1.1], b2: [700, 1450, 1.15] },
  { a: [420, 1620, 2.2], a2: [420, 1620, 2.4] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.3, b: [700, 1550, 1.05], b2: [700, 1550, 1.1] },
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
  const sh = (i === 0 ? [0] : []).concat([T_ARRIVE, T_BLOCK, T_DEVIL + 8, T_PROFIT].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 18</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 3), "sfx_thump", 0.5], [at(0, 12), "sfx_sad", 0.3], [T_WALK, "sfx_whoosh", 0.3], [T_ARRIVE, "sfx_thump", 0.4],
  [T_BLOCK, "sfx_thump", 0.8], [L[1].end + 1, "sfx_burn", 0.6], [L[1].end + 7, "sfx_rimshot", 0.4],
  [T_BUB, "sfx_pop", 0.5], [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_thump", 0.6],
  [T_TIN, "sfx_pop", 0.5], [T_TIN + 8, "sfx_coin", 0.4], [T_TIN + 17, "sfx_coin", 0.4], [T_TIN + 26, "sfx_coin", 0.4], [L[4].end + 1, "sfx_burn", 0.7],
  [T_CHICK, "sfx_whoosh", 0.45], [T_CHICK + 20, "sfx_boing", 0.4], [L[6].end + 1, "sfx_burn", 0.7], [L[6].end + 7, "sfx_rimshot", 0.45],
  [T_FRAME, "sfx_pop", 0.5], [T_FRAME + 4, "sfx_ding", 0.3], [L[8].end + 1, "sfx_burn", 0.7],
  [T_PROFIT, "sfx_thump", 0.8], [T_PROFIT + 3, "sfx_ding", 0.4], [T_PROFIT + 8, "sfx_sparkle", 0.4], [L[10].end + 1, "sfx_burn", 0.7], [L[10].end + 7, "sfx_rimshot", 0.5], [at(10, 0), "sfx_thump", 0.6],
];

const Frame: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#0e1329" }}>
    <Shots f={f} shots={SHOTS} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    <AbsoluteFill style={{ background: "#ff2d3d", opacity: 0.5 * (1 - ramp(f, 0, 10)) }} />
    <AbsoluteFill style={{ background: "#ff2d3d", opacity: 0.2 * (0.5 + 0.5 * Math.sin(f * 0.6)) * (1 - ramp(f, 40, 64)) }} />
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep18-margin-called/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
