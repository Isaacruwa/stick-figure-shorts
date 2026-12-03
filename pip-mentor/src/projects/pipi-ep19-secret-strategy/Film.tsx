import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eio, eout, INK, lerp, Mood, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, pop } from "./kit";
import { Devil, Grandma, Pipi } from "./characters";
import { LEAD, LINES, VOICE_END } from "./lines";

// pip.mentor - Pipi ep 19 "Pipi has found a secret strategy" (9:16 cartoon scene, OWNER-WRITTEN script, no narrator, perfect loop).
// Pipi runs into the living room holding up his phone (TikTok trader, 100% WIN RATE, VIP $49). Grandma stands right. The Devil is NOT on a shoulder: he stands on top of the couch back holding a VIP sign.
// Gags that back up the owner's lines: Grandma's dream bubble (a husband who doesn't snore: ZZZ crossed out), the VIP sign turns into VERY IMPORTANT POVERTY, the phone's TikTok guy turns into PLEASE $49 (begging),
// a gift box labelled COMMON SENSE with a green +RETURNS arrow on the last line (+ EP 19 stamp). Line indexes: PIPI 0,2,5,7 / GRANDMA 1,4,6,8 / DEVIL 3.
export const FILM_FRAMES = VOICE_END + 80;
const L = LINES;
const at = (i: number, off = 0) => L[Math.min(i, L.length - 1)].start + off;
const ff = (i: number, p: number) => Math.round(L[i].start + p * (L[i].end - L[i].start));

const GROUND = 2240, RED = "#d9283b", GREEN = "#1fa968", GOLD = "#f0b84a";
const PX = 360, RX = 1200, DVX = 140, DVY = 1604;
const COL: Record<string, string> = { PIPI: "#8ff5cf", DEVIL: "#ff7a7a", GRANDMA: "#ffc2dd" };
const MP: Mood[] = ["happy", "happy", "happy", "happy", "worried", "worried", "sad", "worried", "sad"];
const MD: Mood[] = ["sly", "sly", "sly", "happy", "sly", "sly", "sly", "sly", "sad"];
const MR: Mood[] = ["neutral", "sly", "neutral", "neutral", "sly", "neutral", "sly", "neutral", "happy"];
const cur = (g: number) => { let c = 0; for (let i = 0; i < L.length; i++) if (g >= L[i].start - 2) c = i; return c; };
const talking = (g: number, who: string) => { const i = L.findIndex((l) => g >= l.start && g <= l.end); return i >= 0 && L[i].who === who ? 0.25 + 0.75 * rnd(`m${who}${Math.floor(g / 3)}`) : 0; };
const mood = (t: Mood[], g: number): Mood => t[Math.min(cur(g), t.length - 1)];

const T_RUN = 34, T_DREAM = ff(1, 0.4), T_DEVIL = L[3].start - 8, T_POV = ff(4, 0.55), T_BEG = ff(6, 0.65), T_BOX = ff(8, 0.5);

