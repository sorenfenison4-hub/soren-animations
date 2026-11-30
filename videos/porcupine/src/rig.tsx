import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, HEAD_R, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sky, Poof} from './lib/kit';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, the rest at 1.12; word times refined to the loudness chunks with
// scripts/refine_words.py) - src/data/words.json. Last word ends 21.50 s; + 0.86 s for the loop push.
export const DURATION = 22.36;
export const T = {
  regrow: 0.12, axolotl: 0.79, lost: 1.72, leg: 2.02, grows: 2.22, back: 2.49, bones: 3.07, all: 3.42,
  like2: 4.31, starfish: 4.53, one: 5.47, arm: 5.72, grows2: 5.98, whole: 6.37, newYou: 6.62, you: 6.88,
  but: 7.90, flatworm: 8.08, grows3: 8.63, from: 9.12, crumb: 9.30, n279: 10.20, times: 11.55, smaller: 11.91,
  crumb2: 13.05, cant: 13.27, eat: 13.48, so: 14.13, worm: 14.66, comes: 14.88, crumbSized: 15.32,
  on: 16.66, thats: 17.42, tall: 17.73, cat: 18.19, so2: 19.81, hes: 20.30, back3: 20.58, axolotl2: 20.83,
  cta: 16.62,
};
const PUSH = DURATION - LOOP_DUR;
// shots (hard cuts)
const S2 = 2.98, S3 = 4.24, S4 = 7.62, S5 = 10.06, S6 = 12.86, S7 = 16.56, S8 = 19.76;
// rung 1: the axolotl
const LB_G0 = 0.10, LB_G1 = 0.40;            // the new leg shoots out (frame 0: the old one is already rubbed out)
const R2_0 = 1.70, R2_1 = 1.98;              // the eraser rubs the new leg out again
const LB2_G0 = 2.20, LB2_G1 = 2.48;          // ... and it grows back again
const XR_A = 3.06, XR_B = 3.40;              // X-ray flashes (bones and all)
// rung 2: the starfish
const POOF2 = 4.28;
const SW2_0 = 4.62, SW2_1 = 5.26;            // the eraser sweeps him away, all but arm A
const FALL1 = 5.42;                          // arm A lands on the floor
const BUDH = 5.66, GROW0 = 5.86, GROW1 = 6.84;   // a tiny head pops out of the shoulder end; the comet grows into a whole him
const STAR_POP = 6.62;                       // the starfish's comet pops into a second starfish
// rung 3: the flatworm
const POOF3 = 7.66;
const SWW0 = 8.60, SWW1 = 9.02;              // the eraser rubs the worm down to its tail tip
const WG0 = 9.28, WG1 = 9.86;                // the crumb grows back into a tiny worm
const SW3_0 = 10.22, SW3_1 = 11.18;          // the eraser rubs HIM down to a crumb
const LENS0 = 11.30, LENS1 = 12.80;          // a lens on his crumb
// macro: the crumb
const DONUT0 = 12.92, DONUT1 = 13.06;        // a donut drops beside the crumb
const HOP0 = 13.30, BUMP = 13.50;            // the crumb hops at it: no mouth
const CG0 = 14.16, CG1 = 15.30;              // the crumb grows into a tiny him
const LOOKH = 15.56;                         // he looks at his tiny hands
// the reveal: the cat
const PAW0 = 18.56, BAT = 18.70, RULER_HIT = 19.08, SLID = 19.44;
// back to the axolotl
const POOF4 = 19.84, ER_IN = 21.0;

export const GOLD = '#FFD43B', RED = '#E2453C', WHITE = '#FFFFFF', FACE_C = '#F1EFEA';
const NEWPINK = '#F9C2D2', AXO = '#F8B4C8', AXO_DK = '#E58BA6', AXO_LT = '#FFE3EC', GILL = '#E4507A', GILL_LT = '#FF9DB8', BLUSH = '#F28DB0', TONGUE = '#EC8597';
const BLUE = '#69A5EE', BLUE_DK = '#3F7DCF', BLUE_NEW = '#C4DDFB';
const STARC = '#2F78D4', STAR_DK = '#1D58A8', STAR_LT = '#8CBDF3';
const TAN = '#DDB892', TAN_DK = '#A97F57', TAN_NEW = '#F3E2CC';
const WORM = '#8B6A4E', WORM_DK = '#5F4532', WORM_LT = '#B8977A';
export const WOOD = '#C98F55', WOOD_DK = '#9C6A39', WOOD_LT = '#E0AE78';
export const FLOOR = '#EED7B1', FLOOR_DK = '#D7B888', BASE = '#FFFDF6';
const WATER = '#AEDFF3', WATER_DK = '#86CBE8';
export const XNAVY = '#151C40', XBONE = '#DCE6FF';
export const CATC = '#F2A33A', CAT_ST = '#B9601A', CAT_LT = '#FFF0D9', CAT_PINK = '#F49AA4', IRIS = '#B5D94A', IRIS_DK = '#7A9E2C';
const RUBBER = '#F4A0AE', RUBBER_DK = '#D97C8D', PENCIL = '#F6C343', PENCIL_DK = '#D9A12A', PENCIL_LT = '#FFE28E', FERRULE = '#C3C8D0', FERRULE_DK = '#8E949E';
const DUST = '#D9C9CE';
const DOUGH = '#E2A85E', DOUGH_DK = '#B97E3A', ICING = '#F58BB0', ICING_DK = '#D9608C';
const RULER_C = '#F7E07A', RULER_DK = '#C9AE3E';

