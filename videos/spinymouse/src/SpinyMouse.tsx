// "What if you could heal like a spiny mouse?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: in his room he holds his arm out to a smug ginger cat on the table, the cat's paw comes down (SWIPE) - three
// scratches appear on his forearm and zip shut (HEALED); a smug spiny mouse sits on his head. A second swipe heals too (NO SCAR).
// 3.9 close-up: the cat hooks its claws into his forearm and yanks - the skin comes off like a sleeve (RIIIP 4.6), the cat
// holds it up, sniffs it (SKIN OFF). Cut: SKIN STRENGTH - a normal mouse's bar climbs x1 -> x20, the spiny mouse's stays tiny
// (20x WEAKER). Cut: on the floor the cat grabs the spiny mouse, its back skin tears off in the paw, the bald mouse zooms off,
// the cat goes cross-eyed at the empty coat (laugh). Cut: the mouse in its nest, DAY 0 -> 30, spines grow back (NO SCAR).
// Cut: back in the room - a high five with the cat, his hand's skin comes off on the cat's paw like a glove (laugh).
// Last line "So he's back to petting the cat." is spoken over the opening picture: he pets the cat, it gets annoyed and lifts
// its paw = frame 0 (LOOP WITHOUT AN ENDING, CLAUDE.md 2026-12-02: no push, the shot itself returns to frame 0).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sweat} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, Big, GOLD, RED, ik, ctrl, SB, ARM, SKIN_PINK, Hand} from './rig';
import {CatFront, CF, ORANGE, catPaw} from './cat';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.2, the rest at 1.15, the last at 1.12; word times refined with
// scripts/refine_words.py). The last word ends 19.18 s; the composition ends 0.25 s later - no loop push (the picture is
// already back at frame 0 while the last line is spoken).
export const DURATION = 19.43;
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;            // time of the last frame: the opening clock tau = t - TLAST reaches 0 there
export const T = {
  heal: 0.14, spiny: 0.70, mouse: 1.06, cat: 1.84, scratch: 2.10, vanish: 2.70, scar: 3.42,
  but: 4.13, one: 4.36, grab: 4.53, skin: 5.42, rips: 5.84, off: 6.25,
  its: 7.18, twenty: 7.92, times: 8.14, weaker: 8.47, normal: 8.98, mouses: 9.37,
  cat2: 10.35, grabs: 10.49, tears: 11.62, mouse2: 12.39, runs: 12.65,
  grows: 13.55, month: 14.04,
  yours: 14.71, rip: 15.38, every: 15.86, high: 16.20, five: 16.40,
  so: 17.27, petting: 18.53, cat3: 18.74,
  cta: 12.85,
};
const CUT_B = 3.92, CUT_C = 7.05, CUT_D = 10.12, CUT_E = 13.3, CUT_F = 14.6, CUT_G = 17.15;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : 'G');

// ---------- colours ----------
const WALL = '#F6E4C6', WALL_ST = '#EED6AE', FLOOR = '#D9A66A', FLOOR_DK = '#BF8A4E', WOOD = '#B9773F', WOOD_DK = '#8E5528';
const SKYW = '#BFE3F5', RUG = '#E87C6A', RUG_LT = '#F4A99A';
const MFUR = '#C98E55', MFUR_DK = '#A86F3B', MBELLY = '#F7EBD8', MSPINE = '#EFE2CB', MPINK = '#F4A2B3';
const GREY = '#A3A3AE', GREY_DK = '#7E7E8A', GREY_BELLY = '#E6E6EC';
const RED_SCR = '#E2453C';

// ====================================================================================================================
// the spiny mouse (side view, facing right; origin = ground under its belly)
// ====================================================================================================================
type MM = 'smug' | 'happy' | 'shock' | 'worry' | 'calm';
type MS = {x: number; y: number; s: number; dir: 1 | -1; m: MM; bald: number; spines: number; run: number; grey?: boolean; tilt?: number; look?: number};
const BODY = {cx: -6, cy: -34, rx: 54, ry: 33};
const backPt = (a: number, r = 1): P2 => [BODY.cx + BODY.rx * r * Math.cos(a), BODY.cy + BODY.ry * r * Math.sin(a)];
/** the back strip (fur + spines) - also what tears off */
const coatD = () => {
  const pts: P2[] = [];
  for (let i = 0; i <= 14; i++) pts.push(backPt(lerp(Math.PI * 1.08, Math.PI * 1.9, i / 14)));
  for (let i = 14; i >= 0; i--) pts.push(backPt(lerp(Math.PI * 1.08, Math.PI * 1.9, i / 14), 0.55));
  return 'M ' + pts.map(P).join(' L ') + ' Z';
};
const COAT_D = coatD();
const Spines: React.FC<{k: number; t: number}> = ({k, t}) => k > 0.02 ? (
  <g>{Array.from({length: 11}, (_, i) => {
    const a = lerp(Math.PI * 1.12, Math.PI * 1.86, i / 10), p = backPt(a, 0.97);
    const n: P2 = [Math.cos(a) * BODY.ry, Math.sin(a) * BODY.rx]; const L = Math.hypot(n[0], n[1]);
    const len = (14 + 5 * rnd(i * 3.1)) * k, wig = 0.04 * Math.sin(t * 9 + i);
    const tip: P2 = [p[0] + (n[0] / L) * len - 6 * k, p[1] + (n[1] / L) * len + wig];
    const tg: P2 = [-n[1] / L, n[0] / L];
    return <path key={i} d={`M ${P([p[0] + tg[0] * 7, p[1] + tg[1] * 7])} L ${P(tip)} L ${P([p[0] - tg[0] * 7, p[1] - tg[1] * 7])} Z`}
      fill={MSPINE} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
  })}</g>) : null;
