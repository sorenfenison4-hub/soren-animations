// "What if you could eat like these animals?" - a LADDER (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Rung 1 (frame 0): a bamboo forest - he sits beside a smug panda, both chomping bamboo (CRUNCH), 0 -> 14 HOURS a day; his jaw tires.
// Bubble wipe. Rung 2: the ocean - a blue whale lunges, its throat balloons with krill, he gulps beside it, 0 -> 16,000 KG; burp gag.
// Cut. Rung 3: the forest floor - a tiny shrew; a ghost shrew fills halfway with bugs (HALF ITS WEIGHT); the camera pulls back:
// he shovels a heap of food on a bathroom scale, 35 KG. Cut: the shrew zips about gobbling bugs (NONSTOP, laugh); X-RAY: SHREW - a
// furnace in its belly, its ENERGY drains in A FEW HOURS -> EMPTY. Cut: night, he sleeps, his own ENERGY drains; close-up: his
// stomach growls, STARVING; he bolts upright. Wipe back to the panda = frame 0 (LOOP WITHOUT AN ENDING). Comment bubble, CTA, CommentAsk.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sweat} from './lib/kit';
import {Guy, GS, G0, P2, lp2, inS, pulse, Txt, Big, smoothD, GOLD, RED, Mood} from './rig';

// voice: public/eat/vo/tight.mp3 at 0.1 s (scripts/vsplice.py + refine_words.py). Last word ends 20.92 s; + 0.25 s.
export const DURATION = 21.15;   // 1269 frames: the frame before the last has the same boil phase as frame 0
const TLAST = (Math.round(DURATION * FPS) - 1) / FPS;
export const T = {
  eat: 0.11, panda: 0.52, chew: 1.39, bamboo: 1.62, fourteen: 2.00, hours: 2.48, day: 3.04,
  like: 3.75, whale: 4.07, sixteen: 4.77, tonnes: 5.32, krill: 5.81, one: 6.36, day2: 6.66,
  but: 7.42, tiny: 7.72, shrew: 7.99, eats: 8.44, half: 8.71, weight: 9.07, every: 9.77, day3: 9.95,
  for: 10.50, you: 10.57, thirty: 11.26, kilos: 11.83,
  and: 12.74, burns: 13.01, fast: 13.67, few: 14.63, hours2: 14.86, without: 15.12, food: 15.38, starves: 16.21,
  one2: 16.99, night: 17.10, sleep: 17.41, starve2: 18.31, too: 18.59,
  so: 19.42, back: 20.17, panda2: 20.43,
  cta: 13.05,
};
const W1 = 3.45, CUT_C = 7.30, PULL = 10.40, CUT_D = 12.60, CUT_E = 16.90, W3 = 19.40;
const XR0 = 13.0;                                   // the X-ray panel pops
const CLOSE = 18.22, UP = 18.95;                    // night: the face close-up, he bolts upright
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const shotOf = (t: number): Shot => (t < W1 ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < W3 ? 'E' : 'F');

// ---------- colours ----------
const FOREST = '#D7EBC4', FOREST_FAR = '#BFDCA8', GRASS = '#9CCB78', GRASS_DK = '#77AE57';
const BAM = '#8CC152', BAM_DK = '#5E9A32', BAM_LT = '#B5DC7E', LEAFC = '#6DB548';
const SEA0 = '#8CC6E6', SEA1 = '#5E9CCB', KRILL = '#F27A86';
const WH = '#6F8FB8', WH_DK = '#55739C', WH_LT = '#9DB6D6', WH_THROAT = '#C9D6EA', WH_GROOVE = '#AFC0DA';
const FLOOR = '#E8D9B8', LITTER = '#C99A5E', LITTER2 = '#B3804A', MOSS = '#8DBB62', LOG = '#A97A4E', LOG_DK = '#86603B';
const SHREW = '#8C7A6B', SHREW_DK = '#6F5F52', SHREW_LT = '#B5A597', SNOUT = '#F2A6B4';
const NIGHT = '#3A4478', WALL = '#4D5A93', BED = '#C9684F', BLANKET = '#F2C14E', BLANKET_DK = '#D9A230', PILLOW = '#FFFFFF';
const XNAVY = '#1B2550', XB = '#DCE6FF';

const frac = (v: number) => v - Math.floor(v);

// ====================================================================================================================
// props + characters
// ====================================================================================================================
/** a bamboo stalk from (x, y) going up h, swaying */
const Stalk: React.FC<{x: number; y: number; h: number; t: number; seed: number; w?: number; col?: string; dk?: string}> = ({x, y, h, t, seed, w = 34, col = BAM, dk = BAM_DK}) => {
  const sw = 10 * Math.sin(t * 1.1 + seed), n = Math.max(2, Math.round(h / 150));
  const top: P2 = [x + sw, y - h];
  return <g>
    <path d={`M ${x} ${y} Q ${x + sw * 0.3} ${y - h * 0.5} ${top[0]} ${top[1]}`} stroke={INK} strokeWidth={w + 12} fill="none" strokeLinecap="round" />
    <path d={`M ${x} ${y} Q ${x + sw * 0.3} ${y - h * 0.5} ${top[0]} ${top[1]}`} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" />
    {Array.from({length: n}, (_, i) => { const u = (i + 1) / (n + 1), px = x + sw * u * u, py = y - h * u;
      return <g key={i}><path d={`M ${px - w / 2 - 3} ${py} L ${px + w / 2 + 3} ${py}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${px + w / 2} ${py} q 40 -10 70 -44 q -40 6 -70 34`} fill={LEAFC} stroke={INK} strokeWidth={5} strokeLinejoin="round"
          transform={`rotate(${(i % 2 ? 180 : 0) + 8 * Math.sin(t * 2 + i + seed)} ${px} ${py})`} /></g>; })}
  </g>;
};
const ForestSet: React.FC<{t: number}> = ({t}) => (
  <W><g>
    <rect x={-3000} y={-3000} width={6000} height={6000} fill={FOREST} />
    {Array.from({length: 16}, (_, i) => <Stalk key={'f' + i} x={-1300 + i * 170 + 40 * rnd(i)} y={-60} h={1100 + 300 * rnd(i * 3)} t={t} seed={i} w={26} col={FOREST_FAR} dk={FOREST_FAR} />)}
    <path d="M -3000 -40 Q -1000 -90 0 -50 Q 1000 -20 3000 -60 L 3000 3000 L -3000 3000 Z" fill={GRASS} stroke={INK} strokeWidth={7} />
    {Array.from({length: 7}, (_, i) => <Stalk key={'n' + i} x={-900 + i * 300 + 60 * rnd(i * 5)} y={-30} h={1300} t={t} seed={i * 2.3} w={40} />)}
    {Array.from({length: 26}, (_, i) => { const x = -1200 + i * 95 + 30 * rnd(i * 7), y = 40 + 200 * rnd(i * 2.1);
      return <path key={'g' + i} d={`M ${x} ${y} l 8 -28 M ${x + 10} ${y} l 2 -34 M ${x + 20} ${y} l -6 -26`} stroke={GRASS_DK} strokeWidth={6} strokeLinecap="round" />; })}
  </g></W>
);
/** a short bamboo piece held from a to b (b = the bitten end) */
const Piece: React.FC<{a: P2; b: P2; w?: number}> = ({a, b, w = 26}) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>
    <rect x={-10} y={-w / 2} width={L + 10} height={w} rx={8} fill={BAM} stroke={INK} strokeWidth={6} />
    <path d={`M ${L - 2} ${-w / 2} l 6 6 l -6 6 l 6 6 l -6 ${w - 18}`} stroke={INK} strokeWidth={4} fill={BAM_LT} />
    {[0.3, 0.7].map((u) => u * L < L - 16 ? <path key={u} d={`M ${u * L} ${-w / 2 - 3} V ${w / 2 + 3}`} stroke={INK} strokeWidth={5} /> : null)}
    <path d={`M 0 ${-w / 2 + 6} H ${L - 14}`} stroke={BAM_LT} strokeWidth={4} strokeLinecap="round" />
  </g>;
};
/** chomp phase: 0..1 per bite; open = the mouth-open part of the cycle */
const BITE = 0.42;
const biteOf = (tt: number, off = 0) => frac((tt + off) / BITE);
const isOpen = (u: number) => u > 0.3 && u < 0.72;   // shut at u = 0 (the CRUNCH) and around it
/** splinters that fly off at each bite */
const Splinters: React.FC<{x: number; y: number; u: number; dir: number}> = ({x, y, u, dir}) => u > 0.02 && u < 0.4 ? <g opacity={1 - u / 0.4}>
  {[0, 1, 2, 3].map((i) => { const a = (-60 + 35 * i) * Math.PI / 180, d = 30 + 110 * u;
    return <rect key={i} x={x + dir * Math.cos(a) * d} y={y + Math.sin(a) * d + 200 * u * u} width={16} height={7} rx={3} fill={BAM_LT} stroke={INK} strokeWidth={3}
      transform={`rotate(${i * 50 + 400 * u} ${x + dir * Math.cos(a) * d} ${y + Math.sin(a) * d})`} />; })}
