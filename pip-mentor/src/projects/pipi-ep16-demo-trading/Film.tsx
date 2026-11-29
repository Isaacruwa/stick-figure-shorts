import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Angel, Devil, Grandma, Guru, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 16 "Pipi discovers demo trading" (9:16 cartoon scene, OWNER-WRITTEN script, no narrator, perfect loop).
// Living room: Pipi celebrates on the couch under confetti, phone showing +$500 (a tiny "DEMO ACCOUNT" in the corner is the joke). Grandma walks in carrying tea; Devil (right shoulder) and Angel (left shoulder) pop in; the Guru walks in at line 7.
// Visual gags that back up the owner's lines: DEMO stamp slams on the phone (line 9), dashed "ghost" bills drift up ("imaginary money"), green matrix code rains ("profits living in a simulation"),
// a grocery bag appears ("buy me groceries"), a tower of dirty plates with a sticky note ("the only account with guaranteed returns"). Last line also slams the EP 16 stamp.
// Line indexes: GRANDMA 0,2,10,15,17,21 / PIPI 1,3,6,8,11,16,20 / DEVIL 4,12,18 / ANGEL 5,13,19 / GURU 7,9,14.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#2fe08a";
const PX = 300, PY = GROUND + 60, RX = 1200, GURUX = 820, DVX = PX + 115, ANX = PX - 115, SY = PY - 590;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", ANGEL: "#fff3a8", GURU: "#ffd27a", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "happy", "happy", "happy", "happy", "worried", "worried", "worried", "happy", "worried", "sad", "worried", "worried", "worried", "sad", "sad", "sad", "worried", "worried", "worried", "happy", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "sly", "happy", "sly", "sly", "sly", "happy", "worried", "sly", "sly", "happy", "sly", "worried", "sly", "sly", "sly", "happy", "sly", "sad", "sad"];
const MA: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "worried", "worried", "neutral", "neutral", "worried", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "happy"];
const MR: Mood[] = ["sly", "neutral", "surprised", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "surprised", "neutral", "neutral", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "neutral", "neutral", "happy"];
const MG: Mood[] = ["neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "sly", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral", "neutral"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_DEVIL = L[4].start - 8, T_ANGEL = L[5].start - 8, T_GURU = L[7].start - 40, T_ARRIVE = L[7].start + 4, T_DEMO = ff(9, 0.55);
const T_CONF_END = ff(3, 0.8), T_GHOST = ff(10, 0.35), T_GHOST_END = L[11].start + 20, T_RAIN0 = L[15].start, T_RAIN1 = L[16].start + 30;
const T_GROC = ff(17, 0.45), T_GROC_END = L[17].end + 30, T_DISH = ff(21, 0.4);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const CouchBack: React.FC = () => (
  <g>
    <rect x={30} y={1600} width={610} height={500} rx={50} fill="#7a3b3b" stroke={INK} strokeWidth={8} />
    <rect x={80} y={1650} width={250} height={300} rx={30} fill="#8a4646" /><rect x={340} y={1650} width={250} height={300} rx={30} fill="#8a4646" />
  </g>
);
const CouchFront: React.FC = () => (
  <g>
    <rect x={50} y={2040} width={570} height={290} rx={24} fill="#9b4a4a" stroke={INK} strokeWidth={8} />
    <rect x={50} y={2012} width={570} height={56} rx={26} fill="#b05a5a" stroke={INK} strokeWidth={8} />
    <rect x={-10} y={1850} width={110} height={480} rx={40} fill="#8a4646" stroke={INK} strokeWidth={8} />
    <rect x={570} y={1850} width={110} height={480} rx={40} fill="#8a4646" stroke={INK} strokeWidth={8} />
  </g>
);
const Phone: React.FC<{ g: number }> = ({ g }) => {
  const st = pop(g, T_DEMO, 8), demo = g >= T_DEMO;
  return (
    <g transform="rotate(6)">
      <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-282} width={140} height={254} rx={12} fill="#0f1a14" />
      <text x={0} y={-252} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#9fd9b3">PROFIT</text>
      <text x={0} y={-206} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={42} fill={demo ? "#6f8a7a" : GREEN}>+$500</text>
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-52 + i * 24} y={-60 - (20 + i * 18)} width={14} height={20 + i * 18} rx={3} fill={demo ? "#4f6a5a" : GREEN} />)}
      <text x={0} y={-40} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={11} fill="#5b7a66">DEMO ACCOUNT</text>
      {demo && (
        <g transform={`translate(0 -150) rotate(-16) scale(${Math.max(0.01, st)})`}>
          <rect x={-64} y={-30} width={128} height={60} rx={8} fill="#fff" fillOpacity={0.92} stroke={RED} strokeWidth={7} />
          <text x={0} y={14} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={42} fill={RED}>DEMO</text>
        </g>
      )}
    </g>
  );
};
const Tea: React.FC<{ g: number }> = ({ g }) => (
  <g transform="rotate(-6)">
    <ellipse cx={0} cy={-8} rx={54} ry={12} fill="#fbfbf8" stroke={INK} strokeWidth={5} />
    <path d="M -38,-14 L -32,-74 Q 0,-60 32,-74 L 38,-14 Z" fill="#fbfbf8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-74} rx={32} ry={9} fill="#8a4a1e" stroke={INK} strokeWidth={4} />
    <path d="M 38,-58 Q 68,-58 62,-38 Q 58,-26 38,-30" fill="none" stroke={INK} strokeWidth={6} />
    {[-14, 14].map((dx, i) => <path key={i} d={`M ${dx},-90 q ${8 * Math.sin(g * 0.2 + i)},-18 0,-34`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />)}
  </g>
);
const Confetti: React.FC<{ g: number }> = ({ g }) => {
  const fade = 1 - ramp(g, T_CONF_END, T_CONF_END + 20);
  if (fade <= 0) return null;
  const cols = ["#ffd400", "#ff5a6a", "#2fe08a", "#5ab8ff", "#ff8fb8"];
  return (
    <g opacity={fade}>
      {Array.from({ length: 60 }).map((_, i) => {
        const x = 40 + rnd(`cx${i}`) * 1380 + Math.sin(g * 0.1 + i) * 30, y = 450 + ((g * 9 + rnd(`cy${i}`) * 1800) % 1800);
        return <rect key={i} x={-11} y={-6} width={22} height={12} fill={cols[i % 5]} transform={`translate(${x} ${y}) rotate(${g * 7 + i * 40})`} />;
      })}
    </g>
  );
};
const GhostBills: React.FC<{ g: number }> = ({ g }) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const t0 = T_GHOST + i * 6, u = ramp(g, t0, t0 + 64) * (g < T_GHOST_END + i * 6 ? 1 : 0);
    if (u <= 0 || u >= 1) continue;
    const x = 330 + i * 110 + Math.sin(u * 7 + i) * 40, y = lerp(1900, 760, u);
    out.push(
      <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(u * 5 + i) * 14})`} opacity={0.55 * (1 - ramp(u, 0.75, 1))}>
        <rect x={-52} y={-28} width={104} height={56} rx={6} fill="#c8f0d0" fillOpacity={0.5} stroke="#2a6b3d" strokeWidth={4} strokeDasharray="10 8" />
        <text x={0} y={9} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#2a6b3d">$</text>
      </g>
    );
  }
  return <g>{out}</g>;
};
const MatrixRain: React.FC<{ g: number }> = ({ g }) => {
  const op = 0.55 * ramp(g, T_RAIN0, T_RAIN0 + 10) * (1 - ramp(g, T_RAIN1 - 10, T_RAIN1));
  if (op <= 0) return null;
  const out: React.ReactNode[] = [];
  for (let c = 0; c < 16; c++) {
    const x = 30 + c * 92, off = (g * (12 + (c % 4) * 3) + c * 211) % 2600;
    for (let r = 0; r < 12; r++) {
      const y = off - r * 52 + 200;
      if (y < 400 || y > 2300) continue;
      const ch = ["0", "1", "$", "0", "1"][Math.floor(rnd(`mx${c}_${r}_${Math.floor(g / 5)}`) * 5)];
      out.push(<text key={`${c}_${r}`} x={x} y={y} fontFamily="monospace" fontWeight={700} fontSize={44} fill={GREEN} opacity={op * (1 - r / 13)}>{ch}</text>);
    }
  }
  return <g>{out}</g>;
};
const Groceries: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_GROC, 8) * (g < T_GROC_END ? 1 : 1 - ramp(g, T_GROC_END, T_GROC_END + 8));
  if (k < 0.02) return null;
  return (
    <g transform={`translate(940 ${GROUND}) scale(${k})`}>
      <ellipse cx={-28} cy={-186} rx={18} ry={60} transform="rotate(-18 -28 -186)" fill="#e8b25a" stroke={INK} strokeWidth={4} />
      <path d="M 22,-170 L 44,-250 L 66,-170 Z" fill="#f08a2e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 36,-246 l -10,-26 M 44,-250 l 2,-32 M 52,-246 l 12,-26" stroke="#2fa05a" strokeWidth={7} strokeLinecap="round" />
      <path d="M -62,0 L -70,-176 L 70,-176 L 62,0 Z" fill="#c8a46a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <text x={0} y={-78} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#7a5a2a">FOOD</text>
    </g>
  );
};
const Plates: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_DISH, 10);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(760 ${GROUND - 20}) scale(1 ${Math.max(0.01, k)})`}>
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i} transform={`translate(${Math.sin(i * 1.7) * 14} ${-i * 26})`}>
          <ellipse cx={0} cy={0} rx={112} ry={22} fill="#fbfbf8" stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={-2} rx={78} ry={12} fill="#e4e9f2" />
        </g>
      ))}
      <ellipse cx={4} cy={-9 * 26 + 8} rx={46} ry={16} fill="#ffd400" stroke={INK} strokeWidth={5} />
      {[-60, -20, 40, 76].map((dx, i) => <circle key={i} cx={dx} cy={-9 * 26 - 6 - (i % 2) * 12} r={11 + (i % 3) * 3} fill="#fff" stroke="#9ec8ee" strokeWidth={3} opacity={0.9} />)}
      <g transform={`translate(150 ${-9 * 26 + 60}) rotate(8)`}>
        <rect x={-74} y={-36} width={148} height={72} rx={6} fill="#fff59a" stroke={INK} strokeWidth={5} />
        <text x={0} y={-6} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill="#1b2340">DISH</text>
        <text x={0} y={24} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill="#1b2340">ACCOUNT</text>
      </g>
    </g>
  );
};

