// "What if you could run like a racehorse?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: he gallops down a racetrack on chestnut horse legs, neck and neck with a smug racehorse (the power at its best).
// 1.44 close-up: he coughs (HACK), his chest turns to an X-ray and red spots burst open in his lungs (POP x3, BLEED).
// 2.92 wide: they race on (counter 0 -> 70 km/h), the horse surges, he catches up (NECK AND NECK); 5.42 PHOTO FINISH:
// a sepia freeze - his body is ahead, but the horse wins BY A NOSE (its long face). 6.06 the horse canters, an X-ray window
// on its chest: a cartoon heart thumps 30 -> 240 beats a minute (x8). 9.34 ZOOM: INSIDE ITS LUNGS - tiny vessels wrapped
// round the air sacs swell with every beat (PRESSURE) and BURST. 13.24 the whole field gallops by, X-ray windows light up
// one by one: red lungs in most of them (MOST), even his rival's (EVEN HIM). 16.34 after the race he is wheezing; he hops
// onto the horse's saddle (BOING, OOF), the annoyed horse gallops off with him riding (THE EASY WAY) -> loop push.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, HEAD_R, Star, Sweat, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sky} from './lib/kit';
import BEATS from './data/beats.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, the rest at 1.12; word times refined to the loudness
// chunks) - src/data/words.json. Last word ends 18.70 s; + 0.85 s for the loop push.
export const DURATION = 19.55;
export const T = {
  run: 0.12, racehorse: 0.62, and: 1.24, lungs: 1.52, would: 1.80, bleed: 2.27,
  a: 3.06, seventy: 3.92, kilometres: 4.18, hour: 4.96,
  its: 6.08, heart: 6.31, thirty: 6.98, beats: 7.25, minute: 7.52, to: 7.96, two40: 8.16, forty: 8.96,
  and2: 9.44, pumps: 9.57, blood: 9.97, lungs2: 10.67, so: 11.11, hard: 11.52, tiny: 11.91, vessels: 12.27, burst: 12.70,
  most: 13.60, racehorses: 13.87, bleed2: 14.39, lungs3: 14.96, race: 15.57,
  so2: 16.59, now: 17.19, lets: 17.54, horse: 17.76, running: 18.20,
  cta: 13.40,
};
// shots (hard cuts)
const S2 = 1.44, S3 = 2.92, PH0 = 5.42, S4 = 6.06, S5 = 9.34, S6 = 13.40, S7 = 16.34;
export const PUSH = DURATION - LOOP_DUR;
const COUGH = 1.54, XRAY = 1.58, POPS = [1.70, 1.86, 2.02];
const CNT0 = 3.36, FIN = 5.36;                               // the speed counter; the finish post passes
const HEART_IN = 6.14, BPM0 = 7.0, BPM1 = 8.95;
const LENS_IN = 9.40, SWELL = 11.40, BURST = 12.88;      // the vessels burst just after the word (the pops fill the pause)
const XR_ON = [14.39, 14.56, 14.73, 14.90, 15.07];           // S6: the X-ray windows light up (the co-star last)
const HOP0 = 16.74, HOP1 = 17.02, GO = 17.30;

const GOLD = '#FFD43B', RED = '#E2453C', WHITE = '#FFFFFF', FACE_C = '#F1EFEA';
const COAT_G = '#CD8443', COAT_G2 = '#A9682F', TAIL_G = '#E9CC93', TAIL_G2 = '#CFAE6E', HOOF = '#3A3330';
const DIRT = '#E0BE8E', DIRT2 = '#CDA572', TURF = '#C8E6A6', TURF2 = '#A9D486';
const STAND = '#EFE8D8', STAND2 = '#D8CDB8', ROOF = '#5E9E6E', ROOF2 = '#4A845A';
const XR_BG = '#1C2B4D', XR_LINE = '#E8F1FF', LUNG = '#F4B8B8', LUNG2 = '#E89A9A', BLOOD = '#D7262B', SAC = '#FFE6E2';
type Coat = {c: string; c2: string; pt: string; mane: string; blaze: boolean; muz: string};
const BAY: Coat = {c: '#8E4C27', c2: '#6E3A1E', pt: '#3B2A23', mane: '#2B1F1A', blaze: true, muz: '#6A4434'};
const FIELD: Coat[] = [BAY, {c: '#B8B4AE', c2: '#97928B', pt: '#6C6863', mane: '#57534F', blaze: false, muz: '#8D8984'},
  {c: '#C8732F', c2: '#A55C22', pt: '#A55C22', mane: '#8A4718', blaze: true, muz: '#9C5A2C'},
  {c: '#3C3433', c2: '#2A2423', pt: '#221D1C', mane: '#151212', blaze: false, muz: '#4A403E'},
  {c: '#A0603A', c2: '#7F4A2B', pt: '#3B2A23', mane: '#2B1F1A', blaze: false, muz: '#7A4C36'}];

// ---------- helpers ----------
type P2 = [number, number];
const P = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const lp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const rotP = (p: P2, deg: number): P2 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const pulse = (t: number, a: number, d: number) => popIn(t, a, 0.26) * (1 - seg(t, a + d, a + d + 0.18));
const win = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
const ang = (a: P2, b: P2) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const dist = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const poly = (pts: P2[]) => `M ${pts.map(P).join(' L ')}`;
const cbez = (a: P2, c1: P2, c2: P2, b: P2, n = 14): P2[] => Array.from({length: n + 1}, (_, i) => {
  const u = i / n, v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0],
    v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]] as P2;
});
/** a ribbon along pts tapering from w0 to w1 with a round tip (tails, necks) */
const taper = (pts: P2[], w0: number, w1: number) => {
  const n = pts.length, L: P2[] = [], R: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  return `M ${P(L[0])} ${L.slice(1).map((p) => 'L ' + P(p)).join(' ')} A ${w1 / 2} ${w1 / 2} 0 0 1 ${P(R[n - 1])} ${R.slice(0, n - 1).reverse().map((p) => 'L ' + P(p)).join(' ')} Z`;
};
/** cyclic Catmull-Rom through 4 keys (gait cycles): ph in [0,1) */
const cr = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
const cyc = (keys: P2[][], ph: number): P2[] => {
  const f = ((((ph % 1) + 1) % 1) * keys.length), i = Math.floor(f), u = f - i, n = keys.length;
  const k0 = keys[(i + n - 1) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
  return k1.map((_, j) => [cr(k0[j][0], k1[j][0], k2[j][0], k3[j][0], u), cr(k0[j][1], k1[j][1], k2[j][1], k3[j][1], u)] as P2);
};
const blendPts = (a: P2[], b: P2[], u: number) => a.map((p, i) => lp2(p, b[i], u));
const lidPath = (ex: number, ey: number, rx: number, ry: number, h: number) => {
  const y = ey - ry + 2 * ry * h, w = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return `M ${(ex - w).toFixed(1)} ${y.toFixed(1)} A ${rx} ${ry} 0 ${h > 0.5 ? 1 : 0} 1 ${(ex + w).toFixed(1)} ${y.toFixed(1)} Z`;
};

// ---------- stickers ----------
const Txt: React.FC<{x: number; y: number; s: number; text: string; size?: number; rot?: number; fill?: string}> = ({x, y, s, text, size = 80, rot = 0, fill = '#FFFFFF'}) => s > 0.01 ? (
  <W><text x={0} y={0} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`} textAnchor="middle" dominantBaseline="middle"
    fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round"
    style={{paintOrder: 'stroke'}} letterSpacing={-1}>{text}</text></W>) : null;
const Card: React.FC<{text: string; top: number; color?: string; fg?: string; s?: number; rot?: number; size?: number; left?: number}> = ({text, top, color = '#fff', fg = INK, s = 1, rot = -3, size = 54, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: fg, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: size, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const CountBox: React.FC<{label: string; val: string; unit?: string; sub2?: string; col: string; s: number; top: number; left?: number; bump?: number}> = ({label, val, unit, sub2, col, s, top, left = 540, bump = 0}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${s * (1 + 0.1 * bump)})`, background: '#FFFDF6', border: `9px solid ${INK}`,
    borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '4px 36px 10px', textAlign: 'center', minWidth: 320, fontFamily: FONT, color: INK, whiteSpace: 'nowrap'}}>
    <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>{label}</div>
    <div style={{fontWeight: 900, fontSize: 112, lineHeight: 1, color: col}}>{val}{unit ? <span style={{fontSize: 46}}>{unit}</span> : null}</div>
    {sub2 ? <div style={{fontWeight: 900, fontSize: 34, lineHeight: 1.1}}>{sub2}</div> : null}
  </div>
) : null;
const Burst: React.FC<{x: number; y: number; u: number; r?: number; n?: number; color?: string; w?: number}> = ({x, y, u, r = 34, n = 8, color = INK, w = 6}) => u > 0 && u < 1 ? (
  <g>{Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4, r0 = r * (0.5 + 0.9 * u), r1 = r * (0.8 + 1.3 * u);
    return <path key={i} d={`M ${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L ${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)}`}
      stroke={color} strokeWidth={w * (1 - u)} strokeLinecap="round" />;
  })}</g>
) : null;
/** a soft grey puff (the cough) */
const Puff: React.FC<{x: number; y: number; u: number; s?: number}> = ({x, y, u, s = 1}) => u > 0 && u < 1 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    {[[0, 0, 13], [14, -8, 10], [16, 10, 9], [28, 2, 8]].map(([dx, dy, r], i) => <circle key={'o' + i} cx={dx * (0.6 + u) + 20 * u} cy={dy * (0.6 + u)} r={(r + 4) * Math.sin(Math.PI * u)} fill={INK} />)}
    {[[0, 0, 13], [14, -8, 10], [16, 10, 9], [28, 2, 8]].map(([dx, dy, r], i) => <circle key={'i' + i} cx={dx * (0.6 + u) + 20 * u} cy={dy * (0.6 + u)} r={r * Math.sin(Math.PI * u)} fill="#E4E0D8" />)}
  </g>
) : null;
/** a cartoon heart, centred, ~40 units across at s = 1 */
const HEART_D = 'M 0 16 C -30 -2 -26 -30 -7 -26 C -2 -25 0 -20 0 -17 C 0 -20 2 -25 7 -26 C 26 -30 30 -2 0 16 Z';

// ---------- the heart beat (the same beats as heart_up.wav, scripts/sfx_race.py) ----------
const BT: number[] = (BEATS as any).beats;
const beatPulse = (t: number) => { let v = 0; for (const b of BT) { if (b > t) break; const d = t - b; if (d < 0.5) v = Math.max(v, Math.exp(-d * 9)); } return v; };
const bpmAt = (t: number) => (t < BPM0 ? 30 : t < BPM1 ? 30 + 210 * eio((t - BPM0) / (BPM1 - BPM0)) : 240);

