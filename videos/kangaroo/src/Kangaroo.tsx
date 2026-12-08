// "What if you had a kangaroo's legs?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: on an outback road he is at the top of a hop over a red car on big brown kangaroo legs (BOING), a smug kangaroo hops
// beside him. 1.5 close-up: he hops again, lands, and his heel SNAPs at 3.0 (eyes pop, he crumples). 3.85 X-RAY: KANGAROO LEG -
// the heel tendon is a spring (SPRINGS, HEEL TENDON). 7.0 the kangaroo hops, the spring on its shin STRETCHes on landing and FLINGs
// it up. 10.0 it zooms back and forth faster and faster: SPEED 10 -> 22 KM/H while ENERGY stays flat (NO EXTRA); its wind spins him
// round on his crutches (dizzy, laugh). 12.55 X-RAY closer: a fast hop pulls the tendon past half its breaking point (meter, OVER
// HALF). 15.62 X-RAY: YOUR HEEL - a thin cord that stretches and SNAPs. 16.9 back at the car: the kangaroo hops easily (EASY), then
// both take off = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, inS, pulse, Txt, GOLD, RED, headPt, mixC, Tube} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py), word times in src/data/words.json. Last word ends 19.09 s.
export const DURATION = 1156 / FPS;   // 19.27 s: the frame before the last (1154) is on boil wobble 0, like frame 0
export const TLAST = (1156 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  hop: wt(6), car: wt(9), snap: wt(11), heel: wt(13), springs: wt(18), tendons: wt(20), heels: wt(23),
  landing: wt(25), stretches: wt(26), fling: wt(30), forward: wt(32), faster: wt(35), costs: wt(36), no: wt(38), energy: wt(40),
  fast: wt(43), hop2: wt(44), past: wt(47), half: wt(48), breaking: wt(50), point: wt(51), yours: wt(52), snap2: wt(54),
  kangaroo: wt(57), look: wt(60), easy: wt(61),
  cta: 10.25,
};
const CUT_B = 1.5, CUT_C = 3.85, CUT_D = 7.0, CUT_E = 10.0, CUT_F = 12.55, CUT_G = 15.62, CUT_H = 16.9;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : t < CUT_H ? 'G' : 'H');
const SNAP = T.snap;                       // his heel snaps on the landing (B)
const LAND_B = SNAP - 0.06;
const SPIN = 11.95;                        // the kangaroo's wind spins him round (E)

// ---------- colours / layout ----------
const SAND = '#F2C98A', SAND_DK = '#D9A45E', DIRT = '#E39A5B', DIRT_DK = '#C77B3E', ROAD = '#9A9AA6', ROAD_DK = '#7C7C88';
const FUR = '#C98B55', FUR_DK = '#9C6535', FUR_LT = '#F1D6AE';
const CAR = '#E2453C', CAR_DK = '#B5302A', GLASS = '#BFE8F7';
const XNAVY = '#17204A', XLINE = '#DCE6FF';
const CAR_X = 0, ROO_X = 275, HIM_START = -195, HIM_END = 150;
const HOP_HALF = 0.55, HOP_H = 215;

// ====================================================================================================================
// the set: an outback road - a far red rock, dry bushes, red dirt, a grey road
// ====================================================================================================================
const Outback: React.FC<{t: number}> = ({t}) => (
  <W>
    {/* far rock */}
    <path d="M -620 -150 Q -560 -300 -380 -305 Q -230 -300 -180 -150 Z" fill={DIRT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -520 -250 q 30 20 20 70 M -380 -280 q 10 40 -10 110 M -270 -250 q -10 40 10 90" stroke={DIRT_DK} strokeWidth={5} fill="none" strokeLinecap="round" />
    {/* far ground */}
    <path d="M -1400 -150 Q 0 -170 1400 -150 L 1400 -60 L -1400 -60 Z" fill={SAND} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {/* bushes */}
    {Array.from({length: 9}, (_, i) => { const x = -1000 + i * 260 + 60 * rnd(i * 1.7), y = -140 + 30 * rnd(i * 2.9), s = 0.7 + 0.5 * rnd(i * 3.3);
      return <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})`}>
        <path d="M -40 0 Q -50 -36 -20 -42 Q -6 -66 18 -48 Q 46 -50 42 -14 Q 48 0 40 0 Z" fill="#9DBF6A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -14 -20 l 6 -10 M 10 -26 l 4 -12" stroke="#6E9444" strokeWidth={4} strokeLinecap="round" /></g>; })}
    {/* road */}
    <path d="M -1400 -60 L 1400 -60 L 1400 30 L -1400 30 Z" fill={ROAD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({length: 14}, (_, i) => <rect key={i} x={-1400 + i * 210} y={-18} width={110} height={10} rx={5} fill="#FFFFFF" opacity={0.85} />)}
    {/* near red dirt */}
    <path d="M -1400 30 L 1400 30 L 1400 1400 L -1400 1400 Z" fill={DIRT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({length: 30}, (_, i) => { const x = -1300 + i * 90 + 30 * rnd(i), y = 60 + 140 * rnd(i * 4.4);
      return <ellipse key={i} cx={x} cy={y} rx={10 + 6 * rnd(i * 2)} ry={5} fill={DIRT_DK} />; })}
    {/* heat shimmer */}
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-300 + i * 260} -200 q 20 ${-8 + 4 * Math.sin(t * 3 + i)} 40 0 t 40 0`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.5} />)}
  </W>
);

/** a red car, side view, wheels on the ground (origin = centre bottom) */
const Car: React.FC<{x: number; scare?: number}> = ({x, scare = 0}) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M -150 -40 L -150 -78 Q -150 -92 -134 -94 L -92 -98 L -60 -140 Q -52 -150 -38 -150 L 60 -150 Q 74 -150 84 -138 L 112 -98 L 136 -94 Q 152 -90 152 -74 L 152 -40 Z"
      fill={CAR} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -80 -100 L -54 -136 L -8 -136 L -8 -100 Z" fill={GLASS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 4 -100 L 4 -136 L 56 -136 L 82 -100 Z" fill={GLASS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -150 -66 L 152 -66" stroke={CAR_DK} strokeWidth={5} />
    <rect x={138} y={-86} width={14} height={12} rx={3} fill="#FFE07A" stroke={INK} strokeWidth={3} />
    {[-92, 96].map((wx) => <g key={wx}><circle cx={wx} cy={-30} r={30} fill="#3B3B45" stroke={INK} strokeWidth={6} /><circle cx={wx} cy={-30} r={12} fill="#C9C9D2" stroke={INK} strokeWidth={4} /></g>)}
    {/* worried headlight eyes when he flies over */}
    {scare > 0.05 ? <g opacity={scare}><ellipse cx={-30} cy={-118} rx={9} ry={11} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={-30} cy={-112} r={4} fill={INK} />
      <ellipse cx={30} cy={-118} rx={9} ry={11} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={30} cy={-112} r={4} fill={INK} /></g> : null}
  </g>
);

