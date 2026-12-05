// "What if you had a monkey's tail?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: in a jungle tree he hangs upside down by his new monkey tail, eating a banana, beside a smug monkey hanging the same
// way. 1.9 the monkey yanks his tail off the branch (YANK), he drops and lands on his feet; 2.35 close-up: UH OH, a puddle, WET.
// 3.8 X-ray of his lower back (side view): spine, tailbone, the tail, the bladder; the nerves leave the spine right above the
// tailbone - the tail is yanked, the nerves stretch, the bladder drips. 6.95 a cat walks past, he steps back onto its tail, YOWL,
// PEE CONTROL 100 -> 0 %, a little puddle, the cat glares (laugh). 10.25 the spider monkey lets go with hands and feet and swings by
// its tail alone (NO HANDS, FULL WEIGHT). 13.15 he sits on a log, X-ray: YOUR TAIL BONES 0 -> 4 (SITTING ON IT). 16.1 he jumps
// back up, wraps his tail round the branch and hangs beside the monkey = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, GOLD, RED, ik, rot2, add, Mood} from './rig';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, then 1.14 / 1.14 / 1.12 / 1.1 / 1.1, the last 1.06). Last word ends ~18.3 s.
export const DURATION = 1111 / FPS;   // 18.52 s: the frame before the last sits on boil frame 0 (1110 = 148 boil steps of 7.5 frames)
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  get: 0.10, yank: 2.04, wet: 2.85, pants: 3.33,
  bladder: 3.98, nerves: 4.52, spine: 5.21, above: 5.91, tailbone: 6.23,
  cats: 7.02, pulled: 7.90, lose: 8.74, control: 9.16, pee: 9.72,
  spider: 10.45, hangs: 11.17, whole: 11.67, weight: 12.02, tail2: 12.67,
  you: 13.25, tail3: 14.20, four: 14.58, bones: 15.05, sitting: 15.45,
  but: 16.25, still: 16.81, monkey: 17.83,
  cta: 10.4,
};
const GRAB = 1.72, YANK = 1.9, LAND = 2.3;
const CUT_B = 2.35, CUT_C = 3.8, CUT_D = 6.95, CUT_E = 10.25, CUT_F = 13.15, CUT_G = 16.1;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : 'G');

// ---------- colours / layout ----------
const LEAF = '#8FCB6E', LEAF_DK = '#5FA346', BARK = '#B07A4A', BARK_DK = '#835430', GRASS = '#B7DD8F', GRASS_DK = '#8DC46A';
const FUR = '#9A6338', FUR_DK = '#73462A', MASK = '#F2D3A8', TAILC = '#9A6338';
const CAT = '#F4A24C', CAT_DK = '#D27A24', PEE = '#F5DC4A';
const XNAVY = '#17204A', XLINE = '#DCE6FF', XBONE = '#E8EEFF';
const HIM_X = -40, M_X = 75, BR_Y = -560, TRUNK_X = -260;
const HANG_Y = BR_Y + 118;               // his hip when he hangs by the tail
const M_S = 0.82, M_HANG_Y = BR_Y + 96;  // the monkey
const LOG_Y = -74;                        // the log he sits on in F

