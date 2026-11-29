import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Guru, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 15 "Pipi wants his money back" (9:16 cartoon scene, OWNER-WRITTEN script, no narrator, perfect loop).
// Dining room: Pipi sits at a table with a "RECOVERY PLAN" notebook and a phone playing forex videos. Devil (right shoulder) and Angel (left shoulder) pop in; the Guru walks in at line 9; Grandma stands right.
// Visual gags that back up the owner's lines: a stopwatch ("three minutes"), a sock lands on Pipi's head ("find your own socks"), a crying BALANCE card + an EGO car driving across the table ("ego is driving a Mercedes"),
// three beauty-contest sashes ("choosing a wife from a beauty contest"), gold rays + raised arms ("Hallelujah"), an electricity bill + flickering lights (last line).
// Line indexes: GRANDMA 0,2,6,8,12,17,19 / PIPI 1,5,10,16 / DEVIL 3,7,14 / ANGEL 4,15 / GURU 9,11,13,18.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b";
const PX = 260, PY = GROUND + 60, RX = 1260, GURUX = 960, DVX = PX + 115, ANX = PX - 115, SY = PY - 590;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GURU: "#ffd27a", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["neutral", "happy", "worried", "worried", "worried", "worried", "sad", "worried", "sad", "neutral", "neutral", "worried", "sad", "worried", "worried", "happy", "happy", "happy", "happy", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "happy", "sly", "sly", "sly", "worried", "sly", "sly", "sly", "sly", "sly", "sly", "happy", "sly", "sad", "sad", "sad", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "worried", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "happy", "happy", "happy", "happy", "neutral"];
const MR: Mood[] = ["neutral", "neutral", "surprised", "neutral", "neutral", "neutral", "surprised", "neutral", "sly", "neutral", "neutral", "neutral", "sly", "neutral", "neutral", "neutral", "neutral", "happy", "neutral", "sly"];
const MG: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "sly", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "happy", "neutral"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_STOP = ff(2, 0.62), T_STOP_END = L[2].end + 6, T_DEVIL = L[3].start - 8, T_ANGEL = L[4].start - 8, T_SOCK = ff(6, 0.5), T_CAR0 = ff(8, 0.35), T_CAR1 = L[8].end + 10, T_CARD = ff(8, 0.2),
  T_GURU = L[9].start - 40, T_ARRIVE = L[9].start + 4, T_SASH = ff(12, 0.55), T_RAYS = ff(17, 0.03), T_RAYS_END = L[17].end + 6, T_BILL = ff(19, 0.5), T_DARK = ff(19, 0.62);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const Chair: React.FC = () => (
  <g>
    <rect x={70} y={1650} width={380} height={480} rx={26} fill="#8a5a33" stroke={INK} strokeWidth={8} />
    {[150, 260, 370].map((x) => <line key={x} x1={x} y1={1690} x2={x} y2={2100} stroke="#6b4426" strokeWidth={10} />)}
  </g>
);
const Table: React.FC = () => (
  <g>
    <rect x={-20} y={2010} width={880} height={320} rx={10} fill="#f3ecd8" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 11 }).map((_, i) => <rect key={i} x={-4 + i * 80} y={2020} width={40} height={300} fill={RED} opacity={0.5} />)}
    <rect x={-40} y={1962} width={920} height={70} rx={14} fill="#b07a45" stroke={INK} strokeWidth={8} />
  </g>
);
const Notebook: React.FC = () => (
  <g transform="translate(700 1975)">
    <rect x={-130} y={-340} width={260} height={340} rx={10} fill="#fffbea" stroke={INK} strokeWidth={8} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={-130} cy={-310 + i * 48} r={9} fill="#8a8a8a" stroke={INK} strokeWidth={3} />)}
    <text x={10} y={-262} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={38} fill={RED}>RECOVERY</text>
    <text x={10} y={-178} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={80} fill={RED}>PLAN</text>
    {[-112, -70, -28].map((y) => <path key={y} d={`M -96,${y} q 15,-14 30,0 t 30,0 t 30,0 t 30,0 t 30,0 t 30,0`} fill="none" stroke="#1b2340" strokeWidth={5} strokeLinecap="round" />)}
  </g>
);
const Phone: React.FC<{ g: number }> = ({ g }) => (
  <g transform="scale(0.55) rotate(6)">
    <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
    <rect x={-70} y={-282} width={140} height={254} rx={12} fill="#10162e" />
    <text x={0} y={-248} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#ffd400">WIN BIG!</text>
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-52 + i * 24} y={-100 - i * 22 - ((g + i * 5) % 20) * 0.6} width={14} height={40 + i * 8} rx={3} fill="#2fe08c" />)}
    <path d="M -14,-60 L -14,-20 L 22,-40 Z" fill="#fff" opacity={0.9} />
  </g>
);
const Stopwatch: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_STOP, 8) * (g < T_STOP_END ? 1 : 1 - ramp(g, T_STOP_END, T_STOP_END + 6));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(700 1380) scale(${k})`}>
      <rect x={-18} y={-132} width={36} height={26} rx={6} fill="#9aa3ad" stroke={INK} strokeWidth={6} />
      <circle r={100} fill="#fff" stroke={INK} strokeWidth={8} />
      <path d="M 0,0 L 0,-78" stroke={RED} strokeWidth={8} strokeLinecap="round" transform={`rotate(${g * 14})`} />
      <circle r={9} fill={INK} />
      <text x={0} y={64} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill={RED}>3 MIN</text>
    </g>
  );
};
const Sock: React.FC<{ g: number }> = ({ g }) => {
  if (g < T_SOCK) return null;
  const p = pop(g, T_SOCK, 10);
  return (
    <g transform={`translate(${PX + 14} ${lerp(500, 1424, Math.min(1.08, p))}) rotate(-18)`}>
      <rect x={-26} y={-84} width={52} height={90} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />
      <ellipse cx={18} cy={14} rx={46} ry={26} fill="#fff" stroke={INK} strokeWidth={6} />
      <rect x={-26} y={-84} width={52} height={24} rx={8} fill={RED} stroke={INK} strokeWidth={4} />
      <ellipse cx={46} cy={16} rx={16} ry={14} fill={RED} />
    </g>
  );
};
const BalanceCard: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_CARD, 8);
  if (k < 0.02 || g > L[8].end + 8) return null;
  return (
    <g transform={`translate(700 1300) scale(${k})`}>
      <rect x={-130} y={-62} width={260} height={124} rx={16} fill="#fff" stroke={INK} strokeWidth={7} />
      <text x={0} y={-20} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill="#445">BALANCE</text>
      <text x={0} y={36} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={54} fill={RED}>$0.00</text>
      {[-70, 70].map((x, i) => <path key={x} d={`M ${x},62 q -10,18 0,28 q 10,-10 0,-28 Z`} fill="#5ab8ff" stroke={INK} strokeWidth={3} transform={`translate(0 ${(g * 4 + i * 20) % 60})`} opacity={0.9} />)}
    </g>
  );
};
const EgoCar: React.FC<{ g: number }> = ({ g }) => {
  const t = ramp(g, T_CAR0, T_CAR1);
  if (t <= 0 || t >= 1) return null;
  const x = lerp(-40, 900, t);
  return (
    <g transform={`translate(${x} 1962)`}>
      <path d="M -105,-22 L -105,-60 Q -105,-72 -90,-72 L 60,-72 Q 100,-72 108,-40 L 112,-22 Z" fill="#1b1b24" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -56,-72 L -34,-112 L 40,-112 L 70,-72 Z" fill="#2a2a38" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -40,-76 L -26,-104 L 6,-104 L 6,-76 Z M 16,-76 L 16,-104 L 36,-104 L 56,-76 Z" fill="#9fd8ff" />
      <rect x={-30} y={-52} width={64} height={24} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />
      <text x={2} y={-33} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#1b1b24">EGO</text>
      {[-62, 66].map((wx) => (
        <g key={wx} transform={`translate(${wx} -18) rotate(${x * 2})`}>
          <circle r={26} fill="#222" stroke={INK} strokeWidth={5} /><circle r={11} fill="#c8ced6" /><line x1={-11} y1={0} x2={11} y2={0} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      <circle cx={-128} cy={-30} r={14 + 4 * Math.sin(g)} fill="#fbfbf8" opacity={0.8} /><circle cx={-152} cy={-36} r={9} fill="#fbfbf8" opacity={0.6} />
    </g>
  );
};
const Sashes: React.FC<{ g: number }> = ({ g }) => (
  <g>
    {[["MISS FOMO", 560], ["MISS HYPE", 780], ["MISS LUCK", 1000]].map(([s, x], i) => {
      const k = pop(g, T_SASH + i * 8, 8);
      if (k < 0.02 || g > L[12].end + 10) return null;
      return (
        <g key={i} transform={`translate(${x} 1180) scale(${k})`}>
          <path d="M -28,-52 L -14,-78 L 0,-56 L 14,-78 L 28,-52 Z" fill="#ffd400" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={-100} y={-40} width={200} height={70} rx={14} fill="#ff7ab8" stroke={INK} strokeWidth={6} />
          <text x={0} y={7} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={28} fill="#fff">{s}</text>
        </g>
      );
    })}
  </g>
);
const Rays: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_RAYS, 8) * (g < T_RAYS_END ? 1 : 1 - ramp(g, T_RAYS_END, T_RAYS_END + 8));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(${RX} 1500) scale(${k}) rotate(${g * 0.5})`} opacity={0.5}>
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d="M 0,0 L -70,-900 L 70,-900 Z" fill="#ffd95a" transform={`rotate(${i * (360 / 14)})`} />)}
    </g>
  );
};
const Bill: React.FC<{ g: number }> = ({ g }) => {
  if (g < T_BILL) return null;
  const p = pop(g, T_BILL, 9);
  return (
    <g transform={`translate(700 ${lerp(1100, 1915, Math.min(1.06, p))}) rotate(-6)`}>
      <rect x={-130} y={-80} width={260} height={160} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
      <text x={0} y={-32} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">ELECTRICITY</text>
      <text x={0} y={14} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill="#1b2340">BILL</text>
      <g transform="translate(0 46) rotate(-8)"><rect x={-100} y={-20} width={200} height={40} rx={6} fill="none" stroke={RED} strokeWidth={5} /><text x={0} y={10} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill={RED}>OVERDUE</text></g>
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
  const c = cur(g), bob = Math.sin(g / 14) * 3, gb = Math.sin(g / 12) * 3, yap = talking(g, "GRANDMA");
  const pipiTalks = L[Math.min(c, L.length - 1)].who === "PIPI";
  const look: [number, number] = pipiTalks ? [8, 0] : [5, 6];
  const dvk = pop(g, T_DEVIL, 8), ank = pop(g, T_ANGEL, 8);
  const moving = g < T_GURU + 44;
  const gx = lerp(1850, GURUX, eio(ramp(g, T_GURU, T_GURU + 44)));
  const gt = talking(g, "GURU");
  const praise = g >= T_RAYS && g <= T_RAYS_END;
  const dark = g >= T_DARK ? 0.55 * ramp(g, T_DARK, T_DARK + 4) * (Math.sin(g * 1.7) > 0.2 ? 1 : 0.15) : 0;
  return (
    <g>
      <Room />
      <Rays g={g} />
      <Chair />
      {g >= T_GURU && (
        <Guru x={gx} y={GROUND} s={2.1} facing={-1} mood={mood(MG, g)} talk={gt} blink={blinkAt(g, 5)} look={[8, 0]} bob={moving ? Math.abs(Math.sin(g * 0.55)) * 5 : Math.sin(g / 13) * 3}
          walk={moving ? g * 0.55 : undefined} armR={moving ? 25 : gt > 0 ? 100 + 8 * Math.sin(g * 0.6) : 40} armL={moving ? -25 : 18 + gt * 40 * Math.sin(g * 0.5)} />
      )}
      <Pipi x={PX} y={PY} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={look} bob={bob} headTilt={4}
        sweat={c === 5 || c === 8 ? 0.5 : 0} armR={40} elbowR={60} armL={12} holdR={<Phone g={g} />} />
      <Table />
      <Notebook />
      <EgoCar g={g} />
      {ank > 0.02 && (
        <Angel x={ANX} y={SY} s={0.5 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={talking(g, "ANGEL") > 0 ? 100 + 22 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      {dvk > 0.02 && (
        <Devil x={DVX} y={SY} s={0.5 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={0} bob={Math.sin(g / 7) * 3}
          armR={talking(g, "DEVIL") > 0 ? 100 + 25 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <Sock g={g} />
      <Stopwatch g={g} />
      <BalanceCard g={g} />
      <Sashes g={g} />
      <Bill g={g} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={praise ? 140 : yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={praise ? 140 : 20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
      {dark > 0.01 && <rect x={-800} y={-1200} width={3040} height={4400} fill="#000" opacity={dark} />}
    </g>
  );
};

type Cam = [number, number, number];
const WIDE: Cam = [790, 1650, 1.0];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: WIDE, a2: [790, 1650, 1.08] },
  { a: [430, 1650, 1.8], a2: [430, 1650, 1.95] },
  { a: [790, 1650, 1.1], a2: [790, 1650, 1.16] },
  { a: [375, 1560, 2.1], a2: [395, 1560, 2.3] },
  { a: [250, 1560, 1.9], a2: [240, 1560, 2.0] },
  { a: [330, 1620, 1.9], a2: [330, 1620, 2.05] },
  { a: [700, 1650, 1.1], a2: [700, 1650, 1.16] },
  { a: [375, 1560, 2.8], a2: [375, 1560, 3.1] },
  { a: [1260, 1600, 2.0], a2: [1260, 1600, 2.2], split: 0.35, b: [440, 1850, 1.2], b2: [480, 1850, 1.2] },
  { a: [800, 1620, 1.2], a2: [800, 1620, 1.3] },
  { a: [430, 1650, 1.8], a2: [430, 1650, 1.95] },
  { a: [960, 1620, 1.9], a2: [960, 1620, 2.0] },
  { a: [1260, 1600, 2.0], a2: [1260, 1600, 2.2], split: 0.4, b: [790, 1500, 1.0], b2: [790, 1500, 1.05] },
  { a: [960, 1620, 1.9], a2: [960, 1620, 2.0] },
  { a: [375, 1560, 2.8], a2: [375, 1560, 3.1] },
  { a: [250, 1560, 2.2], a2: [250, 1560, 2.4] },
  { a: [330, 1620, 1.9], a2: [330, 1620, 2.05] },
  { a: [1260, 1500, 1.5], a2: [1260, 1500, 1.7] },
  { a: [960, 1620, 1.9], a2: [960, 1620, 2.0] },
  { a: [1260, 1600, 2.0], a2: [1260, 1600, 2.2], split: 0.35, b: [790, 1650, 1.0], b2: [790, 1650, 1.05] },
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
  const sh = (i === 0 ? [0] : []).concat([T_ARRIVE, T_SOCK + 9, T_BILL + 9].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 15</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3],
  [T_STOP, "sfx_pop", 0.5], [L[2].end + 1, "sfx_burn", 0.55],
  [T_DEVIL, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4],
  [T_SOCK + 8, "sfx_boing", 0.6], [L[6].end + 1, "sfx_burn", 0.6],
  [T_CARD, "sfx_pop", 0.4], [T_CAR0, "sfx_whoosh", 0.4], [L[8].end + 1, "sfx_burn", 0.7], [L[8].end + 7, "sfx_rimshot", 0.45],
  [T_GURU, "sfx_whoosh", 0.3], [T_ARRIVE, "sfx_thump", 0.4],
  [T_SASH, "sfx_pop", 0.4], [T_SASH + 8, "sfx_pop", 0.4], [T_SASH + 16, "sfx_pop", 0.4], [L[12].end + 1, "sfx_burn", 0.6],
  [ff(16, 0.5), "sfx_sad", 0.3], [T_RAYS, "sfx_sparkle", 0.6], [T_RAYS + 6, "sfx_ding", 0.4],
  [T_BILL + 8, "sfx_thump", 0.6], [L[19].end + 1, "sfx_burn", 0.7], [L[19].end + 7, "sfx_rimshot", 0.45], [at(19, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep15-recovery-plan/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