export type P2 = [number, number];
export const P = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
export const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P2, k: number): P2 => [a[0] * k, a[1] * k];
export const lp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const angOf = (v: P2) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
export const len2 = (v: P2) => Math.hypot(v[0], v[1]);
export const inS = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
export const pulse = (t: number, a: number, d: number) => popIn(t, a, 0.24) * (1 - seg(t, a + d, a + d + 0.16));
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixC = (a: string, b: string, u: number) => { const A = hx(a), B = hx(b), k = clamp(u); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
export const smoothD = (pts: P2[], closed = true) => {
  const n = pts.length, g = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M ${P(pts[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C ${P([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${P([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${P(p2)}`;
  }
  return closed ? d + ' Z' : d;
};
export const cbez = (a: P2, b: P2, c: P2, d: P2, n = 22): P2[] => Array.from({length: n + 1}, (_, i) => {
  const u = i / n, v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]] as P2;
});
export const taper = (pts: P2[], w0: number, w1: number) => {
  const L: P2[] = [], R: P2[] = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (pts.length - 1)) / 2;
    L.push([p[0] - (dy / d) * w, p[1] + (dx / d) * w]); R.push([p[0] + (dy / d) * w, p[1] - (dx / d) * w]);
  });
  const e = pts[pts.length - 1], pe = pts[pts.length - 2], dx = e[0] - pe[0], dy = e[1] - pe[1], d = Math.hypot(dx, dy) || 1;
  const tip: P2 = [e[0] + (dx / d) * w1 * 0.45, e[1] + (dy / d) * w1 * 0.45];
  return smoothD([...L, tip, ...R.reverse()], true);
};
/** a point a distance along a polyline */
export const along = (pts: P2[], u: number): P2 => {
  const segs = pts.slice(1).map((p, i) => len2(sub(p, pts[i])));
  let left = clamp(u) * segs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < segs.length; i++) { if (left <= segs[i]) return lp2(pts[i], pts[i + 1], segs[i] ? left / segs[i] : 0); left -= segs[i]; }
  return pts[pts.length - 1];
};
export const polyD = (pts: P2[]) => 'M ' + pts.map(P).join(' L ');
const zigzag = (x0: number, x1: number, y0: number, y1: number, rows: number): P2[] => {
  const pts: P2[] = [];
  for (let i = 0; i <= rows; i++) { const y = lerp(y0, y1, i / rows); pts.push(i % 2 ? [x0, y] : [x1, y]); }
  return pts;
};

// ---------- stickers ----------
export const Txt: React.FC<{x: number; y: number; s: number; text: string; size?: number; rot?: number; fill?: string}> = ({x, y, s, text, size = 80, rot = 0, fill = '#FFFFFF'}) => s > 0.01 ? (
  <W><text x={0} y={0} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`} textAnchor="middle" dominantBaseline="middle"
    fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round"
    style={{paintOrder: 'stroke'}} letterSpacing={-1}>{text}</text></W>) : null;
export const Card: React.FC<{text: string; top: number; color?: string; fg?: string; s?: number; rot?: number; size?: number; left?: number}> = ({text, top, color = '#fff', fg = INK, s = 1, rot = -3, size = 54, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: fg, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: size, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ---------- the rig: front view, hip at (0, 0) ----------
export const ik = (A: P2, F: P2, L1: number, L2: number, bend: number): P2 => {
  const dx = F[0] - A[0], dy = F[1] - A[1], D = Math.hypot(dx, dy) || 1;
  const d = Math.min(D, L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / D, uy = dy / D;
  return [A[0] + ux * a - uy * h * bend, A[1] + uy * a + ux * h * bend];
};
export const ctrl = (S: P2, E: P2, H: P2): P2 => [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2];
export const qAt = (S: P2, C: P2, H: P2, u: number): P2 => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [a * S[0] + b * C[0] + c * H[0], a * S[1] + b * C[1] + c * H[1]]; };
export const Tube: React.FC<{d: string; w: number; fill: string}> = ({d, w, fill}) => (
  <g><path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={fill} strokeWidth={Math.max(1, w - 11)} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const FING: Record<number, [number, number][]> = {5: [[-58, 10], [-29, 12], [0, 13], [29, 12], [58, 10]], 4: [[-74, 10], [-26, 14], [2, 15], [30, 14]]};
export const Hand: React.FC<{x: number; y: number; a: number; nf?: number; s?: number; fill?: string; wig?: number; r?: number}> = ({x, y, a, nf = 4, s = 1, fill = WHITE, wig = 0, r = 13}) => s > 0.03 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`}>
    {(FING[nf] ?? []).map(([fa, fl], i) => <g key={i} transform={`rotate(${(fa + wig * Math.sin(i * 2.1 + 0.5)).toFixed(1)})`}>
      <rect x={r * 0.4} y={-5} width={fl + r * 0.5} height={10} rx={5} fill={fill} stroke={INK} strokeWidth={4.5} /></g>)}
    <circle r={r} fill={fill} stroke={INK} strokeWidth={5.5} />
  </g>
) : null;
export const lidPath = (ex: number, ey: number, rx: number, ry: number, h: number) => {
  const y = ey - ry + 2 * ry * h, w = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return `M ${ex - rx} ${ey} A ${rx} ${ry} 0 0 1 ${ex + rx} ${ey} L ${ex + w} ${y} L ${ex - w} ${y} Z`;
};
const SPIRAL = 'M 0 0 m -2 0 a 3 3 0 1 1 4 2 a 7 7 0 1 1 -9 -6 a 11 11 0 1 1 15 10';

export type Mood = 'joy' | 'happy' | 'grin' | 'smug' | 'pop' | 'worry' | 'oof' | 'focus' | 'sad' | 'dizzy';
export const Face: React.FC<{t: number; m: Mood; look: P2; cross: boolean; lidC: string}> = ({t, m, look, cross, lidC}) => {
  const eye = (sd: number) => {
    const ex = sd * 24, ey = -12;
    if (m === 'joy' || m === 'happy' || m === 'grin') return <path key={sd} d={`M ${ex - 12} ${ey + 4} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 4}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (m === 'oof') return <path key={sd} d={`M ${ex + 11 * sd} ${ey - 9} L ${ex - 8 * sd} ${ey} L ${ex + 11 * sd} ${ey + 9}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (m === 'dizzy') return <g key={sd} transform={`translate(${ex} ${ey}) rotate(${(t * 720 * sd).toFixed(0)})`}><path d={SPIRAL} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /></g>;
    const big = m === 'pop' ? 1.3 : m === 'worry' || m === 'sad' ? 1.1 : 1;
    const rx = 12 * big, ry = 15 * big;
    const lid = m === 'focus' ? 0.34 : m === 'smug' ? 0.46 : m === 'sad' ? 0.32 : 0;
    const lx = cross ? -sd * 0.95 : look[0], ly = cross ? 0.1 : look[1];
    const px = ex + lx * 4.8, py = ey + ly * 5;
    return (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
        <circle cx={px} cy={py + lid * 6} r={m === 'pop' ? 5 : 6.3} fill={INK} />
        <circle cx={px - 1.5} cy={py - 2 + lid * 6} r={2} fill="#fff" />
        {lid ? <path d={lidPath(ex, ey, rx + 0.5, ry + 0.5, lid)} fill={lidC} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      </g>
    );
  };
  const brow = (sd: number) => {
    let d = `M ${sd * 12} -44 Q ${sd * 24} -52 ${sd * 37} -46`;
    if (m === 'focus') d = `M ${sd * 10} -34 L ${sd * 37} -42`;
    else if (m === 'oof') d = `M ${sd * 8} -32 L ${sd * 36} -44`;
    else if (m === 'worry' || m === 'sad' || m === 'dizzy') d = `M ${sd * 10} -48 L ${sd * 36} -37`;
    else if (m === 'pop') d = `M ${sd * 12} -56 Q ${sd * 25} -66 ${sd * 38} -58`;
    else if (m === 'smug') d = sd < 0 ? `M -12 -40 L -37 -44` : `M 12 -50 Q 25 -60 38 -52`;
    return <path key={'b' + sd} d={d} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  };
  let mouth: React.ReactNode;
  if (m === 'joy') mouth = <g><path d="M -30 -4 Q 0 -9 30 -4 Q 26 30 0 33 Q -26 30 -30 -4 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={22} rx={13} ry={7} fill="#E4677A" /><path d="M -25 -3 Q 0 -7 25 -3 L 23 4 Q 0 1 -23 4 Z" fill="#fff" /></g>;
  else if (m === 'happy') mouth = <g><path d="M -22 2 Q 0 26 22 2 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={13} rx={9} ry={4} fill="#E4677A" /></g>;
  else if (m === 'grin') mouth = <g><path d="M -28 0 Q 0 6 28 0 Q 24 22 0 24 Q -24 22 -28 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -26 8 Q 0 13 26 8" stroke={INK} strokeWidth={3} fill="none" /></g>;
  else if (m === 'smug') mouth = <path d="M -20 10 Q 4 22 24 2" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'focus') mouth = <path d="M -15 9 Q 0 6 15 9" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'sad') mouth = <path d="M -16 16 Q 0 4 16 16" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'oof') mouth = <g><path d="M -31 2 Q -16 -6 0 0 Q 16 -6 31 2 L 29 18 Q 14 26 0 20 Q -14 26 -29 18 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -30 10 Q -15 4 0 10 Q 15 4 30 10 M -18 0 V 22 M -6 2 V 21 M 6 2 V 21 M 18 0 V 22" stroke={INK} strokeWidth={3} fill="none" /></g>;
  else if (m === 'pop') mouth = <g><ellipse cx={0} cy={12} rx={17} ry={21} fill="#5A2328" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={23} rx={9} ry={6} fill="#E4677A" /></g>;
  else if (m === 'dizzy') mouth = <path d="M -18 12 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  else mouth = <path d="M -18 10 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;   // worry
  return <g>{eye(-1)}{eye(1)}{brow(-1)}{brow(1)}<g transform="translate(0 28)">{mouth}</g></g>;
};

// head extras per power (head coordinates, head centre at 0, 0)
export const HGILLS: [number, number, number, number][] = [[50, -40, -58, 46], [60, -16, -26, 52], [60, 10, 6, 44]];
const HeadGill: React.FC<{t: number; x: number; y: number; a: number; len: number; sd: number; i: number}> = ({t, x, y, a, len, sd, i}) => {
  const ang = a + 7 * Math.sin(t * 2.6 + i * 1.3 + sd);
  return (
    <g transform={`translate(${sd * x} ${y}) scale(${sd} 1) rotate(${ang.toFixed(1)})`}>
      {Array.from({length: 5}, (_, j) => { const fx = (len * (j + 1)) / 6;
        return <path key={'o' + j} d={`M ${fx} -2 l 6 -10 M ${fx} 2 l 6 10`} stroke={INK} strokeWidth={7.5} strokeLinecap="round" />; })}
      <path d={`M 0 0 L ${len} 0`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
      {Array.from({length: 5}, (_, j) => { const fx = (len * (j + 1)) / 6;
        return <path key={'f' + j} d={`M ${fx} -2 l 6 -10 M ${fx} 2 l 6 10`} stroke={GILL_LT} strokeWidth={3.6} strokeLinecap="round" />; })}
      <path d={`M 0 0 L ${len} 0`} stroke={GILL} strokeWidth={6.5} strokeLinecap="round" />
    </g>
  );
};
const AURICLE = (sd: number) => `M ${sd * 48} -42 Q ${sd * 84} -46 ${sd * 108} -30 Q ${sd * 84} -10 ${sd * 58} 4 Z`;
const SPECKS: P2[] = [[-34, -36], [26, -44], [40, 18], [-44, 14], [-8, -52], [12, 40], [-24, 42]];
const BUMPS: P2[] = [[-36, -34], [30, -40], [44, 20], [-46, 10], [-6, -50], [20, 44], [-28, 44], [6, -30]];

// ---------- the guy ----------
export type Power = 'axo' | 'star' | 'worm' | 'plain';
export type GS = {quill?: number; ouch?: number; x: number; y: number; s: number; mood: Mood; look: P2; tilt: number; sq: number; rot: number;
  hA: P2; hB: P2; fA: P2; fB: P2; power: Power; lb: number; fresh: number; xr: number; noArmA: boolean; newC: number; wig: number};
export const SHX = 38, SHY = -90, NECK = -165, LEG = 40, ARM = 77, HIPY = -84;
export const SA: P2 = [-SHX, SHY], SB: P2 = [SHX, SHY];
export const LS = (sd: number): P2 => [sd * 19, 4];
export const HA_REST: P2 = [-56, 54], HB_REST: P2 = [56, 54];
export const G0: GS = {x: 20, y: HIPY, s: 1, mood: 'joy', look: [0.3, 0.6], tilt: 0, sq: 0, rot: 0, hA: [-90, -6], hB: [94, -26], fA: [-26, 70], fB: [26, 70],
  power: 'axo', lb: 0, fresh: 1, xr: 0, noArmA: false, newC: 0, wig: 0};
const skinOf = (p: Power) => (p === 'star' ? BLUE : p === 'worm' ? TAN : WHITE);
const freshOf = (p: Power) => (p === 'star' ? BLUE_NEW : p === 'worm' ? TAN_NEW : NEWPINK);
const armSd = (h: P2, sdDefault: number) => (h[1] > SHY + 10 ? sdDefault : -sdDefault);

/** a free arm (world points): the starfish rung's lone arm */
const ArmFree: React.FC<{S: P2; H: P2; fill: string; sd: number; wig?: number}> = ({S, H, fill, sd, wig = 0}) => {
  const E = ik(S, H, ARM, ARM, sd), C = ctrl(S, E, H);
  const reach = len2(sub(H, S)) > 2 * ARM - 0.5 ? add(S, mul(sub(H, S), (2 * ARM - 0.5) / len2(sub(H, S)))) : H;
  return <W><g><Tube d={`M ${P(S)} Q ${P(C)} ${P(reach)}`} w={29} fill={fill} />
    <Hand x={reach[0]} y={reach[1]} a={angOf(sub(reach, C))} fill={fill} wig={wig} />
    <ellipse cx={S[0]} cy={S[1]} rx={9} ry={9} fill={fill} /></g></W>;
};

export const Guy: React.FC<{t: number; g: GS; uid: string; mask?: string; legMask?: string}> = ({t, g, uid, mask, legMask}) => {
  const skin = skinOf(g.power), freshC = freshOf(g.power);
  const body = g.newC > 0.01 ? mixC(skin, freshC, g.newC) : skin;
  const legC = mixC(body, freshC, g.fresh);
  const dark = g.power === 'star' ? BLUE_DK : g.power === 'worm' ? TAN_DK : '#CFCAC2';
  // leg A
  const SAl = LS(-1), EA = ik(SAl, g.fA, LEG, LEG, 1), CA = ctrl(SAl, EA, g.fA);
  // leg B (grows: lb 0..1 of its length)
  const SBl = LS(1), EB = ik(SBl, g.fB, LEG, LEG, -1), CB = ctrl(SBl, EB, g.fB);
  const u = clamp(g.lb);
  const C1 = lp2(SBl, CB, u), E1 = qAt(SBl, CB, g.fB, u);
  const footS = eout(seg(u, 0.7, 1));
  const armGeo = (S: P2, H: P2, sd: number) => { const E = ik(S, H, ARM, ARM, sd); return ctrl(S, E, H); };
  const CAa = armGeo(SA, g.hA, armSd(g.hA, 1)), CBa = armGeo(SB, g.hB, armSd(g.hB, -1));
  const headT = `translate(0 ${NECK}) rotate(${g.tilt.toFixed(2)}) scale(${(1 + 0.08 * g.sq).toFixed(3)} ${(1 - 0.1 * g.sq).toFixed(3)})`;
  const xrOn = g.xr > 0.5;
  const legB = xrOn ? (
    <g>
      <Tube d={`M ${P(SBl)} Q ${P(CB)} ${P(g.fB)}`} w={30} fill={XNAVY} />
      <ellipse cx={g.fB[0] + 2} cy={g.fB[1] + 5} rx={23} ry={9.5} fill={XNAVY} stroke={INK} strokeWidth={6} />
      {/* bones: thigh bone, kneecap, shin bone, foot */}
      <path d={`M ${P(SBl)} L ${P(EB)}`} stroke={XBONE} strokeWidth={9} strokeLinecap="round" />
      <circle cx={SBl[0]} cy={SBl[1] + 2} r={7} fill={XBONE} />
      <circle cx={EB[0]} cy={EB[1]} r={6.5} fill={XBONE} />
      <path d={`M ${P(EB)} L ${P(add(g.fB, [0, -3]))}`} stroke={XBONE} strokeWidth={7.5} strokeLinecap="round" />
      <path d={`M ${g.fB[0] - 10} ${g.fB[1] + 5} L ${g.fB[0] + 16} ${g.fB[1] + 6}`} stroke={XBONE} strokeWidth={6} strokeLinecap="round" />
    </g>
  ) : u > 0.02 ? (
    <g>
      <Tube d={`M ${P(SBl)} Q ${P(C1)} ${P(E1)}`} w={30} fill={legC} />
      {footS > 0.02 ? <ellipse cx={g.fB[0] + 2} cy={g.fB[1] + 5} rx={23 * footS} ry={9.5 * footS} fill={legC} stroke={INK} strokeWidth={6} /> : null}
    </g>
  ) : null;
  const stump = u <= 0.02 && !xrOn ? <ellipse cx={SBl[0] + 2} cy={15} rx={15} ry={7} fill={freshC} stroke={INK} strokeWidth={4.5} /> : null;
  const armA = g.noArmA ? null : <g><Tube d={`M ${P(SA)} Q ${P(CAa)} ${P(g.hA)}`} w={29} fill={body} /><Hand x={g.hA[0]} y={g.hA[1]} a={angOf(sub(g.hA, CAa))} fill={body} wig={g.wig} /></g>;
  const armB = <g><Tube d={`M ${P(SB)} Q ${P(CBa)} ${P(g.hB)}`} w={29} fill={body} /><Hand x={g.hB[0]} y={g.hB[1]} a={angOf(sub(g.hB, CBa))} fill={body} wig={g.wig} /></g>;
  const faceFill = (g.power === 'axo' || g.power === 'plain') && g.newC < 0.01 ? 'url(#rgFace)' : body;
  return (
    <W><g mask={mask ? `url(#${mask})` : undefined}><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`}>
      <Tube d={`M ${P(SAl)} Q ${P(CA)} ${P(g.fA)}`} w={30} fill={body} />
      <ellipse cx={g.fA[0] - 2} cy={g.fA[1] + 5} rx={23} ry={9.5} fill={body} stroke={INK} strokeWidth={6} />
      <g mask={legMask ? `url(#${legMask})` : undefined}>{legB}</g>
      <BodyQuills k={g.quill ?? 0} t={t} />
      <path d={torsoD(47, -112, 13)} fill={body} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      {stump}
      {g.power === 'star' ? [[-24, -78], [20, -60], [-10, -30], [28, -14], [-30, -4]].map(([x, y], i) => <circle key={'bt' + i} cx={x} cy={y} r={4.5} fill={dark} />) : null}
      {g.power === 'worm' ? [[-22, -80], [24, -52], [-6, -24], [30, -10], [-32, -40]].map(([x, y], i) => <circle key={'st' + i} cx={x} cy={y} r={3.6} fill={dark} />) : null}
      {armA}
      {armB}
      <g transform={headT}>
        {g.power === 'axo' ? [-1, 1].map((sd) => HGILLS.map(([x, y, a, l], i) => <HeadGill key={sd + '-' + i} t={t} x={x} y={y} a={a} len={l} sd={sd} i={i} />)) : null}
        {g.power === 'worm' ? [-1, 1].map((sd) => <path key={'au' + sd} d={AURICLE(sd)} fill={body} stroke={INK} strokeWidth={6} strokeLinejoin="round" />) : null}
        <HeadQuills k={g.quill ?? 0} t={t} />
        <circle r={HEAD_R + 1} fill={faceFill} stroke={INK} strokeWidth={6.5} />
        {g.power === 'star' ? BUMPS.map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r={4} fill={dark} />) : null}
        {g.power === 'worm' ? SPECKS.map(([x, y], i) => <circle key={'s' + i} cx={x} cy={y} r={3.3} fill={dark} />) : null}
        {g.power === 'axo' ? [-1, 1].map((sd) => <ellipse key={'bl' + sd} cx={sd * 40} cy={14} rx={10} ry={6} fill={BLUSH} opacity={0.6} />) : null}
        <Face t={t} m={g.mood} look={g.look} cross={g.power === 'worm'} lidC={g.power === 'axo' || g.power === 'plain' ? FACE_C : body} />
      </g>
    </g></g></W>
  );
};

// porcupine quills on the guy: a fringe of cream spikes with dark tips round his head, shoulders, arms and sides (drawn behind him)
const QUILL_C = '#F3E6C8', QUILL_TIP = '#3A2E26';
const Spike: React.FC<{x: number; y: number; a: number; L: number}> = ({x, y, a, L}) => {
  const r = (a * Math.PI) / 180, ex = x + Math.cos(r) * L, ey = y + Math.sin(r) * L, nx = -Math.sin(r) * 5, ny = Math.cos(r) * 5;
  const tx = x + Math.cos(r) * L * 0.62, ty = y + Math.sin(r) * L * 0.62;
  return <g><path d={`M ${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)} Z`} fill={QUILL_C} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d={`M ${(tx + nx * 0.4).toFixed(1)} ${(ty + ny * 0.4).toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${(tx - nx * 0.4).toFixed(1)} ${(ty - ny * 0.4).toFixed(1)} Z`} fill={QUILL_TIP} /></g>;
};
export const HeadQuills: React.FC<{k: number; t: number}> = ({k, t}) => k < 0.01 ? null : <g>{Array.from({length: 13}, (_, i) => {
  const a = -180 + 15 + i * 12.5, r = (a * Math.PI) / 180, bob = 2 * Math.sin(t * 3 + i);
  return <Spike key={i} x={Math.cos(r) * 58} y={Math.sin(r) * 58} a={a} L={(30 + 12 * Math.sin(i * 1.7) ** 2 + bob) * k} />; })}</g>;
export const BodyQuills: React.FC<{k: number; t: number}> = ({k, t}) => k < 0.01 ? null : <g>{[
  ...Array.from({length: 7}, (_, i) => [-44, -100 + i * 16, 180 + 25 - i * 6]), ...Array.from({length: 7}, (_, i) => [44, -100 + i * 16, -25 + i * 6]),
  ...Array.from({length: 5}, (_, i) => [-30 + i * 15, -110, -90 + (i - 2) * 18])].map(([x, y, a], i) =>
  <Spike key={i} x={x} y={y} a={a + 3 * Math.sin(t * 2.5 + i)} L={(26 + 8 * Math.sin(i * 2.3) ** 2) * k} />)}</g>;

export const torsoD = (tw: number, top: number, bot: number) => {
  const h = bot - top, r1 = Math.min(34, h * 0.3), r2 = Math.min(29, h * 0.26), sw = tw * 0.6;
  return `M ${-sw} ${top} C ${-tw + 5} ${top + r1 * 0.18} ${-tw} ${top + r1 * 0.5} ${-tw} ${top + r1} L ${-tw + 1} ${bot - r2} Q ${-tw + 1} ${bot} ${-tw + r2} ${bot} ` +
    `L ${tw - r2} ${bot} Q ${tw - 1} ${bot} ${tw - 1} ${bot - r2} L ${tw} ${top + r1} C ${tw} ${top + r1 * 0.5} ${tw - 5} ${top + r1 * 0.18} ${sw} ${top} Z`;
};

/** an eraser mask: everything under the rubbed-out stroke disappears (u = how much of the path is done) */
const EraseMask: React.FC<{id: string; pts: P2[]; u: number; w: number}> = ({id, pts, u, w}) => (
  <mask id={id} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={8000} height={8000}>
    <rect x={-4000} y={-4000} width={8000} height={8000} fill="#FFFFFF" />
    {u > 0.001 ? <path d={polyD(pts)} stroke="#000000" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1}
      strokeDasharray={`${Math.min(1, u).toFixed(4)} 2`} /> : null}
  </mask>
);

// ---------- the eraser: a giant pencil, rubber end at (0, 0), leaning up to the right ----------
const Eraser: React.FC<{x: number; y: number; ang: number}> = ({x, y, ang}) => (
  <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(2)})`}>
    <rect x={-27} y={-1300} width={54} height={1200} fill={PENCIL} stroke={INK} strokeWidth={7} />
    <rect x={-8} y={-1296} width={16} height={1192} fill={PENCIL_LT} />
    <path d="M 10 -1296 V -104" stroke={PENCIL_DK} strokeWidth={6} />
    <rect x={-30} y={-116} width={60} height={56} rx={7} fill={FERRULE} stroke={INK} strokeWidth={7} />
    {[-100, -88, -76].map((yy) => <path key={yy} d={`M -28 ${yy} H 28`} stroke={FERRULE_DK} strokeWidth={4.5} />)}
    <path d="M -27 -62 L -27 -12 Q -27 4 -11 4 L 11 4 Q 27 4 27 -12 L 27 -62 Z" fill={RUBBER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -20 -10 Q 0 -3 20 -10" stroke={RUBBER_DK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M -15 -52 L -15 -24" stroke="#FFD0D8" strokeWidth={6} strokeLinecap="round" />
  </g></W>
);
type Rub = {t0: number; t1: number; pts: P2[]; floor: number; seed: number};
const PARK: P2 = [330, -640];
/** eraser tip position + angle; null when parked off-screen */
const eraserAt = (t: number, rubs: Rub[], extra: {t0: number; t1: number; from: P2; to: P2}[]): {x: number; y: number; ang: number} | null => {
  for (const r of rubs) {
    if (t >= r.t0 && t <= r.t1) { const p = along(r.pts, seg(t, r.t0, r.t1)); return {x: p[0], y: p[1], ang: 34 + 7 * Math.sin(t * 2 * Math.PI * 11)}; }
    const lead = 0.28;
    if (t >= r.t0 - lead && t < r.t0) { const p = lp2(PARK, r.pts[0], eout(seg(t, r.t0 - lead, r.t0))); return {x: p[0], y: p[1], ang: 30}; }
    if (t > r.t1 && t <= r.t1 + 0.32) { const p = lp2(r.pts[r.pts.length - 1], PARK, eio(seg(t, r.t1, r.t1 + 0.32))); return {x: p[0], y: p[1], ang: 38}; }
  }
  for (const e of extra) if (t >= e.t0 && t <= e.t1) { const p = lp2(e.from, e.to, eio(seg(t, e.t0, e.t1))); return {x: p[0], y: p[1], ang: 32}; }
  return null;
};
/** eraser crumbs flying off the rubber and falling to the floor */
export const Crumbs: React.FC<{t: number; rubs: Rub[]}> = ({t, rubs}) => (
  <W><g>{rubs.flatMap((r) => {
    if (t < r.t0 || t > r.t1 + 1.0) return [];
    const n = Math.max(6, Math.round((r.t1 - r.t0) * 26));
    return Array.from({length: n}, (_, i) => {
      const b = lerp(r.t0, r.t1, (i + 0.5) / n), u = t - b;
      if (u < 0 || u > 0.95) return null;
      const p0 = along(r.pts, seg(b, r.t0, r.t1));
      const vx = (rnd(r.seed + i) - 0.5) * 420, vy = -120 - 200 * rnd(r.seed + i * 3.1);
      let x = p0[0] + vx * u, y = p0[1] + vy * u + 900 * u * u;
      if (y > r.floor) { y = r.floor; x = p0[0] + vx * Math.min(u, 0.6); }
      const op = 1 - seg(u, 0.6, 0.95);
      return <g key={r.seed + '-' + i} opacity={op} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rnd(r.seed + i * 7) * 180 + u * 400).toFixed(0)})`}>
        <rect x={-8} y={-3.5} width={16} height={7} rx={3.5} fill={DUST} stroke={INK} strokeWidth={2.5} /></g>;
    });
  })}</g></W>
);

// ---------- the room: floor, baseboard, a plant ----------
const Room: React.FC = () => (
  <W><g>
    <rect x={-3000} y={0} width={6000} height={3000} fill={FLOOR} />
    {[34, 84, 156, 260].map((y, i) => <path key={'pl' + i} d={`M -3000 ${y} H 3000`} stroke={FLOOR_DK} strokeWidth={5} />)}
    {Array.from({length: 26}, (_, i) => { const row = i % 4, x = -1500 + i * 130 + (row % 2) * 65, y0 = [0, 34, 84, 156][row], y1 = [34, 84, 156, 260][row];
      return <path key={'j' + i} d={`M ${x} ${y0} V ${y1}`} stroke={FLOOR_DK} strokeWidth={4} />; })}
    <rect x={-3000} y={-18} width={6000} height={18} fill={BASE} />
    <path d="M -3000 -18 H 3000 M -3000 0 H 3000" stroke={INK} strokeWidth={6} />
    {/* a potted plant left of the stool */}
    <g transform="translate(-345 0)">
      {[[-26, -120, -20], [6, -150, 4], [30, -112, 24], [-6, -96, -6]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(0 -58) rotate(${r})`}><path d={`M 0 0 Q ${x - 22} ${y * 0.5} ${x} ${y} Q ${x + 24} ${y * 0.5} 0 0 Z`} fill="#7DBE5C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M 0 -4 Q ${x * 0.6} ${y * 0.55} ${x} ${y + 8}`} stroke="#4E9A3A" strokeWidth={3.5} fill="none" /></g>))}
      <path d="M -40 -64 L 40 -64 L 30 0 L -30 0 Z" fill="#D9774A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-46} y={-74} width={92} height={16} rx={5} fill="#E8885A" stroke={INK} strokeWidth={6} />
    </g>
  </g></W>
);