const SceneW: React.FC<{ g: number }> = ({ g }) => {
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3;
  const pipiTalks = L[Math.min(c, L.length - 1)].who === "PIPI";
  const party = c <= 4;
  const look: [number, number] = pipiTalks ? [8, 0] : [5, 6];
  const dvk = pop(g, T_DEVIL, 8), ank = pop(g, T_ANGEL, 8);
  const gMoving = g < T_GURU + 44, gx = lerp(1750, GURUX, eio(ramp(g, T_GURU, T_GURU + 44))), gt = talking(g, "GURU");
  const rMoving = g < 42, rx = lerp(1750, RX, eio(ramp(g, 0, 42)));
  return (
    <g>
      <Room />
      <MatrixRain g={g} />
      <CouchBack />
      {g >= T_GURU && (
        <Guru x={gx} y={GROUND} s={2.1} facing={-1} mood={mood(MG, g)} talk={gt} blink={blinkAt(g, 5)} look={[8, 0]} bob={gMoving ? Math.abs(Math.sin(g * 0.55)) * 5 : Math.sin(g / 13) * 3}
          walk={gMoving ? g * 0.55 : undefined} armR={gMoving ? 25 : gt > 0 ? 100 + 8 * Math.sin(g * 0.6) : 40} armL={gMoving ? -25 : 18 + gt * 40 * Math.sin(g * 0.5)} />
      )}
      <Pipi x={PX} y={PY} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={look} bob={party ? Math.sin(g * 0.5) * 8 : Math.sin(g / 14) * 3} headTilt={4}
        sweat={c === 6 || c === 9 ? 0.5 : 0} armR={party ? 100 + 18 * Math.sin(g * 0.5) : 40} elbowR={party ? 20 : 60} armL={party ? 125 + 15 * Math.sin(g * 0.5 + 1) : 12} holdR={<Phone g={g} />} />
      <CouchFront />
      {ank > 0.02 && (
        <Angel x={ANX} y={SY} s={0.5 * ank} facing={1} mood={mood(MA, g)} talk={talking(g, "ANGEL")} blink={blinkAt(g, 6)} look={[8, 0]} bob={Math.sin(g / 8) * 3}
          armR={talking(g, "ANGEL") > 0 ? 100 + 22 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      {dvk > 0.02 && (
        <Devil x={DVX} y={SY} s={0.5 * dvk} facing={-1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 20 ? 0.6 : 0} bob={Math.sin(g / 7) * 3}
          armR={talking(g, "DEVIL") > 0 ? 100 + 25 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <GhostBills g={g} />
      <Plates g={g} />
      <Groceries g={g} />
      <Confetti g={g} />
      <Grandma x={rx} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={rMoving ? Math.abs(Math.sin(g * 0.55)) * 5 : gb} headTilt={yap > 0 ? 3 : 0}
        walk={rMoving ? g * 0.55 : undefined} armR={yap > 0 && !rMoving ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Tea g={g} />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [700, 1650, 1.08], a2: [700, 1650, 1.15] },
  { a: [450, 1700, 2.0], a2: [450, 1700, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [380, 1560, 2.1], a2: [400, 1560, 2.3] },
  { a: [300, 1560, 1.9], a2: [290, 1560, 2.0] },
  { a: [330, 1620, 2.1], a2: [330, 1620, 2.3] },
  { a: [780, 1620, 1.25], a2: [780, 1620, 1.35] },
  { a: [450, 1700, 2.0], a2: [480, 1700, 2.2] },
  { a: [820, 1620, 2.0], a2: [820, 1620, 2.1], split: 0.4, b: [480, 1700, 2.4], b2: [480, 1700, 2.6] },
  { a: [750, 1650, 1.1], a2: [750, 1600, 1.2] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [415, 1560, 3.0], a2: [415, 1560, 3.3] },
  { a: [250, 1560, 2.4], a2: [250, 1560, 2.6] },
  { a: [820, 1620, 1.9], a2: [820, 1620, 2.0] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.2], split: 0.35, b: [720, 1650, 1.0], b2: [720, 1650, 1.05] },
  { a: [400, 1680, 1.9], a2: [400, 1680, 2.1] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.2], split: 0.5, b: [900, 1560, 1.3], b2: [900, 1560, 1.35] },
  { a: [415, 1560, 3.0], a2: [415, 1560, 3.3] },
  { a: [250, 1560, 2.4], a2: [250, 1560, 2.6] },
  { a: [330, 1620, 2.0], a2: [330, 1620, 2.2] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.35, b: [740, 1450, 1.05], b2: [740, 1450, 1.1] },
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
  const sh = (i === 0 ? [0] : []).concat([T_ARRIVE, T_DEMO, T_DISH].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 16</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3], [at(0, 8), "sfx_sparkle", 0.4], [L[1].start + 8, "sfx_coin", 0.4],
  [L[2].end + 1, "sfx_burn", 0.5], [T_DEVIL, "sfx_pop", 0.5], [T_ANGEL, "sfx_sparkle", 0.4], [L[6].end + 1, "sfx_sad", 0.4],
  [T_GURU, "sfx_whoosh", 0.3], [T_ARRIVE, "sfx_thump", 0.4],
  [T_DEMO, "sfx_thump", 0.8], [T_DEMO + 2, "sfx_sad", 0.4],
  [T_GHOST, "sfx_whoosh", 0.3], [L[10].end + 1, "sfx_burn", 0.6], [L[10].end + 7, "sfx_rimshot", 0.4],
  [T_RAIN0, "sfx_click", 0.3], [L[15].end + 1, "sfx_burn", 0.7], [L[15].end + 7, "sfx_rimshot", 0.45],
  [T_GROC, "sfx_pop", 0.5], [L[17].end + 1, "sfx_burn", 0.5],
  [T_DISH, "sfx_thump", 0.6], [T_DISH + 3, "sfx_ding", 0.3], [L[21].end + 1, "sfx_burn", 0.7], [L[21].end + 7, "sfx_rimshot", 0.5], [at(21, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep16-demo-trading/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
