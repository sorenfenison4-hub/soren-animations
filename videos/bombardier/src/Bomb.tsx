// "What if you could blast like a bombardier beetle?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: in a garden he leans forward and blasts a boiling, popping jet out of his back end at a toad (BLAST), a smug bombardier
// beetle on a stump beside him fires its own jet. 2.8 close-up: steam pours out behind him, SIZZLE (3.52), he jumps holding his butt
// (OUCH). 4.45 the beetle close: a thermometer 0 -> 100 C (BOILING), the beetle swivels its tip and blasts an ant (BACK END).
// 7.7 X-ray of the beetle: reservoir -> valve -> reaction chamber with armoured walls, POPS A SECOND 0 -> 500, ARMOUR. 11.95 he sits
// in a bucket of ice water, steaming (NO ARMOUR). 13.25 the toad's tongue grabs the beetle (GULP), pops inside the toad, BLEH: the
// beetle flies back to its stump, alive. 16.75 he climbs out, leans forward and fires again = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, GOLD, RED, WHITE, ik} from './rig';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.25 / 1.22, the rest 1.14 / 1.12 / 1.1, the last 1.06). Last word ~18.85 s.
export const DURATION = 1141 / FPS;   // 19.02 s: the frame before the last sits on boil frame 0 (1140 = 152 boil steps of 7.5 frames)
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  blast: 0.10, boiling: 0.48, beetle: 2.21, first: 2.86, burn: 3.52, butt: 4.04,
  hot: 4.86, boiling2: 5.35, water: 5.77, comes: 6.54, back: 7.14,
  beetle2: 7.93, fires: 8.42, five: 8.70, pops: 9.75, second: 10.24, armoured: 11.09,
  youd: 12.01, no: 12.58, armour: 12.90,
  toads: 13.40, swallow: 13.82, often: 14.59, up: 15.43, alive: 16.17,
  but: 16.85, tries: 17.72, shot2: 18.51,
  cta: 11.95,
};
const CUT_B = 2.8, CUT_C = 4.45, CUT_D = 7.7, CUT_E = 11.95, CUT_F = 13.25, CUT_G = 16.75;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : 'G');

// ---------- colours / layout ----------
const GRASS = '#A8D98A', GRASS_DK = '#6FB357', SOIL = '#E7D2A4', SOIL_DK = '#CDB27A', STUMP = '#C98E57', STUMP_DK = '#9A6337', RING = '#E9C08E';
const ORANGE = '#F28A2E', ORANGE_DK = '#C9641A', SHELL = '#2B3A82', SHELL_HI = '#5C70C8', SPOT = '#FFC93C';
const TOAD = '#A7A653', TOAD_DK = '#7C7B35', TOAD_BELLY = '#E8E2A6', HOT = '#FFF4C2';
const XNAVY = '#17204A', XLINE = '#DCE6FF';
const HIM_X = 15, TOAD_X = -178, STUMP_X = 178, STUMP_TOP = -200;
const BEE_S = 0.5;                                   // the beetle on the stump

// ====================================================================================================================
// the set: a garden patch, a tree stump at the right
// ====================================================================================================================
const Garden: React.FC<{t: number}> = ({t}) => (
  <W>
    {/* far hedge */}
    <path d={`M -1400 -330 ${Array.from({length: 30}, (_, i) => `Q ${-1400 + i * 100 + 50} ${-420 - 40 * rnd(i)} ${-1400 + (i + 1) * 100} -330`).join(' ')} L 1600 0 L -1400 0 Z`}
      fill={GRASS_DK} stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={0.55} />
    {/* ground */}
    <path d="M -1400 0 Q -700 -12 0 0 T 1600 0 L 1600 1400 L -1400 1400 Z" fill={SOIL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 60}, (_, i) => { const x = -1400 + i * 50 + 20 * rnd(i); return <ellipse key={i} cx={x} cy={30 + 160 * rnd(i * 3.1)} rx={6 + 5 * rnd(i * 1.3)} ry={4 + 3 * rnd(i * 2.2)} fill={SOIL_DK} />; })}
    {/* grass tufts along the ground line */}
    {Array.from({length: 40}, (_, i) => {
      const x = -1380 + i * 75 + 30 * rnd(i * 4.4), h = 26 + 22 * rnd(i * 5.1), sw = 4 * Math.sin(t * 2 + i);
      return <path key={i} d={`M ${x - 12} 4 L ${x - 8 + sw} ${-h} L ${x} 2 L ${x + 6 + sw} ${-h * 1.2} L ${x + 10} 2 L ${x + 16 + sw} ${-h * 0.8} L ${x + 20} 4 Z`}
        fill={GRASS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    })}
  </W>
);
const Stump: React.FC<{x: number; top: number}> = ({x, top}) => (
  <W>
    <path d={`M ${x - 72} 6 L ${x - 58} ${top + 14} L ${x + 58} ${top + 14} L ${x + 74} 6 Q ${x + 30} 18 ${x} 8 Q ${x - 34} 18 ${x - 72} 6 Z`} fill={STUMP} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-30, 4, 34].map((dx, i) => <path key={i} d={`M ${x + dx} ${top + 30} L ${x + dx + 4 * (i - 1)} -10`} stroke={STUMP_DK} strokeWidth={5} strokeLinecap="round" />)}
    <ellipse cx={x} cy={top + 14} rx={60} ry={18} fill={RING} stroke={INK} strokeWidth={7} />
    <ellipse cx={x} cy={top + 14} rx={34} ry={9} fill="none" stroke={STUMP_DK} strokeWidth={3.5} />
    <ellipse cx={x} cy={top + 14} rx={14} ry={4} fill="none" stroke={STUMP_DK} strokeWidth={3} />
  </W>
);
/** a tin bucket of ice water (front part drawn over his legs) */
const BucketBack: React.FC<{x: number}> = ({x}) => (
  <W><ellipse cx={x} cy={-150} rx={92} ry={22} fill="#BFE6F7" stroke={INK} strokeWidth={6} /></W>
);
const BucketFront: React.FC<{x: number; t: number}> = ({x, t}) => (
  <W>
    {[[-40, -152], [30, -156], [-6, -146]].map(([dx, dy], i) => <rect key={i} x={x + dx - 15} y={dy - 15 + 3 * Math.sin(t * 3 + i)} width={30} height={26} rx={5} fill="#F2FBFF" stroke={INK} strokeWidth={4} transform={`rotate(${15 * (i - 1)} ${x + dx} ${dy})`} />)}
    <path d={`M ${x - 92} -150 L ${x - 76} 4 Q ${x} 18 ${x + 76} 4 L ${x + 92} -150 Q ${x} -126 ${x - 92} -150 Z`} fill="#AEB8C4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-100, -50].map((y) => <path key={y} d={`M ${x - 88 + (y + 150) * 0.1} ${y} Q ${x} ${y + 22} ${x + 88 - (y + 150) * 0.1} ${y}`} stroke="#7E8A98" strokeWidth={6} fill="none" />)}
    <path d={`M ${x - 60} -120 L ${x - 50} -20`} stroke="#E6EDF4" strokeWidth={9} strokeLinecap="round" />
  </W>
);