// ---------- the stool and what sits on it ----------
const STX = -170, SEAT = -115;
const Stool: React.FC = () => (
  <W><g>
    <path d={`M ${STX - 6} ${SEAT + 14} L ${STX - 2} -4`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <path d={`M ${STX - 6} ${SEAT + 14} L ${STX - 2} -4`} stroke={WOOD_DK} strokeWidth={9} strokeLinecap="round" />
    {[-1, 1].map((sd) => <g key={sd}><path d={`M ${STX + sd * 60} ${SEAT + 12} L ${STX + sd * 74} -6`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={`M ${STX + sd * 60} ${SEAT + 12} L ${STX + sd * 74} -6`} stroke={WOOD} strokeWidth={11} strokeLinecap="round" /></g>)}
    <path d={`M ${STX - 66} ${SEAT + 70} L ${STX + 66} ${SEAT + 70}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <path d={`M ${STX - 66} ${SEAT + 70} L ${STX + 66} ${SEAT + 70}`} stroke={WOOD} strokeWidth={6} strokeLinecap="round" />
    <rect x={STX - 84} y={SEAT} width={168} height={20} rx={9} fill={WOOD} stroke={INK} strokeWidth={6.5} />
    <path d={`M ${STX - 70} ${SEAT + 6} H ${STX + 60}`} stroke={WOOD_LT} strokeWidth={4} strokeLinecap="round" />
  </g></W>
);

// the axolotl (front view, origin under its middle) - from videos/axolotl
type AMood = 'smug' | 'happy' | 'laugh' | 'shock';
type AS = {x: number; y: number; s: number; mood: AMood; look: P2; wave: number};
const GILLS: [number, number, number, number][] = [[60, -208, -66, 74], [84, -184, -32, 84], [88, -154, 2, 70]];
const AxGill: React.FC<{t: number; x: number; y: number; a: number; len: number; sd: number; i: number}> = ({t, x, y, a, len, sd, i}) => {
  const ang = a + 6 * Math.sin(t * 2.6 + i * 1.3 + sd);
  return (
    <g transform={`translate(${sd * x} ${y}) scale(${sd} 1) rotate(${ang.toFixed(1)})`}>
      {Array.from({length: 6}, (_, j) => { const fx = (len * (j + 1)) / 7; return <path key={'o' + j} d={`M ${fx} -3 l 7 -12 M ${fx} 3 l 7 12`} stroke={INK} strokeWidth={8.5} strokeLinecap="round" />; })}
      <path d={`M 0 0 L ${len} 0`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
      {Array.from({length: 6}, (_, j) => { const fx = (len * (j + 1)) / 7; return <path key={'f' + j} d={`M ${fx} -3 l 7 -12 M ${fx} 3 l 7 12`} stroke={GILL_LT} strokeWidth={4.5} strokeLinecap="round" />; })}
      <path d={`M 0 0 L ${len} 0`} stroke={GILL} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};
const Axolotl: React.FC<{t: number; a: AS}> = ({t, a}) => {
  const tail = 10 * Math.sin(t * 2.2);
  const handOf = (sd: number): P2 => (sd > 0 && a.wave > 0 ? lp2([80, -40], [128 + 6 * Math.sin(t * 14), -172], a.wave) : [sd * 80, -40]);
  const footOf = (sd: number): P2 => [sd * 98, -8];
  const legTube = (S: P2, H: P2, key: string) => { const mid = lp2(S, H, 0.5); const C: P2 = [mid[0] + (H[1] - S[1]) * 0.12, mid[1] - Math.abs(H[0] - S[0]) * 0.18];
    return <Tube key={key} d={`M ${P(S)} Q ${P(C)} ${P(H)}`} w={25} fill={AXO} />; };
  const closed = a.mood === 'happy' || a.mood === 'laugh';
  const eye = (sd: number) => {
    const ex = sd * 43, ey = -174;
    if (closed) return <path key={sd} d={`M ${ex - 10} ${ey + 3} Q ${ex} ${ey - 9} ${ex + 10} ${ey + 3}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    const px = ex + a.look[0] * 2.5, py = ey + a.look[1] * 2.5;
    return <g key={sd}>
      {a.mood === 'shock' ? <circle cx={ex} cy={ey} r={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} /> : null}
      <circle cx={px} cy={py} r={a.mood === 'shock' ? 6 : 9} fill={INK} /><circle cx={px - 2.6} cy={py - 2.8} r={2.8} fill="#FFFFFF" />
      {a.mood === 'smug' ? <path d={lidPath(ex, ey, 10.5, 10.5, 0.48)} fill={AXO_DK} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
    </g>;
  };
  let mouth: React.ReactNode;
  if (a.mood === 'laugh') mouth = <g><path d="M -42 -142 Q 0 -94 42 -142 Q 0 -132 -42 -142 Z" fill="#7A2A3A" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={-114} rx={13} ry={6} fill={TONGUE} /></g>;
  else if (a.mood === 'shock') mouth = <ellipse cx={0} cy={-128} rx={9} ry={12} fill="#7A2A3A" stroke={INK} strokeWidth={4.5} />;
  else if (a.mood === 'smug') mouth = <path d="M -52 -142 Q -4 -112 50 -146" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else mouth = <path d="M -54 -142 Q 0 -110 54 -142" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  const brow = a.mood === 'smug' ? <g><path d="M 28 -198 Q 42 -208 58 -200" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /><path d="M -30 -192 L -56 -196" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></g> : null;
  return (
    <g transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) scale(${a.s})`}>
      <path d={`M 26 -52 C 100 -58 166 -96 ${206 + tail} -158 C ${196 + tail} -86 146 -22 36 -14 Z`} fill={AXO} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 70 -60 C 130 -72 176 -110 ${200 + tail} -150 C ${178 + tail} -116 136 -88 76 -76 Z`} fill={AXO_LT} />
      {[-1, 1].map((sd) => legTube([sd * 40, -36], footOf(sd), 'bl' + sd))}
      {[-1, 1].map((sd) => <Hand key={'bf' + sd} x={footOf(sd)[0]} y={footOf(sd)[1]} a={sd > 0 ? -10 : 190} nf={5} s={0.72} fill={AXO} r={11} />)}
      <ellipse cx={0} cy={-66} rx={64} ry={56} fill={AXO} stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-54} rx={42} ry={38} fill={AXO_LT} />
      {[-1, 1].map((sd) => GILLS.map(([x, y, ang, len], i) => <AxGill key={sd + '-' + i} t={t} x={x} y={y} a={ang} len={len} sd={sd} i={i} />))}
      <ellipse cx={0} cy={-164} rx={96} ry={66} fill={AXO} stroke={INK} strokeWidth={6} />
      {[-1, 1].map((sd) => <ellipse key={'c' + sd} cx={sd * 66} cy={-144} rx={13} ry={7.5} fill={BLUSH} opacity={0.75} />)}
      {eye(-1)}{eye(1)}{brow}{mouth}
      {[-1, 1].map((sd) => legTube([sd * 44, -96], handOf(sd), 'fl' + sd))}
      {[-1, 1].map((sd) => { const h = handOf(sd); const ang = sd > 0 && a.wave > 0.5 ? -80 : sd > 0 ? 70 : 110;
        return <Hand key={'fh' + sd} x={h[0]} y={h[1]} a={ang} nf={4} s={0.72} fill={AXO} r={12} />; })}
    </g>
  );
};
/** the fishbowl with the axolotl, on the stool */
const BOWL_R = 64, BOWL_CY = SEAT - 60, WATER_Y = SEAT - 92;
const Fishbowl: React.FC<{t: number; a: AS; uid: string}> = ({t, a, uid}) => {
  const op = BOWL_R * Math.sin((48 * Math.PI) / 180), oy = BOWL_CY - BOWL_R * Math.cos((48 * Math.PI) / 180);
  const bowlD = `M ${STX - op} ${oy} A ${BOWL_R} ${BOWL_R} 0 1 0 ${STX + op} ${oy}`;
  return (
    <W><g>
      <defs><clipPath id={`bowl${uid}`}><circle cx={STX} cy={BOWL_CY} r={BOWL_R - 3} /></clipPath></defs>
      <ellipse cx={STX} cy={SEAT - 1} rx={34} ry={6} fill="#CFE9F5" stroke={INK} strokeWidth={5} />
      <circle cx={STX} cy={BOWL_CY} r={BOWL_R} fill="#EAF6FB" />
      <g clipPath={`url(#bowl${uid})`}>
        <rect x={STX - 80} y={WATER_Y} width={160} height={120} fill={WATER} />
        {Array.from({length: 13}, (_, i) => <circle key={i} cx={STX - 48 + i * 8} cy={SEAT - 6 - (i % 3) * 3} r={6} fill={['#E8C26A', '#D9774A', '#9BC96A', '#B9B0A2'][i % 4]} stroke={INK} strokeWidth={2.5} />)}
        <Axolotl t={t} a={a} />
        {Array.from({length: 3}, (_, i) => { const u = ((t * 0.7 + i * 0.33) % 1); return <circle key={'bu' + i} cx={STX + 26 + 8 * Math.sin(t * 3 + i)} cy={SEAT - 20 - u * 60} r={4 + i} fill="#FFFFFF" stroke={INK} strokeWidth={2} opacity={1 - u} />; })}
      </g>
      <path d={`M ${STX - Math.sqrt(BOWL_R ** 2 - (WATER_Y - BOWL_CY) ** 2) + 4} ${WATER_Y} H ${STX + Math.sqrt(BOWL_R ** 2 - (WATER_Y - BOWL_CY) ** 2) - 4}`} stroke="#5BA9CF" strokeWidth={4} />
      <path d={bowlD} stroke={INK} strokeWidth={6.5} fill="none" />
      <ellipse cx={STX} cy={oy} rx={op} ry={8} fill="none" stroke={INK} strokeWidth={5.5} />
      <path d={`M ${STX + 36} ${BOWL_CY - 30} A 44 44 0 0 1 ${STX + 46} ${BOWL_CY + 8}`} stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g></W>
  );
};

