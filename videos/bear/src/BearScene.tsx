// "What if you could hibernate like a bear?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: in a cave he and a big brown bear sit on a leaf bed fast asleep, snoring, a blizzard outside the cave mouth and the
// month card flipping NOV -> APR (SLEEP ALL WINTER). Spring: the snow stops, the alarm clock rings (RIIING).
// 1.95 close-up: he jumps up, stretches, his legs go wobbly like noodles and he folds onto the floor face first (THUD, TOO WEAK)
// while the bear sleeps on. 4.2: the bear stands up and stretches, DAY 0 -> 110, its STRENGTH meter only drops to 71 %
// (STILL STRONG, it flexes). 8.95: him in bed, DAY 0 -> 90 (3 MONTHS), YOU 100 -> 46 % beside BEAR 71 %, a tiny dumbbell
// wobbles and drops (HALF GONE). 11.75: spring meadow, the bear walks out and munches berries. 13.45: he crawls to a fridge
// in the grass, can't pull the door open (STUCK), the bear flicks it open - the door BONKs him, the bear takes a fish (laugh).
// 15.3: back in the cave he flops onto the leaf bed, the bear sits, yawns, snow starts again - the last line "So he goes back
// to sleep." is spoken over the opening picture = frame 0 (LOOP WITHOUT AN ENDING, CLAUDE.md 2026-12-02).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sweat} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, Big, GOLD, RED, Hand, Tube, wavyD, rot2, mixC, Mood} from './rig';
import {Bear, BS, B0, bearPt, bearHead} from './bear';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.15, the rest 1.1 / 1.08, the last 1.05; word times refined
// with scripts/refine_words.py). The last word ends 16.94 s; the composition ends 0.25 s later.
export const DURATION = 17.19;
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  sleep: 0.13, winter: 0.74, bear: 1.30, wake: 2.30, barely: 2.61, stand: 3.28,
  after: 4.25, hundred: 4.54, days: 5.16, den: 5.81, bear2: 6.65, loses: 7.04, third: 7.82, strength: 8.21,
  three: 9.06, months: 9.22, bed: 9.66, people: 10.30, lose: 10.54, half: 11.08,
  walks: 12.19, eat: 12.73, crawl: 13.90, fridge: 14.32,
  so: 15.31, goes: 16.02, sleep2: 16.57,
  cta: 11.45,
};
const CUT_B = 1.95, CUT_C = 4.2, CUT_D = 8.95, CUT_E = 11.75, CUT_F = 13.45, CUT_G = 15.3;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : 'G');

// ---------- colours ----------
const ROCK = '#8E7F70', ROCK_DK = '#6F6255', ROCK_LT = '#A89A8A', CFLOOR = '#7B6654', CFLOOR_DK = '#66523F';
const LEAF = ['#E08A3C', '#C9652B', '#E9B44C', '#B8542A'];
const SKY_W = '#C7D2DE', SKY_S = '#BFE3F5', SNOW = '#F4F7FB', GRASS = '#8FD16A', GRASS_DK = '#6DB04C', PINE = '#3E7A4E';
const WALLB = '#DDE7F3', WALLB_ST = '#CBD9EA', BLANKET = '#6FA8DC', BLANKET_DK = '#4F88BE', WOOD = '#B9773F', WOOD_DK = '#8E5528';
const MEADOW_SKY = '#BFE3F5';
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// ====================================================================================================================
// the opening picture as a function of the opening clock tau (tau < 0 = the last shot G, 0..1.95 = shot A)
// ====================================================================================================================
const GX = -130, GSC = 1.15;
const GUY_SIT: GS = {...G0, x: GX, y: -24, s: GSC, mood: 'sleep', look: [0, 0.2], tilt: 10, hA: [-60, 18], hB: [60, 18], fA: [-62, 14], fB: [62, 14]};
const BX = 135, BY = -6, BSC = 0.8;
const BEAR_SIT: BS = {...B0, x: BX, y: BY, s: BSC, sit: 1, mood: 'sleep', pawL: [-62, -168], pawR: [62, -168], tilt: -8, breathe: 1};
/** lying on his side on the floor, head to the right (the crawl / collapsed pose), local arm targets */
const lieGuy = (x: number, y: number, ph: number, k: number): GS => {
  const a = Math.sin(ph), b = Math.sin(ph + Math.PI);
  return {...G0, x, y, s: GSC, rot: 80, tilt: -58, mood: 'worry', look: [0.6, -0.4], legW: 0.8, legPh: ph,
    hA: [-30 + 10 * a * k, -205 - 45 * a * k], hB: [30 + 10 * b * k, -205 - 45 * b * k], fA: [-20, 72], fB: [22, 66]};
};
const lerpGS = (a: GS, b: GS, u: number): GS => ({...(u < 0.5 ? a : b), x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), s: lerp(a.s, b.s, u), rot: lerp(a.rot, b.rot, u),
  tilt: lerp(a.tilt, b.tilt, u), hA: lp2(a.hA, b.hA, u), hB: lp2(a.hB, b.hB, u), fA: lp2(a.fA, b.fA, u), fB: lp2(a.fB, b.fB, u), look: lp2(a.look, b.look, u),
  legW: lerp(a.legW ?? 0, b.legW ?? 0, u), sq: lerp(a.sq, b.sq, u)});
