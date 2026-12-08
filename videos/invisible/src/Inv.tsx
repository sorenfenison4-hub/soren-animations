// "What if you turned invisible?" - wider "What if...?" niche test #2 (research/2026-12-08-findings.md). All drawn in code.
// Frame 0: in the kitchen, the invisible guy (a see-through ghost of himself) lifts a cookie out of the jar - the cookie floats.
// 2.3 he turns and walks face-first into the fridge (BONK, BLIND). 3.0 lamp diagram: light rays pass straight through him
// (100% THROUGH). 5.95 an eye diagram: rays land on the retina (CAUGHT). 8.75 the invisible eye: rays fly straight out the back
// (LIGHT CAUGHT 0%), then WHAT HE SEES: black. 11.0 he sneaks through the kitchen, arms out, and trips over a chair (CLATTER).
// 13.75 he pats along the counter, finds the jar by feel and lifts a cookie = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, inS, pulse, Txt, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.08), word times in src/data/words.json. Last word ends 15.93 s.
export const DURATION = 971 / FPS;   // 16.18 s: the frame before the last (969) is on boil wobble 0, like frame 0
export const TLAST = (971 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  blind: wt(6), invisible: wt(7), light: wt(9), straight: wt(11), through: wt(12), see: wt(16), eyes: wt(19), catch: wt(22), light2: wt(23),
  goes: wt(27), none: wt(31), sneak: wt(37), kitchen: wt(40), cant: wt(43), seeIt: wt(44), finds: wt(47), cookies: wt(49), feel: wt(51),
  cta: 8.95,
};
const CUT_B = 2.3, CUT_C = 3.05, CUT_D = 5.95, CUT_E = 8.75, CUT_F = 11.12, CUT_G = 13.75;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const CUTS: [number, Shot][] = [[CUT_G, 'G'], [CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const BONK = T.blind + 0.32;              // face-first into the fridge (B)
const TRIP = T.seeIt + 0.05;              // he walks into the chair (F)

// ---------- colours / layout ----------
const TILE = '#EAF4F7', TILE_LN = '#C9DCE3', WOOD = '#C98B4F', WOOD_DK = '#9C6532', CAB = '#8FB8D9', CAB_DK = '#6E97B8';
const COOKIE = '#D9A35B', CHIP = '#5A3A22', GLASS = '#DDF3FB', GHOST = '#BFE6FF', RAY = '#FFE066';
const TOP = -150, JAR_X = 170, HIM_X = 40, FRIDGE_X = -430, LX = 3000;

// ====================================================================================================================
// the set: a kitchen - tiled wall, counter with cabinets, the cookie jar, the fridge; plus the lamp room at LX
// ====================================================================================================================
const Kitchen: React.FC = () => (
  <W>
    <rect x={-3000} y={-2400} width={6000} height={2400} fill={TILE} />
    {Array.from({length: 40}, (_, i) => <path key={'v' + i} d={`M ${-3000 + i * 150} -2400 V 0`} stroke={TILE_LN} strokeWidth={6} />)}
    {Array.from({length: 18}, (_, i) => <path key={'h' + i} d={`M -3000 ${-i * 130} H 3000`} stroke={TILE_LN} strokeWidth={6} />)}
    {/* floor */}
    <rect x={-3000} y={0} width={6000} height={1400} fill="#E8C9A0" stroke={INK} strokeWidth={7} />
    {Array.from({length: 30}, (_, i) => <path key={'f' + i} d={`M ${-3000 + i * 200} 0 L ${-3000 + i * 200 - 300} 1400`} stroke="#D4B386" strokeWidth={6} />)}
    {/* counter with cabinets (right of the fridge) */}
    <rect x={-60} y={TOP + 30} width={900} height={-TOP - 30} fill={CAB} stroke={INK} strokeWidth={7} />
    {[0, 1, 2].map((i) => <g key={i}><rect x={-40 + i * 290} y={TOP + 50} width={260} height={-TOP - 70} rx={10} fill={CAB} stroke={CAB_DK} strokeWidth={6} />
      <circle cx={-40 + i * 290 + 230} cy={TOP + 90} r={9} fill={GOLD} stroke={INK} strokeWidth={4} /></g>)}
    <rect x={-80} y={TOP} width={940} height={34} rx={8} fill={WOOD} stroke={INK} strokeWidth={7} />
    {/* the fridge */}
    <g transform={`translate(${FRIDGE_X} 0)`}>
      <rect x={-150} y={-560} width={300} height={560} rx={26} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
      <path d="M -150 -380 H 150" stroke={INK} strokeWidth={6} />
      <rect x={104} y={-520} width={16} height={100} rx={8} fill="#B9C3D6" stroke={INK} strokeWidth={4} />
      <rect x={104} y={-340} width={16} height={130} rx={8} fill="#B9C3D6" stroke={INK} strokeWidth={4} />
      <circle cx={-80} cy={-470} r={16} fill={RED} stroke={INK} strokeWidth={4} /><rect x={-40} y={-480} width={60} height={40} fill="#FFF3B0" stroke={INK} strokeWidth={4} transform="rotate(-6 -10 -460)" />
    </g>
  </W>
);
const Cookie: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 30, rot = 0}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
    <circle r={r} fill={COOKIE} stroke={INK} strokeWidth={5} />
    {[[-10, -8], [9, -12], [12, 8], [-6, 11], [0, 0]].map(([a, b], i) => <circle key={i} cx={(a * r) / 30} cy={(b * r) / 30} r={(4.5 * r) / 30} fill={CHIP} />)}
  </g>
);
/** the cookie jar on the counter (no lid: the lid lies beside it) */
const Jar: React.FC = () => (
  <W><g transform={`translate(${JAR_X} ${TOP})`}>
    <ellipse cx={130} cy={-12} rx={56} ry={14} fill={GLASS} stroke={INK} strokeWidth={6} />
    <circle cx={130} cy={-30} r={10} fill={GLASS} stroke={INK} strokeWidth={5} />
    {[[-30, -34], [22, -40], [-4, -62], [28, -76], [-26, -86]].map(([x, y], i) => <Cookie key={i} x={x} y={y} r={26} rot={i * 40} />)}
    <path d="M -66 -130 Q -78 -60 -66 -6 Q -60 4 -50 4 L 50 4 Q 60 4 66 -6 Q 78 -60 66 -130 Z" fill={GLASS} fillOpacity={0.55} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={0} cy={-130} rx={66} ry={14} fill="none" stroke={INK} strokeWidth={6} />
    <path d="M -46 -110 Q -54 -70 -46 -26" stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" />
    <rect x={-50} y={-70} width={100} height={30} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={4} transform="rotate(-4)" />
    <text x={0} y={-49} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={20} fill={INK} transform="rotate(-4)">COOKIES</text>
  </g></W>
);
const Chair: React.FC<{x: number; fall: number}> = ({x, fall}) => (
  <W><g transform={`translate(${x} 0) rotate(${(-88 * fall).toFixed(1)} -60 0)`}>
    <path d="M -60 0 L -60 -110 M 60 0 L 60 -110 M -60 -110 L -60 -250" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d="M -60 0 L -60 -110 M 60 0 L 60 -110 M -60 -110 L -60 -250" stroke={WOOD} strokeWidth={8} strokeLinecap="round" />
    <rect x={-74} y={-124} width={148} height={24} rx={8} fill={WOOD} stroke={INK} strokeWidth={6} />
    <rect x={-74} y={-250} width={26} height={110} rx={8} fill={WOOD} stroke={INK} strokeWidth={6} />
  </g></W>
);
/** the lamp room at LX: a lamp on the left, rays (u 0..1 = how far they have travelled) passing straight through him */
const LampRoom: React.FC<{t: number; u: number}> = ({t, u}) => (
  <W>
    <rect x={LX - 900} y={-1600} width={1800} height={1600} fill="#2B2F4A" />
    <rect x={LX - 900} y={0} width={1800} height={600} fill="#3B4166" stroke={INK} strokeWidth={7} />
    {/* lamp */}
    <g transform={`translate(${LX - 420} -260)`}>
      <path d="M -10 260 L -10 60" stroke={INK} strokeWidth={14} />
      <path d="M -70 60 L 70 60 L 40 -40 L -40 -40 Z" fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" transform="rotate(90)" />
      <circle cx={70} cy={0} r={26} fill="#FFF7C2" stroke={INK} strokeWidth={5} />
    </g>
    {/* rays: from the lamp, straight through him, on to the wall at the right */}
    {[-330, -260, -190, -120, -60].map((y, i) => { const x0 = LX - 330, x1 = lerp(x0, LX + 900, clamp(u * 1.1 - i * 0.04));
      return <g key={i}><path d={`M ${x0} ${y} L ${x1} ${y}`} stroke={INK} strokeWidth={20} strokeLinecap="round" opacity={0.9} />
        <path d={`M ${x0} ${y} L ${x1} ${y}`} stroke={RAY} strokeWidth={10} strokeLinecap="round" />
        {x1 > x0 + 40 ? <path d={`M ${x1 - 22} ${y - 16} L ${x1 + 4} ${y} L ${x1 - 22} ${y + 16}`} stroke={RAY} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}</g>; })}
    {/* a lit patch on the far wall once they arrive */}
    {u > 0.8 ? <ellipse cx={LX + 780} cy={-200} rx={60} ry={180} fill={RAY} opacity={0.4 * seg(u, 0.8, 1)} /> : null}
    {Array.from({length: 6}, (_, i) => <circle key={i} cx={LX - 600 + 200 * rnd(i)} cy={-900 + 300 * rnd(i * 3) + 20 * Math.sin(t + i)} r={4} fill="#FFFFFF" opacity={0.5} />)}
  </W>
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
const Label: React.FC<{text: string; top: number; k: number; color?: string; fg?: string}> = ({text, top, k, color = '#fff', fg = INK}) => k > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: color, border: `8px solid ${INK}`, borderRadius: 24,
    padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: fg, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** D/E: a big eye in cross-section, light coming in from the left. ghost: the see-through eye - the rays fly out the back */
const EyePanel: React.FC<{t: number; k: number; u: number; ghost: boolean}> = ({t, k, u, ghost}) => {
  if (k < 0.01) return null;
  const cx = 560, cy = 1000, R = 300, LENS = cx - R + 40, FOC: P2 = [cx + R - 26, cy];
  const ys = [-150, -75, 0, 75, 150];
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, k * 1.5)}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={1080} height={1920} fill="#FBF7EC" />
      {/* eyeball */}
      <circle cx={cx} cy={cy} r={R} fill={ghost ? GHOST : '#FFFFFF'} fillOpacity={ghost ? 0.35 : 1} stroke={INK} strokeWidth={12} strokeDasharray={ghost ? '30 22' : undefined} />
      {/* retina at the back */}
      <path d={`M ${cx + R * Math.cos(-0.9)} ${cy + R * Math.sin(-0.9)} A ${R - 4} ${R - 4} 0 0 1 ${cx + R * Math.cos(0.9)} ${cy + R * Math.sin(0.9)}`} stroke={ghost ? '#F7C9D2' : '#F07A93'} strokeWidth={34} fill="none" opacity={ghost ? 0.5 : 1} />
      {/* iris + lens at the front */}
      <path d={`M ${cx - R + 6} ${cy - 120} Q ${cx - R - 20} ${cy} ${cx - R + 6} ${cy + 120}`} stroke={ghost ? '#B9D9F2' : '#4F8FD8'} strokeWidth={30} fill="none" strokeLinecap="round" opacity={ghost ? 0.5 : 1} />
      <ellipse cx={LENS} cy={cy} rx={34} ry={96} fill={ghost ? 'none' : '#DDF3FB'} stroke={INK} strokeWidth={7} strokeDasharray={ghost ? '16 12' : undefined} />
      {/* rays */}
      {ys.map((dy, i) => {
        const a: P2 = [40, cy + dy], b: P2 = [LENS, cy + dy * 0.6];
        const end: P2 = ghost ? [1100, cy + dy * 0.6] : FOC;
        const pts: P2[] = [a, b, end];
        const L1 = b[0] - a[0], L2 = Math.hypot(end[0] - b[0], end[1] - b[1]), d = clamp(u * 1.08 - i * 0.02) * (L1 + L2);
        const p = d <= L1 ? [lerp(a[0], b[0], d / L1), lerp(a[1], b[1], d / L1)] : [lerp(b[0], end[0], (d - L1) / L2), lerp(b[1], end[1], (d - L1) / L2)];
        const path = d <= L1 ? `M ${a[0]} ${a[1]} L ${p[0]} ${p[1]}` : `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${p[0]} ${p[1]}`;
        void pts;
        return <g key={i}><path d={path} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={path} stroke={RAY} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
      })}
      {/* caught: a glowing spot on the retina */}
      {!ghost && u > 0.95 ? <g><circle cx={FOC[0]} cy={FOC[1]} r={34 + 6 * Math.sin(t * 12)} fill={RAY} stroke={INK} strokeWidth={6} />
        <path d={`M ${FOC[0] + 40} ${FOC[1]} l 60 0 M ${FOC[0] + 30} ${FOC[1] - 34} l 46 -30 M ${FOC[0] + 30} ${FOC[1] + 34} l 46 30`} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g> : null}
    </svg>
    <Label text={ghost ? 'AN INVISIBLE EYE' : 'YOUR EYE'} top={560} k={k * (ghost && t > T.none - 0.05 ? 0 : 1)} color={ghost ? GHOST : '#fff'} />
  </div>;
};
/** E: what he sees - nothing (a black view, a tiny question mark) */
const PovPanel: React.FC<{t: number; k: number}> = ({t, k}) => k > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: 1000, width: 760, height: 760, transform: `translate(-50%,-50%) scale(${k})`, borderRadius: '50%', background: '#0B0B10',
    border: `14px solid ${INK}`, boxShadow: `0 12px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 120, color: '#2A2A36', transform: `rotate(${(8 * Math.sin(t * 4)).toFixed(1)}deg)`}}>?</div>
    <div style={{position: 'absolute', top: -70, left: '50%', transform: 'translate(-50%,0) rotate(-3deg)', background: '#fff', border: `8px solid ${INK}`, borderRadius: 24,
      padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, whiteSpace: 'nowrap', boxShadow: `0 8px 0 ${INK}`}}>WHAT HE SEES</div>
  </div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; cookie?: P2; chair: number};
const ghostBase = (extra: Partial<GS> = {}): GS => ({...G0, x: HIM_X, y: -84, mood: 'grin', look: [0.6, -0.4], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
/** frame 0: his hand lifts a cookie out of the jar (slow, so the frame before the loop's last already looks like it) */
const LIFT0 = 1.4;
const openState = (tau: number): ST => {
  const u = seg(tau, -1.0, LIFT0);
  const ck: P2 = [JAR_X + 6, lerp(TOP - 60, TOP - 190, eio(u))];
  const hand: P2 = [ck[0] - HIM_X - 4, ck[1] + 84 + 4];
  return {him: ghostBase({mood: 'grin', look: [0.8, -0.5 - 0.3 * u], hB: hand, hA: [-70, 30], tilt: 6 * Math.sin(tau * 2.4), sq: 0.03 * Math.sin(tau * 5)}), cookie: ck, chair: 0};
};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // he turns to go, walks left - face-first into the fridge
    const walk = eio(seg(t, CUT_B, BONK)), x = lerp(HIM_X, FRIDGE_X + 230, walk);
    if (t < BONK) { const s = Math.sin(t * 14);
      return {him: ghostBase({x, mood: 'happy', look: [-0.8, 0], fA: [-26 + 12 * s, 70 - 8 * Math.max(0, s)], fB: [26 - 12 * s, 70 - 8 * Math.max(0, -s)], hA: [-60, 20], hB: [80, -20]}), cookie: undefined, chair: 0}; }
    const u = t - BONK;
    return {him: ghostBase({x: x + 30 * eio(clamp(u / 0.2)), mood: u < 0.15 ? 'pop' : 'dizzy', look: [0, 0], sq: 0.5 * Math.exp(-u * 6) * Math.sin(u * 36), tilt: 12 * clamp(u / 0.2), hA: [-90, -60], hB: [90, -60]}), chair: 0};
  }
  if (sh === 'C') return {him: {...ghostBase({x: LX, mood: 'worry', look: [-0.6, 0]})}, chair: 0};
  if (sh === 'F') {
    // he sneaks right with his arms out, feeling the air ... into the chair
    const x = lerp(-1450, -1010, seg(t, CUT_F, TRIP)), s = Math.sin(t * 6);
    if (t < TRIP) return {him: ghostBase({x, mood: 'focus', look: [0.5 * Math.sin(t * 2), 0], hA: [-20 + 10 * s, -60], hB: [130 + 12 * s, -70 - 10 * s], fA: [-26 + 14 * s, 70 - 12 * Math.max(0, s)], fB: [26 - 14 * s, 70 - 12 * Math.max(0, -s)], rot: 3 * s}), chair: 0};
    const u = t - TRIP;
    return {him: ghostBase({x: x + 20 * clamp(u / 0.2), mood: u < 0.2 ? 'pop' : 'oof', look: [0, 0], hA: [-90, -40], hB: [100, -40], rot: 10 * Math.exp(-u * 4) * Math.sin(u * 14)}), chair: eio(clamp(u / 0.35))};
  }
  if (sh === 'G') {
    // at the counter: he pats along it, finds the jar, then the lift = frame 0
    const tau = t - TLAST;
    if (tau >= -1.0) return openState(tau);
    const p = Math.sin(t * 16);
    return {him: ghostBase({mood: 'focus', look: [0.3, -0.2], hB: [lerp(60, 120, seg(t, CUT_G, TLAST - 1.0)), -60 - 14 * Math.max(0, p)], hA: [-40, -50 - 14 * Math.max(0, -p)]}), chair: 1};
  }
  return {him: ghostBase(), chair: 0};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 105, y: -220, k: 2.95};
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: 110, y: -220, k: 2.9}, {t: TLAST - 1.0, x: 100, y: -225, k: 2.75}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: 0.6, x: 105, y: -225, k: 3.0}, {t: CUT_B - 0.001, x: 105, y: -230, k: 3.05},
    {t: CUT_B, x: -150, y: -260, k: 2.5}, {t: BONK, x: FRIDGE_X + 230, y: -260, k: 3.2}, {t: CUT_C - 0.001, x: FRIDGE_X + 230, y: -250, k: 3.3},
    {t: CUT_C, x: LX - 120, y: -300, k: 1.45}, {t: CUT_D - 0.001, x: LX - 100, y: -290, k: 1.55},
    {t: CUT_F, x: -1250, y: -260, k: 2.3}, {t: TRIP, x: -1020, y: -250, k: 2.5}, {t: CUT_G - 0.001, x: -1000, y: -240, k: 2.6},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
const Ghost: React.FC<{t: number; g: GS}> = ({t, g}) => {
  const sp = Array.from({length: 5}, (_, i) => { const ph = (t * 0.9 + i / 5) % 1, a = rnd(i * 5.3) * Math.PI * 2;
    return {x: g.x + Math.cos(a) * 110, y: g.y - 120 + Math.sin(a) * 160 - 40 * ph, s: Math.sin(ph * Math.PI)}; });
  return <>
    <div style={{position: 'absolute', inset: 0, opacity: 0.34}}><Guy t={t} g={{...g, body: GHOST}} /></div>
    <W>{sp.map((p, i) => <path key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.s * 1.2).toFixed(3)})`} d="M 0 -16 Q 2 -2 16 0 Q 2 2 0 16 Q -2 2 -16 0 Q -2 -2 0 -16 Z" fill="#FFFFFF" stroke="#7FB8E0" strokeWidth={3} />)}</W>
  </>;
};
export const InvScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: ST}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S = thumbS ?? stateAt(t);
  const tau = sh === 'G' ? t - TLAST : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, BONK, 16, 6) + hit(t, TRIP + 0.3, 10, 7);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const sk = {
    bonk: pulse(t, BONK, 0.55),
    blind: popIn(t, BONK + 0.35, 0.22) * inS(t, BONK + 0.35, CUT_C),
    through: popIn(t, T.through, 0.25) * inS(t, T.through, CUT_D),
    caught: popIn(t, T.light2, 0.25) * inS(t, T.light2, CUT_E),
    sneak: popIn(t, T.sneak, 0.22) * inS(t, T.sneak, TRIP),
    clatter: pulse(t, TRIP + 0.3, 0.55),
    feel: popIn(t, T.feel, 0.22) * inS(t, T.feel, TLAST - 0.6),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  const inKitchen = sh === 'A' || sh === 'B' || sh === 'F' || sh === 'G';
  const head = headPt(g, [0, 0]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: TILE}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {inKitchen ? <Layer cam={cam} z={1000}><Kitchen /><Jar /><Chair x={-900} fall={S.chair} /></Layer> : null}
      {sh === 'C' ? <Layer cam={cam} z={1000}><LampRoom t={t} u={seg(t, T.light, T.through + 0.4)} /></Layer> : null}
      {inKitchen || sh === 'C' ? <Layer cam={cam} z={1000} paper={false}>
        <W><ellipse cx={g.x} cy={6} rx={80} ry={12} fill="rgba(72,54,42,0.12)" /></W>
        <Ghost t={tau} g={g} />
        {S.cookie ? <W><Cookie x={S.cookie[0]} y={S.cookie[1]} r={30} rot={20 * Math.sin(tau * 2)} /></W> : null}
        <W>
          {/* the floating-cookie wiggle lines */}
          {S.cookie ? [-1, 1].map((sd) => <path key={sd} d={`M ${S.cookie![0] + sd * 48} ${S.cookie![1] - 10} q ${sd * 10} 10 0 20`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />) : null}
          {/* B: impact lines + dizzy stars */}
          {sh === 'B' && t > BONK && t < BONK + 0.4 ? [0, 1, 2].map((i) => <path key={i} d={`M ${FRIDGE_X + 170} ${-330 + i * 50} l -40 ${-20 + i * 20}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />) : null}
          {sh === 'B' && t > BONK + 0.15 ? Array.from({length: 3}, (_, i) => { const a = t * 6 + (i * Math.PI * 2) / 3;
            return <path key={i} transform={`translate(${(head[0] + 80 * Math.cos(a)).toFixed(1)} ${(head[1] - 80 + 16 * Math.sin(a)).toFixed(1)})`} d="M 0 -14 L 4 -4 L 14 -4 L 6 3 L 9 14 L 0 7 L -9 14 L -6 3 L -14 -4 L -4 -4 Z" fill={GOLD} stroke={INK} strokeWidth={3.5} />; }) : null}
          {/* G: pat marks on the counter */}
          {sh === 'G' && tau < -1.0 ? [0, 1].map((i) => { const ph = (t * 4 + i * 0.5) % 1; return <path key={i} d={`M ${HIM_X + 60 + 60 * i} ${TOP - 20 - 30 * ph} l 0 -16`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={1 - ph} />; }) : null}
        </W>
      </Layer> : null}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'B' ? <>
          <Txt x={FRIDGE_X + 260} y={-480} s={sk.bonk} text="BONK" size={56} rot={-6} fill={RED} />
          <Txt x={FRIDGE_X + 300} y={-480} s={sk.blind * (1 - sk.bonk)} text="BLIND" size={56} rot={-5} fill="#FFFFFF" />
        </> : null}
        {sh === 'F' ? <>
          <Txt x={-1150} y={-440} s={sk.sneak} text="SNEAK" size={52} rot={-5} fill="#FFFFFF" />
          <Txt x={-930} y={-400} s={sk.clatter} text="CLATTER" size={58} rot={-6} fill={RED} />
        </> : null}
        {sh === 'G' ? <Txt x={90} y={-430} s={sk.feel} text="BY FEEL" size={48} rot={-5} fill={GOLD} /> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <BigWord text="STRAIGHT THROUGH" top={560} s={sk.through} color={RAY} size={86} rot={-4} /> : null}
        {sh === 'C' ? <Counter text={`LIGHT THROUGH ${Math.round(100 * seg(t, T.light, T.through + 0.4))}%`} s={popIn(t, T.light - 0.1, 0.25)} top={1450} /> : null}
        {sh === 'D' ? <>
          <EyePanel t={t} k={popIn(t, CUT_D, 0.3)} u={seg(t, T.see, T.light2 + 0.1)} ghost={false} />
          <BigWord text="CAUGHT" top={1450} s={sk.caught} color={RAY} size={110} rot={-4} />
        </> : null}
        {sh === 'E' ? <>
          <EyePanel t={t} k={popIn(t, CUT_E, 0.3)} u={seg(t, CUT_E + 0.1, T.goes + 0.6)} ghost />
          <Counter text={`LIGHT CAUGHT ${Math.round(100 - 100 * seg(t, T.goes, T.none + 0.1))}%`} s={popIn(t, T.goes - 0.1, 0.25)} top={1450} />
          <PovPanel t={t} k={popIn(t, T.none, 0.25)} />
        </> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you turned invisible??" handle="@ghost_doodle" likes="3.4K" y={252} out={1.4} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_F + 0.6} until={TLAST - 0.5} text="Would you still want it?" />
      </>}
    </AbsoluteFill>
  );
};

/** thumbnail state: face-first into the fridge */
export const thumbState = (): ST => stateAt(BONK + 0.3);

// ====================================================================================================================
// sound
// ====================================================================================================================
export const invCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const steps = (a: number, b: number, n: number, db: number): Cue[] => Array.from({length: n}, (_, i) => ({f: 'step.wav', at: lerp(a, b, i / Math.max(1, n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): whoosh + shimmer of the invisible guy, the cookie rises
    {f: 'whoosh.wav', at: 0, db: -8}, {f: 'shimmer.wav', at: 0, db: -14}, {f: 'slide_up.wav', at: 0.1, db: -22},
    // B: steps, BONK into the fridge, dizzy, crowd ooh
    ...steps(CUT_B + 0.05, BONK - 0.1, 3, -24), {f: 'bonk.wav', at: BONK, db: -5}, {f: 'dizzy_birds.wav', at: BONK + 0.15, db: -22, to: 0.6}, {f: 'crowd_ooh.wav', at: BONK + 0.2, db: -24, to: 0.6},
    // C: lamp click, rays whoosh through, ticks of the counter
    {f: 'click.wav', at: CUT_C + 0.05, db: -16}, {f: 'whisper_whoosh.wav', at: T.light, db: -16}, ...ticks(T.light, T.through + 0.4, 10, -28), {f: 'ding.mp3', at: T.through + 0.42, db: -20},
    // D: the eye - page flip, rays, CAUGHT ding
    {f: 'page_flip.wav', at: CUT_D - 0.2, db: -22}, {f: 'whisper_whoosh.wav', at: T.see, db: -20}, {f: 'correct.wav', at: T.light2 + 0.1, db: -18},
    // E: the invisible eye - rays fly out the back, counter to 0, wrong, the black view
    {f: 'page_flip.wav', at: CUT_E - 0.2, db: -22}, {f: 'whisper_whoosh.wav', at: CUT_E + 0.15, db: -20}, ...ticks(T.goes, T.none + 0.1, 8, -28), {f: 'wrong.wav', at: T.none + 0.12, db: -20},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: tiptoe, the chair clatters, laugh
    {f: 'whoosh.wav', at: CUT_F, db: -22}, ...steps(CUT_F + 0.2, TRIP - 0.2, 5, -28), {f: 'thud.wav', at: TRIP, db: -14}, {f: 'clack.wav', at: TRIP + 0.3, db: -10},
    {f: 'crowd_laugh.wav', at: TRIP + 0.4, db: -22, to: 0.8},
    // G: patting the counter, then the lift (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh.wav', at: CUT_G, db: -24}, ...[0, 0.25, 0.5, 0.75].map((d) => ({f: 'slap.wav', at: CUT_G + 0.2 + d, db: -30})), {f: 'slide_up.wav', at: TLAST - 0.9, db: -26},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const InvFx: React.FC = () => <SoundLayer cues={invCues()} />;
export const InvVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<InvScene t={0} uid="s" />}>
        <InvScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="invisible/vo/tight.mp3" voiceAt={0.1} cues={invCues()} />
    </AbsoluteFill>
  );
};
export const InvWide: React.FC = () => <WideFit.Provider value={0.72}><InvVideo /></WideFit.Provider>;