// ====================================================================================================================
// the set: a jungle tree with a long branch, leaves, vines, grass
// ====================================================================================================================
const Jungle: React.FC<{t: number}> = ({t}) => (
  <W>
    {/* far bushes */}
    <path d={`M -1400 -120 ${Array.from({length: 28}, (_, i) => `Q ${-1400 + i * 110 + 55} ${-230 - 70 * rnd(i * 1.7)} ${-1400 + (i + 1) * 110} -120`).join(' ')} L 1700 10 L -1400 10 Z`}
      fill={LEAF_DK} stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={0.5} />
    {/* ground */}
    <path d="M -1400 0 Q -600 -10 0 0 T 1700 0 L 1700 1400 L -1400 1400 Z" fill={GRASS} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 46}, (_, i) => {
      const x = -1380 + i * 66 + 24 * rnd(i * 4.4), h = 24 + 20 * rnd(i * 5.1), sw = 4 * Math.sin(t * 2 + i);
      return <path key={i} d={`M ${x - 12} 4 L ${x - 8 + sw} ${-h} L ${x} 2 L ${x + 6 + sw} ${-h * 1.2} L ${x + 10} 2 L ${x + 16 + sw} ${-h * 0.8} L ${x + 20} 4 Z`}
        fill={GRASS_DK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    })}
    {/* the trunk */}
    <path d={`M ${TRUNK_X - 70} 6 Q ${TRUNK_X - 40} -400 ${TRUNK_X - 52} -1300 L ${TRUNK_X + 52} -1300 Q ${TRUNK_X + 40} -400 ${TRUNK_X + 80} 6 Z`} fill={BARK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-30, 6, 34].map((dx, i) => <path key={i} d={`M ${TRUNK_X + dx} -40 Q ${TRUNK_X + dx + 10} -500 ${TRUNK_X + dx - 4} -1200`} stroke={BARK_DK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    {/* the long branch */}
    <path d={`M ${TRUNK_X + 30} ${BR_Y - 26} Q 100 ${BR_Y - 40} 520 ${BR_Y - 22} L 530 ${BR_Y + 6} Q 100 ${BR_Y - 2} ${TRUNK_X + 30} ${BR_Y + 30} Z`} fill={BARK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M ${TRUNK_X + 60} ${BR_Y - 6} Q 120 ${BR_Y - 20} 480 ${BR_Y - 10}`} stroke={BARK_DK} strokeWidth={4} fill="none" strokeLinecap="round" />
    {/* leaf clusters on the branch and up top */}
    {[[-150, -620, 80], [10, -640, 70], [190, -630, 84], [380, -610, 70], [-330, -760, 120], [-80, -800, 130], [180, -790, 120], [440, -760, 110], [-260, -980, 160], [120, -1010, 170]].map(([x, y, r], i) =>
      <g key={i}>
        <ellipse cx={x} cy={y} rx={r * 1.25} ry={r * 0.8} fill={LEAF} stroke={INK} strokeWidth={7} />
        <path d={`M ${x - r * 0.6} ${y + r * 0.1} q ${r * 0.3} ${-r * 0.3} ${r * 0.6} 0 M ${x + r * 0.1} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.2} ${r * 0.5} 0`} stroke={LEAF_DK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>)}
    {/* vines */}
    {[[-190, 300], [300, 240], [470, 380]].map(([x, l], i) => {
      const sw = 6 * Math.sin(t * 1.3 + i);
      return <g key={i}>
        <path d={`M ${x} ${BR_Y - 10} Q ${x + sw} ${BR_Y + l * 0.5} ${x + sw * 2} ${BR_Y + l}`} stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d={`M ${x} ${BR_Y - 10} Q ${x + sw} ${BR_Y + l * 0.5} ${x + sw * 2} ${BR_Y + l}`} stroke={LEAF_DK} strokeWidth={5} fill="none" strokeLinecap="round" />
        {[0.35, 0.65, 0.95].map((u, j) => <ellipse key={j} cx={x + sw * 2 * u + (j % 2 ? 10 : -10)} cy={BR_Y + l * u} rx={13} ry={7} fill={LEAF} stroke={INK} strokeWidth={4}
          transform={`rotate(${j % 2 ? 30 : -30} ${x + sw * 2 * u + (j % 2 ? 10 : -10)} ${BR_Y + l * u})`} />)}
      </g>;
    })}
  </W>
);
const Log: React.FC<{x: number}> = ({x}) => (
  <W>
    <path d={`M ${x - 150} -2 L ${x - 150} ${LOG_Y + 4} Q ${x} ${LOG_Y - 8} ${x + 150} ${LOG_Y + 4} L ${x + 150} -2 Z`} fill={BARK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={x + 150} cy={(LOG_Y - 2) / 2} rx={22} ry={-LOG_Y / 2 + 2} fill="#E3B47F" stroke={INK} strokeWidth={6} />
    <ellipse cx={x + 150} cy={(LOG_Y - 2) / 2} rx={10} ry={-LOG_Y / 4} fill="none" stroke={BARK_DK} strokeWidth={3} />
    <path d={`M ${x - 110} ${LOG_Y + 26} L ${x + 60} ${LOG_Y + 22}`} stroke={BARK_DK} strokeWidth={4} strokeLinecap="round" />
  </W>
);

// ====================================================================================================================
// tails: a furry tube along a cubic, optionally wrapped round the branch at its tip
// ====================================================================================================================
type TailS = {a: P2; b: P2; c: P2; d: P2; wrap?: number};   // cubic control points (world); wrap 0..1 = coiled round the branch
const lpT = (A: TailS, B: TailS, u: number): TailS => ({a: lp2(A.a, B.a, u), b: lp2(A.b, B.b, u), c: lp2(A.c, B.c, u), d: lp2(A.d, B.d, u), wrap: lerp(A.wrap ?? 0, B.wrap ?? 0, u)});
const TailD: React.FC<{s: TailS; w?: number; color?: string}> = ({s, w = 22, color = TAILC}) => {
  const d = `M ${P(s.a)} C ${P(s.b)} ${P(s.c)} ${P(s.d)}`;
  const wr = s.wrap ?? 0;
  return <g>
    <path d={d} stroke={INK} strokeWidth={w + 11} fill="none" strokeLinecap="round" />
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
    {wr > 0.05 ? <g>
      <ellipse cx={s.d[0]} cy={s.d[1] - 4} rx={14 * wr + 2} ry={22} fill="none" stroke={INK} strokeWidth={w + 11} />
      <ellipse cx={s.d[0]} cy={s.d[1] - 4} rx={14 * wr + 2} ry={22} fill="none" stroke={color} strokeWidth={w} />
    </g> : null}
  </g>;
};
/** a tail hanging from the branch at bx down to a hip at h (rooted at the hip, coiled round the branch) */
const hangTail = (h: P2, bx: number, t: number, k = 1): TailS => ({a: h, b: [h[0] + 30 * k, h[1] - 40 * k], c: [bx - 26 * k + 4 * Math.sin(t * 3), BR_Y + 50 * k], d: [bx, BR_Y + 2], wrap: 1});
/** his tail when he stands: out behind his hip, up in an S, curled at the tip */
const standTail = (h: P2, t: number): TailS => ({a: [h[0] + 12, h[1] + 4], b: [h[0] + 110, h[1] + 30], c: [h[0] + 110, h[1] - 130 + 6 * Math.sin(t * 2.2)], d: [h[0] + 70 + 6 * Math.sin(t * 2.2 + 1), h[1] - 150]});
/** his tail lying flat along the ground / log behind him */
const flatTail = (h: P2, y: number): TailS => ({a: [h[0] + 10, h[1] + 4], b: [h[0] + 60, y], c: [h[0] + 120, y], d: [h[0] + 170, y - 16]});

// ====================================================================================================================
// the monkey (front view, upright in its own frame: hip at 0, 0; rotated / scaled as a whole). Its tail is drawn separately.
// ====================================================================================================================
type MMood = 'smug' | 'laugh' | 'grin' | 'shock';
type MonS = {x: number; y: number; s: number; rot: number; mood: MMood; hA: P2; hB: P2; fA: P2; fB: P2; banana?: boolean};
const Monkey: React.FC<{t: number; m: MonS}> = ({t, m}) => {
  const limb = (S: P2, E: P2, sd: number, L: number) => {
    const K = ik(S, E, L, L, sd);
    const d = `M ${P(S)} Q ${P([2 * K[0] - (S[0] + E[0]) / 2, 2 * K[1] - (S[1] + E[1]) / 2])} ${P(E)}`;
    return <g><path d={d} stroke={INK} strokeWidth={27} fill="none" strokeLinecap="round" /><path d={d} stroke={FUR} strokeWidth={16} fill="none" strokeLinecap="round" />
      <circle cx={E[0]} cy={E[1]} r={11} fill={MASK} stroke={INK} strokeWidth={5} /></g>;
  };
  const eyes = () => {
    if (m.mood === 'laugh') return <g>{[-15, 15].map((dx) => <path key={dx} d={`M ${dx - 9} -126 Q ${dx} -136 ${dx + 9} -126`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}</g>;
    const shock = m.mood === 'shock';
    return <g>{[-15, 15].map((dx) => <g key={dx}>
      <ellipse cx={dx} cy={-128} rx={shock ? 11 : 9.5} ry={shock ? 13 : 11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      <circle cx={dx + 1.5} cy={-127} r={shock ? 3.5 : 4.6} fill={INK} />
      {m.mood === 'smug' ? <path d={`M ${dx - 10.5} -128 A 10.5 11.5 0 0 1 ${dx + 10.5} -128 Z`} fill={MASK} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
    </g>)}</g>;
  };
  const mouth = m.mood === 'laugh' ? <path d={`M -16 -102 Q 0 ${-80 + 3 * Math.sin(t * 30)} 16 -102 Z`} fill="#5A2328" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    : m.mood === 'shock' ? <ellipse cx={0} cy={-96} rx={8} ry={10} fill="#5A2328" stroke={INK} strokeWidth={4} />
    : m.mood === 'grin' ? <path d="M -16 -102 Q 0 -86 16 -102" stroke={INK} strokeWidth={5} fill="#5A2328" strokeLinecap="round" />
    : <path d="M -14 -100 Q 2 -92 16 -106" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  return (
    <g transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) rotate(${m.rot.toFixed(2)}) scale(${m.s.toFixed(4)})`}>
      {limb([-14, 4], m.fA, 1, 34)}{limb([14, 4], m.fB, -1, 34)}
      <ellipse cx={0} cy={-34} rx={36} ry={46} fill={FUR} stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={-26} rx={22} ry={30} fill={MASK} stroke={INK} strokeWidth={5} />
      {limb([-26, -64], m.hA, m.hA[1] > -64 ? 1 : -1, 40)}{limb([26, -64], m.hB, m.hB[1] > -64 ? -1 : 1, 40)}
      {m.banana ? <g transform={`translate(${P(m.hB)}) rotate(-30)`}><path d="M -6 -34 Q 22 -6 -4 26 Q 6 -4 -14 -30 Z" fill={PEE} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g> : null}
      {/* head */}
      {[-1, 1].map((sd) => <g key={sd}><circle cx={sd * 46} cy={-126} r={17} fill={FUR} stroke={INK} strokeWidth={6} /><circle cx={sd * 46} cy={-126} r={8} fill={MASK} /></g>)}
      <circle cx={0} cy={-124} r={46} fill={FUR} stroke={INK} strokeWidth={7} />
      <path d="M -36 -122 Q -38 -150 -16 -150 Q 0 -140 16 -150 Q 38 -150 36 -122 Q 40 -90 0 -82 Q -40 -90 -36 -122 Z" fill={MASK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {eyes()}
      <ellipse cx={-5} cy={-110} rx={2.5} ry={3} fill={INK} /><ellipse cx={5} cy={-110} rx={2.5} ry={3} fill={INK} />
      {mouth}
    </g>
  );
};
/** a world point -> the monkey's own frame */
const monLocal = (m: MonS, p: P2): P2 => { const r = rot2([p[0] - m.x, p[1] - m.y], -m.rot); return [r[0] / m.s, r[1] / m.s]; };