// ---------- the guy's head (videos/speed) ----------
type Mood = 'joy' | 'happy' | 'focus' | 'look' | 'worry' | 'shock' | 'oof' | 'smug' | 'strain' | 'cough' | 'tired';
const Head: React.FC<{t: number; mood: Mood; look: P2; uid: string}> = ({t, mood, look, uid}) => {
  const R = HEAD_R;
  const squeeze = mood === 'oof' || mood === 'strain' || mood === 'cough';
  const eye = (sd: number) => {
    const ex = sd * 24, ey = -12;
    if (mood === 'happy') return <path key={sd} d={`M ${ex - 12} ${ey + 4} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 4}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (squeeze) return <path key={sd} d={`M ${ex + 11 * sd} ${ey - 9} L ${ex - 8 * sd} ${ey} L ${ex + 11 * sd} ${ey + 9}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const big = mood === 'shock' ? 1.28 : 1;
    const rx = 12 * big, ry = 15 * big;
    const px = ex + look[0] * 4.5, py = ey + look[1] * 5;
    const pr = big > 1.2 ? 4.4 : 6.5;
    const lid = mood === 'smug' ? 0.46 : mood === 'focus' ? 0.32 : mood === 'tired' ? 0.42 : 0;
    return (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
        <circle cx={px} cy={py + lid * 6} r={pr} fill={INK} />
        <circle cx={px - 1.5} cy={py - 2 + lid * 6} r={2} fill="#fff" />
        {lid ? <path d={lidPath(ex, ey, rx + 0.5, ry + 0.5, lid)} fill={FACE_C} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      </g>
    );
  };
  const brow = (sd: number) => {
    let d = '';
    if (mood === 'joy' || mood === 'happy') d = `M ${sd * 12} -44 Q ${sd * 24} -52 ${sd * 37} -46`;
    else if (mood === 'shock') d = `M ${sd * 12} -52 L ${sd * 37} -58`;
    else if (mood === 'focus' || mood === 'strain') d = `M ${sd * 10} -33 L ${sd * 37} -43`;
    else if (mood === 'worry' || mood === 'tired' || mood === 'cough') d = `M ${sd * 12} -43 L ${sd * 36} -34`;
    else if (mood === 'smug') d = sd > 0 ? `M 12 -46 Q 24 -54 37 -48` : `M -12 -36 L -36 -36`;
    else if (mood === 'oof') d = `M ${sd * 10} -38 L ${sd * 36} -30`;
    else if (mood === 'look') d = `M ${sd * 12} -45 Q ${sd * 24} -50 ${sd * 36} -45`;
    return d ? <path key={'b' + sd} d={d} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /> : null;
  };
  let mouth: React.ReactNode = null;
  if (mood === 'joy') mouth = <g><path d="M -30 -4 Q 0 -9 30 -4 Q 26 30 0 33 Q -26 30 -30 -4 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={22} rx={13} ry={7} fill="#E4677A" /><path d="M -25 -3 Q 0 -7 25 -3 L 23 4 Q 0 1 -23 4 Z" fill="#fff" /></g>;
  else if (mood === 'happy') mouth = <g><path d="M -22 2 Q 0 26 22 2 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={13} rx={9} ry={4} fill="#E4677A" /></g>;
  else if (mood === 'focus') mouth = <path d="M -15 9 Q 0 5 15 9" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (mood === 'look') mouth = <ellipse cx={0} cy={10} rx={8} ry={7} fill="#5A2328" stroke={INK} strokeWidth={4.5} />;
  else if (mood === 'worry') mouth = <path d="M -18 10 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  else if (mood === 'shock') mouth = <ellipse cx={0} cy={9} rx={14} ry={18} fill="#5A2328" stroke={INK} strokeWidth={4.5} />;
  else if (mood === 'oof' || mood === 'cough') mouth = <g><path d="M -26 -2 Q 0 -10 26 -2 Q 22 28 0 30 Q -22 28 -26 -2 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -21 0 Q 0 -6 21 0 L 19 6 Q 0 2 -19 6 Z" fill="#fff" /></g>;
  else if (mood === 'strain') mouth = <g>
    <rect x={-26} y={-2} width={52} height={20} rx={7} fill="#fff" stroke={INK} strokeWidth={5} />
    <path d="M -26 8 H 26 M -13 -2 V 18 M 0 -2 V 18 M 13 -2 V 18" stroke={INK} strokeWidth={3} /></g>;
  else if (mood === 'tired') mouth = <ellipse cx={0} cy={10} rx={11} ry={8 + 4 * Math.abs(Math.sin(t * 7))} fill="#5A2328" stroke={INK} strokeWidth={4.5} />;
  else if (mood === 'smug') mouth = <path d="M -16 9 Q 4 19 21 3" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  return (
    <g>
      <circle r={R + 1} fill={`url(#sFace${uid})`} stroke={INK} strokeWidth={6.5} />
      {mood === 'strain' || mood === 'cough' ? <g opacity={0.55}><ellipse cx={-36} cy={14} rx={12} ry={7} fill="#F2A3A3" /><ellipse cx={36} cy={14} rx={12} ry={7} fill="#F2A3A3" /></g> : null}
      {eye(-1)}{eye(1)}{brow(-1)}{brow(1)}
      <g transform="translate(0 28)">{mouth}</g>
    </g>
  );
};

// ---------- arms (shoulders at +-38, -94 in the hip frame) ----------
type ArmP = {e: P2; h: P2};
type ArmsP = {l: ArmP; r: ArmP};
const mir = (a: ArmP): ArmP => ({e: [-a.e[0], a.e[1]], h: [-a.h[0], a.h[1]]});
const sym = (r: ArmP): ArmsP => ({l: mir(r), r});
const bArm = (a: ArmP, b: ArmP, u: number): ArmP => ({e: lp2(a.e, b.e, u), h: lp2(a.h, b.h, u)});
const blendArms = (a: ArmsP, b: ArmsP, u: number): ArmsP => ({l: bArm(a.l, b.l, u), r: bArm(a.r, b.r, u)});
const A_BACK: ArmP = {e: [50, -50], h: [40, -12]}, A_FWD: ArmP = {e: [76, -82], h: [100, -124]};
const runArms = (ph: number): ArmsP => {
  const s = Math.sin(2 * Math.PI * ph);
  return {r: bArm(A_BACK, A_FWD, 0.5 + 0.5 * s), l: mir(bArm(A_BACK, A_FWD, 0.5 - 0.5 * s))};
};
const ARM = {
  down: sym({e: [52, -56], h: [56, -20]}),
  limp: sym({e: [62, -44], h: [80, -10]}),
  up: sym({e: [72, -150], h: [80, -214]}),
  chest: {l: mir(A_BACK), r: {e: [64, -40], h: [12, -78]} as ArmP},         // a hand pressed on his chest
  strain: {l: mir({e: [56, -60], h: [70, -30]}), r: {e: [80, -96], h: [128, -112]} as ArmP},   // lunging for the line
  ride: {l: mir({e: [56, -44], h: [52, -4]}), r: {e: [86, -150], h: [104, -228]} as ArmP},     // one hand resting, one waving
};
const Arm: React.FC<{a: ArmP; sd: number}> = ({a, sd}) => {
  const S: P2 = [sd * 38, -94];
  const C: P2 = [2 * a.e[0] - (S[0] + a.h[0]) / 2, 2 * a.e[1] - (S[1] + a.h[1]) / 2];
  const d = `M ${P(S)} Q ${P(C)} ${P(a.h)}`;
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={29} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#FFFFFF" strokeWidth={18} fill="none" strokeLinecap="round" />
      <circle cx={a.h[0]} cy={a.h[1]} r={13} fill="#FFFFFF" stroke={INK} strokeWidth={5.5} />
    </g>
  );
};

// ---------- his horse legs in profile: hip -> stifle -> hock -> hoof, a 4-key cycle (contact, stance, push, swing) ----------
const HIP = 130;
const GKEYS: P2[][] = [[[0, 0], [30, 32], [12, 82], [56, 130]], [[0, 0], [24, 36], [-14, 84], [6, 130]], [[0, 0], [6, 38], [-38, 82], [-74, 126]], [[0, 0], [42, 14], [-2, 60], [38, 96]]];
const G_STAND: P2[] = [[0, 0], [24, 36], [-10, 84], [4, 130]];
const G_SIT: P2[] = [[0, 0], [46, 30], [26, 82], [50, 124]];
const G_TUCK: P2[] = [[0, 0], [50, 8], [14, 52], [48, 82]];
const LEG_OFF = 0.14;                                         // the two legs land a beat apart, like a horse's hind pair
const gLeg = (ph: number, stand: number, sit: number, tuck: number): P2[] => {
  let p = cyc(GKEYS, ph);
  if (stand > 0) p = blendPts(p, G_STAND, stand);
  if (tuck > 0) p = blendPts(p, G_TUCK, tuck);
  if (sit > 0) p = blendPts(p, G_SIT, sit);
  return p;
};
const GLeg: React.FC<{p: P2[]; back?: boolean}> = ({p, back}) => {
  const c = back ? COAT_G2 : COAT_G;
  const segs: [P2, P2, number][] = [[p[0], p[1], 40], [p[1], p[2], 25], [p[2], p[3], 19]];
  const m01 = lp2(p[0], p[1], 0.5), a01 = ang(p[0], p[1]), l01 = dist(p[0], p[1]);
  const s0 = lp2(p[2], p[3], 0.4), aH = ang(p[2], p[3]);
  return (
    <g>
      <ellipse cx={m01[0]} cy={m01[1]} rx={l01 / 2 + 24} ry={31} transform={`rotate(${a01.toFixed(1)} ${P(m01)})`} fill={INK} />
      {segs.map(([a, b, w], i) => <path key={'o' + i} d={`M ${P(a)} L ${P(b)}`} stroke={INK} strokeWidth={w + 11} strokeLinecap="round" />)}
      <ellipse cx={m01[0]} cy={m01[1]} rx={l01 / 2 + 18.5} ry={25.5} transform={`rotate(${a01.toFixed(1)} ${P(m01)})`} fill={c} />
      {segs.map(([a, b, w], i) => <path key={'f' + i} d={`M ${P(a)} L ${P(b)}`} stroke={c} strokeWidth={w} strokeLinecap="round" />)}
      <path d={`M ${P(s0)} L ${P(p[3])}`} stroke={back ? '#E9E3D8' : WHITE} strokeWidth={19} strokeLinecap="round" />
      {back ? null : <path d={`M ${P(lp2(p[0], p[1], 0.2))} L ${P(lp2(p[0], p[1], 0.75))}`} transform="translate(-6 -9)" stroke="#E6A56A" strokeWidth={7} strokeLinecap="round" opacity={0.9} />}
      <g transform={`translate(${P(p[3])}) rotate(${(aH - 90).toFixed(1)})`}>
        <path d="M -13 -18 L 13 -18 L 17 6 L -17 6 Z" fill={HOOF} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -8 -12 L -6 1" stroke="#77706B" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** his flaxen horse tail, from the back of his hips */
const GTail: React.FC<{t: number; sw: number; hang: number}> = ({t, sw, hang}) => {
  const s = 12 * Math.sin(t * 9) * sw;
  const run = cbez([-38, -4], [-92, -16 + s], [-132, 6 + s], [-174, -6 + s * 1.6]);
  const down = cbez([-36, 0], [-62, 30], [-70, 80], [-60, 116]);
  const pts = run.map((p, i) => lp2(p, down[i], hang));
  return <g>
    <path d={taper(pts, 30, 12)} fill={TAIL_G} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0.3, 0.55, 0.8].map((u, i) => { const a = pts[Math.round(u * 5)], b = pts[Math.min(pts.length - 1, Math.round(u * 5) + 7)];
      return <path key={i} d={`M ${P(a)} L ${P(b)}`} transform={`translate(0 ${(i - 1) * 6})`} stroke={TAIL_G2} strokeWidth={4} strokeLinecap="round" />; })}
  </g>;
};
const TORSO_D = 'M -28 -124 C -42 -118 -47 -106 -47 -90 L -46 -16 Q -46 12 -20 13 L 20 13 Q 46 12 46 -16 L 47 -90 C 47 -106 42 -118 28 -124 Z';
/** his chest as an X-ray: two pink lungs behind the ribs; spots of blood burst open in them (pops: three 0..1 scales) */
const SPOTS: [number, number, number, number][] = [[-22, -82, 10, 0], [24, -66, 11, 0], [-26, -56, 8, 1], [20, -94, 8, 1], [-14, -98, 7, 2], [28, -46, 8, 2], [-30, -70, 6, 1], [12, -78, 6, 2]];
const ChestXray: React.FC<{xr: number; pops: number[]}> = ({xr, pops}) => xr < 0.01 ? null : (
  <g opacity={xr}>
    <path d={TORSO_D} fill={XR_BG} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
    <path d="M -6 -108 C -30 -112 -42 -84 -41 -46 C -40 -24 -20 -22 -8 -32 Z" fill={LUNG} stroke={XR_LINE} strokeWidth={3} />
    <path d="M 6 -108 C 30 -112 42 -84 41 -46 C 40 -24 20 -22 8 -32 Z" fill={LUNG} stroke={XR_LINE} strokeWidth={3} />
    {SPOTS.map(([x, y, r, g], i) => { const s = pops[g] ?? 0; if (s < 0.01) return null;
      return <g key={i}><circle cx={x} cy={y} r={r * s * 1.25} fill={BLOOD} opacity={0.55} /><circle cx={x} cy={y} r={r * s} fill={BLOOD} /></g>; })}
    {[-104, -88, -72, -56, -40].map((y, i) => <path key={i} d={`M -42 ${y + 9} Q 0 ${y - 9} 42 ${y + 9}`} stroke={XR_LINE} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.9} />)}
    <path d="M 0 -118 V 8" stroke={XR_LINE} strokeWidth={7} strokeDasharray="9 5" opacity={0.95} />
  </g>
);