</g> : null;

// ---------- the panda: front view, sitting ----------
type PS = {x: number; y: number; s: number; mood: 'smug' | 'happy' | 'chew'; bite: number; look: P2};
const PEye: React.FC<{sd: number; m: PS['mood']; look: P2}> = ({sd, m, look}) => {
  const ex = sd * 38, ey = -8;
  return <g>
    <ellipse cx={ex} cy={ey + 4} rx={30} ry={38} fill={INK} transform={`rotate(${sd * -24} ${ex} ${ey})`} />
    {m === 'happy' ? <path d={`M ${ex - 11} ${ey + 4} Q ${ex} ${ey - 9} ${ex + 11} ${ey + 4}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
      : <g><circle cx={ex + look[0] * 4} cy={ey + look[1] * 4} r={10} fill="#fff" /><circle cx={ex + look[0] * 6} cy={ey + 1 + look[1] * 5} r={5} fill={INK} />
        {m === 'smug' || m === 'chew' ? <path d={`M ${ex - 13} ${ey - 3} Q ${ex} ${ey - 9} ${ex + 13} ${ey - 3} L ${ex + 13} ${ey - 14} L ${ex - 13} ${ey - 14} Z`} fill={INK} /> : null}</g>}
  </g>;
};
const Panda: React.FC<{t: number; S: PS}> = ({t, S}) => {
  const open = isOpen(S.bite), mouthY = 46;
  const hand: P2 = [26, 40 + (open ? -6 : 4)];
  return (
    <W><g transform={`translate(${S.x} ${S.y}) scale(${S.s})`}>
      {/* body */}
      <ellipse cx={-70} cy={-20} rx={52} ry={34} fill={INK} />
      <ellipse cx={70} cy={-20} rx={52} ry={34} fill={INK} />
      <path d="M -120 -40 C -140 -200 -80 -260 0 -262 C 80 -260 140 -200 120 -40 C 110 -6 -110 -6 -120 -40 Z" fill="#FFFFFF" stroke={INK} strokeWidth={7} />
      <path d="M -112 -190 C -40 -240 40 -240 112 -190 L 118 -150 C 40 -186 -40 -186 -118 -150 Z" fill={INK} />
      {/* feet pads */}
      {[-1, 1].map((sd) => <g key={sd}><ellipse cx={sd * 92} cy={-28} rx={40} ry={30} fill={INK} /><ellipse cx={sd * 96} cy={-30} rx={18} ry={14} fill="#5B5B66" /></g>)}
      {/* head */}
      <g transform={`translate(0 -300) rotate(${3 * Math.sin(t * 2.2)})`}>
        {[-1, 1].map((sd) => <circle key={sd} cx={sd * 74} cy={-74} r={34} fill={INK} />)}
        <ellipse rx={112} ry={100} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
        <PEye sd={-1} m={S.mood} look={S.look} /><PEye sd={1} m={S.mood} look={S.look} />
        <ellipse cx={0} cy={28} rx={16} ry={11} fill={INK} />
        {open ? <ellipse cx={0} cy={mouthY + 6} rx={20} ry={16} fill="#5A2328" stroke={INK} strokeWidth={5} />
          : <path d={`M -24 ${mouthY} Q -12 ${mouthY + 10} 0 ${mouthY} Q 12 ${mouthY + 10} 24 ${mouthY}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
        {[-1, 1].map((sd) => <ellipse key={sd} cx={sd * 62} cy={40} rx={16} ry={9} fill="#F59AAE" opacity={0.5} />)}
      </g>
      {/* the bamboo to its mouth + the arm holding it */}
      <g transform="translate(0 -300)">
        <Piece a={[150, 150]} b={[18, mouthY + 2]} w={28} />
        <path d={`M 110 -150 Q 150 -90 ${hand[0] + 70} ${hand[1] - 300 + 300}`} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" transform="translate(0 300)" />
        <circle cx={hand[0] + 70} cy={hand[1]} r={30} fill={INK} />
      </g>
      <path d="M -110 -150 Q -150 -90 -120 -40" stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" />
    </g></W>
  );
};

// ---------- the blue whale: side view facing right, lunge feeding (throat balloons) ----------
type WS = {x: number; y: number; s: number; rot: number; open: number; balloon: number; mood: 'smug' | 'happy'; tail: number};
const BlueWhale: React.FC<{t: number; S: WS}> = ({t, S}) => {
  const o = S.open, b = S.balloon;
  const jawA = -28 * o;          // the lower jaw swings down
  const throatD = `M 420 30 C 380 ${80 + 260 * b} 160 ${110 + 330 * b} -40 ${90 + 220 * b} C -160 ${78 + 80 * b} -260 60 -330 40 L -330 20 L 420 20 Z`;
  return (
    <W><g transform={`translate(${S.x} ${S.y}) rotate(${S.rot}) scale(${S.s})`}>
      {/* flukes */}
      <g transform={`rotate(${14 * S.tail} -620 0)`}>
        <path d="M -600 0 C -660 -40 -720 -110 -790 -130 C -770 -80 -740 -40 -700 0 C -740 40 -770 80 -790 130 C -720 110 -660 40 -600 0 Z" fill={WH} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
      {/* lower jaw + ballooning throat (behind the upper body) */}
      <g transform={`rotate(${jawA} 420 10)`}>
        <path d={throatD} fill={WH_THROAT} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 400 ${44 + i * 8} C 300 ${80 + (40 + 30 * i) * (0.6 + b)} 100 ${100 + (40 + 30 * i) * (0.7 + b)} -200 ${54 + i * 6}`}
          stroke={WH_GROOVE} strokeWidth={5} fill="none" />)}
        {o > 0.05 ? <path d="M 430 20 L 120 30 L 120 20 Z" fill="#7A2E3A" /> : null}
      </g>
      {/* mouth cavity */}
      {o > 0.05 ? <path d={`M 430 14 L 140 22 L ${430 - 10 * o} ${14 + 150 * o * 0.55} Z`} fill="#5A2328" /> : null}
      {/* upper body */}
      <path d="M 450 6 C 440 -70 360 -110 200 -118 C 20 -126 -300 -100 -480 -40 C -560 -20 -600 -6 -610 0 C -560 14 -420 30 -330 30 L 120 24 Z"
        fill={WH} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 300 -96 C 100 -110 -200 -94 -420 -50" stroke={WH_LT} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
      {[[100, -80], [-60, -76], [-220, -62], [-360, -44], [10, -50], [-150, -46]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={16} ry={7} fill={WH_LT} />)}
      <path d="M -200 -86 l 26 -34 l 18 34 Z" fill={WH_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 340 -98 q 12 -8 24 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* eye */}
      <g transform="translate(250 -26)">
        {S.mood === 'happy' ? <path d="M -14 4 Q 0 -12 14 4" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          : <g><ellipse rx={14} ry={15} fill="#fff" stroke={INK} strokeWidth={5} /><circle cx={3} cy={4} r={6.5} fill={INK} />
            <path d="M -15 -1 Q 0 -6 15 -1 L 15 -16 L -15 -16 Z" fill={WH} stroke={INK} strokeWidth={4} /></g>}
        <path d="M -18 -26 Q 0 -32 18 -22" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* flipper */}
      <path d={`M 140 20 C 120 70 60 ${120 + 6 * Math.sin(t * 3)} 0 ${130 + 6 * Math.sin(t * 3)} C 40 90 80 50 90 22 Z`} fill={WH_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g></W>
  );
};

// ---------- the shrew: side view facing right ----------
type SS = {x: number; y: number; s: number; dir: number; mood: 'smug' | 'happy' | 'chomp' | 'dizzy'; chomp: number; run: number; flat: number; xray?: boolean};
const Shrew: React.FC<{t: number; S: SS}> = ({t, S}) => {
  const xr = S.xray, body = xr ? XNAVY : SHREW, dk = xr ? XNAVY : SHREW_DK, line = xr ? XB : INK;
  const legPh = S.run * t * 30;
  const flat = S.flat;
  return (
    <W><g transform={`translate(${S.x} ${S.y}) scale(${S.s * S.dir} ${S.s * (1 - 0.35 * flat)})`}>
      {/* tail */}
      <path d={`M -58 -20 Q -110 ${-10 + 8 * Math.sin(t * 6)} -150 ${-24 + 10 * Math.sin(t * 5)}`} stroke={line} strokeWidth={13} fill="none" strokeLinecap="round" />
      <path d={`M -58 -20 Q -110 ${-10 + 8 * Math.sin(t * 6)} -150 ${-24 + 10 * Math.sin(t * 5)}`} stroke={dk} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* legs */}
      {[-34, 24].map((lx, i) => { const k = Math.sin(legPh + i * Math.PI) * 10 * S.run;
        return <path key={i} d={`M ${lx} -10 l ${k} 18 l 8 0`} stroke={line} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />; })}
      {/* body */}
      <path d="M -66 -18 C -70 -60 -20 -74 20 -68 C 50 -64 66 -48 76 -34 L 116 -24 C 124 -20 122 -12 112 -10 L 70 -6 C 50 0 -40 2 -60 -6 Z"
        fill={body} stroke={line} strokeWidth={6} strokeLinejoin="round" />
      {xr ? null : <path d="M -50 -12 C -20 -4 30 -4 62 -10" stroke={SHREW_LT} strokeWidth={8} fill="none" strokeLinecap="round" />}
      {/* the pink snout tip + whiskers */}
      <circle cx={118} cy={-18} r={7} fill={xr ? XB : SNOUT} stroke={line} strokeWidth={3} />
      {[-1, 0, 1].map((k) => <path key={k} d={`M 104 -18 q 22 ${k * 8 - 4} 40 ${k * 14 - 6}`} stroke={line} strokeWidth={2.5} fill="none" />)}
      {/* ear */}
      <path d="M 16 -64 q 6 -16 20 -8 q -4 10 -12 12" fill={xr ? XNAVY : SHREW_LT} stroke={line} strokeWidth={4} />
      {/* eye */}
      {S.mood === 'happy' || S.mood === 'chomp' ? <path d="M 50 -46 q 6 -7 12 0" stroke={line} strokeWidth={4} fill="none" strokeLinecap="round" />
        : S.mood === 'dizzy' ? <g transform={`translate(56 -44) rotate(${t * 600})`}><path d="M 0 0 m -2 0 a 3 3 0 1 1 4 2 a 6 6 0 1 1 -8 -4" stroke={line} strokeWidth={3} fill="none" /></g>
        : <g><circle cx={56} cy={-45} r={6} fill={xr ? XB : INK} /><circle cx={54} cy={-47} r={2} fill="#fff" />
          <path d="M 48 -52 L 64 -50" stroke={line} strokeWidth={3.5} strokeLinecap="round" /></g>}
      {/* mouth */}
      {S.chomp > 0.5 ? <path d="M 96 -10 l 14 6 l -14 4 Z" fill="#5A2328" stroke={line} strokeWidth={3} /> : <path d="M 92 -10 q 8 4 16 0" stroke={line} strokeWidth={3} fill="none" />}
    </g></W>
  );
};
/** a little cartoon beetle / bug */
const Bug: React.FC<{x: number; y: number; s?: number; c?: string; rot?: number}> = ({x, y, s = 1, c = '#6A9D3C', rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[-6, 0, 6].map((lx) => <path key={lx} d={`M ${lx} 0 l -4 10 M ${lx} 0 l 4 10`} stroke={INK} strokeWidth={2.5} />)}
    <ellipse rx={13} ry={9} fill={c} stroke={INK} strokeWidth={3.5} /><path d="M 0 -9 V 9" stroke={INK} strokeWidth={2.5} />
    <circle cx={13} cy={-2} r={5} fill={INK} />
  </g>
);
const FloorSet: React.FC<{t: number}> = ({t}) => (
  <W><g>
    <rect x={-3000} y={-3000} width={6000} height={6000} fill={FOREST} />
    {Array.from({length: 9}, (_, i) => <Stalk key={i} x={-1200 + i * 300} y={-40} h={1600} t={t} seed={i} w={30} col={FOREST_FAR} />)}
    <path d="M -3000 -30 Q 0 -60 3000 -30 L 3000 3000 L -3000 3000 Z" fill={FLOOR} stroke={INK} strokeWidth={7} />
    {Array.from({length: 46}, (_, i) => { const x = -1100 + 48 * i + 20 * rnd(i), y = 10 + 300 * rnd(i * 3.3);
      return <path key={i} d={`M ${x} ${y} q 14 -16 30 0 q -14 12 -30 0 Z`} fill={i % 2 ? LITTER : LITTER2} stroke={INK} strokeWidth={3} transform={`rotate(${360 * rnd(i * 9)} ${x + 15} ${y})`} />; })}
  </g></W>
);
const Log: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g>
    <rect x={x - w / 2} y={y - 70} width={w} height={70} rx={30} fill={LOG} stroke={INK} strokeWidth={7} />
    <path d={`M ${x - w / 2 + 30} ${y - 46} H ${x + w / 2 - 60} M ${x - w / 2 + 60} ${y - 24} H ${x + w / 2 - 30}`} stroke={LOG_DK} strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={x + w / 2 - 20} cy={y - 35} rx={22} ry={33} fill="#D7B07D" stroke={INK} strokeWidth={6} />
    <ellipse cx={x + w / 2 - 20} cy={y - 35} rx={9} ry={14} fill="none" stroke={LOG_DK} strokeWidth={4} />
    <path d={`M ${x - w / 2 + 10} ${y - 66} q 40 -22 90 -4 q 30 -16 70 0`} fill={MOSS} stroke={INK} strokeWidth={5} />
  </g>
);
// ---------- food for the 35 KG heap ----------
const Burger: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M -40 0 Q -40 -36 0 -38 Q 40 -36 40 0 Z" fill="#E8A54B" stroke={INK} strokeWidth={5} />
  <rect x={-44} y={0} width={88} height={10} rx={5} fill="#7FB848" stroke={INK} strokeWidth={4} />
  <rect x={-42} y={10} width={84} height={14} rx={6} fill="#7A4A2E" stroke={INK} strokeWidth={4} />
  <path d="M -40 24 H 40 Q 40 40 0 40 Q -40 40 -40 24 Z" fill="#E8A54B" stroke={INK} strokeWidth={5} />
  {[-18, 0, 18].map((sx) => <ellipse key={sx} cx={sx} cy={-22} rx={3} ry={2} fill="#FFF3D6" />)}</g>;
const Pizza: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
  <path d="M 0 40 L -38 -30 Q 0 -44 38 -30 Z" fill="#F7D35C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  <path d="M -38 -30 Q 0 -44 38 -30 L 34 -40 Q 0 -54 -34 -40 Z" fill="#D9933E" stroke={INK} strokeWidth={5} />
  {[[-10, -14], [12, -6], [0, 12]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={7} fill="#D9473C" stroke={INK} strokeWidth={3} />)}</g>;
const Apple: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <path d="M 0 -26 C -40 -44 -46 10 -18 26 Q 0 34 18 26 C 46 10 40 -44 0 -26 Z" fill="#E2453C" stroke={INK} strokeWidth={5} />
  <path d="M 0 -26 q 2 -14 8 -18" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M 4 -36 q 16 -10 22 2 q -12 6 -22 -2" fill="#7FB848" stroke={INK} strokeWidth={3} />
  <path d="M -20 -10 q 2 -10 10 -14" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
const HEAP: {k: number; x: number; y: number; s: number; r: number}[] = Array.from({length: 17}, (_, i) => {
  const row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : 3, nInRow = [6, 5, 4, 2][row], j = i - [0, 6, 11, 15][row];
  return {k: i % 3, x: (j - (nInRow - 1) / 2) * 72 + 10 * rnd(i), y: -30 - row * 56, s: 0.9 + 0.2 * rnd(i * 3), r: 30 * (rnd(i * 5) - 0.5)};
});
const Heap: React.FC<{x: number; y: number; n: number}> = ({x, y, n}) => <g transform={`translate(${x} ${y})`}>
  {HEAP.slice(0, Math.round(n)).map((h, i) => h.k === 0 ? <Burger key={i} x={h.x} y={h.y} s={h.s} /> : h.k === 1 ? <Pizza key={i} x={h.x} y={h.y} s={h.s} r={h.r} /> : <Apple key={i} x={h.x} y={h.y} s={h.s} />)}
</g>;
/** a flat bathroom scale with a dial */
const Scale: React.FC<{x: number; y: number; kg: number; s: number}> = ({x, y, kg, s}) => s > 0.02 ? <g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x={-260} y={-30} width={520} height={44} rx={18} fill="#F2F2F2" stroke={INK} strokeWidth={7} />
  <rect x={-70} y={-24} width={140} height={34} rx={8} fill="#DDF3D6" stroke={INK} strokeWidth={5} />
  <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK}>{`${Math.round(kg)} KG`}</text>
</g> : null;

// ---------- night: a bed with him in it ----------
const Bedroom: React.FC<{t: number; clockU: number}> = ({t, clockU}) => (
  <W><g>
    <rect x={-3000} y={-3000} width={6000} height={6000} fill={WALL} />
    <rect x={-3000} y={0} width={6000} height={3000} fill="#3A3F66" />
    <path d="M -3000 0 H 3000" stroke={INK} strokeWidth={7} />
    {/* window with the moon */}
    <g transform="translate(-300 -560)">
      <rect x={-130} y={-120} width={260} height={240} rx={12} fill={NIGHT} stroke={INK} strokeWidth={8} />
      <circle cx={30} cy={-30} r={50} fill="#FFF3B8" stroke={INK} strokeWidth={6} />
      <circle cx={52} cy={-44} r={40} fill={NIGHT} />
      {[[-80, -70], [-40, 40], [80, 60], [-90, 20]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={5 + 2 * Math.sin(t * 4 + i)} fill="#FFF3B8" />)}
      <path d="M 0 -120 V 120 M -130 0 H 130" stroke={INK} strokeWidth={8} />
    </g>
    {/* wall clock, spinning through the night */}
    <g transform="translate(330 -600)">
      <circle r={86} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M 0 -72 V -60`} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <path d="M 0 0 V -42" stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${300 + 240 * clockU})`} />
      <path d="M 0 0 V -62" stroke={RED} strokeWidth={6} strokeLinecap="round" transform={`rotate(${360 * 8 * clockU})`} />
      <circle r={9} fill={INK} />
    </g>
  </g></W>
);
const BedBack: React.FC = () => (
  <g>
    <rect x={-330} y={-330} width={60} height={330} rx={16} fill={BED} stroke={INK} strokeWidth={7} />
    <rect x={-310} y={-150} width={640} height={150} rx={18} fill={BED} stroke={INK} strokeWidth={7} />
    <rect x={270} y={-230} width={60} height={230} rx={16} fill={BED} stroke={INK} strokeWidth={7} />
    <path d="M -290 -230 Q -250 -276 -170 -262 Q -130 -230 -150 -196 Q -230 -186 -290 -200 Z" fill={PILLOW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const Blanket: React.FC<{lift: number; t: number}> = ({lift, t}) => {
  const br = 4 * Math.sin(t * 2.4);
  return <g>
    <path d={`M -300 0 L -300 ${-150 - br} C -250 ${-176 - br} -200 ${-170 - br} -170 ${-150 - br} C -120 ${-230 - br - 60 * lift} 40 ${-236 - br} 180 -200 C 250 -184 300 -170 310 -150 L 310 0 L -300 0 Z`}
      fill={BLANKET} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M -150 ${-160 - br} C -90 ${-220 - br - 50 * lift} 60 ${-218 - br} 170 -188`} stroke={BLANKET_DK} strokeWidth={8} fill="none" strokeLinecap="round" />
    {[[-40, -150], [80, -140], [200, -120]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="#FFFFFF" opacity={0.6} />)}
  </g>;
};
/** an energy battery (u = 1 full -> 0 empty) */
const Battery: React.FC<{x: number; y: number; u: number; s: number; label?: string; t: number}> = ({x, y, u, s, label = 'ENERGY', t}) => {
  if (s < 0.02) return null;
  const c = u > 0.5 ? '#6CC24A' : u > 0.2 ? '#F2C14E' : RED, blink = u < 0.02 ? (Math.sin(t * 20) > 0 ? 1 : 0.35) : 1;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-50} width={230} height={100} rx={20} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
    <rect x={110} y={-22} width={22} height={44} rx={6} fill={INK} />
    <rect x={-106} y={-36} width={Math.max(0, 202 * u)} height={72} rx={10} fill={c} opacity={blink} />
    {u < 0.02 ? <rect x={-106} y={-36} width={202} height={72} rx={10} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" opacity={blink} /> : null}
    <text x={-5} y={86} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF" stroke={INK} strokeWidth={7} style={{paintOrder: 'stroke'}}>{label}</text>
  </g>;
};

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const fmtK = (v: number) => Math.round(v).toLocaleString('en-US');
const counterState = (t: number): {head: string; big: string; sub: string; chips: string[]; bumpAt: number; red?: boolean} | null => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') {
    if (sh === 'F' && t < W3 + 0.45) return null;
    const h = sh === 'A' ? Math.round(14 * eio(seg(t, 0.3, T.day))) : 0;
    return {head: '1. PANDA', big: `${h} HOURS`, sub: 'EATING, EVERY DAY', chips: [], bumpAt: T.day};
  }
  if (sh === 'B') {
    const kg = 16000 * eio(seg(t, W1 + 0.2, T.day2));
    return {head: '2. BLUE WHALE', big: `${fmtK(kg)} KG`, sub: 'OF KRILL, IN ONE DAY', chips: ['1. PANDA 14 HOURS'], bumpAt: T.day2};
  }
  if (sh === 'C' && t >= PULL + 0.1) {
    const kg = 35 * eio(seg(t, T.for, T.kilos));
    return {head: '3. SHREW (FOR YOU)', big: `${Math.round(kg)} KG`, sub: 'OF FOOD, EVERY DAY', chips: ['1. PANDA 14 HOURS', '2. BLUE WHALE 16,000 KG'], bumpAt: T.kilos, red: t >= T.kilos};
  }
  return null;
};
const Counter: React.FC<{t: number}> = ({t}) => {
  const c = counterState(t);
  if (!c) return null;
  const sh = shotOf(t);
  const s0 = sh === 'F' ? popIn(t, W3 + 0.45, 0.3) : sh === 'C' ? popIn(t, PULL + 0.1, 0.3) : 1;
  const bump = t >= c.bumpAt && t < c.bumpAt + 1 ? 1 + 0.12 * Math.exp(-6 * (t - c.bumpAt)) : 1;
  return (
    <div style={{position: 'absolute', left: 52, top: 488, transform: `scale(${s0})`, transformOrigin: '0 0', fontFamily: FONT, color: INK}}>
      <div style={{background: '#FFFDF6', border: `9px solid ${INK}`, borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '8px 26px 12px', minWidth: 330,
        transform: `rotate(-2deg) scale(${bump})`, transformOrigin: '20% 50%'}}>
        <div style={{fontWeight: 900, fontSize: 34, letterSpacing: -0.5}}>{c.head}</div>
        <div style={{fontWeight: 900, fontSize: 92, lineHeight: 1, color: c.red ? RED : INK, whiteSpace: 'nowrap'}}>{c.big}</div>
        <div style={{fontWeight: 900, fontSize: 30, color: '#3E5E9A', minHeight: 36}}>{c.sub}</div>
      </div>
      {c.chips.map((ch, i) => (
        <div key={i} style={{marginTop: 14, marginLeft: 12, display: 'table', background: '#F3EDE0', border: `6px solid ${INK}`, borderRadius: 18, padding: '2px 16px',
          fontWeight: 900, fontSize: 28, transform: `rotate(${i ? 1.5 : -1}deg)`, whiteSpace: 'nowrap'}}>{ch}</div>
      ))}
    </div>
  );
};
/** a rising curtain of bubbles (or leaves) that hides a scene change at `at` */
const WIPE_B = Array.from({length: 26}, (_, i) => ({x: -60 + (i % 13) * 92 + 30 * rnd(i * 2.7), r: 70 + 60 * rnd(i * 5.1), dy: 40 * rnd(i * 1.9)}));
const Wipe: React.FC<{t: number; at: number; fill?: string}> = ({t, at, fill = '#E6F6FF'}) => {
  const u = seg(t, at - 0.34, at + 0.34);
  if (u <= 0 || u >= 1) return null;
  const H = 3600, top = lerp(1980, -H - 60, eio(u));
  const edge = (y: number, flip: number) => WIPE_B.slice(flip ? 13 : 0, flip ? 26 : 13).map((b, i) => ({cx: b.x, cy: y + flip * b.dy - (1 - flip) * b.dy, r: b.r, i}));
  const circ = [...edge(top, 0), ...edge(top + H, 1)];
  const free = Array.from({length: 14}, (_, i) => ({cx: 1080 * rnd(i * 4.4), cy: top - 160 - 600 * rnd(i * 2.2), r: 22 + 30 * rnd(i * 7.7)}));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={-20} y={top} width={1120} height={H} fill={INK} />
      {circ.map((c) => <circle key={'o' + c.i + c.cy} cx={c.cx} cy={c.cy} r={c.r + 9} fill={INK} />)}
      <rect x={-20} y={top + 9} width={1120} height={H - 18} fill={fill} />
      {circ.map((c) => <circle key={'f' + c.i + c.cy} cx={c.cx} cy={c.cy} r={c.r} fill={fill} />)}
      {circ.map((c) => <path key={'h' + c.i + c.cy} d={`M ${c.cx - c.r * 0.55} ${c.cy - c.r * 0.2} A ${c.r * 0.6} ${c.r * 0.6} 0 0 1 ${c.cx - c.r * 0.1} ${c.cy - c.r * 0.62}`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" />)}
      {free.map((b, i) => <g key={'b' + i}><circle cx={b.cx} cy={b.cy} r={b.r} fill={fill} stroke={INK} strokeWidth={6} /></g>)}
    </svg>
  );
};
/** X-RAY: SHREW - a navy shrew with a furnace in its belly, food drops in and burns; ENERGY drains */
const XR_CX = 540, XR_CY = 1010, XR_R = 330;
const ShrewXRay: React.FC<{t: number; s: number; energy: number; flat: number}> = ({t, s, energy, flat}) => {
  if (s < 0.02) return null;
  const fire = 1 - 0.7 * seg(energy, 0.15, 0) - 0.3 * flat;
  const flames = Array.from({length: 7}, (_, i) => { const ph = t * 9 + i * 1.7, h = (26 + 22 * Math.sin(ph)) * fire;
    return <path key={i} d={`M ${-30 + i * 10} -6 q ${4 + 3 * Math.sin(ph)} ${-h * 0.6} ${2 * Math.sin(ph * 1.3)} ${-h} q ${-6} ${h * 0.5} ${-6} ${h}`} fill={i % 2 ? '#FFB347' : '#FF6A3D'} />; });
  const food = [0, 1, 2].map((i) => { const u = frac(t * 1.6 + i / 3); return u < 0.55 && fire > 0.3 ? <circle key={i} cx={98 - 90 * u} cy={-20 + 30 * u} r={6 * (1 - u)} fill="#F5D36A" stroke={INK} strokeWidth={2} /> : null; });
  return (
    <div style={{position: 'absolute', left: XR_CX - XR_R, top: XR_CY - XR_R, width: XR_R * 2, height: XR_R * 2, transform: `scale(${s})`}}>
      <svg width={XR_R * 2} height={XR_R * 2} style={{overflow: 'visible'}}>
        <circle cx={XR_R} cy={XR_R} r={XR_R} fill="#0E1433" stroke={INK} strokeWidth={14} />
        <circle cx={XR_R} cy={XR_R} r={XR_R - 22} fill="none" stroke="#2C3B7A" strokeWidth={4} strokeDasharray="10 14" />
        <g transform={`translate(${XR_R - 20} ${XR_R + 40}) scale(2.2)`}>
          <Shrew t={t} S={{x: 0, y: 0, s: 1, dir: 1, mood: flat > 0.5 ? 'dizzy' : 'smug', chomp: 0, run: 0, flat, xray: true}} />
          {/* the furnace */}
          <g transform={`translate(4 ${-26 + 8 * flat})`}>
            <rect x={-34} y={-8} width={68} height={22} rx={6} fill="#3A2A2A" stroke={XB} strokeWidth={2.5} />
            {flames}
            {food}
          </g>
        </g>
        <foreignObject x={0} y={XR_R * 2 - 150} width={XR_R * 2} height={120}><div /></foreignObject>
      </svg>
      <svg width={XR_R * 2} height={XR_R * 2} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <Battery x={XR_R} y={XR_R * 2 - 60} u={energy} s={0.9} t={t} />
      </svg>
    </div>
  );
};

// ====================================================================================================================
// the story over time
// ====================================================================================================================
const PANDA_S: PS = {x: -125, y: 0, s: 0.92, mood: 'chew', bite: 0, look: [0.6, 0.1]};
const GUY_X = 128, SIT_Y = -44;
/** forest: sitting and chomping; tt = time in the loop (frame 0 = tt 0) */
const forestGuy = (tt: number, tired: number): GS & {piece: number} => {
  const u = biteOf(tt), open = isOpen(u);
  const m: Mood = tired > 0.5 ? (open ? 'shock' : 'oof') : open ? 'joy' : 'hold';
  return {...G0, x: GUY_X, y: SIT_Y, s: 1, mood: m, puff: open ? 0.4 : 1, look: [-0.6, 0], tilt: open ? -4 : 3,
    hA: [-70, 30], hB: [34, -66 + (open ? -6 : 4)], fA: [-44, 34], fB: [44, 34], noMouth: false, piece: u};
};
const pandaAt = (t: number): PS => {
  const sh = shotOf(t), tt = sh === 'F' ? t - DURATION : t;
  return {...PANDA_S, bite: biteOf(tt, 0.2), mood: sh === 'A' && t > T.day - 0.2 ? 'smug' : 'chew'};
};
type GX = GS & {piece?: number; belly?: number; lying?: number};
const guyAt = (t: number): GX => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') {
    const tt = sh === 'F' ? t - DURATION : t;
    const tired = sh === 'A' ? seg(t, 2.6, 2.75) : 0;
    const g = forestGuy(tt, tired);
    if (tired > 0) { g.y = SIT_Y + 4; }
    return g;
  }
  if (sh === 'B') {
    // floating beside the whale; at "tonnes" he GULPs, his belly balloons, a burp gag after
    const belly = eout(seg(t, T.tonnes - 0.1, T.tonnes + 0.3)) * (1 - 0.5 * seg(t, 6.95, 7.1));
    const open = t > 4.25 && t < T.tonnes - 0.05;
    const burp = t > 6.95 && t < 7.3;
    return {...G0, x: 470, y: 30 + 10 * Math.sin(t * 2), s: 1.05, mood: burp ? 'pop' : open ? 'joy' : t > T.tonnes ? 'proud' : 'hold', puff: open ? 0.3 : 1.2,
      look: [-0.8, 0.1], hA: [-80, -20 + 30 * Math.sin(t * 3)], hB: [80, -20 - 30 * Math.sin(t * 3)], fA: [-30, 70 + 10 * Math.sin(t * 5)], fB: [30, 70 - 10 * Math.sin(t * 5)],
      tilt: burp ? -8 : 0, belly};
  }
  if (sh === 'C') {
    // he shovels food from the heap into his mouth, fast
    const sp = 0.3, u = frac((t - PULL) / sp), up = Math.sin(u * Math.PI);
    return {...G0, x: 210, y: SIT_Y - 26, s: 1, mood: up > 0.6 ? 'joy' : 'hold', puff: 1.3, look: [-0.4, 0.3], tilt: 3 * Math.sin(t * 20),
      hA: lp2([-80, 60], [-14, -70], u < 0.5 ? up : 0), hB: lp2([80, 60], [14, -70], u >= 0.5 ? up : 0), fA: [-44, 60], fB: [44, 60]};
  }
  if (sh === 'E') {
    const close = t >= CLOSE, up = eout(seg(t, UP, UP + 0.2));
    const mood: Mood = up > 0.3 ? 'pop' : close ? 'worry' : 'sleep';
    return {...G0, x: -150, y: -220, s: 1, mood, puff: 0, look: close ? [0.4, -0.4] : [0, 0], tilt: 0, rot: lerp(-90, 0, up),
      hA: [-60, 50], hB: [60, 50], fA: [-26, 70], fB: [26, 70], lying: 1 - up};
  }
  return {...G0};
};
const whaleAt = (t: number): WS => {
  const open = eout(seg(t, 3.7, 4.3)) * (1 - eio(seg(t, T.tonnes - 0.15, T.tonnes + 0.05)));
  const balloon = eio(seg(t, 3.9, T.tonnes)) * (1 - 0.7 * seg(t, T.tonnes + 0.3, 6.6));
  return {x: -40, y: 40 + 12 * Math.sin(t * 1.5), s: 0.9, rot: -8 + 4 * Math.sin(t * 1.2), open, balloon, mood: t > 6.95 && t < 7.3 ? 'happy' : 'smug', tail: Math.sin(t * 3)};
};
// the shrew: on a log in C, zipping about in D
const LOG_X = -150, LOG_Y = 0;
const shrewAt = (t: number): SS => {
  const sh = shotOf(t);
  if (sh === 'C') return {x: LOG_X + 20, y: LOG_Y - 70, s: t < PULL ? 1 : 0.8, dir: 1, mood: frac(t * 3) < 0.5 ? 'chomp' : 'smug', chomp: frac(t * 3) < 0.5 ? 1 : 0, run: 0, flat: 0};
  // D: it zips left and right gobbling bugs
  const u = seg(t, CUT_D, XR0 + 0.2), x = 220 * Math.sin(u * Math.PI * 4);
  return {x, y: 0, s: 0.95, dir: Math.cos(u * Math.PI * 4) >= 0 ? 1 : -1, mood: 'chomp', chomp: frac(t * 8) < 0.5 ? 1 : 0, run: 1, flat: 0};
};