const SPRING0 = 1.32, SPRING1 = 1.72, RING = 1.74;
/** winter (0) -> spring (1) outside the cave mouth */
const springOf = (tau: number) => (tau < 0 ? 1 - eio(seg(tau, -1.35, -0.45)) : eio(seg(tau, SPRING0, SPRING1)));
const snowOf = (tau: number) => (tau < 0 ? eio(seg(tau, -1.2, -0.25)) : 1 - seg(tau, SPRING0 - 0.1, SPRING0 + 0.3));
/** month index (10 = NOV): A flips NOV -> APR every 0.3 s; G flips MAY -> OCT on the way back to NOV at tau = 0 */
const monthOf = (tau: number) => (tau < 0 ? 10 + Math.ceil(tau / 0.24 - 1e-6) : Math.min(15, 10 + Math.floor(tau / 0.3)));
const openGuy = (tau: number): GS => {
  if (tau >= 0) {
    const g: GS = {...GUY_SIT, tilt: 10 + 3 * Math.sin(tau * 3.2), sq: 0.15 * Math.sin(tau * 3.2)};
    if (tau > RING + 0.1) { g.mood = 'pop'; g.tilt = 0; g.look = [0.6, 0.7]; g.sq = 0; }
    return g;
  }
  // G: lying in front of the bed -> flops up into the sitting pose -> dozes off
  const crawl = lieGuy(GX - 20, -30, (tau + 2) * 9, 1 - seg(tau, -1.55, -1.35));
  const sit: GS = {...GUY_SIT, mood: tau < -0.62 ? 'happy' : 'sleep', tilt: tau < -0.62 ? 0 : 10 * eio(seg(tau, -0.62, -0.2)) + 3 * Math.sin(tau * 3.2),
    sq: tau < -0.62 ? 0.5 * hit(tau, -1.02, 1, 8) : 0.15 * Math.sin(tau * 3.2) * seg(tau, -0.4, 0)};
  const u = eio(seg(tau, -1.35, -1.02));
  const g = lerpGS(crawl, sit, u);
  if (u > 0 && u < 1) g.y -= 70 * Math.sin(Math.PI * u);
  return g;
};
const openBear = (tau: number): BS => {
  if (tau >= 0) return {...BEAR_SIT, tilt: -8 + 2 * Math.sin(tau * 2.6)};
  // G: walks in from the right, sits, yawns, falls asleep
  const walk = 1 - seg(tau, -1.15, -1.05);
  const x = lerp(470, BX, eout(seg(tau, -1.9, -1.1)));
  const b: BS = {...BEAR_SIT, x, y: 0, sit: 0, mood: 'happy', walk, ph: tau * 14, breathe: 0, tilt: 0, pawL: [-118, -150], pawR: [118, -150]};
  const sit = eio(seg(tau, -1.05, -0.78));
  b.sit = sit; b.y = lerp(0, BY, sit);
  b.pawL = lp2([-118, -150], BEAR_SIT.pawL, sit); b.pawR = lp2([118, -150], BEAR_SIT.pawR, sit);
  if (tau > -0.72) { b.mood = 'yawn'; b.pawL = lp2(b.pawL, [-150, -380], Math.sin(Math.PI * seg(tau, -0.72, -0.22))); b.pawR = lp2(b.pawR, [150, -380], Math.sin(Math.PI * seg(tau, -0.72, -0.22))); }
  if (tau > -0.24) { b.mood = 'sleep'; b.tilt = -8 * eio(seg(tau, -0.24, -0.02)); b.breathe = 1; }
  return b;
};