type GS = {x: number; y: number; ph: number; arms: ArmsP; mood: Mood; look: P2; rot: number; sx: number; sy: number;
  stand: number; sit: number; tuck: number; xray: number; pops: number[]; sweat: number; tail: number; hang: number; hide?: boolean};
const GuyR: React.FC<{t: number; g: GS; uid: string}> = ({t, g, uid}) => {
  if (g.hide) return null;
  const near = gLeg(g.ph, g.stand, g.sit, g.tuck), far = gLeg(g.ph + LEG_OFF + (g.stand > 0.5 ? 0 : 0), g.stand, g.sit, g.tuck);
  return (
    <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.sx.toFixed(4)} ${g.sy.toFixed(4)})`}>
      <GTail t={t} sw={g.tail} hang={g.hang} />
      <g transform="translate(-8 -4)"><GLeg p={far} back /></g>
      <path d={TORSO_D} fill="#fff" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <ChestXray xr={g.xray} pops={g.pops} />
      <ellipse cx={0} cy={6} rx={54} ry={33} fill={COAT_G} stroke={INK} strokeWidth={6.5} />
      <path d="M -34 -6 q 10 8 22 2 M 8 -8 q 12 8 24 0" stroke={COAT_G2} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform="translate(7 2)"><GLeg p={near} /></g>
      <Arm a={g.arms.l} sd={-1} /><Arm a={g.arms.r} sd={1} />
      <g transform="translate(0 -177)"><Head t={t} mood={g.mood} look={g.look} uid={uid} />
        {g.sweat > 0.01 ? [0, 1].map((i) => { const ph = (t * 1.1 + i * 0.5) % 1;
          return <Sweat key={i} x={(i ? 1 : -1) * 70} y={-40 + ph * 40} s={0.55 * g.sweat * (ph < 0.15 ? ph / 0.15 : ph > 0.85 ? (1 - ph) / 0.15 : 1)} raw />; }) : null}
      </g>
    </g></W>
  );
};

// ---------- the racehorse: side view facing right, origin on the ground under its middle (~690 long, head top ~-425) ----------
type HMood = 'smug' | 'grin' | 'shock' | 'annoyed' | 'sheepish' | 'calm';
type HS = {ph: number; gait: number; mood: HMood; look: P2; xray: number; pulse: number; bleed: number; sweat: number; num: string; dip: number; coat: Coat; xs?: number; reach?: number};
const BODY_C: P2 = [-35, -205];
const hBody = (ph: number, gait: number) => ({bob: gait * -11 * Math.cos(2 * Math.PI * (ph - 0.1)), pitch: gait * 4 * Math.sin(2 * Math.PI * ph + 0.8)});
const bodyPt = (p: P2, b: {bob: number; pitch: number}, dip = 0): P2 => {
  const r = rotP([p[0] - BODY_C[0], p[1] - BODY_C[1]], b.pitch);
  return [BODY_C[0] + r[0], BODY_C[1] + r[1] + b.bob + dip];
};
const FJ: P2 = [100, -178], HJ: P2 = [-150, -192], SADDLE: P2 = [-30, -276];
// fore leg: shoulder -> knee -> fetlock -> hoof; hind leg: hip -> stifle -> hock -> hoof (keys: reach, stance, push, swing)
const FK: P2[][] = [[[0, 0], [50, 70], [92, 126], [112, 170]], [[0, 0], [8, 84], [2, 146], [8, 178]], [[0, 0], [-34, 80], [-86, 128], [-112, 168]], [[0, 0], [40, 62], [12, 100], [4, 126]]];
const HK: P2[][] = [[[0, 0], [62, 60], [54, 124], [104, 184]], [[0, 0], [36, 78], [-8, 140], [8, 192]], [[0, 0], [4, 84], [-62, 132], [-112, 182]], [[0, 0], [54, 52], [12, 98], [42, 132]]];
const F_STAND: P2[] = [[0, 0], [6, 84], [2, 146], [6, 178]], H_STAND: P2[] = [[0, 0], [34, 78], [-6, 140], [6, 192]];
const OFFS = {hf: 0, hn: 0.1, ff: 0.38, fn: 0.48};
const hLeg = (front: boolean, ph: number, gait: number): P2[] => {
  const p = cyc(front ? FK : HK, ph);
  return gait < 1 ? blendPts(front ? F_STAND : H_STAND, p, gait) : p;
};
const HLeg: React.FC<{p: P2[]; c: string; pt: string; front: boolean}> = ({p, c, pt, front}) => {
  const segs: [P2, P2, number, string][] = [[p[0], p[1], front ? 34 : 40, c], [p[1], p[2], 22, pt], [p[2], p[3], 18, pt]];
  const aH = ang(p[2], p[3]), fl = lp2(p[2], p[3], 0.18);
  return (
    <g>
      {segs.map(([a, b, w], i) => <path key={'o' + i} d={`M ${P(a)} L ${P(b)}`} stroke={INK} strokeWidth={w + 11} strokeLinecap="round" />)}
      {segs.map(([a, b, w, col], i) => <path key={'f' + i} d={`M ${P(a)} L ${P(b)}`} stroke={col} strokeWidth={w} strokeLinecap="round" />)}
      <ellipse cx={fl[0] - 6} cy={fl[1] + 4} rx={13} ry={9} fill={pt} stroke={INK} strokeWidth={4} />
      <g transform={`translate(${P(p[3])}) rotate(${(aH - 90).toFixed(1)})`}>
        <path d="M -14 -16 L 14 -16 L 18 8 L -18 8 Z" fill={HOOF} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};
/** the horse's chest as an X-ray: ribs, pink lungs, a cartoon heart that thumps with each beat, blood spots (bleed 0..1) */
const H_SPOTS: P2[] = [[-46, -28], [4, -34], [-70, -8], [-18, -16], [30, -20], [-36, 6], [12, 2], [-60, -32], [44, -38], [-8, 12]];
const HorseXray: React.FC<{xr: number; pulse: number; bleed: number; uid: string; xs?: number}> = ({xr, pulse: pz, bleed, uid, xs = 1}) => xr < 0.01 ? null : (
  <g opacity={Math.min(1, xr * 1.4)} transform={`translate(52 -200) scale(${((0.6 + 0.4 * eout(xr)) * xs).toFixed(3)})`}>
    <defs><clipPath id={`hx${uid}`}><ellipse cx={0} cy={0} rx={100} ry={62} /></clipPath></defs>
    <ellipse cx={0} cy={0} rx={100} ry={62} fill={XR_BG} />
    <g clipPath={`url(#hx${uid})`}>
      <path d="M -92 -26 C -86 -62 -6 -70 70 -46 C 80 -24 74 10 58 28 C 14 38 -46 36 -86 20 C -100 6 -100 -10 -92 -26 Z" fill={LUNG2} stroke={XR_LINE} strokeWidth={4} />
      <path d="M -70 -34 C -50 -52 0 -56 40 -44" stroke={LUNG} strokeWidth={10} fill="none" strokeLinecap="round" />
      {H_SPOTS.map(([x, y], i) => { const s = clamp(bleed * H_SPOTS.length - i); if (s < 0.01) return null;
        return <g key={i}><circle cx={x} cy={y} r={14 * s} fill={BLOOD} opacity={0.5} /><circle cx={x} cy={y} r={10 * s} fill={BLOOD} /></g>; })}
      {[-76, -46, -16, 14, 44].map((x, i) => <path key={i} d={`M ${x - 4} -64 Q ${x + 16} 0 ${x - 4} 64`} stroke={XR_LINE} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />)}
      <path d="M -116 -52 Q 4 -70 114 -46" stroke={XR_LINE} strokeWidth={8} fill="none" strokeDasharray="12 6" opacity={0.9} />
      <g transform={`translate(50 20) scale(${(1.3 * (1 + 0.24 * pz)).toFixed(3)})`}>
        <path d={HEART_D} fill={BLOOD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -14 -16 Q -18 -8 -14 -2" stroke="#FF8C8C" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </g>
    <ellipse cx={0} cy={0} rx={100} ry={62} fill="none" stroke={INK} strokeWidth={8} />
  </g>
);
const Horse: React.FC<{t: number; h: HS; uid: string}> = ({t, h, uid}) => {
  const {coat: k} = h;
  const b = hBody(h.ph, h.gait);
  const J = (p: P2) => bodyPt(p, b, h.dip);
  const legs = {hf: add(J(HJ), [10, -4]), hn: J(HJ), ff: add(J(FJ), [10, -4]), fn: J(FJ)};
  const lp = (key: keyof typeof OFFS, front: boolean) => hLeg(front, h.ph + OFFS[key], h.gait).map((q) => add(q, legs[key]));
  const sw = Math.sin(2 * Math.PI * h.ph * 1) * 16 * h.gait + Math.sin(t * 2.2) * 6 * (1 - h.gait);
  const tailRun = cbez([-206, -252], [-280, -268 + sw], [-330, -214 + sw], [-374, -232 + sw * 1.4]);
  const tailHang = cbez([-208, -248], [-236, -206 + sw * 0.3], [-246, -150], [-236, -112 + sw * 0.4]);
  const tail = tailRun.map((p, i) => lp2(tailHang[i], p, h.gait));
  const rc = h.reach ?? 0;
  const nod = h.gait * 6 * Math.sin(2 * Math.PI * (h.ph + 0.15)) + (h.mood === 'shock' ? -6 : 0) + 20 * rc;
  const neck = cbez([66, -226], [96, -292 - 10 * rc], [132, -346 - 34 * rc], [172, -354 - 40 * rc]);
  const m = h.mood;
  const lid = m === 'smug' ? 0.44 : m === 'annoyed' ? 0.36 : m === 'sheepish' ? 0.2 : 0;
  const eyeR = m === 'shock' ? 1.3 : 1;
  const bodyT = `translate(0 ${(b.bob + h.dip).toFixed(1)}) rotate(${b.pitch.toFixed(2)} ${P(BODY_C)})`;
  const mane = neck.slice(1).map((q, i) => { const fl = 6 * Math.sin(t * 14 + i * 1.3) * (0.4 + h.gait); return [q[0] - 10 + fl * 0.5, q[1] - 30 - fl] as P2; });
  return (
    <g>
      {/* far legs */}
      <HLeg p={lp('hf', false)} c={k.c2} pt={k.pt} front={false} />
      <HLeg p={lp('ff', true)} c={k.c2} pt={k.pt} front />
      <g transform={bodyT}>
        {/* tail */}
        <path d={taper(tail, 40, 16)} fill={k.mane} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
        {/* body: rump, barrel, chest */}
        <ellipse cx={-148} cy={-222} rx={76} ry={68} fill={INK} />
        <ellipse cx={-35} cy={-205} rx={168} ry={70} fill={INK} />
        <ellipse cx={98} cy={-206} rx={68} ry={72} fill={INK} />
        <path d={taper(neck, 102, 64)} fill={INK} />
        <ellipse cx={-148} cy={-222} rx={70} ry={62} fill={k.c} />
        <ellipse cx={-35} cy={-205} rx={162} ry={64} fill={k.c} />
        <ellipse cx={98} cy={-206} rx={62} ry={66} fill={k.c} />
        <path d={taper(neck, 90, 52)} fill={k.c} />
        <path d="M -150 -262 Q -60 -276 40 -262" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M -190 -186 Q -150 -164 -110 -176 M 50 -170 Q 92 -150 130 -172" stroke={k.c2} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* saddle cloth with the number, the saddle and its girth */}
        <path d="M -96 -268 L 34 -268 L 30 -206 Q -32 -196 -92 -206 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <text x={-30} y={-226} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={INK}>{h.num}</text>
        <path d="M -70 -282 Q -30 -268 10 -282 L 6 -264 Q -30 -256 -66 -264 Z" fill="#8A5A34" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 12 -210 L 22 -150" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M 12 -210 L 22 -150" stroke="#8A5A34" strokeWidth={6} strokeLinecap="round" />
        <HorseXray xr={h.xray} pulse={h.pulse} bleed={h.bleed} uid={uid} xs={h.xs ?? 1} />
        {/* mane along the neck */}
        {mane.map((q, i) => <ellipse key={'mo' + i} cx={q[0]} cy={q[1] + 10} rx={20} ry={13} transform={`rotate(-40 ${P(q)})`} fill={INK} />)}
        {mane.map((q, i) => <ellipse key={'mf' + i} cx={q[0]} cy={q[1] + 10} rx={15} ry={8.5} transform={`rotate(-40 ${P(q)})`} fill={k.mane} />)}
        {/* head: origin at the throat latch, a long face pointing down-forward */}
        <g transform={`translate(176 ${(-356 - 40 * rc).toFixed(1)}) rotate(${nod.toFixed(2)})`}>
          <path d="M -6 -40 L 4 -78 L 18 -42 Z M 14 -40 L 30 -76 L 36 -38 Z" fill={k.c} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          <path d="M 2 -48 L 6 -66 L 13 -48 Z M 21 -46 L 28 -64 L 31 -46 Z" fill={k.c2} />
          <circle cx={10} cy={4} r={46} fill={INK} />
          <path d="M -8 -32 Q 60 -36 124 30 L 112 72 Q 60 70 10 40 Z" fill={INK} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
          <ellipse cx={108} cy={50} rx={36} ry={33} fill={INK} />
          <circle cx={10} cy={4} r={40} fill={k.c} />
          <path d="M -8 -32 Q 60 -36 124 30 L 112 72 Q 60 70 10 40 Z" fill={k.c} />
          <ellipse cx={108} cy={50} rx={30} ry={27} fill={k.muz} />
          {k.blaze ? <path d="M 26 -30 Q 70 -24 112 26 L 102 32 Q 64 -6 22 -16 Z" fill={WHITE} /> : null}
          <ellipse cx={118} cy={40} rx={7} ry={5} transform="rotate(30 118 40)" fill={INK} />
          {/* forelock */}
          <path d="M 4 -44 Q 24 -40 30 -16 Q 18 -24 10 -18 Q 8 -30 4 -44 Z" fill={k.mane} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {/* eye */}
          <ellipse cx={30} cy={-6} rx={13 * eyeR} ry={15 * eyeR} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
          <circle cx={30 + h.look[0] * 4} cy={-6 + h.look[1] * 4 + lid * 6} r={m === 'shock' ? 4.5 : 6.5} fill={INK} />
          <circle cx={28 + h.look[0] * 4} cy={-9 + h.look[1] * 4 + lid * 6} r={2.2} fill="#FFFFFF" />
          {lid ? <path d={lidPath(30, -6, 13.5, 15.5, lid)} fill={k.c} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
          {m === 'smug' || m === 'sheepish' || m === 'calm' ? <path d="M 20 -22 l -5 -7 M 29 -24 l 0 -8 M 38 -22 l 5 -6" stroke={INK} strokeWidth={3.5} strokeLinecap="round" /> : null}
          {m === 'annoyed' ? <path d="M 14 -30 L 44 -20" stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
          {m === 'shock' ? <path d="M 16 -34 Q 30 -42 44 -32" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
          {m === 'sheepish' ? <path d="M 14 -26 L 42 -32" stroke={INK} strokeWidth={5} strokeLinecap="round" /> : null}
          {/* mouth */}
          {m === 'grin' ? <g><path d="M 76 60 Q 104 76 132 58 L 128 72 Q 102 86 80 72 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 92 62 V 78 M 106 64 V 80 M 119 62 V 76" stroke={INK} strokeWidth={3} /></g>
            : m === 'shock' ? <ellipse cx={110} cy={70} rx={12} ry={10} fill="#5A2328" stroke={INK} strokeWidth={4} />
            : m === 'annoyed' ? <path d="M 84 66 L 128 64" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            : m === 'sheepish' ? <path d="M 84 64 q 10 -6 20 0 t 20 0" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
            : <path d="M 82 62 Q 106 74 130 58" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
          {h.sweat > 0.01 ? <Sweat x={-26} y={-30 + ((t * 1.2) % 1) * 30} s={0.6 * h.sweat} raw /> : null}
        </g>
      </g>
      {/* near legs */}
      <HLeg p={lp('hn', false)} c={k.c} pt={k.pt} front={false} />
      <HLeg p={lp('fn', true)} c={k.c} pt={k.pt} front />
    </g>
  );
};
/** where the saddle is (world, relative to the horse's origin) - he sits there in the ending */
const saddleAt = (ph: number, gait: number, dip: number): {p: P2; pitch: number} => { const b = hBody(ph, gait); return {p: bodyPt(SADDLE, b, dip), pitch: b.pitch}; };
const muzzleAt = (ph: number, gait: number, rc = 0): P2 => {
  const b = hBody(ph, gait), nod = gait * 6 * Math.sin(2 * Math.PI * (ph + 0.15)) + 20 * rc;
  return bodyPt(add([176, -356 - 40 * rc], rotP([138, 42], nod)), b);
};
const headOriginAt = (ph: number, gait: number, rc = 0): P2 => bodyPt([176, -356 - 40 * rc], hBody(ph, gait));

// ---------- the racetrack: four depth bands, drawn only where the camera can see ----------
type Cam3 = {x: number; y: number; z: number};
const vis = (cam: Cam3, z: number): [number, number] => { const k = 1000 / (z - cam.z); return [cam.x - 700 / k, cam.x + 700 / k]; };
const each = (r: [number, number], step: number, f: (x: number, i: number) => React.ReactNode) => {
  const out: React.ReactNode[] = [];
  for (let i = Math.floor(r[0] / step); i <= Math.ceil(r[1] / step); i++) out.push(f(i * step, i));
  return out;
};
const CROWD = ['#E2453C', '#3E8EDE', '#FFD43B', '#2FA36C', '#F2F0EA', '#9B59B6'];
/** the grandstand across the track: a roof, rows of crowd, flags (one 1000-wide module) */
const StandModule: React.FC<{seed: number; cheer: number; t: number}> = ({seed, cheer, t}) => {
  const rows = [-150, -210, -270, -330, -390];
  return (
    <g>
      <rect x={-500} y={-470} width={1000} height={470} fill={STAND2} stroke={INK} strokeWidth={6} />
      <rect x={-500} y={-120} width={1000} height={120} fill={STAND} stroke={INK} strokeWidth={6} />
      {rows.map((ry, j) => {
        const paths: string[][] = CROWD.map(() => []);
        for (let i = 0; i < 24; i++) {
          const x = -480 + i * 41 + (j % 2) * 20, c = Math.floor(rnd(seed * 31 + j * 7 + i) * CROWD.length);
          const jump = cheer * 10 * Math.max(0, Math.sin(t * 9 + i * 1.7 + j));
          paths[c].push(`M ${x - 13} ${ry + 2 - jump} a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0`);
        }
        return <g key={j}>{paths.map((d, c) => d.length ? <path key={c} d={d.join(' ')} fill={CROWD[c]} stroke={INK} strokeWidth={4} /> : null)}</g>;
      })}
      <path d="M -530 -470 L 530 -470 L 500 -540 L -500 -540 Z" fill={ROOF} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -500 -505 H 500" stroke={ROOF2} strokeWidth={8} />
      {[-470, 0, 470].map((x) => <rect key={x} x={x - 9} y={-470} width={18} height={350} fill={STAND} stroke={INK} strokeWidth={5} />)}
      {[-300, 300].map((x, i) => <g key={'f' + i}><path d={`M ${x} -540 V -620`} stroke={INK} strokeWidth={5} />
        <path d={`M ${x} -620 L ${x + 52} ${-606 + 4 * Math.sin(t * 6 + i)} L ${x} -592 Z`} fill={i ? GOLD : RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>)}
    </g>
  );
};
const Stand: React.FC<{cam: Cam3; t: number; cheer: number}> = ({cam, t, cheer}) => {
  const r = vis(cam, 2600);
  return (
    <g>
      <rect x={r[0] - 400} y={0} width={r[1] - r[0] + 800} height={3000} fill={TURF} />
      {each([r[0] - 600, r[1] + 600], 1100, (x, i) => <g key={i} transform={`translate(${x} 0)`}><StandModule seed={i} cheer={cheer} t={t} /></g>)}
      <path d={`M ${r[0] - 400} 0 H ${r[1] + 400}`} stroke={INK} strokeWidth={6} />
      {each(r, 260, (x, i) => <path key={'g' + i} d={`M ${x + 80 * rnd(i)} 40 q 8 -16 16 0 q 8 -14 16 0`} stroke={TURF2} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
  );
};
const RailRow: React.FC<{r: [number, number]; top: number; h: number; step: number; bar: number}> = ({r, top, h, step, bar}) => (
  <g>
    {each(r, step, (x, i) => <rect key={'p' + i} x={x - bar * 0.45} y={top} width={bar * 0.9} height={h} fill={WHITE} stroke={INK} strokeWidth={5} />)}
    <rect x={r[0] - 400} y={top - bar * 0.5} width={r[1] - r[0] + 800} height={bar} fill={WHITE} stroke={INK} strokeWidth={6} />
    <rect x={r[0] - 400} y={top + h * 0.45} width={r[1] - r[0] + 800} height={bar * 0.6} fill={WHITE} stroke={INK} strokeWidth={5} />
  </g>
);
const FarRail: React.FC<{cam: Cam3}> = ({cam}) => {
  const r = vis(cam, 1350);
  return <g>
    <rect x={r[0] - 400} y={0} width={r[1] - r[0] + 800} height={3000} fill={DIRT} />
    <path d={`M ${r[0] - 400} 0 H ${r[1] + 400}`} stroke={INK} strokeWidth={6} />
    <RailRow r={r} top={-84} h={84} step={170} bar={14} />
  </g>;
};
const Track: React.FC<{cam: Cam3}> = ({cam}) => {
  const r = vis(cam, 1000);
  return <g>
    <rect x={r[0] - 400} y={0} width={r[1] - r[0] + 800} height={3000} fill={DIRT} />
    <path d={`M ${r[0] - 400} 0 H ${r[1] + 400}`} stroke={INK} strokeWidth={7} />
    {each(r, 150, (x, i) => <path key={'h' + i} d={`M ${x + 70 * rnd(i * 2.2) - 12} ${26 + 150 * rnd(i * 3.1)} q 12 -12 24 0`} stroke={DIRT2} strokeWidth={6} fill="none" strokeLinecap="round" />)}
    {each(r, 210, (x, i) => <ellipse key={'p' + i} cx={x + 120 * rnd(i * 5.1)} cy={60 + 260 * rnd(i * 1.7)} rx={8 + 6 * rnd(i)} ry={5} fill={DIRT2} />)}
  </g>;
};
const NearRail: React.FC<{cam: Cam3; finX: number}> = ({cam, finX}) => {
  const r = vis(cam, 900);
  return <g>
    <RailRow r={r} top={6} h={150} step={260} bar={20} />
    {finX > r[0] - 200 && finX < r[1] + 200 ? <g transform={`translate(${finX} 0)`}>
      <rect x={-14} y={-560} width={28} height={720} fill={WHITE} stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-14} y={-560 + i * 120} width={28} height={60} fill={RED} stroke={INK} strokeWidth={5} />)}
      <circle cx={0} cy={-610} r={66} fill={GOLD} stroke={INK} strokeWidth={7} />
      <text x={0} y={-608} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK}>FINISH</text>
    </g> : null}
  </g>;
};
/** clods of dirt kicked up behind the hooves: events = [time, world x] of each push-off */
const Clods: React.FC<{t: number; ev: [number, number][]}> = ({t, ev}) => {
  const ps = ev.filter(([f]) => f <= t && t - f < 0.5).flatMap(([f, x], j) => {
    const u = t - f;
    return [0, 1, 2].map((i) => ({cx: x - (140 + 120 * rnd(j * 3 + i + f)) * u, cy: -(320 + 160 * rnd(j * 5 + i)) * u + 1100 * u * u - 6, r: 7 + 5 * rnd(j + i * 2)}));
  }).filter((q) => q.cy < 8);
  if (!ps.length) return null;
  return <W>{ps.map((q, i) => <circle key={i} cx={q.cx} cy={q.cy} r={q.r} fill={DIRT2} stroke={INK} strokeWidth={4} />)}</W>;
};

// ---------- motion ----------
const V = 1300, FG = 3.4, FH = 2.75;                           // gallop speed (world units a second), strides a second (him, horse)
const Xg = (t: number) => V * t;                               // S1-S3: both at full gallop
const phG = (t: number) => 0.1 + FG * t;
const phH = (t: number) => 0.3 + FH * t;
const dxH = (t: number) => {                                   // the horse's place relative to him
  if (t < S3) return 10;
  return lerp(lerp(10, 70, eio(seg(t, S3, 3.9))), -127, eio(seg(t, 4.3, 5.34)));
};
// S4-S5: the horse canters on a new stretch
const X4 = 40000, V4 = 640, F4 = 2.0;
const xH4 = (t: number) => X4 + V4 * (t - S4);
const phH4 = (t: number) => 0.2 + F4 * (t - S4);
// S6: the field
const X6 = 80000, V6 = 1250;
const FIELD_POS = [{dx: 0, z: 1000, off: 0}, {dx: -330, z: 1080, off: 0.31}, {dx: 260, z: 1150, off: 0.62}, {dx: -120, z: 1230, off: 0.17}, {dx: 420, z: 1300, off: 0.83}];
const xF = (t: number, i: number) => X6 + V6 * (t - S6) + FIELD_POS[i].dx + 26 * Math.sin((t - S6) * 2.1 + i * 1.9);
// S7: after the race - he hops on, the horse gallops off (speed and stride integrated at 240 steps a second)
const X7 = 120000, GX7 = X7 - 150;
const DT = 1 / 240, N7 = Math.ceil((DURATION - S7 + 0.5) / DT);
const X7T = new Float64Array(N7 + 2), P7T = new Float64Array(N7 + 2);
const v7 = (t: number) => (t < GO ? 0 : V * eio(seg(t, GO, GO + 0.7)));
const f7 = (t: number) => (t < GO ? 0 : FH * Math.max(0.35, eio(seg(t, GO, GO + 0.5))));
for (let i = 0; i <= N7; i++) { const tt = S7 + i * DT; X7T[i + 1] = X7T[i] + v7(tt) * DT; P7T[i + 1] = P7T[i] + f7(tt) * DT; }
const tab7 = (A: Float64Array, t: number) => { const f = clamp(t - S7, 0, DURATION - S7 + 0.4) / DT, i = Math.floor(f); return lerp(A[i], A[i + 1], f - i); };
const xH7 = (t: number) => X7 + tab7(X7T, t);
const phH7 = (t: number) => 0.3 + tab7(P7T, t);
const gait7 = (t: number) => eio(seg(t, GO, GO + 0.45));

/** push-off times of a gait: phase crosses 0.5 + n (the hoof leaves the ground) */
const pushOffs = (ph: (t: number) => number, a: number, b: number, off: number): number[] => {
  const out: number[] = [];
  for (let t = a; t < b; t += DT) if (Math.floor(ph(t) + off - 0.5) !== Math.floor(ph(t + DT) + off - 0.5)) out.push(t + DT);
  return out;
};
const landings = (ph: (t: number) => number, a: number, b: number, off: number): number[] => {
  const out: number[] = [];
  for (let t = a; t < b; t += DT) if (Math.floor(ph(t) + off) !== Math.floor(ph(t + DT) + off)) out.push(t + DT);
  return out;
};
// clod events (computed once): his two hooves + the horse's hind hooves, S1-S3; the horse in S4-S5 and S7
const CLODS_G: [number, number][] = [0, LEG_OFF].flatMap((o) => pushOffs(phG, 0, PH0, o).map((f) => [f, Xg(f) - 60] as [number, number]));
const CLODS_H: [number, number][] = [OFFS.hn, OFFS.hf, OFFS.fn].flatMap((o) => pushOffs(phH, 0, PH0, o).map((f) => [f, Xg(f) + dxH(f) - (o > 0.3 ? 0 : 250)] as [number, number]));
const CLODS_4: [number, number][] = [OFFS.hn, OFFS.fn].flatMap((o) => pushOffs(phH4, S4, S6, o).map((f) => [f, xH4(f) - (o > 0.3 ? 0 : 250)] as [number, number]));
const CLODS_7: [number, number][] = [OFFS.hn, OFFS.fn].flatMap((o) => pushOffs(phH7, GO + 0.2, DURATION, o).map((f) => [f, xH7(f) - (o > 0.3 ? 0 : 250)] as [number, number]));

// ---------- the story over time ----------
const base = (): GS => ({x: 0, y: 0, ph: 0, arms: ARM.down, mood: 'joy', look: [1, 0], rot: 0, sx: 1, sy: 1, stand: 0, sit: 0, tuck: 0,
  xray: 0, pops: [0, 0, 0], sweat: 0, tail: 1, hang: 0});
const guyAt = (t: number): GS => {
  const g = base();
  if (t < S4) {
    const tt = Math.min(t, PH0);                              // frozen in the photo
    const ph = phG(tt);
    g.ph = ph; g.x = Xg(tt);
    g.y = -HIP + 9 * Math.cos(2 * Math.PI * (ph - 0.3));
    g.rot = 7; g.arms = runArms(ph);
    g.mood = 'joy'; g.look = [1, -0.1];
    if (tt >= T.and) g.mood = 'focus';
    if (tt >= S2 && tt < S3) {
      g.mood = tt < COUGH ? 'focus' : tt < COUGH + 0.26 ? 'cough' : 'shock';
      g.look = tt < COUGH + 0.26 ? [1, 0] : [0.1, 1];
      g.xray = eout(seg(tt, XRAY, XRAY + 0.1));
      g.pops = POPS.map((p) => popIn(tt, p, 0.22));
      g.arms = blendArms(runArms(ph), ARM.chest, eio(seg(tt, COUGH + 0.05, COUGH + 0.25)));
      g.sweat = seg(tt, 2.1, 2.3);
      g.rot = 5;
    }
    if (tt >= S3) {
      g.mood = tt < 4.3 ? 'worry' : 'strain'; g.look = [1, 0]; g.sweat = 1;
      if (tt >= 4.3) { g.arms = blendArms(runArms(ph), ARM.strain, eio(seg(tt, 4.9, 5.25))); g.rot = lerp(7, 28, eio(seg(tt, 4.95, 5.32))); }
    }
    return g;
  }
  if (t < S7) { g.hide = true; return g; }
  // S7: wheezing beside the horse, then the hop onto its saddle, then the ride
  g.stand = 1; g.tail = 0.3; g.hang = 0.85; g.sweat = 1;
  if (t < HOP0) {
    g.x = GX7; g.y = -HIP + 2 * Math.sin(t * 9);
    g.rot = 16 - 4 * Math.sin(t * 9); g.arms = ARM.limp; g.mood = t < T.so2 ? 'tired' : 'look'; g.look = t < T.so2 ? [0.4, 0.6] : [1, -0.7];
    return g;
  }
  const hop = seg(t, HOP0, HOP1);
  const sad = saddleAt(phH7(t), gait7(t), horseDip(t));
  const seatW: P2 = [xH7(t) + sad.p[0], sad.p[1] - 8];
  if (t < HOP1) {
    g.x = lerp(GX7, seatW[0], eio(hop)); g.y = lerp(-HIP, seatW[1], hop) - 190 * Math.sin(Math.PI * hop);
    g.rot = lerp(10, 0, hop); g.arms = ARM.up; g.mood = 'joy'; g.look = [0.6, -0.4];
    g.stand = 1 - eio(hop); g.tuck = Math.sin(Math.PI * hop); g.sit = eio(seg(hop, 0.5, 1)); g.hang = 0.6;
    return g;
  }
  g.x = seatW[0]; g.y = seatW[1]; g.rot = sad.pitch * 0.8;
  const land = t - HOP1;
  g.sy = 1 - 0.14 * Math.exp(-12 * land) * Math.cos(land * 30); g.sx = 2 - g.sy;
  g.stand = 0; g.sit = 1; g.tuck = 0; g.hang = lerp(0.8, 0.2, gait7(t));
  g.ph = phH7(t) * 0.5;
  g.arms = t < GO + 0.2 ? ARM.down : blendArms(ARM.down, ARM.ride, eio(seg(t, GO + 0.2, GO + 0.5)));
  g.arms = {...g.arms, r: t >= GO + 0.5 ? {e: add(ARM.ride.r.e, [6 * Math.sin(t * 12), 0]), h: add(ARM.ride.r.h, [22 * Math.sin(t * 12), 0])} : g.arms.r};
  g.mood = t < GO ? 'smug' : 'happy'; g.look = [1, 0]; g.sweat = 0;
  return g;
};
function horseDip(t: number) { return t < HOP1 ? 0 : 22 * Math.exp(-7 * (t - HOP1)) * Math.cos((t - HOP1) * 22) * (t - HOP1 < 0.6 ? 1 : 0); }

const horseMain = (t: number): HS => {
  const h: HS = {ph: 0, gait: 1, mood: 'smug', look: [-0.6, 0.1], xray: 0, pulse: 0, bleed: 0, sweat: 0, num: '7', dip: 0, coat: BAY};
  if (t < S4) {
    const tt = Math.min(t, PH0);
    h.ph = phH(tt);
    h.mood = tt < S3 ? 'smug' : tt < 4.3 ? 'grin' : tt < 5.0 ? 'calm' : 'smug';
    h.reach = eio(seg(tt, 4.95, 5.35));
    h.look = tt < S3 ? [-0.8, 0.2] : [-0.5, 0.1];
    return h;
  }
  if (t < S6) {
    h.ph = phH4(t); h.mood = t < 7.4 ? 'smug' : 'calm'; h.look = [1, 0];
    h.xray = eout(seg(t, HEART_IN, HEART_IN + 0.24)); h.pulse = beatPulse(t);
    return h;
  }
  if (t < S7) {
    h.ph = phH7(S7); return h;
  }
  h.ph = phH7(t); h.gait = gait7(t); h.dip = horseDip(t);
  h.mood = t < T.so2 ? 'calm' : t < HOP1 ? 'smug' : t < HOP1 + 0.24 ? 'shock' : 'annoyed';
  h.look = t < HOP1 + 0.24 ? [-0.6, -0.3] : [-0.5, -0.6];
  h.sweat = t > HOP1 + 0.2 ? 1 : 0;
  return h;
};

// ---------- camera ----------
type CK = {x: number; y: number; k: number};
const GY = (k: number, sy: number) => -(sy - 960) / k;           // camera y that puts world y = 0 at screen y sy
const camFor = (t: number): CK => {
  if (t < S2) { const k = lerp(2.08, 2.18, eio(seg(t, 0, S2))); return {x: Xg(t) + 92, y: GY(k, 1540), k}; }
  if (t < S3) { const k = lerp(3.72, 3.82, seg(t, S2, S3)); return {x: Xg(t) + 8, y: -250, k}; }
  if (t < PH0) { const k = lerp(1.78, 1.66, eio(seg(t, S3, PH0))); return {x: Xg(t) + 60, y: GY(k, 1500), k}; }
  if (t < S4) return PHOTO_CAM;
  if (t < S6) { const k = lerp(2.0, 2.08, seg(t, S4, S6)); return {x: xH4(t) + 70, y: GY(k, 1460), k}; }
  if (t < S7) { const k = 1.2; return {x: X6 + V6 * (t - S6) + 60, y: GY(k, 1560), k}; }
  const k = lerp(1.72, 1.66, seg(t, S7, PUSH));
  return {x: Math.max(xH7(t) - 20, X7 - 20), y: GY(k, 1500), k};
};
const PHOTO_K = 3.1;
// in the photo the horse is drawn at his depth: its head origin just above-right of his head, nose tipped down past his face
const PHOTO_HX = Xg(PH0) + 100 - headOriginAt(phH(PH0), 1, 1)[0];
const PHOTO_NOSE = PHOTO_HX + muzzleAt(phH(PH0), 1, 1)[0];                    // the horse's muzzle tip at the finish
const PHOTO_FACE = Xg(PH0) + Math.sin((28 * Math.PI) / 180) * 177 + HEAD_R;  // the front of his face (lunging for the line)
const PHOTO_CAM: CK = {x: (PHOTO_NOSE + PHOTO_FACE) / 2 - 10, y: -304, k: PHOTO_K};
const PHOTO_LINE = 540 + PHOTO_K * (PHOTO_NOSE + 4 - PHOTO_CAM.x);                // screen x of the finish line in the photo
const FIN_X = (() => { const c = camFor(FIN), cz = 1000 - 1000 / c.k, s9 = 1000 / (900 - cz); return c.x + (590 - 540) / s9; })();

/** the world: every layer, with the camera already set (the photo finish draws it again frozen and sepia) */
const World: React.FC<{t: number; cam: Cam3; thumb?: boolean; uid: string; gOver?: Partial<GS>; hOver?: Partial<HS>}> = ({t, cam, thumb, uid, gOver, hOver}) => {
  const g = {...guyAt(t), ...(gOver ?? {})};
  const hm = {...horseMain(t), ...(hOver ?? {})};
  const tt = Math.min(t, PH0);
  const cheer = t < S4 ? seg(tt, 3.6, 5.2) : t >= S6 && t < S7 ? 0.6 : 0.2;
  // where the main horse is
  let hx = 0, hz = 1100;
  if (t < S4) { hx = Xg(tt) + dxH(tt); if (t >= PH0 && !thumb) { hx = PHOTO_HX; hz = 1000; } }
  else if (t < S6) { hx = xH4(t); hz = 1000; }
  else if (t >= S7) { hx = xH7(t); hz = 1000; }
  const showHorse = t < S6 || t >= S7 || thumb;
  return (
    <>
      <Layer cam={cam} z={2600}><W><Stand cam={cam} t={t} cheer={cheer} /></W></Layer>
      <Layer cam={cam} z={1350}><W><FarRail cam={cam} /></W></Layer>
      {t >= S6 && t < S7 ? [4, 3, 2, 1].map((i) => {
        const f = FIELD_POS[i];
        const hs: HS = {ph: 0.2 + FH * (t - S6) + f.off, gait: 1, mood: 'calm', look: [1, 0], xray: eout(seg(t, XR_ON[i - 1] ?? 99, (XR_ON[i - 1] ?? 99) + 0.24)),
          pulse: 0.5 + 0.5 * Math.sin(t * 25 + i), bleed: i === 2 ? 0 : seg(t, (XR_ON[i - 1] ?? 99) + 0.1, (XR_ON[i - 1] ?? 99) + 0.4), sweat: 0, num: String([7, 3, 5, 1, 9][i]), dip: 0, coat: FIELD[i]};
        return <Layer key={i} cam={cam} z={f.z}><W><g transform={`translate(${xF(t, i).toFixed(1)} 0)`}><Horse t={t} h={{...hs, xs: 1.15}} uid={`${uid}f${i}`} /></g></W></Layer>;
      }) : null}
      {showHorse && hz > 1000 ? <Layer cam={cam} z={hz}>
        {t < S4 ? <Clods t={tt} ev={CLODS_H} /> : null}
        <W><g transform={`translate(${hx.toFixed(1)} 0)`}><Horse t={t} h={hm} uid={uid} /></g></W></Layer> : null}
      <Layer cam={cam} z={1000}>
        <W><Track cam={cam} /></W>
        {t < S4 ? <Clods t={tt} ev={CLODS_G} /> : null}
        {t >= S4 && t < S6 ? <Clods t={t} ev={CLODS_4} /> : null}
        {t >= S7 ? <Clods t={t} ev={CLODS_7} /> : null}
        {t >= S6 && t < S7 ? (() => {
          const f = FIELD_POS[0];
          const hs: HS = {ph: 0.2 + FH * (t - S6) + f.off, gait: 1, mood: t < XR_ON[4] + 0.3 ? 'smug' : 'sheepish', look: t < XR_ON[4] + 0.3 ? [-0.7, 0.1] : [-0.2, 0.9],
            xray: eout(seg(t, XR_ON[4], XR_ON[4] + 0.24)), pulse: 0.5 + 0.5 * Math.sin(t * 25), bleed: seg(t, XR_ON[4] + 0.1, XR_ON[4] + 0.4),
            sweat: t > XR_ON[4] + 0.3 ? 1 : 0, num: '7', dip: 0, coat: BAY};
          return <W><g transform={`translate(${xF(t, 0).toFixed(1)} 0)`}><Horse t={t} h={{...hs, xs: 1.15}} uid={`${uid}f0`} /></g></W>;
        })() : null}
        {showHorse && hz === 1000 ? <W><g transform={`translate(${hx.toFixed(1)} 0)`}><Horse t={t} h={hm} uid={uid} /></g></W> : null}
        <GuyR t={t} g={g} uid={uid} />
        {t >= S2 && t < S3 && !thumb ? <W><Puff x={g.x + 70} y={g.y - 150} u={seg(t, COUGH, COUGH + 0.45)} s={1.6} /></W> : null}
        {t >= S2 && t < S3 && !thumb ? <W>{POPS.map((p, i) => { const s = SPOTS.filter((q) => q[3] === i)[0];
          const w = add([g.x, g.y], rotP([s[0], s[1]], g.rot));
          return <Burst key={i} x={w[0]} y={w[1]} u={seg(t, p, p + 0.24)} r={18} n={8} color={BLOOD} w={5} />; })}</W> : null}
      </Layer>
      <Layer cam={cam} z={900}><W><NearRail cam={cam} finX={t < S4 ? FIN_X : -1e9} /></W></Layer>
    </>
  );
};

// ---------- the zoom inside its lung (screen space) ----------
const SACS: [number, number, number][] = [[-120, -60, 92], [10, -120, 88], [130, -40, 90], [-70, 70, 86], [70, 90, 88], [-200, 110, 70], [200, 120, 70]];
const VES: {sac: number; d: string; bx: number; by: number}[] = SACS.flatMap(([x, y, r], i) => [
  {sac: i, d: `M ${x - r * 0.97} ${y - r * 0.18} Q ${x - r * 0.1} ${y - r * 0.72} ${x + r * 0.9} ${y - r * 0.38}`, bx: x + r * 0.05, by: y - r * 0.47},
  {sac: i, d: `M ${x - r * 0.95} ${y + r * 0.3} Q ${x + r * 0.05} ${y + r * 0.05} ${x + r * 0.97} ${y + r * 0.2}`, bx: x + r * 0.2, by: y + r * 0.14},
  {sac: i, d: `M ${x - r * 0.6} ${y + r * 0.8} Q ${x - r * 0.05} ${y + r * 0.55} ${x + r * 0.62} ${y + r * 0.78}`, bx: x - r * 0.1, by: y + r * 0.64},
  {sac: i, d: `M ${x - r * 0.38} ${y - r * 0.92} Q ${x - r * 0.72} ${y + r * 0.05} ${x - r * 0.3} ${y + r * 0.95}`, bx: x - r * 0.55, by: y - r * 0.05},
  {sac: i, d: `M ${x + r * 0.42} ${y - r * 0.9} Q ${x + r * 0.15} ${y} ${x + r * 0.5} ${y + r * 0.86}`, bx: x + r * 0.27, by: y + r * 0.12},
]);
const BURST_V = [1, 7, 11, 18, 22, 28];
const LungLens: React.FC<{t: number; uid: string}> = ({t, uid}) => {
  const s = popIn(t, LENS_IN, 0.35) * (1 - seg(t, S6 - 0.16, S6));
  if (s < 0.01) return null;
  const R = 390;
  const pz = t < BURST ? beatPulse(t) : 0;
  const swell = eio(seg(t, SWELL, BURST));
  const shk = t < BURST ? 4 * swell * Math.sin(t * 70) : 0;
  return (
    <div style={{position: 'absolute', left: 540, top: 1020, transform: `scale(${s})`}}>
      <svg width={1000} height={1000} viewBox="-500 -500 1000 1000" style={{overflow: 'visible', position: 'absolute', left: -500, top: -500}}>
        <clipPath id={`ll${uid}`}><circle r={R} /></clipPath>
        <circle r={R + 22} fill={INK} />
        <g clipPath={`url(#ll${uid})`}>
          <rect x={-500} y={-500} width={1000} height={1000} fill="#F5CFCB" />
          {[[-260, -250, 90], [250, -230, 80], [-280, 260, 80], [270, 280, 90]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#EFC0BB" />)}
          <path d="M -420 -330 Q -260 -260 -150 -150 Q -90 -100 -40 -150 Q 10 -190 10 -210" stroke={INK} strokeWidth={64} fill="none" strokeLinecap="round" />
          <path d="M -420 -330 Q -260 -260 -150 -150 Q -90 -100 -40 -150 Q 10 -190 10 -210" stroke="#FCE6E2" strokeWidth={50} fill="none" strokeLinecap="round" />
          <g transform={`translate(${shk.toFixed(1)} 0)`}>
            {SACS.map(([x, y, r], i) => <circle key={'s' + i} cx={x} cy={y} r={r * (1 + 0.03 * pz)} fill={SAC} stroke={INK} strokeWidth={7} />)}
            {SACS.map(([x, y, r], i) => <ellipse key={'h' + i} cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.22} ry={r * 0.12} transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.4})`} fill="#FFFFFF" />)}
            {VES.map((v, i) => { const w = 7 + 4 * pz + 7 * swell; const br = BURST_V.includes(i) && t >= BURST;
              return <g key={'v' + i}><path d={v.d} stroke={INK} strokeWidth={w + 5} fill="none" strokeLinecap="round" />
                <path d={v.d} stroke={br ? '#B51D22' : BLOOD} strokeWidth={w} fill="none" strokeLinecap="round" /></g>; })}
            {/* the bursts: red splats and drops flying into the air sacs */}
            {t >= BURST ? BURST_V.map((vi, j) => {
              const v = VES[vi], u = seg(t, BURST + j * 0.03, BURST + j * 0.03 + 0.5), e = eout(u);
              const [sx, sy] = [SACS[v.sac][0], SACS[v.sac][1]];
              const pts = Array.from({length: 10}, (_, q) => { const a = (q / 10) * Math.PI * 2, rr = (q % 2 ? 16 : 34) * (0.3 + 0.7 * eout(seg(t, BURST + j * 0.03, BURST + j * 0.03 + 0.12))); return [v.bx + Math.cos(a) * rr, v.by + Math.sin(a) * rr] as P2; });
              return <g key={'b' + j}>
                <path d={poly(pts) + ' Z'} fill={BLOOD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                {[0, 1, 2, 3].map((q) => { const dx = (sx - v.bx) * 0.25 + (q - 1.5) * 18, dy = (sy - v.by) * 0.25 + (q % 2) * 16;
                  return <circle key={q} cx={v.bx + dx * e * 2} cy={v.by + dy * e * 2} r={7 * (1 - 0.3 * e)} fill={BLOOD} stroke={INK} strokeWidth={3} />; })}
                <circle cx={v.bx + (sx - v.bx) * 0.55} cy={v.by + (sy - v.by) * 0.55} r={22 * e} fill={BLOOD} opacity={0.45} />
              </g>;
            }) : null}
          </g>
          <Burst x={VES[11].bx} y={VES[11].by} u={seg(t, BURST, BURST + 0.25)} r={60} n={10} color={INK} w={8} />
        </g>
        <circle r={R + 4} fill="none" stroke="#CFDDEA" strokeWidth={12} />
        <path d={`M ${-R * 0.62} ${-R * 0.42} A ${R * 0.75} ${R * 0.75} 0 0 1 ${-R * 0.12} ${-R * 0.74}`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
      </svg>
    </div>
  );
};

// ---------- the photo finish (5.42 - 6.06): the world frozen, in sepia, in a white photo frame ----------
const PhotoFrame: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const u = t - PH0;
  const pop = 1 + 0.06 * Math.exp(-10 * u) * Math.cos(u * 26);
  return (
    <AbsoluteFill style={{background: '#2A2420'}}>
      <AbsoluteFill style={{transform: `rotate(-2deg) scale(${(0.9 * pop).toFixed(4)})`}}>
        <AbsoluteFill style={{background: '#FFFDF6', border: `10px solid ${INK}`, borderRadius: 18, boxShadow: `0 16px 0 ${INK}`}} />
        <AbsoluteFill style={{left: 34, top: 34, right: 34, bottom: 150, overflow: 'hidden', border: `6px solid ${INK}`, filter: 'sepia(0.8) contrast(1.22) saturate(0.95)'}}>
          {children}
          <div style={{position: 'absolute', left: PHOTO_LINE - 5, top: 0, bottom: 0, width: 10, background: INK, opacity: 0.85}} />
        </AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, letterSpacing: 1}}>PHOTO FINISH</div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#FFFFFF', opacity: clamp(1 - u / 0.14)}} />
    </AbsoluteFill>
  );
};

export const RaceScene: React.FC<{t: number; camK?: CK; thumb?: boolean; uid?: string; gOver?: Partial<GS>; hOver?: Partial<HS>}> = ({t, camK, thumb, uid = 'm', gOver, hOver}) => {
  const photo = !thumb && t >= PH0 && t < S4;
  const tw = photo ? PH0 : t;
  const c0 = camK ?? camFor(t);
  const sh = shake(t, hit(t, XRAY, 5, 8) + hit(t, POPS[0], 2, 9) + hit(t, POPS[1], 2, 9) + hit(t, POPS[2], 2.5, 9) + hit(t, HOP1, 6, 9)
    + (t < S2 || (t >= S3 && t < PH0) ? 1.3 : 0));
  const k = c0.k;
  const cam: Cam3 = {x: c0.x + (photo ? 0 : sh.x / k), y: c0.y + (photo ? 0 : sh.y / k), z: 1000 - 1000 / k};
  const z = (n: number) => n / k;
  const g = guyAt(tw);
  const head: P2 = add([g.x, g.y], rotP([0, -177], g.rot));
  const cnt70 = Math.round(70 * eout(seg(t, CNT0, T.seventy - 0.02)));
  const bpm = Math.round(bpmAt(t));
  const lensS = popIn(t, LENS_IN, 0.35) * (1 - seg(t, S6 - 0.16, S6));
  const st = {
    hack: pulse(t, COUGH + 0.02, 0.4), lungs: popIn(t, XRAY + 0.04, 0.24) * win(t, XRAY, S3), bleed: popIn(t, T.bleed, 0.24) * win(t, T.bleed, S3),
    neck: popIn(t, 4.62, 0.26) * win(t, 4.62, PH0), nose: popIn(t, 5.58, 0.24) * win(t, 5.58, S4),
    x8: popIn(t, T.forty + 0.04, 0.26) * win(t, T.forty, S5),
    pressure: popIn(t, T.hard, 0.26) * win(t, T.hard, BURST), tiny: popIn(t, T.tiny, 0.26) * win(t, T.tiny, BURST), burst: popIn(t, BURST, 0.2) * win(t, BURST, S6),
    most: popIn(t, T.most + 0.04, 0.26) * win(t, T.most, S7), even: popIn(t, 15.42, 0.26) * win(t, 15.42, S7),
    boing: pulse(t, HOP0 + 0.04, 0.3), oof: pulse(t, HOP1, 0.36), easy: popIn(t, T.lets, 0.26) * win(t, T.lets, PUSH),
  };
  const world = <World t={tw} cam={cam} thumb={thumb} uid={uid} gOver={gOver} hOver={hOver} />;
  const hx4 = xH4(t);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id={`sFace${uid}`} cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Sky />
      {photo ? <PhotoFrame t={t}><Sky />{world}</PhotoFrame> : world}
      {thumb || photo ? null : <Layer cam={cam} z={1000}>
        <Txt x={head[0] + 62} y={head[1] - 112} s={st.hack} text="HACK" size={z(84)} rot={8} fill="#FFFFFF" />
        <Txt x={g.x - 74} y={g.y - 109} s={st.lungs} text="LUNGS" size={z(66)} rot={-6} fill="#FFFFFF" />
        <Txt x={g.x + 40} y={g.y + 60} s={st.bleed} text="BLEED" size={z(120)} rot={-5} fill={RED} />
        <Txt x={g.x + 215} y={-506} s={st.neck} text="NECK AND NECK" size={z(54)} rot={-4} fill={GOLD} />
        <Txt x={hx4 + 230} y={-560} s={st.x8} text="x8" size={z(110)} rot={8} fill={RED} />
        <Txt x={xF(t, 0) + 40} y={-640} s={st.most} text="MOST" size={z(120)} rot={-5} fill={RED} />
        <Txt x={xF(t, 0) + 330} y={-470} s={st.even} text="EVEN HIM" size={z(72)} rot={6} fill={GOLD} />
        <Txt x={GX7 - 10} y={-470} s={st.boing} text="BOING" size={z(78)} rot={-6} fill={GOLD} />
        <Txt x={xH7(t) + 200} y={-540} s={st.oof} text="OOF" size={z(84)} rot={8} fill="#FFFFFF" />
        <Txt x={xH7(t) + 60} y={-615} s={st.easy} text="THE EASY WAY" size={z(66)} rot={-4} fill={GOLD} />
      </Layer>}
      {thumb ? null : <>
        {lensS > 0.01 ? <AbsoluteFill style={{background: '#0D1230', opacity: 0.5 * lensS}} /> : null}
        <LungLens t={t} uid={uid} />
        <Card text="INSIDE ITS LUNGS" top={548} left={540} size={50} s={lensS} rot={-3} />
        <Card text="PRESSURE" top={760} left={250} size={48} color={GOLD} s={st.pressure * lensS} rot={-8} />
        <Card text="TINY VESSELS" top={1500} left={700} size={48} color="#FFFFFF" s={st.tiny * lensS} rot={4} />
        <Card text="BURST" top={705} left={560} size={104} color={RED} fg="#FFFFFF" s={st.burst * lensS} rot={-6} />
        <Card text="BY A NOSE" top={1460} left={540} size={92} color={GOLD} s={st.nose} rot={-5} />
        <CountBox label="RACEHORSE" val={String(cnt70)} unit=" km/h" sub2="TOP SPEED" col={INK} s={popIn(t, CNT0 - 0.16, 0.26) * win(t, S3, PH0)} top={500} left={330} bump={hit(t, T.seventy, 1, 6)} />
        <CountBox label="ITS HEART" val={String(bpm)} sub2="BEATS A MINUTE" col={RED} s={popIn(t, HEART_IN + 0.2, 0.26) * win(t, S4, S5)} top={500} left={360} bump={hit(t, T.forty, 1, 6) + 0.5 * beatPulse(t) * win(t, S4, S5)} />
        <CommentBubble t={t} text="what if you could run like a racehorse??" handle="@giddyup_doodle" likes="2.6K" out={1.36} y={330} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so2 + 0.02} until={PUSH - 0.4} text="Would you still want horse legs?" />
      </>}
    </AbsoluteFill>
  );
};

export const raceCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, (i + 1) / n), db: i === n - 1 ? -22 : db}));
  // hoofbeats: the horse's four hooves land on the dirt (+ his two, quieter) - one hoof.wav per landing
  const hoofs = (ph: (t: number) => number, a: number, b: number, offs: number[], db: number): Cue[] =>
    offs.flatMap((o, j) => landings(ph, a, b, o).map((f) => ({f: 'hoof.wav', at: f, db: db - (j % 2) * 2} as Cue)));
  const cues: Cue[] = [
    // frame 0: a hard hoof hit + the tail of a whoosh (mostly gone before the first word at 0.12 s), the crowd far off
    {f: 'hoof.wav', at: 0, db: -8}, {f: 'whoosh.wav', at: 0, db: -30, from: 0.25, to: 0.38},
    ...hoofs(phH, 0.06, PH0, [OFFS.hf, OFFS.hn, OFFS.ff, OFFS.fn], -29),
    {f: 'crowd_cheer.wav', at: 0.3, db: -40, to: 2.6},
    // close-up: the cough, the X-ray, three pops in his lungs
    {f: 'whoosh.wav', at: S2 - 0.02, db: -30}, {f: 'cough.wav', at: COUGH - 0.02, db: -21}, {f: 'zap.wav', at: XRAY, db: -28},
    ...POPS.map((p, i) => ({f: 'pop.wav', at: p, db: -23 - i} as Cue)), {f: 'squelch.wav', at: T.bleed, db: -29},
    // wide: the speed counter, the race to the line, the crowd
    {f: 'whoosh.wav', at: S3 - 0.02, db: -30}, ...ticks(CNT0, T.seventy - 0.04, 9, -32), {f: 'ding.mp3', at: T.seventy, db: -24},
    {f: 'crowd_cheer.wav', at: 4.0, db: -31, keys: [[4.0, -40], [5.3, -29], [5.42, -29], [5.6, -60]], to: 1.6},
    // the photo finish
    {f: 'shutter.wav', at: PH0, db: -12}, {f: 'pop.wav', at: 5.58, db: -24}, {f: 'crowd_laugh.wav', at: 5.62, db: -27, to: 0.6},
    {f: 'horse_neigh.wav', at: 5.66, db: -33, from: 0.3, to: 0.95},
    // its heart: the X-ray window, the beat speeding up 30 -> 240, the counter
    {f: 'whoosh.wav', at: S4 - 0.02, db: -30}, {f: 'scanner.wav', at: S4 + 0.01, db: -30, from: 1.5},
    {f: 'heart_up.wav', at: (BEATS as any).at, db: -17, keys: [[6.3, -17], [9.3, -17], [9.6, -24], [11.4, -24], [12.6, -20]]},
    ...hoofs(phH4, S4 + 0.05, S5, [OFFS.hn, OFFS.fn], -36),
    ...ticks(BPM0 + 0.05, BPM1 - 0.05, 12, -33), {f: 'ding.mp3', at: T.forty + 0.02, db: -25},
    // inside its lungs: the vessels swell and burst
    {f: 'zip.wav', at: LENS_IN - 0.08, db: -30}, {f: 'pop.wav', at: LENS_IN + 0.02, db: -29}, {f: 'stretch.wav', at: SWELL, db: -27},
    {f: 'pop.wav', at: T.hard, db: -30}, {f: 'pop.wav', at: T.tiny, db: -31},
    ...BURST_V.map((_, j) => ({f: 'pop.wav', at: BURST + j * 0.03, db: -21 - j} as Cue)), {f: 'splat.wav', at: BURST + 0.02, db: -25, to: 0.8},
    // the field: X-ray windows light up one by one, MOST, EVEN HIM
    {f: 'whoosh.wav', at: S6 - 0.02, db: -30}, ...hoofs((tt) => 0.2 + FH * (tt - S6), S6 + 0.04, S7, [0, 0.48], -32),
    {f: 'pop.wav', at: T.most + 0.04, db: -27}, ...XR_ON.map((x, i) => ({f: i === 4 ? 'zap.wav' : 'tick2.wav', at: x, db: i === 4 ? -27 : -26} as Cue)),
    {f: 'slide_down.wav', at: 15.42, db: -30},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 6})),
    // after the race: wheeze, the hop onto the saddle, the annoyed horse gallops off with him
    {f: 'whoosh.wav', at: S7 - 0.02, db: -30}, {f: 'gasp.wav', at: S7 + 0.02, db: -30, to: 0.3},
    {f: 'boing.wav', at: HOP0, db: -20}, {f: 'thud.wav', at: HOP1, db: -15}, {f: 'horse_neigh.wav', at: HOP1 + 0.05, db: -27, from: 0.25, to: 1.1},
    ...hoofs(phH7, GO + 0.1, DURATION - 0.1, [OFFS.hf, OFFS.hn, OFFS.ff, OFFS.fn], -34),
    {f: 'whoosh.wav', at: GO + 0.05, db: -33, to: 0.5}, {f: 'pop.wav', at: T.lets, db: -30},
    {f: 'whoosh.wav', at: PUSH - 0.05, db: -25},
  ];
  // every effect after frame 0 sits 3 dB lower than written above, so the voice stays clear
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 3} : cc));
};
/** the sound effects alone (no voice) - for checking the mix: render.mjs RacehorseFx work/fx.wav */
export const RacehorseFx: React.FC = () => <SoundLayer cues={raceCues()} />;
export const RacehorseVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<RaceScene t={0} />}>
        <RaceScene t={t} />
      </LoopOut>
      <Look />
      <SoundLayer voice="racehorse/vo/tight.mp3" voiceAt={0.1} cues={raceCues()} />
    </AbsoluteFill>
  );
};
export const RacehorseWide: React.FC = () => <WideFit.Provider value={0.72}><RacehorseVideo /></WideFit.Provider>;