const Mouse: React.FC<{t: number; M: MS}> = ({t, M}) => {
  const fur = M.grey ? GREY : MFUR, dk = M.grey ? GREY_DK : MFUR_DK, belly = M.grey ? GREY_BELLY : MBELLY;
  const bob = M.run > 0.01 ? -6 * Math.abs(Math.sin(t * 22)) * M.run : 0;
  const leg = (ph: number) => M.run > 0.01 ? 16 * Math.sin(t * 22 + ph) * M.run : 0;
  const tailW = 8 * Math.sin(t * 3 + 1);
  const eye = (() => {
    const ex = 58, ey = -52;
    if (M.m === 'happy') return <path d={`M ${ex - 8} ${ey + 2} Q ${ex} ${ey - 8} ${ex + 8} ${ey + 2}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    const r = M.m === 'shock' ? 10 : 8;
    const lid = M.m === 'smug' ? 0.5 : M.m === 'worry' ? 0.2 : 0;
    return <g>
      <circle cx={ex} cy={ey} r={r} fill={INK} /><circle cx={ex - 2.5 + (M.look ?? 0) * 2} cy={ey - 3} r={2.8} fill="#fff" />
      {lid ? <path d={`M ${ex - r - 2} ${ey - r - 2} H ${ex + r + 2} V ${ey - r + 2 * r * lid} H ${ex - r - 2} Z`} fill={fur} stroke={INK} strokeWidth={3} /> : null}
      {M.m === 'worry' ? <path d={`M ${ex - 9} ${ey - 16} L ${ex + 8} ${ey - 12}`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" /> : null}
      {M.m === 'smug' ? <path d={`M ${ex - 9} ${ey - 15} Q ${ex} ${ey - 21} ${ex + 9} ${ey - 15}`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : null}
    </g>;
  })();
  const mouth = M.m === 'shock' ? <ellipse cx={74} cy={-30} rx={5} ry={6} fill="#5A2328" stroke={INK} strokeWidth={2.5} />
    : M.m === 'smug' || M.m === 'happy' ? <path d="M 66 -32 Q 72 -26 80 -32" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
    : <path d="M 68 -31 L 78 -31" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
  return (
    <W><g transform={`translate(${M.x.toFixed(1)} ${(M.y + bob).toFixed(1)}) scale(${(M.s * M.dir).toFixed(3)} ${M.s.toFixed(3)}) rotate(${M.tilt ?? 0})`}>
      {/* tail */}
      <path d={`M -52 -22 C -90 -14 ${-110 + tailW} 6 ${-140 + tailW} -6`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={`M -52 -22 C -90 -14 ${-110 + tailW} 6 ${-140 + tailW} -6`} stroke={M.grey ? '#D6B5BE' : '#E2A79A'} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      {/* back feet */}
      <ellipse cx={-22 + leg(0)} cy={-2} rx={16} ry={7} fill={MPINK} stroke={INK} strokeWidth={4} />
      <ellipse cx={34 + leg(Math.PI)} cy={-2} rx={11} ry={6} fill={MPINK} stroke={INK} strokeWidth={4} />
      {/* body + head */}
      <ellipse cx={BODY.cx} cy={BODY.cy} rx={BODY.rx} ry={BODY.ry} fill={fur} stroke={INK} strokeWidth={5.5} />
      <path d="M 34 -60 Q 62 -74 84 -44 Q 90 -36 82 -30 Q 60 -22 34 -26 Z" fill={fur} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <ellipse cx={8} cy={-18} rx={40} ry={14} fill={belly} />
      <ellipse cx={BODY.cx} cy={BODY.cy} rx={BODY.rx} ry={BODY.ry} fill="none" stroke={INK} strokeWidth={5.5} />
      {/* bald back (the skin tore off) */}
      {M.bald > 0.01 ? <path d={COAT_D} fill={MPINK} stroke={INK} strokeWidth={3} opacity={M.bald} /> : null}
      {M.bald > 0.01 && M.bald < 0.99 ? <path d={COAT_D} fill={dk} opacity={0.0} /> : null}
      {M.grey ? <path d="M -40 -50 Q -20 -60 0 -56 M -30 -40 Q -10 -48 10 -46" stroke={dk} strokeWidth={4} fill="none" strokeLinecap="round" /> : <Spines k={M.spines * (1 - M.bald)} t={t} />}
      {/* ear */}
      <circle cx={38} cy={-72} r={19} fill={fur} stroke={INK} strokeWidth={5} /><circle cx={39} cy={-71} r={11} fill={MPINK} />
      {eye}
      <circle cx={86} cy={-40} r={6.5} fill="#E86B86" stroke={INK} strokeWidth={3} />
      {mouth}
      <path d="M 78 -38 L 104 -46 M 78 -35 L 106 -34 M 78 -32 L 102 -22" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      {/* front paw */}
      <ellipse cx={52 + leg(1.6)} cy={-4} rx={10} ry={6} fill={MPINK} stroke={INK} strokeWidth={3.5} />
    </g></W>
  );
};
/** the torn-off coat (local units of the mouse at scale 1), centred near its middle */
const Coat: React.FC<{t: number; s: number; rot?: number}> = ({t, s, rot = 0}) => (
  <g transform={`rotate(${rot}) scale(${s}) translate(6 40)`}>
    <path d={COAT_D} fill={MFUR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <Spines k={1} t={t} />
  </g>
);
/** the peeled sleeve of his skin hanging from a point (local units, length 0..1) */
const Sleeve: React.FC<{t: number; k: number; swing: number; glove?: boolean}> = ({t, k, swing, glove = true}) => {
  if (k < 0.02) return null;
  const L = 120 * k, sw = swing * Math.sin(t * 5);
  const d = `M 0 0 C ${-8 + sw * 0.3} ${L * 0.3} ${12 + sw * 0.6} ${L * 0.7} ${sw} ${L}`;
  return <g>
    <path d={d} stroke={INK} strokeWidth={31} fill="none" strokeLinecap="round" />
    <path d={d} stroke="#FFFFFF" strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d={`M ${-6 + sw * 0.2} ${L * 0.3} q 8 6 14 0 M ${sw * 0.5 - 2} ${L * 0.6} q 8 6 14 0`} stroke="#C9C6C0" strokeWidth={3} fill="none" strokeLinecap="round" />
    {glove ? <Hand x={sw} y={L} a={95 + sw} nf={4} fill="#FFFFFF" wig={14} /> : null}
  </g>;
};
/** a little white glove (his hand's skin) */
const Glove: React.FC<{t: number}> = ({t}) => <Hand x={0} y={-6} a={-80 + 8 * Math.sin(t * 6)} nf={4} fill="#FFFFFF" wig={10} />;

// ====================================================================================================================
// sets
// ====================================================================================================================
const Room: React.FC = () => (
  <W><g>
    <rect x={-3000} y={-2600} width={6000} height={2600} fill={WALL} />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={-3000 + i * 150} y={-2600} width={44} height={2600} fill={WALL_ST} />)}
    {/* window */}
    <rect x={-430} y={-700} width={300} height={330} rx={10} fill={SKYW} stroke={INK} strokeWidth={8} />
    <path d="M -280 -700 V -370 M -430 -535 H -130" stroke={INK} strokeWidth={7} />
    <path d="M -400 -430 q 40 -50 80 0 q 30 -30 60 0" fill="#FFFFFF" stroke={INK} strokeWidth={4} />
    {/* picture frame: a doodle mouse */}
    <rect x={120} y={-640} width={190} height={150} rx={6} fill="#FFF8EA" stroke={INK} strokeWidth={8} />
    <ellipse cx={210} cy={-555} rx={40} ry={24} fill={MFUR} stroke={INK} strokeWidth={4} /><circle cx={240} cy={-580} r={12} fill={MFUR} stroke={INK} strokeWidth={4} />
    {/* floor */}
    <rect x={-3000} y={0} width={6000} height={1200} fill={FLOOR} />
    <path d="M -3000 0 H 3000" stroke={INK} strokeWidth={8} />
    {Array.from({length: 30}, (_, i) => <path key={i} d={`M ${-3000 + i * 210} 0 L ${-3000 + i * 210 - 120} 600`} stroke={FLOOR_DK} strokeWidth={5} />)}
    <ellipse cx={1020} cy={60} rx={420} ry={60} fill={RUG} stroke={INK} strokeWidth={6} /><ellipse cx={1020} cy={60} rx={330} ry={40} fill="none" stroke={RUG_LT} strokeWidth={10} />
  </g></W>
);
const TABLE_X0 = -10, TABLE_X1 = 330, TABLE_Y = -122;
const Table: React.FC = () => (
  <W><g>
    {[TABLE_X0 + 26, TABLE_X1 - 46].map((x) => <rect key={x} x={x} y={TABLE_Y} width={22} height={-TABLE_Y} fill={WOOD} stroke={INK} strokeWidth={6} />)}
    <rect x={TABLE_X0} y={TABLE_Y - 22} width={TABLE_X1 - TABLE_X0} height={26} rx={8} fill={WOOD} stroke={INK} strokeWidth={7} />
    <path d={`M ${TABLE_X0 + 14} ${TABLE_Y - 12} H ${TABLE_X1 - 14}`} stroke={WOOD_DK} strokeWidth={4} />
  </g></W>
);
/** the lab desk for the strength chart (centre x = LAB_X) */
const LAB_X = -1500;
const Chart: React.FC<{t: number}> = ({t}) => {
  const grow = eout(seg(t, T.twenty - 0.05, T.weaker + 0.05));
  const n = Math.max(1, Math.round(lerp(1, 20, grow)));
  const unit = 15.5;
  const bars: [number, number, string, string, number][] = [[LAB_X - 150, n, '#7FC4F0', 'NORMAL', 1], [LAB_X + 150, 1, MPINK, 'SPINY', 0]];
  const snap = t > T.weaker ? 1 : 0;
  return (
    <W><g>
      <rect x={LAB_X - 360} y={-760} width={720} height={640} rx={20} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      <text x={LAB_X} y={-700} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={INK}>SKIN STRENGTH</text>
      <path d={`M ${LAB_X - 300} -170 H ${LAB_X + 300}`} stroke={INK} strokeWidth={6} />
      {bars.map(([x, k, col, lab, big]) => {
        const h = k * unit, wob = big ? 0 : 3 * Math.sin(t * 20) * snap;
        return <g key={lab}>
          <rect x={x - 55 + wob} y={-170 - h} width={110} height={h} fill={col} stroke={INK} strokeWidth={6} />
          <text x={x} y={-170 - h - 22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={INK}>x{big ? n : 1}</text>
        </g>;
      })}
      {/* the desk */}
      <rect x={LAB_X - 420} y={-36} width={840} height={30} rx={8} fill={WOOD} stroke={INK} strokeWidth={7} />
      {[LAB_X - 380, LAB_X + 360].map((x) => <rect key={x} x={x} y={-8} width={22} height={8} fill={WOOD} />)}
    </g></W>
  );
};
const NEST_X = 2200;
const Nest: React.FC<{front?: boolean}> = ({front}) => (
  <W><g>{Array.from({length: front ? 14 : 18}, (_, i) => {
    const x = NEST_X - 190 + (380 * i) / (front ? 13 : 17), y = front ? 6 : -20;
    const a = (rnd(i * 4.1 + (front ? 9 : 0)) - 0.5) * 50;
    return <path key={i} d={`M ${x - 60} ${y} Q ${x} ${y - 40 - 20 * rnd(i)} ${x + 60} ${y + a * 0.2}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />;
  })}{Array.from({length: front ? 14 : 18}, (_, i) => {
    const x = NEST_X - 190 + (380 * i) / (front ? 13 : 17), y = front ? 6 : -20;
    const a = (rnd(i * 4.1 + (front ? 9 : 0)) - 0.5) * 50;
    return <path key={'f' + i} d={`M ${x - 60} ${y} Q ${x} ${y - 40 - 20 * rnd(i)} ${x + 60} ${y + a * 0.2}`} stroke={i % 2 ? '#E5C27A' : '#D4AA5C'} strokeWidth={6} fill="none" strokeLinecap="round" />;
  })}</g></W>
);