// ====================================================================================================================
// props
// ====================================================================================================================
const CLOCK_X = -10;
const Clock: React.FC<{t: number; ring: number; x?: number; y?: number; rot?: number}> = ({t, ring, x = CLOCK_X, y = 0, rot = 0}) => {
  const j = ring * 4 * Math.sin(t * 90), hm = ring * 14 * Math.sin(t * 110);
  return (
    <W><g transform={`translate(${(x + j).toFixed(1)} ${y}) rotate(${rot + ring * 6 * Math.sin(t * 70)})`}>
      {[-1, 1].map((sd) => <path key={'l' + sd} d={`M ${sd * 22} -14 L ${sd * 30} 0`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
      {[-1, 1].map((sd) => <g key={sd} transform={`rotate(${sd * 28} 0 -46)`}><path d={`M ${sd * 8 - 15} -84 A 15 15 0 0 1 ${sd * 8 + 15} -84 Z`} fill={GOLD} stroke={INK} strokeWidth={5} /></g>)}
      <path d={`M 0 -86 L ${hm.toFixed(1)} -98`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cy={-46} r={36} fill="#E2453C" stroke={INK} strokeWidth={6} />
      <circle cy={-46} r={26} fill="#FFFDF6" stroke={INK} strokeWidth={4} />
      <path d="M 0 -46 V -64 M 0 -46 L 12 -40" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
    </g></W>
  );
};
/** a strength gauge (world space): a doodle tube on a stand, filled to pct */
const Meter: React.FC<{x: number; y: number; pct: number; label: string; col: string; s?: number}> = ({x, y, pct, label, col, s = 1}) => {
  const H = 300, Wd = 86, top = y - H;
  const fillH = (H - 16) * clamp(pct / 100);
  return (
    <W><g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <text x={x} y={top - 66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={INK}>{label}</text>
      <rect x={x - Wd / 2} y={top} width={Wd} height={H} rx={Wd / 2} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      <rect x={x - Wd / 2 + 8} y={y - 8 - fillH} width={Wd - 16} height={fillH} rx={(Wd - 16) / 2} fill={col} />
      {[0.25, 0.5, 0.75].map((u) => <path key={u} d={`M ${x - Wd / 2} ${y - H * u} h 22`} stroke={INK} strokeWidth={5} />)}
      <text x={x} y={top - 14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>{Math.round(pct)}%</text>
    </g></W>
  );
};
const Dumbbell: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -26 0 H 26" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M -26 0 H 26" stroke="#B9B9C4" strokeWidth={4} strokeLinecap="round" />
    {[-1, 1].map((sd) => <rect key={sd} x={sd * 30 - 8} y={-16} width={16} height={32} rx={5} fill="#5B5B6B" stroke={INK} strokeWidth={4.5} />)}
  </g>
);
const Fish: React.FC = () => (
  <g transform="translate(0 -6) rotate(-70)">
    <path d="M -34 0 Q -6 -22 26 0 Q -6 22 -34 0 Z" fill="#8EC6E8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 24 0 L 44 -16 L 44 16 Z" fill="#8EC6E8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={-20} cy={-4} r={4} fill={INK} />
  </g>
);
const Berries: React.FC = () => (
  <g>{[[-10, 0], [8, -4], [0, 12], [14, 10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#D93A5A" stroke={INK} strokeWidth={3.5} />)}</g>
);
/** rising sleep Zs over a head */
const Zs: React.FC<{t: number; x: number; y: number; k: number; s?: number}> = ({t, x, y, k, s = 1}) => k > 0.02 ? (
  <W><g opacity={k}>{[0, 1, 2].map((i) => {
    const u = (t * 0.75 + i / 3) % 1;
    return <text key={i} x={x + 40 * u * s + 10 * Math.sin(u * 6)} y={y - 130 * u * s} fontFamily={FONT} fontWeight={900} fontSize={(30 + 26 * u) * s} fill="#FFFFFF"
      stroke={INK} strokeWidth={6 * s} style={{paintOrder: 'stroke'}} opacity={Math.sin(Math.PI * u)} textAnchor="middle">Z</text>;
  })}</g></W>) : null;

// ====================================================================================================================
// sets
// ====================================================================================================================
const MOUTH_D = 'M -200 0 L -200 -300 C -200 -470 220 -470 220 -300 L 220 0 Z';
const Flakes: React.FC<{t: number; k: number}> = ({t, k}) => k > 0.02 ? (
  <g opacity={k}>{Array.from({length: 46}, (_, i) => {
    const sp = 120 + 80 * rnd(i * 1.7), x0 = -230 + 470 * rnd(i * 3.3), ph = rnd(i * 5.1);
    const y = -520 + ((t * sp + ph * 560) % 560), x = x0 + 18 * Math.sin(t * 2 + i) + (t * 60) % 40;
    return <circle key={i} cx={x} cy={y} r={5 + 4 * rnd(i * 2.9)} fill="#FFFFFF" stroke="#9AA9B8" strokeWidth={1.5} />;
  })}</g>) : null;
const Cave: React.FC<{t: number; uid: string; spring: number; snow: number}> = ({t, uid, spring, snow}) => (
  <W><g>
    <rect x={-3000} y={-2600} width={6000} height={2600} fill={ROCK} />
    {Array.from({length: 26}, (_, i) => <ellipse key={i} cx={-700 + 1400 * rnd(i * 2.1)} cy={-1000 + 980 * rnd(i * 4.7)} rx={50 + 60 * rnd(i)} ry={30 + 30 * rnd(i * 3)}
      fill={i % 3 ? ROCK_DK : ROCK_LT} opacity={0.55} />)}
    {/* the cave mouth: outside */}
    <clipPath id={`cm${uid}`}><path d={MOUTH_D} /></clipPath>
    <g clipPath={`url(#cm${uid})`}>
      <rect x={-260} y={-520} width={540} height={540} fill={mixC(SKY_W, SKY_S, spring)} />
      {spring > 0.02 ? <g opacity={spring}><circle cx={140} cy={-370} r={42} fill={GOLD} stroke={INK} strokeWidth={5} />
        {Array.from({length: 8}, (_, i) => { const a = i * Math.PI / 4 + t; return <path key={i} d={`M ${140 + 54 * Math.cos(a)} ${-370 + 54 * Math.sin(a)} L ${140 + 72 * Math.cos(a)} ${-370 + 72 * Math.sin(a)}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />; })}</g> : null}
      {[[-150, 1], [-40, 0.8], [90, 1.1], [180, 0.9]].map(([x, s], i) => <g key={i} transform={`translate(${x} -140) scale(${s})`}>
        <path d="M 0 -150 L 52 0 L -52 0 Z" fill={PINE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 0 -150 L 22 -86 Q 0 -74 -22 -86 Z" fill="#FFFFFF" opacity={1 - spring} />
      </g>)}
      <rect x={-260} y={-140} width={540} height={160} fill={mixC(SNOW, GRASS, spring)} />
      <path d="M -260 -140 H 280" stroke={INK} strokeWidth={5} />
      {spring > 0.3 ? [[-120, -90], [-10, -60], [120, -100], [60, -30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={i % 2 ? '#FFFFFF' : '#F6C244'} stroke={INK} strokeWidth={2.5} opacity={spring} />) : null}
      <Flakes t={t} k={snow} />
    </g>
    <path d={MOUTH_D} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {/* floor */}
    <rect x={-3000} y={0} width={6000} height={1200} fill={CFLOOR} />
    <path d="M -3000 0 H 3000" stroke={INK} strokeWidth={8} />
    {Array.from({length: 18}, (_, i) => <ellipse key={i} cx={-600 + 1200 * rnd(i * 6.3)} cy={60 + 200 * rnd(i * 2.2)} rx={26} ry={9} fill={CFLOOR_DK} />)}
  </g></W>
);
/** the leaf bed they sit on */
const LeafBed: React.FC = () => (
  <W><g>{Array.from({length: 34}, (_, i) => {
    const x = -290 + 560 * rnd(i * 2.7), y = -14 + 30 * rnd(i * 5.9), a = 360 * rnd(i * 1.3);
    return <ellipse key={i} cx={x} cy={y} rx={30} ry={13} transform={`rotate(${a.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})`} fill={LEAF[i % 4]} stroke={INK} strokeWidth={3.5} />;
  })}</g></W>
);
const BED_X = -2400;
const Bedroom: React.FC<{t: number; night: number}> = ({t, night}) => (
  <W><g>
    <rect x={BED_X - 1500} y={-2600} width={3000} height={2600} fill={WALLB} />
    {Array.from({length: 22}, (_, i) => <rect key={i} x={BED_X - 1500 + i * 140} y={-2600} width={40} height={2600} fill={WALLB_ST} />)}
    <rect x={BED_X - 120} y={-610} width={240} height={200} rx={10} fill={mixC('#BFE3F5', '#1F2A55', night)} stroke={INK} strokeWidth={8} />
    <circle cx={BED_X - 120 + 240 * ((t * 1.4) % 1)} cy={-520 + 40 * Math.sin(Math.PI * ((t * 1.4) % 1))} r={20} fill={night > 0.5 ? '#F4F1D0' : GOLD} stroke={INK} strokeWidth={4} />
    <rect x={BED_X - 120} y={-610} width={240} height={200} rx={10} fill="none" stroke={INK} strokeWidth={8} />
    <rect x={BED_X - 1500} y={0} width={3000} height={1200} fill="#D9A66A" />
    <path d={`M ${BED_X - 1500} 0 H ${BED_X + 1500}`} stroke={INK} strokeWidth={8} />
    {/* headboard */}
    <rect x={BED_X - 190} y={-330} width={380} height={300} rx={40} fill={WOOD} stroke={INK} strokeWidth={8} />
    <rect x={BED_X - 160} y={-300} width={320} height={60} rx={20} fill={WOOD_DK} opacity={0.5} />
    <ellipse cx={BED_X} cy={-200} rx={120} ry={46} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
  </g></W>
);
const Blanket: React.FC = () => (
  <W><g>
    <path d={`M ${BED_X - 205} -100 Q ${BED_X} -122 ${BED_X + 205} -100 L ${BED_X + 215} 10 L ${BED_X - 215} 10 Z`} fill={BLANKET} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${BED_X - 200} -76 Q ${BED_X} -96 ${BED_X + 200} -76`} stroke="#FFFFFF" strokeWidth={10} fill="none" />
    {[-120, -20, 90].map((x) => <path key={x} d={`M ${BED_X + x} -50 q 20 30 0 55`} stroke={BLANKET_DK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    {[-180, 160].map((x) => <rect key={x} x={BED_X + x} y={10} width={22} height={-10 + 10} fill={WOOD} />)}
  </g></W>
);
const MX0 = 2600;                                // the cave on the meadow
const FR_X = 3000, FR_W = 112, FR_H = 290;       // the fridge (hinge on the left)
const Meadow: React.FC<{t: number}> = ({t}) => (
  <W><g>
    <rect x={1500} y={-2600} width={3000} height={2600} fill={MEADOW_SKY} />
    <circle cx={3350} cy={-640} r={60} fill={GOLD} stroke={INK} strokeWidth={6} />
    {[[2150, -560], [3650, -600]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 40 -50 80 0 q 30 -30 60 0 q 30 30 0 40 h -140 q -30 -10 0 -40`} fill="#FFFFFF" stroke={INK} strokeWidth={5} transform={`translate(${(t * 12) % 30} 0)`} />)}
    {/* the cave mound */}
    <path d={`M ${MX0 - 360} 0 C ${MX0 - 330} -360 ${MX0 + 300} -380 ${MX0 + 340} 0 Z`} fill={ROCK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${MX0 - 120} 0 L ${MX0 - 120} -130 C ${MX0 - 120} -230 ${MX0 + 120} -230 ${MX0 + 120} -130 L ${MX0 + 120} 0 Z`} fill="#2E2620" stroke={INK} strokeWidth={7} />
    {[[3600, 1], [1980, 1.2]].map(([x, s], i) => <g key={i} transform={`translate(${x} 0) scale(${s})`}>
      <rect x={-22} y={-200} width={44} height={200} fill={WOOD} stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-260} r={110} fill={GRASS_DK} stroke={INK} strokeWidth={7} />
    </g>)}
    <rect x={1500} y={0} width={3000} height={1200} fill={GRASS} />
    <path d="M 1500 0 H 4500" stroke={INK} strokeWidth={8} />
    {Array.from({length: 40}, (_, i) => { const x = 1600 + 2800 * rnd(i * 3.7), y = 30 + 300 * rnd(i * 1.9); return <path key={i} d={`M ${x - 10} ${y} l 5 -16 l 5 12 l 5 -14 l 5 18`} stroke={GRASS_DK} strokeWidth={4} fill="none" strokeLinejoin="round" />; })}
    {/* berry bush */}
    <g transform="translate(3380 0)">
      {[[-60, -60, 70], [40, -70, 80], [-10, -120, 70], [80, -30, 50], [-90, -20, 50]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={GRASS_DK} stroke={INK} strokeWidth={6} />)}
      {[[-50, -80], [30, -110], [60, -50], [-20, -140], [-80, -40], [10, -60]].map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r={10} fill="#D93A5A" stroke={INK} strokeWidth={3.5} />)}
    </g>
  </g></W>
);
/** the fridge in the grass; door angle a in degrees (0 shut .. 165 wide open, swinging out to the left) */
const Fridge: React.FC<{a: number; rattle: number; t: number; fish: boolean}> = ({a, rattle, t, fish}) => {
  const w = FR_W * Math.cos((a * Math.PI) / 180), jx = rattle * 3 * Math.sin(t * 80);
  const doorX0 = Math.min(FR_X, FR_X + w), doorW = Math.max(8, Math.abs(w));
  return (
    <W><g transform={`translate(${jx.toFixed(1)} 0)`}>
      <rect x={FR_X} y={-FR_H} width={FR_W} height={FR_H} rx={14} fill="#F2F5F8" stroke={INK} strokeWidth={8} />
      {a > 3 ? <g>
        <rect x={FR_X + 10} y={-FR_H + 10} width={FR_W - 20} height={FR_H - 20} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        {[-200, -120].map((y) => <path key={y} d={`M ${FR_X + 10} ${y} H ${FR_X + FR_W - 10}`} stroke="#9FB4C8" strokeWidth={5} />)}
        {fish ? <g transform={`translate(${FR_X + FR_W / 2} -160) rotate(70)`}><Fish /></g> : null}
        <circle cx={FR_X + 30} cy={-235} r={12} fill="#F6C244" stroke={INK} strokeWidth={3} /><rect x={FR_X + 60} y={-100} width={30} height={40} rx={5} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
      </g> : null}
      <rect x={doorX0} y={-FR_H} width={doorW} height={FR_H} rx={12} fill={a > 90 ? '#DCE3EA' : '#F2F5F8'} stroke={INK} strokeWidth={8} />
      {a < 90 ? <rect x={FR_X + w - 22} y={-200} width={10} height={70} rx={5} fill="#9FB4C8" stroke={INK} strokeWidth={4} /> : null}
      {a < 90 ? <path d={`M ${FR_X + 6} ${-FR_H + 100} H ${FR_X + w - 6}`} stroke={INK} strokeWidth={5} /> : null}
    </g></W>
  );
};

// ====================================================================================================================
// per-shot states
// ====================================================================================================================
type ST = {g?: GS; b?: BS; ring: number; zG: number; zB: number; armD?: {hand: P2; w: number}; bell?: number; door?: number; rattle?: number; fish?: boolean};
const FALL0 = 2.7, FALL1 = 3.3;
const collapsed = (t: number): GS => {
  const g: GS = {...G0, x: GX + 20, y: -22, s: GSC, rot: 76, tilt: -50, mood: 'dizzy', look: [0, 0], legW: 1.2, legPh: t * 2,
    hA: [-70, -150], hB: [70, -190], fA: [-30, 70], fB: [30, 64]};
  return g;
};
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') {
    const tau = sh === 'G' ? t - TLAST : t;
    const ring = tau > RING ? 1 : 0;
    return {g: openGuy(tau), b: openBear(tau), ring, zG: tau < 0 ? seg(tau, -0.45, -0.1) : 1 - seg(tau, RING, RING + 0.1), zB: tau < 0 ? seg(tau, -0.32, -0.1) : 1};
  }
  if (sh === 'B') {
    const sit: GS = {...GUY_SIT, mood: 'pop', tilt: 0, look: [0.6, 0.7]};
    const UP0 = 2.22, UP1 = 2.4;
    const stand: GS = {...G0, x: GX, y: -80, s: GSC, mood: 'joy', look: [0, -0.3], hA: [-90, -230], hB: [90, -230], fA: [-26, 70], fB: [26, 70]};
    let g = lerpGS(sit, stand, eout(seg(t, UP0, UP1)));
    if (t < UP0) { g.hB = lp2(sit.hB, [100, 40], eio(seg(t, 2.0, 2.16))); g.mood = 'shock'; }
    if (t >= UP1) {
      const stretch = Math.sin(Math.PI * seg(t, UP1, 2.75));
      g.hA = lp2([-80, -200], [-110, -250], stretch); g.hB = lp2([80, -200], [110, -250], stretch);
      g.mood = t < 2.75 ? 'joy' : 'pop';
      // legs go wobbly, then fold
      const wob = seg(t, FALL0 - 0.1, FALL0 + 0.35);
      g.legW = 1.3 * wob; g.legPh = t * 18;
      g.x += 6 * wob * Math.sin(t * 22);
      g.y = -80 + 26 * eio(seg(t, FALL0, FALL0 + 0.45));
      g.fA = lp2([-26, 70], [-48, 42], wob); g.fB = lp2([26, 70], [48, 42], wob);
      g.hA = lp2(g.hA, [-120, -60], eio(seg(t, 2.8, 3.05))); g.hB = lp2(g.hB, [120, -80], eio(seg(t, 2.8, 3.05)));
      if (t > 2.8) g.mood = 'worry';
      const fall = eio(seg(t, 3.08, FALL1));
      if (fall > 0) { g = lerpGS(g, collapsed(t), fall); g.mood = fall < 0.9 ? 'shock' : 'oof'; }
      if (t > FALL1 + 0.3) g.mood = 'dizzy';
      if (fall > 0.95) { g.sq = -0.4 * hit(t, FALL1, 1, 9); }
    }
    return {g, b: {...BEAR_SIT, tilt: -8 + 2 * Math.sin(t * 2.6)}, ring: t < UP0 ? 1 : 0, zG: 0, zB: 1, bell: t > FALL1 ? hit(t, FALL1, 1, 4) : 0};
  }
  if (sh === 'C') {
    const b: BS = {...BEAR_SIT};
    const up = eio(seg(t, 4.32, 4.72));
    b.sit = up > 0.5 ? 0 : 1 - up * 2 + 0; b.sit = 1 - up; b.y = lerp(BY, 0, up);
    b.mood = t < 4.4 ? 'sleep' : t < 5.3 ? 'yawn' : 'happy'; b.breathe = 0; b.tilt = 0;
    const st = Math.sin(Math.PI * seg(t, 4.6, 5.4));
    b.pawL = lp2([-118, -160], [-170, -440], st); b.pawR = lp2([118, -160], [170, -440], st);
    if (t > 7.75) {          // flexes
      const f = eout(seg(t, 7.75, 8.0));
      b.pawR = lp2(b.pawR, [150, -360], f); b.mood = 'smug'; b.tilt = 6 * f; b.sq = 0.3 * hit(t, 8.0, 1, 8);
      b.pawL = lp2(b.pawL, [-120, -200], f);
    }
    if (t > 8.5) b.lookX = -1;
    return {g: collapsed(t), b, ring: 0, zG: 0, zB: seg(4.4 - t, 0, 0.1)};
  }
  if (sh === 'D') {
    const g: GS = {...G0, x: BED_X, y: 30, s: GSC, mood: 'sleep', look: [0, 0], tilt: 0, hA: [-50, -60], hB: [50, -60], fA: [-15, -60], fB: [15, -60]};
    if (t > 9.75) { g.mood = 'hold'; g.look = [0.9, -0.3]; }
    if (t > 10.2) g.mood = 'focus';
    if (t > 11.0) { g.mood = 'worry'; g.look = [0.6, -0.8]; }
    if (t > 11.32) { g.mood = 'oof'; }
    // the dumbbell arm: rises from the blanket, wobbles, drops
    const lift = eout(seg(t, 10.2, 10.75)) * (1 - eio(seg(t, 11.15, 11.3)));
    const hand: P2 = [BED_X + 120, lerp(-90, -260, lift)];
    return {g, ring: 0, zG: t < 9.6 ? 1 : 0, zB: 0, armD: {hand, w: seg(t, 10.4, 10.9)}};
  }
  if (sh === 'E') {
    const walkU = seg(t, 11.8, 12.62);
    const b: BS = {...B0, x: lerp(MX0 + 40, 3200, eio(walkU)), y: 0, s: 0.72, mood: 'happy', walk: walkU > 0 && walkU < 1 ? 1 : 0, ph: t * 13, pawL: [-118, -150], pawR: [118, -150]};
    if (t > 12.62) {
      const eat = eout(seg(t, 12.62, 12.8));
      b.pawR = lp2([118, -150], [40, -330], eat); b.mood = 'chew'; b.holdR = t < 13.1 ? <Berries /> : null;
      b.lookX = 0.5; b.tilt = 4 * Math.sin(t * 9);
    }
    return {b, ring: 0, zG: 0, zB: 0};
  }
  // F: the crawl to the fridge
  const crawlU = seg(t, 13.48, 14.3);
  const hipX = lerp(2620, 2780, eio(crawlU));
  const g = lieGuy(hipX, -30, t * 10, crawlU > 0 && crawlU < 1 ? 1 : 0);
  g.mood = 'focus';
  const PULL0 = 14.38, PULL1 = 14.86, OPEN0 = 14.9, OPEN1 = 15.02;
  if (t > 14.3) {
    // reaches for the handle (local coords of the rotated rig: up = towards the fridge)
    const r = eout(seg(t, 14.3, 14.44));
    g.hB = lp2(g.hB, [-150, -245 + 5 * Math.sin(t * 40) * seg(t, PULL0, PULL1)], r); g.hA = lp2(g.hA, [30, -200], r);
    g.armW = seg(t, PULL0, PULL0 + 0.15) * (1 - seg(t, PULL1, PULL1 + 0.1));
    g.mood = t < PULL0 ? 'focus' : t < PULL1 ? 'hold' : 'worry';
  }
  const a = 165 * eout(seg(t, OPEN0, OPEN1));
  const bonk = t > OPEN0 + 0.06;
  if (bonk) { g.mood = 'dizzy'; g.tilt = -58 + 14 * hit(t, OPEN0 + 0.06, 1, 6); g.hB = [-40, -170]; g.armW = 0; }
  const b: BS = {...B0, x: 3215, y: 0, s: 0.72, mood: 'happy', pawL: [-118, -150], pawR: [118, -150], holdR: <Berries />};
  b.mood = 'chew';
  if (t > 14.62) { b.mood = 'deadpan'; b.lookX = -1; b.pawL = lp2([-118, -150], [-195, -150], eio(seg(t, 14.7, OPEN0))); }
  if (t > OPEN0) { b.pawL = lp2([-195, -150], [-160, -175], eio(seg(t, OPEN0, OPEN1 + 0.08))); }
  if (t > 15.08) { b.mood = 'smug'; b.pawL = lp2(b.pawL, [-130, -260], eio(seg(t, 15.08, 15.25))); b.holdR = <Berries />; }
  return {g, b, ring: 0, zG: 0, zB: 0, door: a, rattle: t > PULL0 && t < PULL1 ? 1 : 0, fish: t < 15.1};
};

// ---------- camera ----------
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: -25, y: -170, k: 2.2}, {t: TLAST, x: -5, y: -180, k: 2.35}], t);
  return camAt([
    {t: 0, x: -5, y: -180, k: 2.35}, {t: CUT_B - 0.001, x: -10, y: -185, k: 2.5},                                   // A: asleep (frame 0)
    {t: CUT_B, x: -115, y: -215, k: 3.3}, {t: 2.6, x: -120, y: -260, k: 3.1}, {t: 3.05, x: -110, y: -220, k: 3.2},     // B: up ...
    {t: 3.3, x: 45, y: -120, k: 3.4}, {t: CUT_C - 0.001, x: 55, y: -115, k: 3.6},                                    // ... and down
    {t: CUT_C, x: 165, y: -250, k: 2.0}, {t: 6.4, x: 170, y: -255, k: 2.05}, {t: CUT_D - 0.001, x: 175, y: -255, k: 2.1},   // C: the bear
    {t: CUT_D, x: BED_X, y: -220, k: 1.72}, {t: CUT_E - 0.001, x: BED_X, y: -220, k: 1.8},                        // D: in bed
    {t: CUT_E, x: MX0 + 160, y: -240, k: 1.85}, {t: 12.7, x: 3120, y: -240, k: 1.95}, {t: CUT_F - 0.001, x: 3150, y: -230, k: 2.05}, // E: walks out
    {t: CUT_F, x: 2900, y: -170, k: 2.15}, {t: 14.4, x: 2960, y: -170, k: 2.3}, {t: CUT_G - 0.001, x: 2970, y: -165, k: 2.4},       // F: the fridge
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const BearScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; tOver?: number}> =
  ({t, uid = 'm', thumb, camK, tOver}) => {
  const tS = tOver ?? t;
  const sh = shotOf(tS);
  const S = stateAt(tS);
  const tau = sh === 'G' ? t - TLAST : t;
  const tt = sh === 'A' || sh === 'G' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, 0.02, 4, 9) + hit(t, FALL1, 12, 7) + hit(t, 8.0, 4, 9) + hit(t, 11.3, 5, 9) + hit(t, 14.98, 10, 8);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const inCave = sh === 'A' || sh === 'B' || sh === 'C' || sh === 'G';
  const spring = sh === 'A' || sh === 'G' ? springOf(tau) : 1, snow = sh === 'A' || sh === 'G' ? snowOf(tau) : 0;
  const g = S.g, b = S.b;
  // the dumbbell arm in bed
  const armEl = S.armD ? (() => {
    const sP: P2 = [BED_X + 60, -100], h = S.armD.hand, c: P2 = [lerp(sP[0], h[0], 0.5) + 30, lerp(sP[1], h[1], 0.5)];
    const d = S.armD.w > 0.01 ? wavyD(sP, c, h, 14 * S.armD.w, 2.4, t * 30, 20) : `M ${P(sP)} Q ${P(c)} ${P(h)}`;
    const drop = seg(t, 11.15, 11.32);
    return <W><Tube d={d} w={29} fill="#FFFFFF" />
      <g transform={`translate(${P(drop > 0 ? lp2(h, [BED_X + 150, -70], eio(drop)) : [h[0], h[1] - 18])}) rotate(${drop * 80})`}><Dumbbell s={0.8} /></g>
      <Hand x={h[0]} y={h[1]} a={-80} fill="#FFFFFF" wig={S.armD.w * 12 * Math.sin(t * 30)} /></W>;
  })() : null;
  const daysC = sh === 'C' ? Math.round(lerp(0, 110, eio(seg(t, T.hundred - 0.05, T.days + 0.25)))) : sh === 'D' ? Math.round(lerp(0, 90, eio(seg(t, T.three - 0.05, T.bed + 0.15)))) : 0;
  const bearPct = sh === 'C' ? lerp(100, 71, eio(seg(t, T.loses, T.third + 0.25))) : 71;
  const youPct = lerp(100, 46, eio(seg(t, T.lose, T.half + 0.1)));
  const month = MONTHS[((monthOf(tau) % 12) + 12) % 12];
  const monthFlip = (() => { const ph = tau < 0 ? ((tau / 0.24) % 1 + 1) % 1 : tau < 0.3 ? 1 : (tau / 0.3) % 1; return tau > 1.5 ? 1 : seg(ph, 0, 0.25); })();
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  const headG = g ? [g.x + g.s * 190 * Math.sin((g.rot * Math.PI) / 180), g.y - g.s * 190 * Math.cos((g.rot * Math.PI) / 180)] as P2 : [0, 0] as P2;
  const sk = {
    riiing: pulse(tau, RING + 0.02, 0.5) * (sh === 'A' ? 1 : 0),
    riiing2: sh === 'B' ? popIn(t, CUT_B, 0.15) * inS(t, CUT_B, 2.22) : 0,
    wobble: popIn(t, 2.8, 0.22) * inS(t, 2.8, 3.25),
    thud: pulse(t, FALL1, 0.24),
    weak: popIn(t, 3.72, 0.24) * inS(t, 3.72, CUT_C),
    strong: popIn(t, 8.0, 0.24) * inS(t, 8.0, CUT_D),
    half: popIn(t, T.half + 0.1, 0.24) * inS(t, T.half + 0.1, CUT_E),
    munch: popIn(t, 12.8, 0.2) * inS(t, 12.8, CUT_F),
    stuck: popIn(t, 14.5, 0.2) * inS(t, 14.5, 14.92),
    bonk: pulse(t, 14.98, 0.4),
  };
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: ROCK}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000} paper={false}>
        {inCave ? <Cave t={tt} uid={uid} spring={spring} snow={snow} /> : sh === 'D' ? <Bedroom t={t} night={0.5 + 0.5 * Math.sin(t * 9) * seg(t, T.three, T.three + 0.1) * (1 - seg(t, T.bed + 0.1, T.bed + 0.3))} /> : <Meadow t={t} />}
      </Layer>
      <Layer cam={cam} z={1000}>
        {inCave ? <LeafBed /> : null}
        {inCave ? <Clock t={t} ring={S.ring} rot={S.bell ? 20 * S.bell * Math.sin(t * 30) : 0} /> : null}
        {sh === 'C' ? <Meter x={330} y={-30} pct={bearPct} label="BEAR" col="#E0A15C" /> : null}
        {sh === 'D' ? <><Meter x={BED_X - 262} y={-30} pct={bearPct} label="BEAR" col="#E0A15C" s={0.78} /><Meter x={BED_X + 262} y={-30} pct={youPct} label="YOU" col={youPct < 60 ? RED : '#7FC4F0'} s={0.78} /></> : null}
        {sh === 'F' || sh === 'E' ? <Fridge a={S.door ?? 0} rattle={S.rattle ?? 0} t={t} fish={S.fish ?? true} /> : null}
        {b ? <Bear t={tt} B={b} /> : null}
        {g ? <Guy t={tt} g={g} /> : null}
        {sh === 'D' ? <Blanket /> : null}
        {armEl}
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000} paper={false}>
        {g && (sh === 'A' || sh === 'G' || sh === 'D') ? <Zs t={tt} x={headG[0] + 60} y={headG[1] - 70} k={S.zG} /> : null}
        {b && (sh === 'A' || sh === 'G' || sh === 'B' || sh === 'C') ? (() => { const h = bearHead(b); return <Zs t={tt + 0.4} x={h[0] + 70} y={h[1] - 80} k={S.zB} s={1.1} />; })() : null}
        {sh === 'B' && t > FALL1 + 0.15 ? <W>{[0, 1, 2].map((i) => { const a = t * 5 + i * 2.09; return <Star key={i} x={headG[0] + 70 * Math.cos(a)} y={headG[1] - 70 + 22 * Math.sin(a)} s={0.45} rot={t * 200} />; })}</W> : null}
        {sh === 'F' && t > 15.0 ? <W>{[0, 1, 2].map((i) => { const a = t * 5 + i * 2.09; return <Star key={i} x={headG[0] + 60 * Math.cos(a)} y={headG[1] - 60 + 20 * Math.sin(a)} s={0.4} rot={t * 200} />; })}</W> : null}
        {sh === 'F' && t > 14.45 && t < 14.9 ? <Sweat x={headG[0] + 40} y={headG[1] - 70} s={0.7} /> : null}
        {sh === 'D' && t > 10.5 && t < 11.3 ? <Sweat x={BED_X + 50} y={-280} s={0.7} /> : null}
      </Layer>}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' ? <Txt x={CLOCK_X} y={-150} s={sk.riiing} text="RIIING" size={46} rot={-6} fill={GOLD} /> : null}
        {sh === 'B' ? <>
          <Txt x={-10} y={-170} s={sk.riiing2} text="RIIING" size={44} rot={6} fill={GOLD} />
          <Txt x={-40} y={-120} s={sk.wobble} text="WOBBLE" size={46} rot={-6} fill="#FFFFFF" />
          <Txt x={60} y={-190} s={sk.thud} text="THUD" size={56} rot={5} fill={RED} />
          <Txt x={50} y={-230} s={sk.weak} text="TOO WEAK" size={48} rot={-4} fill={GOLD} />
        </> : null}
        {sh === 'C' ? <Txt x={175} y={-470} s={sk.strong} text="STILL STRONG" size={58} rot={-4} fill={GOLD} /> : null}
        {sh === 'D' ? <Txt x={BED_X} y={-420} s={sk.half} text="HALF GONE" size={66} rot={-4} fill={GOLD} /> : null}
        {sh === 'E' ? <Txt x={3230} y={-370} s={sk.munch} text="MUNCH" size={50} rot={6} fill="#FFFFFF" /> : null}
        {sh === 'F' ? <>
          <Txt x={2850} y={-220} s={popIn(t, CUT_F + 0.05, 0.22) * inS(t, CUT_F + 0.05, 14.3)} text="CRAWL" size={50} rot={-5} fill="#FFFFFF" />
          <Txt x={2920} y={-270} s={sk.stuck} text="STUCK" size={50} rot={5} fill={GOLD} />
          <Txt x={2930} y={-230} s={sk.bonk} text="BONK" size={72} rot={-6} fill={RED} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {(sh === 'A' || sh === 'G') ? <div style={{position: 'absolute', left: 540, top: 1500, transform: `translate(-50%,-50%) rotate(-3deg) scaleY(${(0.35 + 0.65 * monthFlip).toFixed(3)})`,
          background: '#fff', border: `9px solid ${INK}`, borderRadius: 24, padding: '6px 40px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 84,
          color: spring > 0.5 ? '#3E9A3A' : '#3A7BD5', whiteSpace: 'nowrap'}}>{month}</div> : null}
        {sh === 'C' || sh === 'D' ? <div style={{position: 'absolute', left: 540, top: sh === 'C' ? 290 : 330, transform: `translate(-50%,-50%) rotate(-3deg) scale(${popIn(t, (sh === 'C' ? CUT_C : CUT_D) + 0.05, 0.25)})`,
          background: '#fff', border: `9px solid ${INK}`, borderRadius: 28, padding: '10px 44px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 88,
          color: INK, whiteSpace: 'nowrap'}}>DAY <span style={{color: RED}}>{daysC}</span></div> : null}
        {sh === 'D' ? <Big text="3 MONTHS" left={540} top={540} s={popIn(t, T.bed, 0.24) * inS(t, T.bed, 10.9)} size={70} rot={3} color="#FFFFFF" /> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could hibernate like a bear??" handle="@snooze_doodle" likes="2.8K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={14.08} until={CUT_G - 0.08} text="Would you still hibernate?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const bearCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -32): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const flips = (a: number, step: number, n: number, db: number): Cue[] => Array.from({length: n}, (_, i) => ({f: 'page_flip.wav', at: a + i * step, db, to: 0.25}));
  const cues: Cue[] = [
    // A (frame 0): a big snore + a blizzard gust + the month card flipping
    {f: 'snore.mp3', at: 0, db: -13, to: 1.5}, {f: 'whoosh.wav', at: 0, db: -18, from: 0.05}, {f: 'wind.wav', at: 0, db: -24, to: 1.45},
    ...flips(0.3, 0.3, 5, -27), {f: 'chirp.wav', at: 1.45, db: -24}, {f: 'shimmer.wav', at: 1.35, db: -26},
    {f: 'alarm.wav', at: RING, db: -13, to: 0.5},
    // B: up, stretch, wobble, THUD
    {f: 'alarm.wav', at: CUT_B, db: -14, to: 0.27}, {f: 'boing.wav', at: 2.22, db: -22}, {f: 'stretch.wav', at: 2.42, db: -24, to: 0.4}, {f: 'creak.wav', at: 2.72, db: -22},
    {f: 'slide_down.wav', at: 2.82, db: -22, to: 0.7}, {f: 'thud.wav', at: FALL1, db: -8}, {f: 'bonk.wav', at: FALL1 + 0.01, db: -20}, {f: 'dizzy_birds.wav', at: FALL1 + 0.2, db: -26, to: 0.9},
    {f: 'pop.wav', at: 3.72, db: -23},
    // C: the bear wakes, stretches, DAY 0 -> 110, its meter drops a little
    {f: 'whoosh.wav', at: CUT_C - 0.03, db: -30}, {f: 'bear_roar.wav', at: 4.4, db: -24, to: 1.2}, ...ticks(T.hundred, T.days + 0.25, 12),
    {f: 'ding.mp3', at: T.days + 0.3, db: -22}, {f: 'slide_down.wav', at: T.loses, db: -26, to: 0.6}, {f: 'shing.wav', at: 8.0, db: -22}, {f: 'pop.wav', at: 8.02, db: -24},
    // D: in bed, DAY 0 -> 90, YOU 100 -> 46 %
    {f: 'page_flip.wav', at: CUT_D - 0.3, db: -24}, ...ticks(T.three, T.bed + 0.15, 10), {f: 'ding.mp3', at: T.bed + 0.2, db: -23},
    {f: 'strain.mp3', at: 10.3, db: -22}, {f: 'slide_down.wav', at: T.lose, db: -22, to: 0.7}, {f: 'thud.wav', at: 11.3, db: -16}, {f: 'wrong.wav', at: T.half + 0.12, db: -24},
    // E: the meadow, the bear walks out and munches
    {f: 'whoosh.wav', at: CUT_E - 0.03, db: -30}, {f: 'chirp.wav', at: CUT_E + 0.1, db: -26}, {f: 'footsteps.mp3', at: 11.82, db: -24, to: 0.8},
    {f: 'rustle.wav', at: 12.6, db: -24}, {f: 'chomp.wav', at: 12.8, db: -20}, {f: 'chomp.wav', at: 13.1, db: -22},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: crawl, tug, the door BONKs him (the comedy hit)
    {f: 'rustle.wav', at: 13.55, db: -24}, {f: 'rustle.wav', at: 13.95, db: -25}, {f: 'strain.mp3', at: 14.38, db: -20}, {f: 'clack.wav', at: 14.45, db: -22}, {f: 'clack.wav', at: 14.65, db: -24},
    {f: 'creak.wav', at: 14.9, db: -20}, {f: 'bonk.wav', at: 14.97, db: -10}, {f: 'crowd_laugh.wav', at: 15.06, db: -25, to: 0.85},
    // G: back to the cave, he flops onto the leaves, the bear yawns, the snow returns (frame 0 = the next loop's snore)
    {f: 'whoosh.wav', at: CUT_G - 0.03, db: -30}, {f: 'footsteps.mp3', at: CUT_G + 0.05, db: -28, to: 0.7}, {f: 'rustle.wav', at: TLAST - 1.05, db: -20},
    {f: 'thud.wav', at: TLAST - 1.03, db: -22}, {f: 'yawn.wav', at: TLAST - 0.74, db: -24, to: 0.6}, {f: 'wind.wav', at: TLAST - 1.0, db: -32, to: 0.95},
    ...flips(TLAST - 1.42, 0.24, 6, -30),
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const BearFx: React.FC = () => <SoundLayer cues={bearCues()} />;
export const BearVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<BearScene t={0} uid="s" />}>
        <BearScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="bear/vo/tight.mp3" voiceAt={0.1} cues={bearCues()} />
    </AbsoluteFill>
  );
};
export const BearWide: React.FC = () => <WideFit.Provider value={0.72}><BearVideo /></WideFit.Provider>;
void eout; void rot2; void bearPt; void clamp; void Big; void P;
export type {Mood};
