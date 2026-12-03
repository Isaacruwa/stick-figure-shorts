import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 20 "Pipi bought a forex robot" (9:16 cartoon scene, OWNER-WRITTEN script, no narrator, perfect loop).
// Pipi sits behind a desk (desk front hides his legs) smiling at a laptop (screen: ROBOT 3000, 100% GUARANTEED). A hand-drawn ROBOT stands on the desk. The Devil is NOT on a shoulder: he stands on the desk and shoves a sack of money into the robot's belly hatch.
// Gags that back up the owner's lines: ZZZ while he "sleeps", a washing machine that works hard (Grandma's line), the laptop turns red -$200 and the robot goes dizzy with smoke, the robot puts on Pipi's mint hoodie + tuft ("learned from its owner"),
// the laptop shows SELLER HAS LEFT THE CHAT, and the robot's bubble says 404: BRAIN NOT FOUND on the last line (+ EP 20 stamp). Line indexes: PIPI 0,2,5,7 / GRANDMA 1,4,6,8 / DEVIL 3.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#2fe08a", GOLD = "#f0b84a", DESKY = 1988;
const PX = 360, PY = GROUND + 60, RX = 1200, ROBX = 640, DVX = 130, WMX = 905;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "happy", "happy", "happy", "neutral", "surprised", "sad", "worried", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "happy", "sly", "sly", "sly", "sly", "sad"];
const MR: Mood[] = ["neutral", "sly", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "sly"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_ZZZ = ff(0, 0.72), T_DEVIL = L[3].start - 8, T_SACK = ff(3, 0.5), T_GULP = T_SACK + 30, T_WASH = ff(4, 0.5), T_LOSS = ff(5, 0.45), T_LEARN = ff(6, 0.4), T_SELLER = ff(7, 0.4), T_404 = ff(8, 0.82);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
  </g>
);
const Desk: React.FC = () => (
  <g>
    <rect x={80} y={2030} width={680} height={280} rx={14} fill="#a8794a" stroke={INK} strokeWidth={8} />
    <rect x={120} y={2070} width={250} height={190} rx={10} fill="#946639" stroke={INK} strokeWidth={5} />
    <rect x={60} y={1984} width={720} height={54} rx={14} fill="#c28f5a" stroke={INK} strokeWidth={8} />
  </g>
);
const Laptop: React.FC<{ g: number }> = ({ g }) => {
  const loss = g >= T_LOSS, seller = g >= T_SELLER, flash = loss && !seller ? 0.5 + 0.5 * Math.sin(g * 0.6) : 0;
  return (
    <g>
      <path d="M 170,1992 L 210,1932 L 510,1932 L 550,1992 Z" fill="#9aa3ad" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={206} y={1690} width={308} height={246} rx={14} fill="#2b3340" stroke={INK} strokeWidth={7} />
      <rect x={220} y={1704} width={280} height={218} rx={8} fill={seller ? "#10162e" : loss ? (flash > 0.5 ? "#b3122a" : "#7a1020") : "#0f1f19"} />
      {!loss && (
        <g>
          <text x={360} y={1742} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={26} fill="#ffd400">ROBOT 3000</text>
          <text x={360} y={1832} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={86} fill={GREEN}>100%</text>
          <text x={360} y={1884} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#9fd9b3">GUARANTEED</text>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={238 + i * 18} y={1912 - (8 + i * 5)} width={10} height={8 + i * 5} fill={GREEN} opacity={0.7} />)}
        </g>
      )}
      {loss && !seller && (
        <g>
          <text x={360} y={1840} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={104} fill="#fff">-$200</text>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={238 + i * 18} y={1712 + i * 6} width={10} height={14 + i * 8} fill="#ffd1d6" opacity={0.7} />)}
        </g>
      )}
      {seller && (
        <g>
          <text x={360} y={1800} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill="#ffd400">SELLER</text>
          <text x={360} y={1846} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={24} fill="#fff">HAS LEFT THE CHAT</text>
        </g>
      )}
    </g>
  );
};
const Robot: React.FC<{ g: number }> = ({ g }) => {
  const lost = g >= T_LOSS, learn = g >= T_LEARN, gulp = ramp(g, T_GULP, T_GULP + 6) * (1 - ramp(g, T_GULP + 6, T_GULP + 20));
  const wave = Math.sin(g * 0.35) * 12, dizzy = lost && g < T_LEARN, bk = pop(g, T_LEARN, 8), bub = pop(g, T_404, 8);
  const sq = 1 + 0.12 * gulp;
  return (
    <g transform={`translate(${ROBX} ${DESKY}) scale(${1} ${sq})`}>
      <rect x={-40} y={-52} width={24} height={52} rx={6} fill="#7f93a8" stroke={INK} strokeWidth={5} /><rect x={16} y={-52} width={24} height={52} rx={6} fill="#7f93a8" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${lost ? 20 : -20 - wave} -62 -150)`}><rect x={-96} y={-156} width={36} height={86} rx={12} fill="#7f93a8" stroke={INK} strokeWidth={5} /><circle cx={-78} cy={-64} r={16} fill="#5b6f84" stroke={INK} strokeWidth={4} /></g>
      <g transform={`rotate(${lost ? -20 : 20 + wave} 62 -150)`}><rect x={60} y={-156} width={36} height={86} rx={12} fill="#7f93a8" stroke={INK} strokeWidth={5} /><circle cx={78} cy={-64} r={16} fill="#5b6f84" stroke={INK} strokeWidth={4} /></g>
      <rect x={-64} y={-176} width={128} height={126} rx={16} fill="#9fb4c8" stroke={INK} strokeWidth={6} />
      <rect x={-38} y={-150} width={76} height={36} rx={6} fill="#10162e" stroke={INK} strokeWidth={4} />
      <text x={0} y={-122} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={28} fill="#5af0ff">BOT</text>
      <rect x={-34} y={-100} width={68} height={40} rx={6} fill={gulp > 0.05 ? "#2b3340" : "#8aa0b6"} stroke={INK} strokeWidth={4} />
      {learn && (
        <g transform={`scale(${Math.max(0.01, bk)})`}>
          <rect x={-70} y={-180} width={140} height={134} rx={18} fill="#2fbf8f" stroke={INK} strokeWidth={6} />
          <path d="M -26,-180 q 26,34 52,0" fill="#27a87c" stroke={INK} strokeWidth={4} /><path d="M -10,-148 l 0,26 M 10,-148 l 0,26" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      <rect x={-14} y={-192} width={28} height={18} fill="#7f93a8" stroke={INK} strokeWidth={4} />
      <rect x={-54} y={-272} width={108} height={86} rx={18} fill="#a9bdd0" stroke={INK} strokeWidth={6} />
      {dizzy ? (
        <g stroke="#5af0ff" strokeWidth={8} strokeLinecap="round">
          <path d="M -36,-244 l 22,22 M -14,-244 l -22,22" /><path d="M 14,-244 l 22,22 M 36,-244 l -22,22" />
        </g>
      ) : (
        <g>
          <rect x={-38} y={-248} width={28} height={26} rx={6} fill="#5af0ff" stroke={INK} strokeWidth={4} /><rect x={10} y={-248} width={28} height={26} rx={6} fill="#5af0ff" stroke={INK} strokeWidth={4} />
          <rect x={-28} y={-240} width={10} height={10} fill={INK} transform={`translate(${learn ? 0 : 0} ${learn ? 6 : 0})`} /><rect x={18} y={-240} width={10} height={10} fill={INK} transform={`translate(0 ${learn ? 6 : 0})`} />
        </g>
      )}
      {learn ? <path d="M -22,-204 q 22,-12 44,0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /> : <path d="M -22,-206 h 44 M -22,-198 h 44" stroke={INK} strokeWidth={4} />}
      <line x1={0} y1={-272} x2={0} y2={-308} stroke={INK} strokeWidth={6} /><circle cx={0} cy={-312} r={10} fill={RED} stroke={INK} strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(g * 0.4)} />
      {learn && <path d="M 0,-272 q -14,-34 10,-52 q 6,18 -2,30 q 16,-6 14,-30" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
      {dizzy && [0, 1, 2].map((i) => { const u = ((g - T_LOSS) * 2 + i * 22) % 66; return <circle key={i} cx={-20 + i * 20 + Math.sin(u * 0.2) * 8} cy={-290 - u * 1.4} r={14 + u * 0.18} fill="#cfd4da" stroke={INK} strokeWidth={3} opacity={1 - u / 70} />; })}
      {bub > 0.02 && (
        <g transform={`translate(110 -330) scale(${bub})`}>
          <path d="M -40,60 L -10,20 L 10,40 Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-120} y={-96} width={380} height={130} rx={24} fill="#fff" stroke={INK} strokeWidth={6} />
          <text x={70} y={-42} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={RED}>404:</text>
          <text x={70} y={8} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={36} fill="#1b2340">BRAIN NOT FOUND</text>
        </g>
      )}
    </g>
  );
};
const Sack: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_SACK, T_GULP);
  if (u <= 0 || u >= 1) return null;
  return (
    <g transform={`translate(${lerp(200, 610, u)} ${1946 - 70 * Math.sin(Math.PI * u)}) rotate(${u * 40})`}>
      <path d="M -40,0 Q -52,-54 -20,-70 L 20,-70 Q 52,-54 40,0 Z" fill="#c8a46a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -22,-70 q 22,-22 44,0" fill="#b08a52" stroke={INK} strokeWidth={5} />
      <text x={0} y={-22} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#2a6b3d">$</text>
    </g>
  );
};
const Washer: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_WASH, 9);
  if (k < 0.02) return null;
  const shake = Math.sin(g * 1.7) * 3;
  return (
    <g transform={`translate(${WMX + shake} ${GROUND}) scale(${k})`}>
      <rect x={-104} y={-270} width={208} height={270} rx={16} fill="#f4f6f9" stroke={INK} strokeWidth={7} />
      <rect x={-104} y={-270} width={208} height={52} rx={14} fill="#dde3ea" stroke={INK} strokeWidth={6} />
      <circle cx={-60} cy={-244} r={12} fill="#9aa3ad" stroke={INK} strokeWidth={4} /><circle cx={-24} cy={-244} r={12} fill="#9aa3ad" stroke={INK} strokeWidth={4} /><circle cx={76} cy={-244} r={9} fill={GREEN} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-124} r={76} fill="#9ec8ee" stroke={INK} strokeWidth={8} />
      <g transform={`rotate(${g * 14} 0 -124)`}>
        <rect x={-46} y={-136} width={34} height={22} rx={5} fill="#ff8fb8" stroke={INK} strokeWidth={3} /><rect x={8} y={-160} width={34} height={22} rx={5} fill="#ffd400" stroke={INK} strokeWidth={3} /><rect x={-22} y={-100} width={40} height={22} rx={5} fill="#5ab8ff" stroke={INK} strokeWidth={3} />
      </g>
      <circle cx={0} cy={-124} r={76} fill="none" stroke={INK} strokeWidth={8} />
    </g>
  );
};
const Zzz: React.FC<{ g: number }> = ({ g }) => {
  const u = ramp(g, T_ZZZ, T_ZZZ + 70);
  if (u <= 0 || u >= 1) return null;
  return (
    <g opacity={1 - ramp(u, 0.7, 1)}>
      {[0, 1, 2].map((i) => <text key={i} x={470 + i * 34} y={1420 - i * 48 - u * 60} fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44 + i * 14} fill="#fff" stroke={INK} strokeWidth={6} paintOrder="stroke">Z</text>)}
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
  const c = cur(g), yap = talking(g, "GRANDMA"), gb = Math.sin(g / 12) * 3, dvk = pop(g, T_DEVIL, 8);
  return (
    <g>
      <Room />
      <Washer g={g} />
      <Pipi x={PX} y={PY} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, 4]} bob={Math.sin(g / 14) * 3} headTilt={3}
        sweat={c >= 5 ? 0.5 : 0} armR={60} elbowR={50} armL={20} />
      <Desk />
      <Laptop g={g} />
      <Robot g={g} />
      {dvk > 0.02 && (
        <Devil x={DVX} y={DESKY} s={0.7 * dvk} facing={1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 8 ? 0.5 : 0} bob={Math.sin(g / 7) * 3}
          armR={g >= T_SACK - 6 && g < T_GULP ? 110 : talking(g, "DEVIL") > 0 ? 100 + 25 * Math.sin(g * 0.45) : 40} armL={14} />
      )}
      <Sack g={g} />
      <Zzz g={g} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [520, 1700, 1.25], a2: [480, 1700, 1.45] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.45, b: [520, 1750, 1.3], b2: [520, 1750, 1.4] },
  { a: [400, 1650, 1.9], a2: [400, 1650, 2.05] },
  { a: [380, 1800, 1.7], a2: [380, 1800, 1.85] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [900, 1650, 1.2], b2: [900, 1650, 1.25] },
  { a: [400, 1750, 1.9], a2: [400, 1750, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.35, b: [640, 1750, 2.4], b2: [640, 1750, 2.6] },
  { a: [400, 1750, 1.9], a2: [400, 1750, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.35, b: [660, 1700, 2.1], b2: [660, 1700, 2.25] },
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
  const sh = (i === 0 ? [0] : []).concat([T_DEVIL + 8, T_GULP, T_WASH, T_LOSS, T_404].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 20</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.35], [at(0, 4), "sfx_click", 0.3], [T_ZZZ, "sfx_sparkle", 0.3], [L[1].end + 1, "sfx_burn", 0.6], [L[1].end + 7, "sfx_rimshot", 0.4],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_SACK, "sfx_whoosh", 0.4], [T_GULP, "sfx_pop", 0.6], [T_GULP + 3, "sfx_coin", 0.4],
  [T_WASH, "sfx_pop", 0.5], [L[4].end + 1, "sfx_burn", 0.7], [L[4].end + 7, "sfx_rimshot", 0.45],
  [T_LOSS, "sfx_thump", 0.8], [T_LOSS + 3, "sfx_sad", 0.4], [T_LEARN, "sfx_pop", 0.5], [L[6].end + 1, "sfx_burn", 0.7],
  [T_SELLER, "sfx_click", 0.4], [T_SELLER + 4, "sfx_sad", 0.3], [T_404, "sfx_thump", 0.6], [T_404 + 3, "sfx_ding", 0.3], [L[8].end + 1, "sfx_burn", 0.7], [L[8].end + 7, "sfx_rimshot", 0.5], [at(8, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep20-forex-robot/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