// the blue starfish (Linckia): five long arms, standing on two of them like a person; origin at the disc centre
type SMood = 'smug' | 'wink' | 'happy';
const ARMS5 = [-90, -18, 54, 126, 198];
const StarG: React.FC<{s: number; mood: SMood; lens?: number[]; t: number}> = ({s, mood, lens = [96, 96, 92, 92, 96], t}) => {
  const tip = (a: number, L: number): P2 => [Math.cos((a * Math.PI) / 180) * L, Math.sin((a * Math.PI) / 180) * L];
  const armD = (i: number) => `M 0 0 L ${P(tip(ARMS5[i] + (i === 1 ? 6 * Math.sin(t * 3) : 0), lens[i]))}`;
  return (
    <g transform={`scale(${s})`}>
      {ARMS5.map((_, i) => <path key={'o' + i} d={armD(i)} stroke={INK} strokeWidth={56} strokeLinecap="round" />)}
      {ARMS5.map((_, i) => <path key={'f' + i} d={armD(i)} stroke={STARC} strokeWidth={43} strokeLinecap="round" />)}
      {ARMS5.map((a, i) => [0.45, 0.68, 0.88].map((f, j) => { const p = tip(a + (i === 1 ? 6 * Math.sin(t * 3) : 0), lens[i] * f); return <circle key={i + '-' + j} cx={p[0]} cy={p[1]} r={5} fill={STAR_DK} />; }))}
      {ARMS5.map((a, i) => { const p = tip(a + (i === 1 ? 6 * Math.sin(t * 3) : 0), lens[i] + 6); return <circle key={'t' + i} cx={p[0]} cy={p[1]} r={8} fill={STAR_LT} />; })}
      <circle r={38} fill={STARC} />
      {mood === 'happy' ? [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 14 - 8} -6 Q ${sd * 14} -14 ${sd * 14 + 8} -6`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />)
        : [-1, 1].map((sd) => <g key={sd}>
          {mood === 'wink' && sd > 0 ? <path d="M 6 -8 Q 14 -14 22 -8" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : <>
            <ellipse cx={sd * 14} cy={-8} rx={8} ry={10} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
            <circle cx={sd * 14 - 2} cy={-7} r={4.2} fill={INK} />
            {mood === 'smug' ? <path d={lidPath(sd * 14, -8, 8.5, 10.5, 0.45)} fill={STARC} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}</>}
        </g>)}
      <path d="M -14 12 Q 2 22 16 8" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** the comet: a lone arm with four tiny arms budding at its cut end */
const Comet: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 0 L 92 0" stroke={INK} strokeWidth={40} strokeLinecap="round" />
    {[-60, 20, 100, 170].map((a) => <path key={'o' + a} d={`M 0 0 L ${(Math.cos((a * Math.PI) / 180) * 20).toFixed(1)} ${(Math.sin((a * Math.PI) / 180) * 20).toFixed(1)}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />)}
    <path d="M 0 0 L 92 0" stroke={STARC} strokeWidth={28} strokeLinecap="round" />
    {[-60, 20, 100, 170].map((a) => <path key={'f' + a} d={`M 0 0 L ${(Math.cos((a * Math.PI) / 180) * 20).toFixed(1)} ${(Math.sin((a * Math.PI) / 180) * 20).toFixed(1)}`} stroke={STAR_LT} strokeWidth={11} strokeLinecap="round" />)}
    {[40, 62, 82].map((x2) => <circle key={x2} cx={x2} cy={0} r={4.5} fill={STAR_DK} />)}
  </g>
);
const Basin: React.FC<{t: number; mood: SMood; comet: number; star2: number}> = ({t, mood, comet, star2}) => (
  <W><g>
    <path d={`M ${STX - 86} ${SEAT - 44} Q ${STX - 80} ${SEAT} ${STX - 40} ${SEAT} L ${STX + 40} ${SEAT} Q ${STX + 80} ${SEAT} ${STX + 86} ${SEAT - 44} Z`} fill="#D9D2C6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={STX} cy={SEAT - 44} rx={86} ry={13} fill={WATER} stroke={INK} strokeWidth={5.5} />
    <path d={`M ${STX - 50} ${SEAT - 46} q 12 -6 24 0 M ${STX + 18} ${SEAT - 42} q 12 -6 24 0`} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d={`M ${STX - 72} ${SEAT - 44} Q ${STX - 66} ${SEAT - 88} ${STX - 30} ${SEAT - 84} Q ${STX - 8} ${SEAT - 80} ${STX - 12} ${SEAT - 44} Z`} fill="#B5AC9E" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <g transform={`translate(${STX - 6} ${SEAT - 112})`}><StarG s={0.62} mood={mood} t={t} /></g>
    {comet > 0.01 ? <Comet x={STX + 42} y={SEAT - 58} s={0.55 * comet} rot={-28} /> : null}
    {star2 > 0.01 ? <g transform={`translate(${STX + 58} ${SEAT - 92}) rotate(10)`}><StarG s={0.36 * star2} mood="happy" t={t + 1} /></g> : null}
  </g></W>
);