// ====================================================================================================================
// motion
// ====================================================================================================================
const GX = -110;                                 // his hip x in the room
const CAT_X = 104, CAT_S = 0.86;
const WIND: P2 = [-100, -150], SWIPE_END: P2 = [-175, 10];
/** world point along his right arm (u = 0 shoulder .. 1 hand) */
const armPt = (g: GS, u: number): P2 => {
  const E = ik(SB, g.hB, ARM, ARM, g.hB[1] > -80 ? -1 : 1), C = ctrl(SB, E, g.hB);
  const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
  return [g.x + g.s * (a * SB[0] + b * C[0] + c * g.hB[0]), g.y + g.s * (a * SB[1] + b * C[1] + c * g.hB[1])];
};
const HAND_OUT: P2 = [150, -52];                 // his arm held out to the cat (frame 0)
/** the opening picture as a function of the opening clock tau (tau < 0 = the last shot, 0..3.92 = shot A) */
const SWIPES = [0, 1.86];
const openGuy = (tau: number): GS => {
  const g: GS = {...G0, x: GX, y: -80, mood: 'smug', look: [0.8, 0.1], hA: [-60, 50], hB: HAND_OUT, fA: [-26, 70], fB: [26, 70], puff: 0};
  if (tau < 0) {
    // petting the cat's head, then the arm back out as the cat gets annoyed
    const pet = 1 - eio(seg(tau, -0.78, -0.32));
    const stroke = Math.sin(tau * 2 * Math.PI * 1.4);
    const cheek: P2 = [CAT_X - 34 + 16 * stroke - GX, TABLE_Y - 20 - 96 * CAT_S - 8 * Math.abs(stroke) + 80];
    g.hB = lp2(HAND_OUT, cheek, pet);
    g.mood = tau < -0.5 ? 'happy' : 'smug';
    g.look = lp2([0.8, 0.1], [1, -0.6], pet);
    g.tilt = 6 * pet;
    return g;
  }
  for (const s of SWIPES) {
    const u = hit(tau, s + 0.1, 1, 6);
    if (tau > s + 0.08 && tau < s + 0.55) { g.mood = 'oof'; g.hB = [HAND_OUT[0] - 10 * u, HAND_OUT[1] + 14 * u]; }
  }
  if (tau > 1.0 && tau < 1.7) g.mood = 'proud';
  if (tau > 2.75) g.mood = 'proud';
  return g;
};
const openCat = (tau: number): {c: CF; claws: number} => {
  const c: CF = {x: CAT_X, y: TABLE_Y - 20, s: CAT_S, p: ORANGE, m: 'annoyed', look: [-0.8, 0.2], tilt: 0, paw: 0, pawTo: WIND, band: 0, tongue: 0};
  if (tau < 0) {
    c.m = tau < -0.72 ? 'happy' : 'annoyed';
    c.tilt = tau < -0.72 ? -8 + 4 * Math.sin(tau * 10) : -4 * (1 - eio(seg(tau, -0.45, -0.08)));
    c.paw = eio(seg(tau, -0.5, -0.06)); c.pawTo = WIND;
    return {c, claws: seg(tau, -0.3, -0.06)};
  }
  let claws = 0;
  for (let i = 0; i < SWIPES.length; i++) {
    const s = SWIPES[i];
    const wind = i === 0 ? 1 : eio(seg(tau, s - 0.32, s - 0.04));
    const sw = eout(seg(tau, s, s + 0.12)), back = eio(seg(tau, s + 0.18, s + 0.45));
    if (tau >= s - 0.4 && tau < s + 0.75) {
      c.paw = tau < s ? wind : 1 - back;
      c.pawTo = lp2(WIND, SWIPE_END, sw);
      claws = tau < s + 0.2 ? 1 : 1 - seg(tau, s + 0.2, s + 0.35);
    }
  }
  if (tau > 0.9 && tau < 1.5) { c.m = 'wide'; c.look = [-0.6, 0.4]; }
  if (tau > 2.65) { c.m = 'wide'; c.look = [-0.6, 0.3]; }
  if (tau > 3.3) c.m = 'cross';
  return {c, claws};
};
/** scratch k (0..1 drawn, then 0 again when it heals) for swipe i */
const scratchK = (tau: number, i: number) => {
  const s = SWIPES[i], heal = i === 0 ? [0.72, 1.12] : [2.5, 2.86];
  if (tau < s + 0.02) return 0;
  return eout(seg(tau, s + 0.02, s + 0.14)) * (1 - eio(seg(tau, heal[0], heal[1])));
};
const HEAL_AT = [1.12, 2.86];