// ====================================================================================================================
// the jet: a pulsing boiling spray (puffs racing along it) + steam curling off it
// ====================================================================================================================
const Jet: React.FC<{S: P2; a: number; len: number; k: number; t: number; w?: number}> = ({S, a, len, k, t, w = 40}) => {
  if (k < 0.01) return null;
  const L = len * clamp(k * 1.6);
  const puffs = Array.from({length: 9}, (_, i) => {
    const u = (t * 4.2 + i / 9) % 1;
    if (u * len > L) return null;
    const r = (6 + w * 0.45 * u) * (0.85 + 0.25 * Math.sin(i * 2.1 + t * 30));
    return <circle key={i} cx={u * len} cy={(w * 0.18) * Math.sin(i * 1.7 + t * 22) * u} r={r} fill={i % 3 ? '#FFFFFF' : HOT} stroke={INK} strokeWidth={4} />;
  });
  const steam = Array.from({length: 5}, (_, i) => {
    const u = (t * 0.9 + i / 5) % 1, x0 = (0.25 + 0.7 * rnd(i * 3.3)) * L;
    return <path key={i} d={`M ${x0} ${-w * 0.4 - u * 70} q 12 -12 0 -24 t 0 -24`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={(1 - u) * 0.9} />;
  });
  return (
    <g transform={`translate(${P(S)}) rotate(${a.toFixed(2)})`}>
      <path d={`M 0 -6 L ${L} ${-w * 0.5} Q ${L + w * 0.35} 0 ${L} ${w * 0.5} L 0 6 Z`} fill={HOT} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.95} />
      <path d={`M 4 0 L ${L * 0.9} 0`} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="18 22" strokeDashoffset={-t * 600} strokeLinecap="round" />
      {puffs}
      <g transform={`rotate(${-a.toFixed(2)})`}>{steam}</g>
    </g>
  );
};
/** steam puffs pouring up from a point (behind him) */
const SteamPour: React.FC<{x: number; y: number; k: number; t: number; spread?: number}> = ({x, y, k, t, spread = 60}) => k > 0.01 ? (
  <g>{Array.from({length: 8}, (_, i) => {
    const u = (t * 1.3 + i / 8) % 1, sd = i % 2 ? 1 : -1;
    const px = x + sd * (spread * 0.5 + spread * u * 0.6) + 10 * Math.sin(t * 5 + i), py = y - u * 190;
    return <circle key={i} cx={px} cy={py} r={(14 + 30 * u) * k} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={(1 - u * u) * k} />;
  })}</g>
) : null;