// the flatworm (planarian): standing up like a little mascot, origin at its tail tip
type WMood = 'smug' | 'shock' | 'happy';
const WORM_R: P2[] = [[0, 0], [12, -20], [23, -58], [31, -104], [33, -146], [29, -170], [27, -180], [62, -192], [70, -200], [46, -214], [24, -229], [0, -237]];
const WORM_PTS: P2[] = [...WORM_R, ...WORM_R.slice(1, -1).reverse().map(([x, y]) => [-x, y] as P2)];
const WORM_D = smoothD(WORM_PTS);
const Flatworm: React.FC<{x: number; y: number; s: number; mood: WMood; t: number}> = ({x, y, s, mood, t}) => {
  const sway = 3 * Math.sin(t * 2.2);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${sway.toFixed(2)}) scale(${s.toFixed(3)})`}>
      <path d={WORM_D} fill={WORM} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 0 -30 Q -3 -110 0 -170" stroke={WORM_LT} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
      {[[-14, -60], [12, -84], [-10, -126], [16, -140], [-18, -100], [8, -40], [-6, -156]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={4.5} fill={WORM_DK} />)}
      {[-1, 1].map((sd) => {
        const ex = sd * 14, ey = -200;
        if (mood === 'happy') return <path key={sd} d={`M ${ex - 8} ${ey + 2} Q ${ex} ${ey - 8} ${ex + 8} ${ey + 2}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
        return <g key={sd}>
          <ellipse cx={ex} cy={ey} rx={mood === 'shock' ? 10 : 9} ry={mood === 'shock' ? 11 : 9} fill="#FFFFFF" stroke={INK} strokeWidth={3.8} />
          <circle cx={ex - sd * 3.6} cy={ey + 1} r={4.4} fill={INK} />
          {mood === 'smug' ? <path d={lidPath(ex, ey, 9.5, 9.5, 0.45)} fill={WORM} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}
        </g>;
      })}
      {mood === 'smug' ? <path d="M 4 -218 Q 14 -226 24 -219 M -4 -214 L -22 -217" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};