// mouse on his head
const headMouse = (tau: number, g: GS): MS => ({x: g.x + 6, y: g.y - 165 - 60, s: 0.62, dir: 1, m: tau > 3.2 ? 'happy' : 'smug', bald: 0, spines: 1, run: 0,
  tilt: 3 * Math.sin(tau * 2.2)});

// ---------- per-shot states ----------
type ST = {g: GS; cat: CF; claws: number; atPaw?: React.ReactNode; scr: [number, number]; mouse?: MS; mouse2?: MS};
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') {
    const tau = sh === 'G' ? t - TLAST : t;
    const g = openGuy(tau), {c, claws} = openCat(tau);
    return {g, cat: c, claws, scr: [scratchK(tau, 0), scratchK(tau, 1)], mouse: headMouse(tau, g)};
  }
  if (sh === 'B') {
    const g: GS = {...G0, x: GX, y: -80, mood: 'proud', look: [0.8, 0.1], hA: [-60, 50], hB: HAND_OUT, fA: [-26, 70], fB: [26, 70]};
    const c: CF = {x: CAT_X, y: TABLE_Y - 20, s: CAT_S, p: ORANGE, m: 'annoyed', look: [-0.8, 0.3], tilt: -4, paw: 0, pawTo: WIND, band: 0, tongue: 0};
    const HOOK = 4.36, YANK0 = 4.58, YANK1 = 4.86;
    const grabTo: P2 = [(armPt(g, 0.86)[0] - CAT_X) / CAT_S, (armPt(g, 0.86)[1] - c.y) / CAT_S];
    const up: P2 = [-165, 40];
    c.paw = eio(seg(t, 3.96, 4.2));
    c.pawTo = t < HOOK ? lp2(WIND, grabTo, eout(seg(t, 4.2, HOOK))) : lp2(grabTo, up, eio(seg(t, YANK0, YANK1)));
    const claws = seg(t, 4.18, 4.3);
    const peel = eio(seg(t, YANK0, YANK1));
    g.skinB = peel; g.handB = peel > 0.6;
    // his arm gets dragged a little, then he pulls it back to look at it
    const drag = seg(t, HOOK, YANK0) * (1 - seg(t, YANK0, YANK1 + 0.1));
    g.hB = lp2(HAND_OUT, [HAND_OUT[0] + 18, HAND_OUT[1] - 26], drag);
    const look = eio(seg(t, 5.25, 5.6));
    g.hB = lp2(g.hB, [64, -150], look);
    g.hA = lp2(g.hA, [-30, -30], look * 0.5);
    if (t > HOOK) g.mood = 'pop';
    if (t > YANK0) g.mood = 'shock';
    g.look = t > 5.4 ? [0.6, 0.6] : [0.8, 0.1];
    g.tilt = t > 5.4 ? 10 : 0;
    if (t > 6.2) { g.mood = 'worry'; g.look = [1, -0.2]; g.tilt = 4; }
    c.m = t < YANK1 ? 'annoyed' : t < 6.0 ? 'smug' : 'lick';
    c.tongue = t > 6.0 ? 0.6 + 0.4 * Math.sin(t * 14) : 0;
    c.look = t > YANK1 ? [-0.2, 0.7] : c.look;
    const atPaw = <Sleeve t={t} k={seg(t, YANK0, YANK1)} swing={10} />;
    return {g, cat: c, claws: t > YANK1 + 0.2 ? 1 - seg(t, YANK1 + 0.2, YANK1 + 0.4) : claws, atPaw, scr: [0, 0], mouse: {...headMouse(t, g), m: t > 4.6 ? 'shock' : 'smug'}};
  }
  if (sh === 'C') {
    const g: GS = {...G0, x: 99999, y: 0};
    const c: CF = {x: 99999, y: 0, s: 1, p: ORANGE, m: 'smug', look: [0, 0], tilt: 0, paw: 0, pawTo: WIND, band: 0, tongue: 0};
    const m1: MS = {x: LAB_X - 150, y: -36, s: 1.2, dir: 1, m: t > T.twenty ? 'smug' : 'calm', bald: 0, spines: 0, run: 0, grey: true};
    const m2: MS = {x: LAB_X + 150, y: -36, s: 1.2, dir: -1, m: t > T.weaker ? 'worry' : 'calm', bald: 0, spines: 1, run: 0, tilt: t > T.weaker ? 3 * Math.sin(t * 18) * seg(t, T.weaker, T.weaker + 0.1) * (1 - seg(t, 9.0, 9.3)) : 0};
    if (t > T.mouses) m2.m = 'smug';
    return {g, cat: c, claws: 0, scr: [0, 0], mouse: m1, mouse2: m2};
  }
  if (sh === 'D') {
    const g: GS = {...G0, x: 99999, y: 0};
    const CX = 1110, MX = 900;
    const c: CF = {x: CX, y: 6, s: 1.0, p: ORANGE, m: 'smug', look: [-0.8, 0.5], tilt: -6, paw: 0, pawTo: WIND, band: 0, tongue: 0};
    const GRAB = T.grabs, TEAR0 = 11.55, TEAR1 = 11.74, RUN0 = 12.36;
    const onMouse: P2 = [(MX - 10 - CX), (-64 - 6)];
    c.paw = eio(seg(t, 10.28, GRAB));
    c.pawTo = t < TEAR0 ? lp2([-60, -230], onMouse, eout(seg(t, 10.36, GRAB + 0.04))) : lp2(onMouse, [-125, -175], eio(seg(t, TEAR0, TEAR1)));
    const tugs = t > GRAB + 0.1 && t < TEAR0 ? 5 * Math.sin((t - GRAB) * 30) : 0;
    c.pawTo = [c.pawTo[0], c.pawTo[1] + tugs];
    c.m = t < TEAR1 ? 'annoyed' : t < 12.75 ? 'smug' : 'cross';
    c.look = t > RUN0 ? [-1, 0.3] : [-0.8, 0.5];
    if (t > 12.9) c.tilt = -12;
    const run = seg(t, RUN0, RUN0 + 0.12);
    const mx = MX - 900 * Math.pow(seg(t, RUN0 + 0.05, RUN0 + 0.75), 1.6);
    const m: MS = {x: mx, y: 6, s: 1.1, dir: t > RUN0 ? -1 : 1, m: t > GRAB ? 'shock' : 'calm', bald: t > TEAR0 + 0.08 ? 1 : 0, spines: 1, run,
      tilt: t > GRAB && t < TEAR0 ? 4 * Math.sin(t * 40) : 0};
    const coat = t > TEAR0 + 0.08 ? <Coat t={t} s={1.1} rot={-10 + 6 * Math.sin(t * 6)} /> : null;
    return {g, cat: c, claws: t > 10.4 && t < 12.2 ? 1 : 0, atPaw: coat, scr: [0, 0], mouse: m};
  }
  if (sh === 'E') {
    const g: GS = {...G0, x: 99999, y: 0};
    const c: CF = {x: 99999, y: 0, s: 1, p: ORANGE, m: 'smug', look: [0, 0], tilt: 0, paw: 0, pawTo: WIND, band: 0, tongue: 0};
    const grow = eio(seg(t, 13.5, 14.3));
    const m: MS = {x: NEST_X, y: -14, s: 1.35, dir: 1, m: t > 14.25 ? 'smug' : 'calm', bald: 1 - grow, spines: grow, run: 0, tilt: 2 * Math.sin(t * 3)};
    return {g, cat: c, claws: 0, scr: [0, 0], mouse: m};
  }
  // F: the high five
  const g: GS = {...G0, x: GX, y: -80, mood: 'happy', look: [0.8, -0.2], hA: [-60, 50], hB: [60, 40], fA: [-26, 70], fB: [26, 70]};
  const c: CF = {x: CAT_X, y: TABLE_Y - 20, s: CAT_S, p: ORANGE, m: 'happy', look: [-0.8, 0], tilt: -4, paw: 0, pawTo: [-112, -165], band: 0, tongue: 0};
  const SLAP = T.five, PULL0 = 16.52, PULL1 = 16.74;
  const paw5: P2 = [-112, -165];
  const pawW: P2 = [CAT_X + paw5[0] * CAT_S, c.y + paw5[1] * CAT_S];
  const handAt: P2 = [pawW[0] - GX - 22, pawW[1] - (-80) + 4];
  c.paw = eio(seg(t, 14.95, 15.3)) * (1 - eio(seg(t, PULL1 + 0.5, PULL1 + 0.8)) * 0);
  c.pawTo = t < PULL0 ? lp2(paw5, [-104, -176], Math.sin(Math.PI * seg(t, 16.25, SLAP)) * 0.6) : lp2(paw5, [-125, -105], eio(seg(t, PULL0, PULL1)));
  const reach = eout(seg(t, T.every - 0.05, T.high + 0.05));
  g.hB = lp2([60, 40], [handAt[0] - 30, handAt[1] + 10], reach);
  g.hB = lp2(g.hB, handAt, eout(seg(t, 16.28, SLAP)));
  const back = eio(seg(t, PULL0, PULL1 + 0.15));
  g.hB = lp2(g.hB, [handAt[0] - 40, handAt[1] + 40], back);
  g.handB = t > PULL0 + 0.06;
  if (t > PULL0) { g.mood = 'shock'; g.look = [0.9, -0.4]; }
  if (t > 16.95) { g.mood = 'worry'; g.look = [0.3, -1]; g.hB = lp2(g.hB, [40, -160], eio(seg(t, 16.95, 17.1))); }
  if (t > SLAP) c.m = 'wide';
  if (t > PULL1) c.m = 'smug';
  const atPaw = t > PULL0 + 0.06 ? <Glove t={t} /> : null;
  return {g, cat: c, claws: 0, atPaw, scr: [0, 0], mouse: {...headMouse(t, g), m: t > PULL0 ? 'happy' : 'smug'}};
};