// ====================================================================================================================
// the bombardier beetle (side view, facing right when dir = 1; feet at y = 0): orange head + legs, blue shell with yellow spots,
// a swivelling abdomen tip at the back (aim: 0 = straight back, 1 = swung under the body to fire forward)
// ====================================================================================================================
type BMood = 'smug' | 'laugh' | 'shock' | 'dizzy';
type BeeS = {x: number; y: number; s: number; dir: number; mood: BMood; aim: number; jet: number; walk?: number; rot?: number};
const TIP_BASE: P2 = [-104, -52];
const tipAngle = (aim: number) => 180 - 168 * aim;          // local degrees: 180 = pointing back
const beeTipWorld = (b: BeeS): {p: P2; a: number} => {
  const a = tipAngle(b.aim), ar = (a * Math.PI) / 180;
  const loc: P2 = [TIP_BASE[0] + Math.cos(ar) * 26, TIP_BASE[1] + Math.sin(ar) * 26];
  const r = ((b.rot ?? 0) * Math.PI) / 180;
  const lx = loc[0] * b.dir, ly = loc[1];
  const wx = lx * Math.cos(r) - ly * Math.sin(r), wy = lx * Math.sin(r) + ly * Math.cos(r);
  const wa = b.dir > 0 ? a + (b.rot ?? 0) : 180 - a + (b.rot ?? 0);
  return {p: [b.x + wx * b.s, b.y + wy * b.s], a: wa};
};
const BLeg: React.FC<{A: P2; F: P2; far?: boolean}> = ({A, F, far}) => {
  const K = ik(A, F, 40, 44, 1);
  return <g>
    <path d={`M ${P(A)} L ${P(K)} L ${P(F)}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M ${P(A)} L ${P(K)} L ${P(F)}`} stroke={far ? ORANGE_DK : ORANGE} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>;
};
const BeeEyes: React.FC<{mood: BMood; t: number; x: number; y: number}> = ({mood, t, x, y}) => {
  if (mood === 'laugh') return <g>
    {[-11, 11].map((dx) => <path key={dx} d={`M ${x + dx - 8} ${y + 2} Q ${x + dx} ${y - 8} ${x + dx + 8} ${y + 2}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    <path d={`M ${x - 10} ${y + 14} Q ${x + 2} ${y + 30 + 3 * Math.sin(t * 30)} ${x + 14} ${y + 13} Z`} fill="#5A2328" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>;
  if (mood === 'dizzy') return <g>
    {[-11, 11].map((dx) => <path key={dx} d={`M ${x + dx - 7} ${y - 7} L ${x + dx + 7} ${y + 7} M ${x + dx - 7} ${y + 7} L ${x + dx + 7} ${y - 7}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />)}
  </g>;
  const lid = mood === 'smug';
  return <g>
    {[-11, 11].map((dx) => <g key={dx}>
      <ellipse cx={x + dx} cy={y} rx={mood === 'shock' ? 11 : 9.5} ry={mood === 'shock' ? 13 : 11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <circle cx={x + dx + 2} cy={y + 1} r={mood === 'shock' ? 3.5 : 4.6} fill={INK} />
      {lid ? <path d={`M ${x + dx - 10.5} ${y - 1} A 10.5 12 0 0 1 ${x + dx + 10.5} ${y - 1} Z`} fill={ORANGE} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
    </g>)}
    {mood === 'shock' ? <ellipse cx={x + 2} cy={y + 22} rx={6} ry={8} fill="#5A2328" stroke={INK} strokeWidth={3} />
      : <path d={`M ${x - 10} ${y + 18} Q ${x + 2} ${y + 26} ${x + 13} ${y + 14}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
  </g>;
};
const Beetle: React.FC<{t: number; b: BeeS}> = ({t, b}) => {
  const ph = b.walk ?? 0, moving = b.walk !== undefined;
  const foot = (bx: number, off: number): P2 => {
    if (!moving) return [bx, 0];
    const u = ((ph + off) % 1 + 1) % 1;
    if (u < 0.5) return [bx + 36 * (0.5 - 2 * u), 0];
    const v = (u - 0.5) * 2; return [bx + 36 * (-0.5 + v), -14 * Math.sin(Math.PI * v)];
  };
  const a = tipAngle(b.aim);
  return (
    <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.rot ?? 0).toFixed(2)}) scale(${(b.s * b.dir).toFixed(4)} ${b.s.toFixed(4)})`}>
      <BLeg A={[62, -50]} F={foot(110, 0.5)} far /><BLeg A={[14, -46]} F={foot(26, 0)} far /><BLeg A={[-36, -48]} F={foot(-70, 0.5)} far />
      {/* the swivelling abdomen tip (the nozzle) */}
      <g transform={`translate(${P(TIP_BASE)}) rotate(${a})`}>
        <path d="M -6 -14 L 28 -9 L 30 9 L -6 14 Z" fill={ORANGE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={30} cy={0} rx={5} ry={9} fill={INK} />
      </g>
      {/* shell */}
      <ellipse cx={-22} cy={-74} rx={92} ry={52} fill={SHELL} stroke={INK} strokeWidth={7} />
      <path d="M -112 -72 Q -30 -78 68 -76" stroke={INK} strokeWidth={4} fill="none" />
      {[[-62, -94], [8, -96], [-30, -52]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={17} ry={11} fill={SPOT} stroke={INK} strokeWidth={4} />)}
      <path d="M -88 -100 Q -40 -128 20 -122" stroke={SHELL_HI} strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* pronotum + head */}
      <ellipse cx={74} cy={-72} rx={32} ry={30} fill={ORANGE} stroke={INK} strokeWidth={7} />
      <path d={`M 128 -82 Q 160 -126 ${176 + 4 * Math.sin(t * 6)} -150 M 120 -86 Q 140 -136 ${146 + 4 * Math.sin(t * 7 + 1)} -162`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={116} cy={-64} rx={30} ry={26} fill={ORANGE} stroke={INK} strokeWidth={6} />
      <path d="M 140 -52 l 12 6 M 140 -46 l 10 10" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <BeeEyes mood={b.mood} t={t} x={118} y={-70} />
      <BLeg A={[66, -46]} F={foot(122, 0)} /><BLeg A={[18, -42]} F={foot(36, 0.5)} /><BLeg A={[-34, -44]} F={foot(-78, 0)} />
    </g>
  );
};
/** a little ant (side view, facing left when dir = -1) */
const Ant: React.FC<{x: number; y: number; dir: number; t: number; rot?: number; walk: boolean}> = ({x, y, dir, t, rot = 0, walk}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${dir} 1)`}>
    {[-14, 0, 14].map((dx, i) => <path key={i} d={`M ${dx} -10 L ${dx + 8 + (walk ? 6 * Math.sin(t * 25 + i * 2) : 0)} 0`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
    <ellipse cx={-22} cy={-14} rx={14} ry={11} fill={INK} /><ellipse cx={0} cy={-14} rx={9} ry={7} fill={INK} /><circle cx={18} cy={-18} r={10} fill={INK} />
    <path d="M 24 -26 q 8 -12 16 -10" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <circle cx={21} cy={-20} r={3} fill="#FFFFFF" />
  </g>
);

// ====================================================================================================================
// the toad (side view, facing right when dir = 1; feet at y = 0)
// ====================================================================================================================
type TMood = 'smug' | 'ouch' | 'shock' | 'sick' | 'happy';
type ToadS = {x: number; s: number; dir: number; mood: TMood; open: number; puff: number; flash: number; lean: number; tongue?: {to: P2; e: number; bug: boolean}; green?: number};
const toadMouth = (d: ToadS): P2 => [d.x + 92 * d.s * d.dir, -66 * d.s];
const Toad: React.FC<{t: number; d: ToadS}> = ({t, d}) => {
  const body = d.green ? `rgb(${Math.round(lerp(167, 140, d.green))},${Math.round(lerp(166, 190, d.green))},${Math.round(lerp(83, 90, d.green))})` : TOAD;
  const open = d.open, pf = d.puff;
  const eye = (cx: number) => {
    if (d.mood === 'ouch') return <g><ellipse cx={cx} cy={-114} rx={19} ry={17} fill={body} stroke={INK} strokeWidth={6} />
      <path d={`M ${cx - 10} -122 L ${cx + 4} -114 L ${cx - 10} -106`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
    if (d.mood === 'sick') return <g><ellipse cx={cx} cy={-114} rx={19} ry={17} fill={body} stroke={INK} strokeWidth={6} />
      <circle cx={cx} cy={-114} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
      <path d={`M ${cx} -114 m -6 0 a 6 6 0 1 1 6 6 a 3 3 0 1 1 -3 -3`} stroke={INK} strokeWidth={3} fill="none" transform={`rotate(${t * 400} ${cx} -114)`} /></g>;
    const shock = d.mood === 'shock';
    return <g>
      <ellipse cx={cx} cy={-114} rx={shock ? 22 : 19} ry={shock ? 21 : 17} fill={body} stroke={INK} strokeWidth={6} />
      <circle cx={cx} cy={-115} r={shock ? 15 : 12} fill="#FFE27A" stroke={INK} strokeWidth={3.5} />
      <ellipse cx={cx + 2} cy={-115} rx={shock ? 4 : 8} ry={shock ? 4 : 4.5} fill={INK} />
      {d.mood === 'smug' ? <path d={`M ${cx - 13} -114 A 13 13 0 0 1 ${cx + 13} -114 Z`} fill={body} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      {d.mood === 'happy' ? <path d={`M ${cx - 12} -110 Q ${cx} -126 ${cx + 12} -110`} stroke={INK} strokeWidth={5} fill={body} /> : null}
    </g>;
  };
  return (
    <g transform={`translate(${d.x.toFixed(1)} 0) scale(${(d.s * d.dir).toFixed(4)} ${d.s.toFixed(4)}) rotate(${d.lean.toFixed(2)} 0 0)`}>
      {/* back leg folded */}
      <path d="M -80 -8 Q -112 -40 -70 -58 Q -30 -40 -36 -2 Z" fill={TOAD_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -60 0 L -10 0 L -16 -14 L -58 -12 Z" fill={TOAD_DK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* body */}
      <path d={`M -96 -30 C -100 -88 -40 -116 20 -112 C 70 -110 104 -86 102 -62 C 100 ${-44 + 20 * open} 76 ${-24 + 10 * pf} 40 -12 C 10 -2 -40 -2 -70 -8 C -90 -12 -96 -20 -96 -30 Z`}
        fill={body} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* belly / throat (puffs up) */}
      <path d={`M 8 -14 C 40 ${-18 + 28 * pf} ${86 + 10 * pf} ${-34 + 24 * pf} ${98} -58 C 70 -40 40 -30 8 -14 Z`} fill={TOAD_BELLY} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {d.flash > 0.01 ? <circle cx={-10} cy={-56} r={40 + 30 * d.flash} fill={GOLD} stroke={INK} strokeWidth={5} opacity={d.flash} /> : null}
      {/* warts */}
      {[[-60, -70], [-30, -92], [-70, -40], [0, -96], [-40, -56], [30, -98], [-10, -74]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7 + 3 * rnd(i)} fill={TOAD_DK} />)}
      {/* mouth */}
      {open > 0.05 ? <path d={`M 102 -64 L 10 -70 L 98 ${-64 + 46 * open} Z`} fill="#8E2F3A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        : <path d="M 102 -64 Q 60 -54 12 -72" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {pf > 0.05 ? [0, 1].map((i) => <ellipse key={i} cx={70 - i * 30} cy={-80} rx={12 * pf} ry={9 * pf} fill="#F2A7A7" opacity={0.6} />) : null}
      {/* front leg */}
      <path d="M 50 -24 Q 58 -8 70 0 L 52 0 Q 40 -10 36 -22 Z" fill={body} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {eye(48)}
      {d.mood === 'sick' ? <path d={`M 104 -60 q 10 ${10 + 4 * Math.sin(t * 10)} 2 22`} stroke="#A8E06A" strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};
/** the toad's tongue, in world space, from its mouth to a target (and the beetle on the tip when it carries one) */
const Tongue: React.FC<{from: P2; to: P2; e: number}> = ({from, to, e}) => {
  if (e < 0.01) return null;
  const end = lp2(from, to, e);
  const mid: P2 = [(from[0] + end[0]) / 2, Math.min(from[1], end[1]) - 70 * e];
  return <g>
    <path d={`M ${P(from)} Q ${P(mid)} ${P(end)}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M ${P(from)} Q ${P(mid)} ${P(end)}`} stroke="#F07A8C" strokeWidth={12} fill="none" strokeLinecap="round" />
    <circle cx={end[0]} cy={end[1]} r={14} fill="#F07A8C" stroke={INK} strokeWidth={5} />
  </g>;
};

// ====================================================================================================================
// panels / counters (screen space)
// ====================================================================================================================
const Thermo: React.FC<{s: number; v: number; t: number}> = ({s, v, t}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 190, top: 860, transform: `translate(-50%,-50%) rotate(4deg) scale(${s})`}}>
    <svg width={220} height={640} viewBox="-110 -330 220 640">
      <rect x={-40} y={-300} width={80} height={520} rx={40} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
      <rect x={-20} y={220 - 480 * (v / 100) - 20} width={40} height={480 * (v / 100) + 40} rx={18} fill={RED} />
      <circle cx={0} cy={250} r={62} fill={RED} stroke={INK} strokeWidth={9} />
      {[0, 25, 50, 75, 100].map((m) => <path key={m} d={`M 40 ${220 - 4.8 * m} L 64 ${220 - 4.8 * m}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
      {v > 97 ? Array.from({length: 4}, (_, i) => { const u = (t * 2 + i / 4) % 1; return <circle key={i} cx={-10 + 20 * Math.sin(i * 2)} cy={-280 - u * 40} r={6 + 6 * u} fill="#FFFFFF" stroke={INK} strokeWidth={3} opacity={1 - u} />; }) : null}
    </svg>
    <div style={{position: 'absolute', left: 110, top: -16, transform: 'translate(-50%,-50%)', background: '#fff', border: `8px solid ${INK}`, borderRadius: 22, padding: '4px 22px',
      fontFamily: FONT, fontWeight: 900, fontSize: 76, color: v > 97 ? RED : INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{Math.round(v)} °C</div>
  </div>
) : null;
/** X-ray of the beetle's rear end: reservoir -> valve -> armoured reaction chamber -> nozzle, pops leaving at the nozzle */
const BeetleXray: React.FC<{t: number; k: number; pops: number; armour: number}> = ({t, k, pops, armour}) => {
  if (k < 0.01) return null;
  const R = 350;
  const firing = pops > 0.01;
  const ph = (t * 8.3) % 1;                       // one visible pop every ~0.12 s (the counter says the real 500)
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="xclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 1000) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#xclip)">
            {/* the body outline (the back end of the beetle) */}
            <path d="M -420 -230 Q 120 -260 230 -60 Q 250 0 230 60 Q 120 260 -420 230 Z" fill="#22306A" stroke={XLINE} strokeWidth={6} opacity={0.9} />
            {[-150, -40, 70].map((x) => <path key={x} d={`M ${x} -226 Q ${x + 40} 0 ${x} 226`} stroke={XLINE} strokeWidth={3} fill="none" opacity={0.35} />)}
            {/* reservoir (the two chemicals) */}
            <ellipse cx={-170} cy={0} rx={110} ry={86} fill="#FFE27A" stroke={XLINE} strokeWidth={6} />
            {Array.from({length: 7}, (_, i) => <circle key={i} cx={-210 + 80 * rnd(i * 2.2)} cy={-40 + 80 * rnd(i * 3.7)} r={8 + 6 * rnd(i)} fill="#FFF6C8" opacity={0.8} />)}
            {/* valve */}
            <path d="M -60 -20 L -10 -20 L -10 20 L -60 20 Z" fill={XLINE} stroke={INK} strokeWidth={4} />
            <path d={`M -36 -20 L -36 ${-20 + 40 * (firing ? (ph < 0.3 ? 1 : 0) : 0)}`} stroke={RED} strokeWidth={8} />
            {/* reaction chamber with armoured walls */}
            <circle cx={80} cy={0} r={88} fill={firing && ph < 0.35 ? '#FF9E57' : '#B85C3C'} stroke={INK} strokeWidth={5} />
            <circle cx={80} cy={0} r={88} fill="none" stroke={armour > 0.01 ? GOLD : XLINE} strokeWidth={26 + 6 * armour * Math.sin(t * 14)} />
            {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2; return <rect key={i} x={80 + Math.cos(a) * 88 - 11} y={Math.sin(a) * 88 - 7} width={22} height={14} rx={3}
              fill={armour > 0.01 ? '#FFF1A8' : XLINE} stroke={INK} strokeWidth={3} transform={`rotate(${(a * 180) / Math.PI + 90} ${80 + Math.cos(a) * 88} ${Math.sin(a) * 88})`} />; })}
            {firing && ph < 0.35 ? <path d="M 80 -40 L 92 -10 L 122 -6 L 96 12 L 104 44 L 80 24 L 56 44 L 64 12 L 38 -6 L 68 -10 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} /> : null}
            {/* nozzle + the pops flying out */}
            <path d="M 166 -24 L 250 -16 L 250 16 L 166 24 Z" fill={XLINE} stroke={INK} strokeWidth={4} />
            {firing ? [0, 1, 2].map((j) => { const u = (ph + j / 3) % 1; return <circle key={j} cx={260 + u * 220} cy={0} r={14 + 26 * u} fill={HOT} stroke={INK} strokeWidth={4} opacity={1 - u * 0.6} />; }) : null}
          </g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 540, top: 1000 - 350 * k - 10, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff',
        border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>X-RAY: BEETLE</div>
    </div>
  );
};
const PopsCounter: React.FC<{s: number; v: number; bump: number}> = ({s, v, bump}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: 1510, transform: `translate(-50%,-50%) rotate(2deg) scale(${s * (1 + 0.12 * bump)})`, background: '#fff', border: `9px solid ${INK}`,
    borderRadius: 28, padding: '8px 36px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, color: INK, textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 110, lineHeight: 1, color: v >= 499.5 ? RED : INK}}>{Math.round(v)}</div>
    <div style={{fontSize: 42}}>POPS A SECOND</div>
  </div>
) : null;
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him?: GS; himJet?: number; sizzle?: number; glow?: number; bucket?: boolean; bee: BeeS; toad: ToadS; ant?: {x: number; y: number; rot: number; walk: boolean}};
/** the blasting stance: leaning forward (towards the beetle), grinning back over his shoulder at the toad, the jet out of his back end */
const stance = (t: number): GS => ({...G0, x: HIM_X, y: -84, rot: 12, mood: 'grin', look: [-0.9, 0.1], noMouth: false,
  hA: [-34, 22 + 3 * Math.sin(t * 9)], hB: [44, 18 + 3 * Math.sin(t * 9 + 1)], fA: [-44, 70], fB: [34, 70], sq: 0.12 * Math.sin(t * 26)});
const himJetFrom = (g: GS): P2 => [g.x - 40, g.y + 2];
const BEE_HOME: BeeS = {x: STUMP_X + 4, y: STUMP_TOP + 14, s: BEE_S, dir: -1, mood: 'smug', aim: 0, jet: 1};
const TOAD_HOME: ToadS = {x: TOAD_X, s: 0.85, dir: 1, mood: 'ouch', open: 0, puff: 0, flash: 0, lean: -8};
const JET_ON = (tau: number) => (tau >= 0 ? 1 : seg(tau, -0.32, -0.06));
const openState = (tau: number, tc: number): ST => {
  const g = stance(tc);
  const toad: ToadS = {...TOAD_HOME, lean: -8 - 3 * Math.sin(tc * 26)};
  if (tau < 0) {
    // G: he climbs out of the bucket, rubs his butt, grins and leans into the stance; the toad gets ready again
    const u = eio(seg(tau, -1.3, -0.55));
    const up: GS = {...G0, x: HIM_X, y: -84, rot: 0, mood: tau < -1.5 ? 'worry' : 'grin', look: tau < -1.5 ? [-0.6, 0.3] : [-0.9, 0.1],
      hA: [-52, 30 + 6 * Math.sin(tau * 14)], hB: [52, 30 + 6 * Math.sin(tau * 14 + 1)], fA: [-30, 70], fB: [30, 70]};
    const h = seg(tau, -2.25, -1.75);
    up.y = -84 - 60 * Math.sin(Math.PI * h);
    const mixed: GS = {...g, rot: lerp(0, 12, u), hA: lp2(up.hA, g.hA, u), hB: lp2(up.hB, g.hB, u), fA: lp2(up.fA, g.fA, u), fB: lp2(up.fB, g.fB, u), y: up.y,
      mood: u > 0.4 ? 'grin' : up.mood, look: u > 0.4 ? g.look : up.look, sq: u * g.sq};
    const k = JET_ON(tau);
    return {him: mixed, himJet: k, bee: BEE_HOME, toad: {...toad, mood: k > 0.2 ? 'ouch' : 'smug', lean: lerp(0, toad.lean, k)}};
  }
  return {him: g, himJet: 1, bee: BEE_HOME, toad};
};
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') { const tau = sh === 'G' ? t - TLAST : t; return openState(tau, sh === 'G' ? tau : t); }
  if (sh === 'B') {
    // the burn: steam pours out behind him, SIZZLE, he jumps holding his butt
    const BN = T.burn;
    const g = stance(t);
    const k = clamp(1 - seg(t, BN + 0.1, BN + 0.3));
    if (t > BN) {
      const j = seg(t, BN + 0.06, BN + 0.62);
      g.rot = lerp(12, -4, seg(t, BN, BN + 0.12));
      g.y = -84 - 110 * Math.sin(Math.PI * j);
      g.mood = t < BN + 0.4 ? 'pop' : 'oof'; g.look = [0, -0.3];
      g.hA = lp2(g.hA, [-62, -6], seg(t, BN, BN + 0.12)); g.hB = lp2(g.hB, [62, -6], seg(t, BN, BN + 0.12));
      g.fA = lp2(g.fA, [-50, 46], seg(t, BN, BN + 0.15) * (t < BN + 0.62 ? 1 : 0)); g.fB = lp2(g.fB, [50, 46], seg(t, BN, BN + 0.15) * (t < BN + 0.62 ? 1 : 0));
      g.sq = 0.5 * Math.exp(-(t - BN) * 5) * Math.sin((t - BN) * 40);
      g.tears = t > BN + 0.5 ? 0.6 : 0;
    } else { g.mood = 'grin'; }
    return {him: g, himJet: k, sizzle: seg(t, BN - 0.08, BN + 0.15), glow: seg(t, BN - 0.15, BN + 0.05), bee: BEE_HOME, toad: TOAD_HOME};
  }
  if (sh === 'C') {
    // the beetle close: it fires (thermometer), an ant walks up, the tip swivels forward, blast - the ant flips off
    const SW = T.back - 0.35, FIRE = T.back + 0.05;
    const aim = eio(seg(t, SW, SW + 0.3));
    const bee: BeeS = {...BEE_HOME, aim, jet: t < CUT_C + 1.5 ? 1 : (t > FIRE && t < FIRE + 0.5 ? 1 : 0), mood: t > FIRE + 0.4 ? 'laugh' : 'smug'};
    const flip = seg(t, FIRE + 0.08, FIRE + 0.6);
    const climb = seg(t, 5.7, 6.5), step = eio(seg(t, 6.5, 6.85));
    const ax = climb < 1 ? STUMP_X - 66 : lerp(STUMP_X - 70, STUMP_X - 92 + 30, step);
    const ay = climb < 1 ? lerp(-30, STUMP_TOP + 22, climb) : STUMP_TOP + 6;
    const ant = {x: ax - 220 * flip, y: ay - 160 * Math.sin(Math.PI * Math.min(1, flip * 1.2)) + 300 * seg(flip, 0.6, 1),
      rot: (climb < 1 ? -80 : lerp(-80, 0, seg(t, 6.5, 6.62))) - 720 * flip, walk: t < 6.85};
    return {bee, ant, toad: TOAD_HOME};
  }
  if (sh === 'D') return {bee: {...BEE_HOME, jet: t > T.fires ? 1 : 0}, toad: TOAD_HOME};
  // E / F: he sits in the bucket of ice water; F: the toad grabs the beetle, pops, throws it back up alive
  const sit: GS = {...G0, x: HIM_X, y: -168, rot: 0, mood: 'oof', look: [0.2, -0.2], hA: [-86, -10], hB: [86, -10], fA: [-58, 30], fB: [58, 30],
    sq: 0.06 * Math.sin(t * 6), tears: 0};
  if (sh === 'E') {
    const sink = seg(t, CUT_E, CUT_E + 0.35);
    sit.y = -168 - 120 * (1 - eout(sink));
    sit.mood = t < CUT_E + 0.5 ? 'pop' : 'oof';
    return {him: sit, bucket: true, bee: {...BEE_HOME, jet: 0, mood: t > 12.4 ? 'laugh' : 'smug'}, toad: {...TOAD_HOME, mood: 'smug', lean: 0}};
  }
  const GRAB = 13.55, BACK = GRAB + 0.28, BLEH = T.up, LAND = BLEH + 0.55;
  const e = t < GRAB ? 0 : t < BACK ? seg(t, GRAB, GRAB + 0.14) : 1 - seg(t, BACK, BACK + 0.22);
  const beeOnStump = t < GRAB + 0.14 || t > LAND;
  const mouth = toadMouth({...TOAD_HOME});
  const popsOn = t > 14.25 && t < BLEH - 0.05;
  const popPh = popsOn ? ((t - 14.25) * 6) % 1 : 1;
  const toad: ToadS = {x: TOAD_X, s: 0.85, dir: 1, lean: popsOn ? 6 * Math.sin(t * 40) : 0,
    mood: t < GRAB + 0.4 ? 'smug' : t < 14.25 ? 'happy' : t < BLEH ? 'shock' : t < LAND + 0.3 ? 'sick' : 'shock',
    open: t > GRAB - 0.08 && t < BACK + 0.25 ? 1 : (t > BLEH - 0.05 && t < BLEH + 0.4 ? 1 : 0), puff: popsOn ? 0.6 + 0.4 * (1 - popPh) : (t > BACK + 0.2 && t < 14.25 ? 0.4 : 0),
    flash: popsOn ? clamp(1 - popPh * 2.5) : 0, green: seg(t, 14.6, BLEH) * (1 - seg(t, LAND + 0.4, LAND + 0.9)),
    tongue: {to: [STUMP_X - 10, STUMP_TOP - 6], e, bug: !beeOnStump}};
  let bee: BeeS = {...BEE_HOME, jet: 0, mood: t > LAND + 0.1 ? 'smug' : 'shock'};
  if (!beeOnStump) {
    if (t < BLEH) {
      const tipP = lp2(mouth, [STUMP_X - 10, STUMP_TOP - 6], e);
      bee = {...bee, x: tipP[0], y: tipP[1] + 30, mood: 'shock', rot: 20, s: BEE_S * (t > BACK + 0.22 ? 0 : 1)};
    } else {
      const u = seg(t, BLEH, LAND);
      const x = lerp(mouth[0], BEE_HOME.x, u), y = lerp(mouth[1], BEE_HOME.y, u) - 260 * Math.sin(Math.PI * u);
      bee = {...bee, x, y, rot: 720 * u, mood: 'dizzy'};
    }
  }
  sit.mood = t < 14.25 ? 'worry' : t < BLEH + 0.4 ? 'shock' : 'grin';
  sit.look = t < BLEH ? [-0.8, -0.2] : [0.7 * seg(t, BLEH, LAND) - 0.3, -0.5];
  return {him: sit, bucket: true, bee, toad};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 0, y: -232, k: 2.4};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: 0, y: -230, k: 2.1}, {t: TLAST - 0.35, x: 0, y: -232, k: 2.4}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: -6, y: -236, k: 2.55},                                                     // A: frame 0
    {t: CUT_B, x: HIM_X - 20, y: -212, k: 3.7}, {t: T.burn, x: HIM_X - 20, y: -220, k: 3.9},               // B: his face + the steam
    {t: T.burn + 0.3, x: HIM_X - 10, y: -290, k: 3.3}, {t: CUT_C - 0.001, x: HIM_X - 10, y: -300, k: 3.2},
    {t: CUT_C, x: STUMP_X - 60, y: -280, k: 3.3}, {t: 6.6, x: STUMP_X - 40, y: -270, k: 3.5},              // C: the beetle on the stump
    {t: T.back + 0.6, x: STUMP_X - 70, y: -260, k: 3.0}, {t: CUT_D - 0.001, x: STUMP_X - 70, y: -260, k: 3.0},
    {t: CUT_D, x: STUMP_X, y: -260, k: 3.5}, {t: CUT_E - 0.001, x: STUMP_X, y: -250, k: 3.7},               // D: behind the X-ray
    {t: CUT_E, x: HIM_X, y: -220, k: 2.9}, {t: CUT_F - 0.001, x: HIM_X, y: -215, k: 3.1},                   // E: the bucket
    {t: CUT_F, x: -30, y: -210, k: 2.15}, {t: 14.3, x: -60, y: -200, k: 2.35},                             // F: toad + beetle (+ him)
    {t: T.up, x: -40, y: -220, k: 2.2}, {t: CUT_G - 0.001, x: 10, y: -230, k: 2.25},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const BombScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> =
  ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'G' ? t - TLAST : t;
  const tc = sh === 'G' ? tau : t;          // idle clock: the last shot runs on the opening clock so it lands on frame 0 exactly
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, T.burn, 14, 7) + hit(t, T.back + 0.05, 5, 8) + hit(t, T.up, 9, 7) + hit(t, 13.82, 4, 8);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const jf = g ? himJetFrom(g) : ([0, 0] as P2);
  const bt = beeTipWorld(S.bee);
  const tm = toadMouth(S.toad);
  const sk = {
    blast: popIn(tau, 0.25, 0.22) * inS(tau, 0.25, 2.2),
    sizzle: popIn(t, T.burn, 0.2) * inS(t, T.burn, CUT_C),
    ouch: popIn(t, T.butt, 0.2) * inS(t, T.butt, CUT_C),
    boiling: popIn(t, T.boiling2, 0.22) * inS(t, T.boiling2, CUT_D),
    backEnd: popIn(t, T.back, 0.22) * inS(t, T.back, CUT_D),
    armour: popIn(t, T.armoured, 0.22) * inS(t, T.armoured, CUT_E),
    noArmour: popIn(t, T.no, 0.22) * inS(t, T.no, CUT_F),
    gulp: pulse(t, 13.84, 0.55),
    popPop: popIn(t, 14.35, 0.2) * inS(t, 14.35, T.up),
    bleh: popIn(t, T.up, 0.2) * inS(t, T.up, 16.1),
    alive: popIn(t, T.alive, 0.22) * inS(t, T.alive, CUT_G),
    oneMore: popIn(tau, -1.25, 0.22) * inS(tau, -1.25, -0.45),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FBF7EC'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Garden t={tc} /><Stump x={STUMP_X} top={STUMP_TOP} /></Layer>
      <Layer cam={cam} z={1000}>
        <W><Toad t={tc} d={S.toad} /></W>
        {S.bucket ? <BucketBack x={HIM_X} /> : null}
        {/* the red-hot glow behind his hips (B) */}
        {g && (S.glow ?? 0) > 0.01 ? <W><ellipse cx={g.x - 4} cy={g.y + 6} rx={62 * (S.glow ?? 0)} ry={40 * (S.glow ?? 0)} fill={RED} stroke={INK} strokeWidth={5} opacity={0.9} /></W> : null}
        {g ? <Guy t={tc} g={g} /> : null}
        {S.bucket ? <BucketFront x={HIM_X} t={tc} /> : null}
        <W><Beetle t={tc} b={S.bee} /></W>
        {S.ant ? <W><Ant x={S.ant.x} y={S.ant.y} dir={1} t={t} rot={S.ant.rot} walk={S.ant.walk} /></W> : null}
        {S.toad.tongue ? <W><Tongue from={tm} to={S.toad.tongue.to} e={S.toad.tongue.e} /></W> : null}
      </Layer>
      {/* jets and steam: flat, see-through layer */}
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {g ? <Jet S={jf} a={174} len={118} k={S.himJet ?? 0} t={tc} w={58} /> : null}
          <Jet S={bt.p} a={bt.a + (sh === 'C' && S.bee.aim > 0.5 ? 0 : 8)} len={sh === 'C' ? 150 : 230} k={S.bee.jet} t={tc + 0.37} w={30} />
          {g && (S.sizzle ?? 0) > 0.01 ? <SteamPour x={g.x} y={g.y + 10} k={S.sizzle ?? 0} t={t} spread={110} /> : null}
          {S.bucket && g ? <SteamPour x={g.x} y={-160} k={sh === 'E' ? popIn(t, CUT_E + 0.1, 0.3) : 0.6} t={t} spread={120} /> : null}
          {sh === 'F' && t > 14.25 && t < T.up ? <SteamPour x={TOAD_X + 60} y={-90} k={0.7} t={t} spread={40} /> : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'G' ? <>
          <Txt x={-120} y={-205} s={sk.blast} text="BLAST" size={58} rot={-7} fill={GOLD} />
          <Txt x={0} y={-430} s={sk.oneMore} text="ONE MORE" size={50} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <>
          <Txt x={HIM_X - 80} y={-330} s={sk.sizzle} text="SIZZLE" size={40} rot={-8} fill={RED} />
          <Txt x={HIM_X + 70} y={-410} s={sk.ouch} text="OUCH" size={44} rot={7} fill={GOLD} />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={STUMP_X - 30} y={STUMP_TOP - 125} s={sk.backEnd} text="BACK END" size={34} rot={6} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <Txt x={HIM_X} y={-390} s={sk.noArmour} text="NO ARMOUR" size={44} rot={-5} fill={RED} /> : null}
        {sh === 'F' ? <>
          <Txt x={TOAD_X + 40} y={-230} s={sk.gulp} text="GULP" size={54} rot={-6} fill={GOLD} />
          <Txt x={TOAD_X + 110} y={-250} s={sk.popPop} text="POP POP" size={50} rot={5} fill="#FFFFFF" />
          <Txt x={TOAD_X + 60} y={-240} s={sk.bleh} text="BLEH" size={60} rot={-6} fill="#A8E06A" />
          <Txt x={STUMP_X - 20} y={STUMP_TOP - 130} s={sk.alive} text="ALIVE" size={56} rot={6} fill={GOLD} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <>
          <Thermo s={popIn(t, CUT_C + 0.1, 0.25)} v={100 * eio(seg(t, T.hot - 0.1, T.boiling2))} t={t} />
          <BigWord text="BOILING" top={1500} s={sk.boiling * (1 - sk.backEnd)} color={RED} />
        </> : null}
        {sh === 'D' ? <>
          <BeetleXray t={t} k={popIn(t, CUT_D, 0.3)} pops={t > T.fires ? 1 : 0} armour={seg(t, T.armoured, T.armoured + 0.2)} />
          <PopsCounter s={popIn(t, T.five - 0.25, 0.22)} v={500 * eio(seg(t, T.five, T.pops))} bump={hit(t, T.pops, 1, 8)} />
          <BigWord text="ARMOUR" top={1730} s={sk.armour} color={GOLD} size={96} rot={3} />
        </> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could blast like a bombardier beetle??" handle="@boom_doodle" likes="2.4K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={14.75} until={CUT_G - 0.08} text="Would you risk the first shot?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const bombCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the blast - a hard crack + popping train + steam; the beetle's smaller blast; the toad croaks
    {f: 'blast.wav', at: 0, db: -5}, {f: 'whoosh.wav', at: 0, db: -18}, {f: 'blast.wav', at: 1.1, db: -14}, {f: 'blast_short.wav', at: 0.7, db: -22},
    {f: 'frog_croak.wav', at: 0.55, db: -24, to: 0.5}, {f: 'blast_short.wav', at: 2.0, db: -20},
    // B: the burn - kettle whistle, SIZZLE + zap, the jump (boing), the landing
    {f: 'blast_short.wav', at: CUT_B, db: -16}, {f: 'kettle.wav', at: T.burn - 0.2, db: -16, to: 1.1}, {f: 'zap.wav', at: T.burn, db: -8}, {f: 'sizzle.wav', at: T.burn, db: -10, to: 0.95},
    {f: 'boing.wav', at: T.burn + 0.1, db: -14}, {f: 'thud.wav', at: T.burn + 0.64, db: -16}, {f: 'gasp.wav', at: T.butt, db: -20},
    // C: the thermometer climbs to boiling, the ant gets blasted
    {f: 'page_flip.wav', at: CUT_C - 0.3, db: -24}, ...ticks(T.hot - 0.1, T.boiling2, 8), {f: 'kettle.wav', at: T.boiling2, db: -20, to: 0.9}, {f: 'ding.mp3', at: T.boiling2 + 0.02, db: -22},
    {f: 'squeak.wav', at: 6.5, db: -26}, {f: 'whoosh.wav', at: T.back - 0.35, db: -24}, {f: 'blast_short.wav', at: T.back + 0.05, db: -10}, {f: 'squeak.wav', at: T.back + 0.12, db: -18},
    {f: 'crowd_laugh.wav', at: T.back + 0.35, db: -28, to: 0.7},
    // D: the X-ray - scanner, the popping, the counter, the armour clack
    {f: 'scanner.wav', at: CUT_D, db: -22}, ...Array.from({length: 22}, (_, i) => ({f: 'pop.wav', at: T.fires + i * 0.12, db: -27})),
    ...ticks(T.five, T.pops, 9), {f: 'ding.mp3', at: T.pops + 0.02, db: -20}, {f: 'clack.wav', at: T.armoured, db: -14},
    // E: into the ice bucket - splash + steam hiss
    {f: 'splash.wav', at: CUT_E + 0.02, db: -12}, {f: 'hiss.wav', at: CUT_E + 0.1, db: -16, to: 1.1}, {f: 'pfft.wav', at: 12.6, db: -22},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: the tongue, the gulp, pops inside the toad, BLEH, the beetle lands, a laugh
    {f: 'zip.wav', at: 13.5, db: -16}, {f: 'gulp.wav', at: 13.82, db: -10},
    ...[14.3, 14.47, 14.64, 14.8, 14.97, 15.14, 15.3].map((a, i) => ({f: 'pop.wav', at: a, db: i % 2 ? -18 : -14})), {f: 'frog_croak.wav', at: 14.4, db: -22, to: 0.6},
    {f: 'burp.wav', at: T.up - 0.02, db: -8}, {f: 'whoosh.wav', at: T.up + 0.05, db: -18}, {f: 'thud.wav', at: T.up + 0.55, db: -18}, {f: 'crowd_laugh.wav', at: T.up + 0.6, db: -22, to: 1.1},
    // G: he climbs out (splash), steps, leans in; frame 0's blast is the next loop's first sound
    {f: 'page_flip.wav', at: CUT_G - 0.3, db: -24}, {f: 'splash.wav', at: CUT_G + 0.05, db: -20}, {f: 'thud.wav', at: CUT_G + 0.5, db: -24},
    {f: 'step.wav', at: 17.6, db: -26}, {f: 'fwoop.wav', at: TLAST - 0.32, db: -20},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const BombFx: React.FC = () => <SoundLayer cues={bombCues()} />;
export const BombVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<BombScene t={0} uid="s" />}>
        <BombScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="bomb/vo/tight.mp3" voiceAt={0.1} cues={bombCues()} />
    </AbsoluteFill>
  );
};
export const BombWide: React.FC = () => <WideFit.Provider value={0.72}><BombVideo /></WideFit.Provider>;
void eout; void lerp;
