// "What if friction disappeared for 5 seconds?" - first test of the wider "What if...?" niche (research/2026-12-08-findings.md).
// All drawn in code. Frame 0: in his room he is running on the spot on a frictionless floor - feet scrabbling, arms flailing, a
// 5-second NO FRICTION timer. 2.4 close-up: at "step" his feet shoot out into the SPLITS (WHAM). 4.2 notebook diagram: a foot pushes
// the floor back (PUSH), friction pushes it forward (FRICTION). 8.7 he tries to walk: feet just slide (GRIP 0%). 10.6 he squeezes an
// apple and it ZIPs out of his hand. 12.8 nail close-up: the nail slides out of the wall. 14.6 the shelf drops, the flowerpot BONKs
// his head (dizzy, laugh). 15.4 he stands perfectly still, sweating (timer stuck at 0.1). 18.45 "Then he sneezes": AH... CHOO -> his
// feet shoot back into the scrabble = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, inS, pulse, Txt, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.12), word times in src/data/words.json. Last word ends 20.10 s.
export const DURATION = 1221 / FPS;   // 20.35 s: the frame before the last (1219) is on boil wobble 0, like frame 0
export const TLAST = (1221 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  step: wt(11), walking: wt(12), foot: wt(15), pushing: wt(16), back: wt(19), friction: wt(21), forward: wt(24), without: wt(25),
  feet: wt(28), slide: wt(30), grab: wt(31), shoots: wt(35), hand: wt(39), nails: wt(41), stay: wt(43), friction2: wt(47),
  so: wt(48), still: wt(52), waits: wt(54), then: wt(55), sneezes: wt(57),
  cta: 12.85,
};
const CUT_B = 2.4, CUT_C = 4.2, CUT_D = 8.7, CUT_E = 10.6, CUT_F = 12.8, CUT_G = 14.55, CUT_H = 15.4, CUT_J = 18.45;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'J';
const CUTS: [number, Shot][] = [[CUT_J, 'J'], [CUT_H, 'H'], [CUT_G, 'G'], [CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const SPLIT = T.step + 0.08;              // his feet shoot out into the splits (B)
const SQUEEZE = T.shoots - 0.08;          // the apple shoots out of his hand (E)
const DROP = T.friction2 + 0.1;           // the shelf drops (G)
const BONK = DROP + 0.46;                 // the pot hits his head
const SNEEZE = 19.6;                      // CHOO (H) - the scrabble starts again

// ---------- colours / layout ----------
const WALL = '#F6E7C8', WALL_DK = '#E9D3A8', FLOOR = '#D79A5B', FLOOR_DK = '#B77A3E', FLOOR_HI = '#F2C48E';
const APPLE = '#E5493C', LEAF = '#6DBA4F', POT = '#D9734A', POT_DK = '#B4552F', WOOD = '#C98B4F', WOOD_DK = '#9C6532', NAIL = '#B9C3D6';
const SHELF_Y = -700, SHELF_X = 30;

// ====================================================================================================================
// the set: his room - a wall with a skirting board, a picture and a shelf, a shiny wooden floor
// ====================================================================================================================
const Room: React.FC<{t: number}> = () => (
  <W>
    <rect x={-3000} y={-2400} width={6000} height={2400} fill={WALL} />
    {Array.from({length: 40}, (_, i) => <path key={i} d={`M ${-3000 + i * 150} -2400 V -40`} stroke={WALL_DK} strokeWidth={10} />)}
    {/* a picture frame */}
    <g transform="translate(-430 -640)">
      <rect x={-110} y={-90} width={220} height={170} rx={8} fill="#BDEBFF" stroke={INK} strokeWidth={8} />
      <path d="M -100 60 L -30 -10 L 20 40 L 60 0 L 100 50 L 100 70 L -100 70 Z" fill="#8CCB6A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={60} cy={-40} r={20} fill={GOLD} stroke={INK} strokeWidth={5} />
    </g>
    {/* skirting board */}
    <rect x={-3000} y={-46} width={6000} height={46} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    {/* floor: planks with glossy highlights */}
    <rect x={-3000} y={0} width={6000} height={1400} fill={FLOOR} stroke={INK} strokeWidth={7} />
    {Array.from({length: 9}, (_, r) => <path key={r} d={`M -3000 ${40 + r * 70} H 3000`} stroke={FLOOR_DK} strokeWidth={5} />)}
    {Array.from({length: 60}, (_, i) => { const r = i % 9, x = -2900 + ((i * 397) % 5800);
      return <path key={'j' + i} d={`M ${x} ${40 + r * 70} v ${r === 8 ? 60 : 70}`} stroke={FLOOR_DK} strokeWidth={5} />; })}
    {[-300, -120, 140, 360, 620].map((x, i) => <path key={'h' + i} d={`M ${x} ${70 + 50 * rnd(i)} l 90 -6`} stroke={FLOOR_HI} strokeWidth={9} strokeLinecap="round" opacity={0.9} />)}
  </W>
);
/** the shelf on the wall (drop = how far it has fallen, slide = how far it has slid away on the frictionless floor) */
const Shelf: React.FC<{t: number; drop: number; tilt: number; slide?: number}> = ({drop, tilt, slide = 0}) => (
  <W><g transform={`translate(${SHELF_X - slide} ${SHELF_Y + drop}) rotate(${tilt.toFixed(2)})`}>
    <rect x={-170} y={0} width={340} height={30} rx={6} fill={WOOD} stroke={INK} strokeWidth={7} />
    <path d="M -160 8 H 160" stroke={WOOD_DK} strokeWidth={4} />
    {[-120, 120].map((x) => <path key={x} d={`M ${x} 30 L ${x} 90 L ${x + 14} 90 L ${x + 14} 30 Z`} fill="#8A93A6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
    {/* a book */}
    <g transform="translate(-110 0)"><rect x={-24} y={-110} width={48} height={110} rx={4} fill="#7FA7D9" stroke={INK} strokeWidth={6} />
      <path d="M -24 -90 H 24 M -24 -24 H 24" stroke={INK} strokeWidth={4} /></g>
  </g></W>
);
const Pot: React.FC<{x: number; y: number; rot: number; cracked?: number}> = ({x, y, rot, cracked = 0}) => (
  <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
    {/* leaves */}
    {[-40, -14, 14, 40].map((a, i) => <ellipse key={i} cx={0} cy={-120} rx={18} ry={52} transform={`rotate(${a} 0 -70)`} fill={LEAF} stroke={INK} strokeWidth={5} />)}
    <path d="M -52 -78 L 52 -78 L 40 0 L -40 0 Z" fill={POT} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-60} y={-92} width={120} height={22} rx={6} fill={POT_DK} stroke={INK} strokeWidth={6} />
    {cracked > 0.5 ? <path d="M -10 -70 L 4 -50 L -8 -34 L 8 -12" stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" /> : null}
  </g></W>
);
const Apple: React.FC<{x: number; y: number; rot: number; s?: number; sq?: number}> = ({x, y, rot, s = 1, sq = 0}) => (
  <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(s * (1 + 0.25 * sq)).toFixed(3)} ${(s * (1 - 0.3 * sq)).toFixed(3)})`}>
    <path d="M 0 -26 C 30 -40 52 -18 46 12 C 40 40 18 48 0 40 C -18 48 -40 40 -46 12 C -52 -18 -30 -40 0 -26 Z" fill={APPLE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -28 -8 Q -30 6 -22 18" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
    <path d="M 0 -26 Q 2 -44 10 -52" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <ellipse cx={22} cy={-44} rx={16} ry={8} transform="rotate(-25 22 -44)" fill={LEAF} stroke={INK} strokeWidth={4} />
  </g></W>
);

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Counter: React.FC<{text: string; s: number; top: number; color?: string; left?: number; size?: number}> = ({text, s, top, color = INK, left = 540, size = 72}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`, borderRadius: 28,
    padding: '4px 30px', fontFamily: FONT, fontWeight: 900, fontSize: size, color, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** the NO FRICTION stopwatch (right side, above his head) */
const Timer: React.FC<{t: number; k: number; v: number}> = ({t, k, v}) => {
  if (k < 0.01) return null;
  const warn = v < 1 ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
  return <div style={{position: 'absolute', left: 880, top: 560, transform: `translate(-50%,-50%) rotate(4deg) scale(${k})`}}>
    <svg width={260} height={300} style={{overflow: 'visible'}}>
      <rect x={110} y={6} width={40} height={30} rx={6} fill={GOLD} stroke={INK} strokeWidth={7} />
      <circle cx={130} cy={160} r={118} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      <circle cx={130} cy={160} r={96} fill="none" stroke={warn > 0.5 ? '#FFC1B8' : '#E6F4FF'} strokeWidth={22} />
      <path d={`M 130 160 L ${130 + 80 * Math.sin((v / 5) * Math.PI * 2)} ${160 - 80 * Math.cos((v / 5) * Math.PI * 2)}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <text x={130} y={186} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={74} fill={v < 1 ? RED : INK}>{v.toFixed(1)}</text>
    </svg>
    <div style={{position: 'absolute', left: 130, top: 300, transform: 'translate(-50%,-50%) rotate(-3deg)', background: RED, color: '#fff', border: `7px solid ${INK}`, borderRadius: 18,
      padding: '2px 16px', fontFamily: FONT, fontWeight: 900, fontSize: 34, whiteSpace: 'nowrap', boxShadow: `0 6px 0 ${INK}`}}>NO FRICTION</div>
  </div>;
};
/** the timer's value: 5.0 at 1.4 s, running down through the story, stuck at 0.1 while he waits */
const timerV = (t: number) => (t < 1.4 ? 5 : t > T.waits ? 0.1 : lerp(5, 0.1, Math.pow(seg(t, 1.4, T.waits), 0.85)));

/** C: a notebook diagram of one step - a leg and foot side-on; PUSH (back, on the floor) and FRICTION (forward, on the foot) */
const StepPanel: React.FC<{t: number; k: number}> = ({t, k}) => {
  if (k < 0.01) return null;
  const push = popIn(t, T.pushing, 0.3), fr = popIn(t, T.friction, 0.3), fw = eio(seg(t, T.forward - 0.05, T.forward + 0.5));
  const lean = lerp(-14, 8, fw) + 2 * Math.sin(t * 3), hipX = 520 + 120 * fw, hipY = 620;
  const footX = 470, FY = 1300;
  const kneeX = (hipX + footX) / 2 + 60, kneeY = (hipY + FY) / 2;
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, k * 1.5)}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={1080} height={1920} fill="#FBF7EC" />
      {/* floor */}
      <rect x={-20} y={FY} width={1120} height={260} fill={FLOOR} stroke={INK} strokeWidth={9} />
      {[0, 1, 2].map((r) => <path key={r} d={`M 0 ${FY + 70 + r * 70} H 1080`} stroke={FLOOR_DK} strokeWidth={6} />)}
      {/* the leg: thigh + shin as one bent tube, the foot flat on the floor */}
      <g transform={`rotate(${lean.toFixed(2)} ${footX} ${FY})`}>
        <path d={`M ${hipX} ${hipY - 200} L ${hipX} ${hipY} Q ${kneeX} ${kneeY} ${footX} ${FY - 50}`} stroke={INK} strokeWidth={128} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${hipX} ${hipY - 200} L ${hipX} ${hipY} Q ${kneeX} ${kneeY} ${footX} ${FY - 50}`} stroke="#FFFFFF" strokeWidth={104} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d={`M ${footX - 90} ${FY} Q ${footX - 100} ${FY - 80} ${footX - 10} ${FY - 92} Q ${footX + 120} ${FY - 90} ${footX + 200} ${FY - 30} Q ${footX + 214} ${FY} ${footX + 190} ${FY} Z`}
        fill="#FFFFFF" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${footX + 150 + i * 12} ${FY - 46 + i * 9} q 10 -6 18 2`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />)}
      {/* PUSH: the foot pushes the floor back (red, pointing left, under the floor line) */}
      {push > 0.01 ? <g transform={`translate(${footX + 40} ${FY + 120}) scale(${push.toFixed(3)})`}>
        <path d="M 170 -26 L -100 -26 L -100 -66 L -200 0 L -100 66 L -100 26 L 170 26 Z" fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      </g> : null}
      {/* FRICTION: the floor pushes the foot forward (gold, pointing right, just above the floor) */}
      {fr > 0.01 ? <g transform={`translate(${footX + 70} ${FY - 170}) scale(${fr.toFixed(3)})`}>
        <path d="M -200 -26 L 100 -26 L 100 -66 L 210 0 L 100 66 L 100 26 L -200 26 Z" fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      </g> : null}
    </svg>
    <div style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff', border: `8px solid ${INK}`, borderRadius: 24,
      padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>HOW A STEP WORKS</div>
    <BigWord text="PUSH" top={FY + 220} s={push} color={RED} size={90} rot={-3} left={360} />
    <BigWord text="FRICTION" top={FY - 300} s={fr} color={GOLD} size={100} rot={-4} left={620} />
  </div>;
};
/** F: close-up of a nail in the wall; out 0..1 = how far it has slid out */
const NailPanel: React.FC<{t: number; k: number; out: number}> = ({t, k, out}) => {
  if (k < 0.01) return null;
  const nx = 300 + 330 * out, wob = out > 0.02 && out < 0.98 ? 3 * Math.sin(t * 40) : 0;
  return <div style={{position: 'absolute', inset: 0}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={1080} height={1920} fill={WALL} />
      {/* the wall in cross-section: a stud of wood */}
      <rect x={-20} y={600} width={420} height={760} fill={WOOD} stroke={INK} strokeWidth={10} />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 0 ${660 + i * 120} Q 200 ${640 + i * 120} 400 ${670 + i * 120}`} stroke={WOOD_DK} strokeWidth={7} fill="none" />)}
      {/* the shelf bracket hanging on the nail */}
      <g transform={`translate(0 ${(wob).toFixed(1)})`}>
        <path d={`M ${nx + 360} 900 L ${nx + 360} 1180 L ${nx + 410} 1180 L ${nx + 410} 900 Z`} fill="#8A93A6" stroke={INK} strokeWidth={8} />
        {/* the nail: shank into the wood, head outside */}
        <rect x={nx - 260} y={968} width={640} height={44} rx={10} fill={NAIL} stroke={INK} strokeWidth={9} />
        <path d={`M ${nx - 260} 968 L ${nx - 320} 990 L ${nx - 260} 1012 Z`} fill={NAIL} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={nx + 380} y={900} width={46} height={180} rx={12} fill={NAIL} stroke={INK} strokeWidth={9} />
        <path d={`M ${nx - 200} 980 H ${nx + 300}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      </g>
      {/* slide arrows */}
      {out > 0.02 && out < 1 ? [0, 1].map((i) => <path key={i} d={`M ${nx + 470} ${940 + i * 100} l 90 0 m -30 -26 l 30 26 l -30 26`} stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />) : null}
    </svg>
    <div style={{position: 'absolute', left: 540, top: 470, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff', border: `8px solid ${INK}`, borderRadius: 24,
      padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>INSIDE THE WALL</div>
  </div>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; apple?: {x: number; y: number; rot: number; sq: number}; potY: number; potRot: number; drop: number; tilt: number; slide?: number; dizzy?: number; sweat?: number};
const SHELF_POT_Y = SHELF_Y;   // pot base sits on the shelf top
const STILL: Partial<GS> = {};
/** the scrabble: running on the spot on a frictionless floor (periodic in tau, so it runs through frame 0) */
/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const scrabble = (tau0: number, extra: Partial<GS> = {}): GS => {
  const tau = hold0(tau0), w = tau * 15, a = Math.sin(w), b = Math.sin(w + Math.PI);
  const lift = (s: number) => 26 * Math.max(0, s);
  return {...G0, x: 0, y: -84 + 6 * Math.abs(Math.sin(w)), mood: 'pop', look: [0, 0.4], rot: 6 * Math.sin(w * 0.5),
    fA: [-26 - 30 * Math.cos(w), 70 - lift(a)], fB: [26 + 30 * Math.cos(w), 70 - lift(b)],
    hA: [-100 + 18 * Math.cos(w * 1.3), -150 + 40 * Math.sin(w * 1.3)], hB: [100 - 18 * Math.sin(w * 1.3), -150 + 40 * Math.cos(w * 1.3)],
    tilt: 4 * Math.sin(w * 0.5 + 1), ...extra};
};
const stand = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'worry', look: [0.3, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
const HOME = {potY: SHELF_POT_Y, potRot: 0, drop: 0, tilt: 0};
/** the shelf falls to the floor (SHELF_LAND below its hook) and then slides away to the left on the frictionless floor */
const SHELF_LAND = 650;
const LAND_T = DROP + Math.sqrt(SHELF_LAND / 1.15 / 1800);
const shelfSlide = (t: number) => (t < LAND_T ? 0 : 1500 * (t - LAND_T));
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return {him: scrabble(t), ...HOME};
  if (sh === 'B') {
    if (t < SPLIT) return {him: scrabble(t, {mood: 'shock'}), ...HOME};
    // the splits: feet shoot out sideways, hips drop to the floor
    const u = t - SPLIT, o = eio(clamp(u / 0.09));
    return {him: {...stand(), y: lerp(-84, -12, o), mood: u < 0.12 ? 'shock' : 'oof', look: [0, 0], fA: [lerp(-26, -97, o), lerp(70, 8, o)], fB: [lerp(26, 97, o), lerp(70, 8, o)],
      hA: [-112, lerp(-120, -60, o)], hB: [112, lerp(-120, -60, o)], sq: 0.4 * Math.exp(-u * 6) * Math.sin(u * 40), tears: clamp((u - 0.3) * 3)}, ...HOME};
  }
  if (sh === 'C') return {him: stand(), ...HOME};
  if (sh === 'D') {
    // he tries to walk: his feet slide back and forth under him (moonwalk on the spot), body leaning
    const w = (t - CUT_D) * 9, s = Math.sin(w);
    return {him: stand({mood: 'worry', look: [0, 0.6], fA: [-26 + 46 * s, 70], fB: [26 - 46 * s, 70], rot: 5 * s, hA: [-96, -40 + 20 * s], hB: [96, -40 - 20 * s]}), ...HOME};
  }
  if (sh === 'E') {
    // he holds an apple, squeezes, and it ZIPs out of his hand up and away
    const hold: P2 = [70, -10];
    const sqz = t < SQUEEZE ? 0.6 * seg(t, T.grab, SQUEEZE) : 0;
    const him = stand({mood: t < SQUEEZE ? 'focus' : 'shock', look: t < SQUEEZE ? [0.6, 0.5] : [0.8, -0.8], hB: hold, hA: [-62, 50], wig: t < SQUEEZE ? 6 * Math.sin(t * 40) * sqz : 0});
    if (t < SQUEEZE) return {him, apple: {x: hold[0] + 10, y: -84 + hold[1] - 30, rot: 0, sq: sqz}, ...HOME};
    const u = t - SQUEEZE;
    return {him, apple: {x: 80 + 900 * u, y: -114 - 1400 * u + 300 * u * u, rot: 900 * u, sq: 0}, ...HOME};
  }
  if (sh === 'F') return {him: stand(), ...HOME};
  if (sh === 'G') {
    // the shelf drops; the pot falls on his head (BONK) and he goes dizzy; the shelf clatters to the floor behind him
    const look: P2 = [0, -1];
    if (t < DROP) return {him: stand({mood: 'worry', look}), ...HOME};
    const u = t - DROP, fall = 1800 * u * u;
    const headTop = -84 - 165 - 64;
    const potY = Math.min(SHELF_POT_Y + fall, headTop - 2);
    const bonked = t >= BONK;
    return {him: stand({mood: bonked ? 'dizzy' : 'pop', look, sq: bonked ? 0.5 * Math.exp(-(t - BONK) * 6) * Math.sin((t - BONK) * 36) : 0, hA: bonked ? [-80, -60] : [-58, 50], hB: bonked ? [80, -60] : [58, 50]}),
      potY: bonked ? headTop - 2 + 6 * Math.sin((t - BONK) * 20) * Math.exp(-(t - BONK) * 5) : potY, potRot: bonked ? 8 * Math.sin((t - BONK) * 12) * Math.exp(-(t - BONK) * 3) : 0,
      drop: Math.min(SHELF_LAND, fall * 1.15), tilt: Math.min(8, u * 30), slide: shelfSlide(t), dizzy: bonked ? 1 : 0};
  }
  if (sh === 'H') {
    // he stands perfectly still (pot still on his head), eyes darting, sweating
    const headTop = -84 - 165 - 64;
    const dart = Math.sin(t * 2.6) > 0 ? 0.8 : -0.8;
    return {him: stand({mood: 'worry', look: [dart, 0], hA: [-48, 56], hB: [48, 56], fA: [-20, 70], fB: [20, 70]}), potY: headTop - 2, potRot: 0, drop: SHELF_LAND, tilt: 8, slide: 9000, sweat: popIn(t, T.still, 0.3)};
  }
  // J: AH... AH... (head tilts back) - CHOO: the jolt sends his feet back into the scrabble = frame 0
  const headTop = -84 - 165 - 64;
  const tau = t - TLAST;
  if (t >= SNEEZE) {
    const u = t - SNEEZE;
    // the pot flies off with the sneeze (gone before the loop frame)
    return {him: scrabble(tau, {mood: u < 0.2 ? 'oof' : 'pop'}), potY: headTop - 2 - 1600 * u, potRot: 400 * u, drop: SHELF_LAND, tilt: 8, slide: 9000};
  }
  const ah = seg(t, CUT_J, SNEEZE - 0.05);
  return {him: stand({mood: 'focus', look: [0, -0.6], tilt: -14 * eio(ah), rot: -3 * ah, hA: [-48, 56], hB: [48, 56]}), potY: headTop - 2, potRot: -14 * eio(ah), drop: SHELF_LAND, tilt: 8, slide: 9000, sweat: 1 - seg(t, CUT_J, CUT_J + 0.3)};
};

/** thumbnail state: the splits */
export const thumbState = (): ST => stateAt(SPLIT + 0.35);

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 0, y: -195, k: 3.0};
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'J') return camAt([{t: CUT_J, x: 0, y: -300, k: 2.6}, {t: SNEEZE, x: 0, y: -300, k: 2.7}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: 0.5, x: 10, y: -190, k: 3.05}, {t: CUT_B - 0.001, x: 0, y: -200, k: 3.1},
    {t: CUT_B, x: 0, y: -190, k: 3.3}, {t: SPLIT, x: 0, y: -170, k: 3.4}, {t: CUT_C - 0.001, x: 0, y: -160, k: 3.6},
    {t: CUT_C, x: 0, y: -250, k: 2.4}, {t: CUT_D - 0.001, x: 0, y: -250, k: 2.4},
    {t: CUT_D, x: 0, y: -230, k: 2.6}, {t: CUT_E - 0.001, x: 0, y: -230, k: 2.75},
    {t: CUT_E, x: 60, y: -190, k: 3.2}, {t: SQUEEZE, x: 60, y: -200, k: 3.3}, {t: CUT_F - 0.001, x: 120, y: -300, k: 2.8},
    {t: CUT_F, x: 0, y: -250, k: 2.4}, {t: CUT_G - 0.001, x: 0, y: -250, k: 2.4},
    {t: CUT_G, x: 20, y: -420, k: 1.85}, {t: BONK, x: 20, y: -400, k: 1.95}, {t: CUT_H - 0.001, x: 20, y: -380, k: 2.0},
    {t: CUT_H, x: 0, y: -330, k: 2.2}, {t: CUT_J - 0.001, x: 0, y: -330, k: 2.35},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const FricScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: ST}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S = thumbS ?? stateAt(t);
  const tau = sh === 'J' ? t - TLAST : t;
  const tc = sh === 'J' && t >= SNEEZE ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, SPLIT, 18, 6) + hit(t, BONK, 14, 7) + hit(t, SNEEZE, 12, 7) + hit(t, DROP + 0.45, 6, 8);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const sk = {
    splits: pulse(t, SPLIT, 0.8),
    step: popIn(t, T.step, 0.2) * inS(t, T.step, SPLIT),
    slide: popIn(t, T.slide, 0.22) * inS(t, T.slide, CUT_E),
    zip: pulse(t, SQUEEZE, 0.6),
    out: popIn(t, T.stay, 0.22) * inS(t, T.stay, CUT_G),
    bonk: pulse(t, BONK, 0.6),
    still: popIn(t, T.still, 0.22) * inS(t, T.still, CUT_J),
    ah: popIn(t, CUT_J + 0.1, 0.2) * inS(t, CUT_J + 0.1, SNEEZE),
    choo: pulse(t, SNEEZE, 0.45),
  };
  const bubbleK = sh === 'J' ? popIn(tau, -0.42, 0.3) : 1;
  const showRoom = sh !== 'C' && sh !== 'F';
  const showPot = sh === 'G' || sh === 'H' || (sh === 'J' && S.potY > -2200);
  const head = headPt(g, [0, 0]);
  // the sneeze spray
  const spray = sh === 'J' && t > SNEEZE && t < SNEEZE + 0.6 ? Array.from({length: 8}, (_, i) => {
    const u = seg(t, SNEEZE, SNEEZE + 0.6), a = -0.7 + 1.4 * rnd(i * 3.7);
    return <circle key={i} cx={head[0] + Math.sin(a) * (30 + 240 * u)} cy={head[1] + 40 - Math.cos(a) * (10 + 140 * u) + 60 * u} r={18 * (1 - u) + 5} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={1 - u} />;
  }) : null;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: WALL}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {showRoom ? <Layer cam={cam} z={1000}><Room t={tc} /></Layer> : null}
      {showRoom ? <Layer cam={cam} z={1000}>
        {sh === 'G' || sh === 'H' || sh === 'J' ? <Shelf t={t} drop={S.drop} tilt={S.tilt} slide={S.slide} /> : <Shelf t={t} drop={0} tilt={0} />}
        {!showPot && sh !== 'E' && sh !== 'J' ? <Pot x={SHELF_X + 60} y={SHELF_POT_Y} rot={0} /> : null}
        {sh === 'E' ? <Pot x={SHELF_X + 60} y={SHELF_POT_Y} rot={0} /> : null}
        {/* contact shadow */}
        <W><ellipse cx={g.x} cy={6} rx={90} ry={14} fill="rgba(72,54,42,0.26)" /></W>
        <Guy t={tc} g={g} />
        {S.apple ? <Apple x={S.apple.x} y={S.apple.y} rot={S.apple.rot} sq={S.apple.sq} s={0.85} /> : null}
        {showPot ? <Pot x={(sh === 'G' && t < BONK) ? SHELF_X + 60 + (headPt(g, [0, 0])[0] - SHELF_X - 60) * seg(t, DROP, BONK) : head[0] + (sh === 'J' && t > SNEEZE ? 300 * (t - SNEEZE) : 0)}
          y={S.potY} rot={S.potRot + (sh === 'H' || (sh === 'J' && t < SNEEZE) ? g.tilt : 0)} cracked={sh !== 'G' || t > BONK ? 1 : 0} /> : null}
      </Layer> : null}
      {showRoom ? <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* scrabble: skid lines and sweat flicks around his feet (A, B, J) */}
          {(sh === 'A' || (sh === 'B' && t < SPLIT) || (sh === 'J' && t > SNEEZE)) ? [-1, 1].map((sd) => [0, 1, 2].map((i) => {
            const ph = (((hold0(tc) * 3 + i / 3) % 1) + 1) % 1;
            return <path key={sd + '_' + i} d={`M ${sd * (90 + 70 * ph)} ${4 - 10 * i} l ${sd * 50} 0`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.7 * (1 - ph)} />;
          })) : null}
          {/* D: slide lines under the feet */}
          {sh === 'D' ? [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 30 - 70} 16 h 140`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.5} />) : null}
          {/* E: zip lines behind the apple */}
          {sh === 'E' && S.apple && t > SQUEEZE ? [0, 1, 2].map((i) => <path key={i} d={`M ${S.apple!.x - 40 - i * 30} ${S.apple!.y + 60 + i * 40} l -60 70`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.6} />) : null}
          {/* B: impact lines at the splits */}
          {sh === 'B' && t > SPLIT && t < SPLIT + 0.4 ? [-1, 1].map((sd) => [0, 1, 2].map((i) => <path key={sd + '' + i} d={`M ${sd * 130} ${-10 - i * 30} l ${sd * 50} ${-10 + i * 10}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)) : null}
          {/* dizzy stars */}
          {S.dizzy ? Array.from({length: 3}, (_, i) => { const a = t * 6 + (i * Math.PI * 2) / 3, hp = headPt(g, [0, -40]);
            return <path key={i} transform={`translate(${(hp[0] + 90 * Math.cos(a)).toFixed(1)} ${(hp[1] - 80 + 18 * Math.sin(a)).toFixed(1)})`} d="M 0 -14 L 4 -4 L 14 -4 L 6 3 L 9 14 L 0 7 L -9 14 L -6 3 L -14 -4 L -4 -4 Z"
              fill={GOLD} stroke={INK} strokeWidth={3.5} />; }) : null}
          {/* sweat drop */}
          {(S.sweat ?? 0) > 0.02 ? (() => { const hp = headPt(g, [56, -30 + 20 * ((t * 0.8) % 1)]), s = S.sweat!;
            return <g transform={`translate(${hp[0].toFixed(1)} ${hp[1].toFixed(1)}) scale(${s.toFixed(3)})`}><path d="M 0 -20 Q 14 0 10 10 Q 0 20 -10 10 Q -14 0 0 -20 Z" fill="#9FE0FF" stroke={INK} strokeWidth={4} /></g>; })() : null}
          {spray}
        </W>
      </Layer> : null}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'B' ? <>
          <Txt x={0} y={-400} s={sk.step * (1 - sk.splits)} text="1 STEP?" size={44} rot={-5} fill="#FFFFFF" />
          <Txt x={0} y={-400} s={sk.splits} text="SPLITS" size={58} rot={-6} fill={RED} />
        </> : null}
        {sh === 'D' ? <Txt x={0} y={-400} s={sk.slide} text="SLIDE" size={70} rot={-5} fill={GOLD} /> : null}
        {sh === 'E' ? <Txt x={0} y={-390} s={sk.zip} text="ZIP" size={64} rot={-8} fill={GOLD} /> : null}
        {sh === 'G' ? <Txt x={-160} y={-420} s={sk.bonk} text="BONK" size={74} rot={-6} fill={RED} /> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <StepPanel t={t} k={popIn(t, CUT_C, 0.3)} /> : null}
        {sh === 'H' ? <BigWord text="DON'T MOVE" top={1430} s={sk.still} color="#FFFFFF" size={96} rot={-4} /> : null}
        {sh === 'J' ? <>
          <BigWord text="AH... AH..." top={1430} s={sk.ah} color="#FFFFFF" size={96} rot={-4} />
          <BigWord text="CHOO" top={1430} s={sk.choo} color={GOLD} size={150} rot={-6} />
        </> : null}
        {sh === 'D' ? <Counter text={`GRIP ${Math.round(100 * (1 - seg(t, T.without, T.feet)))}%`} s={popIn(t, T.without - 0.1, 0.25)} top={1450} /> : null}
        {sh === 'F' ? <>
          <NailPanel t={t} k={popIn(t, CUT_F, 0.3)} out={eio(seg(t, T.nails, T.friction2 - 0.05))} />
          <BigWord text="SLIDES OUT" top={1450} s={sk.out} color={GOLD} size={96} rot={-4} />
        </> : null}
        {sh !== 'A' && !(sh === 'J' && t > SNEEZE - 0.2) ? <Timer t={t} k={popIn(t, CUT_B, 0.3) * (1 - seg(t, SNEEZE - 0.4, SNEEZE - 0.2))} v={timerV(t)} /> : null}
        {sh === 'A' || sh === 'J' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if friction disappeared for 5 seconds??" handle="@slippy_doodle" likes="2.8K" y={252} out={1.4} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_H + 0.15} until={TLAST - 0.5} text="What should disappear next?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const fricCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const squeaks = (a: number, b: number, n: number, db: number): Cue[] => Array.from({length: n}, (_, i) => ({f: 'squeak.wav', at: lerp(a, b, i / Math.max(1, n - 1)), db: db - 3 * (i % 2)}));
  const cues: Cue[] = [
    // A (frame 0): whoosh + skid squeaks of the scrabble
    {f: 'whoosh.wav', at: 0, db: -8}, {f: 'boing.wav', at: 0, db: -12}, ...squeaks(0.25, 2.2, 6, -20),
    // B: the splits - slap + thud, crowd ooh
    ...squeaks(CUT_B, SPLIT - 0.2, 4, -20), {f: 'slide_down.wav', at: SPLIT - 0.14, db: -16}, {f: 'slap.wav', at: SPLIT, db: -6}, {f: 'thud.wav', at: SPLIT + 0.02, db: -12},
    {f: 'crowd_ooh.wav', at: SPLIT + 0.25, db: -22, to: 0.8},
    // C: the diagram
    {f: 'page_flip.wav', at: CUT_C - 0.2, db: -22}, {f: 'scribble.wav', at: T.pushing - 0.05, db: -24, to: 0.5}, {f: 'pop.wav', at: T.pushing, db: -18},
    {f: 'pop.wav', at: T.friction, db: -16}, {f: 'ding.mp3', at: T.forward + 0.1, db: -20},
    // D: feet slide - squeaks, grip counter ticks down, wrong buzzer
    {f: 'whoosh.wav', at: CUT_D, db: -22}, ...squeaks(CUT_D + 0.1, CUT_E - 0.2, 6, -22), ...ticks(T.without, T.feet, 8, -28), {f: 'wrong.wav', at: T.slide, db: -22},
    // E: squeeze (strain), ZIP, whistle away
    {f: 'whoosh.wav', at: CUT_E, db: -22}, {f: 'strain.mp3', at: T.grab, db: -26, to: 0.5}, {f: 'zip.wav', at: SQUEEZE, db: -10}, {f: 'whistle.wav', at: SQUEEZE + 0.1, db: -24, to: 0.5},
    // F: the nail creaks out
    {f: 'page_flip.wav', at: CUT_F - 0.2, db: -24}, {f: 'creak.wav', at: T.nails, db: -16}, {f: 'slide_up.wav', at: T.stay - 0.1, db: -22},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // G: the shelf drops, the pot BONKs his head, dizzy, laugh; the shelf clatters
    {f: 'slide_down.wav', at: DROP - 0.1, db: -18}, {f: 'bonk.wav', at: BONK, db: -6}, {f: 'thud.wav', at: DROP + 0.45, db: -16},
    {f: 'dizzy_birds.wav', at: BONK + 0.2, db: -22, to: 0.7}, {f: 'crowd_laugh.wav', at: BONK + 0.25, db: -22, to: 0.9},
    // H: tense stillness - ticks of the stuck timer
    ...ticks(CUT_H + 0.2, CUT_J - 0.1, 6, -30),
    // J: the sneeze (AH... AH... CHOO at +1.51 s), the scrabble starts again
    {f: 'sneeze.wav', at: SNEEZE - 1.51, db: -14}, ...squeaks(SNEEZE + 0.1, TLAST - 0.1, 3, -20),
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const FricFx: React.FC = () => <SoundLayer cues={fricCues()} />;
export const FricVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<FricScene t={0} uid="s" />}>
        <FricScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="friction/vo/tight.mp3" voiceAt={0.1} cues={fricCues()} />
    </AbsoluteFill>
  );
};
export const FricWide: React.FC = () => <WideFit.Provider value={0.72}><FricVideo /></WideFit.Provider>;