// ====================================================================================================================
// his kangaroo legs (front view, drawn in his body frame behind the torso): fat brown thighs, thin shins, long feet
// ====================================================================================================================
type KL = {flop?: number; crack?: number; bandage?: number; crutch?: number};
const KLegs: React.FC<{g: GS; k: KL; t: number}> = ({g, k, t}) => {
  const leg = (sd: number) => {
    const H: P2 = [sd * 22, 0], F = sd < 0 ? g.fA : g.fB;
    const K: P2 = [(H[0] + F[0]) / 2 + sd * 34, (H[1] + F[1]) / 2 - 6];
    const flop = sd > 0 ? (k.flop ?? 0) : 0;
    const fa = sd * (24 + 50 * flop);
    return <g key={sd}>
      <path d={`M ${P(H)} Q ${P([K[0] + sd * 16, K[1] - 20])} ${P(K)}`} stroke={INK} strokeWidth={58} fill="none" strokeLinecap="round" />
      <path d={`M ${P(H)} Q ${P([K[0] + sd * 16, K[1] - 20])} ${P(K)}`} stroke={FUR} strokeWidth={46} fill="none" strokeLinecap="round" />
      <Tube d={`M ${P(K)} L ${P(F)}`} w={24} fill={FUR} />
      <g transform={`translate(${P(F)}) rotate(${fa.toFixed(1)})`}>
        <ellipse cx={0} cy={26} rx={15} ry={34} fill={FUR} stroke={INK} strokeWidth={5.5} />
        <path d="M -9 54 l -3 10 M 0 57 l 0 11 M 9 54 l 3 10" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      </g>
      <path d={`M ${H[0] - sd * 6} -6 q ${sd * 12} 10 ${sd * 24} 0`} stroke={FUR_DK} strokeWidth={4} fill="none" strokeLinecap="round" />
      {sd > 0 && (k.crack ?? 0) > 0.01 ? <g opacity={k.crack} transform={`translate(${P(F)})`}>
        <path d="M -20 -10 L -6 -2 L -16 6 L 2 12 L -8 20" stroke={RED} strokeWidth={6} fill="none" strokeLinejoin="round" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${18 + 6 * i} ${-20 + 12 * i} l ${14} ${-6 + 4 * i}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />)}
      </g> : null}
      {sd > 0 && (k.bandage ?? 0) > 0.01 ? <g opacity={k.bandage} transform={`translate(${P(F)})`}>
        <rect x={-20} y={-18} width={40} height={36} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
        <path d="M -18 -6 h 36 M -18 6 h 36" stroke="#DDD" strokeWidth={3} />
        <path d="M -6 0 h 12 M 0 -6 v 12" stroke={RED} strokeWidth={4} strokeLinecap="round" />
      </g> : null}
    </g>;
  };
  const cr = k.crutch ?? 0, gy = -g.y / g.s;   // ground in his body frame
  return (
    <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`}>
      {cr > 0.01 ? [-1, 1].map((sd) => <g key={'c' + sd} opacity={cr}>
        <path d={`M ${sd * 60} -96 L ${sd * 86} ${gy}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <path d={`M ${sd * 60} -96 L ${sd * 86} ${gy}`} stroke="#B9B9C6" strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${sd * 44} -100 L ${sd * 76} -92`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${sd * 64} -10 L ${sd * 78} -12`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      </g>) : null}
      {[-1, 1].map(leg)}
      {/* little dust puff under his feet on a landing (t-driven wobble only) */}
      <path d={`M -10 ${-4 + Math.sin(t * 9)} h 0`} stroke="none" />
    </g></W>
  );
};

