// "What if you could dive like a sperm whale?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: deep blue sea, he dives head first, cheeks puffed, beside a huge smug sperm whale diving with him (SPLASH).
// 1.55 close-up: the water presses in from all sides - his chest CRUNCHes narrow, the air bursts out of his mouth (2.42).
// 3.45 the whale dives on: DEPTH 0 -> 1,000 M, it CHOMPs a squid (ONE BREATH). 6.25 deep down he holds a beach ball - the water
// squeezes it SQUEEZE x1 -> x100 to a marble (100x SMALLER, he squints at it, laugh). 10.15 X-RAY: SPERM WHALE - its ribs fold in on
// hinges, the lungs go FLAT (ON PURPOSE). 13.5 X-RAY: YOU - stiff ribs, CRACK. 14.4 near the surface: a free diver's depth (~40 M)
// vs the whale's 1,000 M on a gauge; he coughs red bubbles (COUGH, BLOOD). 17.3 at the surface he gulps air, flips and dives back
// down beside the whale = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, inS, pulse, Txt, GOLD, RED, headPt, add, rot2, lp2, smoothD, lidPath, mixC} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py), word times in src/data/words.json. Last word ends 19.06 s.
export const DURATION = 1156 / FPS;   // 19.27 s: the frame before the last (1154) is on boil wobble 0, like frame 0
export const TLAST = (1156 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  crush: wt(10), lungs: wt(12), hunts: wt(14), kilometer: wt(16), down: wt(17), one: wt(19), breath: wt(20),
  water: wt(24), squeezes: wt(25), hundred: wt(31), smaller: wt(33), whales: wt(35), chest: wt(36), folds: wt(38),
  lungs2: wt(42), flat: wt(44), yours: wt(45), cant: wt(46), free: wt(47), cough: wt(49), blood: wt(51), shallower: wt(53),
  so: wt(56), dives: wt(58),
  cta: 10.55,
};
const CUT_B = 1.55, CUT_C = 3.45, CUT_D = 6.25, CUT_E = 10.15, CUT_F = 13.5, CUT_G = 14.4, CUT_H = 17.3;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : t < CUT_H ? 'G' : 'H');
const SQZ = T.crush + 0.02;               // the squeeze hits his chest (B)
const GULP = 17.62, DIVE0 = 17.95;        // H: he gulps air at the surface, then flips and dives

// ---------- colours / layout ----------
const SKY = '#DDF1FA', SEA0 = '#7FC8E8', SEA1 = '#2A4F8A', SEA2 = '#14244A', DEEP = '#0B1430';
const WH = '#5E6676', WH_LT = '#7D8696', WH_DK = '#454D5C', JAW = '#ECE8F0';
const SQUID = '#E0735E', SQUID_DK = '#B5503F';
const XNAVY = '#17204A', XLINE = '#DCE6FF', LUNG = '#F28CA0', LUNG_DK = '#C9647A';
const SURF = -620;                        // the sea surface (world y)
const HIM_X = -120, HIM_Y = 300;          // frame 0: his hip
const OPEN: Key = {t: 0, x: 0, y: 350, k: 2.42};

// ====================================================================================================================
// sets
// ====================================================================================================================
/** the sea in world space: sky above the surface, a gradient from light to deep blue below it (non-paper layer) */
const Sea: React.FC<{t: number; uid: string; dark: number}> = ({t, uid, dark}) => (
  <W>
    <defs><linearGradient id={`sea${uid}`} x1="0" y1={SURF} x2="0" y2={1500} gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={SEA0} /><stop offset="0.55" stopColor={SEA1} /><stop offset="1" stopColor={SEA2} /></linearGradient></defs>
    <rect x={-6000} y={-6000} width={12000} height={6000 + SURF} fill={SKY} />
    <rect x={-6000} y={SURF} width={12000} height={9000} fill={`url(#sea${uid})`} />
    <rect x={-6000} y={1500} width={12000} height={9000} fill={SEA2} />
    {/* sun rays under the surface */}
    {[-900, -500, -100, 300, 700].map((x, i) => { const sw = 30 * Math.sin(t * 0.7 + i);
      return <path key={i} d={`M ${x - 40} ${SURF} L ${x + 40} ${SURF} L ${x + 260 + sw} ${SURF + 1300} L ${x + 90 + sw} ${SURF + 1300} Z`} fill="#FFFFFF" opacity={0.1} />; })}
    {/* the surface: a wavy line */}
    <path d={`M -3000 ${SURF} ` + Array.from({length: 40}, (_, i) => { const x0 = -3000 + i * 150, ph = t * 3 + i;
      return `Q ${x0 + 75} ${SURF - 14 + 6 * Math.sin(ph)} ${x0 + 150} ${SURF}`; }).join(' ')} stroke={INK} strokeWidth={7} fill="none" />
    {dark > 0.001 ? <rect x={-6000} y={-6000} width={12000} height={12000} fill={DEEP} opacity={dark} /> : null}
  </W>
);
/** marine snow / bubbles drifting up past the divers */
const Specks: React.FC<{t: number; n: number; x0: number; x1: number; y0: number; y1: number; vy: number; col?: string; seed?: number; r?: number}> =
  ({t, n, x0, x1, y0, y1, vy, col = '#EAF8FF', seed = 1, r = 5}) => (
  <W><g>{Array.from({length: n}, (_, i) => {
    const w = x1 - x0, h = y1 - y0;
    const x = x0 + rnd(i * 3.3 + seed) * w + 12 * Math.sin(t * 1.2 + i);
    const y = y0 + ((((rnd(i * 9.7 + seed) * h + t * vy * (0.7 + 0.6 * rnd(i * 2.9))) % h) + h) % h);
    return <circle key={i} cx={x} cy={y} r={r * (0.5 + rnd(i * 1.7 + seed))} fill={col} fillOpacity={0.6} stroke={INK} strokeWidth={2.5} />;
  })}</g></W>
);
/** a stream of breath bubbles rising from a point (world) */
const Bubbles: React.FC<{t: number; at: P2; n?: number; k?: number; seed?: number}> = ({t, at, n = 5, k = 1, seed = 0}) => k > 0.01 ? (
  <W><g>{Array.from({length: n}, (_, i) => {
    const u = ((t * 0.9 + i / n + rnd(i + seed) * 0.2) % 1 + 1) % 1;
    const x = at[0] + 18 * Math.sin(u * 9 + i) + (rnd(i * 2 + seed) - 0.5) * 30, y = at[1] - u * 260;
    return <circle key={i} cx={x} cy={y} r={(5 + 9 * rnd(i * 4.1 + seed)) * k * (0.6 + 0.6 * u)} fill="#EAF8FF" fillOpacity={0.55} stroke={INK} strokeWidth={3} opacity={1 - seg(u, 0.8, 1)} />;
  })}</g></W>
) : null;

