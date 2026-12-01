// "What if you had a killer whale's teeth?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: underwater, he holds a great white by the tail and his orca teeth are clamped on the tip of its tail (CHOMP), the shark
// thrashes (shocked) beside a smug orca. 0.95 the bite tears off, the shark darts away with a bite out of its tail; he chews.
// 2.62 close-up: he chews the chunk, his pointy teeth grind down to stumps (GRIND), 4.32 TO THE GUMS (pulp showing), tears.
// 5.12 wide: the orcas hunt - two passes through a school of little sharks, SHARKS EATEN 0 -> 16, IN 2 HUNTS.
// 8.62 the great white is back: ZOOM: SHARK SKIN - rows of denticles, TINY TEETH. 10.86 comedy hit: he sands a sunken plank
// with the shark (SANDPAPER), the plank comes out shiny, the shark dizzy. 12.28 the orca laughs at him - its own teeth are worn
// flat; X-RAY: ORCA TEETH (YOUNG vs SHARK EATER, FLAT). 14.72 both glum with stumps: 1 SET, FOR LIFE. 16.48 a giant clam on the
// sea floor: a spare set of wind-up chattering teeth; he pops them in (CLICK), grins, the great white swims back in and he lunges
// = the loop push into frame 0. Comment bubble opener, CTA, CommentAsk (no either/or ending).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, HEAD_R, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd, camAt, Key,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, HIPY, P2, P, add, lp2, rot2, inS, pulse, Txt, Card, Big, smoothD, lidPath, headTf, headPt, GOLD, RED, XNAVY,
  ik, ctrl, Tube, Hand, angOf, sub, SA, SB, ARM} from './rig';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, the rest at 1.12; refined with scripts/refine_words.py).
// Last word ends 18.28 s; + 0.86 s for the loop push.
export const DURATION = 19.14;
export const T = {
  get: 0.12, killer: 0.43, teeth: 1.01, and: 1.47, eat: 1.86, great: 2.11, white: 2.39, shark: 2.54,
  grind: 3.28, teeth2: 3.74, down: 3.97, gums: 4.32,
  in: 5.33, two: 5.55, hunts: 5.70, orcas: 6.44, ate: 6.80, sixteen: 7.09, sharks: 7.69,
  but: 8.77, skin: 9.16, covered: 9.67, tiny: 9.99, teeth3: 10.38, like: 10.93, sandpaper: 11.15,
  sharkEating: 12.37, orcas2: 12.84, wear: 13.28, flat: 13.84,
  and2: 14.81, only: 15.11, one: 15.43, set: 15.55,
  so: 16.57, now: 17.09, keeps: 17.36, spare: 17.63, set2: 17.86,
  cta: 12.45,
};
const PUSH_T = DURATION - LOOP_DUR;
const S2 = 2.62, S3 = 5.12, S4 = 8.62, S4B = 10.86, S5 = 12.28, S6 = 14.72, S7 = 16.48;
const TEAR = 0.95;                                   // the bite tears off the shark's tail
const GR0 = 3.22, GR1 = 4.36, SPIT = 4.42;           // teeth grind down; the chunk is spat out
const H1A = 5.36, H1B = 6.56, H2A = 6.62, H2B = 7.78; // the two hunts (orca passes)
const STROKES = [11.0, 11.3, 11.6, 11.9];            // sanding strokes (the plank is smooth at the last)
const SHINE = 12.06;
const LAUGH = 12.36, OOPS = 13.12, XR = 13.0;
const CLAM0 = 16.78, CHAT0 = 16.98, GRAB = 17.46, POPIN = 17.86, GRIN = 17.98, SHARK_IN = 17.84, TURN = 18.2, LUNGE = 18.28;

const WATER = '#A9DDEF', WATER_DEEP = '#7DBFD9';
const SAND = '#F2DEA8', WEED = '#72C17A', WEED_DK = '#4E9E57', ROCK = '#A3B5C2';
const SHARK = '#8E9DAD', SHARK_DK = '#6F7F90', BELLY = '#FFFFFF';
const ORCA = '#2B2F3A', ORCA_HI = '#454B5B', SADDLE = '#B9C2CE';
const MOUTH_IN = '#5A2328', TONGUE = '#E4677A', GUM = '#EE8C9C', GUM_DK = '#C9606F', TOOTH = '#FFFFFF', PULP = '#E2453C';
const WOOD = '#B77F48', WOOD_DK = '#8A5A2E', WOOD_SMOOTH = '#E2B27A', DUST = '#E9C99A';
const SHELL = '#F4D2BE', SHELL_DK = '#D9A68C', MANTLE = '#58B8C9';
const SAND_Y = 330;
const HAND_GRAB: P2 = [-104, 24];   // his hand where the hopping teeth land (relative to his hip, S7)

