import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 17 "Pipi thinks he's a forex guru" (9:16 cartoon scene, OWNER-WRITTEN script, no narrator, perfect loop).
// Pipi (sunglasses, phone, "teaching an online class") stands in front of a wall mirror; his reflection is a mirrored copy (clipped to the mirror, phone text reversed). Grandma walks in at line 1.
// The Devil is NOT on a shoulder: he perches on top of the mirror frame (not in the reflection) from line 6.
// Gags that back up the owner's lines: FOREX CLASS banner swapped for the "HOW I MADE MY FIRST MILLION" course poster + $99 burst, three milk cartons ("owes the shopkeeper"), a floor "stream" of tears with a rubber duck (ep 11 callback),
// a CERTIFIED FOREX GURU certificate that gets a FAKE stamp, a packed suitcase tagged UNCLE'S on the last line (+ EP 17 stamp). Line indexes: GRANDMA 1,3,5,8,10,12,14,16 / PIPI 0,2,4,7,9,13,15 / DEVIL 6,11.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GOLD = "#f0b84a";
const PX = 640, RX = 1200, MX = 400, REFX = 2 * MX - PX;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["sly", "neutral", "sly", "worried", "happy", "worried", "neutral", "happy", "sad", "sly", "sad", "neutral", "worried", "sly", "sad", "happy", "surprised"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "sly", "sly", "happy", "sly", "sly", "sly", "sly", "happy", "worried", "sly", "worried", "sly", "sad"];
const MR: Mood[] = ["neutral", "surprised", "neutral", "sly", "neutral", "sly", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "sly", "neutral", "sly", "neutral", "sly"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_WALK = ff(0, 0.45), T_ARRIVE = T_WALK + 44, T_MILK = ff(5, 0.62), T_DEVIL = L[6].start - 8, T_COURSE = ff(6, 0.55), T_PRICE = ff(7, 0.6);
const T_STREAM = ff(10, 0.5), T_CERT = ff(12, 0.3), T_FAKE = ff(12, 0.75), T_CASE = ff(16, 0.6);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const Phone: React.FC<{ g: number }> = ({ g }) => (
  <g transform="rotate(6)">
    <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
    <rect x={-70} y={-282} width={140} height={254} rx={12} fill="#1b2a55" />
    <rect x={-60} y={-270} width={62} height={26} rx={13} fill={RED} />
    <text x={-29} y={-251} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={18} fill="#fff" opacity={0.7 + 0.3 * Math.sin(g * 0.3)}>LIVE</text>
    <text x={0} y={-196} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={56} fill="#ffd400">0</text>
    <text x={0} y={-160} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#9fb3d9">WATCHING</text>
  </g>
);
const PipiFig: React.FC<{ g: number; x: number; facing: 1 | -1 }> = ({ g, x, facing }) => {
  const c = cur(g), talk = talking(g, "PIPI"), pt = L[Math.min(c, L.length - 1)].who === "PIPI";
  const lk: [number, number] = c === 0 || c === 6 || c === 7 || c === 11 ? [8, -4] : [-8, 0];
  return (
    <Pipi x={x} y={GROUND} s={2.1} facing={facing} mood={mood(MP, g)} talk={talk} blink={blinkAt(g, 2)} look={lk} bob={Math.sin(g / 14) * 3} headTilt={pt ? 3 : 0} shades
      armR={80 + 6 * Math.sin(g * 0.5)} elbowR={35} armL={talk > 0 ? 40 + 30 * Math.sin(g * 0.4) : 15} holdR={<g transform="scale(-1 1)"><Phone g={g} /></g>} />
  );
};
const Mirror: React.FC<{ g: number }> = ({ g }) => (
  <g>
    <defs><clipPath id="mirrorClip"><rect x={60} y={1100} width={320} height={1135} rx={14} /></clipPath></defs>
    <rect x={36} y={1076} width={368} height={1180} rx={26} fill={GOLD} stroke={INK} strokeWidth={8} />
    <rect x={60} y={1100} width={320} height={1135} rx={14} fill="#cfe9f5" />
    <g clipPath="url(#mirrorClip)">
      <rect x={60} y={GROUND - 30} width={320} height={300} fill="#b9d6e4" />
      <PipiFig g={g} x={REFX} facing={1} />
      <path d="M 90,1100 L 170,1100 L 70,1700 L 60,1700 Z M 200,1100 L 230,1100 L 120,1900 L 100,1900 Z" fill="#fff" opacity={0.28} />
    </g>
    <rect x={60} y={1100} width={320} height={1135} rx={14} fill="none" stroke={INK} strokeWidth={5} />
  </g>
);
const Sign: React.FC<{ g: number }> = ({ g }) => {
  const course = g >= T_COURSE, k = course ? pop(g, T_COURSE, 8) : 1, pk = pop(g, T_PRICE, 8);
  const star: string[] = [];
  for (let i = 0; i < 24; i++) { const r = i % 2 ? 54 : 74, a = (i / 24) * Math.PI * 2; star.push(`${Math.cos(a) * r},${Math.sin(a) * r}`); }
  return (
    <g>
      <g transform={`translate(700 860) scale(${Math.max(0.01, k)})`}>
        <rect x={-230} y={-110} width={460} height={220} rx={20} fill="#1b2750" stroke={INK} strokeWidth={8} />
        {!course ? (
          <g>
            <text x={0} y={-22} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={52} fill={GOLD}>FOREX CLASS</text>
            <text x={0} y={52} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={46} fill="#fff">$1,000 DAILY</text>
          </g>
        ) : (
          <g>
            <text x={0} y={-24} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill="#fff">HOW I MADE MY</text>
            <text x={0} y={34} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={42} fill={GOLD}>FIRST MILLION!</text>
          </g>
        )}
      </g>
      {pk > 0.02 && (
        <g transform={`translate(890 940) rotate(10) scale(${pk})`}>
          <polygon points={star.join(" ")} fill="#ffd400" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <text x={0} y={16} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={46} fill={RED}>$99</text>
        </g>
      )}
    </g>
  );
};
const Cert: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_CERT, 9), fk = pop(g, T_FAKE, 7);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(1200 880) scale(${k})`}>
      <rect x={-170} y={-125} width={340} height={250} rx={10} fill="#fffbea" stroke={GOLD} strokeWidth={10} />
      <text x={0} y={-60} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={32} fill="#7a5a14">CERTIFIED</text>
      <text x={0} y={-12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={42} fill="#1b2340">FOREX GURU</text>
      <text x={0} y={34} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={18} fill="#777">signed by: Pipi</text>
      <circle cx={0} cy={80} r={26} fill={RED} stroke={INK} strokeWidth={5} /><path d="M -14,100 l -8,24 l 14,-8 l 8,12 l 0,-28 M 14,100 l 8,24 l -14,-8 l -8,12" fill={RED} stroke={INK} strokeWidth={3} />
      {fk > 0.02 && (
        <g transform={`rotate(-14) scale(${fk})`}>
          <rect x={-130} y={-48} width={260} height={96} rx={10} fill="#fff" fillOpacity={0.85} stroke={RED} strokeWidth={10} />
          <text x={0} y={26} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={84} fill={RED}>FAKE</text>
        </g>
      )}
    </g>
  );
};
const Milk: React.FC<{ g: number }> = ({ g }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const k = pop(g, T_MILK + i * 9, 8);
      if (k < 0.02) return null;
      return (
        <g key={i} transform={`translate(${860 + i * 72} ${GROUND}) scale(${k})`}>
          <path d="M -30,0 L -30,-84 L -14,-104 L 14,-104 L 30,-84 L 30,0 Z" fill="#fbfbf8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-30} y={-58} width={60} height={36} fill="#5ab8ff" stroke={INK} strokeWidth={4} />
          <text x={0} y={-33} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#fff">MILK</text>
        </g>
      );
    })}
  </g>
);
const Stream: React.FC<{ g: number }> = ({ g }) => {
  const u = eio(ramp(g, T_STREAM, T_STREAM + 40));
  if (u <= 0) return null;
  const x0 = 560, x1 = lerp(560, 1500, u), pts: string[] = [];
  for (let x = x0; x <= x1; x += 20) pts.push(`${x},${2212 + Math.sin(x * 0.03 + g * 0.3) * 6}`);
  return (
    <g>
      <path d={`M ${x0},2262 L ${pts.join(" L ")} L ${x1},2262 Z`} fill="#5ab8ff" fillOpacity={0.92} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => { const rx = x0 + 120 + i * 230 + (g * 3) % 60; return rx < x1 - 20 ? <path key={i} d={`M ${rx},2236 q 20,-10 40,0`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} /> : null; })}
    </g>
  );
};
const Duck: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_STREAM + 10, T_STREAM + 120);
  if (u <= 0 || u >= 1) return null;
  const x = lerp(620, 1460, u), y = 2198 + Math.sin(g * 0.25) * 6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={46} ry={30} fill="#ffd400" stroke={INK} strokeWidth={5} />
      <circle cx={34} cy={-30} r={24} fill="#ffd400" stroke={INK} strokeWidth={5} />
      <path d="M 54,-30 L 78,-24 L 54,-18 Z" fill="#f08a2e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={40} cy={-36} r={4.5} fill={INK} />
      <path d="M -20,-6 Q -4,-22 14,-4" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};
const Tears: React.FC<{ g: number }> = ({ g }) => {
  if (g < T_STREAM || g > L[11].start) return null;
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => { const side = i % 2 ? 1 : -1, y = 1545 + ((g * 6 + i * 31) % 150); return <path key={i} d={`M ${PX + side * 44 + (i % 3) * 4},${y} q -7,12 0,16 q 7,-4 0,-16 z`} fill="#8fd0ff" stroke={INK} strokeWidth={3} />; })}
    </g>
  );
};
const Case: React.FC<{ g: number }> = ({ g }) => {
  if (g < T_CASE) return null;
  const eo = ramp(g, T_CASE, T_CASE + 8), y = GROUND - (1 - eo * eo) * 900;
  return (
    <g transform={`translate(930 ${y})`}>
      <path d="M -34,-122 L -34,-146 L 34,-146 L 34,-122" fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-84} y={-122} width={168} height={122} rx={12} fill="#8a4a2e" stroke={INK} strokeWidth={7} />
      <rect x={-60} y={-122} width={14} height={122} fill="#6a3a22" /><rect x={46} y={-122} width={14} height={122} fill="#6a3a22" />
      <rect x={-14} y={-72} width={28} height={20} rx={4} fill={GOLD} stroke={INK} strokeWidth={4} />
      <g transform="translate(40 -96) rotate(10)">
        <rect x={-52} y={-18} width={104} height={36} rx={6} fill="#fffbea" stroke={INK} strokeWidth={4} />
        <text x={0} y={7} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#1b2340">UNCLE'S</text>
      </g>
    </g>
  );
};

const SceneW: React.FC<{ g: number }> = ({ g }) => {
  const yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, dvk = pop(g, T_DEVIL, 8);
  const rMoving = g < T_ARRIVE, rx = lerp(1750, RX, eio(ramp(g, T_WALK, T_ARRIVE)));
  return (
    <g>
      <Room />
      <Sign g={g} />
      <Cert g={g} />
      <Mirror g={g} />
      {dvk > 0.02 && (
        <Devil x={220} y={1080} s={0.9 * dvk} facing={1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={0} bob={Math.sin(g / 7) * 3}
          armR={talking(g, "DEVIL") > 0 ? 100 + 25 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <Stream g={g} />
      <Milk g={g} />
      <PipiFig g={g} x={PX} facing={-1} />
      <Tears g={g} />
      <Case g={g} />
      <Grandma x={rx} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={rMoving ? Math.abs(Math.sin(g * 0.55)) * 5 : gb} headTilt={yap > 0 ? 3 : 0}
        walk={g >= T_WALK && rMoving ? g * 0.55 : undefined} armR={yap > 0 && !rMoving ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
      <Duck g={g} />
    </g>
  );
};
const Spoon: React.FC = () => (
  <g transform="rotate(-8)">
    <line x1={0} y1={0} x2={0} y2={-120} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={0} cy={-142} rx={24} ry={32} fill="#c98a4b" stroke={INK} strokeWidth={5} />
  </g>
);

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [640, 1650, 1.1], a2: [640, 1650, 1.18] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [560, 1620, 1.9], a2: [560, 1620, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [560, 1620, 2.0], a2: [560, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.2], split: 0.45, b: [900, 1600, 1.25], b2: [900, 1600, 1.3] },
  { a: [260, 900, 2.0], a2: [260, 900, 2.2], split: 0.5, b: [640, 1500, 1.1], b2: [640, 1500, 1.15] },
  { a: [640, 1500, 1.15], a2: [640, 1500, 1.22] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [560, 1620, 2.0], a2: [560, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [800, 1600, 1.15], b2: [800, 1600, 1.2] },
  { a: [260, 900, 2.0], a2: [260, 900, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.25, b: [1150, 1150, 1.5], b2: [1150, 1150, 1.6] },
  { a: [560, 1620, 2.0], a2: [560, 1620, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [560, 1620, 2.2], a2: [560, 1620, 2.4] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.35, b: [800, 1600, 1.1], b2: [800, 1600, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_ARRIVE, T_FAKE, T_CASE].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 17</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3], [T_WALK, "sfx_whoosh", 0.3], [T_ARRIVE, "sfx_thump", 0.4],
  [L[3].end + 1, "sfx_burn", 0.6], [L[3].end + 7, "sfx_rimshot", 0.4], [L[5].end + 1, "sfx_burn", 0.6],
  [T_MILK, "sfx_pop", 0.4], [T_MILK + 9, "sfx_pop", 0.4], [T_MILK + 18, "sfx_pop", 0.4],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 6, "sfx_pop", 0.5], [T_COURSE, "sfx_pop", 0.5], [T_PRICE, "sfx_coin", 0.5],
  [L[8].end + 1, "sfx_burn", 0.6], [T_STREAM, "sfx_whoosh", 0.4], [L[10].end + 1, "sfx_burn", 0.7], [L[10].end + 7, "sfx_rimshot", 0.45],
  [T_CERT, "sfx_pop", 0.5], [T_FAKE, "sfx_thump", 0.8], [T_FAKE + 3, "sfx_sad", 0.35], [L[12].end + 1, "sfx_burn", 0.7],
  [L[14].end + 1, "sfx_burn", 0.7], [T_CASE, "sfx_whoosh", 0.4], [T_CASE + 8, "sfx_thump", 0.7], [L[16].end + 1, "sfx_burn", 0.7], [L[16].end + 7, "sfx_rimshot", 0.5], [at(16, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep17-forex-guru/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