// ---------- sperm whale (side view, facing right, origin mid-body; from videos/breath) ----------
type WM = 'smug' | 'happy' | 'shock';
type WS = {x: number; y: number; s: number; rot: number; mood: WM; fluke: number; jaw: number};
const WHALE_BODY = smoothD([[96, -176], [300, -184], [430, -180], [492, -150], [508, -60], [500, 40], [474, 92], [420, 112], [260, 126], [80, 132],
  [-140, 116], [-330, 72], [-470, 28], [-530, 14], [-530, -14], [-470, -34], [-380, -66], [-330, -92], [-290, -82], [-250, -104], [-190, -96], [-140, -124], [-40, -150]]);
const WHALE_FLUKES = 'M -520 -10 C -560 -40 -600 -96 -640 -132 C -666 -126 -680 -110 -672 -94 C -640 -50 -620 -16 -596 0 C -620 16 -640 50 -672 94 C -680 110 -666 126 -640 132 C -600 96 -560 40 -520 10 Z';
const SpermWhale: React.FC<{S: WS}> = ({S}) => {
  const eye: P2 = [292, 52];
  return (
    <g transform={`translate(${S.x.toFixed(1)} ${S.y.toFixed(1)}) rotate(${S.rot.toFixed(2)}) scale(${S.s.toFixed(4)})`}>
      <g transform={`rotate(${(10 * S.fluke).toFixed(2)} -520 0)`}><path d={WHALE_FLUKES} fill={WH} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
      <path d={WHALE_BODY} fill={WH} stroke={INK} strokeWidth={8.5} strokeLinejoin="round" />
      <path d="M 120 -168 Q 300 -176 430 -170 Q 480 -150 492 -110 Q 380 -126 260 -128 Q 160 -128 110 -150 Z" fill={WH_LT} />
      {[-60, -130, -200, -270, -340].map((x, i) => <path key={i} d={`M ${x} ${-120 + i * 14} q 14 40 0 ${120 - i * 10} q -10 30 6 ${60 - i * 6}`} stroke={WH_DK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <g transform={`rotate(${(14 * S.jaw).toFixed(2)} 170 112)`}>
        <path d="M 170 108 Q 300 112 438 100 Q 450 104 446 114 Q 330 140 180 132 Z" fill={JAW} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({length: 9}, (_, i) => { const x = 200 + i * 26; return <path key={i} d={`M ${x - 7} 108 L ${x} ${96 - 2 * (i % 2)} L ${x + 7} 108 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />; })}
      </g>
      <path d="M 170 108 Q 300 112 438 100" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M 210 120 Q 200 190 150 214 Q 140 190 160 130 Z" fill={WH_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 438 -182 q 10 -8 18 0 q 8 8 18 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {S.mood === 'happy' ? <path d={`M ${eye[0] - 14} ${eye[1] + 2} Q ${eye[0]} ${eye[1] - 10} ${eye[0] + 14} ${eye[1] + 2}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        : <g><ellipse cx={eye[0]} cy={eye[1]} rx={14} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
          <circle cx={eye[0] + 4} cy={eye[1] + 3} r={S.mood === 'shock' ? 4 : 5.5} fill={INK} />
          {S.mood === 'smug' ? <path d={lidPath(eye[0], eye[1], 14.5, 13.5, 0.48)} fill={WH} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}</g>}
      <path d={S.mood === 'shock' ? `M ${eye[0] - 18} ${eye[1] - 30} L ${eye[0] + 16} ${eye[1] - 34}` : `M ${eye[0] - 18} ${eye[1] - 22} L ${eye[0] + 16} ${eye[1] - 28}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M 446 86 Q 470 72 480 50" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** a squid swimming (origin = mantle centre, pointing up at rot 0) */
const Squid: React.FC<{x: number; y: number; s: number; rot: number; t: number}> = ({x, y, s, rot, t}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`}>
    {Array.from({length: 8}, (_, i) => { const a = -50 + (i * 100) / 7, sw = 16 * Math.sin(t * 9 + i);
      const d = `M ${(a * 0.5).toFixed(0)} 60 q ${(a * 0.5 + sw).toFixed(0)} 70 ${(a * 0.9 - sw).toFixed(0)} 150`;
      return <g key={i}><path d={d} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" /><path d={d} stroke={SQUID} strokeWidth={8} fill="none" strokeLinecap="round" /></g>; })}
    <path d="M -46 70 C -56 0 -34 -90 0 -130 C 34 -90 56 0 46 70 Z" fill={SQUID} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -46 -60 L -84 -96 L -40 -100 Z M 46 -60 L 84 -96 L 40 -100 Z" fill={SQUID_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[-1, 1].map((sd) => <g key={sd}><ellipse cx={sd * 20} cy={40} rx={13} ry={15} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={sd * 20} cy={46} r={6} fill={INK} /></g>)}
  </g>
);
/** a beach ball (centre, radius) */
const Ball: React.FC<{x: number; y: number; r: number; rot: number}> = ({x, y, r, rot}) => r > 0.5 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
    <circle r={r} fill="#FFFFFF" />
    {['#E2453C', '#FFD43B', '#3D8BE0'].map((c, i) => <path key={i} d={`M 0 ${-r} Q ${r * 0.9} 0 0 ${r} Q ${r * 0.35} 0 0 ${-r} Z`} fill={c} transform={`rotate(${i * 120})`} />)}
    <circle r={r * 0.2} fill="#FFFFFF" stroke={INK} strokeWidth={Math.max(2, r * 0.04)} />
    <circle r={r} fill="none" stroke={INK} strokeWidth={Math.max(3, r * 0.07)} />
    <path d={`M ${-r * 0.55} ${-r * 0.35} q ${r * 0.2} ${-r * 0.3} ${r * 0.5} ${-r * 0.32}`} stroke="#FFFFFF" strokeWidth={Math.max(2, r * 0.1)} fill="none" strokeLinecap="round" />
  </g>
) : null;
/** pressure arrows pushing in towards a centre (world or screen), radius r */
const Arrows: React.FC<{cx: number; cy: number; r: number; t: number; k: number; n?: number; size?: number}> = ({cx, cy, r, t, k, n = 8, size = 1}) => k > 0.01 ? (
  <g opacity={k}>{Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.3, u = (t * 2.2 + i * 0.37) % 1, rr = r * (1.25 - 0.25 * u);
    return <g key={i} transform={`translate(${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}) rotate(${((a * 180) / Math.PI + 180).toFixed(1)}) scale(${size})`}>
      <path d="M -40 -10 L 6 -10 L 6 -26 L 40 0 L 6 26 L 6 10 L -40 10 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>;
  })}</g>
) : null;

// ====================================================================================================================
// state
// ====================================================================================================================
type ST = {him: GS; q: number; whale: WS; ball?: {x: number; y: number; r: number; rot: number}; squid?: {x: number; y: number; s: number; rot: number};
  burst: number; cough: number; bub: number};
const swim = (tau: number) => {
  const p = tau * 2.4 * Math.PI * 2, u = 0.5 - 0.5 * Math.cos(p);
  return {hA: lp2([-26, -246], [-134, -96], u), hB: lp2([26, -246], [134, -96], u),
    fA: [-22, 72 + 16 * Math.sin(p * 2)] as P2, fB: [22, 72 - 16 * Math.sin(p * 2)] as P2};
};
const WHALE_HOME: WS = {x: 205, y: 360, s: 0.6, rot: 88, mood: 'smug', fluke: 0, jaw: 0};
const whaleOpen = (tau: number): WS => ({...WHALE_HOME, fluke: Math.sin(tau * 3.4), y: WHALE_HOME.y + 8 * Math.sin(tau * 1.3)});
const openHim = (tau: number): GS => ({...G0, x: HIM_X, y: HIM_Y + 6 * Math.sin(tau * 2.4 * Math.PI * 2 + 1), rot: 162, mood: 'hold', puff: 1,
  look: [-0.8, 0.2], ...swim(tau)});
const openState = (tau: number): ST => ({him: openHim(tau), q: 0, whale: whaleOpen(tau), burst: 0, cough: 0, bub: 1});

export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // the close-up: he dives on, then the water presses in - CRUNCH, the air bursts out of his mouth
    const o = openState(t), g = {...o.him};
    let q = 0, burst = 0;
    if (t >= SQZ) {
      const u = t - SQZ;
      q = eout(clamp(u / 0.12)) * (0.8 + 0.2 * Math.exp(-u * 4) * Math.cos(u * 30));
      burst = clamp(u / 0.9);
      g.mood = u < 0.45 ? 'pop' : 'oof'; g.puff = Math.max(0, 1 - u * 6); g.sq = 0.35 * Math.exp(-u * 6) * Math.sin(u * 40);
      g.hA = [-60, -150]; g.hB = [60, -150]; g.fA = [-14, 72]; g.fB = [14, 72];
    } else { g.look = [0, -0.3]; }
    return {...o, him: g, q, burst, whale: {...o.whale, mood: t > SQZ + 0.3 ? 'happy' : 'smug'}};
  }
  if (sh === 'C') {
    // the whale dives on: a squid rises, CHOMP on "breath"
    const ch = T.breath;
    const wS: WS = {x: 0, y: 0, s: 0.62, rot: 88, mood: t > ch + 0.15 ? 'happy' : 'smug', fluke: Math.sin(t * 4.2), jaw: Math.sin(Math.PI * seg(t, ch - 0.4, ch + 0.06)) * 1.0};
    const su = seg(t, CUT_C + 0.3, ch);
    const squid = t < ch + 0.02 ? {x: -60, y: lerp(900, 320, su), s: 0.55, rot: 180 + 10 * Math.sin(t * 5), } : undefined;
    return {him: {...openHim(t), x: -2000}, q: 0, whale: wS, squid, burst: 0, cough: 0, bub: 0};
  }
  if (sh === 'D') {
    // deep down he holds a beach ball; the water squeezes it to a marble, and him a bit too
    const u = eio(seg(t, T.squeezes - 0.1, T.smaller + 0.25));
    const r = lerp(105, 23, u);
    const bx = HIM_X + 0, by = HIM_Y - 230;
    const g: GS = {...G0, x: HIM_X, y: HIM_Y, rot: 0, mood: t > T.smaller + 0.35 ? 'focus' : u > 0.3 ? 'worry' : 'hold', puff: 1 - 0.85 * u, look: [0, -0.5],
      hA: [-8 - r, 4], hB: [8 + r, 4], fA: [-26, 72 + 8 * Math.sin(t * 6)], fB: [26, 72 - 8 * Math.sin(t * 6)]};
    if (t > T.smaller + 0.35) { g.hA = [-30, 4]; g.hB = [30, 4]; g.look = [0.2, 0.8]; }
    return {him: g, q: 0.28 * u, whale: {...WHALE_HOME, x: -3000}, ball: {x: bx, y: HIM_Y + 6, r, rot: 20 * Math.sin(t * 1.5)}, burst: 0, cough: 0, bub: 0};
  }
  if (sh === 'E' || sh === 'F') return {...openState(t), him: {...openHim(t), x: -3000}};
  if (sh === 'G') {
    // near the surface, a free diver's depth: he coughs red bubbles
    const g: GS = {...G0, x: -60, y: -260, rot: 8, mood: 'worry', puff: 0, look: [0.5, 0.2], hA: [-70, -10], hB: [72, -30],
      fA: [-24, 72 + 10 * Math.sin(t * 5)], fB: [24, 72 - 10 * Math.sin(t * 5)]};
    let cough = 0;
    for (const c of [T.cough, T.blood]) if (t >= c - 0.05) { const u = t - c + 0.05; cough = Math.max(cough, Math.exp(-u * 5)); }
    if (t >= T.cough - 0.05) { g.mood = cough > 0.4 ? 'oof' : 'sad'; g.sq = 0.3 * cough; g.tilt = 10 * cough; g.hA = [-30, -150]; g.hB = [74, -40]; }
    return {him: g, q: 0, whale: {...WHALE_HOME, x: -3000}, burst: 0, cough, bub: 0};
  }
  // H: at the surface he gulps air, flips and dives back down to frame 0
  const tau = t - TLAST;
  const o = openState(tau);
  const top: GS = {...G0, x: HIM_X, y: SURF + 120, rot: 0, mood: t < GULP ? 'grin' : 'hold', puff: t < GULP ? 0 : clamp((t - GULP) / 0.12),
    look: [0.3, -0.3], hA: [-90, -20 + 10 * Math.sin(t * 7)], hB: [90, -20 - 10 * Math.sin(t * 7)], fA: [-30, 70], fB: [30, 70]};
  const u = eio(seg(t, DIVE0, TLAST - 0.3));
  if (u <= 0) return {...o, him: top, bub: 0};
  const g = o.him;
  const mix: GS = {...g, x: lerp(top.x, g.x, u), y: lerp(top.y, g.y, u), rot: lerp(0, g.rot, eio(seg(t, DIVE0, DIVE0 + 0.45))), puff: 1, mood: 'hold',
    hA: lp2(top.hA, g.hA, clamp(u * 2)), hB: lp2(top.hB, g.hB, clamp(u * 2)), fA: lp2(top.fA, g.fA, u), fB: lp2(top.fB, g.fB, u), look: lp2(top.look, g.look, u)};
  return {...o, him: mix, bub: u};
};
export const thumbState = (): Partial<ST> => {
  const st = stateAt(SQZ + 0.25);
  return {him: {...st.him, x: -80, y: 470, rot: 8, tilt: -4, mood: 'pop', sq: 0, puff: 0, look: [0.4, -0.2], hA: [-70, -160], hB: [70, -160], fA: [-20, 72], fB: [20, 72]},
    q: 0.75, burst: 0.3, whale: {...st.whale, mood: 'happy'}};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'H') return camAt([{t: CUT_H, x: HIM_X + 30, y: SURF - 40, k: 2.7}, {t: DIVE0, x: HIM_X + 30, y: SURF - 20, k: 2.7},
    {t: TLAST - 0.3, x: OPEN.x, y: OPEN.y, k: OPEN.k}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: -6, y: 354, k: 2.52},
    {t: CUT_B, x: -88, y: 410, k: 3.3}, {t: SQZ, x: -88, y: 410, k: 3.5}, {t: CUT_C - 0.001, x: -88, y: 412, k: 3.65},
    {t: CUT_C, x: -10, y: 260, k: 1.75}, {t: CUT_D - 0.001, x: -20, y: 300, k: 1.95},
    {t: CUT_D, x: HIM_X, y: 150, k: 2.55}, {t: CUT_E - 0.001, x: HIM_X, y: 120, k: 2.85},
    {t: CUT_E, x: 20, y: 330, k: 2.0}, {t: CUT_G - 0.001, x: 20, y: 330, k: 2.05},
    {t: CUT_G, x: 40, y: -420, k: 2.3}, {t: CUT_H - 0.001, x: 40, y: -420, k: 2.45},
  ] as Key[], t);
};

// ====================================================================================================================
// screen-space overlays: X-ray panel, counter, gauge
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color?: string; size?: number; rot?: number; left?: number}> = ({text, top, s, color = '#FFFFFF', size = 90, rot = -3, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.15)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', letterSpacing: -1}}>{text}</div>
) : null;
const Counter: React.FC<{label: string; v: string; s: number; top: number; color?: string}> = ({label, v, s, top, color = INK}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top, transform: `translate(-50%,-50%) scale(${s}) rotate(-2deg)`, background: '#fff', border: `9px solid ${INK}`, borderRadius: 30,
    boxShadow: `0 10px 0 ${INK}`, padding: '8px 34px', fontFamily: FONT, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 40, color: '#666', letterSpacing: 2}}>{label}</div>
    <div style={{fontSize: 108, color, lineHeight: 1}}>{v}</div>
  </div>
) : null;
const XR_CX = 540, XR_CY = 930, XR_R = 360;
/** chest cross-section X-ray: who = whale (ribs on hinges fold in, lungs go flat) or you (stiff ribs, crack) */
const ChestXray: React.FC<{t: number; k: number; who: 'whale' | 'you'; fold: number; flat: number; crack: number}> = ({t, k, who, fold, flat, crack}) => {
  if (k < 0.01) return null;
  const rib = (sd: number, i: number) => {
    // a rib from the spine (bottom) round to the breastbone (top); the whale's has a hinge half way that folds in
    const sc = 1 - i * 0.16, rx = 220 * sc, ry = 200 * sc;
    const spine: P2 = [sd * 26, 150 * sc], top: P2 = [sd * 18, -180 * sc];
    const fu = who === 'whale' ? fold : 0.12 * crack;
    const mid: P2 = [sd * lerp(rx, rx * 0.36, fu), lerp(-10, 20, fu) * sc];
    const c1: P2 = [sd * lerp(rx * 1.05, rx * 0.55, fu), 130 * sc], c2: P2 = [sd * lerp(rx * 1.02, rx * 0.5, fu), -150 * sc];
    const d = `M ${P(spine)} Q ${P(c1)} ${P(mid)} Q ${P(c2)} ${P(top)}`;
    return <g key={sd + '' + i}>
      <path d={d} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" /><path d={d} stroke={XLINE} strokeWidth={14} fill="none" strokeLinecap="round" />
      {who === 'whale' ? <circle cx={mid[0]} cy={mid[1]} r={13} fill={GOLD} stroke={INK} strokeWidth={5} /> : null}
      {who === 'you' && crack > 0.01 && i === 0 ? <path d={`M ${mid[0] - sd * 22} ${mid[1] - 26} l ${sd * 16} 14 l ${-sd * 12} 12 l ${sd * 18} 16`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} /> : null}
    </g>;
  };
  const lung = (sd: number) => {
    const rx = lerp(96, 70, who === 'whale' ? fold : 0) * (1 - (who === 'whale' ? 0.25 : 0.05) * flat), ry = lerp(150, 120, who === 'whale' ? fold : 0) * (1 - (who === 'whale' ? 0.88 : 0.3) * flat);
    return <g key={'l' + sd}><ellipse cx={sd * 92} cy={-10} rx={rx} ry={Math.max(10, ry)} fill={LUNG} stroke={INK} strokeWidth={7} />
      {who === 'you' && crack > 0.01 ? [0, 1, 2].map((j) => <circle key={j} cx={sd * (80 + 20 * j)} cy={-40 + 30 * j} r={9} fill={RED} stroke={INK} strokeWidth={3} opacity={crack} />) : null}
      <path d={`M ${sd * 60} ${-10 - Math.max(10, ry) * 0.5} q ${sd * 20} ${Math.max(10, ry) * 0.4} ${sd * 10} ${Math.max(10, ry) * 0.9}`} stroke={LUNG_DK} strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
  };
  const shk = who === 'you' && crack > 0.01 ? 10 * Math.exp(-(t - (T.cant)) * 6) * Math.sin(t * 60) : 0;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(10,14,34,${0.55 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id={`xr${who}`}><circle cx={XR_CX} cy={XR_CY} r={XR_R} /></clipPath></defs>
        <g transform={`translate(${XR_CX + shk} ${XR_CY}) scale(${k}) translate(${-XR_CX} ${-XR_CY})`}>
          <circle cx={XR_CX} cy={XR_CY} r={XR_R + 16} fill="#fff" stroke={INK} strokeWidth={12} />
          <circle cx={XR_CX} cy={XR_CY} r={XR_R} fill={XNAVY} />
          <g clipPath={`url(#xr${who})`}>
            {/* the body outline (whale: wide and round; you: narrower) */}
            <ellipse cx={XR_CX} cy={XR_CY + 10} rx={who === 'whale' ? 300 : 270} ry={250} fill="#1F2A5C" />
            <g transform={`translate(${XR_CX} ${XR_CY + 20})`}>
              {[-1, 1].map((sd) => lung(sd))}
              {[0, 1, 2].map((i) => [-1, 1].map((sd) => rib(sd, i)))}
              <rect x={-26} y={130} width={52} height={50} rx={14} fill={XLINE} stroke={INK} strokeWidth={6} />
              <rect x={-16} y={-206} width={32} height={60} rx={10} fill={XLINE} stroke={INK} strokeWidth={6} />
            </g>
          </g>
          <Arrows cx={XR_CX} cy={XR_CY} r={XR_R + 60} t={t} k={1} n={8} size={1.1} />
          <g transform={`translate(${XR_CX} ${XR_CY - XR_R - 6})`}>
            <rect x={-250} y={-40} width={500} height={80} rx={22} fill={who === 'whale' ? GOLD : RED} stroke={INK} strokeWidth={8} />
            <text x={0} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={who === 'whale' ? INK : '#fff'}>{who === 'whale' ? 'X-RAY: SPERM WHALE' : 'X-RAY: YOU'}</text>
          </g>
        </g>
      </svg>
    </div>
  );
};
/** G: a depth gauge on the right - the free diver's ~40 M near the top, the whale's 1,000 M at the bottom */
const Gauge: React.FC<{t: number; k: number}> = ({t, k}) => {
  if (k < 0.01) return null;
  const x = 880, y0 = 470, y1 = 1640, yFree = y0 + (y1 - y0) * 0.04;
  const m1 = popIn(t, T.free - 0.05, 0.3), m2 = popIn(t, T.shallower - 0.1, 0.3);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${x} ${(y0 + y1) / 2}) scale(${k}) translate(${-x} ${-(y0 + y1) / 2})`}>
        <rect x={x - 26} y={y0 - 20} width={52} height={y1 - y0 + 40} rx={26} fill="#fff" stroke={INK} strokeWidth={9} />
        <rect x={x - 14} y={y0} width={28} height={y1 - y0} rx={14} fill="url(#gaugeG)" />
        <defs><linearGradient id="gaugeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA0} /><stop offset="1" stopColor={DEEP} /></linearGradient></defs>
        {Array.from({length: 11}, (_, i) => <path key={i} d={`M ${x - 26} ${y0 + ((y1 - y0) * i) / 10} h -22`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
        <g opacity={clamp(m1 * 3)} transform={`translate(${x - 60} ${yFree}) scale(${m1})`}>
          <rect x={-300} y={-42} width={300} height={84} rx={20} fill={RED} stroke={INK} strokeWidth={7} />
          <text x={-150} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#fff">~40 M</text>
        </g>
        <g opacity={clamp(m2 * 3)} transform={`translate(${x - 60} ${y1}) scale(${m2})`}>
          <rect x={-380} y={-42} width={380} height={84} rx={20} fill={GOLD} stroke={INK} strokeWidth={7} />
          <text x={-190} y={4} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={INK}>WHALE 1000 M</text>
        </g>
      </g>
    </svg>
  );
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const DiveScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> = ({t, uid = 'm', thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'H' ? t - TLAST : t;
  const tc = sh === 'H' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, SQZ, 18, 6) + hit(t, T.breath, 6, 7) + hit(t, T.cant, 8, 7) + hit(t, T.cough, 6, 8) + hit(t, T.blood, 6, 8) + hit(tc, 0, 6, 8);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  // darkness: the whale's dive goes from blue to black; D is deep and dark; E/F dark behind the X-ray
  const dark = sh === 'C' ? lerp(0.15, 0.82, seg(t, T.hunts, T.down + 0.5)) : sh === 'D' ? 0.62 : sh === 'E' || sh === 'F' ? 0.3 : 0;
  // the squeeze: his whole body narrows across about his chest
  const chest = add([g.x, g.y], rot2([0, -70 * g.s], g.rot));
  const guyTf = S.q > 0.001 ? `translate(${P(chest)}) rotate(${g.rot.toFixed(2)}) scale(${(1 - 0.36 * S.q).toFixed(3)} ${(1 + 0.05 * S.q).toFixed(3)}) rotate(${(-g.rot).toFixed(2)}) translate(${(-chest[0]).toFixed(1)} ${(-chest[1]).toFixed(1)})` : undefined;
  const mouth = headPt(g, [0, 36]);
  const sk = {
    splash: popIn(tau, 0.04, 0.2) * inS(tau, 0.04, CUT_B),
    crunch: pulse(t, SQZ, 0.75),
    lungs: popIn(t, T.lungs, 0.22) * inS(t, T.lungs, CUT_C),
    oneBreath: popIn(t, T.one, 0.22) * inS(t, T.one, CUT_D),
    chomp: pulse(t, T.breath, 0.5),
    smaller: popIn(t, T.smaller, 0.24) * inS(t, T.smaller, CUT_E),
    tiny: popIn(t, T.smaller + 0.4, 0.2) * inS(t, T.smaller + 0.4, CUT_E),
    folds: popIn(t, T.folds, 0.22) * inS(t, T.folds, CUT_F),
    flat: popIn(t, T.flat, 0.22) * inS(t, T.flat, CUT_F),
    purpose: popIn(t, T.flat + 0.3, 0.22) * inS(t, T.flat + 0.3, CUT_F),
    stiff: popIn(t, T.yours, 0.2) * inS(t, T.yours, CUT_G),
    crack: pulse(t, T.cant, 0.6),
    cough: pulse(t, T.cough, 0.5),
    blood: popIn(t, T.blood, 0.22) * inS(t, T.blood, CUT_H),
    gulp: pulse(t, GULP, 0.45),
  };
  const depth = sh === 'C' ? 1000 * eio(seg(t, T.hunts - 0.05, T.down + 0.3)) : 0;
  const factor = sh === 'D' ? 1 + 99 * eio(seg(t, T.squeezes - 0.1, T.smaller + 0.25)) : 1;
  const bubbleK = sh === 'H' ? popIn(tau, -0.42, 0.3) : 1;
  const fold = sh === 'E' ? eio(seg(t, T.folds - 0.15, T.folds + 0.45)) : 0;
  const flat = sh === 'E' ? eio(seg(t, T.lungs2, T.flat + 0.2)) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SEA1}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000} paper={false}><Sea t={tc} uid={uid} dark={dark} /></Layer>
      <Layer cam={cam} z={1000} paper={false}>
        {sh === 'C' ? <Specks t={t} n={46} x0={-700} x1={700} y0={-900} y1={1200} vy={-900} seed={3} />
          : <Specks t={tc} n={34} x0={-700} x1={700} y0={-400} y1={1100} vy={-140} seed={1} />}
      </Layer>
      <Layer cam={cam} z={1000}>
        <W>
          {S.whale.x > -2000 ? <SpermWhale S={S.whale} /> : null}
          {S.squid ? <Squid {...S.squid} t={t} /> : null}
        </W>
        {g.x > -2000 ? <W><g transform={guyTf}><Guy t={tc} g={g} /></g></W> : null}
        {S.ball ? <W><Ball {...S.ball} /></W> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        {g.x > -2000 && (S.bub > 0.01) ? <Bubbles t={tc} at={mouth} n={5} k={S.bub} /> : null}
        {S.burst > 0.001 ? <W><g>{Array.from({length: 18}, (_, i) => {
          const a = -Math.PI / 2 + (rnd(i * 3.1) - 0.5) * 2.6, sp = 160 + 220 * rnd(i * 1.7), u = S.burst;
          const x = mouth[0] + Math.cos(a) * sp * eout(clamp(u * 2.2)), y = mouth[1] + Math.sin(a) * sp * eout(clamp(u * 2.2)) - 300 * u * u;
          return <circle key={i} cx={x} cy={y} r={(7 + 12 * rnd(i * 5.3))} fill="#EAF8FF" fillOpacity={0.6} stroke={INK} strokeWidth={3} opacity={1 - seg(u, 0.75, 1)} />;
        })}</g></W> : null}
        {S.cough > 0.01 ? <W><g>{Array.from({length: 10}, (_, i) => {
          const u = 1 - S.cough, a = -0.5 + (rnd(i * 2.3) - 0.5) * 1.6, sp = 60 + 120 * rnd(i * 4.9);
          return <circle key={i} cx={mouth[0] + Math.cos(a) * sp * eout(u * 2)} cy={mouth[1] + Math.sin(a) * sp * u - 140 * u * u} r={6 + 9 * rnd(i)} fill={RED} stroke={INK} strokeWidth={3} opacity={clamp(S.cough * 3)} />;
        })}</g></W> : null}
        {sh === 'B' ? <W><Arrows cx={chest[0]} cy={chest[1] + 20} r={170} t={t} k={seg(t, SQZ - 0.5, SQZ - 0.1)} n={6} size={0.75} /></W> : null}
        {sh === 'D' ? <W><Arrows cx={HIM_X} cy={HIM_Y - 120} r={290} t={t} k={seg(t, T.water - 0.2, T.water + 0.2)} n={8} size={0.9} /></W> : null}
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'H' ? <Txt x={HIM_X + 40} y={200} s={sk.splash} text="SPLASH" size={44} rot={-8} fill={GOLD} /> : null}
        {sh === 'B' ? <>
          <Txt x={-88} y={300} s={sk.crunch} text="CRUNCH" size={46} rot={-6} fill={RED} />
          <Txt x={-88} y={300} s={sk.lungs * (1 - sk.crunch)} text="YOUR LUNGS" size={34} rot={-4} fill="#FFFFFF" />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={-150} y={420} s={sk.chomp} text="CHOMP" size={70} rot={8} fill={GOLD} />
        </> : null}
        {sh === 'D' ? <Txt x={HIM_X + 60} y={HIM_Y - 330} s={sk.tiny} text="???" size={44} rot={6} fill={GOLD} /> : null}
        {sh === 'G' ? <>
          <Txt x={60} y={-430} s={sk.cough} text="COUGH" size={46} rot={-6} fill="#FFFFFF" />
          <Txt x={-60} y={-90} s={sk.blood} text="BLOOD" size={42} rot={5} fill={RED} />
        </> : null}
        {sh === 'H' ? <Txt x={HIM_X + 30} y={SURF - 200} s={sk.gulp} text="GULP" size={46} rot={-6} fill={GOLD} /> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <>
          <Counter label="DEPTH" v={`${Math.round(depth).toLocaleString('en-US')} M`} s={popIn(t, CUT_C + 0.05, 0.25)} top={520} color={depth >= 999.5 ? RED : INK} />
          <BigWord text="ONE BREATH" top={1500} s={sk.oneBreath} color={GOLD} size={100} rot={-3} />
        </> : null}
        {sh === 'D' ? <>
          <Counter label="SQUEEZE" v={`x${Math.round(factor)}`} s={popIn(t, T.squeezes - 0.15, 0.25)} top={520} color={factor > 99.5 ? RED : INK} />
          <BigWord text="100x SMALLER" top={730} s={sk.smaller} color="#FFFFFF" size={96} rot={3} />
        </> : null}
        {sh === 'E' ? <>
          <ChestXray t={t} k={popIn(t, CUT_E, 0.3)} who="whale" fold={fold} flat={flat} crack={0} />
          <BigWord text="FOLDS IN" top={1420} s={sk.folds * (1 - sk.flat)} color={GOLD} size={100} rot={-3} />
          <BigWord text="LUNGS FLAT" top={1420} s={sk.flat} color="#FFFFFF" size={96} rot={3} />
          <BigWord text="ON PURPOSE" top={1540} s={sk.purpose} color={GOLD} size={70} rot={-3} />
        </> : null}
        {sh === 'F' ? <>
          <ChestXray t={t} k={popIn(t, CUT_F, 0.22)} who="you" fold={0} flat={seg(t, T.yours, T.cant)} crack={seg(t, T.cant - 0.02, T.cant + 0.1)} />
          <BigWord text="STIFF RIBS" top={1420} s={sk.stiff} color="#FFFFFF" size={96} rot={-3} />
          <BigWord text="CRACK" top={1550} s={sk.crack} color={RED} size={110} rot={4} />
        </> : null}
        {sh === 'G' ? <Gauge t={t} k={popIn(t, CUT_G + 0.05, 0.3)} /> : null}
        {sh === 'A' || sh === 'H' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could dive like a sperm whale??" handle="@deep_doodle" likes="3.1K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={14.55} until={CUT_H - 0.1} text="Would you still dive?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const diveCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the dive - splash + whoosh, bubbles, the whale sings
    {f: 'splash.wav', at: 0, db: -5}, {f: 'whoosh.wav', at: 0, db: -14}, {f: 'bubbles.wav', at: 0.15, db: -20}, {f: 'underwater.wav', at: 0.1, db: -28, to: 3.3},
    {f: 'whale_song.wav', at: 0.7, db: -26, to: 1.6},
    // B: the squeeze - crack, squelch, the air bursts out, crowd ooh
    {f: 'whoosh.wav', at: CUT_B, db: -22}, {f: 'creak.wav', at: SQZ - 0.45, db: -22}, {f: 'crack.wav', at: SQZ, db: -5}, {f: 'squelch.wav', at: SQZ + 0.02, db: -13},
    {f: 'bubblestream.wav', at: SQZ + 0.05, db: -14, to: 0.9}, {f: 'crowd_ooh.wav', at: SQZ + 0.45, db: -24, to: 0.8},
    // C: the whale dives - depth ticks, sonar, CHOMP
    {f: 'whoosh_slow.wav', at: CUT_C, db: -20}, {f: 'sonar.wav', at: CUT_C + 0.3, db: -26}, ...ticks(T.hunts - 0.05, T.down + 0.3, 10), {f: 'ding.mp3', at: T.down + 0.32, db: -18},
    {f: 'chomp.wav', at: T.breath, db: -8}, {f: 'gulp.wav', at: T.breath + 0.25, db: -18},
    // D: the beach ball shrinks - strain, squeak, ticks, laugh
    {f: 'whoosh.wav', at: CUT_D, db: -22}, {f: 'underwater.wav', at: CUT_D, db: -28, to: 3.8}, {f: 'stretch.wav', at: T.squeezes - 0.1, db: -18},
    ...ticks(T.squeezes - 0.05, T.smaller + 0.25, 10), {f: 'squeak.wav', at: T.smaller + 0.3, db: -16}, {f: 'crowd_laugh.wav', at: T.smaller + 0.45, db: -24, to: 1.0},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: X-ray whale - scanner, creak as the ribs fold, pfft as the lungs go flat, correct
    {f: 'page_flip.wav', at: CUT_E - 0.25, db: -24}, {f: 'scanner.wav', at: CUT_E, db: -20}, {f: 'creak.wav', at: T.folds - 0.1, db: -14},
    {f: 'pfft.wav', at: T.flat - 0.15, db: -14}, {f: 'correct.wav', at: T.flat + 0.32, db: -20},
    // F: X-ray you - CRACK, wrong
    {f: 'whoosh.wav', at: CUT_F, db: -22}, {f: 'crack.wav', at: T.cant, db: -6}, {f: 'wrong.wav', at: T.cant + 0.15, db: -22},
    // G: near the surface - coughs, crowd gasp
    {f: 'whoosh.wav', at: CUT_G, db: -22}, {f: 'waves.wav', at: CUT_G, db: -30, to: 2.8}, {f: 'cough.wav', at: T.cough - 0.05, db: -8}, {f: 'cough.wav', at: T.blood - 0.05, db: -10},
    {f: 'crowd_gasp.wav', at: T.blood + 0.2, db: -24, to: 0.8}, {f: 'pop.wav', at: T.free, db: -22}, {f: 'pop.wav', at: T.shallower - 0.1, db: -22},
    // H: at the surface - gulp of air, flip, dive (frame 0's splash is the next loop's first sound)
    {f: 'whoosh.wav', at: CUT_H, db: -24}, {f: 'waves.wav', at: CUT_H, db: -26, to: 0.9}, {f: 'gulp.wav', at: GULP, db: -12}, {f: 'whoosh_slow.wav', at: DIVE0, db: -18},
    {f: 'bubbles.wav', at: DIVE0 + 0.4, db: -22, to: 0.8},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const DiveFx: React.FC = () => <SoundLayer cues={diveCues()} />;
export const DiveVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<DiveScene t={0} uid="s" />}>
        <DiveScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="dive/vo/tight.mp3" voiceAt={0.1} cues={diveCues()} />
    </AbsoluteFill>
  );
};
export const DiveWide: React.FC = () => <WideFit.Provider value={0.72}><DiveVideo /></WideFit.Provider>;
void mixC;