const DISH_Y = SEAT - 12;
const Dish: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <W><g>
    <ellipse cx={STX} cy={DISH_Y} rx={78} ry={14} fill={WATER} stroke={INK} strokeWidth={5} />
    {children}
    <path d={`M ${STX - 78} ${DISH_Y} Q ${STX - 78} ${SEAT} ${STX - 64} ${SEAT} L ${STX + 64} ${SEAT} Q ${STX + 78} ${SEAT} ${STX + 78} ${DISH_Y}`} fill="#E8F5FB" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${STX - 78} ${DISH_Y} A 78 14 0 0 0 ${STX + 78} ${DISH_Y}`} fill="none" stroke={INK} strokeWidth={5} />
    <path d={`M ${STX - 50} ${SEAT - 5} H ${STX - 20}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
  </g></W>
);

// a crumb: a lumpy blob with two tiny cross eyes (his crumb is tan; the worm's is brown)
const CRUMB_PTS = (r: number): P2[] => Array.from({length: 9}, (_, i) => { const a = (i / 9) * Math.PI * 2; const k = 1 + 0.18 * Math.sin(i * 2.7 + 1) ; return [Math.cos(a) * r * k * 1.15, Math.sin(a) * r * k * 0.92] as P2; });
const CrumbG: React.FC<{r: number; fill: string; dark: string; blink?: number; eyes?: boolean}> = ({r, fill, dark, blink = 0, eyes = true}) => (
  <g>
    <path d={smoothD(CRUMB_PTS(r))} fill={fill} stroke={INK} strokeWidth={Math.max(2.5, r * 0.16)} strokeLinejoin="round" />
    {[[-0.45, 0.3], [0.5, 0.25], [0.1, 0.55]].map(([fx, fy], i) => <circle key={i} cx={fx * r} cy={fy * r} r={r * 0.09} fill={dark} />)}
    {eyes ? [-1, 1].map((sd) => blink > 0.5 ? <path key={sd} d={`M ${sd * r * 0.32 - r * 0.16} ${-r * 0.2} H ${sd * r * 0.32 + r * 0.16}`} stroke={INK} strokeWidth={r * 0.08} strokeLinecap="round" />
      : <g key={sd}><circle cx={sd * r * 0.32} cy={-r * 0.2} r={r * 0.2} fill="#FFFFFF" stroke={INK} strokeWidth={r * 0.06} />
        <circle cx={sd * r * 0.32 - sd * r * 0.08} cy={-r * 0.18} r={r * 0.09} fill={INK} /></g>) : null}
  </g>
);