// ---------- the sea ----------
const Weed: React.FC<{x: number; h: number; t: number; seed: number}> = ({x, h, t, seed}) => {
  const sw = 14 * Math.sin(t * 1.6 + seed);
  return <g>{[0, 1].map((j) => {
    const dx = j ? 22 : -8, hh = h * (j ? 0.75 : 1), s = sw * (j ? 1.2 : 1);
    const d = `M ${x + dx} ${SAND_Y + 4} C ${x + dx + s * 0.4 - 18} ${SAND_Y - hh * 0.35} ${x + dx + s + 20} ${SAND_Y - hh * 0.65} ${x + dx + s * 1.3} ${SAND_Y - hh}`;
    return <g key={j}><path d={d} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" /><path d={d} stroke={j ? WEED_DK : WEED} strokeWidth={11} fill="none" strokeLinecap="round" /></g>;
  })}</g>;
};
const Seabed: React.FC<{t: number}> = ({t}) => (
  <W><g>
    <rect x={-3000} y={SAND_Y} width={7000} height={2000} fill={SAND} />
    <path d={`M -3000 ${SAND_Y} ` + Array.from({length: 35}, (_, i) => `Q ${-3000 + i * 200 + 100} ${SAND_Y - 14} ${-3000 + (i + 1) * 200} ${SAND_Y}`).join(' ')} fill={SAND} stroke={INK} strokeWidth={7} />
    {[[-620, 150, 1], [-330, 110, 2], [380, 170, 3], [640, 130, 4], [-900, 120, 5], [900, 140, 6]].map(([x, h, sd]) => <Weed key={x} x={x} h={h} t={t} seed={sd} />)}
    {[[-470, 46], [520, 62]].map(([x, r]) => <g key={'r' + x}>
      <path d={`M ${x - r * 1.5} ${SAND_Y + 6} Q ${x - r * 1.3} ${SAND_Y - r} ${x} ${SAND_Y - r * 1.1} Q ${x + r * 1.4} ${SAND_Y - r} ${x + r * 1.6} ${SAND_Y + 6} Z`} fill={ROCK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${x - r * 0.6} ${SAND_Y - r * 0.55} q ${r * 0.3} ${-r * 0.25} ${r * 0.7} ${-r * 0.2}`} stroke="#C4D3DC" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>)}
    {[[-60, 26], [760, 34], [-760, 20]].map(([x, dy]) => <path key={'s' + x} d={`M ${x - 18} ${SAND_Y + dy} Q ${x} ${SAND_Y + dy - 30} ${x + 18} ${SAND_Y + dy} Z`} fill="#FFB3A1" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />)}
  </g></W>
);
const FarReef: React.FC = () => (
  <W><g>
    {[[-1500, 260, 180], [-1080, 200, 120], [-740, 300, 200], [-300, 230, 140], [120, 280, 170], [450, 210, 110], [820, 300, 190], [1260, 240, 150], [1650, 260, 170]].map(([x, w, h], i) => (
      <path key={i} d={`M ${x - w / 2} 700 Q ${x - w * 0.4} ${560 - h} ${x} ${540 - h} Q ${x + w * 0.45} ${560 - h} ${x + w / 2} 700 Z`} fill={WATER_DEEP} />))}
    <rect x={-6000} y={680} width={12000} height={2000} fill={WATER_DEEP} />
  </g></W>
);
const Rays: React.FC<{t: number}> = ({t}) => (
  <W><g opacity={0.2}>{[-900, -520, -140, 240, 620, 1000, 1380].map((x, i) => {
    const sw = 30 * Math.sin(t * 0.7 + i);
    return <path key={i} d={`M ${x - 40} -1400 L ${x + 40} -1400 L ${x + 300 + sw} 700 L ${x + 110 + sw} 700 Z`} fill="#FFFFFF" />;
  })}</g></W>
);
const Drift: React.FC<{t: number}> = ({t}) => (
  <W><g>{Array.from({length: 46}, (_, i) => {
    const x0 = -1300 + rnd(i * 3.3) * 2600, sp = 40 + rnd(i * 5.1) * 50;
    const y = 520 - ((t * sp + rnd(i * 9.7) * 1700) % 1700);
    const x = x0 + 18 * Math.sin(t * 1.3 + i), r = 4 + rnd(i * 1.7) * 8;
    return <circle key={i} cx={x} cy={y} r={r} fill="#EAF8FF" fillOpacity={0.6} stroke={INK} strokeWidth={2.5} />;
  })}</g></W>
);

// ---------- his orca-teeth mouth (head space: head centre 0, 0; drawn over the head via headTf) ----------
export type MS = {open: number; wear: number; chunk: number; side: number; grin: number; smile?: number};
const M0: MS = {open: 0, wear: 0, chunk: 0, side: 0, grin: 1, smile: 1};
const MX = 44;                                         // half the mouth width
let SMILE = 1;                                          // set per draw: 1 = grin (corners up), < 0 = grimace
const upY = (x: number) => 12 + 7 * SMILE * (1 - (x / MX) ** 2); // upper lip line
const loY = (x: number, open: number) => upY(x) + 3 + (6 + 46 * open) * (1 - (x / MX) ** 2) ** 0.8;
const toothD = (x: number, y: number, dir: number, w: number, L: number, wear: number) => {
  const Lc = L * (1 - 0.88 * wear), tw = w * (1 - Lc / L);
  return `M ${(x - w).toFixed(1)} ${y.toFixed(1)} L ${(x - tw).toFixed(1)} ${(y + dir * Lc).toFixed(1)} L ${(x + tw).toFixed(1)} ${(y + dir * Lc).toFixed(1)} L ${(x + w).toFixed(1)} ${y.toFixed(1)} Z`;
};
const OrcaMouthBack: React.FC<{m: MS}> = ({m}) => {
  SMILE = m.smile ?? 1;
  const n = 18, up: P2[] = [], lo: P2[] = [];
  for (let i = 0; i <= n; i++) { const x = -MX + (2 * MX * i) / n; up.push([x, upY(x)]); lo.push([x + m.side * 4 * (1 - (x / MX) ** 2), loY(x, m.open)]); }
  const d = `M ${up.map(P).join(' L ')} L ${lo.slice().reverse().map(P).join(' L ')} Z`;
  return <g>
    <path d={d} fill={MOUTH_IN} />
    {m.open > 0.25 ? <ellipse cx={m.side * 3} cy={loY(0, m.open) - 10} rx={20} ry={7 * m.open} fill={TONGUE} /> : null}
    {/* gums: pink bands along both lips */}
    <path d={`M ${up.map((p) => P([p[0], p[1] + 2])).join(' L ')}`} stroke={GUM} strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d={`M ${lo.map((p) => P([p[0], p[1] - 2])).join(' L ')}`} stroke={GUM} strokeWidth={10} fill="none" strokeLinecap="round" />
    {m.chunk > 0.01 ? <g opacity={m.chunk}>
      <path d={`M -22 ${upY(0) + 4} Q 0 ${upY(0) - 2} 24 ${upY(0) + 6} L 20 ${loY(0, m.open) - 2} Q 0 ${loY(0, m.open) + 2} -20 ${loY(0, m.open) - 4} Z`} fill={SHARK} stroke={INK} strokeWidth={3} />
      {[[-10, 0.35], [6, 0.55], [14, 0.25], [-4, 0.75]].map(([x, f], i) => <circle key={i} cx={x} cy={lerp(upY(0) + 6, loY(0, m.open) - 4, f)} r={2.2} fill="#DCE3EA" />)}
    </g> : null}
  </g>;
};
const OrcaMouthFront: React.FC<{m: MS}> = ({m}) => {
  SMILE = m.smile ?? 1;
  const nT = 5, w = 7, L = 22;
  const teeth: React.ReactNode[] = [];
  for (let i = 0; i < nT; i++) {          // upper row, pointing down
    const x = -MX + 9 + ((2 * MX - 18) * (i + 0.5)) / nT, y = upY(x) + 3;
    teeth.push(<path key={'u' + i} d={toothD(x, y, 1, w, L * (1 - 0.25 * Math.abs(x / MX)), m.wear)} fill={TOOTH} stroke={INK} strokeWidth={3} strokeLinejoin="round" />);
    if (m.wear > 0.72) teeth.push(<circle key={'up' + i} cx={x} cy={y + L * (1 - 0.88 * m.wear) * 0.9} r={2.4 * seg(m.wear, 0.72, 1)} fill={PULP} />);
  }
  for (let i = 0; i < nT - 1; i++) {      // lower row, pointing up, between the upper teeth
    const x0 = -MX + 9 + ((2 * MX - 18) * (i + 1)) / nT, x = x0 + m.side * 4 * (1 - (x0 / MX) ** 2), y = loY(x0, m.open) - 3;
    teeth.push(<path key={'l' + i} d={toothD(x, y, -1, w, L * 0.9 * (1 - 0.25 * Math.abs(x0 / MX)), m.wear)} fill={TOOTH} stroke={INK} strokeWidth={3} strokeLinejoin="round" />);
    if (m.wear > 0.72) teeth.push(<circle key={'lp' + i} cx={x} cy={y - L * 0.9 * (1 - 0.88 * m.wear) * 0.9} r={2.4 * seg(m.wear, 0.72, 1)} fill={PULP} />);
  }
  const n = 18, up: P2[] = [], lo: P2[] = [];
  for (let i = 0; i <= n; i++) { const x = -MX + (2 * MX * i) / n; up.push([x, upY(x)]); lo.push([x + m.side * 4 * (1 - (x / MX) ** 2), loY(x, m.open)]); }
  return <g>
    {teeth}
    <path d={`M ${up.map(P).join(' L ')} L ${lo.slice().reverse().map(P).join(' L ')} Z`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * (MX + 2)} ${upY(sd * MX) - 2} q ${sd * 7} -3 ${sd * 9} -9`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />)}
  </g>;
};

// ---------- the orca (side view, facing right; origin mid-body) ----------
type OMood = 'smug' | 'laugh' | 'shock' | 'sad' | 'oops' | 'happy';
type OS = {x: number; y: number; s: number; rot: number; flip: boolean; mood: OMood; mouth: number; wear: number; show: number; tears: number; chomp: number};
const ORCA_BODY = smoothD([[472, 8], [446, -50], [392, -100], [300, -142], [160, -168], [0, -170], [-170, -142], [-300, -92], [-384, -42], [-416, -12],
  [-416, 14], [-376, 44], [-262, 94], [-80, 132], [120, 140], [300, 114], [410, 66], [458, 32]]);
const ORCA_FLUKES = 'M -404 -4 C -452 -44 -520 -96 -592 -120 C -566 -64 -524 -22 -470 0 C -524 22 -566 64 -592 120 C -520 96 -452 44 -404 4 Z';
const ORCA_DORSAL = 'M 70 -164 C 58 -262 34 -360 -6 -440 C -46 -360 -86 -258 -120 -150 Z';
const OH: P2 = [326, 40], OA: P2 = [468, 14];        // jaw hinge and upper jaw tip
const ORCA_EYE: P2 = [352, -26];
/** the lower jaw (closed position): top edge = the mouth line, bottom edge = the chin; it rotates about OH */
const JAW_D = 'M 326 40 Q 400 36 468 16 L 470 22 Q 464 34 452 40 Q 420 58 380 72 Q 346 84 322 82 Z';
const MOUTH_LINE = `M ${P(OA)} Q 400 36 ${P(OH)}`;
const Orca: React.FC<{t: number; o: OS; uid: string}> = ({t, o, uid}) => {
  if (o.show < 0.5) return null;
  const m = clamp(o.mouth, 0, 1.1), open = m > 0.03;
  const laugh = o.mood === 'laugh' || o.mood === 'happy';
  const jig = o.mood === 'laugh' ? 3 * Math.sin(t * 40) : 0;
  const ang = m * 26;
  const LA = add(OH, rot2([OA[0] - OH[0], OA[1] - OH[1] + 2], ang));
  const flukeA = 8 * Math.sin(t * 2 * Math.PI * 0.9);
  const teeth = (p0: P2, p1: P2, n: number, dir: number, L: number, k: string) => {
    const out: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const c = lp2(p0, p1, (i + 0.5) / n), w = (0.36 * Math.hypot(p1[0] - p0[0], p1[1] - p0[1])) / n;
      const wr = o.wear * 0.8;            // the orca's worn stumps stay a little taller, so they read at its size
      out.push(<path key={k + i} d={toothD(c[0], c[1], dir, w, L, wr)} fill={TOOTH} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />);
      if (o.wear > 0.72) out.push(<circle key={k + 'p' + i} cx={c[0]} cy={c[1] + dir * L * (1 - 0.88 * wr) * 0.8} r={5 * seg(o.wear, 0.72, 1)} fill={PULP} />);
    }
    return out;
  };
  const eye = () => {
    const [ex, ey] = ORCA_EYE;
    if (laugh) return <path d={`M ${ex - 15} ${ey + 4} Q ${ex} ${ey - 12} ${ex + 15} ${ey + 4}`} stroke="#FFFFFF" strokeWidth={6.5} fill="none" strokeLinecap="round" />;
    const big = o.mood === 'shock' || o.mood === 'oops' ? 1.25 : 1;
    const lid = o.mood === 'smug' ? 0.46 : o.mood === 'sad' ? 0.3 : 0;
    const pr = o.mood === 'shock' || o.mood === 'oops' ? 5 : 7.5;
    return <g>
      <ellipse cx={ex} cy={ey} rx={15 * big} ry={17 * big} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
      <circle cx={ex + 2} cy={ey + 1 + lid * 5} r={pr} fill={INK} />
      <circle cx={ex} cy={ey - 2 + lid * 5} r={2.3} fill="#fff" />
      {lid ? <path d={lidPath(ex, ey, 15.5 * big, 17.5 * big, lid)} fill={ORCA_HI} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      {o.mood === 'smug' ? <path d={`M ${ex - 18} ${ey - 26} Q ${ex} ${ey - 34} ${ex + 18} ${ey - 24}`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
        : o.mood === 'sad' ? <path d={`M ${ex - 18} ${ey - 22} L ${ex + 16} ${ey - 32}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        : <path d={`M ${ex - 16} ${ey - 32} Q ${ex} ${ey - 42} ${ex + 18} ${ey - 32}`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />}
    </g>;
  };
  const tear = o.tears > 0.01 ? <g opacity={o.tears}><path d={`M ${ORCA_EYE[0] - 6} ${ORCA_EYE[1] + 16} q -4 16 0 34`} stroke="#7FD3F0" strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={ORCA_EYE[0] - 5} cy={ORCA_EYE[1] + 26 + ((t * 1.5) % 1) * 40} rx={7} ry={9} fill="#7FD3F0" stroke={INK} strokeWidth={3} /></g> : null;
  const sweat = o.mood === 'oops' ? <path d={`M ${ORCA_EYE[0] - 40} ${ORCA_EYE[1] - 60} q -12 22 0 30 q 12 -8 0 -30 Z`} fill="#8ED3FF" stroke={INK} strokeWidth={3.5} /> : null;
  const maskId = `om${uid}`;
  return (
    <W><g transform={`translate(${(o.x + jig).toFixed(1)} ${o.y.toFixed(1)}) rotate(${o.rot.toFixed(2)}) scale(${((o.flip ? -1 : 1) * o.s).toFixed(4)} ${o.s.toFixed(4)})`}>
      <defs>
        <clipPath id={`ob${uid}`}><path d={ORCA_BODY} /></clipPath>
        {/* with the mouth open, the closed lower jaw is cut out of the body (the jaw is drawn on its own, rotated) */}
        <mask id={maskId} maskUnits="userSpaceOnUse" x={-900} y={-700} width={1800} height={1400}>
          <rect x={-900} y={-700} width={1800} height={1400} fill="#FFFFFF" />
          {open ? <path d={JAW_D} fill="#000000" stroke="#000000" strokeWidth={4} /> : null}
        </mask>
      </defs>
      <path d="M 210 92 Q 168 156 96 196 Q 132 140 136 104 Z" fill={ORCA} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <g transform={`rotate(${flukeA.toFixed(2)} -404 0)`}><path d={ORCA_FLUKES} fill={ORCA} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
      <path d={ORCA_DORSAL} fill={ORCA} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 40 -170 C 34 -250 18 -330 -4 -398" stroke={ORCA_HI} strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* open mouth: the dark inside between the upper jaw and the dropped lower jaw */}
      {open ? <g>
        <path d={`${MOUTH_LINE} L ${P(LA)} Z`} fill={MOUTH_IN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={(OH[0] + LA[0]) / 2 + 14} cy={(OH[1] + LA[1]) / 2 + 4 + 6 * m} rx={36} ry={10 * m} fill={TONGUE} />
      </g> : null}
      <g mask={`url(#${maskId})`}>
        <path d={ORCA_BODY} fill={ORCA} />
        <g clipPath={`url(#ob${uid})`}>
          <path d="M 330 -128 Q 120 -170 -140 -150" stroke={ORCA_HI} strokeWidth={14} fill="none" strokeLinecap="round" />
          {/* white chin and belly, white flank patch, grey saddle */}
          <path d="M 480 22 C 430 54 360 76 270 88 C 160 102 40 100 -60 112 C -140 120 -210 110 -270 96 L -300 240 L 500 240 Z" fill="#FFFFFF" />
          <path d="M -110 118 C -150 56 -230 30 -330 42 C -262 62 -206 96 -170 126 Z" fill="#FFFFFF" />
          <path d="M -40 -168 C -110 -150 -186 -120 -236 -92 C -176 -112 -110 -130 -40 -142 Z" fill={SADDLE} />
        </g>
        <path d={ORCA_BODY} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
      {/* upper teeth hang into the open mouth */}
      {open ? teeth(OA, OH, 5, 1, 30, 'u') : null}
      {/* the lower jaw, rotated about the hinge, with its teeth */}
      {open ? <g transform={`rotate(${ang.toFixed(2)} ${OH[0]} ${OH[1]})`}>
        {teeth([462, 20], [334, 42], 4, -1, 28 * Math.min(1, m * 1.6), 'l')}
        <path d={JAW_D} fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g> : null}
      <ellipse cx={292} cy={-58} rx={54} ry={22} transform="rotate(-10 292 -58)" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <path d={MOUTH_LINE} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M ${P(OH)} q -10 -14 -4 -26`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {eye()}{tear}{sweat}
      <path d="M 214 82 Q 170 160 74 214 Q 122 140 128 92 Z" fill={ORCA} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    </g></W>
  );
};

// ---------- the great white (side view, facing right, origin mid-body) - from videos/sharkgills ----------
type SMood = 'smug' | 'annoyed' | 'shock' | 'scared' | 'dizzy' | 'laugh';
type SS = {x: number; y: number; s: number; rot: number; flip: boolean; mood: SMood; mouth: number; show: number; thrash: number; bite: number};
const BODY_D = 'M 430 -8 C 420 -60 330 -112 230 -122 C 120 -134 20 -140 -60 -132 C -180 -118 -300 -72 -380 -34 L -418 -22 L -418 22 ' +
  'C -330 52 -200 100 -60 112 C 80 122 220 110 320 70 C 380 46 418 24 430 -8 Z';
const BELLY_D = 'M 440 2 L 380 18 L 340 24 L 300 20 L 262 34 L 222 30 L 180 42 L 120 38 L 60 50 L 0 44 L -60 52 L -130 42 L -200 38 L -270 24 L -340 16 L -430 6 L -430 220 L 440 220 Z';
const DORSAL_D = 'M 122 -128 Q 92 -262 -16 -332 Q -26 -232 -86 -130 Z';
const PEC_D = 'M 214 62 Q 168 168 46 252 Q 104 160 122 90 Z';
const TAIL_D = 'M -405 -28 C -450 -92 -500 -172 -556 -232 C -540 -140 -520 -62 -496 -4 C -515 40 -530 92 -542 134 C -490 92 -442 52 -405 26 Z';
const TAIL_TIP: P2 = [-556, -232];
const SHARK_EYE: P2 = [302, -52];
/** a bite with tooth marks: a jagged circle around the tail tip */
const BITE_D = (() => {
  const c: P2 = [-540, -214], R = 62, n = 26; const pts: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI, r = R + (i % 2 ? 7 : -5); pts.push(P([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r])); }
  return 'M ' + pts.join(' L ') + ' Z';
})();
const Shark: React.FC<{t: number; S: SS; uid: string}> = ({t, S, uid}) => {
  if (S.show < 0.5) return null;
  const sway = 9 * Math.sin(t * 2 * Math.PI * 1.1) + S.thrash * 16 * Math.sin(t * 2 * Math.PI * 4.2);
  const laugh = S.mood === 'laugh';
  const m = clamp(S.mouth + (laugh ? 0.35 + 0.15 * Math.sin(t * 30) : 0), 0, 1.2);
  const H: P2 = [262, 66], A: P2 = [416, 30];
  const LA = add(H, rot2([A[0] - H[0] - 4, A[1] - H[1] + 6], m * 26));
  const teeth = (p0: P2, p1: P2, n: number, dir: number, h: number) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = lp2(p0, p1, (i + 0.15) / n), b = lp2(p0, p1, (i + 0.85) / n), c = lp2(p0, p1, (i + 0.5) / n);
      d += `M ${P(a)} L ${P([c[0], c[1] + dir * h])} L ${P(b)} Z `;
    }
    return <path d={d} fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
  };
  const eye = () => {
    const [ex, ey] = SHARK_EYE;
    if (laugh) return <path d={`M ${ex - 16} ${ey + 4} Q ${ex} ${ey - 12} ${ex + 16} ${ey + 4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (S.mood === 'dizzy') return <g transform={`translate(${ex} ${ey}) rotate(${(t * 700).toFixed(0)}) scale(1.6)`}><path d="M 0 0 m -2 0 a 3 3 0 1 1 4 2 a 7 7 0 1 1 -9 -6 a 11 11 0 1 1 15 10" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></g>;
    const wide = S.mood === 'shock' || S.mood === 'scared';
    const lid = S.mood === 'smug' ? 0.46 : S.mood === 'annoyed' ? 0.5 : 0;
    const rx = wide ? 21 : 17, ry = wide ? 23 : 19, pr = wide ? 5.5 : 8;
    return <g>
      <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <circle cx={ex - 2} cy={ey + 2 + lid * 5} r={pr} fill={INK} />
      <circle cx={ex - 4.5} cy={ey - 1 + lid * 5} r={2.4} fill="#fff" />
      {lid ? <path d={lidPath(ex, ey, rx + 0.5, ry + 0.5, lid)} fill={SHARK_DK} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      {S.mood === 'annoyed' ? <path d={`M ${ex - 22} ${ey - 26} L ${ex + 20} ${ey - 30}`} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
        : wide ? <path d={`M ${ex - 22} ${ey - 34} Q ${ex} ${ey - 46} ${ex + 22} ${ey - 32}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
        : S.mood === 'smug' ? <path d={`M ${ex - 20} ${ey - 30} Q ${ex} ${ey - 36} ${ex + 20} ${ey - 26}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" /> : null}
      {wide ? <path d={`M ${ex - 44} ${ey - 40} q -12 22 0 30 q 12 -8 0 -30 Z`} fill="#8ED3FF" stroke={INK} strokeWidth={3.5} /> : null}
    </g>;
  };
  const tailId = `st${uid}`;
  return (
    <W><g transform={`translate(${S.x.toFixed(1)} ${S.y.toFixed(1)}) rotate(${S.rot.toFixed(2)}) scale(${((S.flip ? -1 : 1) * S.s).toFixed(4)} ${S.s.toFixed(4)})`}>
      <defs>
        <clipPath id={`sb${uid}`}><path d={BODY_D} /></clipPath>
        <clipPath id={`tc${uid}`}><path d={TAIL_D} /></clipPath>
        <mask id={tailId} maskUnits="userSpaceOnUse" x={-900} y={-600} width={1800} height={1200}>
          <rect x={-900} y={-600} width={1800} height={1200} fill="#FFFFFF" />
          {S.bite > 0.5 ? <path d={BITE_D} fill="#000000" /> : null}
        </mask>
      </defs>
      <path d="M 196 70 Q 150 150 70 214 Q 110 150 120 96 Z" fill={SHARK_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <g transform={`rotate(${sway.toFixed(2)} -400 0)`}>
        <g mask={`url(#${tailId})`}><path d={TAIL_D} fill={SHARK} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
        {S.bite > 0.5 ? <g clipPath={`url(#tc${uid})`}><path d={BITE_D} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g> : null}
      </g>
      <path d={DORSAL_D} fill={SHARK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -296 -62 L -336 -104 L -330 -48 Z M -300 66 L -334 104 L -326 52 Z" fill={SHARK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={BODY_D} fill={SHARK} />
      <g clipPath={`url(#sb${uid})`}>
        <path d={BELLY_D} fill={BELLY} />
        <path d="M 330 -96 Q 120 -128 -120 -112" stroke="#A8B6C4" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M ${P(A)} Q 330 40 ${P(H)} L ${P(LA)} Z`} fill={MOUTH_IN} />
        {teeth(A, H, 7, 1, 13 + 4 * Math.min(1, m))}
        {m > 0.05 ? teeth(H, LA, 6, -1, 11 * Math.min(1, m)) : null}
      </g>
      <path d={BODY_D} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${P(A)} Q 330 40 ${P(H)}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {m > 0.05 ? <path d={`M ${P(H)} L ${P(LA)}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${190 + i * 19} ${-58 + i * 3} Q ${200 + i * 19} ${-8} ${188 + i * 19} ${44 - i * 4}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <path d="M 392 -26 q 8 -5 16 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {eye()}
      <path d={PEC_D} fill={SHARK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -160 104 Q -196 150 -246 162 Q -214 124 -206 100 Z" fill={SHARK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g></W>
  );
};
/** a world point given in the shark's own coordinates */
const sharkPt = (S: SS, p: P2): P2 => add([S.x, S.y], rot2([p[0] * S.s * (S.flip ? -1 : 1), p[1] * S.s], S.rot));

// ---------- little sharks for the hunts (fixed line weights) ----------
const MiniShark: React.FC<{x: number; y: number; flip: boolean; t: number; i: number; s?: number}> = ({x, y, flip, t, i, s = 1}) => {
  const wag = 10 * Math.sin(t * 9 + i);
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <path d={`M -44 0 L -70 ${-22 + wag * 0.4} L -62 0 L -70 ${22 + wag * 0.4} Z`} fill={SHARK} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M -4 -18 L -16 -42 L 14 -20 Z" fill={SHARK} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M 56 -2 C 50 -18 20 -24 -10 -22 C -30 -20 -44 -8 -50 0 C -44 8 -30 18 -10 20 C 20 22 46 14 56 -2 Z" fill={SHARK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 52 4 C 30 14 0 16 -36 8" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />
    <circle cx={34} cy={-8} r={7} fill="#FFFFFF" stroke={INK} strokeWidth={3} /><circle cx={35} cy={-8} r={3} fill={INK} />
    <ellipse cx={46} cy={6} rx={4} ry={3} fill={MOUTH_IN} />
  </g>;
};

// ---------- props ----------
/** a sunken plank lying on two rocks (the workbench of the sanding gag), rough -> smooth */
const PLX = 60, PLY = 236;
const Plank: React.FC<{t: number; smooth: number}> = ({t, smooth}) => {
  const c = smooth > 0.99 ? WOOD_SMOOTH : smooth > 0.5 ? '#CE9A62' : WOOD;
  const shine = pulse(t, SHINE, 0.9);
  return <W><g>
    {[[PLX - 150, 40], [PLX + 160, 40]].map(([x, r], i) => <path key={i} d={`M ${x - r * 1.4} ${SAND_Y + 6} Q ${x - r * 1.2} ${PLY + 20} ${x} ${PLY + 18} Q ${x + r * 1.3} ${PLY + 20} ${x + r * 1.5} ${SAND_Y + 6} Z`} fill={ROCK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    <rect x={PLX - 220} y={PLY - 26} width={450} height={44} rx={8} fill={c} stroke={INK} strokeWidth={6.5} />
    {smooth < 0.99 ? [[-180, -8, 60], [-40, 4, 90], [90, -10, 70], [170, 6, 50]].map(([x, y, l], i) => <path key={i} d={`M ${PLX + x} ${PLY + y} q ${l / 2} ${-6} ${l} 0`} stroke={WOOD_DK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={1 - smooth} />) : null}
    {smooth < 0.75 ? [[-190, -26], [-110, -26], [30, -26], [150, -26], [205, -26]].map(([x, y], i) => <path key={'sp' + i} d={`M ${PLX + x} ${PLY + y} l 6 -14 l 8 12`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={1 - seg(smooth, 0.4, 0.75)} />) : null}
    {smooth > 0.99 ? <path d={`M ${PLX - 196} ${PLY - 12} L ${PLX + 200} ${PLY - 12}`} stroke="#FFF6E2" strokeWidth={6} strokeLinecap="round" /> : null}
    {shine > 0.01 ? [[-120, -70], [60, -90], [190, -60]].map(([x, y], i) => <Star key={i} x={PLX + x} y={PLY + y} s={shine * 0.55} rot={t * 120} />) : null}
  </g></W>;
};
/** sawdust flying off the plank while it is sanded */
const Sawdust: React.FC<{t: number; at: (tt: number) => number}> = ({t, at}) => (
  <W><g>{STROKES.flatMap((s0, k) => Array.from({length: 9}, (_, i) => {
    const b = s0 + 0.02 * i, u = t - b;
    if (u < 0 || u > 0.8) return null;
    const x0 = at(b), vx = (rnd(k * 31 + i) - 0.5) * 360, vy = -120 - 160 * rnd(k * 17 + i * 3.1);
    const x = x0 + vx * u, y = PLY - 30 + vy * u + 260 * u * u, op = 1 - seg(u, 0.5, 0.8);
    return <circle key={k + '-' + i} cx={x} cy={y} r={4 + 4 * rnd(i * 7 + k)} fill={DUST} stroke={INK} strokeWidth={2} opacity={op} />;
  }))}</g></W>
);
/** a giant clam on the sea floor (hinge at the back); open 0..1 */
const CLX = -150;
const Clam: React.FC<{open: number}> = ({open}) => {
  const lip = (y: number) => Array.from({length: 7}, (_, i) => `Q ${CLX - 120 + i * 40 + 20} ${y + (i % 2 ? 18 : -18)} ${CLX - 120 + (i + 1) * 40} ${y}`).join(' ');
  return <W><g>
    {/* top shell (rotates open about the back hinge) */}
    <g transform={`rotate(${(62 * open).toFixed(1)} ${CLX + 130} ${SAND_Y - 70})`}>
      <path d={`M ${CLX - 140} ${SAND_Y - 70} C ${CLX - 120} ${SAND_Y - 200} ${CLX + 100} ${SAND_Y - 210} ${CLX + 140} ${SAND_Y - 70} Z`} fill={SHELL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[-90, -40, 10, 60, 100].map((x, i) => <path key={i} d={`M ${CLX + x} ${SAND_Y - 74} Q ${CLX + x * 0.7} ${SAND_Y - 150} ${CLX + x * 0.4 - 6} ${SAND_Y - 186}`} stroke={SHELL_DK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
    {/* inside: the mantle, visible once it opens */}
    {open > 0.05 ? <path d={`M ${CLX - 128} ${SAND_Y - 70} ${lip(SAND_Y - 70)} L ${CLX + 160} ${SAND_Y - 70} L ${CLX + 130} ${SAND_Y - 40} L ${CLX - 120} ${SAND_Y - 40} Z`} fill={MANTLE} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
    {/* bottom shell */}
    <path d={`M ${CLX - 150} ${SAND_Y - 70} C ${CLX - 140} ${SAND_Y + 6} ${CLX + 130} ${SAND_Y + 10} ${CLX + 150} ${SAND_Y - 70} Z`} fill={SHELL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-100, -50, 0, 50, 100].map((x, i) => <path key={i} d={`M ${CLX + x} ${SAND_Y - 64} Q ${CLX + x * 0.8} ${SAND_Y - 20} ${CLX + x * 0.6} ${SAND_Y - 4}`} stroke={SHELL_DK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
  </g></W>;
};
/** wind-up chattering teeth (a spare set of orca teeth): centre (x, y), jaw opening 0..1 */
const Chatter: React.FC<{x: number; y: number; s: number; open: number; rot?: number}> = ({x, y, s, open, rot = 0}) => {
  const tooth = (cx: number, cy: number, dir: number, k: number) => <path key={k} d={toothD(cx, cy, dir, 8, 20, 0)} fill={TOOTH} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
  return <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`}>
    {/* lower jaw */}
    <path d="M -64 6 Q 0 40 64 6 L 60 26 Q 0 62 -60 26 Z" fill={GUM} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({length: 5}, (_, i) => tooth(-44 + i * 22, 10 + 14 * (1 - ((-44 + i * 22) / 64) ** 2), -1, i))}
    {/* upper jaw opens about its back */}
    <g transform={`rotate(${(-26 * open).toFixed(1)} -60 0)`}>
      <path d="M -64 -4 Q 0 -40 64 -4 L 60 -24 Q 0 -62 -60 -24 Z" fill={GUM} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {Array.from({length: 6}, (_, i) => tooth(-50 + i * 20, -8 - 14 * (1 - ((-50 + i * 20) / 64) ** 2), 1, 10 + i))}
    </g>
    {/* wind-up key */}
    <path d="M 64 4 L 84 4" stroke={INK} strokeWidth={6} />
    <path d="M 84 -12 L 84 20 M 78 -12 Q 96 -22 96 4 Q 96 30 78 20" stroke={INK} strokeWidth={5} fill={GOLD} strokeLinejoin="round" />
    {/* little feet */}
    <ellipse cx={-30} cy={40} rx={12} ry={7} fill="#F2A33A" stroke={INK} strokeWidth={4} /><ellipse cx={30} cy={40} rx={12} ry={7} fill="#F2A33A" stroke={INK} strokeWidth={4} />
  </g></W>;
};

// ---------- screen-space inserts ----------
const Meter: React.FC<{label: string; val: string; sub?: string; col: string; s: number; top: number; left: number; bump?: number}> = ({label, val, sub, col, s, top, left, bump = 0}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-2deg) scale(${s * (1 + 0.12 * bump)})`, background: '#FFFDF6', border: `9px solid ${INK}`,
    borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '4px 34px 10px', textAlign: 'center', fontFamily: FONT, color: INK, whiteSpace: 'nowrap'}}>
    <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>{label}</div>
    <div style={{fontWeight: 900, fontSize: 120, lineHeight: 1, color: col}}>{val}</div>
    {sub ? <div style={{fontWeight: 900, fontSize: 38, lineHeight: 1.1}}>{sub}</div> : null}
  </div>
) : null;
const Panel: React.FC<{id: string; R: number; bg: string; rim: string; children: React.ReactNode}> = ({id, R, bg, rim, children}) => (
  <svg width={900} height={900} viewBox="-450 -450 900 900" style={{overflow: 'visible'}}>
    <clipPath id={id}><circle r={R} /></clipPath>
    <circle r={R + 18} fill={INK} />
    <g clipPath={`url(#${id})`}><rect x={-450} y={-450} width={900} height={900} fill={bg} />{children}</g>
    <circle r={R} fill="none" stroke={rim} strokeWidth={20} />
  </svg>
);
/** ZOOM: SHARK SKIN - staggered rows of denticles (tiny teeth pointing back), gold when they are named */
const SkinZoom: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const glow = popIn(t, T.tiny, 0.3);
  const drift = (t - S4) * 22;
  const dents: React.ReactNode[] = [];
  for (let r = -6; r <= 6; r++) for (let c = -7; c <= 8; c++) {
    const x = c * 62 + (r % 2 ? 31 : 0) - (drift % 62), y = r * 52;
    const k = r * 31 + c;
    dents.push(<g key={k} transform={`translate(${x.toFixed(1)} ${y}) rotate(-8)`}>
      <path d="M -24 -16 Q 4 -22 32 0 Q 4 22 -24 16 Q -14 0 -24 -16 Z" fill={glow > 0.5 ? '#FFF6D2' : '#F6F8FA'} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {[-7, 0, 7].map((dy) => <path key={dy} d={`M -12 ${dy} L 16 ${dy * 0.35}`} stroke={glow > 0.5 ? '#E0A82E' : '#A9B6C4'} strokeWidth={3} strokeLinecap="round" />)}
      <path d="M -6 -12 Q 6 -14 18 -6" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>);
  }
  return <div style={{position: 'absolute', left: 540, top: 1230, transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${s})`}}>
    <Panel id="skz" R={360} bg="#5E6D7E" rim="#9AA3B5">{dents}</Panel>
  </div>;
};
/** X-RAY: ORCA TEETH - a young orca's tooth vs a shark eater's, worn flat with the pulp open */
const ToothXRay: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const wear = eio(seg(t, XR + 0.3, T.flat - 0.05));
  const tooth = (x: number, w: number, k: string) => {
    const H = 210, Lc = H * (1 - 0.86 * w), tw = 46 * (1 - Lc / H);
    return <g key={k}>
      {/* root in the jaw bone */}
      <path d={`M ${x - 46} 60 L ${x - 34} 190 Q ${x} 220 ${x + 34} 190 L ${x + 46} 60 Z`} fill="#BFD6F2" stroke="#FFFFFF" strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${x} 70 L ${x} ${60 - Lc * 0.8}`} stroke={PULP} strokeWidth={12} strokeLinecap="round" opacity={0.85} />
      {/* crown */}
      <path d={`M ${x - 46} 60 L ${x - tw} ${60 - Lc} L ${x + tw} ${60 - Lc} L ${x + 46} 60 Z`} fill="#EAF2FF" stroke="#FFFFFF" strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${x} 70 L ${x} ${Math.max(60 - Lc + 10, 60 - Lc * 0.75)}`} stroke={PULP} strokeWidth={10} strokeLinecap="round" opacity={0.9} />
      {w > 0.8 ? <circle cx={x} cy={60 - Lc} r={11} fill={PULP} stroke="#FFFFFF" strokeWidth={4} /> : null}
    </g>;
  };
  return <div style={{position: 'absolute', left: 540, top: 1345, transform: `translate(-50%,-50%) rotate(1.5deg) scale(${s})`}}>
    <Panel id="txr" R={320} bg="#16223A" rim="#3E6FB0">
      {Array.from({length: 13}, (_, i) => <path key={i} d={`M ${-450 + i * 75} -450 V 450 M -450 ${-450 + i * 75} H 450`} stroke="#2A3A5C" strokeWidth={3} />)}
      {/* gum line */}
      <rect x={-330} y={52} width={660} height={26} fill={GUM_DK} opacity={0.75} />
      {tooth(-120, 0, 'y')}
      {tooth(120, wear, 'o')}
      <text x={-120} y={-205} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#FFFFFF">YOUNG</text>
      <text x={112} y={-205} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">SHARK EATER</text>
    </Panel>
  </div>;
};

// ---------- the timeline ----------
const bobOf = (t: number) => 5 * Math.sin(t * 2.5);
/** the great white */
const G0S = 1.2;                                      // his scale in the opening shot
const SH0: SS = {x: 0, y: 0, s: 0.42, rot: 51.6, flip: false, mood: 'shock', mouth: 0.25, show: 1, thrash: 0, bite: 0};
/** frame 0: the tip of its tail sits in his mouth; placed so the tail tip lands on the mouth point */
const MOUTH0: P2 = [0, HIPY - (165 - 22) * G0S];
const sharkAt = (t: number): SS => {
  if (t < S2) {
    const wob = t < TEAR ? 6 * Math.sin(t * 2 * Math.PI * 2.1) : 0;
    const S: SS = {...SH0, rot: 55 + wob, thrash: t < TEAR ? 1 : 0, bite: t >= TEAR ? 1 : 0, mood: t < TEAR ? 'shock' : 'scared', mouth: t < TEAR ? 0.55 : 0.35};
    const tip = rot2([TAIL_TIP[0] * S.s, TAIL_TIP[1] * S.s], S.rot);
    let x = MOUTH0[0] - tip[0], y = MOUTH0[1] + bobOf(t) - tip[1];
    if (t >= TEAR) { const u = eio(seg(t, TEAR, TEAR + 0.75)), dir = rot2([1, 0], S.rot); x += dir[0] * 760 * u + 40 * u; y += dir[1] * 760 * u; }
    if (t > TEAR + 0.8) S.show = 0;
    return {...S, x, y};
  }
  if (t < S4) return {...SH0, show: 0};
  if (t < S4B) {   // back, annoyed, side on under the skin zoom
    const u = eout(seg(t, S4, S4 + 0.5));
    return {...SH0, rot: 0, flip: true, s: 0.62, x: lerp(900, 120, u), y: -430 + 6 * Math.sin(t * 2), mood: 'annoyed', mouth: 0.15, bite: 1};
  }
  if (t < S5) {   // the sanding gag: he slides it back and forth over the plank, its belly on the wood
    const sx = sandX(t);
    return {...SH0, rot: 0, flip: false, s: 0.44, x: sx, y: PLY - 26 - 50, mood: t < STROKES[2] ? 'annoyed' : 'dizzy', mouth: 0.2, bite: 1};
  }
  if (t < S7) return {...SH0, show: 0};
  if (t < SHARK_IN) return {...SH0, show: 0};
  if (t < TURN) { const u = eout(seg(t, SHARK_IN, SHARK_IN + 0.3)); return {...SH0, rot: 0, flip: true, s: 0.42, x: lerp(760, 330, u), y: -160 + 5 * Math.sin(t * 2), mood: t < GRIN + 0.05 ? 'annoyed' : 'shock', mouth: 0.15, bite: 1}; }
  const u = eio(seg(t, TURN, PUSH_T));
  return {...SH0, rot: 0, flip: false, s: 0.42, x: 330 + 80 * u, y: -160, mood: 'scared', mouth: 0.3, bite: 1, thrash: 0.8};
};
/** the shark's x during the sanding strokes (it is held by the tail, on the plank) */
const sandX = (t: number) => {
  let x = PLX + 60;
  STROKES.forEach((s0, i) => { const u = seg(t, s0, s0 + 0.28); x += (i % 2 ? 1 : -1) * 85 * Math.sin(Math.PI * u) * (t >= s0 ? 1 : 0); });
  return x;
};
const guyAt = (t: number): GS & {mouth: MS} => {
  const g: GS & {mouth: MS} = {...G0, mood: 'smug', look: [0.6, 0.2], mouth: {...M0}};
  const bob = bobOf(t), kick = (k: number) => 8 * Math.sin(t * 3.2 + k);
  g.y = HIPY + bob; g.fA = [-26 + kick(0), 66]; g.fB = [26 - kick(1), 66];
  if (t < S2) {
    g.s = G0S;
    if (t < TEAR) {
      const S = sharkAt(t);
      const grip1 = sharkPt(S, [-478, -112]), grip2 = sharkPt(S, [-430, -40]);
      g.hA = [(grip1[0] - g.x) / g.s - 6, (grip1[1] - g.y) / g.s]; g.hB = [(grip2[0] - g.x) / g.s + 6, (grip2[1] - g.y) / g.s];
      g.mood = 'focus'; g.look = [0.5, 0.6]; g.tilt = 3 * Math.sin(t * 2 * Math.PI * 2.1);
      g.mouth = {open: lerp(0.36, 0.14, seg(t, 0, 0.1)), wear: 0, chunk: 0, side: 0.3 * Math.sin(t * 25), grin: 1};
    } else {
      const u = seg(t, TEAR, TEAR + 0.25);
      g.hA = lp2([-60, -40], [-56, 40], u); g.hB = lp2([60, -40], [96, -60], u);
      g.mood = t < TEAR + 0.4 ? 'pop' : t < 1.9 ? 'smug' : 'joy'; g.look = [0.8, 0.1];
      g.sq = hit(t, TEAR, 0.6, 8); g.puff = 1;
      const chew = Math.abs(Math.sin((t - TEAR) * Math.PI * 3.0));
      g.mouth = {open: 0.06 + 0.12 * chew, wear: 0, chunk: 1, side: 0.6 * Math.sin((t - TEAR) * Math.PI * 3), grin: 1};
      if (t > 1.9) { g.hB = [96, -60 - 40 * eio(seg(t, 1.9, 2.2))]; g.wig = 12; }
    }
    return g;
  }
  if (t < S3) {   // close-up: chewing, the teeth grind down to the gums (scaled up for the close-up; the hard cut hides it)
    g.s = 1.35;
    const chew = Math.abs(Math.sin((t - S2) * Math.PI * 3.2));
    const wear = eio(seg(t, GR0, GR1));
    g.hA = [-56, 40]; g.hB = [56, 40]; g.look = [0, 0.2];
    if (t < SPIT) { g.mood = t < GR0 + 0.3 ? 'smug' : 'oof'; g.puff = 1 - seg(t, 4.1, SPIT); g.mouth = {open: 0.08 + 0.16 * chew, wear, chunk: 1, side: 0.8 * Math.sin((t - S2) * Math.PI * 3.2), grin: 1, smile: lerp(1, -0.7, seg(t, GR0 + 0.2, GR0 + 0.45))}; }
    else { g.mood = t < 4.62 ? 'pop' : 'worry'; g.tears = seg(t, 4.6, 4.8); g.mouth = {open: lerp(0.3, 0.8, eout(seg(t, SPIT, SPIT + 0.15))), wear: 1, chunk: 0, side: 0, grin: 1, smile: -0.3}; g.sq = hit(t, SPIT, 0.6, 9); }
    return g;
  }
  if (t < S4) {   // wide: watching the hunts, bottom left
    g.x = -200; g.y = 250 + bob * 0.3; g.mood = t < T.sharks ? 'worry' : 'pop'; g.look = [0.6, -0.8]; g.hA = [-56, 30]; g.hB = [60, 10];
    g.mouth = {open: 0.45, wear: 1, chunk: 0, side: 0, grin: 1}; g.s = 0.9;
    return g;
  }
  if (t < S4B) return {...g, x: 9999};   // the skin zoom fills the frame
  if (t < S5) {   // sanding: both hands on the shark's tail
    const sx = sandX(t);
    const sx0 = PLX + 60; g.x = sx0 - 245 + 0.3 * (sx - sx0); g.y = 70 + bob * 0.4; g.mood = t < SHINE ? 'focus' : 'joy'; g.look = [1, 0.4];
    const S = sharkAt(t), tailGrip = sharkPt(S, [-392, 0]);
    g.hA = [tailGrip[0] - g.x - 24, tailGrip[1] - g.y + 8]; g.hB = [tailGrip[0] - g.x + 6, tailGrip[1] - g.y - 4];
    g.mouth = {open: t < SHINE ? 0.05 : 0.35, wear: 1, chunk: 0, side: 0, grin: 1};
    return g;
  }
  if (t < S6) return {...g, x: 9999};
  if (t < S7) {   // both glum, stumps showing
    g.x = 110; g.y = HIPY + bob; g.mood = 'sad'; g.look = [-0.7, 0.2]; g.tears = seg(t, 15.5, 15.8); g.hA = [-50, 40]; g.hB = [50, 40];
    g.mouth = {open: 0.35, wear: 1, chunk: 0, side: 0, grin: 1};
    return g;
  }
  // the clam: a spare set
  const swim = eio(seg(t, S7, CLAM0));
  g.x = 40; g.y = lerp(HIPY, -20, swim) + bob;
  g.mood = t < CHAT0 ? 'focus' : t < POPIN ? 'pop' : t < LUNGE ? 'joy' : 'smug'; g.look = t < GRIN ? [-0.6, 0.9] : [1, 0.2];
  if (t < GRAB) { g.hA = lp2([-56, 40], HAND_GRAB, eio(seg(t, CHAT0, GRAB - 0.1))); g.hB = [60, 40]; }
  else if (t < POPIN) { const u = eio(seg(t, GRAB, POPIN)); g.hA = lp2(HAND_GRAB, [-34, -146], u); g.hB = [60, 40]; }
  else { g.hA = lp2([-34, -146], [-70, 10], eio(seg(t, POPIN, POPIN + 0.25))); g.hB = t > LUNGE ? [100, -90] : [60, 40]; g.wig = t > GRIN ? 10 : 0; }
  g.sq = hit(t, POPIN, 0.7, 9);
  const lunge = eio(seg(t, LUNGE, PUSH_T));
  g.x += 90 * lunge; g.rot = 12 * lunge;
  g.mouth = {open: t < POPIN ? 0.3 : t < LUNGE ? 0.12 : lerp(0.12, 0.7, lunge), wear: t < POPIN ? 1 : 0, chunk: 0, side: 0, grin: 1};
  return g;
};
const orcaAt = (t: number): OS => {
  const base: OS = {x: -340, y: -123, s: 0.62, rot: 0, flip: false, mood: 'smug', mouth: 0, wear: 0, show: 1, tears: 0, chomp: 0};
  if (t < S2) { const nod = t > 1.5 && t < 2.3 ? 4 * Math.sin((t - 1.5) * Math.PI * 5) : 0; return {...base, y: base.y + 4 * Math.sin(t * 1.8), rot: nod}; }
  if (t < S3) return {...base, show: 0};
  if (t < S4) {   // the hunts: one pass left -> right, then back with a second orca
    if (t < H1B) { const u = seg(t, H1A, H1B); return {...base, s: HUNT_S, x: lerp(-720, 720, u), y: HUNT_Y1 + 10, mouth: chompOf(t), mood: 'happy'}; }
    if (t < H2A) return {...base, show: 0};
    const u = seg(t, H2A, H2B); return {...base, s: HUNT_S, flip: true, x: lerp(720, -720, u), y: HUNT_Y2 + 10, mouth: chompOf(t), mood: 'happy'};
  }
  if (t < S5) return {...base, show: 0};
  if (t < S6) {   // close: it laughs at him - its own teeth are worn flat
    const m = t < LAUGH ? 0 : t < OOPS ? 0.95 : lerp(0.95, 0.55, eout(seg(t, OOPS, OOPS + 0.3)));
    return {...base, x: -300, y: -300, s: 0.75, mood: t < LAUGH ? 'smug' : t < OOPS ? 'laugh' : 'oops', mouth: m, wear: 1};
  }
  if (t < S7) return {...base, x: -330, y: -232, s: 0.52, mood: 'sad', mouth: 0.6, wear: 1, tears: seg(t, 15.5, 15.8)};
  return {...base, x: -381, y: -47, s: 0.5, mood: t < LUNGE ? 'smug' : 'happy', mouth: 0, wear: 1};
};
const chompOf = (t: number) => 0.2 + 0.7 * Math.abs(Math.sin(t * Math.PI * 7));
/** the little sharks: 8 per hunt, eaten as the orca's mouth passes them */
const HUNT_Y1 = -180, HUNT_Y2 = 0;
const MINIS: {x: number; y: number; hunt: number}[] = Array.from({length: 16}, (_, i) => {
  const hunt = i < 8 ? 1 : 2, j = i % 8;
  return {x: -290 + j * 82 + (j % 2 ? 10 : -10), y: (hunt === 1 ? HUNT_Y1 : HUNT_Y2) + (j % 2 ? 34 : -34), hunt};
});
const HUNT_S = 0.38, MOUTH_DX = 470 * HUNT_S;   // the hunting orca's scale; its jaw tip ahead of its centre
const eatenAt = (i: number): number => {   // when mini shark i is gulped (the orca's jaw tip reaches it)
  const m = MINIS[i];
  if (m.hunt === 1) return lerp(H1A, H1B, (m.x - MOUTH_DX + 720) / 1440);
  return lerp(H2A, H2B, (720 - (m.x + MOUTH_DX)) / 1440);
};

// ---------- camera ----------
const camFor = (t: number) => camAt([
  {t: 0, x: 0, y: -126, k: 2.3}, {t: S2 - 0.001, x: -4, y: -160, k: 2.45},             // frame 0: the bite, the orca on the left
  {t: S2, x: 0, y: -292, k: 3.5}, {t: S3 - 0.001, x: 0, y: -294, k: 3.7},               // close-up: the grind
  {t: S3, x: 0, y: -110, k: 1.55}, {t: S4 - 0.001, x: 0, y: -106, k: 1.6},              // wide: the hunts
  {t: S4, x: 40, y: -240, k: 2.05}, {t: S4B - 0.001, x: 40, y: -244, k: 2.15},          // the shark is back: skin zoom
  {t: S4B, x: 10, y: 40, k: 2.05}, {t: S5 - 0.001, x: 10, y: 34, k: 2.15},              // the sanding gag
  {t: S5, x: -40, y: -190, k: 2.5}, {t: S6 - 0.001, x: -40, y: -194, k: 2.6},           // the orca laughs: flat teeth, X-ray
  {t: S6, x: -40, y: -222, k: 2.25}, {t: S7 - 0.001, x: -40, y: -226, k: 2.35},         // both glum: 1 SET
  {t: S7, x: -30, y: 40, k: 2.0}, {t: PUSH_T, x: -10, y: 20, k: 2.1},                   // the clam: a spare set
] as Key[], t);

export const OrcaScene: React.FC<{t: number; uid?: string; camK?: {x: number; y: number; k: number}; thumb?: boolean; thumbG?: Partial<GS & {mouth: MS}>}> = ({t, uid = 'm', camK, thumb, thumbG}) => {
  const g0 = guyAt(t), g = thumbG ? {...g0, ...thumbG} : g0;
  const S = sharkAt(t), O = orcaAt(t);
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh = shake(t, hit(t, 0, 8, 7) + hit(t, TEAR, 7, 8) + hit(t, SPIT, 6, 8) + hit(t, SHINE, 3, 9) + hit(t, POPIN, 4, 9));
  const cam = {x: c0.x + sh.x / c0.k, y: c0.y + sh.y / c0.k, z: 1000 - 1000 / c0.k};
  const before = t < TEAR;               // the tail tip sits between his teeth
  const mouthGroup = (part: 'back' | 'front') => g.x > 5000 ? null : <W><g transform={headTf(g)}>
    {part === 'back' ? <OrcaMouthBack m={g.mouth} /> : <OrcaMouthFront m={g.mouth} />}
  </g></W>;
  // grinding dust out of his mouth corners
  const dust = t >= GR0 && t < SPIT + 0.3 ? Array.from({length: 22}, (_, i) => {
    const b = GR0 + i * 0.055, u = t - b;
    if (u < 0 || u > 0.55) return null;
    const sd = i % 2 ? 1 : -1, p0 = headPt(g, [sd * 44, 22]);
    const x = p0[0] + sd * (60 + 50 * rnd(i)) * u, y = p0[1] - 40 * u + 90 * u * u;
    return <circle key={i} cx={x} cy={y} r={2.5 + 2.5 * rnd(i * 3)} fill="#E8EEF4" stroke={INK} strokeWidth={1.6} opacity={1 - seg(u, 0.35, 0.55)} />;
  }) : null;
  const sweat = t >= GR0 + 0.25 && t < S3 ? [0, 1].map((i) => {
    const ph = ((t - GR0) * 1.3 + i * 0.5) % 1, sd = i ? 1 : -1;
    return <g key={'sw' + i} transform={headTf(g)} opacity={1 - seg(ph, 0.8, 1)}>
      <path d={`M ${sd * (54 + 6 * ph)} ${-44 + 60 * ph} q -11 20 0 28 q 11 -8 0 -28 Z`} fill="#8ED3FF" stroke={INK} strokeWidth={3.5} /></g>;
  }) : null;
  // the spat-out chunk
  const chunkP = t >= SPIT && t < SPIT + 0.7 ? (() => { const u = seg(t, SPIT, SPIT + 0.7), p0 = headPt(g, [0, 40]); return [p0[0] + 160 * u, p0[1] - 110 * u + 160 * u * u, 600 * u] as [number, number, number]; })() : null;
  // the chattering teeth: in the clam, then to his mouth
  const chatOpen = t >= CHAT0 && t < GRAB ? Math.abs(Math.sin((t - CHAT0) * Math.PI * 8)) : 0;
  const chatPos: P2 | null = t >= CHAT0 && t < POPIN ? (() => {
    const from: P2 = [CLX - 10, SAND_Y - 90], hand: P2 = [g.x + HAND_GRAB[0], g.y + HAND_GRAB[1]];
    if (t < GRAB) { const u = seg(t, CHAT0, GRAB), p = lp2(from, hand, u); return [p[0], p[1] - 70 * Math.abs(Math.sin(u * Math.PI * 2))]; }
    return [g.x + g.hA[0], g.y + g.hA[1] - 16];
  })() : null;
  const clamOpen = t >= S7 ? eout(seg(t, CLAM0, CLAM0 + 0.25)) : 0;
  const plankSmooth = t >= S4B && t < S5 ? (t < STROKES[3] + 0.2 ? seg(t, STROKES[0], STROKES[3] + 0.2) * 0.9 : 1) : 0;
  const eatenCount = MINIS.filter((_, i) => t >= eatenAt(i)).length;
  const sk = {
    chomp: t < 0.6 ? 1 - seg(t, 0.5, 0.6) : 0,
    rip: popIn(t, TEAR, 0.2) * inS(t, TEAR, TEAR + 0.6),
    easy: popIn(t, 1.55, 0.24) * inS(t, 1.55, S2),
    grind: popIn(t, T.grind, 0.22) * inS(t, T.grind, T.gums),
    gums: popIn(t, T.gums, 0.24) * inS(t, T.gums, S3),
    tiny: popIn(t, T.tiny, 0.24) * inS(t, T.tiny, S4B),
    sand: popIn(t, T.sandpaper, 0.24) * inS(t, T.sandpaper, S5),
    flat: popIn(t, T.flat, 0.24) * inS(t, T.flat, S6),
    oneSet: popIn(t, T.one - 0.05, 0.26) * inS(t, T.one, S7),
    forLife: popIn(t, 15.85, 0.26) * inS(t, 15.85, S7),
    click: pulse(t, POPIN, 0.5) * inS(t, POPIN, PUSH_T),
    chatter: popIn(t, CHAT0 + 0.05, 0.2) * inS(t, CHAT0, GRAB),
  };
  const zoomS = popIn(t, S4 + 0.28, 0.3) * inS(t, S4, S4B) * (1 - seg(t, S4B - 0.12, S4B));
  const xrS = popIn(t, XR, 0.3) * inS(t, XR, S6) * (1 - seg(t, S6 - 0.12, S6));
  const huntS = popIn(t, T.in - 0.05, 0.26) * inS(t, S3, S4) * (1 - seg(t, S4 - 0.12, S4));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: WATER}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={2600} paper={false}><FarReef /></Layer>
      <Layer cam={cam} z={1800} paper={false}><Rays t={t} /></Layer>
      <Layer cam={cam} z={1000}><Seabed t={t} />{t >= S4B && t < S5 ? <Plank t={t} smooth={plankSmooth} /> : null}{t >= S7 ? <Clam open={clamOpen} /> : null}</Layer>
      <Layer cam={cam} z={1000} paper={false}><Drift t={t} /></Layer>
      <Layer cam={cam} z={1000}>
        <Orca t={t} o={O} uid={uid + 'o'} />
        {t >= H2A && t < S4 ? <Orca t={t} o={{...O, s: 0.28, x: O.x + 330, y: O.y + 120}} uid={uid + 'o2'} /> : null}
        {t >= S3 && t < S4 ? <W><g>{MINIS.map((mm, i) => {
          const e = eatenAt(i); if (t >= e) return null;
          const flee = seg(t, e - 0.35, e);
          return <MiniShark key={i} i={i} t={t} x={mm.x + (mm.hunt === 1 ? 30 : -30) * flee} y={mm.y + 6 * Math.sin(t * 3 + i)} flip={mm.hunt === 2} />;
        })}</g></W> : null}
        {!before ? <Shark t={t} S={S} uid={uid + 's'} /> : null}
        {t >= S4B && t < S5 ? <Sawdust t={t} at={(tt) => sandX(tt) - 0.5 * 120} /> : null}
        {g.x < 5000 ? <Guy t={t} g={g} /> : null}
        {mouthGroup('back')}
        {before ? <Shark t={t} S={S} uid={uid + 's'} /> : null}
        {mouthGroup('front')}
        {/* in frame 0 his hands grip the shark's tail: draw the arms again over the shark */}
        {before ? <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`}>{[[SA, g.hA, 1], [SB, g.hB, -1]].map(([S0, H0, sd], i) => {
          const Sp = S0 as P2, Hp = H0 as P2; const E = ik(Sp, Hp, ARM, ARM, (Hp[1] > -80 ? 1 : -1) * (sd as number)), C = ctrl(Sp, E, Hp);
          return <g key={i}><Tube d={`M ${P(Sp)} Q ${P(C)} ${P(Hp)}`} w={29} fill="#FFFFFF" /><Hand x={Hp[0]} y={Hp[1]} a={angOf(sub(Hp, C))} /></g>;
        })}</g></W> : null}
        {chatPos ? <Chatter x={chatPos[0]} y={chatPos[1]} s={t < GRAB ? 0.9 : lerp(0.9, 0.6, seg(t, GRAB, POPIN))} open={chatOpen} rot={t < GRAB ? 6 * Math.sin(t * 30) : 0} /> : null}
        {chunkP ? <W><g transform={`translate(${chunkP[0].toFixed(1)} ${chunkP[1].toFixed(1)}) rotate(${chunkP[2].toFixed(0)})`}>
          <path d="M -20 -12 Q 4 -20 22 -6 L 16 14 Q -4 20 -20 10 Z" fill={SHARK} stroke={INK} strokeWidth={4} /></g></W> : null}
        <W>{dust}{sweat}</W>
        <W>
          {t > TEAR && t < TEAR + 0.6 ? [0, 1, 2].map((i) => <Star key={i} x={MOUTH0[0] + [-70, 70, 10][i]} y={MOUTH0[1] + [-40, -30, 50][i]} s={pulse(t, TEAR + i * 0.05, 0.3) * 0.45} rot={t * 300} />) : null}
          {t > POPIN && t < PUSH_T ? [0, 1].map((i) => { const p = headPt(g, [i ? 52 : -40, 10]); return <Star key={'s' + i} x={p[0]} y={p[1] - 20} s={pulse(t, GRIN + i * 0.08, 0.4) * 0.45} rot={t * 200} />; }) : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        <Txt x={112} y={-325} s={sk.chomp} text="CHOMP" size={64} rot={-8} fill={GOLD} />
        <Txt x={150} y={-150} s={sk.rip} text="RIP" size={70} rot={8} fill="#FFFFFF" />
        <Txt x={-150} y={-330} s={sk.easy} text="EASY" size={56} rot={-6} fill={GOLD} />
        <Txt x={0} y={-425} s={sk.grind} text="GRIND" size={42} rot={-6} fill={GOLD} />
        <Txt x={0} y={-425} s={sk.gums} text="TO THE GUMS" size={33} rot={-4} fill={RED} />
        
        <Txt x={60} y={-190} s={sk.sand} text="SANDPAPER" size={62} rot={-5} fill={GOLD} />
        <Txt x={60} y={-385} s={sk.flat} text="FLAT" size={70} rot={6} fill={RED} />
        <Txt x={-150} y={70} s={sk.chatter} text="CHATTER" size={50} rot={-6} fill="#FFFFFF" />
        <Txt x={-110} y={-250} s={sk.click} text="CLICK" size={56} rot={-7} fill={GOLD} />
      </Layer>}
      {thumb ? null : <>
        <Meter label="SHARKS EATEN" val={String(eatenCount)} sub="IN 2 HUNTS" col={RED} s={huntS} top={560} left={540} bump={hit(t, eatenAt(15), 1, 6)} />
        <SkinZoom t={t} s={zoomS} />
        {zoomS > 0.01 ? <Big text="ZOOM: SHARK SKIN" left={540} top={820} s={zoomS} size={62} rot={-3} /> : null}
        <Big text="TINY TEETH" left={560} top={1560} s={sk.tiny} size={104} rot={-4} color={GOLD} />
        <ToothXRay t={t} s={xrS} />
        {xrS > 0.01 ? <Big text="X-RAY: ORCA TEETH" left={540} top={985} s={xrS} size={58} rot={2} /> : null}
        <Card text="1 SET" top={540} left={380} color={GOLD} rot={-5} size={100} s={sk.oneSet} />
        <Card text="FOR LIFE" top={560} left={760} color="#fff" rot={6} size={60} s={sk.forLife} />
        <CommentBubble t={t} text="what if you had a killer whale's teeth??" handle="@chompy_doodle" likes="3.4K" y={272} out={1.5} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so + 0.02} until={PUSH_T - 0.4} text="What would you bite first?" />
      </>}
    </AbsoluteFill>
  );
};

export const orcaCues = (): Cue[] => {
  const bed: Cue[] = Array.from({length: 6}, (_, i) => ({f: 'underwater.wav', at: i * 3.8, db: -29}));
  const gulps: Cue[] = MINIS.map((_, i) => ({f: i % 3 ? 'chomp.wav' : 'gulp.wav', at: eatenAt(i), db: i % 3 ? -24 : -26, to: i % 3 ? undefined : 0.35} as Cue));
  const ticks: Cue[] = MINIS.map((_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: eatenAt(i) + 0.02, db: i === 15 ? -20 : -30}));
  const cues: Cue[] = [
    ...bed,
    // frame 0: the bite - chomp + a splash; the shark thrashes; the tail tears off
    {f: 'chomp.wav', at: 0, db: -6}, {f: 'splash.wav', at: 0, db: -15}, {f: 'bubbles.wav', at: 0.1, db: -22},
    {f: 'rip_short.wav', at: TEAR - 0.04, db: -15}, {f: 'whoosh.wav', at: TEAR + 0.02, db: -23}, {f: 'bubblestream.wav', at: TEAR + 0.05, db: -22},
    {f: 'gnaw.wav', at: 1.3, db: -34, to: 1.2}, {f: 'pop.wav', at: 1.55, db: -26},
    // close-up: chewing, then the grind down to the gums
    {f: 'whoosh.wav', at: S2 - 0.02, db: -31}, {f: 'gnaw.wav', at: S2 + 0.05, db: -30, to: 0.6},
    {f: 'grind.wav', at: GR0, db: -19}, {f: 'grind.wav', at: GR0 + 0.6, db: -21, to: 0.6}, {f: 'pop.wav', at: T.grind, db: -25},
    {f: 'pfft.wav', at: SPIT, db: -19}, {f: 'squeak.wav', at: T.gums + 0.05, db: -24}, {f: 'sad_trombone.wav', at: 4.66, db: -31, to: 0.5},
    // the hunts: 16 gulps, a tick each, ding at 16
    {f: 'whoosh.wav', at: S3 - 0.02, db: -30}, {f: 'pop.wav', at: T.in - 0.05, db: -24}, {f: 'whoosh.wav', at: H1A + 0.1, db: -26}, {f: 'whoosh.wav', at: H2A + 0.05, db: -26},
    ...gulps, ...ticks, {f: 'ding.mp3', at: eatenAt(15) + 0.04, db: -22},
    // skin zoom: tiny teeth
    {f: 'whoosh.wav', at: S4 - 0.02, db: -30}, {f: 'zap.wav', at: S4 + 0.28, db: -27, to: 0.4}, {f: 'scanner.wav', at: S4 + 0.32, db: -35, to: 1.2},
    {f: 'shimmer.wav', at: T.tiny - 0.05, db: -24}, {f: 'pop.wav', at: T.tiny, db: -24},
    // sanding gag
    {f: 'whoosh.wav', at: S4B - 0.02, db: -30}, ...STROKES.map((s0) => ({f: 'sand.wav', at: s0, db: -19} as Cue)), {f: 'pop.wav', at: T.sandpaper, db: -25},
    {f: 'ding.mp3', at: SHINE, db: -22}, {f: 'crowd_laugh.wav', at: SHINE + 0.08, db: -26, to: 1.1},
    // the orca laughs, its teeth are flat; X-ray
    {f: 'whoosh.wav', at: S5 - 0.02, db: -31}, {f: 'giggle.mp3', at: LAUGH, db: -27, to: 0.7}, {f: 'record_scratch.wav', at: OOPS - 0.02, db: -27, to: 0.3},
    {f: 'zap.wav', at: XR, db: -27, to: 0.4}, {f: 'grind.wav', at: XR + 0.3, db: -26, to: 0.7}, {f: 'pop.wav', at: T.flat, db: -23},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 6})),
    // both glum: 1 SET
    {f: 'whoosh.wav', at: S6 - 0.02, db: -31}, {f: 'pop.wav', at: T.one - 0.04, db: -22}, {f: 'pop.wav', at: 15.85, db: -25}, {f: 'crowd_aww.wav', at: 15.7, db: -29, to: 1.0},
    // the clam, the chattering spare set, CLICK, grin, the shark comes back, lunge
    {f: 'whoosh.wav', at: S7 - 0.02, db: -31}, {f: 'creak.wav', at: CLAM0, db: -26, to: 0.35}, {f: 'chatter.wav', at: CHAT0, db: -20}, {f: 'click.wav', at: POPIN, db: -14},
    {f: 'shimmer.wav', at: GRIN, db: -23}, {f: 'whoosh.wav', at: SHARK_IN, db: -27}, {f: 'whoosh.wav', at: LUNGE, db: -24},
    {f: 'whoosh.wav', at: PUSH_T - 0.05, db: -24},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const OrcaFx: React.FC = () => <SoundLayer cues={orcaCues()} />;
export const OrcaVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<OrcaScene t={0} uid="s" />}>
        <OrcaScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="orca/vo/tight.mp3" voiceAt={0.1} cues={orcaCues()} />
    </AbsoluteFill>
  );
};
export const OrcaWide: React.FC = () => <WideFit.Provider value={0.72}><OrcaVideo /></WideFit.Provider>;
void HEAD_R; void clamp; void eout; void Card; void eio; void SB;