const Room: React.FC = () => (
  <g>
    <rect x={-800} y={-1200} width={3040} height={3400} fill="#e9d2a6" />
    {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={i * 120 - 800} y={-1200} width={60} height={3400} fill="#c9a96a" opacity={0.15} />)}
    <rect x={-800} y={GROUND - 30} width={3040} height={1400} fill="#8d6238" />
    <rect x={30} y={1600} width={610} height={500} rx={50} fill="#7a3b3b" stroke={INK} strokeWidth={8} />
    <rect x={80} y={1650} width={250} height={300} rx={30} fill="#8a4646" /><rect x={340} y={1650} width={250} height={300} rx={30} fill="#8a4646" />
    <rect x={50} y={2040} width={570} height={290} rx={24} fill="#9b4a4a" stroke={INK} strokeWidth={8} />
    <rect x={50} y={2012} width={570} height={56} rx={26} fill="#b05a5a" stroke={INK} strokeWidth={8} />
    <rect x={-10} y={1850} width={110} height={480} rx={40} fill="#8a4646" stroke={INK} strokeWidth={8} />
    <rect x={570} y={1850} width={110} height={480} rx={40} fill="#8a4646" stroke={INK} strokeWidth={8} />
  </g>
);
const Phone: React.FC<{ g: number }> = ({ g }) => {
  const beg = g >= T_BEG, bk = pop(g, T_BEG, 8);
  return (
    <g transform="rotate(6)">
      <rect x={-82} y={-300} width={164} height={290} rx={22} fill="#15192b" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-282} width={140} height={254} rx={12} fill="#101727" />
      <circle cx={0} cy={-246} r={22} fill="#f2d6b0" stroke={INK} strokeWidth={4} />
      <rect x={-19} y={-254} width={38} height={12} rx={5} fill="#0a0d1a" />
      {beg && <path d="M 16,-232 q 4,10 0,14 q -5,-4 0,-14 z" fill="#8fd0ff" stroke={INK} strokeWidth={2} />}
      <text x={0} y={-208} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={12} fill="#8a96b8">@FOREXKING</text>
      {!beg ? (
        <g>
          <text x={0} y={-160} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={50} fill="#2fe08a">100%</text>
          <text x={0} y={-136} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={17} fill="#9fd9b3">WIN RATE</text>
          <rect x={-52} y={-116} width={104} height={34} rx={17} fill={RED} stroke={INK} strokeWidth={3} />
          <text x={0} y={-93} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={20} fill="#fff">VIP $49</text>
          {[[-52, -262], [52, -250], [48, -150]].map(([sx, sy], i) => <path key={i} d="M0,-9 L2.5,-2.5 L9,0 L2.5,2.5 L0,9 L-2.5,2.5 L-9,0 L-2.5,-2.5 Z" fill="#ffd400" transform={`translate(${sx} ${sy}) scale(${0.7 + 0.4 * Math.sin(g * 0.3 + i)})`} />)}
        </g>
      ) : (
        <g transform={`scale(${Math.max(0.01, bk)})`}>
          <text x={0} y={-164} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={28} fill="#ffd400">PLEASE</text>
          <text x={0} y={-118} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={50} fill="#fff">$49</text>
          <path d="M -26,-96 L -20,-66 L 20,-66 L 26,-96 Z" fill="#c8ced6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <ellipse cx={0} cy={-96} rx={26} ry={6} fill="#9aa3ad" stroke={INK} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};
const VipSign: React.FC<{ g: number }> = ({ g }) => {
  const pov = g >= T_POV, k = pop(g, T_POV, 8);
  return (
    <g>
      <line x1={0} y1={0} x2={0} y2={-120} stroke="#b9763b" strokeWidth={14} strokeLinecap="round" />
      <g transform={pov ? `translate(0 -210) scale(${Math.max(0.01, k)}) translate(0 210)` : undefined}>
        <rect x={-125} y={-310} width={250} height={190} rx={14} fill={pov ? "#fffbea" : GOLD} stroke={INK} strokeWidth={7} />
        {!pov ? (
          <text x={0} y={-166} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={118} fill="#1b2340">VIP</text>
        ) : (
          <g>
            <text x={0} y={-262} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={36} fill="#1b2340">VERY</text>
            <text x={0} y={-218} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={34} fill="#1b2340">IMPORTANT</text>
            <text x={0} y={-166} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={RED}>POVERTY</text>
          </g>
        )}
      </g>
    </g>
  );
};
const Dream: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_DREAM, 9), out = 1 - ramp(g, L[2].start - 2, L[2].start + 10);
  if (k < 0.02 || out <= 0) return null;
  return (
    <g transform={`translate(1180 1010) scale(${k})`} opacity={out}>
      <circle cx={-6} cy={236} r={13} fill="#ffe3f0" stroke={INK} strokeWidth={4} /><circle cx={-14} cy={186} r={22} fill="#ffe3f0" stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={0} rx={195} ry={125} fill="#ffe3f0" stroke={INK} strokeWidth={6} />
      <rect x={-130} y={30} width={170} height={44} rx={10} fill="#fff" stroke={INK} strokeWidth={4} />
      <circle cx={-84} cy={14} r={38} fill="#f2d6b0" stroke={INK} strokeWidth={4} />
      <path d="M -102,10 q 8,6 16,0 M -74,10 q 8,6 16,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" /><path d="M -92,28 q 10,10 20,0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <rect x={-52} y={22} width={110} height={34} rx={8} fill="#7aa7e6" stroke={INK} strokeWidth={4} />
      <text x={86} y={-12} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={44} fill={RED}>ZZZ</text>
      <path d="M 40,-62 L 138,28" stroke={RED} strokeWidth={12} strokeLinecap="round" /><path d="M 138,-62 L 40,28" stroke={RED} strokeWidth={12} strokeLinecap="round" />
      <path d="M -84,-52 c -12,-14 -30,2 0,24 c 30,-22 12,-38 0,-24 z" fill="#ff5a8a" stroke={INK} strokeWidth={3} />
    </g>
  );
};
const Box: React.FC<{ g: number }> = ({ g }) => {
  const k = pop(g, T_BOX, 9);
  if (k < 0.02) return null;
  return (
    <g transform={`translate(900 ${GROUND}) scale(${k})`}>
      <rect x={-96} y={-150} width={192} height={150} rx={10} fill="#ffd400" stroke={INK} strokeWidth={7} />
      <rect x={-104} y={-178} width={208} height={40} rx={8} fill="#f0b84a" stroke={INK} strokeWidth={7} />
      <rect x={-14} y={-178} width={28} height={178} fill="#d9283b" /><path d="M 0,-178 q -40,-40 -50,-6 M 0,-178 q 40,-40 50,-6" fill="none" stroke="#d9283b" strokeWidth={10} strokeLinecap="round" />
      <rect x={-70} y={-120} width={140} height={74} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
      <text x={0} y={-88} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">COMMON</text>
      <text x={0} y={-56} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={30} fill="#1b2340">SENSE</text>
      <path d="M 0,-215 L 44,-268 L 18,-268 L 18,-318 L -18,-318 L -18,-268 L -44,-268 Z" fill={GREEN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <text x={0} y={-340} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={40} fill={GREEN}>+RETURNS</text>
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
  const moving = g < T_RUN, px = lerp(-120, PX, eio(ramp(g, 0, T_RUN))), raised = c <= 3;
  const dvk = pop(g, T_DEVIL, 8);
  return (
    <g>
      <Room />
      <Dream g={g} />
      {dvk > 0.02 && (
        <Devil x={DVX} y={DVY} s={0.8 * dvk} facing={1} mood={mood(MD, g)} talk={talking(g, "DEVIL")} blink={blinkAt(g, 8)} look={[8, 0]} cry={c >= 8 ? 0.5 : 0} bob={Math.sin(g / 7) * 3}
          armR={105} armL={14} holdR={<VipSign g={g} />} />
      )}
      <Pipi x={px} y={GROUND} s={2.1} facing={1} mood={mood(MP, g)} talk={talking(g, "PIPI")} blink={blinkAt(g, 2)} look={[8, -2]} bob={moving ? Math.abs(Math.sin(g * 0.6)) * 8 : Math.sin(g / 14) * 3} headTilt={2}
        walk={moving ? g * 0.6 : undefined} sweat={c >= 5 ? 0.4 : 0} armR={raised ? 118 + 6 * Math.sin(g * 0.5) : 40} elbowR={raised ? 0 : 60} armL={raised ? 120 + 12 * Math.sin(g * 0.5 + 1) : 12} holdR={<Phone g={g} />} />
      <Grandma x={RX} y={GROUND} s={2.1} facing={-1} mood={mood(MR, g)} talk={yap} blink={blinkAt(g, 9)} look={[8, 0]} bob={gb} headTilt={yap > 0 ? 3 : 0}
        armR={yap > 0 ? 100 + 6 * Math.sin(g * 0.7) : 58} armL={20 + yap * 45 * Math.sin(g * 0.55)} holdR={<Spoon />} />
      <Box g={g} />
    </g>
  );
};

type Cam = [number, number, number];
const PLAN: { a: Cam; a2: Cam; split?: number; b?: Cam; b2?: Cam }[] = [
  { a: [520, 1650, 1.2], a2: [430, 1600, 1.5] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [800, 1500, 1.1], b2: [800, 1500, 1.15] },
  { a: [420, 1500, 1.9], a2: [420, 1500, 2.05] },
  { a: [200, 1450, 2.3], a2: [200, 1450, 2.5] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.3, b: [200, 1450, 2.3], b2: [200, 1450, 2.5] },
  { a: [420, 1500, 1.9], a2: [420, 1500, 2.05] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.15], split: 0.4, b: [480, 1500, 2.3], b2: [480, 1500, 2.5] },
  { a: [420, 1500, 2.0], a2: [420, 1500, 2.15] },
  { a: [1200, 1600, 2.0], a2: [1200, 1600, 2.1], split: 0.4, b: [800, 1650, 1.1], b2: [800, 1650, 1.15] },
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
  const sh = (i === 0 ? [0] : []).concat([T_RUN, T_DEVIL + 8, T_BOX].filter((s) => s >= from && s < to));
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
  return <div style={{ position: "absolute", left: 0, right: 0, top: 330 + sh, textAlign: "center", transform: `rotate(-5deg) scale(${k})`, fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 250, color: "#ffd400", WebkitTextStroke: "16px #0a0d1a", paintOrder: "stroke fill" }}>EP 19</div>;
};

const SFX: Sfx[] = [
  [at(0, 0), "sfx_whoosh", 0.4], [at(0, 6), "sfx_boing", 0.3], [T_DREAM, "sfx_sparkle", 0.4], [L[1].end + 1, "sfx_burn", 0.6], [L[1].end + 7, "sfx_rimshot", 0.4],
  [T_DEVIL, "sfx_whoosh", 0.4], [T_DEVIL + 8, "sfx_pop", 0.5], [T_POV, "sfx_pop", 0.5], [T_POV + 3, "sfx_ding", 0.3], [L[4].end + 1, "sfx_burn", 0.7], [L[4].end + 7, "sfx_rimshot", 0.45],
  [T_BEG, "sfx_sad", 0.4], [L[6].end + 1, "sfx_burn", 0.7], [L[6].end + 7, "sfx_rimshot", 0.45],
  [T_BOX, "sfx_pop", 0.5], [T_BOX + 3, "sfx_coin", 0.4], [T_BOX + 6, "sfx_ding", 0.4], [L[8].end + 1, "sfx_burn", 0.7], [L[8].end + 7, "sfx_rimshot", 0.5], [at(8, 0), "sfx_thump", 0.6],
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
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/pipi-ep19-secret-strategy/narration.mp3")} voiceAt={LEAD} voiceEnd={VOICE_END} music="music_pad" musicLen={1800} amb="amb_night" ambVol={0.2} sfx={SFX} />
    </AbsoluteFill>
  );
};