// ====================================================================================================================
// the kangaroo, side view (origin = under its feet, facing right for dir 1): crouch / air poses, moods, a spring on the shin
// ====================================================================================================================
type RMood = 'smug' | 'laugh' | 'happy' | 'focus';
type RooS = {x: number; y: number; s: number; dir: 1 | -1; air: number; crouch: number; mood: RMood; spring?: number; stress?: number};
const Roo: React.FC<{t: number; r: RooS}> = ({t, r}) => {
  const c = r.crouch, a = r.air, m = r.mood;
  const bodyDy = 26 * c - 10 * a, lean = -8 * c + 6 * a;
  const knee: P2 = [lerp(26, 4, a) + 10 * c, lerp(-58, -40, a) + 14 * c];
  const heel: P2 = [lerp(-34, -70, a), lerp(-12, -40, a) + 2 * c];
  const toe: P2 = [lerp(70, 10, a), lerp(-2, 6, a)];
  const hip: P2 = [-18, -78 + bodyDy];
  const sp = r.spring ?? 0, stress = r.stress ?? 0;
  const springCol = mixC(GOLD, RED, stress);
  // spring (tendon) along the back of the shin: calf -> heel
  const calf: P2 = [lerp(knee[0], heel[0], 0.25) - 10, lerp(knee[1], heel[1], 0.25) - 6];
  const coil = () => {
    const n = 7, dx = heel[0] - calf[0], dy = heel[1] - calf[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, amp = 9 - 3 * c;
    let d = `M ${P(calf)}`;
    for (let i = 1; i <= n * 2; i++) { const u = i / (n * 2), s = i % 2 ? 1 : -1; d += ` L ${(calf[0] + dx * u + nx * amp * s).toFixed(1)} ${(calf[1] + dy * u + ny * amp * s).toFixed(1)}`; }
    return d + ` L ${P(heel)}`;
  };
  const br = Math.sin(t * 2.4) * 2;
  const eyeX = 78, eyeY = -228 + bodyDy;
  return (
    <g transform={`translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) scale(${(r.s * r.dir).toFixed(4)} ${r.s.toFixed(4)})`}>
      {/* tail */}
      <path d={`M ${hip[0] - 10} ${hip[1] + 6} Q -110 ${-30 + bodyDy * 0.4 - 30 * a} -200 ${lerp(-6, -60, a)} Q -120 ${-6 + bodyDy * 0.3 - 26 * a} ${hip[0] + 10} ${hip[1] + 30}`}
        fill={FUR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* far hind leg (darker) */}
      <path d={`M ${hip[0] + 4} ${hip[1]} Q ${knee[0] + 18} ${knee[1] - 20} ${knee[0] + 8} ${knee[1]} L ${heel[0] + 6} ${heel[1]} L ${toe[0] + 4} ${toe[1] - 2}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${hip[0] + 4} ${hip[1]} Q ${knee[0] + 18} ${knee[1] - 20} ${knee[0] + 8} ${knee[1]} L ${heel[0] + 6} ${heel[1]} L ${toe[0] + 4} ${toe[1] - 2}`} stroke={FUR_DK} strokeWidth={19} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* body */}
      <g transform={`translate(0 ${bodyDy.toFixed(1)}) rotate(${lean.toFixed(1)} -10 -80)`}>
        <path d="M -70 -60 Q -86 -150 -10 -186 Q 40 -206 62 -180 Q 72 -150 52 -110 Q 40 -70 30 -50 Q -20 -30 -70 -60 Z" transform={`translate(0 ${br * 0.5})`}
          fill={FUR} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 10 -170 Q 50 -160 40 -110 Q 30 -74 10 -60 Q -6 -100 10 -170 Z" fill={FUR_LT} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {/* little arms */}
        <path d="M 40 -150 Q 70 -140 74 -118" stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d="M 40 -150 Q 70 -140 74 -118" stroke={FUR} strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* head */}
        <g transform={`translate(0 ${br * 0.6})`}>
          <path d="M 34 -250 Q 26 -300 44 -302 Q 60 -296 56 -246 Z" fill={FUR} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          <path d="M 40 -256 Q 38 -288 46 -290 Q 52 -286 50 -254 Z" fill="#E7A9A0" />
          <path d="M 20 -200 Q 18 -250 64 -252 Q 104 -250 124 -222 Q 132 -206 118 -198 Q 90 -188 50 -192 Q 26 -188 20 -200 Z" fill={FUR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={124} cy={-216} rx={8} ry={6} fill={INK} />
          {m === 'laugh' || m === 'happy' ? <path d={`M ${eyeX - 11} ${eyeY + 4} Q ${eyeX} ${eyeY - 9} ${eyeX + 11} ${eyeY + 4}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            : <g><ellipse cx={eyeX} cy={eyeY} rx={11} ry={13} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={eyeX + 3} cy={eyeY + 2} r={5.5} fill={INK} />
              {m === 'smug' ? <path d={`M ${eyeX - 12} ${eyeY - 1} A 12 13 0 0 1 ${eyeX + 12} ${eyeY - 1} Z`} fill={FUR} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
              {m === 'focus' ? <path d={`M ${eyeX - 14} ${eyeY - 18} L ${eyeX + 12} ${eyeY - 12}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" /> : null}</g>}
          {m === 'laugh' ? <path d="M 84 -204 Q 104 -200 118 -204 Q 112 -186 98 -186 Q 86 -188 84 -204 Z" fill="#5A2328" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            : <path d={m === 'smug' ? 'M 86 -202 Q 102 -196 116 -206' : 'M 86 -202 Q 100 -194 116 -202'} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        </g>
      </g>
      {/* near hind leg: big thigh, shin, long foot */}
      <ellipse cx={hip[0] + 10} cy={hip[1] + 4} rx={52} ry={40} transform={`rotate(${-20 + 10 * a} ${hip[0] + 10} ${hip[1] + 4})`} fill={FUR} stroke={INK} strokeWidth={6.5} />
      <path d={`M ${hip[0] + 30} ${hip[1] + 20} L ${P(knee)} L ${P(heel)}`} stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${hip[0] + 30} ${hip[1] + 20} L ${P(knee)} L ${P(heel)}`} stroke={FUR} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${P(heel)} L ${P(toe)}`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d={`M ${P(heel)} L ${P(toe)}`} stroke={FUR} strokeWidth={13} fill="none" strokeLinecap="round" />
      {sp > 0.01 ? <g opacity={sp}>
        <path d={coil()} stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d={coil()} stroke={springCol} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </g> : null}
    </g>
  );
};
/** a hop over one period: u 0..1 -> {lift (0..1 parabola), air, crouch} - crouched just before take-off and after landing */
const hopPose = (u: number) => {
  const air = u > 0.12 && u < 0.88 ? 1 : 0;
  const v = clamp((u - 0.12) / 0.76);
  const lift = air ? 4 * v * (1 - v) : 0;
  const crouch = u < 0.12 ? Math.sin((Math.PI * u) / 0.12) : u > 0.88 ? Math.sin((Math.PI * (u - 0.88)) / 0.12) : 0;
  return {lift, air: air ? clamp(Math.min(v, 1 - v) * 6) : 0, crouch};
};

// ====================================================================================================================
// screen-space panels
// ====================================================================================================================
const PanelTitle: React.FC<{text: string; k: number; top: number}> = ({text, k, top}) => (
  <div style={{position: 'absolute', left: 540, top, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff',
    border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
);
const coilD = (A: P2, B: P2, n: number, amp: number) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  let d = `M ${P(A)}`;
  for (let i = 1; i <= n * 2; i++) { const u = i / (n * 2 + 1), s = i % 2 ? 1 : -1; d += ` L ${(A[0] + dx * u + nx * amp * s).toFixed(1)} ${(A[1] + dy * u + ny * amp * s).toFixed(1)}`; }
  return d + ` L ${P(B)}`;
};
/** X-ray of a kangaroo hind leg (side view, facing right): c 0..1 = landing compression (stretches the heel tendon spring),
 *  stress 0..1 tints it red, meter 0..1 shows a breaking-point gauge on the right */
const RooXray: React.FC<{t: number; k: number; c: number; stress: number; zoom: number; meter: number; meterK: number}> = ({t, k, c, stress, zoom, meter, meterK}) => {
  if (k < 0.01) return null;
  const R = 360;
  const hip: P2 = [-150, -260 + 70 * c], knee: P2 = [40, -120 + 50 * c], ankle: P2 = [-80, 70 + 6 * c], heel: P2 = [-130, 96], toe: P2 = [250, 150];
  const calf: P2 = [lerp(knee[0], ankle[0], 0.2) - 34, lerp(knee[1], ankle[1], 0.2) - 4];
  const col = mixC(GOLD, '#FF3B30', stress);
  const amp = 22 - 12 * c;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="rxclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 980) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#rxclip)"><g transform={`scale(${zoom.toFixed(3)}) translate(${(60 * (zoom - 1)).toFixed(1)} ${(-60 * (zoom - 1)).toFixed(1)})`}>
            {/* leg silhouette */}
            <path d={`M ${hip[0] - 90} ${hip[1] - 60} Q ${hip[0] + 120} ${hip[1] - 80} ${knee[0] + 50} ${knee[1]} L ${ankle[0] + 30} ${ankle[1] + 10} L ${toe[0] + 30} ${toe[1] - 20} L ${toe[0] + 30} ${toe[1] + 26} L ${heel[0] - 10} ${heel[1] + 34} Q ${heel[0] - 40} ${heel[1]} ${calf[0] - 30} ${calf[1]} Q ${hip[0] - 120} ${hip[1] + 120} ${hip[0] - 90} ${hip[1] - 60} Z`}
              fill="#2A3A7A" stroke={XLINE} strokeWidth={6} strokeLinejoin="round" opacity={0.95} />
            {/* calf muscle */}
            <ellipse cx={calf[0] + 30} cy={calf[1] - 60} rx={42} ry={86} transform={`rotate(-30 ${calf[0] + 30} ${calf[1] - 60})`} fill="#B8475A" stroke={INK} strokeWidth={5} />
            {/* bones */}
            {[[hip, knee, 30], [knee, ankle, 22], [ankle, toe, 18]].map(([a, b, w], i) => <g key={i}>
              <path d={`M ${P(a as P2)} L ${P(b as P2)}`} stroke={INK} strokeWidth={(w as number) + 9} strokeLinecap="round" />
              <path d={`M ${P(a as P2)} L ${P(b as P2)}`} stroke={XLINE} strokeWidth={w as number} strokeLinecap="round" /></g>)}
            <path d={`M ${P(ankle)} L ${P(heel)}`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
            <path d={`M ${P(ankle)} L ${P(heel)}`} stroke={XLINE} strokeWidth={21} strokeLinecap="round" />
            {[hip, knee, ankle].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={16} fill={XLINE} stroke={INK} strokeWidth={5} />)}
            {/* the heel tendon as a spring: calf -> heel */}
            <path d={coilD(calf, heel, 8, amp)} stroke={INK} strokeWidth={17} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={coilD(calf, heel, 8, amp)} stroke={col} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {stress > 0.6 ? [0, 1, 2].map((i) => <path key={i} d={`M ${-180 - 20 * i} ${-40 + 50 * i} l -26 ${-8 + 8 * i}`} stroke="#FF3B30" strokeWidth={7} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 30 + i)} />) : null}
            {/* ground line */}
            <path d="M -400 176 L 400 176" stroke={XLINE} strokeWidth={5} strokeDasharray="18 14" opacity={0.6} />
          </g></g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      {meterK > 0.01 ? <div style={{position: 'absolute', left: 940, top: 980, transform: `translate(-50%,-50%) scale(${meterK})`}}>
        <svg width={150} height={560} style={{overflow: 'visible'}}>
          <rect x={45} y={20} width={60} height={500} rx={30} fill="#fff" stroke={INK} strokeWidth={9} />
          <rect x={54} y={20 + 491 * (1 - meter)} width={42} height={491 * meter} rx={21} fill={mixC(GOLD, '#FF3B30', meter * 1.6)} />
          <path d="M 30 30 L 120 30" stroke={RED} strokeWidth={8} strokeLinecap="round" />
          <path d="M 34 270 L 116 270" stroke={INK} strokeWidth={6} strokeDasharray="10 8" />
          <text x={75} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={RED} stroke={INK} strokeWidth={6} style={{paintOrder: 'stroke'}}>SNAP</text>
          <text x={-6} y={282} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff" stroke={INK} strokeWidth={6} style={{paintOrder: 'stroke'}}>1/2</text>
        </svg>
      </div> : null}
      <PanelTitle text="X-RAY: KANGAROO LEG" k={k} top={980 - 360 * k - 10} />
    </div>
  );
};
/** X-ray of his heel: shin bone, heel bone, a thin heel cord that stretches (pull 0..1) and snaps (snap 0..1 = time since) */
const HeelXray: React.FC<{t: number; k: number; pull: number; snap: number}> = ({t, k, pull, snap}) => {
  if (k < 0.01) return null;
  const R = 360, snapped = snap > 0;
  const top: P2 = [-40, -150], heel: P2 = [-118 - 10 * pull, 80 + 8 * pull];
  const mid: P2 = [lerp(top[0], heel[0], 0.5), lerp(top[1], heel[1], 0.5)];
  const re = clamp(snap / 0.25);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="hxclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 980) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={snapped && snap < 0.15 ? '#7A1F2A' : XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#hxclip)">
            {/* leg + foot silhouette */}
            <path d="M -130 -400 L 40 -400 L 40 40 Q 60 100 120 110 L 300 130 Q 330 150 300 176 L -120 176 Q -170 150 -150 60 Q -150 -120 -130 -400 Z" fill="#2A3A7A" stroke={XLINE} strokeWidth={6} strokeLinejoin="round" />
            <ellipse cx={-70} cy={-250} rx={60} ry={120} fill="#B8475A" stroke={INK} strokeWidth={5} />
            {/* bones */}
            <path d="M -20 -400 L -20 40" stroke={INK} strokeWidth={46} strokeLinecap="round" /><path d="M -20 -400 L -20 40" stroke={XLINE} strokeWidth={36} strokeLinecap="round" />
            <ellipse cx={-70} cy={90} rx={62} ry={44} fill={XLINE} stroke={INK} strokeWidth={6} />
            <path d="M -10 70 L 260 140" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M -10 70 L 260 140" stroke={XLINE} strokeWidth={25} strokeLinecap="round" />
            {/* the heel cord: thin, no spring */}
            {!snapped ? <g>
              <path d={`M ${P(top)} L ${P(heel)}`} stroke={INK} strokeWidth={34 - 8 * pull} strokeLinecap="round" />
              <path d={`M ${P(top)} L ${P(heel)}`} stroke={mixC('#FFF3C4', '#FF4D4D', pull)} strokeWidth={22 - 8 * pull} strokeLinecap="round" />
              {pull > 0.5 ? [0, 1].map((i) => <path key={i} d={`M ${mid[0] - 30} ${mid[1] - 10 + 24 * i} l -24 ${-6 + 12 * i}`} stroke="#FF6B6B" strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 40 + i)} />) : null}
            </g> : <g>
              {/* upper end curls up into the calf, lower end drops to the heel */}
              <path d={`M ${P(top)} Q ${top[0] - 20} ${lerp(mid[1], top[1] + 60, re)} ${lerp(mid[0], top[0] - 30, re)} ${lerp(mid[1], top[1] + 50, re)}`} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
              <path d={`M ${P(top)} Q ${top[0] - 20} ${lerp(mid[1], top[1] + 60, re)} ${lerp(mid[0], top[0] - 30, re)} ${lerp(mid[1], top[1] + 50, re)}`} stroke="#FF4D4D" strokeWidth={16} fill="none" strokeLinecap="round" />
              <path d={`M ${P(heel)} L ${lerp(mid[0], heel[0] + 10, re)} ${lerp(mid[1], heel[1] - 50, re)}`} stroke={INK} strokeWidth={26} strokeLinecap="round" />
              <path d={`M ${P(heel)} L ${lerp(mid[0], heel[0] + 10, re)} ${lerp(mid[1], heel[1] - 50, re)}`} stroke="#FF4D4D" strokeWidth={16} strokeLinecap="round" />
              {snap < 0.5 ? [0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return <path key={i} d={`M ${mid[0] + 40 * Math.cos(a)} ${mid[1] + 40 * Math.sin(a)} l ${30 * Math.cos(a)} ${30 * Math.sin(a)}`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />; }) : null}
            </g>}
          </g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <PanelTitle text="X-RAY: YOUR HEEL" k={k} top={980 - 360 * k - 10} />
    </div>
  );
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Counter: React.FC<{label: string; v: string; s: number; top: number; color?: string; left?: number; size?: number}> = ({label, v, s, top, color = INK, left = 540, size = 70}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`, borderRadius: 28,
    padding: '4px 30px', fontFamily: FONT, fontWeight: 900, fontSize: size, color, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>{label} {v}</div>
) : null;
/** a flat energy bar: the fill hardly moves however fast the kangaroo goes */
const EnergyBar: React.FC<{s: number; top: number; t: number}> = ({s, top, t}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top, transform: `translate(-50%,-50%) rotate(2deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`, borderRadius: 28,
    padding: '10px 26px', boxShadow: `0 10px 0 ${INK}`, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: INK}}>
    ENERGY
    <div style={{width: 300, height: 44, border: `7px solid ${INK}`, borderRadius: 22, overflow: 'hidden', background: '#EEE'}}>
      <div style={{width: `${40 + 1.5 * Math.sin(t * 7)}%`, height: '100%', background: '#5FD068'}} />
    </div>
  </div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; kl: KL; roo: RooS; carScare: number; dizzy?: number; himBehind?: boolean};
const ROO_HOME: RooS = {x: ROO_X, y: 0, s: 0.95, dir: -1, air: 0, crouch: 0, mood: 'smug'};
/** his hop over the car: tau = time since the apex (-HOP_HALF .. HOP_HALF in the air) */
const himHop = (tau: number): GS => {
  const u0 = clamp((tau + HOP_HALF) / (2 * HOP_HALF));
  const u = u0 + (0.8 * Math.sin(2 * Math.PI * u0)) / (2 * Math.PI);   // hang time: slow at the top of the hop
  const x = lerp(HIM_START, HIM_END, u), y = -84 - HOP_H * 4 * u * (1 - u);
  const airK = Math.sin(Math.PI * u);
  return {...G0, x, y, mood: 'joy', look: [0.8, 0.3], tilt: 6 * Math.sin(Math.PI * 2 * u), rot: lerp(-6, 6, u),
    hA: [-112, lerp(-120, -170, airK)], hB: [112, lerp(-120, -170, airK)], fA: [-40, lerp(70, 44, airK)], fB: [40, lerp(70, 44, airK)], noLegs: true};
};
const standAt = (x: number, crouch: number, mood: GS['mood']): GS => ({...G0, x, y: -84 + 26 * crouch, mood, look: [0.6, -0.2],
  hA: [-70, 30 - 30 * crouch], hB: [70, 30 - 30 * crouch], fA: [-40, 70 - 26 * crouch], fB: [40, 70 - 26 * crouch], noLegs: true});
/** the kangaroo hopping in place at x with apex at tau = 0 (the same hop timing as his) */
const rooHopAt = (tau: number, x: number, mood: RMood): RooS => {
  const u = clamp((tau + HOP_HALF / 0.76 * 0.88) / (2 * HOP_HALF / 0.76));   // apex (v = 0.5) at tau = 0
  const hp = hopPose(u);
  return {...ROO_HOME, x, y: -130 * hp.lift, air: hp.air, crouch: hp.crouch, mood};
};
const openState = (tau: number): ST => {
  const inAir = tau > -HOP_HALF && tau < HOP_HALF;
  let him: GS;
  if (inAir) him = himHop(tau);
  else if (tau >= HOP_HALF) { const v = tau - HOP_HALF; him = standAt(HIM_END, Math.exp(-v * 6) * Math.sin(Math.min(Math.PI, v * 14)) * 0.8, 'joy'); }
  else { const v = -HOP_HALF - tau; him = standAt(HIM_START, clamp(1 - v * 4) * 0.9, 'grin'); }
  const roo = tau > -1.0 && tau < 1.0 ? rooHopAt(tau, ROO_X, tau > 0.3 ? 'happy' : 'smug') : ROO_HOME;
  return {him, kl: {}, roo, carScare: inAir ? Math.sin(Math.PI * clamp((tau + HOP_HALF) / (2 * HOP_HALF))) : 0};
};
const sitting: GS = {...G0, x: -150, y: -46, mood: 'sad', look: [0.7, -0.3], hA: [10, 20], hB: [70, 40], fA: [-70, 30], fB: [74, 26], noLegs: true};
const crutchStand = (x: number, mood: GS['mood']): GS => ({...G0, x, y: -84, mood, look: [0.6, -0.2], hA: [-70, -6], hB: [70, -6], fA: [-34, 70], fB: [44, 52], noLegs: true});
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // close-up at HIM_END: he hops straight up again; on the landing the heel snaps
    const up0 = CUT_B + 0.1, dur = LAND_B - up0;
    let him: GS;
    if (t < up0) him = standAt(HIM_END, seg(t, CUT_B, up0) * 0.8, 'grin');
    else if (t < LAND_B) {
      const u = (t - up0) / dur, airK = Math.sin(Math.PI * u);
      him = {...standAt(HIM_END, 0, 'joy'), y: -84 - 170 * 4 * u * (1 - u), hA: [-112, lerp(-100, -170, airK)], hB: [112, lerp(-100, -170, airK)], fA: [-40, lerp(70, 44, airK)], fB: [40, lerp(70, 44, airK)], tilt: 4 * Math.sin(t * 4)};
    } else {
      const u = t - LAND_B, drop = clamp((t - SNAP - 0.15) / 0.3);
      him = {...standAt(HIM_END, 0.6 * Math.exp(-u * 3), u < 0.12 ? 'joy' : u < 0.55 ? 'pop' : 'oof'), y: -84 + 34 * drop, sq: 0.45 * Math.exp(-u * 5) * Math.sin(u * 38),
        hA: [lerp(-70, -40, drop), lerp(30, 60, drop)], hB: [lerp(70, 80, drop), lerp(30, 70, drop)], fA: [-50, 70 - 34 * drop], fB: [60, 60 - 30 * drop], tears: clamp((u - 0.5) * 3), tilt: -8 * drop};
    }
    const crack = t >= SNAP ? clamp((t - SNAP) / 0.05) : 0;
    return {him, kl: {crack, flop: crack}, roo: {...ROO_HOME, x: HIM_END + 195, mood: t > SNAP + 0.25 ? 'laugh' : 'smug'}, carScare: 0};
  }
  if (sh === 'C' || sh === 'F' || sh === 'G') return {him: sitting, kl: {bandage: 1}, roo: {...ROO_HOME, x: 80, dir: -1, mood: 'smug'}, carScare: 0};
  if (sh === 'D') {
    // the kangaroo hops in place, big; its shin spring stretches on landing, flings it up
    const per = 1.0, u = ((t - (T.landing - 0.88)) / per) % 1;
    const uu = u < 0 ? u + 1 : u, hp = hopPose(uu);
    const big = t > T.fling - 0.15 ? 1.35 : 1;
    return {him: crutchStand(-170, 'worry'), kl: {bandage: 1, crutch: 1}, carScare: 0,
      roo: {...ROO_HOME, x: 70, dir: -1, s: 1.0, y: -110 * big * hp.lift, air: hp.air, crouch: hp.crouch, mood: hp.crouch > 0.3 ? 'focus' : 'smug', spring: 1, stress: 0}};
  }
  // E: it zooms back and forth faster and faster; its wind spins him round
  if (sh === 'E') {
    const passes: [number, number, number, number][] = [[CUT_E, 10.95, -700, 700], [10.95, 11.6, 700, -700], [11.6, SPIN + 0.1, -700, 700], [SPIN + 0.1, CUT_F, 700, -700]];
    let rx = -800, dir: 1 | -1 = 1;
    for (const [a, b, x0, x1] of passes) if (t >= a && t < b) { rx = lerp(x0, x1, (t - a) / (b - a)); dir = x1 > x0 ? 1 : -1; }
    const hopPer = lerp(0.42, 0.22, seg(t, CUT_E, CUT_F)), hp = hopPose(((t - CUT_E) / hopPer) % 1);
    const g = crutchStand(0, 'worry');
    let dizzy = 0;
    // his head follows it; then the wind spins him
    g.look = [clamp((rx - 0) / 300, -1, 1), -0.2];
    if (t >= SPIN) { const u = t - SPIN; g.rot = 26 * Math.exp(-u * 2.5) * Math.sin(u * 14); g.mood = u < 0.15 ? 'pop' : 'dizzy'; dizzy = u > 0.12 ? 1 : 0; g.sq = 0.3 * Math.exp(-u * 5) * Math.sin(u * 30); }
    return {him: g, kl: {bandage: 1, crutch: 1}, carScare: 0, dizzy,
      roo: {...ROO_HOME, x: rx, dir, s: 0.9, y: -60 * hp.lift, air: hp.air, crouch: hp.crouch, mood: 'happy'}};
  }
  // H: back at the car; the kangaroo hops easily, then both take off = frame 0
  const tau = t - TLAST;
  if (tau >= -HOP_HALF - 0.3) return openState(tau);
  const easyApex = T.kangaroo + 0.35;
  const roo = Math.abs(t - easyApex) < 1.0 ? rooHopAt(t - easyApex, ROO_X, t > easyApex - 0.2 ? 'smug' : 'focus') : ROO_HOME;
  return {him: standAt(HIM_START, 0.3 * seg(t, TLAST - 1.4, TLAST - 0.85), 'grin'), kl: {}, roo: {...roo, mood: t > T.look - 0.1 ? 'smug' : roo.mood}, carScare: 0};
};

/** thumbnail state: the snap - his eyes popping, the crack on his heel, the kangaroo laughing */
export const thumbState = (): Partial<ST> => ({
  him: {...standAt(HIM_END, 0.3, 'pop'), sq: 0, hA: [-96, -196], hB: [92, -196], fA: [-50, 64], fB: [60, 56]},
  kl: {crack: 1, flop: 1}, roo: {...ROO_HOME, x: HIM_END + 290, mood: 'laugh'},
});

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 25, y: -298, k: 2.4};
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'H') return camAt([{t: CUT_H, x: -15, y: -255, k: 2.25}, {t: TLAST - 1.0, x: -5, y: -265, k: 2.3}, {...OPEN, t: TLAST}], t);
  if (sh === 'B') {
    const hy = stateAt(t).him.y;
    return camAt([{t: 0, x: HIM_END, y: -205 + 0.75 * (hy + 84), k: 3.45}], t);
  }
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: 60, y: -255, k: 2.5},
    {t: CUT_C, x: -30, y: -200, k: 2.5}, {t: CUT_D - 0.001, x: -30, y: -200, k: 2.6},
    {t: CUT_D, x: 20, y: -220, k: 2.55}, {t: CUT_E - 0.001, x: 30, y: -230, k: 2.75},
    {t: CUT_E, x: 0, y: -230, k: 2.6}, {t: CUT_F - 0.001, x: 0, y: -225, k: 2.75},
    {t: CUT_F, x: -30, y: -200, k: 2.6}, {t: CUT_H - 0.001, x: -30, y: -200, k: 2.7},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const RooScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'H' ? t - TLAST : t;
  const tc = sh === 'H' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, SNAP, 18, 6) + hit(t, SPIN, 8, 7) + hit(t, T.snap2, 10, 7) + hit(t, T.fling, 5, 8);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  // X-ray leg animation
  const xc = sh === 'C' ? 0.5 - 0.5 * Math.cos(((t - CUT_C) / 0.8) * Math.PI * 2)
    : sh === 'F' ? 0.5 - 0.5 * Math.cos(((t - CUT_F) / lerp(0.75, 0.42, seg(t, T.fast - 0.2, T.hop2 + 0.2))) * Math.PI * 2) : 0;
  const meter = sh === 'F' ? 0.55 * eio(seg(t, T.hop2, T.half + 0.15)) * (0.92 + 0.08 * xc) : 0;
  const stress = sh === 'F' ? clamp(meter / 0.55) * (0.5 + 0.5 * xc) : 0;
  const pull = sh === 'G' ? seg(t, T.yours - 0.1, T.snap2 - 0.05) : 0;
  const hsnap = sh === 'G' && t >= T.snap2 ? t - T.snap2 : 0;
  const sk = {
    boing: popIn(tau, 0.02, 0.2) * inS(tau, 0, CUT_B),
    snap: pulse(t, SNAP, 0.75),
    ouch: popIn(t, SNAP + 0.55, 0.2) * inS(t, SNAP + 0.55, CUT_C),
    springs: popIn(t, T.springs, 0.22) * inS(t, T.springs, CUT_D),
    tendon: popIn(t, T.tendons, 0.22) * inS(t, T.tendons, CUT_D),
    stretch: popIn(t, T.stretches, 0.2) * inS(t, T.stretches, T.fling),
    fling: popIn(t, T.fling, 0.2) * inS(t, T.fling, CUT_E),
    noextra: popIn(t, T.no, 0.22) * inS(t, T.no, CUT_F),
    whoosh: pulse(t, SPIN - 0.05, 0.4),
    fast: popIn(t, T.fast, 0.2) * inS(t, T.fast, T.half),
    half: popIn(t, T.half, 0.22) * inS(t, T.half, CUT_G),
    snap2: popIn(t, T.snap2, 0.2) * inS(t, T.snap2, CUT_H),
    easy: popIn(t, T.easy - 0.05, 0.22) * inS(t, T.easy - 0.05, TLAST - 0.55),
  };
  const bubbleK = sh === 'H' ? popIn(tau, -0.42, 0.3) : 1;
  const speed = sh === 'E' ? lerp(10, 22, seg(t, T.faster - 0.1, T.costs + 0.2)) : 0;
  const speedLines = sh === 'E' && Math.abs(S.roo.x) < 900;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#CDEBF5'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Outback t={tc} /></Layer>
      <Layer cam={cam} z={1000}>
        <W><Roo t={tc} r={S.roo} /></W>
        {sh === 'A' || sh === 'H' ? <W><Car x={CAR_X} scare={S.carScare} /></W> : null}
        <KLegs g={g} k={S.kl} t={tc} />
        <Guy t={tc} g={g} />
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {speedLines ? [0, 1, 2, 3].map((i) => <path key={i} d={`M ${S.roo.x - S.roo.dir * (90 + 30 * i)} ${-150 + 34 * i} l ${-S.roo.dir * (120 + 40 * rnd(i))} 0`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.85} />) : null}
          {S.dizzy ? Array.from({length: 3}, (_, i) => { const a = t * 6 + (i * Math.PI * 2) / 3, hp = headPt(g, [0, -80]);
            return <path key={i} transform={`translate(${(hp[0] + 60 * Math.cos(a)).toFixed(1)} ${(hp[1] + 18 * Math.sin(a)).toFixed(1)})`} d="M 0 -14 L 4 -4 L 14 -4 L 6 3 L 9 14 L 0 7 L -9 14 L -6 3 L -14 -4 L -4 -4 Z"
              fill={GOLD} stroke={INK} strokeWidth={3.5} />; }) : null}
          {/* motion arcs behind him in the hop */}
          {(sh === 'A' || sh === 'H') && Math.abs(tau) < HOP_HALF ? [0, 1, 2].map((i) => <path key={i} d={`M ${g.x - 70 - 26 * i} ${g.y + 40 + 22 * i} q -40 10 -80 36`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />) : null}
          {sh === 'B' && t >= SNAP && t < SNAP + 0.3 ? <circle cx={g.x + 40} cy={-14} r={30 + 300 * (t - SNAP)} fill="none" stroke="#FFFFFF" strokeWidth={10 * (1 - (t - SNAP) / 0.3)} /> : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'H' ? <Txt x={g.x - 120} y={g.y + 60} s={sk.boing} text="BOING" size={46} rot={-8} fill={GOLD} /> : null}
        {sh === 'H' ? <Txt x={ROO_X - 130} y={-400} s={sk.easy} text="EASY" size={46} rot={6} fill="#FFFFFF" /> : null}
        {sh === 'B' ? <>
          <Txt x={HIM_END + 70} y={-80} s={sk.snap} text="SNAP" size={52} rot={-8} fill={RED} />
          <Txt x={HIM_END} y={-372} s={sk.ouch} text="OUCH" size={44} rot={-4} fill="#FFFFFF" />
        </> : null}
        {sh === 'D' ? <>
          <Txt x={170} y={-90} s={sk.stretch} text="STRETCH" size={34} rot={6} fill={GOLD} />
          <Txt x={160} y={-420} s={sk.fling} text="FLING" size={48} rot={-6} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <Txt x={-110} y={-120} s={sk.whoosh} text="WHOOSH" size={44} rot={-6} fill="#FFFFFF" /> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' || sh === 'F' ? <>
          <RooXray t={t} k={sh === 'C' ? popIn(t, CUT_C, 0.3) : 1} c={xc} stress={stress} zoom={sh === 'F' ? 1.2 : 1} meter={meter} meterK={sh === 'F' ? popIn(t, T.hop2 - 0.2, 0.25) : 0} />
          <BigWord text="SPRINGS" top={1460} s={sk.springs} color={GOLD} size={100} rot={3} />
          <BigWord text="HEEL TENDON" top={1575} s={sk.tendon} color="#FFFFFF" size={64} rot={-3} left={580} />
          <BigWord text="FAST HOP" top={1460} s={sk.fast} color="#FFFFFF" size={84} rot={-4} />
          <BigWord text="OVER HALF" top={1590} s={sk.half} color={RED} size={96} rot={4} />
        </> : null}
        {sh === 'G' ? <>
          <HeelXray t={t} k={popIn(t, CUT_G, 0.3)} pull={pull} snap={hsnap} />
          <BigWord text="SNAP" top={1480} s={sk.snap2} color={RED} size={130} rot={-5} />
        </> : null}
        {sh === 'E' ? <>
          <Counter label="SPEED" v={`${Math.round(speed)} KM/H`} s={popIn(t, CUT_E + 0.05, 0.25)} top={560} />
          <EnergyBar s={popIn(t, CUT_E + 0.2, 0.25)} top={690} t={t} />
          <BigWord text="NO EXTRA" top={830} s={sk.noextra} color="#5FD068" size={84} rot={3} />
        </> : null}
        {sh === 'A' || sh === 'H' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you had a kangaroo's legs??" handle="@hop_doodle" likes="3.1K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.75} until={TLAST - 1.1} text="Would you still hop?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const rooCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const boings = (a: number, b: number, per: number, db: number): Cue[] => { const out: Cue[] = []; for (let x = a; x < b; x += per) out.push({f: 'thud.wav', at: x, db}); return out; };
  const cues: Cue[] = [
    // A (frame 0): BOING at the top of the hop, landing thud, the kangaroo lands too
    {f: 'boing.wav', at: 0, db: -4}, {f: 'whoosh.wav', at: 0, db: -14}, {f: 'thud.wav', at: HOP_HALF, db: -14}, {f: 'thud.wav', at: HOP_HALF + 0.12, db: -18},
    // B: hop up (boing), landing, SNAP (crack + twang), gasp, crowd ooh, kangaroo chuckle
    {f: 'whoosh.wav', at: CUT_B, db: -22}, {f: 'boing.wav', at: CUT_B + 0.1, db: -12}, {f: 'thud.wav', at: LAND_B, db: -12},
    {f: 'crack.wav', at: SNAP, db: -4}, {f: 'twang.mp3', at: SNAP + 0.02, db: -12}, {f: 'gasp.wav', at: SNAP + 0.35, db: -18}, {f: 'crowd_ooh.wav', at: SNAP + 0.45, db: -24, to: 0.7},
    {f: 'giggle.mp3', at: SNAP + 0.5, db: -26, to: 0.7},
    // C: X-ray - scanner, spring boings on each landing
    {f: 'page_flip.wav', at: CUT_C - 0.25, db: -24}, {f: 'scanner.wav', at: CUT_C, db: -20},
    ...[0.4, 1.2, 2.0, 2.8].map((d) => ({f: 'stretch.wav', at: CUT_C + d, db: -28, to: 0.4})),
    // D: big hops - thud on landing, stretch, fling (boing + whoosh)
    {f: 'whoosh.wav', at: CUT_D, db: -24}, {f: 'thud.wav', at: T.landing, db: -14}, {f: 'stretch.wav', at: T.stretches - 0.1, db: -16, to: 0.6},
    {f: 'boing.wav', at: T.fling, db: -10}, {f: 'whoosh.wav', at: T.fling + 0.02, db: -18}, {f: 'thud.wav', at: T.fling + 0.75, db: -16},
    // E: zooms past (flybys), counter ticks, ding, the spin gag
    {f: 'flyby.wav', at: CUT_E + 0.3, db: -16}, {f: 'flyby.wav', at: 11.1, db: -16}, {f: 'flyby.wav', at: SPIN - 0.15, db: -12},
    ...boings(CUT_E, CUT_F, 0.3, -30),
    ...ticks(T.faster - 0.1, T.costs + 0.2, 8), {f: 'ding.mp3', at: T.no, db: -18},
    {f: 'whoosh.wav', at: SPIN, db: -12}, {f: 'dizzy_birds.wav', at: SPIN + 0.15, db: -22, to: 0.5}, {f: 'crowd_laugh.wav', at: SPIN + 0.2, db: -24, to: 0.4},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: X-ray closer - faster stretches, the meter fills, creak at the breaking point
    {f: 'page_flip.wav', at: CUT_F - 0.25, db: -24}, {f: 'scanner.wav', at: CUT_F, db: -22},
    ...[0.5, 1.0, 1.42, 1.84, 2.26, 2.68].map((d) => ({f: 'stretch.wav', at: CUT_F + d, db: -26, to: 0.35})),
    {f: 'strain.mp3', at: T.past - 0.1, db: -18, to: 0.9}, {f: 'creak.wav', at: T.breaking, db: -14},
    // G: your heel - stretch, SNAP
    {f: 'page_flip.wav', at: CUT_G - 0.25, db: -24}, {f: 'stretch.wav', at: T.yours - 0.05, db: -14, to: 0.6},
    {f: 'crack.wav', at: T.snap2, db: -6}, {f: 'twang.mp3', at: T.snap2 + 0.02, db: -12}, {f: 'crowd_gasp.wav', at: T.snap2 + 0.2, db: -24, to: 0.5},
    // H: back at the car - the kangaroo's easy hop, then both crouch; frame 0's boing is the next loop's first sound
    {f: 'whoosh.wav', at: CUT_H, db: -24}, {f: 'boing.wav', at: T.kangaroo + 0.35 - 0.62, db: -16}, {f: 'thud.wav', at: T.kangaroo + 0.35 + 0.62, db: -16},
    {f: 'whoosh_slow.wav', at: TLAST - 0.7, db: -22},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const RooFx: React.FC = () => <SoundLayer cues={rooCues()} />;
export const RooVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<RooScene t={0} uid="s" />}>
        <RooScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="kangaroo/vo/tight.mp3" voiceAt={0.1} cues={rooCues()} />
    </AbsoluteFill>
  );
};
export const RooWide: React.FC = () => <WideFit.Provider value={0.72}><RooVideo /></WideFit.Provider>;