// ====================================================================================================================
// the cat (side view, facing right when dir = 1; feet at y = 0)
// ====================================================================================================================
type CMood = 'calm' | 'yowl' | 'glare' | 'shame';
type CatS = {x: number; y: number; dir: number; mood: CMood; walk: number; moving: boolean; tailTip?: P2; fluff?: number};
const catHip = (c: CatS): P2 => [c.x - 52 * c.dir, c.y - 44];
const Cat: React.FC<{t: number; c: CatS}> = ({t, c}) => {
  const leg = (bx: number, off: number) => {
    const u = ((c.walk + off) % 1 + 1) % 1;
    const dx = c.moving ? (u < 0.5 ? 22 * (0.5 - 2 * u) : 22 * (-0.5 + (u - 0.5) * 2)) : 0;
    const lift = c.moving && u >= 0.5 ? 10 * Math.sin(Math.PI * (u - 0.5) * 2) : 0;
    return <path d={`M ${bx} -40 L ${bx + dx} ${-lift}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />;
  };
  const legC = (bx: number, off: number) => {
    const u = ((c.walk + off) % 1 + 1) % 1;
    const dx = c.moving ? (u < 0.5 ? 22 * (0.5 - 2 * u) : 22 * (-0.5 + (u - 0.5) * 2)) : 0;
    const lift = c.moving && u >= 0.5 ? 10 * Math.sin(Math.PI * (u - 0.5) * 2) : 0;
    return <path d={`M ${bx} -40 L ${bx + dx} ${-lift}`} stroke={CAT} strokeWidth={10} strokeLinecap="round" />;
  };
  const fl = c.fluff ?? 0;
  const eyes = c.mood === 'yowl' ? <g>{[0, 22].map((dx) => <g key={dx}><circle cx={56 + dx} cy={-96} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><circle cx={57 + dx} cy={-96} r={3} fill={INK} /></g>)}</g>
    : c.mood === 'glare' ? <g>{[0, 22].map((dx) => <g key={dx}><ellipse cx={56 + dx} cy={-96} rx={9} ry={5} fill="#FFF3A0" stroke={INK} strokeWidth={4} /><path d={`M ${56 + dx} -100 L ${56 + dx} -92`} stroke={INK} strokeWidth={3} /></g>)}
      <path d="M 44 -108 L 66 -102 M 90 -108 L 70 -102" stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>
    : c.mood === 'shame' ? <g>{[0, 22].map((dx) => <path key={dx} d={`M ${48 + dx} -96 Q ${56 + dx} -90 ${64 + dx} -96`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />)}</g>
    : <g>{[0, 22].map((dx) => <g key={dx}><ellipse cx={56 + dx} cy={-96} rx={8} ry={10} fill="#C9F06B" stroke={INK} strokeWidth={4} /><ellipse cx={57 + dx} cy={-96} rx={2.5} ry={7} fill={INK} /></g>)}</g>;
  return (
    <g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.dir} 1)`}>
      {legC(-50, 0.5)}{leg(-50, 0.5)}{legC(-50, 0.5)}{leg(30, 0)}{legC(30, 0)}
      <path d={`M -70 -60 Q -74 ${-96 - 14 * fl} -20 ${-96 - 10 * fl} Q 40 ${-100 - 10 * fl} 52 -66 Q 46 -36 0 -36 Q -66 -34 -70 -60 Z`} fill={CAT} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {fl > 0.1 ? Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-60 + i * 16} ${-92 - 10 * fl} l 4 ${-16 * fl} l 6 ${14 * fl}`} stroke={INK} strokeWidth={4} fill={CAT} strokeLinejoin="round" />) : null}
      {[-40, -14, 12].map((x) => <path key={x} d={`M ${x} -94 q 6 14 0 26`} stroke={CAT_DK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
      {leg(-34, 0)}{legC(-34, 0)}{leg(44, 0.5)}{legC(44, 0.5)}
      {/* head */}
      <path d="M 40 -118 L 46 -150 L 62 -128 Z M 76 -128 L 94 -150 L 96 -116 Z" fill={CAT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={68} cy={-96} r={34} fill={CAT} stroke={INK} strokeWidth={7} />
      {eyes}
      <path d="M 70 -82 l 8 0 l -4 5 z" fill="#F07A8C" stroke={INK} strokeWidth={2.5} />
      {c.mood === 'yowl' ? <ellipse cx={76} cy={-68} rx={9} ry={11} fill="#5A2328" stroke={INK} strokeWidth={3.5} />
        : <path d="M 66 -72 q 6 6 10 0 q 4 6 10 0" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
      <path d="M 90 -80 l 26 -6 M 90 -74 l 26 4 M 50 -80 l -22 -6" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

// ====================================================================================================================
// X-ray of his lower back (side view, facing left): spine, sacrum with nerve holes, 4 tailbones, the monkey tail, the bladder
// ====================================================================================================================
const Xray: React.FC<{t: number; k: number; tail: number; yank: number; leak: number; count: number; glow: number; label: string}> = ({t, k, tail, yank, leak, count, glow, label}) => {
  if (k < 0.01) return null;
  const R = 350;
  const yk = yank * (1 + 0.15 * Math.sin(t * 40) * (yank > 0.9 ? 1 : 0));
  // spine bits (local coords, panel centre 0,0)
  const lumbar = [-310, -235, -160].map((y, i) => ({x: 96 + i * 8, y}));
  const sacTop: P2 = [118, -100], sacBot: P2 = [168, 60];
  const coc: P2[] = [[176, 92], [178, 124], [172, 152], [160, 176]];
  const holes: P2[] = [[136, -60], [148, -20], [158, 20]];
  // the tail chain out of the back, pulled right by the yank
  const tailPts: P2[] = Array.from({length: 9}, (_, i) => [194 + i * 34 + yk * 70 * (i + 1) / 9, 96 - i * 6 + 10 * Math.sin(t * 3 + i * 0.6) * (1 - yank)]);
  const pullX = yk * 26;                                         // how far the stretched sacrum end drags the nerves
  const bladder: P2 = [-90, 110];
  const nerveD = (h: P2, i: number) => {
    const hx: P2 = [h[0] + pullX * (i + 1) / 3, h[1]];
    const end: P2 = [bladder[0] + 50, bladder[1] - 30 + i * 22];
    if (yank > 0.3) {
      const n = 10, pts = Array.from({length: n + 1}, (_, j) => { const u = j / n, p = lp2(hx, end, u); return `${p[0].toFixed(1)} ${(p[1] + (j % 2 ? 9 : -9) * Math.sin(Math.PI * u)).toFixed(1)}`; });
      return 'M ' + pts.join(' L ');
    }
    return `M ${P(hx)} Q ${(hx[0] + end[0]) / 2} ${hx[1] + 70} ${P(end)}`;
  };
  const flash = yank > 0.3 ? 0.5 + 0.5 * Math.sin(t * 30) : 0;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="xclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 1000) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#xclip)">
            {/* body silhouette: belly on the left, back + bottom on the right */}
            <path d="M -260 -420 Q -300 -100 -250 120 Q -200 300 0 330 Q 200 320 230 160 Q 250 40 200 -120 Q 170 -260 190 -420 Z" fill="#22306A" stroke={XLINE} strokeWidth={6} opacity={0.9} />
            {/* the bladder */}
            <ellipse cx={bladder[0]} cy={bladder[1]} rx={80} ry={70} fill={PEE} stroke={XLINE} strokeWidth={6} opacity={0.95} />
            <path d={`M ${bladder[0] - 14} ${bladder[1] + 66} L ${bladder[0] - 10} ${bladder[1] + 100} L ${bladder[0] + 10} ${bladder[1] + 100} L ${bladder[0] + 14} ${bladder[1] + 66}`} fill={PEE} stroke={XLINE} strokeWidth={5} />
            {/* the valve: shut (a bar) or open (drops) */}
            {leak < 0.05 ? <path d={`M ${bladder[0] - 18} ${bladder[1] + 96} L ${bladder[0] + 18} ${bladder[1] + 96}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
              : Array.from({length: 4}, (_, i) => { const u = (t * 2.2 + i / 4) % 1; return <ellipse key={i} cx={bladder[0] + 4 * Math.sin(i * 3)} cy={bladder[1] + 106 + u * 200} rx={9} ry={13} fill={PEE} stroke={INK} strokeWidth={3} opacity={leak * (1 - u)} />; })}
            {/* nerves from the holes above the tailbone to the bladder */}
            {holes.map((h, i) => <g key={i}>
              <path d={nerveD(h, i)} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d={nerveD(h, i)} stroke={flash > 0.5 ? '#FFFFFF' : RED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>)}
            {/* lumbar vertebrae */}
            {lumbar.map((v, i) => <rect key={i} x={v.x - 40 + pullX * 0.2} y={v.y - 28} width={80} height={56} rx={14} fill={XBONE} stroke={INK} strokeWidth={5} />)}
            {/* sacrum (a curved plate) */}
            <path d={`M ${sacTop[0] - 42 + pullX * 0.5} ${sacTop[1] - 18} L ${sacTop[0] + 46 + pullX * 0.5} ${sacTop[1] - 18} L ${sacBot[0] + 24 + pullX} ${sacBot[1]} L ${sacBot[0] - 18 + pullX} ${sacBot[1] + 12} Z`} fill={XBONE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {holes.map((h, i) => <circle key={i} cx={h[0] + pullX * (i + 1) / 3} cy={h[1]} r={9} fill={XNAVY} stroke={INK} strokeWidth={3} />)}
            {/* the 4 tailbones (glow gold one by one with the counter) */}
            {coc.map((c, i) => { const on = count > i + 0.5; return <g key={i}>
              {on && glow > 0.01 ? <circle cx={c[0] + pullX} cy={c[1]} r={26 + 4 * Math.sin(t * 10 + i)} fill={GOLD} opacity={0.55 * glow} /> : null}
              <ellipse cx={c[0] + pullX} cy={c[1]} rx={17 - i * 2} ry={13 - i} fill={on ? GOLD : XBONE} stroke={INK} strokeWidth={4} />
            </g>; })}
            {/* the monkey tail: a chain of bones in fur, out of the back */}
            {tail > 0.01 ? <g opacity={tail}>
              <path d={'M ' + [[178 + pullX, 96] as P2, ...tailPts].map(P).join(' L ')} stroke={FUR} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
              {tailPts.map((p, i) => <ellipse key={i} cx={p[0]} cy={p[1]} rx={14} ry={10 - i * 0.4} fill={XBONE} stroke={INK} strokeWidth={4} />)}
            </g> : null}
          </g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 540, top: 1000 - 350 * k - 10, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff',
        border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{label}</div>
    </div>
  );
};
const Meter: React.FC<{s: number; v: number}> = ({s, v}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: 1540, transform: `translate(-50%,-50%) rotate(-2deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`,
    borderRadius: 28, padding: '12px 30px 18px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, color: INK, textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 50}}>PEE CONTROL</div>
    <div style={{width: 560, height: 64, border: `7px solid ${INK}`, borderRadius: 18, marginTop: 8, position: 'relative', overflow: 'hidden', background: '#F3F0E6'}}>
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${v}%`, background: v < 30 ? RED : '#5BC46A'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46}}>{Math.round(v)} %</div>
    </div>
  </div>
) : null;
const Counter: React.FC<{s: number; v: number; bump: number}> = ({s, v, bump}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: 1520, transform: `translate(-50%,-50%) rotate(2deg) scale(${s * (1 + 0.12 * bump)})`, background: '#fff', border: `9px solid ${INK}`,
    borderRadius: 28, padding: '8px 36px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, color: INK, textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 120, lineHeight: 1, color: v >= 3.95 ? RED : INK}}>{Math.floor(v + 0.05)}</div>
    <div style={{fontSize: 42}}>YOUR TAIL BONES</div>
  </div>
) : null;
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Puddle: React.FC<{x: number; k: number; w?: number}> = ({x, k, w = 120}) => k > 0.01 ? (
  <W><g>
    <ellipse cx={x} cy={4} rx={w * k} ry={w * 0.22 * k} fill={PEE} stroke={INK} strokeWidth={5} />
    <ellipse cx={x - w * 0.35 * k} cy={1} rx={w * 0.22 * k} ry={w * 0.05 * k} fill="#FFF6B8" />
  </g></W>
) : null;
const Banana: React.FC<{p: P2; rot: number; bitten: number}> = ({p, rot, bitten}) => (
  <g transform={`translate(${P(p)}) rotate(${rot.toFixed(1)})`}>
    <path d={`M -4 -40 Q 30 -6 ${-2 + bitten * 6} ${30 - bitten * 22} Q 8 -4 -16 -36 Z`} fill={PEE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -10 -40 l 6 -12 l 6 10" fill="#7A5A2A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him?: GS; tail?: TailS; banana?: {p: P2; rot: number}; wet?: number; puddle?: number; mon?: MonS; monTail?: TailS; monSwing?: number;
  cat?: CatS; catTail?: TailS; catPuddle?: number};
const hip = (g: GS): P2 => [g.x, g.y];
/** him hanging upside down by the tail, eating (tc = idle clock) */
const hangGuy = (tc: number): GS => {
  const chew = Math.max(0, Math.sin(tc * 5));
  return {...G0, x: HIM_X, y: HANG_Y, rot: 180 + 3 * Math.sin(tc * 1.6), mood: 'happy', look: [0, 0.3], noMouth: false,
    hA: [-74, -224 + 6 * Math.sin(tc * 1.6)], hB: [34, -118 - 10 * chew], fA: [-30, 66], fB: [28, 62], sq: 0.08 * chew};
};
const MON_HANG = (tc: number, banana = true): MonS => ({x: M_X, y: M_HANG_Y, s: M_S, rot: 180 - 3 * Math.sin(tc * 1.6 + 0.8), mood: 'smug',
  hA: [-50, -160 + 6 * Math.sin(tc * 2)], hB: [40, -116], fA: [-30, 56], fB: [30, 56], banana});
const monHangTail = (m: MonS, tc: number): TailS => hangTail([m.x, m.y], m.x + 4, tc + 0.7, 0.8);
const openState = (tau: number, tc: number): ST => {
  const g = hangGuy(tc);
  const m = MON_HANG(tc);
  return {him: g, tail: hangTail(hip(g), HIM_X + 6, tc), banana: {p: [0, 0], rot: 0}, mon: m, monTail: monHangTail(m, tc)};
};
const standG = (t: number): GS => ({...G0, x: HIM_X, y: -84, rot: 0, mood: 'worry', look: [0, 0.2], hA: [-60, 40], hB: [60, 40], fA: [-26, 70], fB: [26, 70], sq: 0});
const CAT_TAIL = (c: CatS, t: number, tip?: P2): TailS => {
  const h = catHip(c);
  if (tip) return {a: h, b: lp2(h, tip, 0.33), c: lp2(h, tip, 0.66), d: tip};
  return {a: h, b: [h[0] - 40 * c.dir, h[1] - 10], c: [h[0] - 60 * c.dir, h[1] - 80 + 8 * Math.sin(t * 3)], d: [h[0] - 30 * c.dir, h[1] - 110]};
};
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'G') {
    const tau = t - TLAST;
    const JUMP = CUT_G + 0.1, HUNG = CUT_G + 0.8;
    if (t < HUNG) {
      // he springs off the log, flips upside down, his tail whips round the branch
      const u = eio(seg(t, JUMP, HUNG));
      const sit = sitG(t);
      const hg = hangGuy(tau);
      const g: GS = {...hg, x: lerp(sit.x, hg.x, u), y: lerp(sit.y, hg.y, u) - 200 * Math.sin(Math.PI * u), rot: lerp(0, hg.rot, u),
        hA: lp2(sit.hA, hg.hA, u), hB: lp2(sit.hB, hg.hB, u), fA: lp2(sit.fA, hg.fA, u), fB: lp2(sit.fB, hg.fB, u), mood: u < 0.6 ? 'joy' : 'happy', sq: 0};
      const tl = lpT(flatTail(hip(sit), LOG_Y - 4), hangTail(hip(g), HIM_X + 6, tau), eout(seg(t, JUMP + 0.25, HUNG)));
      const m = MON_HANG(tau);
      return {him: g, tail: tl, banana: {p: [0, 0], rot: 0}, mon: {...m, mood: 'grin'}, monTail: monHangTail(m, tau)};
    }
    return openState(tau, tau);
  }
  if (sh === 'A') {
    const s0 = openState(t, t);
    if (t < GRAB - 0.4) return s0;
    // the monkey reaches over, grabs his tail just under the branch and yanks it off; he drops, flips and lands on his feet
    const m = {...(s0.mon as MonS)};
    const grip: P2 = [HIM_X + 22, BR_Y + 46];
    const reach = eio(seg(t, GRAB - 0.4, GRAB));
    const pulled: P2 = [M_X - 10, BR_Y + 70];
    const handW = t < YANK ? lp2(lp2([M_X + 40, M_HANG_Y + 95], grip, reach), grip, 1) : lp2(grip, pulled, eout(seg(t, YANK, YANK + 0.15)));
    m.hA = monLocal(m, handW);
    m.mood = t < YANK ? 'smug' : 'laugh';
    if (t < YANK) return {...s0, mon: m};
    const u = seg(t, YANK, LAND);
    const hg = hangGuy(t), st = standG(t);
    const g: GS = {...st, x: HIM_X, y: lerp(hg.y, st.y, u * u), rot: lerp(180, 360, eio(u)), mood: 'pop', look: [0, -0.4],
      hA: lp2(hg.hA, [-80, -40], seg(u, 0, 0.3)), hB: lp2(hg.hB, [80, -40], seg(u, 0, 0.3)), fA: [-30, 60], fB: [30, 60]};
    const end: P2 = lp2(grip, handW, 1);
    const tl: TailS = {a: hip(g), b: [g.x + 40, g.y - 60], c: [end[0] - 10, end[1] + 60], d: end};
    return {him: g, tail: tl, banana: {p: [HIM_X + 60, lerp(-300, -10, seg(t, YANK, LAND + 0.05))], rot: 400 * u}, mon: m, monTail: monHangTail(m, t)};
  }
  if (sh === 'B') {
    // he lands; UH OH; the puddle spreads; he covers up; the monkey laughs above
    const g = standG(t);
    const sq = Math.exp(-(t - LAND) * 7) * Math.sin((t - LAND) * 30);
    g.sq = 0.4 * sq; g.mood = t < T.wet - 0.05 ? 'pop' : t < T.pants ? 'shock' : 'worry'; g.look = t < T.wet ? [0, -0.3] : [0, 0.6];
    if (t > T.pants - 0.1) { const u = eio(seg(t, T.pants - 0.1, T.pants + 0.15)); g.hA = lp2(g.hA, [-20, 6], u); g.hB = lp2(g.hB, [20, 6], u); g.tilt = -6 * u; }
    g.tears = t > 3.5 ? 0.4 : 0;
    const m = {...MON_HANG(t, false), mood: 'laugh' as MMood};
    return {him: g, tail: flatTail(hip(g), -8), wet: seg(t, T.wet, T.wet + 0.3), puddle: eout(seg(t, T.wet + 0.05, T.pants + 0.5)), mon: m, monTail: monHangTail(m, t),
      banana: {p: [HIM_X + 60, -10], rot: 400}};
  }
  if (sh === 'C') {
    const g = standG(t); g.mood = 'worry'; g.hA = [-20, 6]; g.hB = [20, 6];
    return {him: g, tail: flatTail(hip(g), -8), wet: 1, puddle: 1};
  }
  if (sh === 'D') {
    // a cat walks past behind him; he steps back onto its tail; YOWL; the cat jumps, lands, a little puddle, it glares
    const STEP = T.pulled - 0.18, YOWL = T.pulled, JUMP_E = YOWL + 0.6;
    const g = standG(t); g.mood = t < YOWL ? 'happy' : t < T.control ? 'shock' : 'worry';
    const back = eio(seg(t, STEP - 0.25, STEP));
    g.x = HIM_X - 30 * back; g.fA = [-26 - 30 * back, 70 - 18 * Math.sin(Math.PI * seg(t, STEP - 0.25, STEP))];
    g.look = t < YOWL ? [-0.4, 0] : [-0.8, 0.4];
    const walkX = lerp(-330, -40, seg(t, CUT_D, STEP + 0.05));
    let cat: CatS = {x: walkX, y: 0, dir: 1, mood: 'calm', walk: t * 2.2, moving: t < STEP + 0.05};
    let catTail = CAT_TAIL(cat, t);
    const footW: P2 = [g.x + g.fA[0] + 6, -10];
    if (t >= STEP && t < YOWL + 0.12) {
      // stuck under his foot: the cat strains forward and the tail stretches
      const pull = seg(t, STEP + 0.02, YOWL);
      cat = {...cat, x: walkX + 70 * eout(pull), moving: true, walk: t * 5};
      catTail = CAT_TAIL(cat, t, footW);
    } else if (t >= YOWL + 0.12) {
      const u = seg(t, YOWL + 0.12, JUMP_E);
      const x0 = walkX + 70;
      cat = {...cat, x: x0 + 140 * eout(u), y: -230 * Math.sin(Math.PI * u), moving: false, mood: t < T.control ? 'yowl' : t < T.pee + 0.2 ? 'shame' : 'glare', fluff: 1 - seg(t, JUMP_E, JUMP_E + 0.6)};
      catTail = CAT_TAIL(cat, t);
      if (t > T.pee + 0.2) cat.dir = -1, catTail = CAT_TAIL(cat, t);
    }
    return {him: g, tail: flatTail(hip(g), -8), cat, catTail, catPuddle: eout(seg(t, T.pee - 0.05, T.pee + 0.45))};
  }
  if (sh === 'E') {
    // the spider monkey hangs by its tail alone, lets go with hands and feet and swings
    const free = eio(seg(t, T.hangs - 0.3, T.hangs + 0.1));
    const m: MonS = {...MON_HANG(t, false), rot: 180, mood: t < T.weight ? 'smug' : 'grin',
      hA: lp2([-20, 60], [-70, -150], free), hB: lp2([20, 60], [70, -150], free), fA: lp2([-26, 56], [-40, 44], free), fB: lp2([26, 56], [40, 44], free)};
    const swing = 12 * Math.sin((t - CUT_E) * 3.2) * seg(t, T.hangs - 0.2, T.hangs + 0.6);
    return {mon: m, monTail: hangTail([m.x, m.y], m.x + 4, t, 0.8), monSwing: swing};
  }
  // F: he sits on the log
  return {him: sitG(t), tail: flatTail([HIM_X, LOG_Y - 4], LOG_Y - 4)};
};
function sitG(t: number): GS {
  return {...G0, x: HIM_X, y: LOG_Y - 8, rot: 0, mood: t > T.sitting ? 'pop' : 'focus', look: [0.2, 0.6], hA: [-70, 30], hB: [70, 30], fA: [-48, 74], fB: [48, 74], sq: 0};
}

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 30, y: -395, k: 2.85};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: 0, y: -250, k: 2.6}, {t: CUT_G + 0.8, x: 20, y: -360, k: 2.7}, {t: TLAST - 0.35, x: 30, y: -392, k: 2.83}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: GRAB, x: 34, y: -410, k: 3.0}, {t: YANK, x: 30, y: -400, k: 2.95}, {t: CUT_B - 0.001, x: 0, y: -280, k: 2.6},     // A
    {t: CUT_B, x: HIM_X + 30, y: -140, k: 3.7}, {t: CUT_C - 0.001, x: HIM_X + 30, y: -145, k: 3.85},                          // B
    {t: CUT_C, x: HIM_X, y: -160, k: 3.0}, {t: CUT_D - 0.001, x: HIM_X, y: -165, k: 3.2},                                     // C
    {t: CUT_D, x: -120, y: -150, k: 2.9}, {t: T.pulled, x: -30, y: -170, k: 3.0}, {t: T.control, x: 60, y: -190, k: 2.8},     // D
    {t: CUT_E - 0.001, x: 90, y: -180, k: 2.95},
    {t: CUT_E, x: M_X, y: -470, k: 3.1}, {t: CUT_F - 0.001, x: M_X, y: -460, k: 3.45},                                        // E
    {t: CUT_F, x: HIM_X + 20, y: -150, k: 3.0}, {t: CUT_G - 0.001, x: HIM_X + 20, y: -160, k: 3.2},                            // F
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const TailScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> =
  ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'G' ? t - TLAST : t;
  const tc = sh === 'G' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, YANK, 9, 8) + hit(t, LAND, 14, 7) + hit(t, T.pulled, 10, 7) + hit(t, T.tailbone, 6, 7) + hit(tau, 0.0, 6, 9);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  // banana: in his hand while he hangs; flying / on the ground otherwise
  const hangBanana = g && (sh === 'A' || sh === 'G') && !(sh === 'A' && t > YANK);
  const handB: P2 | null = g ? add([g.x, g.y], rot2([g.hB[0], g.hB[1]], g.rot)) : null;
  const sk = {
    yank: popIn(t, YANK, 0.2) * inS(t, YANK, CUT_B),
    thud: popIn(t, LAND, 0.18) * inS(t, LAND, CUT_B + 0.3),
    uhoh: popIn(t, T.wet, 0.2) * inS(t, T.wet, CUT_C),
    wet: popIn(t, T.pants, 0.2) * inS(t, T.pants, CUT_C),
    nerves: popIn(t, T.nerves, 0.22) * inS(t, T.nerves, CUT_D),
    yankX: popIn(t, T.tailbone - 0.1, 0.2) * inS(t, T.tailbone - 0.1, CUT_D),
    yowl: popIn(t, T.pulled, 0.2) * inS(t, T.pulled, T.control),
    oops: popIn(t, T.pee + 0.1, 0.22) * inS(t, T.pee + 0.1, CUT_E),
    noHands: popIn(t, T.hangs, 0.22) * inS(t, T.hangs, CUT_F),
    fullW: popIn(t, T.weight, 0.22) * inS(t, T.weight, CUT_F),
    sitting: popIn(t, T.sitting, 0.22) * inS(t, T.sitting, CUT_G),
    wee: popIn(t, CUT_G + 0.2, 0.22) * inS(t, CUT_G + 0.2, CUT_G + 1.0),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  const swingTf = S.monSwing ? `rotate(${S.monSwing.toFixed(2)} ${M_X + 4} ${BR_Y})` : '';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FBF7EC'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Jungle t={tc} />{sh === 'F' || (sh === 'G' && t < CUT_G + 0.5) ? <Log x={HIM_X + 30} /> : null}</Layer>
      <Layer cam={cam} z={1000}>
        <Puddle x={HIM_X + 4} k={S.puddle ?? 0} />
        {S.cat ? <Puddle x={S.cat.x + 10} k={S.catPuddle ?? 0} w={70} /> : null}
        {S.banana && !hangBanana ? <W><Banana p={S.banana.p} rot={S.banana.rot} bitten={0.6} /></W> : null}
        {S.mon ? <W><g transform={swingTf}>{S.monTail ? <TailD s={S.monTail} w={17} /> : null}<Monkey t={tc} m={S.mon} /></g></W> : null}
        {S.catTail ? <W><TailD s={S.catTail} w={16} color={CAT} /></W> : null}
        {S.cat ? <W><Cat t={t} c={S.cat} /></W> : null}
        {S.tail ? <W><TailD s={S.tail} /></W> : null}
        {g ? <Guy t={tc} g={g} /> : null}
        {g && (S.wet ?? 0) > 0.01 ? <W><ellipse cx={g.x} cy={g.y + 4} rx={30 * (S.wet ?? 0)} ry={20 * (S.wet ?? 0)} fill={PEE} stroke={INK} strokeWidth={4} opacity={0.9} /></W> : null}
        {hangBanana && handB && g ? <W><Banana p={handB} rot={g.rot - 150} bitten={0.6} /></W> : null}
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' ? <>
          <Txt x={HIM_X + 70} y={BR_Y - 40} s={sk.yank} text="YANK" size={56} rot={-8} fill={RED} />
          <Txt x={HIM_X - 80} y={-60} s={sk.thud} text="THUD" size={46} rot={6} fill={GOLD} />
        </> : null}
        {sh === 'G' ? <Txt x={HIM_X + 40} y={-470} s={sk.wee} text="WHEE" size={50} rot={-6} fill={GOLD} /> : null}
        {sh === 'B' ? <>
          <Txt x={HIM_X + 30} y={-330} s={sk.uhoh} text="UH OH" size={44} rot={-7} fill={GOLD} />
          <Txt x={HIM_X + 85} y={-40} s={sk.wet} text="WET" size={42} rot={8} fill={PEE} />
        </> : null}
        {sh === 'D' ? <>
          <Txt x={-40} y={-390} s={sk.yowl} text="YOWL" size={56} rot={-8} fill={RED} />
          <Txt x={60} y={-380} s={sk.oops} text="OOPS" size={48} rot={6} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <>
          <Txt x={M_X} y={-250} s={sk.noHands * (1 - sk.fullW)} text="NO HANDS" size={40} rot={-6} fill={GOLD} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <>
          <Xray t={t} k={popIn(t, CUT_C, 0.3)} tail={1} yank={eout(seg(t, T.tailbone - 0.12, T.tailbone + 0.1))} leak={seg(t, T.tailbone + 0.15, T.tailbone + 0.35)} count={0} glow={0} label="X-RAY: YOU" />
          <BigWord text="BLADDER NERVES" top={1540} s={sk.nerves * (1 - sk.yankX)} color={RED} size={84} />
          <BigWord text="YANK" top={1560} s={sk.yankX} color={GOLD} size={120} rot={4} />
        </> : null}
        {sh === 'D' ? <Meter s={popIn(t, T.lose - 0.3, 0.22)} v={100 * (1 - eio(seg(t, T.lose, T.control)))} /> : null}
        {sh === 'E' ? <BigWord text="FULL WEIGHT" top={1560} s={sk.fullW} color={GOLD} size={100} rot={3} /> : null}
        {sh === 'F' ? <>
          <Xray t={t} k={popIn(t, CUT_F + 0.15, 0.3)} tail={0} yank={0} leak={0} count={4 * seg(t, T.four - 0.05, T.bones)} glow={1} label="X-RAY: YOU" />
          <Counter s={popIn(t, T.tail3, 0.22)} v={4 * seg(t, T.four - 0.05, T.bones)} bump={hit(t, T.bones, 1, 8)} />
          <BigWord text="SITTING ON IT" top={1730} s={sk.sitting} color={GOLD} size={80} rot={-3} />
        </> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you had a monkey's tail??" handle="@swingy_doodle" likes="3.1K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={13.3} until={CUT_G - 0.08} text="Would you still want one?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const tailCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): a boing as he swings on his tail, the monkey chatters, chomp; the yank, the drop, the landing
    {f: 'boing.wav', at: 0, db: -6}, {f: 'whoosh.wav', at: 0, db: -16}, {f: 'monkey.wav', at: 0.5, db: -22, to: 0.9}, {f: 'chomp.wav', at: 0.95, db: -18}, {f: 'creak.wav', at: 0.3, db: -26, to: 0.8},
    {f: 'chatter.wav', at: GRAB - 0.3, db: -24, to: 0.6}, {f: 'stretch.wav', at: YANK - 0.1, db: -14}, {f: 'twang.mp3', at: YANK, db: -10, to: 0.5}, {f: 'slide_down.wav', at: YANK + 0.05, db: -18},
    {f: 'thud.wav', at: LAND, db: -6},
    // B: uh oh - the trickle, the gasp, the monkey laughs
    {f: 'gasp.wav', at: T.wet - 0.05, db: -16}, {f: 'glug.wav', at: T.wet + 0.05, db: -14, to: 1.0}, {f: 'monkey.wav', at: T.pants, db: -20, to: 0.9}, {f: 'crowd_gasp.wav', at: T.pants + 0.1, db: -28, to: 0.8},
    // C: the X-ray - scanner, the nerves zap when the tail is yanked, drips
    {f: 'page_flip.wav', at: CUT_C - 0.3, db: -24}, {f: 'scanner.wav', at: CUT_C, db: -22}, {f: 'ding.mp3', at: T.nerves, db: -24},
    {f: 'stretch.wav', at: T.tailbone - 0.15, db: -16}, {f: 'zap.wav', at: T.tailbone, db: -10}, ...[0.4, 0.85, 1.3, 1.7, 2.1, 2.45].map((d, i) => ({f: 'pop.wav', at: T.tailbone + d, db: -26 - (i % 2) * 3})),
    // D: the cat - footsteps, the stretch, YOWL, the meter drains, the trickle, a laugh
    {f: 'page_flip.wav', at: CUT_D - 0.3, db: -24}, {f: 'meow.wav', at: CUT_D + 0.2, db: -24, to: 0.7}, {f: 'step.wav', at: T.pulled - 0.2, db: -16}, {f: 'stretch.wav', at: T.pulled - 0.16, db: -18},
    {f: 'cat_hiss.wav', at: T.pulled, db: -10, to: 0.8}, {f: 'boing.wav', at: T.pulled + 0.14, db: -18}, {f: 'thud.wav', at: T.pulled + 0.72, db: -20},
    {f: 'slide_down.wav', at: T.lose, db: -18}, ...ticks(T.lose, T.control, 6), {f: 'wrong.wav', at: T.control + 0.02, db: -20},
    {f: 'glug.wav', at: T.pee - 0.02, db: -18, to: 0.7}, {f: 'crowd_laugh.wav', at: T.pee + 0.2, db: -20, to: 1.2},
    // E: the spider monkey swings by its tail - creak, whoosh, a happy chatter
    {f: 'page_flip.wav', at: CUT_E - 0.3, db: -24}, {f: 'creak.wav', at: CUT_E + 0.1, db: -24, to: 0.8}, {f: 'whoosh_slow.wav', at: T.hangs, db: -20}, {f: 'whoosh_slow.wav', at: T.hangs + 1.0, db: -22},
    {f: 'monkey.wav', at: T.weight, db: -20, to: 0.8}, {f: 'tada.wav', at: T.weight + 0.02, db: -26},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: the X-ray of his tailbone - counter ticks, ding
    {f: 'page_flip.wav', at: CUT_F - 0.3, db: -24}, {f: 'scanner.wav', at: CUT_F + 0.15, db: -24}, ...ticks(T.four - 0.05, T.bones, 4, -26), {f: 'ding.mp3', at: T.bones + 0.02, db: -20},
    {f: 'squeak.wav', at: T.sitting, db: -22},
    // G: he springs up, whoosh round the branch; frame 0's boing is the next loop's first sound
    {f: 'boing.wav', at: CUT_G + 0.1, db: -16}, {f: 'whoosh.wav', at: CUT_G + 0.35, db: -18}, {f: 'creak.wav', at: CUT_G + 0.8, db: -24, to: 0.6},
    {f: 'chomp.wav', at: 17.3, db: -22}, {f: 'monkey.wav', at: 17.6, db: -26, to: 0.6},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const TailFx: React.FC = () => <SoundLayer cues={tailCues()} />;
export const TailVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<TailScene t={0} uid="s" />}>
        <TailScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="tail/vo/tight.mp3" voiceAt={0.1} cues={tailCues()} />
    </AbsoluteFill>
  );
};
export const TailWide: React.FC = () => <WideFit.Provider value={0.72}><TailVideo /></WideFit.Provider>;
void pulse; void clamp; void ([] as Mood[]);