// ---------- camera ----------
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: 0, y: -210, k: 2.5}, {t: TLAST, x: -10, y: -215, k: 2.7}], t - 0);
  return camAt([
    {t: 0, x: -10, y: -215, k: 2.7}, {t: CUT_B - 0.001, x: -4, y: -215, k: 2.82},            // A: the swipes (frame 0)
    {t: CUT_B, x: -12, y: -200, k: 3.3}, {t: 4.6, x: -10, y: -200, k: 3.4}, {t: CUT_C - 0.001, x: -20, y: -205, k: 3.6},   // B: the rip
    {t: CUT_C, x: LAB_X, y: -330, k: 1.72}, {t: CUT_D - 0.001, x: LAB_X, y: -310, k: 1.86},  // C: the chart
    {t: CUT_D, x: 990, y: -150, k: 2.6}, {t: 12.3, x: 960, y: -150, k: 2.7}, {t: CUT_E - 0.001, x: 990, y: -160, k: 2.55},    // D: grab and run
    {t: CUT_E, x: NEST_X + 20, y: -90, k: 3.5}, {t: CUT_F - 0.001, x: NEST_X + 20, y: -95, k: 3.7}, // E: the nest
    {t: CUT_F, x: -10, y: -215, k: 2.6}, {t: CUT_G - 0.001, x: -10, y: -220, k: 2.8},       // F: the high five
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const MouseScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> =
  ({t, uid = 'm', thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const {g, cat} = S;
  const tau = sh === 'G' ? t - TLAST : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, 0.1, 5, 9) + hit(t, SWIPES[1] + 0.1, 5, 9) + hit(t, 4.62, 10, 7) + hit(t, 11.6, 7, 8) + hit(t, T.five, 9, 8);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const room = sh !== 'C';
  // scratches on his forearm (A / G)
  const scratches = (sh === 'A' || sh === 'G') ? S.scr.map((k, i) => {
    if (k < 0.01) return null;
    return <g key={i}>{[0.62, 0.74, 0.86].map((u, j) => {
      const p = armPt(g, u + (i ? 0.02 : 0)), L = 46 * k;
      const a = (i ? 62 : 58) * Math.PI / 180;
      const d = `M ${P([p[0] - Math.cos(a) * L / 2, p[1] - Math.sin(a) * L / 2])} L ${P([p[0] + Math.cos(a) * L / 2, p[1] + Math.sin(a) * L / 2])}`;
      return <g key={j}><path d={d} stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d={d} stroke={RED_SCR} strokeWidth={7} strokeLinecap="round" /></g>;
    })}</g>;
  }) : null;
  const sparkles = (sh === 'A' || sh === 'G') ? HEAL_AT.map((h, i) => {
    const u = seg(tau, h - 0.3, h + 0.45);
    if (u <= 0 || u >= 1) return null;
    const p = armPt(g, 0.74);
    return <g key={i}>{[0, 1, 2, 3].map((j) => { const a = j * 1.57 + u * 2; return <Star key={j} x={p[0] + Math.cos(a) * (30 + 40 * u)} y={p[1] + Math.sin(a) * (30 + 40 * u)} s={0.5 * Math.sin(Math.PI * u)} rot={u * 200} />; })}</g>;
  }) : null;
  const catEl = <CatFront t={t} c={cat} uid={uid} claws={S.claws} atPaw={S.atPaw} />;
  // stickers (world)
  const sk = {
    healed: popIn(tau, 1.12, 0.24) * inS(tau, 1.12, 1.8),
    zip: popIn(tau, HEAL_AT[1] - 0.12, 0.22) * inS(tau, HEAL_AT[1] - 0.12, 3.35),
    noScar: popIn(t, T.scar, 0.24) * inS(t, T.scar, CUT_B),
    grab: pulse(t, 4.36, 0.6),
    rip: pulse(t, 4.62, 0.7),
    skinOff: popIn(t, T.rips, 0.24) * inS(t, T.rips, CUT_C),
    grab2: pulse(t, T.grabs, 0.7),
    tear: popIn(t, 11.6, 0.22) * inS(t, 11.6, 12.3),
    bye: popIn(t, T.runs, 0.22) * inS(t, T.runs, CUT_E),
    noScar2: popIn(t, 14.25, 0.24) * inS(t, 14.25, CUT_F),
    high5: popIn(t, T.high, 0.2) * inS(t, T.high, 16.5),
    rip2: popIn(t, 16.56, 0.22) * inS(t, 16.56, CUT_G),
  };
  const day = Math.round(lerp(0, 30, eio(seg(t, 13.48, 14.25))));
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: WALL}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000} paper={false}><Room /></Layer>
      {room ? <Layer cam={cam} z={1000}>
        <Table />
        {sh === 'E' ? <Nest /> : null}
        {g.x < 9999 ? <Guy t={t} g={g} /> : null}
        {g.x < 9999 ? <W>{scratches}</W> : null}
        {cat.x < 9999 ? catEl : null}
        {S.mouse ? <Mouse t={t} M={S.mouse} /> : null}
        {sh === 'E' ? <Nest front /> : null}
      </Layer> : <Layer cam={cam} z={1000}>
        <Chart t={t} />
        {S.mouse ? <Mouse t={t} M={S.mouse} /> : null}
        {S.mouse2 ? <Mouse t={t} M={S.mouse2} /> : null}
      </Layer>}
      {thumb ? null : <Layer cam={cam} z={1000} paper={false}>
        <W>{sparkles}</W>
        {/* dust where the mouse runs */}
        {sh === 'D' && S.mouse ? <W>{[0, 1, 2, 3].map((i) => { const age = (t * 6 + i / 4) % 1; const x = S.mouse!.x + 80 + age * 90;
          return t > 12.4 ? <circle key={i} cx={x} cy={-14 - 20 * age} r={18 * (1 - age) + 4} fill="#F1DDBD" stroke={INK} strokeWidth={3.5} opacity={1 - age} /> : null; })}
          {t > 12.45 ? [0, 1, 2].map((i) => <path key={'s' + i} d={`M ${S.mouse!.x + 120 + i * 20} ${-40 - i * 22} h ${120 - i * 30}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />) : null}</W> : null}
        {sh === 'B' && t > 6.4 ? <Sweat x={GX + 50} y={-80 - 165 - 50} s={0.8} /> : null}
      </Layer>}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'G' ? <>
          <Txt x={-10} y={-70} s={sk.healed} text="HEALED" size={52} rot={-6} fill={GOLD} />
          <Txt x={-10} y={-70} s={sk.zip} text="ZIP" size={56} rot={5} fill="#FFFFFF" />
          <Txt x={10} y={-410} s={sk.noScar} text="NO SCAR" size={70} rot={-4} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <>
          <Txt x={60} y={-90} s={sk.grab} text="GRAB" size={44} rot={-8} fill="#FFFFFF" />
          <Txt x={70} y={-330} s={sk.rip} text="RIIIP" size={58} rot={6} fill={RED} />
          <Txt x={-40} y={-80} s={sk.skinOff} text="SKIN: OFF" size={48} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'D' ? <>
          <Txt x={880} y={-210} s={sk.grab2} text="GRAB" size={56} rot={-6} fill="#FFFFFF" />
          <Txt x={1100} y={-370} s={sk.tear} text="RIIIP" size={62} rot={6} fill={RED} />
          <Txt x={760} y={-250} s={sk.bye} text="BYE" size={64} rot={-8} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <Txt x={NEST_X + 30} y={45} s={sk.noScar2} text="NO SCAR" size={52} rot={-4} fill={GOLD} /> : null}
        {sh === 'F' ? <>
          <Txt x={-40} y={-430} s={sk.high5} text="HIGH FIVE" size={58} rot={-4} fill="#FFFFFF" />
          <Txt x={-30} y={-110} s={sk.rip2} text="RIIIP" size={56} rot={6} fill={RED} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <>
          <Big text="20x WEAKER" left={680} top={1010} s={popIn(t, T.weaker, 0.24) * inS(t, T.weaker, CUT_D)} size={104} rot={-4} color={GOLD} />
        </> : null}
        {sh === 'E' ? <div style={{position: 'absolute', left: 540, top: 560, transform: `translate(-50%,-50%) rotate(-3deg) scale(${popIn(t, CUT_E + 0.05, 0.25)})`,
          background: '#fff', border: `9px solid ${INK}`, borderRadius: 28, padding: '10px 44px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 92,
          color: INK, whiteSpace: 'nowrap'}}>DAY <span style={{color: RED}}>{day}</span></div> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could heal like a spiny mouse??" handle="@scratchy_doodle" likes="3.1K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.yours + 0.85} until={CUT_G - 0.08} text="Would you swap your skin?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const mouseCues = (): Cue[] => {
  const purr: Cue[] = [{f: 'cat_purr.wav', at: CUT_G, db: -30, to: TLAST - 0.75 - CUT_G}];
  const ticks = (a: number, b: number, n: number, db = -32): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the swipe - a claw rip + whoosh on frame 0, the scratches zip shut
    {f: 'rip_short.wav', at: 0, db: -12}, {f: 'whoosh.wav', at: 0, db: -22, from: 0.1}, {f: 'cat_hiss.wav', at: 0.02, db: -24, to: 0.5},
    {f: 'zip.wav', at: 0.78, db: -18}, {f: 'shimmer.wav', at: 0.95, db: -22}, {f: 'pop.wav', at: 1.12, db: -24},
    {f: 'cat_hiss.wav', at: SWIPES[1] - 0.3, db: -26, to: 0.4}, {f: 'rip_short.wav', at: SWIPES[1], db: -14}, {f: 'whoosh.wav', at: SWIPES[1] - 0.02, db: -24, from: 0.1},
    {f: 'zip.wav', at: 2.55, db: -18}, {f: 'shimmer.wav', at: 2.7, db: -22}, {f: 'pop.wav', at: HEAL_AT[1] - 0.1, db: -24},
    {f: 'ding.mp3', at: T.scar, db: -22}, {f: 'pop.wav', at: T.scar + 0.02, db: -24},
    // B: the grab and the rip
    {f: 'whoosh.wav', at: CUT_B - 0.03, db: -30}, {f: 'cat_hiss.wav', at: 4.05, db: -24, to: 0.4}, {f: 'thud.wav', at: 4.36, db: -20}, {f: 'squeak.wav', at: 4.4, db: -30},
    {f: 'rip.wav', at: 4.58, db: -11, to: 0.55}, {f: 'gasp.wav', at: 4.75, db: -24}, {f: 'pop.wav', at: T.rips, db: -23},
    {f: 'crowd_laugh.wav', at: 5.95, db: -28, to: 0.8}, {f: 'meow.wav', at: 6.05, db: -27},
    // C: the chart
    {f: 'page_flip.wav', at: CUT_C - 0.38, db: -24}, ...ticks(T.twenty - 0.02, T.weaker + 0.02, 12), {f: 'ding.mp3', at: T.weaker + 0.04, db: -21},
    {f: 'pop.wav', at: T.weaker + 0.03, db: -22}, {f: 'boing.wav', at: T.weaker + 0.06, db: -28},
    // D: the cat grabs the spiny mouse, the coat tears, the mouse runs
    {f: 'page_flip.wav', at: CUT_D - 0.38, db: -24}, {f: 'whoosh.wav', at: 10.34, db: -26, from: 0.1}, {f: 'thud.wav', at: T.grabs, db: -20},
    {f: 'squeak.wav', at: T.grabs + 0.04, db: -20}, {f: 'rip_short.wav', at: 11.56, db: -13}, {f: 'squeak.wav', at: 11.7, db: -22},
    {f: 'flyby.wav', at: 12.36, db: -22}, {f: 'pop.wav', at: T.runs, db: -24}, {f: 'crowd_laugh.wav', at: 12.85, db: -27, to: 0.8},
    // E: the nest, a month
    {f: 'page_flip.wav', at: CUT_E - 0.38, db: -24}, ...ticks(13.5, 14.22, 12, -30), {f: 'shimmer.wav', at: 13.7, db: -24}, {f: 'ding.mp3', at: 14.25, db: -22},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: the high five
    {f: 'whoosh.wav', at: CUT_F - 0.03, db: -30}, {f: 'meow.wav', at: 15.05, db: -26}, {f: 'slap.wav', at: T.five - 0.01, db: -10},
    {f: 'rip_short.wav', at: 16.52, db: -12}, {f: 'gasp.wav', at: 16.66, db: -26}, {f: 'crowd_laugh.wav', at: 16.75, db: -26, to: 0.75},
    // G: back to petting the cat (purr), it gets annoyed - the swipe on frame 0 is the next loop's first sound
    {f: 'whoosh.wav', at: CUT_G - 0.03, db: -30}, ...purr, {f: 'cat_hiss.wav', at: TLAST - 0.45, db: -26, to: 0.4},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const MouseFx: React.FC = () => <SoundLayer cues={mouseCues()} />;
export const MouseVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<MouseScene t={0} uid="s" />}>
        <MouseScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="spinymouse/vo/tight.mp3" voiceAt={0.1} cues={mouseCues()} />
    </AbsoluteFill>
  );
};
export const MouseWide: React.FC = () => <WideFit.Provider value={0.72}><MouseVideo /></WideFit.Provider>;
void clamp; void SKIN_PINK; void rnd;