// ---------- the cat: sitting, front view, paws at (0, 0) - from videos/cateyes ----------
type CMood = 'smug' | 'happy' | 'wide' | 'annoyed' | 'shock';
export type CS = {x: number; y: number; s: number; mood: CMood; look: P2; paw: number; pawTo: P2; tilt: number};
const almond = (rx: number, ry: number) => { const a = (rx * 0.62).toFixed(1), b = (ry * 1.32).toFixed(1); return `M ${-rx} 0 C -${a} -${b} ${a} -${b} ${rx} 0 C ${a} ${b} -${a} ${b} ${-rx} 0 Z`; };
const CatEye: React.FC<{x: number; y: number; rx: number; ry: number; look: P2; lid: number; pw: number; shut: boolean; id: string}> = ({x, y, rx, ry, look, lid, pw, shut, id}) => {
  if (shut) return <path d={`M ${x - rx} ${y + 5} Q ${x} ${y - ry * 0.95} ${x + rx} ${y + 5}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  const A = almond(rx, ry), px = look[0] * rx * 0.26, py = look[1] * ry * 0.2, ly = -ry * 1.05 + 2.1 * ry * lid;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><path d={A} /></clipPath></defs>
      <path d={A} fill={IRIS} />
      <g clipPath={`url(#${id})`}>
        <path d={A} fill="none" stroke={IRIS_DK} strokeWidth={rx * 0.32} opacity={0.6} />
        <ellipse cx={px} cy={py} rx={lerp(rx * 0.12, rx * 0.5, pw)} ry={ry * 0.9} fill={INK} />
        <circle cx={px - rx * 0.3} cy={py - ry * 0.42} r={rx * 0.15} fill="#FFFFFF" />
        {lid > 0.01 ? <path d={`M ${-rx - 6} ${-ry * 2} H ${rx + 6} V ${ly.toFixed(1)} H ${-rx - 6} Z`} fill={CATC} /> : null}
        {lid > 0.01 ? <path d={`M ${-rx - 6} ${ly.toFixed(1)} H ${rx + 6}`} stroke={INK} strokeWidth={4.5} /> : null}
      </g>
      <path d={A} fill="none" stroke={INK} strokeWidth={4.8} strokeLinejoin="round" />
    </g>
  );
};
export const Cat: React.FC<{t: number; c: CS; uid: string}> = ({t, c, uid}) => {
  const m = c.mood;
  const sw = 12 * Math.sin(t * 2.4);
  const tailPts = cbez([42, -20], [104, -8], [124 + sw * 0.4, -92], [92 + sw, -142]);
  const pw = c.paw > 0.01 ? eio(clamp(c.paw)) : 0;
  const pawRest: P2 = [-20, -8], pawS: P2 = [-20, -90];
  const pawP = lp2(pawRest, c.pawTo, pw);
  const E = lp2(pawS, pawP, 0.5);
  const pawD = `M ${P(pawS)} Q ${P(ctrl(pawS, E, pawP))} ${P(pawP)}`;
  const lid = m === 'smug' ? 0.45 : m === 'annoyed' ? 0.5 : 0;
  const pupil = m === 'wide' ? 0.75 : m === 'shock' ? 0.15 : 0.32;
  let mouth: React.ReactNode;
  if (m === 'shock') mouth = <ellipse cx={0} cy={31} rx={8} ry={10} fill="#5A2328" stroke={INK} strokeWidth={4} />;
  else if (m === 'annoyed') mouth = <path d="M -11 27 L 11 27" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
  else if (m === 'smug') mouth = <path d="M -13 24 Q -6 31 0 24 Q 7 30 15 20" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  else mouth = <path d="M -13 23 Q -6 31 0 23 Q 6 31 13 23" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const brows = m === 'smug' ? 'M -42 -32 L -17 -30 M 16 -37 Q 28 -45 41 -38' : m === 'annoyed' ? 'M -42 -38 L -15 -28 M 15 -28 L 42 -38' : m === 'shock' ? 'M -41 -40 Q -28 -48 -15 -41 M 15 -41 Q 28 -48 41 -40' : '';
  return (
    <W><g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.s.toFixed(3)})`}>
      <path d={taper(tailPts, 22, 14)} fill={CATC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[0.42, 0.64, 0.86].map((u, i) => { const q = tailPts[Math.round(u * (tailPts.length - 1))]; return <circle key={i} cx={q[0]} cy={q[1]} r={5} fill={CAT_ST} />; })}
      <ellipse cx={-50} cy={-30} rx={30} ry={32} fill={CATC} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={50} cy={-30} rx={30} ry={32} fill={CATC} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={0} cy={-68} rx={56} ry={68} fill={CATC} stroke={INK} strokeWidth={7} />
      <path d="M -42 -100 Q -32 -92 -28 -78 M 42 -100 Q 32 -92 28 -78 M -52 -62 Q -42 -56 -38 -44 M 52 -62 Q 42 -56 38 -44" stroke={CAT_ST} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-72} rx={28} ry={44} fill={CAT_LT} />
      {[-1, 1].map((sd) => (pw > 0.01 && sd === -1) ? null : <g key={sd}>
        <rect x={sd * 20 - 11} y={-80} width={22} height={76} rx={11} fill={CATC} stroke={INK} strokeWidth={6} />
        <ellipse cx={sd * 20} cy={-6} rx={16} ry={9} fill={CAT_LT} stroke={INK} strokeWidth={4.5} />
      </g>)}
      {pw > 0.01 ? <g>
        <path d={pawD} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={pawD} stroke={CATC} strokeWidth={15} fill="none" strokeLinecap="round" />
        <circle cx={pawP[0]} cy={pawP[1]} r={15} fill={CAT_LT} stroke={INK} strokeWidth={4.5} />
      </g> : null}
      <g transform={`translate(0 -158) rotate(${c.tilt.toFixed(2)})`}>
        <path d="M -62 -24 L -52 -86 L -14 -50 Z" fill={CATC} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /><path d="M -53 -36 L -48 -71 L -25 -50 Z" fill={CAT_PINK} />
        <path d="M 62 -24 L 52 -86 L 14 -50 Z" fill={CATC} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" /><path d="M 53 -36 L 48 -71 L 25 -50 Z" fill={CAT_PINK} />
        <path d="M -58 4 L -82 16 L -60 28 Z M 58 4 L 82 16 L 60 28 Z" fill={CATC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={66} ry={56} fill={CATC} stroke={INK} strokeWidth={7} />
        <path d="M -12 -54 L -9 -38 M 0 -56 L 0 -39 M 12 -54 L 9 -38 M -65 -2 L -48 1 M -63 11 L -48 9 M 65 -2 L 48 1 M 63 11 L 48 9" stroke={CAT_ST} strokeWidth={5.5} strokeLinecap="round" />
        <ellipse cx={-12} cy={20} rx={17} ry={13} fill={CAT_LT} /><ellipse cx={12} cy={20} rx={17} ry={13} fill={CAT_LT} />
        <CatEye x={-27} y={-6} rx={21} ry={17} look={c.look} lid={lid} pw={pupil} shut={m === 'happy'} id={`ce${uid}l`} />
        <CatEye x={27} y={-6} rx={21} ry={17} look={c.look} lid={lid} pw={pupil} shut={m === 'happy'} id={`ce${uid}r`} />
        {brows ? <path d={brows} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : null}
        <path d="M -8 9 L 8 9 L 0 18 Z" fill={CAT_PINK} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {mouth}
        <path d="M -26 18 L -82 8 M -26 23 L -84 22 M -26 28 L -80 36 M 26 18 L 82 8 M 26 23 L 84 22 M 26 28 L 80 36" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      </g>
    </g></W>
  );
};

// ---------- macro props (the tiny-him shots) ----------
const MacroRoom: React.FC = () => (
  <W><g>
    <rect x={-3000} y={0} width={6000} height={3000} fill={FLOOR} />
    {[120, 330].map((y, i) => <path key={'pl' + i} d={`M -3000 ${y} H 3000`} stroke={FLOOR_DK} strokeWidth={7} />)}
    {[-520, 140, 760].map((x, i) => <path key={'j' + i} d={`M ${x} 0 V 120`} stroke={FLOOR_DK} strokeWidth={6} />)}
    {[-180, 470].map((x, i) => <path key={'k' + i} d={`M ${x} 120 V 330`} stroke={FLOOR_DK} strokeWidth={6} />)}
    <rect x={-3000} y={-150} width={6000} height={150} fill={BASE} />
    <path d="M -3000 -150 H 3000 M -3000 0 H 3000" stroke={INK} strokeWidth={7} />
    <path d="M -3000 -128 H 3000" stroke="#E9E2D2" strokeWidth={5} />
    {/* a giant stool leg in the background */}
    <path d="M -430 -2400 L -400 0" stroke={INK} strokeWidth={118} strokeLinecap="round" />
    <path d="M -430 -2400 L -400 0" stroke={WOOD} strokeWidth={102} />
    <path d="M -446 -2400 L -418 0" stroke={WOOD_LT} strokeWidth={12} />
    <ellipse cx={-400} cy={2} rx={58} ry={12} fill={WOOD_DK} stroke={INK} strokeWidth={7} />
  </g></W>
);
const Donut: React.FC<{x: number; y: number; s?: number; sq?: number}> = ({x, y, s = 1, sq = 0}) => (
  <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * (1 + 0.12 * sq)).toFixed(3)} ${(s * (1 - 0.14 * sq)).toFixed(3)})`}>
    <ellipse cx={0} cy={-26} rx={64} ry={30} fill={DOUGH} stroke={INK} strokeWidth={7} />
    <path d="M -60 -32 Q -56 -56 0 -58 Q 56 -56 60 -32 Q 50 -14 36 -22 Q 20 -10 4 -20 Q -14 -8 -30 -20 Q -48 -12 -60 -32 Z" fill={ICING} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={-38} rx={20} ry={8} fill={DOUGH_DK} stroke={INK} strokeWidth={5} />
    {[[-38, -44, 20], [-20, -50, -30], [24, -50, 40], [40, -40, -10], [-46, -34, 70], [12, -30, 10]].map(([sx, sy, r], i) =>
      <rect key={i} x={sx - 6} y={sy - 2.5} width={12} height={5} rx={2.5} fill={['#FFFFFF', '#7FD3F0', '#FFD43B', '#9BC96A'][i % 4]} transform={`rotate(${r} ${sx} ${sy})`} />)}
    <path d="M -50 -40 Q -40 -48 -28 -50" stroke={ICING_DK} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g></W>
);
const RULER_X = -150, RULER_H = 254;      // a 30 cm ruler standing up (8.47 units a cm at the tiny-him scale)
const Ruler: React.FC<{t: number; mark: number}> = ({mark}) => (
  <W><g>
    <rect x={RULER_X - 24} y={-RULER_H} width={48} height={RULER_H} rx={6} fill={RULER_C} stroke={INK} strokeWidth={6} />
    {Array.from({length: 31}, (_, i) => { const y = -i * (RULER_H / 30); const L = i % 5 === 0 ? 22 : 11;
      return <path key={i} d={`M ${RULER_X + 24} ${y.toFixed(1)} h ${-L}`} stroke={INK} strokeWidth={i % 5 === 0 ? 3.6 : 2.4} />; })}
    {[5, 10, 15, 20, 25].map((c2) => <text key={c2} x={RULER_X - 10} y={-c2 * (RULER_H / 30) + 6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={16} fill={INK}>{c2}</text>)}
    {mark > 0.01 ? <g transform={`translate(${RULER_X} ${(-27 * (RULER_H / 30)).toFixed(1)}) scale(${mark})`}>
      <path d="M -34 0 H 30" stroke={RED} strokeWidth={8} strokeLinecap="round" />
    </g> : null}
  </g></W>
);