// ---------- camera ----------
const camFor = (t: number) => camAt([
  {t: 0, x: 0, y: -215, k: 2.05}, {t: W1 - 0.001, x: 10, y: -225, k: 2.2},                 // rung 1: the bamboo forest
  {t: W1, x: 160, y: -40, k: 1.12}, {t: CUT_C - 0.001, x: 190, y: -40, k: 1.22},                // rung 2: the ocean
  {t: CUT_C, x: LOG_X + 40, y: -140, k: 3.3}, {t: PULL, x: LOG_X + 50, y: -140, k: 3.5},       // rung 3: the tiny shrew
  {t: PULL + 0.45, x: 30, y: -230, k: 1.75, e: 'out'}, {t: CUT_D - 0.001, x: 30, y: -230, k: 1.8},
  {t: CUT_D, x: 0, y: -60, k: 2.6}, {t: CUT_E - 0.001, x: 0, y: -60, k: 2.7},                 // zipping shrew + X-ray
  {t: CUT_E, x: -40, y: -280, k: 1.6}, {t: CLOSE - 0.001, x: -60, y: -270, k: 1.7},          // night: the bed
  {t: CLOSE, x: -225, y: -235, k: 3.5}, {t: UP, x: -222, y: -240, k: 3.6}, {t: W3 - 0.001, x: -200, y: -300, k: 3.0},
  {t: W3, x: 0, y: -215, k: 2.05}, {t: DURATION, x: 0, y: -215, k: 2.05},                  // back to the panda = frame 0
] as Key[], t);

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const EatScene: React.FC<{t: number; uid?: string; camK?: {x: number; y: number; k: number}; thumb?: boolean;
  thumbG?: Partial<GX>; thumbShot?: Shot}> = ({t, uid = 'm', camK, thumb, thumbG, thumbShot}) => {
  const sh = thumbShot ?? shotOf(t);
  const g0 = guyAt(t), g: GX = thumbG ? {...g0, ...thumbG} : g0;
  const Pd = pandaAt(t), Wh = whaleAt(t), Sh = shrewAt(t);
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, 0.03, 6, 9) + hit(t, T.tonnes, 6, 7) + hit(t, CLOSE, 5, 8) + hit(t, UP, 6, 8) + (sh === 'F' ? hit(t, TLAST, 0, 9) : 0));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const forest = sh === 'A' || sh === 'F', ocean = sh === 'B', floor = sh === 'C' || sh === 'D', night = sh === 'E';
  const bg = forest ? FOREST : ocean ? SEA0 : floor ? FOREST : WALL;
  const tt = sh === 'F' ? t - DURATION : t;
  // the bamboo piece in his hand (forest): from his hand to his mouth, it gets shorter bite by bite
  const pieceEl = forest ? (() => {
    const hand: P2 = [g.x + g.hB[0], g.y + g.hB[1]];
    const mouth: P2 = [g.x - 4, g.y - 165 + 30];
    const a: P2 = [hand[0] + 70, hand[1] + 56];
    return <W><Piece a={a} b={mouth} w={26} /><g transform={`translate(${hand[0]} ${hand[1]})`}><circle r={15} fill="#fff" stroke={INK} strokeWidth={5.5} /></g></W>;
  })() : null;
  const bellyEl = (g.belly ?? 0) > 0.01 ? <W><ellipse cx={g.x} cy={g.y - 50} rx={60 + 50 * (g.belly ?? 0)} ry={50 + 46 * (g.belly ?? 0)} fill="#FFFFFF" stroke={INK} strokeWidth={6.5} />
    <path d={`M ${g.x - 30} ${g.y - 70} q 14 -18 30 -10`} stroke="#E0DDD6" strokeWidth={8} fill="none" strokeLinecap="round" /></W> : null;
  // stickers
  const sk = {
    crunch: pulse(t, 0, 0.55) + (sh === 'F' ? pulse(t, TLAST - 0.02, 1) : 0),
    allDay: popIn(t, T.day, 0.24) * inS(t, T.day, W1),
    gulp: pulse(t, T.tonnes, 0.6),
    burp: pulse(t, 6.97, 0.35),
    tiny: popIn(t, T.tiny, 0.24) * inS(t, T.tiny, T.eats),
    half: popIn(t, T.half, 0.24) * inS(t, T.half, PULL),
    nonstop: popIn(t, CUT_D + 0.05, 0.24) * inS(t, CUT_D, XR0),
    burns: popIn(t, T.fast, 0.24) * inS(t, T.fast, T.few - 0.05),
    few: popIn(t, T.hours2, 0.24) * inS(t, T.hours2, T.starves - 0.05),
    empty: popIn(t, T.starves, 0.24) * inS(t, T.starves, CUT_E),
    starving: popIn(t, T.starve2, 0.24) * inS(t, T.starve2, UP),
  };
  // the ghost shrew that fills halfway with bugs (HALF ITS WEIGHT)
  const ghostS = popIn(t, T.eats - 0.05, 0.3) * inS(t, T.eats - 0.05, PULL + 0.1) * (1 - seg(t, PULL - 0.1, PULL + 0.1));
  const fill = eio(seg(t, T.eats + 0.1, T.half + 0.25)) * 0.5;
  const xrS = sh === 'D' ? popIn(t, XR0, 0.3) : 0;
  const energy = sh === 'D' ? 1 - eio(seg(t, T.few - 0.2, T.starves)) : 1;
  const flatX = sh === 'D' ? eio(seg(t, T.starves, T.starves + 0.2)) : 0;
  const nightE = 1 - eio(seg(t, T.night, T.starve2));
  const krill = ocean ? Array.from({length: 60}, (_, i) => {
    const ph = frac(t * 0.35 + rnd(i * 3.1)), into = t > 3.9 && t < T.tonnes;
    const sx = 900 - 700 * rnd(i * 1.7), sy = -360 + 600 * rnd(i * 2.9);
    const mx = 330 + 60 * rnd(i), my = 40;
    const p: P2 = into ? lp2([sx, sy], [mx, my], eio(seg(t, 3.9 + 0.8 * rnd(i * 4), T.tonnes))) : [sx + 30 * Math.sin(t + i), sy + 20 * Math.cos(t * 1.3 + i)];
    void ph;
    return t > T.tonnes && rnd(i * 4.4) < 0.85 ? null : <path key={i} d={`M ${p[0]} ${p[1]} q 6 -8 14 -2 q -4 6 -14 2`} fill={KRILL} stroke={INK} strokeWidth={2.5} />;
  }) : null;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: bg}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
        <clipPath id={`gh${uid}`}><rect x={-400} y={2 - 76 * fill} width={800} height={400} /></clipPath>
      </defs></svg>
      {forest ? <>
        <Layer cam={cam} z={1000}>
          <ForestSet t={tt} />
          <Panda t={tt} S={Pd} />
          <Guy t={tt} g={g} />
          {pieceEl}
          <W><Splinters x={g.x + 24} y={g.y - 128} u={(tt - Math.floor(tt / BITE) * BITE) / BITE} dir={1} />
            </W>
          {/* a pile of bamboo between them */}
          <W><g>{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${-20 + (i % 3) * 30} ${46 - Math.floor(i / 3) * 24}) rotate(${-8 + 6 * i})`}>
            <rect x={-90} y={-12} width={180} height={24} rx={10} fill={i % 2 ? BAM : BAM_DK} stroke={INK} strokeWidth={5} />
            <path d="M -30 -12 V 12 M 40 -12 V 12" stroke={INK} strokeWidth={4} /></g>)}</g></W>
          {sh === 'A' && t > 2.6 ? <Sweat x={g.x + 60} y={g.y - 230} s={popIn(t, 2.62, 0.2)} /> : null}
        </Layer>
      </> : null}
      {ocean ? <>
        <Layer cam={cam} z={1600} paper={false}><W><g>
          <rect x={-4000} y={-4000} width={8000} height={8000} fill={SEA0} />
          <rect x={-4000} y={700} width={8000} height={4000} fill={SEA1} opacity={0.5} />
          {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-900 + i * 300} -900 L ${-760 + i * 300} 900`} stroke="#B9E0F2" strokeWidth={60} opacity={0.25} />)}
        </g></W></Layer>
        <Layer cam={cam} z={1000}>
          <BlueWhale t={t} S={Wh} />
          {bellyEl}
          <Guy t={t} g={g} />
        </Layer>
        <Layer cam={cam} z={1000} paper={false}><W><g>{krill}
          {t > 6.95 && t < 7.3 ? [0, 1, 2].map((i) => { const u = seg(t, 6.95 + i * 0.05, 7.3); return <circle key={i} cx={g.x + 10 + 20 * i} cy={g.y - 240 - 200 * u} r={14 + 10 * u} fill="#E6F6FF" stroke={INK} strokeWidth={5} />; }) : null}
        </g></W></Layer>
      </> : null}
      {floor ? <>
        <Layer cam={cam} z={1000}>
          <FloorSet t={t} />
          {sh === 'C' ? <>
            <W><Log x={LOG_X} y={LOG_Y} w={300} /></W>
            {/* the ghost shrew: a dashed outline that fills with bugs up to the half line */}
            {ghostS > 0.02 ? <W><g transform={`translate(${LOG_X - 10} ${LOG_Y - 190}) scale(${ghostS})`}>
              <g clipPath={`url(#gh${uid})`}>
                <path d="M -66 -18 C -70 -60 -20 -74 20 -68 C 50 -64 66 -48 76 -34 L 116 -24 C 124 -20 122 -12 112 -10 L 70 -6 C 50 0 -40 2 -60 -6 Z" fill="#F7E7A8" />
                {Array.from({length: 12}, (_, i) => <Bug key={i} x={-46 + (i % 6) * 22} y={-10 - Math.floor(i / 6) * 14} s={0.55} rot={30 * i} c={i % 2 ? '#6A9D3C' : '#A0522D'} />)}
              </g>
              <path d="M -66 -18 C -70 -60 -20 -74 20 -68 C 50 -64 66 -48 76 -34 L 116 -24 C 124 -20 122 -12 112 -10 L 70 -6 C 50 0 -40 2 -60 -6 Z" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 7" />
              <path d="M -84 -36 H 134" stroke={RED} strokeWidth={4} strokeDasharray="8 6" />
            </g></W> : null}
            <Shrew t={t} S={Sh} />
            <W><Bug x={LOG_X + 155} y={LOG_Y - 84} s={0.7} rot={-10} /></W>
            {t >= PULL - 0.2 ? <W>
              <Scale x={210} y={20} kg={35 * eio(seg(t, T.for, T.kilos))} s={popIn(t, PULL, 0.3)} />
              <Guy t={t} g={g} />
              <Heap x={150} y={60} n={17 - 9 * seg(t, PULL + 0.3, CUT_D)} />
            </W> : null}
          </> : <>
            {/* D: bugs everywhere, the shrew zips about gobbling them */}
            <W>{Array.from({length: 9}, (_, i) => { const bx = -260 + 65 * i, gone = Math.abs(Sh.x - bx) < 40 && t > CUT_D + 0.1;
              return gone || t > XR0 + 0.3 ? null : <Bug key={i} x={bx} y={-8 - 12 * (i % 2)} s={0.9} rot={20 * Math.sin(t * 6 + i)} />; })}</W>
            <Shrew t={t} S={Sh} />
            <W>{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${Sh.x - Sh.dir * (90 + 30 * i)} ${-30 - 14 * i} h ${-Sh.dir * 80}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}</W>
          </>}
        </Layer>
      </> : null}
      {night ? <>
        <Layer cam={cam} z={1000}>
          <Bedroom t={t} clockU={seg(t, T.night, T.starve2)} />
          <W><BedBack /></W>
          {(g.lying ?? 0) > 0.5 ? <>
            <Guy t={t} g={{...g, rot: 0, x: -225, y: -64, tilt: -72 + 4 * Math.sin(t * 2.4)}} />
            <W><Blanket lift={0} t={t} /></W>
          </> : <>
            <Guy t={t} g={{...g, rot: 0, x: -205, y: -110 - 60 * eout(seg(t, UP, UP + 0.2)), tilt: 0}} />
            <W><Blanket lift={0} t={t} /></W>
          </>}
          <W><Battery x={70} y={-470} u={nightE} s={popIn(t, T.one2, 0.3)} t={t} label={t < T.starve2 ? 'ASLEEP' : 'EMPTY'} /></W>
          {t > CUT_E && t < CLOSE ? [0, 1, 2].map((i) => { const u = frac((t - CUT_E) * 0.8 + i / 3);
            return <Txt key={i} x={-190 + 40 * u + 26 * i} y={-330 - 120 * u} s={(1 - u) * 1.0} text="Z" size={50 + 12 * i} fill="#FFFFFF" />; }) : null}
          {t > CLOSE && t < UP ? <W>{[0, 1, 2].map((i) => <path key={i} d={`M ${-60 + 30 * i} ${-150 - 10 * i} q 10 -12 20 0 t 20 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round"
            opacity={0.5 + 0.5 * Math.sin(t * 20 + i)} />)}</W> : null}
        </Layer>
      </> : null}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {forest ? <>
          <Txt x={g.x - 20} y={-445} s={sk.crunch} text="CRUNCH" size={58} rot={-8} fill={GOLD} />
          <Txt x={30} y={-470} s={sk.allDay} text="ALL DAY" size={60} rot={5} fill="#FFFFFF" />
        </> : null}
        {ocean ? <>
          <Txt x={430} y={-230} s={sk.gulp} text="GULP" size={110} rot={-6} fill={GOLD} />
          <Txt x={500} y={-200} s={sk.burp} text="BURP" size={80} rot={8} fill="#FFFFFF" />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={LOG_X + 70} y={-176} s={sk.tiny} text="TINY" size={34} rot={-6} fill={GOLD} />
          <Txt x={LOG_X + 50} y={-262} s={sk.half} text="HALF ITS WEIGHT" size={22} rot={-3} fill={GOLD} />
        </> : null}
        {sh === 'D' ? <Txt x={0} y={-150} s={sk.nonstop} text="NONSTOP" size={56} rot={-5} fill={GOLD} /> : null}
        {night ? <Txt x={-205} y={-345} s={sk.starving} text="STARVING" size={26} rot={-4} fill={RED} /> : null}
      </Layer>}
      {thumb ? null : <>
        <Counter t={t} />
        {sh === 'D' ? <>
          <ShrewXRay t={t} s={xrS} energy={energy} flat={flatX} />
          {xrS > 0.01 ? <Big text="X-RAY: SHREW" left={540} top={600} s={xrS} size={64} rot={-2} /> : null}
          <Big text="BURNS IT FAST" left={540} top={1480} s={sk.burns} size={84} rot={-3} color={GOLD} />
          <Big text="A FEW HOURS" left={540} top={1480} s={sk.few} size={92} rot={3} color="#FFFFFF" />
          <Big text="EMPTY" left={720} top={760} s={sk.empty} size={110} rot={8} color={RED} />
        </> : null}
        {sh === 'B' ? <Big text="16 TONNES" left={680} top={1420} s={popIn(t, T.day2, 0.26) * inS(t, T.day2, CUT_C)} size={112} rot={-4} color={GOLD} /> : null}
        <Wipe t={t} at={W1} /><Wipe t={t} at={W3} fill="#E3F2D2" />
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px',
          transform: `scale(${sh === 'F' ? popIn(t, TLAST - 1.0, 0.35) : 1})`}}>
          <CommentBubble t={sh === 'F' ? t - DURATION : t} text="what if you could eat like a shrew??" handle="@snack_doodle" likes="2.9K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so + 0.03} until={TLAST - 1.05} text="Could you eat all day?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const eatCues = (): Cue[] => {
  const chomps = (from: number, to: number, shift: number, db: number): Cue[] => {
    const out: Cue[] = [];
    for (let k = -80; k < 80; k++) { const at = shift + k * BITE; if (at >= from && at < to) out.push({f: k % 2 ? 'chomp.wav' : 'gnaw.wav', at, db}); }
    return out;
  };
  const ticks = (a: number, b: number, n: number, db = -33): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // forest bed (birds / leaves)
    {f: 'rustle.wav', at: 0.2, db: -32, to: 3.0}, {f: 'chirp.wav', at: 1.0, db: -34},
    // frame 0: a hard CRUNCH
    {f: 'crack.wav', at: 0, db: -12, from: 0.3}, {f: 'chomp.wav', at: 0, db: -10},
    ...chomps(0.3, W1 - 0.2, 0, -26),
    ...ticks(0.3, T.day - 0.08, 14), {f: 'ding.mp3', at: T.day, db: -22}, {f: 'pop.wav', at: T.day + 0.02, db: -25},
    {f: 'strain.mp3', at: 2.62, db: -28, to: 0.6},
    // bubble wipe -> the ocean
    {f: 'bubblestream.wav', at: W1 - 0.3, db: -17, to: 0.75}, {f: 'whoosh.wav', at: W1 - 0.14, db: -24},
    {f: 'underwater.wav', at: W1, db: -28, to: CUT_C - W1}, {f: 'whale_song.wav', at: W1 + 0.1, db: -27, to: 2.0},
    {f: 'fwoop.wav', at: 3.9, db: -22}, ...ticks(W1 + 0.2, T.day2 - 0.06, 18),
    {f: 'gulp.wav', at: T.tonnes, db: -12}, {f: 'thud.wav', at: T.tonnes + 0.02, db: -24},
    {f: 'ding.mp3', at: T.day2, db: -22}, {f: 'pop.wav', at: T.day2 + 0.02, db: -24},
    {f: 'burp.wav', at: 6.95, db: -16}, {f: 'crowd_laugh.wav', at: 7.0, db: -26, to: 0.3},
    // cut: the tiny shrew
    {f: 'whoosh.wav', at: CUT_C - 0.04, db: -28}, {f: 'squeak.wav', at: T.tiny, db: -22}, {f: 'pop.wav', at: T.tiny + 0.02, db: -26},
    ...Array.from({length: 8}, (_, i) => ({f: 'pop.wav', at: T.eats + 0.1 + i * 0.12, db: -29} as Cue)), {f: 'ding.mp3', at: T.half + 0.25, db: -24},
    // pull back: his heap of food on the scale
    {f: 'whoosh_slow.wav', at: PULL - 0.05, db: -26}, ...chomps(PULL + 0.3, CUT_D - 0.1, PULL, -27),
    ...ticks(T.for, T.kilos - 0.06, 10), {f: 'ding.mp3', at: T.kilos, db: -21}, {f: 'pop.wav', at: T.kilos + 0.02, db: -24},
    // cut: the shrew zips about (NONSTOP), laugh
    {f: 'zip.wav', at: CUT_D + 0.02, db: -20}, {f: 'zip.wav', at: CUT_D + 0.2, db: -22}, {f: 'chomp.wav', at: CUT_D + 0.12, db: -24}, {f: 'chomp.wav', at: CUT_D + 0.32, db: -24},
    {f: 'crowd_laugh.wav', at: CUT_D + 0.3, db: -26, to: 0.7},
    // the X-ray: furnace, energy draining
    {f: 'zap.wav', at: XR0 - 0.02, db: -27, to: 0.4}, {f: 'scanner.wav', at: XR0, db: -35, to: 1.5}, {f: 'blast_short.wav', at: T.burns, db: -26}, {f: 'hiss.wav', at: T.burns + 0.1, db: -32, to: 1.6},
    {f: 'pop.wav', at: T.fast, db: -25}, ...ticks(T.few - 0.2, T.starves - 0.1, 12, -32), {f: 'pop.wav', at: T.hours2, db: -25},
    {f: 'sad_trombone.wav', at: T.starves + 0.02, db: -26, to: 0.7}, {f: 'thud.wav', at: T.starves + 0.1, db: -26},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 6})),
    // cut: night - snoring, the clock spinning, then the growl
    {f: 'whoosh.wav', at: CUT_E - 0.04, db: -28}, {f: 'crickets.mp3', at: CUT_E, db: -34, to: W3 - CUT_E},
    {f: 'snore.mp3', at: CUT_E + 0.1, db: -28, to: 1.2}, ...ticks(T.night, T.starve2 - 0.06, 14, -33),
    {f: 'growl.wav', at: CLOSE, db: -10}, {f: 'pop.wav', at: T.starve2, db: -24}, {f: 'gasp.wav', at: UP, db: -22},
    // wipe back to the panda (the last bite lands on the loop = frame 0's CRUNCH)
    {f: 'whoosh.wav', at: W3 - 0.14, db: -24}, {f: 'rustle.wav', at: W3, db: -32, to: DURATION - W3},
    ...chomps(W3 + 0.15, DURATION - 0.1, DURATION, -26), {f: 'pop.wav', at: W3 + 0.45, db: -26}, {f: 'pop.wav', at: TLAST - 1.0, db: -26},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const EatFx: React.FC = () => <SoundLayer cues={eatCues()} />;
export const EatVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<EatScene t={0} uid="s" />}>
        <EatScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="eat/vo/tight.mp3" voiceAt={0.1} cues={eatCues()} />
    </AbsoluteFill>
  );
};
export const EatWide: React.FC = () => <WideFit.Provider value={0.72}><EatVideo /></WideFit.Provider>;
void smoothD; void Star; void clamp;
