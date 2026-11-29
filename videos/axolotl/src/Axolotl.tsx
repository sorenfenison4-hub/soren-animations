// "What if you could regrow limbs like an axolotl?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: on a riverbank a crocodile lunges out of the water and CHOMPs his arm off (CHOMP on frame 0) while he grins beside a
// smug axolotl; a new pink arm shoots out of the stump (the power at its best). The croc keeps its mouth at the stump and every
// regrowth grows right back into it: CHOMP 2, 3, 4, 5, faster and faster, each new arm smaller (BITES 1 -> 5); the fifth time
// only a little bud comes, it stops and scars over. 2.24 close-up: his face and the scarred stump (SCAR, FOR GOOD).
// 3.72 the axolotl lifts its leg and wiggles its fingers (EASY); 4.30 X-RAY: AXOLOTL LEG - a BUD on the cut, the leg grows out
// of it, BONES, four fingers, DAYS 0 -> 42 (6 WEEKS). 8.52 SAME LEG, 5 CUTS: scissors snip one leg at the same spot five times,
// each regrowth worse, the last one only a scar. 11.66 the croc waits at the bank in a bib - nothing grows (STOPPED), it sobs
// (laugh). 13.52 X-RAY: YOUR ARM - a scar caps the bone (JUST A SCAR). 14.86 he hides his last arm behind his back and tiptoes
// off, the croc follows him and lunges -> the loop push to frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, HEAD_R, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sky, pen} from './lib/kit';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, the rest at 1.12; word times refined to the loudness
// chunks with scripts/refine_words.py) - src/data/words.json. Last word ends 17.84 s; + 0.86 s for the loop push.
export const DURATION = 18.70;
export const T = {
  regrow: 0.11, axolotl: 0.86, and: 1.64, lose: 2.27, arm: 2.56, good: 2.90,
  an: 3.84, axolotl2: 3.97, can: 4.57, grow: 4.73, back: 4.86, whole: 5.30, leg: 5.62, bones: 6.38, all: 6.67, six: 7.56, weeks: 7.80,
  but: 8.77, scientists: 8.97, cut: 9.49, same: 9.85, leg2: 10.01, off: 10.21, five: 10.63, times: 10.81,
  many: 11.90, stopped: 12.20, growing: 12.53, back2: 12.75,
  just: 13.66, scar: 13.99,
  so: 14.96, now: 15.23, he: 15.75, hides: 15.94, last: 16.38, arm2: 16.76, crocodile: 17.08,
  cta: 12.30,
};
// shots (hard cuts)
const S2 = 2.24, S3 = 3.72, S4 = 8.52, S5 = 11.66, S6 = 13.52, S7 = 14.86;
const PUSH = DURATION - LOOP_DUR;
// the hook: five snaps; the arm pops off POPD after each; regrowth k grows between GROW[k]
const CH = [0, 0.98, 1.40, 1.74, 2.06];
const POPD = 0.07;
const GROW: [number, number][] = [[0.30, 0.56], [1.08, 1.26], [1.50, 1.63], [1.83, 1.94]];
const RSZ = [1, 0.9, 0.66, 0.4], RNF = [4, 3, 2, 1];
const BUD0 = 2.13, BUD1 = 2.21, SCAR0 = 2.22, SCAR1 = 2.5;
const DROP0 = 0.16, DROP1 = 0.42, RISE0 = 0.78;                     // the croc after snap 1: back into the water, then up again
const SHOW0 = 0.58, SHOW1 = 0.74, OFFER0 = 0.78, OFFER1 = 0.94;      // he lifts the new arm, wiggles it, holds it out again
const LEAVE0 = 2.32, LEAVE1 = 2.66;                                  // nothing grows: the croc sinks back (seen in the close-up)
// the axolotl + X-ray A
const AXW0 = 3.86;
const XA_IN = 4.30, BUD_A = 4.73, GROW_A0 = 5.15, GROW_A1 = 6.3, BONE_A = 6.38, FING_A0 = 6.5, FING_A1 = 6.95, XA_OUT = 8.40;
const DAYS0 = 4.8, DAYS1 = 7.75;
// X-ray B: five cuts
const XB_IN = 8.6, XB_OUT = 11.56;
const CUTS = [9.49, 9.9, 10.22, 10.54, 10.84];
// the croc in a bib
const OPEN5 = 11.8, TRY5 = 12.0, STOP5 = 12.2, SAD5 = 12.42, SOB5 = 12.66;
// X-ray C: your arm
const XC_IN = 13.56, SCARC0 = 13.66, SCARC1 = 14.04, BUMPC = 14.12;
// the ending
const HIDE0 = 15.22, HIDE1 = 15.52, TIP0 = 15.84, TIP1 = 17.16, TUCK = 16.22, LUNGE0 = 17.36, LUNGE1 = 17.92;

const GOLD = '#FFD43B', RED = '#E2453C', WHITE = '#FFFFFF', FACE_C = '#F1EFEA';
const AXO = '#F8B4C8', AXO_DK = '#E58BA6', AXO_LT = '#FFE3EC', GILL = '#E4507A', GILL_LT = '#FF9DB8', NEW_C = '#FCE3EB', BLUSH = '#F28DB0';
const CROC = '#77B24F', CROC_DK = '#558E37', CROC_LT = '#DCEBA8', MOUTH_C = '#B5434E', TONGUE = '#EC8597';
const GRASS = '#C4E6A2', GRASS_DK = '#8EC56E', GRASS_FAR = '#D7EDBD', MUD = '#C09166', MUD_DK = '#9A6E45';
const WATER = '#86CBE8', WATER_DK = '#77C0E0', WATER_FR = '#A7DCF2';
const XNAVY = '#151C40', XLINE = '#7F93D1', XFILL = '#2E3B7E', XBONE = '#DCE6FF';
const SCAR_C = '#E06C80', SCAR_DK = '#B8475C';

type P2 = [number, number];
const P = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const mul = (a: P2, k: number): P2 => [a[0] * k, a[1] * k];
const lp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rot2 = (p: P2, deg: number): P2 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const angOf = (v: P2) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
const len2 = (v: P2) => Math.hypot(v[0], v[1]);
const inS = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
const pulse = (t: number, a: number, d: number) => popIn(t, a, 0.24) * (1 - seg(t, a + d, a + d + 0.16));
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixC = (a: string, b: string, u: number) => { const A = hx(a), B = hx(b), k = clamp(u); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };

// ---------- stickers ----------
const Txt: React.FC<{x: number; y: number; s: number; text: string; size?: number; rot?: number; fill?: string}> = ({x, y, s, text, size = 80, rot = 0, fill = '#FFFFFF'}) => s > 0.01 ? (
  <W><text x={0} y={0} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`} textAnchor="middle" dominantBaseline="middle"
    fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round"
    style={{paintOrder: 'stroke'}} letterSpacing={-1}>{text}</text></W>) : null;
const Card: React.FC<{text: string; top: number; color?: string; fg?: string; s?: number; rot?: number; size?: number; left?: number}> = ({text, top, color = '#fff', fg = INK, s = 1, rot = -3, size = 54, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: fg, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: size, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const CountBox: React.FC<{label: string; val: string; sub2?: string; col: string; s: number; top: number; left?: number; bump?: number; scale?: number}> = ({label, val, sub2, col, s, top, left = 540, bump = 0, scale = 1}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${s * scale * (1 + 0.1 * bump)})`, background: '#FFFDF6', border: `9px solid ${INK}`,
    borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '4px 36px 10px', textAlign: 'center', minWidth: 300, fontFamily: FONT, color: INK, whiteSpace: 'nowrap'}}>
    <div style={{fontWeight: 900, fontSize: 42, lineHeight: 1.1}}>{label}</div>
    <div style={{fontWeight: 900, fontSize: 118, lineHeight: 1, color: col}}>{val}</div>
    {sub2 ? <div style={{fontWeight: 900, fontSize: 36, lineHeight: 1.1}}>{sub2}</div> : null}
  </div>
) : null;

// ---------- limbs ----------
const ik = (A: P2, F: P2, L1: number, L2: number, bend: number): P2 => {
  const dx = F[0] - A[0], dy = F[1] - A[1], D = Math.hypot(dx, dy) || 1;
  const d = Math.min(D, L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / D, uy = dy / D;
  return [A[0] + ux * a - uy * h * bend, A[1] + uy * a + ux * h * bend];
};
const L_ARM = 77, U_CUT = 0.27, SHY = -90, NECK = -165;
const SA_L: P2 = [-38, SHY], SB_L: P2 = [38, SHY];
/** a two-bone limb as one quadratic: S -> (bent at the IK elbow) -> H; q(u) walks along it */
const armGeo = (S: P2, H: P2, sd: number) => {
  const E = ik(S, H, L_ARM, L_ARM, sd);
  const C: P2 = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2];
  const q = (u: number): P2 => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [a * S[0] + b * C[0] + c * H[0], a * S[1] + b * C[1] + c * H[1]]; };
  return {E, C, q};
};
const Tube: React.FC<{d: string; w: number; fill: string; ink?: string}> = ({d, w, fill, ink = INK}) => (
  <g><path d={d} stroke={ink} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={fill} strokeWidth={Math.max(1, w - 11)} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const torsoD = (tw: number, top: number, bot: number) => {
  const h = bot - top, r1 = Math.min(34, h * 0.3), r2 = Math.min(29, h * 0.26), sw = tw * 0.6;
  return `M ${-sw} ${top} C ${-tw + 5} ${top + r1 * 0.18} ${-tw} ${top + r1 * 0.5} ${-tw} ${top + r1} L ${-tw + 1} ${bot - r2} Q ${-tw + 1} ${bot} ${-tw + r2} ${bot} ` +
    `L ${tw - r2} ${bot} Q ${tw - 1} ${bot} ${tw - 1} ${bot - r2} L ${tw} ${top + r1} C ${tw} ${top + r1 * 0.5} ${tw - 5} ${top + r1 * 0.18} ${sw} ${top} Z`;
};
const lidPath = (ex: number, ey: number, rx: number, ry: number, h: number) => {
  const y = ey - ry + 2 * ry * h, w = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return `M ${ex - rx} ${ey} A ${rx} ${ry} 0 0 1 ${ex + rx} ${ey} L ${ex + w} ${y} L ${ex - w} ${y} Z`;
};
// fingers: [angle, length]; the 4-finger hand has a short thumb
const FING: Record<number, [number, number][]> = {
  5: [[-58, 10], [-29, 12], [0, 13], [29, 12], [58, 10]],
  4: [[-74, 10], [-26, 14], [2, 15], [30, 14]],
  3: [[-28, 14], [0, 15], [28, 14]],
  2: [[-16, 14], [16, 14]],
  1: [[0, 13]],
  0: [],
};
const Hand: React.FC<{x: number; y: number; a: number; nf: number; s?: number; fill?: string; wig?: number; r?: number}> = ({x, y, a, nf, s = 1, fill = WHITE, wig = 0, r = 13}) => s > 0.03 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`}>
    {(FING[nf] ?? []).map(([fa, fl], i) => <g key={i} transform={`rotate(${(fa + wig * Math.sin(i * 2.1 + 0.5)).toFixed(1)})`}>
      <rect x={r * 0.4} y={-5} width={fl + r * 0.5} height={10} rx={5} fill={fill} stroke={INK} strokeWidth={4.5} /></g>)}
    <circle r={r} fill={fill} stroke={INK} strokeWidth={5.5} />
  </g>
) : null;
/** quick burst lines (an arm popping off) */
const Burst: React.FC<{x: number; y: number; u: number; r?: number; n?: number; color?: string}> = ({x, y, u, r = 34, n = 7, color = INK}) => u > 0 && u < 1 ? (
  <g>{Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4, r0 = r * (0.5 + 0.9 * u), r1 = r * (0.8 + 1.3 * u);
    return <path key={i} d={`M ${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L ${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)}`}
      stroke={color} strokeWidth={6 * (1 - u)} strokeLinecap="round" />;
  })}</g>
) : null;
const Drops: React.FC<{t: number; t0: number; x: number; y: number; n: number; color: string; seed: number; spd?: number; r?: number; floor?: number; life?: number; spread?: number}> =
  ({t, t0, x, y, n, color, seed, spd = 300, r = 8, floor = 9999, life = 0.8, spread = 120}) => {
  const u = t - t0;
  if (u < 0 || u > life) return null;
  return <g>{Array.from({length: n}, (_, i) => {
    const a = ((-90 - spread / 2 + spread * rnd(seed + i)) * Math.PI) / 180, v = spd * (0.6 + 0.6 * rnd(seed + i * 3));
    const px = x + Math.cos(a) * v * u, py = Math.min(floor, y + Math.sin(a) * v * u + 1000 * u * u);
    const rr = r * (0.6 + 0.6 * rnd(seed + i * 7)) * (1 - u / life);
    return rr > 0.5 ? <circle key={i} cx={px} cy={py} r={rr} fill={color} stroke={INK} strokeWidth={2.5} /> : null;
  })}</g>;
};

// ---------- his face ----------
type Mood = 'joy' | 'happy' | 'grin' | 'smug' | 'pop' | 'worry' | 'oof' | 'focus' | 'whistle' | 'sad';
const Face: React.FC<{t: number; m: Mood; look: P2}> = ({t, m, look}) => {
  const eye = (sd: number) => {
    const ex = sd * 24, ey = -12;
    if (m === 'joy' || m === 'happy' || m === 'grin') return <path key={sd} d={`M ${ex - 12} ${ey + 4} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 4}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (m === 'oof') return <path key={sd} d={`M ${ex + 11 * sd} ${ey - 9} L ${ex - 8 * sd} ${ey} L ${ex + 11 * sd} ${ey + 9}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const big = m === 'pop' ? 1.3 : m === 'worry' || m === 'sad' ? 1.1 : 1;
    const rx = 12 * big, ry = 15 * big;
    const lid = m === 'focus' ? 0.34 : m === 'smug' ? 0.46 : m === 'sad' ? 0.32 : m === 'whistle' ? 0.22 : 0;
    const px = ex + look[0] * 4.5, py = ey + look[1] * 5;
    return (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
        <circle cx={px} cy={py + lid * 6} r={m === 'pop' ? 5 : 6.3} fill={INK} />
        <circle cx={px - 1.5} cy={py - 2 + lid * 6} r={2} fill="#fff" />
        {lid ? <path d={lidPath(ex, ey, rx + 0.5, ry + 0.5, lid)} fill={FACE_C} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      </g>
    );
  };
  const brow = (sd: number) => {
    let d = `M ${sd * 12} -44 Q ${sd * 24} -52 ${sd * 37} -46`;
    if (m === 'focus') d = `M ${sd * 10} -34 L ${sd * 37} -42`;
    else if (m === 'oof') d = `M ${sd * 8} -32 L ${sd * 36} -44`;
    else if (m === 'worry' || m === 'sad') d = `M ${sd * 10} -48 L ${sd * 36} -37`;
    else if (m === 'pop') d = `M ${sd * 12} -56 Q ${sd * 25} -66 ${sd * 38} -58`;
    else if (m === 'whistle') d = `M ${sd * 12} -52 Q ${sd * 24} -60 ${sd * 37} -54`;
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
  else if (m === 'whistle') mouth = <g><ellipse cx={8} cy={10} rx={7} ry={8} fill="#5A2328" stroke={INK} strokeWidth={4.5} /></g>;
  else if (m === 'sad') mouth = <path d="M -16 16 Q 0 4 16 16" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'oof') mouth = <g><path d="M -31 2 Q -16 -6 0 0 Q 16 -6 31 2 L 29 18 Q 14 26 0 20 Q -14 26 -29 18 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -30 10 Q -15 4 0 10 Q 15 4 30 10 M -18 0 V 22 M -6 2 V 21 M 6 2 V 21 M 18 0 V 22" stroke={INK} strokeWidth={3} fill="none" /></g>;
  else if (m === 'pop') mouth = <g><ellipse cx={0} cy={12} rx={17} ry={21} fill="#5A2328" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={23} rx={9} ry={6} fill="#E4677A" /></g>;
  else mouth = <path d="M -18 10 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;   // worry
  return <g>{eye(-1)}{eye(1)}{brow(-1)}{brow(1)}<g transform="translate(0 28)">{mouth}</g></g>;
};

// ---------- the guy: front view, hip at (x, y); arm B (screen right) is the axolotl arm ----------
type GS = {x: number; y: number; mood: Mood; look: P2; tilt: number; sq: number; hA: P2; hB: P2; fA: P2; fB: P2;
  cut: boolean; len: number; sz: number; nf: number; fresh: number; bud: number; scar: number; aBack: number; note: number; wig: number; shy: number};
const GX = -110, GY = -82;
const HB_OFFER: P2 = [150, 0];            // arm B held out low over the water, into the croc's mouth
const HB_SHOW: P2 = [118, -208];          // the new arm lifted to show it off
const HB_LOOK: P2 = [60, -232];           // the stump held up beside his face (close-up)
const HB_HANG: P2 = [66, 46];             // the stump hanging
const HA_REST: P2 = [-54, 54];
const HA_BACK: P2 = [0, -60];             // his last arm behind his back (the elbow pokes out)
const HA_SHRUG: P2 = [-104, -112];
const G0: GS = {x: GX, y: GY, mood: 'joy', look: [0.9, 0.2], tilt: 0, sq: 0, hA: HA_REST, hB: HB_OFFER, fA: [-26, 70], fB: [26, 70],
  cut: false, len: 0, sz: 1, nf: 4, fresh: 0, bud: 0, scar: 0, aBack: 0, note: 0, wig: 0, shy: 0};
const sdB = (h: P2) => (h[1] > SHY ? -1 : 1);
/** the cut point (local) and the direction of the arm there, for a hand target */
const cutOf = (hB: P2) => { const {C, q} = armGeo(SB_L, hB, sdB(hB)); const Pc = q(U_CUT); return {Pc, dir: angOf(sub(lp2(C, hB, U_CUT), Pc)), C}; };
const OFFER_CUT = cutOf(HB_OFFER);
const P_W: P2 = [GX + OFFER_CUT.Pc[0], GY + OFFER_CUT.Pc[1]];                 // the cut point in the world (offer pose)
const CROC_ANG = angOf(sub(HB_OFFER, OFFER_CUT.Pc));                          // the croc's jaws lie along the rest of the arm

const ArmB: React.FC<{g: GS}> = ({g}) => {
  const {C, q} = armGeo(SB_L, g.hB, sdB(g.hB));
  if (!g.cut) return <g><Tube d={`M ${P(SB_L)} Q ${P(C)} ${P(g.hB)}`} w={29} fill={WHITE} /><Hand x={g.hB[0]} y={g.hB[1]} a={angOf(sub(g.hB, C))} nf={4} wig={g.wig} /></g>;
  const Pc = q(U_CUT), c1 = lp2(SB_L, C, U_CUT), c2 = lp2(C, g.hB, U_CUT);
  const dir = angOf(sub(c2, Pc)), du: P2 = rot2([1, 0], dir);
  const k = g.len * g.sz;
  const fill = mixC(NEW_C, AXO, g.fresh);
  const C2 = add(Pc, mul(sub(c2, Pc), k)), H2 = add(Pc, mul(sub(g.hB, Pc), k));
  return (
    <g>
      {k > 0.02 ? <g>
        <Tube d={`M ${P(Pc)} Q ${P(C2)} ${P(H2)}`} w={29 * (0.6 + 0.4 * g.sz)} fill={fill} />
        <Hand x={H2[0]} y={H2[1]} a={angOf(sub(H2, C2))} nf={g.nf} s={Math.min(1, g.len * 1.4) * (0.5 + 0.5 * g.sz)} fill={fill} wig={g.wig} />
      </g> : null}
      {g.bud > 0.02 ? <circle cx={Pc[0] + du[0] * 9 * g.bud} cy={Pc[1] + du[1] * 9 * g.bud} r={11 * g.bud} fill={AXO} stroke={INK} strokeWidth={4.5} /> : null}
      <Tube d={`M ${P(SB_L)} Q ${P(c1)} ${P(Pc)}`} w={29} fill={WHITE} />
      {k <= 0.02 && g.scar < 0.5 ? <ellipse cx={Pc[0] + du[0] * 3} cy={Pc[1] + du[1] * 3} rx={4.5} ry={8.5} transform={`rotate(${dir.toFixed(1)} ${(Pc[0] + du[0] * 3).toFixed(1)} ${(Pc[1] + du[1] * 3).toFixed(1)})`} fill={AXO} /> : null}
      {g.scar > 0.02 ? <g transform={`translate(${P(add(Pc, mul(du, 4)))}) rotate(${dir.toFixed(1)}) scale(${g.scar.toFixed(3)})`}>
        <path d="M -6 -15 Q 12 -15 13 0 Q 12 15 -6 15 Z" fill={SCAR_C} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M 4 -11 L 4 11" stroke={SCAR_DK} strokeWidth={3} strokeLinecap="round" />
        {[-7, 0, 7].map((y) => <path key={y} d={`M -1 ${y} L 9 ${y}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />)}
      </g> : null}
    </g>
  );
};
const Guy: React.FC<{t: number; g: GS}> = ({t, g}) => {
  const legs = [g.fA, g.fB].map((f, i) => ({S: [i ? 19 : -19, 4] as P2, H: f, sd: i ? -1 : 1}));
  const headT = `translate(0 ${NECK + g.shy}) rotate(${g.tilt.toFixed(2)}) scale(${(1 + 0.08 * g.sq).toFixed(3)} ${(1 - 0.1 * g.sq).toFixed(3)})`;
  const sdA = g.hA[1] > SHY ? 1 : -1;
  const ga = armGeo(SA_L, g.hA, sdA);
  const armA = <g><Tube d={`M ${P(SA_L)} Q ${P(ga.C)} ${P(g.hA)}`} w={29} fill={WHITE} />
    {g.aBack < 0.5 ? <Hand x={g.hA[0]} y={g.hA[1]} a={angOf(sub(g.hA, ga.C))} nf={4} wig={g.aBack > 0 ? 0 : g.wig * 0.3} /> : null}</g>;
  return (
    <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)})`}>
      {legs.map((l, i) => { const E = ik(l.S, l.H, 40, 40, l.sd); const C: P2 = [2 * E[0] - (l.S[0] + l.H[0]) / 2, 2 * E[1] - (l.S[1] + l.H[1]) / 2];
        return <Tube key={'l' + i} d={`M ${P(l.S)} Q ${P(C)} ${P(l.H)}`} w={30} fill={WHITE} />; })}
      {legs.map((l, i) => <ellipse key={'f' + i} cx={l.H[0] + (i ? 2 : -2)} cy={l.H[1] + 5} rx={23} ry={9.5} fill={WHITE} stroke={INK} strokeWidth={6} />)}
      {g.aBack >= 0.5 ? armA : null}
      <path d={torsoD(47, -112, 13)} fill={WHITE} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      {g.aBack < 0.5 ? armA : null}
      <ArmB g={g} />
      <g transform={headT}>
        <circle r={HEAD_R + 1} fill="url(#cFace)" stroke={INK} strokeWidth={6.5} />
        <Face t={t} m={g.mood} look={g.look} />
      </g>
      {g.note > 0.01 ? <g transform={`translate(${44 + 18 * g.note} ${NECK + 6 - 70 * g.note}) rotate(${-10 + 20 * Math.sin(t * 6)}) scale(${0.9})`} opacity={1 - Math.max(0, g.note - 0.75) * 4}>
        <path d="M 0 0 L 0 -34 L 22 -40 L 22 -8" stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" />
        <ellipse cx={-6} cy={2} rx={8} ry={6} fill={INK} /><ellipse cx={16} cy={-6} rx={8} ry={6} fill={INK} />
      </g> : null}
    </g></W>
  );
};

// ---------- the crocodile: side view facing left; local origin = snout tip, jaw line along +x to the hinge ----------
type CMood = 'calm' | 'hungry' | 'happy' | 'sad' | 'shock' | 'sly';
type CS = {x: number; y: number; rot: number; s: number; jaw: number; mood: CMood; bib: number; tear: number; stub: number; stubS: number; tongue: number};
const C_HX = 236;
const crocT = (c: CS) => `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.rot.toFixed(2)}) scale(${c.s})`;
const jawDeg = (jaw: number) => -27 * jaw;
const UPPER_D = 'M 0 2 C -5 -8 0 -21 14 -24 C 24 -27 34 -25 46 -23 L 148 -27 C 168 -29 178 -40 186 -56 C 196 -84 230 -86 242 -62 C 248 -50 266 -45 298 -42 L 302 8 L 236 2 Z';
const LOWER_D = 'M 2 5 L 236 4 C 262 6 270 24 254 35 L 40 37 C 13 37 -1 25 2 5 Z';
const UP_TEETH = [16, 38, 60, 84, 108, 132, 156, 180, 204];
const LO_TEETH = [27, 50, 72, 96, 120, 144, 168, 192];
const CrocMouth: React.FC<{c: CS}> = ({c}) => {
  if (c.jaw < 0.02) return null;
  const tip = add([C_HX, 0], rot2([-C_HX, 5], jawDeg(c.jaw)));
  return (
    <W><g transform={crocT(c)}>
      <path d={`M 4 1 L ${C_HX} 2 L ${P(tip)} Z`} fill={MOUTH_C} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`rotate(${jawDeg(c.jaw).toFixed(2)} ${C_HX} 0)`}><ellipse cx={120} cy={-2} rx={78} ry={9} fill={TONGUE} /></g>
    </g></W>
  );
};
const CrocFront: React.FC<{t: number; c: CS}> = ({t, c}) => {
  const jd = jawDeg(c.jaw);
  const ex = 214, ey = -60;
  const eyeR = c.mood === 'shock' ? 17 : 14;
  let eye: React.ReactNode;
  if (c.mood === 'happy') eye = <path d={`M ${ex - 12} ${ey + 3} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 3}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else {
    const lid = c.mood === 'calm' ? 0.36 : c.mood === 'sly' ? 0.5 : c.mood === 'sad' ? 0.3 : c.mood === 'hungry' ? 0.12 : 0;
    const px = ex - (c.mood === 'sad' ? 1 : 5), py = ey + (c.mood === 'sad' ? 5 : 1);
    eye = <g>
      <circle cx={ex} cy={ey} r={eyeR} fill="#FFF8D8" stroke={INK} strokeWidth={5} />
      {c.mood === 'shock' ? <circle cx={ex} cy={ey} r={4} fill={INK} /> : <ellipse cx={px} cy={py + lid * 5} rx={4} ry={8} fill={INK} />}
      {lid > 0 ? <path d={lidPath(ex, ey, eyeR + 0.5, eyeR + 0.5, lid)} fill={CROC_DK} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      {c.mood === 'hungry' || c.mood === 'sly' ? <path d={`M ${ex - 18} ${ey - 24} L ${ex + 14} ${ey - 15}`} stroke={INK} strokeWidth={5} strokeLinecap="round" /> : null}
      {c.mood === 'sad' ? <path d={`M ${ex - 18} ${ey - 16} L ${ex + 14} ${ey - 26}`} stroke={INK} strokeWidth={5} strokeLinecap="round" /> : null}
    </g>;
  }
  const stubW = 26 * c.stubS;
  return (
    <W><g transform={crocT(c)}>
      {/* neck and body: down into the water */}
      <path d="M 250 -16 C 332 2 360 130 336 400" stroke={INK} strokeWidth={130} fill="none" strokeLinecap="round" />
      <path d="M 250 -16 C 332 2 360 130 336 400" stroke={CROC} strokeWidth={118} fill="none" strokeLinecap="round" />
      {[0.14, 0.26, 0.38, 0.5, 0.62].map((u, i) => {
        const p: P2 = [Math.pow(1 - u, 3) * 250 + 3 * Math.pow(1 - u, 2) * u * 332 + 3 * (1 - u) * u * u * 360 + u * u * u * 336,
          Math.pow(1 - u, 3) * -16 + 3 * Math.pow(1 - u, 2) * u * 2 + 3 * (1 - u) * u * u * 130 + u * u * u * 400];
        return <path key={i} d={`M ${p[0] + 40} ${p[1] - 18} l 26 6 l -22 14 Z`} fill={CROC_DK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
      })}
      {/* lower jaw (opens about the hinge) */}
      <g transform={`rotate(${jd.toFixed(2)} ${C_HX} 0)`}>
        <path d={LOWER_D} fill={CROC_LT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {[60, 120, 180].map((x) => <path key={x} d={`M ${x} 18 q 10 6 20 0`} stroke="#B9CC80" strokeWidth={3.5} fill="none" strokeLinecap="round" />)}
      </g>
      {/* upper head */}
      <path d={UPPER_D} fill={CROC} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      {UP_TEETH.map((x, i) => <path key={'u' + i} d={`M ${x - 6} 1 L ${x} ${i === 1 ? 17 : 12} L ${x + 6} 1 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />)}
      <g transform={`rotate(${jd.toFixed(2)} ${C_HX} 0)`}>
        {LO_TEETH.map((x, i) => <path key={'l' + i} d={`M ${x - 6} 6 L ${x} -6 L ${x + 6} 6 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />)}
      </g>
      {[[70, -14], [100, -18], [130, -16], [86, -6], [116, -8], [150, -10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.6} fill={CROC_DK} />)}
      <ellipse cx={14} cy={-17} rx={5} ry={3.5} fill={INK} />
      {eye}
      {c.tongue > 0.02 ? <path d={`M 2 4 q ${-18 * c.tongue} 4 ${-15 * c.tongue} 15 q ${7 * c.tongue} 5 ${13 * c.tongue} -7 Z`} fill={TONGUE} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      {c.stub > 0.02 ? <g>
        <path d={`M ${-14 * c.stub} 20 L 14 20`} stroke={INK} strokeWidth={stubW + 11} strokeLinecap="round" />
        <path d={`M ${-14 * c.stub} 20 L 14 20`} stroke={WHITE} strokeWidth={stubW} strokeLinecap="round" />
        <ellipse cx={-14 * c.stub - 1} cy={20} rx={4} ry={stubW * 0.36} fill={AXO} />
      </g> : null}
      {c.bib > 0.02 ? <g transform={`translate(206 34) rotate(${(-c.rot).toFixed(1)}) scale(${c.bib})`}>
        <path d="M -62 -2 L 62 -2 L 2 96 Z" fill={RED} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        <path d="M -44 6 L 44 6 L 2 78 Z" fill="#FFFFFF" />
        {[[-14, 22], [16, 22], [2, 46]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={RED} />)}
        {[-1, 1].map((sd) => <g key={sd}><ellipse cx={sd * 70} cy={-6} rx={12} ry={8} fill={RED} stroke={INK} strokeWidth={4} /></g>)}
      </g> : null}
      {c.tear > 0.02 && c.tear < 1 ? <path transform={`translate(${ex - 18} ${ey + 8 + 70 * c.tear})`} d="M 0 -12 Q 9 2 0 8 Q -9 2 0 -12 Z" fill="#8FD3FF" stroke={INK} strokeWidth={3.5} /> : null}
    </g></W>
  );
};

// ---------- the axolotl: front view, origin under its middle ----------
type AMood = 'smug' | 'happy' | 'laugh' | 'shock' | 'worry' | 'proud';
type AS = {x: number; y: number; s: number; mood: AMood; look: P2; wave: number; tuck: number; tilt: number; wig: number};
const GILLS: [number, number, number, number][] = [[60, -208, -66, 74], [84, -184, -32, 84], [88, -154, 2, 70]];
const Gill: React.FC<{t: number; x: number; y: number; a: number; len: number; sd: number; i: number}> = ({t, x, y, a, len, sd, i}) => {
  const ang = a + 6 * Math.sin(t * 2.6 + i * 1.3 + sd);
  return (
    <g transform={`translate(${sd * x} ${y}) scale(${sd} 1) rotate(${ang.toFixed(1)})`}>
      {Array.from({length: 6}, (_, j) => { const fx = (len * (j + 1)) / 7;
        return <path key={'o' + j} d={`M ${fx} -3 l 7 -12 M ${fx} 3 l 7 12`} stroke={INK} strokeWidth={8.5} strokeLinecap="round" />; })}
      <path d={`M 0 0 L ${len} 0`} stroke={INK} strokeWidth={15} strokeLinecap="round" />
      {Array.from({length: 6}, (_, j) => { const fx = (len * (j + 1)) / 7;
        return <path key={'f' + j} d={`M ${fx} -3 l 7 -12 M ${fx} 3 l 7 12`} stroke={GILL_LT} strokeWidth={4.5} strokeLinecap="round" />; })}
      <path d={`M 0 0 L ${len} 0`} stroke={GILL} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};
const Axolotl: React.FC<{t: number; a: AS}> = ({t, a}) => {
  const tail = 10 * Math.sin(t * 2.2);
  const restH = (sd: number): P2 => [sd * 80, -40];
  const tuckH = (sd: number): P2 => [sd * 24, -70];
  const handOf = (sd: number): P2 => {
    let h = lp2(restH(sd), tuckH(sd), a.tuck);
    if (sd > 0 && a.wave > 0) h = lp2(h, [128 + 6 * Math.sin(t * 14), -172], a.wave);
    return h;
  };
  const footOf = (sd: number): P2 => lp2([sd * 98, -8], [sd * 40, -10], a.tuck);
  const legTube = (S: P2, H: P2, key: string) => { const mid = lp2(S, H, 0.5); const C: P2 = [mid[0] + (H[1] - S[1]) * 0.12, mid[1] - Math.abs(H[0] - S[0]) * 0.18];
    return <Tube key={key} d={`M ${P(S)} Q ${P(C)} ${P(H)}`} w={25} fill={AXO} />; };
  const eyesClosed = a.mood === 'happy' || a.mood === 'laugh' || a.mood === 'proud';
  const eye = (sd: number) => {
    const ex = sd * 43, ey = -174;
    if (eyesClosed) return <path key={sd} d={`M ${ex - 10} ${ey + 3} Q ${ex} ${ey - 9} ${ex + 10} ${ey + 3}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    const px = ex + a.look[0] * 2.5, py = ey + a.look[1] * 2.5;
    return <g key={sd}>
      {a.mood === 'shock' ? <circle cx={ex} cy={ey} r={13} fill="#FFFFFF" stroke={INK} strokeWidth={4} /> : null}
      <circle cx={px} cy={py} r={a.mood === 'shock' ? 6 : 9} fill={INK} />
      <circle cx={px - 2.6} cy={py - 2.8} r={2.8} fill="#FFFFFF" />
      {a.mood === 'smug' ? <path d={lidPath(ex, ey, 10.5, 10.5, 0.48)} fill={AXO_DK} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
    </g>;
  };
  let mouth: React.ReactNode;
  if (a.mood === 'laugh') mouth = <g><path d="M -42 -142 Q 0 -94 42 -142 Q 0 -132 -42 -142 Z" fill="#7A2A3A" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={-114} rx={13} ry={6} fill={TONGUE} /></g>;
  else if (a.mood === 'shock') mouth = <ellipse cx={0} cy={-128} rx={9} ry={12} fill="#7A2A3A" stroke={INK} strokeWidth={4.5} />;
  else if (a.mood === 'worry') mouth = <path d="M -30 -128 q 10 -8 20 0 t 20 0 t 20 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  else if (a.mood === 'smug') mouth = <path d="M -52 -142 Q -4 -112 50 -146" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else mouth = <path d="M -54 -142 Q 0 -110 54 -142" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  const brow = a.mood === 'smug' ? <g><path d="M 28 -198 Q 42 -208 58 -200" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /><path d="M -30 -192 L -56 -196" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></g>
    : a.mood === 'worry' ? <g><path d="M 30 -196 L 56 -188" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /><path d="M -30 -196 L -56 -188" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></g> : null;
  return (
    <W><g transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${a.tilt.toFixed(2)}) scale(${a.s})`}>
      {/* tail with a fin */}
      <path d={`M 26 -52 C 100 -58 166 -96 ${206 + tail} -158 C ${196 + tail} -86 146 -22 36 -14 Z`} fill={AXO} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 70 -60 C 130 -72 176 -110 ${200 + tail} -150 C ${178 + tail} -116 136 -88 76 -76 Z`} fill={AXO_LT} />
      {/* back legs */}
      {[-1, 1].map((sd) => legTube([sd * 40, -36], footOf(sd), 'bl' + sd))}
      {[-1, 1].map((sd) => <Hand key={'bf' + sd} x={footOf(sd)[0]} y={footOf(sd)[1]} a={sd > 0 ? -10 : 190} nf={5} s={0.72} fill={AXO} r={11} />)}
      {/* body */}
      <ellipse cx={0} cy={-66} rx={64} ry={56} fill={AXO} stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-54} rx={42} ry={38} fill={AXO_LT} />
      {/* gills behind the head */}
      {[-1, 1].map((sd) => GILLS.map(([x, y, ang, len], i) => <Gill key={sd + '-' + i} t={t} x={x} y={y} a={ang} len={len} sd={sd} i={i} />))}
      {/* head */}
      <ellipse cx={0} cy={-164} rx={96} ry={66} fill={AXO} stroke={INK} strokeWidth={6} />
      {[-1, 1].map((sd) => <ellipse key={'c' + sd} cx={sd * 66} cy={-144} rx={13} ry={7.5} fill={BLUSH} opacity={0.75} />)}
      {eye(-1)}{eye(1)}{brow}{mouth}
      {/* front legs (over the body) */}
      {[-1, 1].map((sd) => legTube([sd * 44, -96], handOf(sd), 'fl' + sd))}
      {[-1, 1].map((sd) => { const h = handOf(sd); const ang = sd > 0 && a.wave > 0.5 ? -80 : sd > 0 ? 70 : 110;
        return <Hand key={'fh' + sd} x={h[0]} y={h[1]} a={ang} nf={4} s={0.72} fill={AXO} r={12} wig={sd > 0 ? a.wig : 0} />; })}
    </g></W>
  );
};

// ---------- the riverbank ----------
const WATER_Y = 62;
const Far: React.FC<{t: number}> = ({t}) => (
  <W><g>
    <path d="M -3000 -40 C -2200 -90 -1600 -60 -1000 -100 C -500 -130 -100 -70 400 -110 C 900 -150 1500 -80 3000 -110 L 3000 900 L -3000 900 Z" fill={GRASS_FAR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[[-760, -120, 1.1], [-440, -150, 0.9], [-120, -116, 1.05], [260, -150, 0.85], [560, -130, 1.15], [900, -140, 1.0]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M -9 0 L -7 -70 L 7 -70 L 9 0 Z" fill="#B98450" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[[-34, -88, 34], [0, -118, 44], [34, -90, 34], [0, -80, 36]].map(([cx, cy, r], j) => <circle key={'o' + j} cx={cx} cy={cy} r={r + 5} fill={INK} />)}
        {[[-34, -88, 34], [0, -118, 44], [34, -90, 34], [0, -80, 36]].map(([cx, cy, r], j) => <circle key={'i' + j} cx={cx} cy={cy} r={r} fill={j === 1 ? '#8CCB6A' : '#7DBE5C'} />)}
      </g>
    ))}
    {Array.from({length: 7}, (_, i) => { const x = -900 + i * 300 + 30 * Math.sin(t * 0.5 + i);
      return <path key={'cl' + i} d={`M ${x} -330 q 20 -22 46 -8 q 22 -24 50 0 q 24 -6 30 14 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={i % 2 ? 0 : 1} />; })}
  </g></W>
);
const Reed: React.FC<{x: number; y: number; s: number; t: number; i: number}> = ({x, y, s, t, i}) => {
  const sway = 4 * Math.sin(t * 1.8 + i);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-14, 0, 14].map((dx, j) => <path key={j} d={`M ${dx} 0 Q ${dx + sway * 0.5} -60 ${dx + sway + (j - 1) * 10} -130`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />)}
      {[-14, 0, 14].map((dx, j) => <path key={'g' + j} d={`M ${dx} 0 Q ${dx + sway * 0.5} -60 ${dx + sway + (j - 1) * 10} -130`} stroke="#7FB85C" strokeWidth={4} fill="none" strokeLinecap="round" />)}
      <rect x={sway - 9} y={-150} width={18} height={44} rx={9} fill="#8C5A36" stroke={INK} strokeWidth={4.5} />
      <path d={`M ${sway} -150 L ${sway} -168`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};
const Bank: React.FC<{t: number}> = ({t}) => (
  <W><g>
    {/* the meadow behind him and the bank's mud face in front of his feet */}
    <path d="M -3000 -48 C -2000 -54 -1200 -40 -600 -52 C -200 -58 200 -44 600 -54 C 1200 -60 2000 -46 3000 -52 L 3000 4 L -3000 4 Z" fill={GRASS} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    {Array.from({length: 46}, (_, i) => { const x = -1400 + i * 61 + 24 * rnd(i), y = -40 + 36 * rnd(i * 2.3);
      return <path key={'g' + i} d={`M ${x} ${y} l -5 -11 M ${x} ${y} l 0 -14 M ${x} ${y} l 5 -11`} stroke={GRASS_DK} strokeWidth={3.5} fill="none" strokeLinecap="round" />; })}
    {[[-332, -30, '#FFD43B'], [-250, -14, '#FFFFFF'], [212, -26, '#FFFFFF'], [330, -10, '#FFD43B'], [-480, -18, '#FFFFFF']].map(([x, y, c], i) => (
      <g key={'fl' + i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={(x as number) + 6 * Math.cos((a * Math.PI) / 180)} cy={(y as number) + 6 * Math.sin((a * Math.PI) / 180)} r={4.5} fill={c as string} stroke={INK} strokeWidth={2} />)}
        <circle cx={x as number} cy={y as number} r={3.5} fill="#F2A33A" /></g>))}
    <path d="M -3000 4 L 3000 4 L 3000 74 C 2000 70 1000 80 0 72 C -1000 66 -2000 78 -3000 72 Z" fill={MUD} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    {Array.from({length: 22}, (_, i) => { const x = -1300 + i * 124 + 40 * rnd(i * 5), y = 22 + 30 * rnd(i * 7);
      return <ellipse key={'p' + i} cx={x} cy={y} rx={9 + 6 * rnd(i)} ry={5 + 3 * rnd(i * 3)} fill={MUD_DK} />; })}
    <path d="M -3000 4 L 3000 4" stroke={GRASS_DK} strokeWidth={6} />
    <Reed x={-300} y={-6} s={1.0} t={t} i={0} /><Reed x={-410} y={-18} s={0.85} t={t} i={1} /><Reed x={310} y={-12} s={0.95} t={t} i={2} /><Reed x={420} y={-24} s={0.8} t={t} i={3} />
    {/* the river behind the front water (opaque) */}
    <rect x={-3000} y={WATER_Y - 4} width={6000} height={3000} fill={WATER_DK} />
  </g></W>
);
const waveD = (x0: number, x1: number, y: number, t: number, amp: number, len: number, phase: number) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 40) pts.push(`${x} ${(y + amp * Math.sin((x / len) * 2 * Math.PI + t * 1.7 + phase)).toFixed(1)}`);
  return 'M ' + pts.join(' L ');
};
const WaterFront: React.FC<{t: number; rip: {x: number; t0: number}[]}> = ({t, rip}) => {
  const top = waveD(-1500, 1500, WATER_Y, t, 5, 360, 0);
  return (
    <W><g>
      <path d={`${top} L 1500 3000 L -1500 3000 Z`} fill={WATER} fillOpacity={0.4} />
      {Array.from({length: 16}, (_, i) => { const x = -700 + ((i * 197 + t * 18) % 1500), y = WATER_Y + 26 + (i % 4) * 30;
        return <path key={i} d={`M ${x} ${y} l ${40 + (i % 3) * 16} 0`} stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={5} strokeLinecap="round" />; })}
      {rip.map((r, i) => { const u = (t - r.t0) / 0.8; if (u < 0 || u > 1) return null;
        return <ellipse key={'r' + i} cx={r.x} cy={WATER_Y + 4} rx={30 + 110 * u} ry={8 + 20 * u} fill="none" stroke="#FFFFFF" strokeWidth={7 * (1 - u)} />; })}
      <path d={top} stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g></W>
  );
};

// ---------- X-RAY A: the axolotl leg grows back (screen space) ----------
const XA_SH: P2 = [-470, -276], XA_C0: P2 = [-236, -150], XA_E: P2 = [-36, -20], XA_W: P2 = [150, 110], XA_H: P2 = [214, 152];
const XA_PATH = [XA_C0, XA_E, XA_W, XA_H];
const XA_SEG = XA_PATH.slice(1).map((p, i) => len2(sub(p, XA_PATH[i])));
const XA_TOT = XA_SEG.reduce((a, b) => a + b, 0);
const alongPts = (pts: P2[], segs: number[], dist: number): P2[] => {
  const out: P2[] = [pts[0]];
  let left = dist;
  for (let i = 0; i < segs.length && left > 0; i++) {
    if (left >= segs[i]) { out.push(pts[i + 1]); left -= segs[i]; } else { out.push(lp2(pts[i], pts[i + 1], left / segs[i])); left = 0; }
  }
  return out;
};
const polyD = (pts: P2[]) => 'M ' + pts.map(P).join(' L ');
const XA_FING = [16, 40, 64, 90];
const XFrame: React.FC<{R: number; id: string; t: number; children: React.ReactNode}> = ({R, id, t, children}) => (
  <svg width={900} height={900} viewBox="-450 -450 900 900" style={{overflow: 'visible'}}>
    <defs><clipPath id={id}><circle r={R} /></clipPath></defs>
    <circle r={R + 22} fill={INK} />
    <g clipPath={`url(#${id})`}>
      <circle r={R} fill={XNAVY} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-400 + i * 100} -400 V 400 M -400 ${-400 + i * 100} H 400`} stroke="#252F66" strokeWidth={3} />)}
      {children}
      <rect x={-450} y={((t * 520) % 900) - 450} width={900} height={14} fill="#9FD3FF" opacity={0.2} />
    </g>
    <circle r={R} fill="none" stroke="#8C98AE" strokeWidth={22} />
    <circle r={R + 14} fill="none" stroke={INK} strokeWidth={6} />
  </svg>
);
const XRayLeg: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const g = eio(seg(t, GROW_A0, GROW_A1));
  const front = g * XA_TOT;
  const grown = alongPts(XA_PATH, XA_SEG, front);
  const tipP = grown[grown.length - 1];
  const budS = popIn(t, BUD_A, 0.3) * (1 - seg(t, GROW_A1 - 0.25, GROW_A1 + 0.15));
  const fg = eout(seg(t, FING_A0, FING_A1));
  const glow = pulse(t, BONE_A, 0.55);
  const boneC = glow > 0.05 ? mixC(XBONE, GOLD, glow) : XBONE;
  const boneW = 22 + 6 * glow;
  const bonesTo = Math.max(0, front - 60);
  const bonePts = alongPts(XA_PATH, XA_SEG, bonesTo);
  const pastE = bonesTo > XA_SEG[0];
  const eU = pastE ? Math.min(1, (bonesTo - XA_SEG[0]) / XA_SEG[1]) : 0;
  const perp = rot2([1, 0], angOf(sub(XA_W, XA_E)) + 90);
  const fingTip = (i: number, u: number): P2 => add(XA_H, mul(rot2([1, 0], XA_FING[i]), 40 + 76 * u));
  return (
    <div style={{position: 'absolute', left: 540, top: 1010, transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${s})`}}>
      <XFrame R={370} id="xaclip" t={t}>
        {/* skin: the old part, then what has grown back */}
        <Tube d={polyD([XA_SH, XA_C0])} w={86} fill={XFILL} ink={XLINE} />
        {front > 2 ? <Tube d={polyD(grown)} w={86} fill={XFILL} ink={XLINE} /> : null}
        {g >= 0.999 ? <g>
          {XA_FING.map((_, i) => fg > 0.01 ? <Tube key={'fs' + i} d={polyD([XA_H, fingTip(i, fg)])} w={34} fill={XFILL} ink={XLINE} /> : null)}
          <circle cx={XA_H[0]} cy={XA_H[1]} r={50} fill={XFILL} stroke={XLINE} strokeWidth={5.5} />
        </g> : null}
        {/* bones: the stump's humerus, then what forms behind the growing tip */}
        <Tube d={polyD([XA_SH, XA_C0])} w={boneW} fill={boneC} ink={boneC} />
        {bonesTo > 2 ? <Tube d={polyD(pastE ? [XA_C0, XA_E] : bonePts)} w={boneW} fill={boneC} ink={boneC} /> : null}
        {pastE ? [-1, 1].map((sd) => <Tube key={'ru' + sd} d={polyD([add(XA_E, mul(perp, sd * 13)), add(lp2(XA_E, XA_W, eU), mul(perp, sd * 13))])} w={boneW * 0.62} fill={boneC} ink={boneC} />) : null}
        {pastE ? <circle cx={XA_E[0]} cy={XA_E[1]} r={18} fill={boneC} /> : null}
        {g >= 0.999 ? <g>
          {[[-12, -8], [10, -12], [0, 12]].map(([dx, dy], i) => <circle key={'cb' + i} cx={XA_W[0] + 30 + dx} cy={XA_W[1] + 22 + dy} r={10} fill={boneC} />)}
          {XA_FING.map((_, i) => fg > 0.01 ? <g key={'fb' + i}>{[0, 1, 2].map((j) => {
            const a = fingTip(i, Math.max(0, fg * 1 - 0) * (j / 3)), b = fingTip(i, fg * ((j + 1) / 3) - 0.04);
            return fg * ((j + 1) / 3) > 0.06 ? <Tube key={j} d={polyD([a, b])} w={boneW * 0.5} fill={boneC} ink={boneC} /> : null;
          })}</g> : null)}
        </g> : null}
        {/* the cut, and the bud on it */}
        <path d={polyD([add(XA_C0, rot2([0, -78], angOf(sub(XA_E, XA_C0)))), add(XA_C0, rot2([0, 78], angOf(sub(XA_E, XA_C0))))])} stroke={RED} strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" style={pen(seg(t, XA_IN + 0.1, XA_IN + 0.4))} />
        {budS > 0.01 ? <g>
          <circle cx={tipP[0]} cy={tipP[1]} r={74 * budS} fill="#FF7FA8" opacity={0.28} />
          <circle cx={tipP[0]} cy={tipP[1]} r={44 * budS * (1 + 0.06 * Math.sin(t * 16))} fill="#FF9DBD" stroke="#FFFFFF" strokeWidth={4} />
          <circle cx={tipP[0] - 12} cy={tipP[1] - 12} r={10 * budS} fill="#FFFFFF" opacity={0.6} />
        </g> : null}
      </XFrame>
      <Card text="X-RAY: AXOLOTL LEG" top={92} left={450} size={50} />
      <Card text="BUD" top={250} left={210} color="#FF9DBD" rot={-6} s={popIn(t, BUD_A + 0.05, 0.26) * inS(t, BUD_A, GROW_A1 - 0.1)} size={64} />
      <Card text="WHOLE LEG" top={300} left={640} color="#FFFFFF" rot={5} s={popIn(t, T.whole, 0.26) * inS(t, T.whole, BONE_A - 0.02)} size={58} />
      <Card text="BONES" top={300} left={640} color={GOLD} rot={5} s={popIn(t, BONE_A, 0.26) * inS(t, BONE_A, XA_OUT)} size={64} />
    </div>
  );
};

// ---------- X-RAY B: the same leg, five cuts (screen space) ----------
const XB_X = [-360, -180, 0, 180, 360];
const XB_CUT = -112;
const XB_RES: {L: number; nf: number; spike?: boolean; scar?: boolean}[] = [
  {L: 300, nf: 4}, {L: 284, nf: 4}, {L: 196, nf: 2}, {L: 128, nf: 0, spike: true}, {L: 0, nf: 0, scar: true}];
const Scissors: React.FC<{x: number; y: number; open: number; s?: number}> = ({x, y, open, s = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    {[-1, 1].map((sd) => <g key={sd} transform={`rotate(${(sd * open * 16).toFixed(1)})`}>
      <path d="M 0 -7 L -112 -2 Q -118 1 -112 4 L 0 8 Z" fill="#D7DDE6" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M 4 ${sd * 2} L 34 ${sd * 18}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <circle cx={46} cy={sd * 24} r={17} fill={RED} stroke={INK} strokeWidth={4.5} /><circle cx={46} cy={sd * 24} r={7} fill="#FFFDF6" stroke={INK} strokeWidth={3} />
    </g>)}
    <circle r={6} fill="#9AA2AE" stroke={INK} strokeWidth={3} />
  </g>
);
const XRayCuts: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  // scissors: at slot i for its cut, moving on to the next
  let sx = XB_X[0], open = 1;
  for (let i = 0; i < 5; i++) {
    if (t >= CUTS[i] - 0.2) { sx = XB_X[i]; }
    if (i < 4 && t >= CUTS[i] + 0.08) sx = lerp(XB_X[i], XB_X[i + 1], eio(seg(t, CUTS[i] + 0.08, CUTS[i] + 0.24)));
  }
  const near = Math.min(...CUTS.map((c) => Math.abs(t - c)));
  open = clamp(near / 0.07);
  const scissorsOn = t >= XB_IN + 0.3 && t < CUTS[4] + 0.35;
  const sFly = seg(t, CUTS[4] + 0.12, CUTS[4] + 0.35);
  return (
    <div style={{position: 'absolute', left: 540, top: 1060, width: 1000, height: 800, transform: `translate(-50%,-50%) rotate(-1deg) scale(${s})`,
      background: '#FFFDF6', border: `9px solid ${INK}`, borderRadius: 34, boxShadow: `0 10px 0 ${INK}`, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 62, color: INK, letterSpacing: -1}}>SAME LEG, 5 CUTS</div>
      <svg width={1000} height={660} viewBox="-500 -330 1000 660" style={{position: 'absolute', left: -9, top: 104, overflow: 'visible'}}>
        <defs>{XB_X.map((x, i) => <clipPath key={i} id={`xbclip${i}`}><rect x={x - 80} y={-300} width={160} height={560} rx={24} /></clipPath>)}</defs>
        {XB_X.map((x, i) => {
          const r = XB_RES[i];
          const g = eout(seg(t, CUTS[i] + 0.06, CUTS[i] + 0.3));
          const done = t >= CUTS[i];
          const endY = XB_CUT + r.L * g;
          const numS = popIn(t, CUTS[i] + 0.04, 0.24);
          return (
            <g key={i}>
              <rect x={x - 80} y={-300} width={160} height={560} rx={24} fill={XNAVY} stroke={INK} strokeWidth={6} />
              <g clipPath={`url(#xbclip${i})`}>
                <Tube d={`M ${x} -340 L ${x} ${XB_CUT}`} w={64} fill={XFILL} ink={XLINE} />
                <Tube d={`M ${x} -340 L ${x} ${XB_CUT - 10}`} w={18} fill={XBONE} ink={XBONE} />
                {done && r.L > 0 && g > 0.02 ? (r.spike ? <path d={`M ${x - 27} ${XB_CUT} L ${x + 27} ${XB_CUT} L ${x} ${endY} Z`} fill={XFILL} stroke={XLINE} strokeWidth={5} strokeLinejoin="round" /> : <g>
                  <Tube d={`M ${x} ${XB_CUT} L ${x} ${endY - 26 * g}`} w={60} fill={XFILL} ink={XLINE} />
                  {[-1, 1].map((sd) => <Tube key={sd} d={`M ${x + sd * 9} ${XB_CUT + 18} L ${x + sd * 9} ${Math.max(XB_CUT + 19, endY - 48)}`} w={10} fill={XBONE} ink={XBONE} />)}
                  {(FING[r.nf] ?? []).map(([fa], j) => { const a = 90 + fa * 0.9; const tip = add([x, endY - 26 * g], mul(rot2([1, 0], a), 58 * g));
                    return <Tube key={'f' + j} d={`M ${x} ${endY - 26 * g} L ${P(tip)}`} w={22} fill={XFILL} ink={XLINE} />; })}
                  <circle cx={x} cy={endY - 26 * g} r={28 * g} fill={XFILL} stroke={XLINE} strokeWidth={5} />
                </g>) : null}
                {done && r.scar ? <g>
                  <ellipse cx={x} cy={XB_CUT + 2} rx={34} ry={16} fill={SCAR_C} opacity={0.9 * seg(t, CUTS[i] + 0.06, CUTS[i] + 0.3)} />
                  {[0, 1, 2].map((j) => <path key={j} d={`M ${x - 30} ${XB_CUT - 8 + j * 9} q 10 -7 20 0 t 20 0 t 20 0`} stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round"
                    style={pen(seg(t, CUTS[i] + 0.1 + j * 0.08, CUTS[i] + 0.3 + j * 0.08))} />)}
                </g> : null}
              </g>
              <text x={x} y={318} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={i === 4 ? RED : INK}
                transform={`translate(${x} 300) scale(${numS.toFixed(3)}) translate(${-x} -300)`}>{i + 1}</text>
            </g>
          );
        })}
        <path d={`M -480 ${XB_CUT} L 480 ${XB_CUT}`} stroke={RED} strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" style={pen(seg(t, XB_IN + 0.25, XB_IN + 0.7))} />
        {scissorsOn ? <Scissors x={sx + 70 + 500 * sFly} y={XB_CUT - 200 * sFly} open={open} s={0.95} /> : null}
      </svg>
      <Card text="SAME SPOT" top={300} left={790} color={RED} fg="#FFFFFF" rot={-5} s={popIn(t, T.same, 0.26) * inS(t, T.same, CUTS[3] - 0.12)} size={46} />
      <Card text="x5" top={560} left={880} color={GOLD} rot={8} s={popIn(t, T.times, 0.26) * inS(t, T.times, XB_OUT)} size={70} />
    </div>
  );
};

// ---------- X-RAY C: your arm, a scar on the stump (screen space) ----------
const XC_A: P2 = [-430, -380], XC_B: P2 = [60, 60];
const XRayScar: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const dir = angOf(sub(XC_B, XC_A));
  const du = rot2([1, 0], dir), dv = rot2([1, 0], dir + 90);
  const bump = Math.max(0, Math.sin(Math.PI * seg(t, BUMPC - 0.18, BUMPC + 0.1)));
  const budS = popIn(t, SCARC0 + 0.12, 0.25) * (1 - 0.6 * seg(t, BUMPC + 0.1, BUMPC + 0.4));
  const budP = add(XC_B, mul(du, -26 + 20 * bump));
  return (
    <div style={{position: 'absolute', left: 540, top: 1000, transform: `translate(-50%,-50%) rotate(1.5deg) scale(${s})`}}>
      <XFrame R={340} id="xcclip" t={t}>
        <Tube d={polyD([XC_A, add(XC_B, mul(du, 40))])} w={170} fill={XFILL} ink={XLINE} />
        <Tube d={polyD([XC_A, add(XC_B, mul(du, -40))])} w={40} fill={XBONE} ink={XBONE} />
        {budS > 0.01 ? <ellipse cx={budP[0]} cy={budP[1]} rx={26 * budS * (1 + 0.3 * bump)} ry={26 * budS * (1 - 0.35 * bump)} transform={`rotate(${dir.toFixed(1)} ${budP[0].toFixed(1)} ${budP[1].toFixed(1)})`} fill="#FF9DBD" stroke="#FFFFFF" strokeWidth={4} /> : null}
        <g transform={`translate(${P(add(XC_B, mul(du, 46)))}) rotate(${dir.toFixed(1)})`}>
          <path d="M -40 -84 Q 34 -84 46 0 Q 34 84 -40 84 Z" fill={SCAR_C} opacity={0.8 * seg(t, SCARC0, SCARC0 + 0.2)} />
          {[-60, -30, 0, 30, 60].map((y, j) => <path key={j} d={`M -26 ${y} q 9 -10 18 0 t 18 0 t 18 0`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round"
            style={pen(seg(t, SCARC0 + j * 0.06, SCARC0 + 0.16 + j * 0.06))} />)}
        </g>
        {dv ? null : null}
      </XFrame>
      <Card text="X-RAY: YOUR ARM" top={92} left={450} size={50} />
      <Card text="JUST A SCAR" top={790} left={450} color={GOLD} rot={-4} s={popIn(t, T.scar, 0.28) * inS(t, T.scar, S7)} size={70} />
    </div>
  );
};

// ---------- the story over time ----------
const roundAt = (t: number) => { let r = -1; for (let i = 0; i < 5; i++) if (t >= CH[i] + POPD) r = i; return r; };
const guyAt = (t: number): GS => {
  const g: GS = {...G0};
  if (t < S2) {
    const r = roundAt(t);
    if (r >= 0) {
      g.cut = true;
      if (r < 4) {
        const [a0, a1] = GROW[r];
        g.len = eout(seg(t, a0, a1)); g.sz = RSZ[r]; g.nf = RNF[r];
        g.fresh = 1 - 0.8 * seg(t, a1, a1 + 0.5);
      } else {
        g.bud = eout(seg(t, BUD0, BUD1)) * (1 - 0.75 * seg(t, BUD1, BUD1 + 0.12));
        g.scar = eout(seg(t, SCAR0, SCAR1));
      }
    }
    const up = eio(seg(t, SHOW0, SHOW1)) * (1 - eio(seg(t, OFFER0, OFFER1)));
    g.hB = lp2(HB_OFFER, HB_SHOW, up);
    g.wig = t > GROW[0][1] && t < OFFER0 + 0.06 ? 18 * Math.sin(t * 36) : 0;
    g.mood = t < 0.5 ? 'joy' : t < CH[1] - 0.02 ? 'smug' : t < CH[2] - 0.02 ? 'grin' : t < CH[3] - 0.02 ? 'focus' : t < CH[4] - 0.02 ? 'worry' : t < BUD0 + 0.06 ? 'oof' : 'pop';
    g.look = t > SHOW0 && t < OFFER0 ? [0.5, -0.9] : [0.95, 0.15];
    g.sq = hit(t, CH[1], 0.5, 12) + hit(t, CH[2], 0.5, 12) + hit(t, CH[3], 0.6, 12) + hit(t, CH[4], 0.7, 12);
    g.tilt = 5 * Math.sin(t * 9) * (t < 0.5 ? 1 : 0) + (t > BUD0 ? -4 : 0);
    if (t > BUD0 + 0.06) g.hB = lp2(HB_OFFER, HB_LOOK, eio(seg(t, BUD0 + 0.06, S2 + 0.2)));
    return g;
  }
  g.cut = true; g.scar = 1;
  if (t < S3) {
    g.hB = HB_LOOK; g.mood = t < 2.82 ? 'pop' : 'worry'; g.look = [0.85, -0.45];
    g.tilt = 5 + 1.5 * Math.sin(t * 30) * (1 - seg(t, 2.4, 2.9)); g.shy = 2 * Math.sin(t * 40) * (t < 2.6 ? 1 : 0);
    return g;
  }
  if (t < S5) { g.hB = HB_HANG; g.mood = 'worry'; g.look = t < S4 ? [-0.3, 0.8] : [0.6, 0.3]; return g; }
  if (t < S7) {
    // the croc in a bib waits for an arm that does not come
    g.hB = lp2(HB_HANG, [150, -60], eio(seg(t, S5, S5 + 0.25)));
    g.bud = t < S6 ? Math.sin(Math.PI * seg(t, TRY5, STOP5 + 0.06)) * 0.75 : 0;
    const shrug = eio(seg(t, SAD5 + 0.1, SAD5 + 0.3)) * (1 - eio(seg(t, 13.3, 13.5)));
    g.hA = lp2(HA_REST, HA_SHRUG, shrug);
    g.mood = t < STOP5 ? 'focus' : t < SAD5 + 0.1 ? 'worry' : t < 13.4 ? 'oof' : 'worry';
    g.look = [0.9, 0.4];
    g.shy = -8 * shrug;
    return g;
  }
  // the ending: hide the last arm, tiptoe off
  const hide = eio(seg(t, HIDE0, HIDE1));
  g.hA = lp2(HA_REST, HA_BACK, hide); g.aBack = hide > 0.5 ? 1 : 0;
  g.hB = HB_HANG;
  const walk = seg(t, TIP0, TIP1);
  g.x = GX - 46 * walk;
  const ph = (t - TIP0) / 0.44 * Math.PI * 2;
  const stepOn = t > TIP0 && t < TIP1 ? 1 : 0;
  g.fA = [-26, 70 - 14 * Math.max(0, Math.sin(ph)) * stepOn];
  g.fB = [26, 70 - 14 * Math.max(0, -Math.sin(ph)) * stepOn];
  g.y = GY - 4 * Math.abs(Math.sin(ph)) * stepOn - 6 * hide;
  g.mood = t > LUNGE0 + 0.15 ? 'pop' : t > HIDE0 ? 'whistle' : 'worry';
  g.note = t > HIDE1 && t < LUNGE0 ? ((t - HIDE1) % 0.9) / 0.9 : 0;
  g.look = t > LUNGE0 ? [1, 0.3] : Math.sin(t * 3.4) > 0.3 ? [1, 0.1] : [-0.5, -0.2];
  g.tilt = t > HIDE0 && t < LUNGE0 ? 4 * Math.sin(t * 5) : 0;
  return g;
};

// crocodile poses: the cut point (up), lurking in the water (down), chin on the bank (bank), the final lunge
const UP_OFF = rot2([-4, -20], CROC_ANG);                  // the arm lies 20 below the upper jaw line: inside the open mouth
const C_UP = {x: P_W[0] + UP_OFF[0], y: P_W[1] + UP_OFF[1], rot: CROC_ANG};
const C_DOWN = {x: -10, y: 100, rot: -10};
const C_LURK = {x: 90, y: 104, rot: -6};
const C_BANK = {x: -20, y: -32, rot: 2};
const C_LUNGE = {x: -80, y: -150, rot: 32};
const C0: CS = {...C_UP, s: 1, jaw: 0, mood: 'happy', bib: 0, tear: 0, stub: 0, stubS: 1, tongue: 0};
const blendPose = (a: {x: number; y: number; rot: number}, b: {x: number; y: number; rot: number}, u: number) => ({x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), rot: lerp(a.rot, b.rot, u)});
const crocAt = (t: number): CS => {
  const c: CS = {...C0};
  if (t < S2) {
    if (t < DROP0) { c.jaw = 0.24 * (1 - seg(t, 0, 0.05)); c.stub = t > 0.05 ? 1 : 0; c.mood = 'happy'; return c; }
    if (t < DROP1) { Object.assign(c, blendPose(C_UP, C_DOWN, eio(seg(t, DROP0, DROP1)))); c.stub = t < 0.3 ? 1 : 0; c.mood = 'happy'; return c; }
    if (t < RISE0) { Object.assign(c, C_DOWN); c.y += 3 * Math.sin(t * 7); c.mood = 'hungry'; return c; }
    if (t < CH[1]) {
      Object.assign(c, blendPose(C_DOWN, C_UP, eout(seg(t, RISE0, CH[1] - 0.04))));
      c.jaw = seg(t, RISE0, RISE0 + 0.12) * (1 - seg(t, CH[1] - 0.04, CH[1])); c.mood = 'hungry'; return c;
    }
    // up at the stump: snap, chew, open as the next arm grows into the mouth, snap again
    let k = 1; for (let i = 1; i < 5; i++) if (t >= CH[i]) k = i;
    const back = 9 * hit(t, CH[k], 1, 14);
    const ax = Math.cos((CROC_ANG * Math.PI) / 180), ay = Math.sin((CROC_ANG * Math.PI) / 180);
    c.x += ax * back; c.y += ay * back;
    if (k < 4) {
      const g0 = GROW[k][0];
      c.jaw = seg(t, g0 - 0.02, g0 + 0.08) * 0.95 * (1 - seg(t, CH[k + 1] - 0.04, CH[k + 1]));
      c.stubS = RSZ[k];
      c.mood = t < g0 ? 'happy' : 'hungry';
    } else {
      c.stub = 0;
      c.jaw = 0.8 * eout(seg(t, CH[4] + 0.16, CH[4] + 0.3));
      c.mood = t < CH[4] + 0.14 ? 'happy' : t < BUD1 ? 'hungry' : 'shock';
      if (t >= LEAVE0) Object.assign(c, blendPose(C_UP, C_DOWN, eio(seg(t, LEAVE0, LEAVE1))));
    }
    return c;
  }
  if (t < S5) { Object.assign(c, C_LURK); c.x += t >= S3 && t < S4 ? 150 : 0; c.y += 3 * Math.sin(t * 2.4); c.mood = t < S3 ? 'shock' : 'calm'; return c; }
  if (t < S7) {
    Object.assign(c, C_BANK); c.bib = 1;
    c.jaw = 0.85 * eout(seg(t, OPEN5, OPEN5 + 0.2)) * (1 - eio(seg(t, SAD5, SAD5 + 0.45)));
    c.tongue = Math.sin(Math.PI * seg(t, S5 + 0.02, OPEN5)) ;
    c.mood = t < SAD5 ? 'hungry' : 'sad';
    c.tear = seg(t, SOB5, SOB5 + 0.7);
    const sob = t > SOB5 ? 2.5 * Math.sin(t * 34) * (1 - seg(t, 13.3, 13.6)) : 0;
    c.y += sob; c.rot += sob * 0.4;
    return c;
  }
  const lurk = {x: C_LURK.x - 70 - 60 * seg(t, TIP0, TIP1), y: C_LURK.y - 2, rot: C_LURK.rot};
  Object.assign(c, lurk); c.y += 3 * Math.sin(t * 2.4); c.mood = 'sly';
  if (t >= LUNGE0) {
    Object.assign(c, blendPose(lurk, C_LUNGE, eout(seg(t, LUNGE0, LUNGE1))));
    c.jaw = eout(seg(t, LUNGE0 + 0.1, LUNGE0 + 0.35)); c.mood = 'hungry';
  }
  return c;
};

const A0: AS = {x: -104, y: 252, s: 0.7, mood: 'smug', look: [0.6, -0.4], wave: 0, tuck: 0, tilt: 0, wig: 0};
const axoAt = (t: number): AS => {
  const a: AS = {...A0};
  a.y += 3 * Math.sin(t * 2.1);
  a.tilt = 3 * Math.sin(t * 1.7);
  if (t < S2) { a.mood = t < CH[3] ? 'smug' : t < BUD1 ? 'worry' : 'shock'; a.look = [0.7, -0.7]; return a; }
  if (t < S5) {
    const sw = t < S4 ? eio(seg(t, S3 - 0.7, S3 - 0.1)) : 0;          // it swims up while the camera is on his close-up
    a.y -= 120 * sw; a.x += 124 * sw;
    a.wave = t < S4 ? eout(seg(t, AXW0, AXW0 + 0.2)) * (1 - seg(t, XA_IN + 0.3, XA_IN + 0.6)) : 0;
    a.wig = 16 * Math.sin(t * 30) * a.wave;
    a.mood = t < S4 ? 'smug' : 'proud'; a.look = [0.2, -0.6];
    return a;
  }
  if (t < S7) { a.mood = t > SOB5 + 0.05 && t < 13.5 ? 'laugh' : 'smug'; a.look = [0.9, -0.5]; a.tilt += t > SOB5 ? 4 * Math.sin(t * 24) * (t < 13.5 ? 1 : 0) : 0; return a; }
  a.tuck = eout(seg(t, TUCK, TUCK + 0.25));
  a.mood = t > LUNGE0 + 0.1 ? 'shock' : t > TUCK ? 'worry' : 'smug';
  a.look = [0.9, -0.3];
  return a;
};

// ---------- camera ----------
type CK = {x: number; y: number; k: number};
const CAM0: CK = {x: 22, y: -140, k: 2.45};
const camFor = (t: number): CK => {
  if (t < S2) { const u = eio(seg(t, 0, S2)); return {x: lerp(CAM0.x, 14, u), y: lerp(CAM0.y, -146, u), k: lerp(CAM0.k, 2.62, u)}; }
  if (t < S3) { const u = eio(seg(t, S2, S3)); return {x: lerp(-80, -82, u), y: lerp(-256, -260, u), k: lerp(3.7, 3.88, u)}; }
  if (t < S4) { const u = eio(seg(t, S3, XA_IN)); return {x: lerp(18, 16, u), y: lerp(-4, -14, u), k: lerp(3.05, 3.2, u)}; }
  if (t < S5) return {x: 10, y: -100, k: lerp(2.2, 2.28, seg(t, S4, S5))};
  if (t < S6) { const u = eio(seg(t, S5, S6)); return {x: lerp(56, 48, u), y: lerp(-118, -124, u), k: lerp(2.34, 2.46, u)}; }
  if (t < S7) return {x: -50, y: -190, k: lerp(3.15, 3.28, seg(t, S6, S7))};
  const u = eio(seg(t, S7, PUSH));
  return {x: lerp(-10, -50, u), y: lerp(-136, -144, u), k: lerp(2.38, 2.52, u)};
};

const MiniCount: React.FC<{label: string; val: number; s: number; bump: number}> = ({label, val, s, bump}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 868, top: 1600, transform: `translate(-50%,-50%) rotate(3deg) scale(${s * (1 + 0.16 * bump)})`, background: '#FFFDF6', border: `8px solid ${INK}`,
    borderRadius: 26, boxShadow: `0 8px 0 ${INK}`, padding: '2px 26px 6px', textAlign: 'center', fontFamily: FONT, color: INK, whiteSpace: 'nowrap'}}>
    <div style={{fontWeight: 900, fontSize: 36, lineHeight: 1.1}}>{label}</div>
    <div style={{fontWeight: 900, fontSize: 104, lineHeight: 1, color: RED}}>{val}</div>
  </div>
) : null;

export const AxoScene: React.FC<{t: number; camK?: CK; thumb?: boolean; thumbG?: Partial<GS>; thumbC?: Partial<CS>; thumbA?: Partial<AS>}> = ({t, camK, thumb, thumbG, thumbC, thumbA}) => {
  const g0 = guyAt(t), c0 = crocAt(t), a0 = axoAt(t);
  const g = thumbG ? {...g0, ...thumbG} : g0;
  const c = thumbC ? {...c0, ...thumbC} : c0;
  const a = thumbA ? {...a0, ...thumbA} : a0;
  const ck = camK ?? camFor(t);
  const sh = shake(t, hit(t, 0, 8, 8) + hit(t, CH[1], 5, 9) + hit(t, CH[2], 5, 9) + hit(t, CH[3], 6, 9) + hit(t, CH[4], 7, 9) + hit(t, S2, 5, 8)
    + hit(t, STOP5, 3, 8) + hit(t, LUNGE0 + 0.1, 6, 8));
  const k = ck.k;
  const cam = {x: ck.x + sh.x / k, y: ck.y + sh.y / k, z: 1000 - 1000 / k};
  const z = (n: number) => n / k;
  const shot = t < S2 ? 1 : t < S3 ? 2 : t < S4 ? 3 : t < S5 ? 4 : t < S6 ? 5 : t < S7 ? 6 : 7;
  const xaS = popIn(t, XA_IN, 0.32) * inS(t, XA_IN, S4) * (1 - seg(t, XA_OUT - 0.1, XA_OUT + 0.06));
  const xbS = popIn(t, XB_IN, 0.32) * inS(t, S4, S5) * (1 - seg(t, XB_OUT - 0.08, S5));
  const xcS = popIn(t, XC_IN, 0.3) * inS(t, S6, S7) * (1 - seg(t, S7 - 0.1, S7));
  const dimA = 0.5 * Math.max(xaS, xbS, xcS);
  const head: P2 = [g.x, g.y + NECK + g.shy];
  const cutW = (() => { const {Pc} = cutOf(g.hB); return add([g.x, g.y], Pc); })();
  const bites = CH.filter((c2) => t >= c2).length;
  const lastCh = CH[Math.max(0, bites - 1)];
  // splashes and ripples
  const rip = [{x: 110, t0: DROP1 - 0.04}, {x: 90, t0: RISE0}, {x: 110, t0: LEAVE1 - 0.04}, {x: 40, t0: LUNGE0 + 0.06}];
  const stk = {
    chomp: t < 0.62 ? 1 - seg(t, 0.5, 0.62) : 0,
    grows: popIn(t, GROW[0][1], 0.22) * inS(t, GROW[0][1], 0.97),
    ch: [1, 2, 3, 4].map((i) => popIn(t, CH[i], 0.16) * inS(t, CH[i], (i < 4 ? CH[i + 1] : S2) - 0.02)),
    scar: popIn(t, SCAR1 - 0.06, 0.22) * inS(t, SCAR1 - 0.06, S3),
    good: popIn(t, T.good, 0.26) * inS(t, T.good, S3),
    easy: popIn(t, AXW0 + 0.12, 0.24) * inS(t, AXW0, XA_IN + 0.1),
    stopped: popIn(t, STOP5, 0.24) * inS(t, STOP5, S6),
    sob: popIn(t, SOB5 + 0.06, 0.22) * inS(t, SOB5, S6),
    last: popIn(t, T.last, 0.26) * inS(t, T.last, LUNGE0 + 0.1),
  };
  const CH_POS: [number, number, number, number][] = [[86, -236, -8, 96], [112, -150, 7, 100], [80, -250, -5, 106], [116, -142, 8, 110]];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Sky />
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="cFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1700}><Far t={t} /></Layer>
      <Layer cam={cam} z={1000}>
        <Bank t={t} />
        <Axolotl t={t} a={a} />
        <CrocMouth c={c} />
        <Guy t={t} g={g} />
        <CrocFront t={t} c={c} />
        <W>
          {shot === 1 ? CH.map((ct, i) => <Burst key={'b' + i} x={P_W[0]} y={P_W[1]} u={seg(t, ct + POPD - 0.01, ct + POPD + 0.16)} r={30} />) : null}
          {shot === 1 ? <Drops t={t} t0={DROP1 - 0.04} x={110} y={WATER_Y} n={12} color={WATER_FR} seed={3} spd={340} r={9} /> : null}
          {shot === 1 ? <Drops t={t} t0={RISE0} x={90} y={WATER_Y} n={10} color={WATER_FR} seed={13} spd={380} r={8} /> : null}
          {t < S3 ? <Drops t={t} t0={LEAVE1 - 0.04} x={110} y={WATER_Y} n={10} color={WATER_FR} seed={23} spd={300} r={8} /> : null}
          {shot === 7 ? <Drops t={t} t0={LUNGE0 + 0.06} x={40} y={WATER_Y} n={14} color={WATER_FR} seed={33} spd={420} r={9} /> : null}
          {shot === 1 && t > GROW[0][1] && t < 0.95 ? [0, 1].map((i) => <Star key={'s' + i} x={GX + HB_SHOW[0] + (i ? 40 : -34)} y={GY + HB_SHOW[1] - (i ? 10 : 30)} s={pulse(t, GROW[0][1] + i * 0.06, 0.3) * 0.55} rot={t * 300} />) : null}
          {shot === 2 ? [0, 1].map((i) => <path key={'sw' + i} d={`M ${head[0] + 70 + i * 16} ${head[1] - 40 + i * 20} q 6 10 0 16 q -6 -6 0 -16 Z`} fill="#8FD3FF" stroke={INK} strokeWidth={3} opacity={seg(t, 2.6, 2.8)} />) : null}
        </W>
      </Layer>
      <Layer cam={cam} z={1000} paper={false}><WaterFront t={t} rip={rip} /></Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        <Txt x={84} y={-236} s={stk.chomp} text="CHOMP" size={z(124)} rot={-8} fill={GOLD} />
        <Txt x={104} y={-112} s={stk.grows} text="GROWS BACK" size={z(78)} rot={6} fill={GOLD} />
        {stk.ch.map((s2, i) => <Txt key={'ch' + i} x={CH_POS[i][0]} y={CH_POS[i][1]} s={s2} text="CHOMP" size={z(CH_POS[i][3])} rot={CH_POS[i][2]} fill="#FFFFFF" />)}
        <Txt x={cutW[0] + 34} y={cutW[1] - 70} s={stk.scar} text="SCAR" size={z(96)} rot={8} fill={RED} />
        <Txt x={head[0] + 6} y={head[1] + 150} s={stk.good} text="FOR GOOD" size={z(104)} rot={-4} fill={GOLD} />
        <Txt x={a.x + 74} y={a.y - 222} s={stk.easy} text="EASY" size={z(96)} rot={-6} fill="#FFFFFF" />
        <Txt x={cutW[0] + 60} y={cutW[1] - 90} s={stk.stopped} text="STOPPED" size={z(92)} rot={-6} fill={RED} />
        <Txt x={c.x + 120} y={c.y - 118} s={stk.sob} text="SOB" size={z(84)} rot={8} fill="#FFFFFF" />
        <Txt x={g.x - 4} y={g.y - 40} s={stk.last} text="LAST ARM" size={z(76)} rot={-5} fill={GOLD} />
      </Layer>}
      {dimA > 0.01 ? <AbsoluteFill style={{background: '#0D1230', opacity: dimA}} /> : null}
      {thumb ? null : <>
        <XRayLeg t={t} s={xaS} />
        <XRayCuts t={t} s={xbS} />
        <XRayScar t={t} s={xcS} />
        <MiniCount label="BITES" val={bites} s={t < S2 ? 1 : 0} bump={hit(t, lastCh, 1, 9)} />
        <CountBox label="DAYS" val={`${Math.round(42 * eio(seg(t, DAYS0, DAYS1)))}`} sub2="NEW LEG" col={RED}
          s={popIn(t, DAYS0 - 0.25, 0.26) * inS(t, S3, S4) * (1 - seg(t, XA_OUT - 0.1, XA_OUT))} top={1690} bump={hit(t, DAYS1, 1, 6)} />
        <Card text="6 WEEKS" top={1560} left={850} color={GOLD} rot={8} s={popIn(t, T.six, 0.26) * inS(t, T.six, XA_OUT)} size={60} />
        <CommentBubble t={t} text="what if you could regrow like an axolotl??" handle="@pinkgills_doodle" likes="3.4K" out={1.5} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.0} until={PUSH - 0.4} text="How many bites would you risk?" />
      </>}
    </AbsoluteFill>
  );
};

export const axoCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, (i + 1) / n), db: i === n - 1 ? -22 : db}));
  const cues: Cue[] = [
    // frame 0: the croc's jaws snap on his arm
    {f: 'chomp.wav', at: 0, db: -9}, {f: 'crocodile.wav', at: 0, db: -15, from: 2.12}, {f: 'splash.wav', at: 0, db: -30},
    {f: 'pop.wav', at: POPD, db: -18}, {f: 'whoosh.wav', at: DROP0, db: -30}, {f: 'splash.wav', at: DROP1 - 0.04, db: -21},
    {f: 'fwoop.wav', at: GROW[0][0] - 0.02, db: -17}, {f: 'shimmer.wav', at: GROW[0][0] + 0.04, db: -30, to: 0.6}, {f: 'ding.mp3', at: GROW[0][1], db: -27},
    {f: 'squeak.wav', at: 0.66, db: -31}, {f: 'whoosh.wav', at: RISE0 - 0.02, db: -29}, {f: 'splash.wav', at: RISE0, db: -27},
    // snaps 2-5, faster and faster; every regrowth weaker
    ...[1, 2, 3, 4].flatMap((i) => [{f: 'chomp.wav', at: CH[i], db: i === 1 ? -13 : -16}, {f: 'pop.wav', at: CH[i] + POPD, db: -23}, {f: 'tick.wav', at: CH[i] + 0.02, db: -26}] as Cue[]),
    ...[1, 2, 3].map((i) => ({f: 'fwoop.wav', at: GROW[i][0] - 0.02, db: -20 - 3 * i} as Cue)),
    {f: 'squeak.wav', at: BUD0, db: -24}, {f: 'record_scratch.wav', at: S2 - 0.02, db: -20, to: 0.45}, {f: 'crowd_gasp.wav', at: S2 + 0.04, db: -33, to: 0.6},
    {f: 'splash.wav', at: LEAVE1 - 0.04, db: -36},
    // the axolotl and X-RAY A
    {f: 'whoosh.wav', at: S3 - 0.02, db: -30}, {f: 'bubbles.wav', at: S3 + 0.02, db: -30, to: 1.0}, {f: 'squeak.wav', at: AXW0 + 0.06, db: -28}, {f: 'pop.wav', at: AXW0 + 0.12, db: -30},
    {f: 'zap.wav', at: XA_IN, db: -26}, {f: 'scanner.wav', at: XA_IN + 0.05, db: -34, to: 1.2},
    {f: 'squelch.wav', at: BUD_A, db: -26}, {f: 'pop.wav', at: BUD_A + 0.05, db: -29}, {f: 'stretch.wav', at: GROW_A0, db: -29, to: 1.1},
    {f: 'shing.wav', at: BONE_A, db: -24, to: 0.5}, ...[0, 1, 2, 3].map((i) => ({f: 'pop.wav', at: FING_A0 + 0.1 * i, db: -31} as Cue)),
    ...ticks(DAYS0, DAYS1, 14), {f: 'ding.mp3', at: T.six, db: -25},
    // X-RAY B: five cuts at the same spot
    {f: 'whoosh.wav', at: S4 - 0.02, db: -30}, {f: 'page_flip.wav', at: XB_IN, db: -26},
    ...CUTS.flatMap((ct, i) => [{f: 'clack.wav', at: ct, db: -19}, {f: 'pop.wav', at: ct + 0.06, db: -30}, ...(i < 4 ? [{f: 'fwoop.wav', at: ct + 0.06, db: -31 - i} as Cue] : [])] as Cue[]),
    {f: 'squelch.wav', at: CUTS[4] + 0.1, db: -27}, {f: 'pop.wav', at: T.times, db: -27},
    // the croc in a bib: nothing grows
    {f: 'whoosh.wav', at: S5 - 0.02, db: -30}, {f: 'creak.wav', at: OPEN5, db: -28, to: 0.35}, {f: 'squeak.wav', at: TRY5 + 0.04, db: -26},
    {f: 'wrong.wav', at: STOP5, db: -27, to: 0.6}, {f: 'sad_trombone.wav', at: SAD5 + 0.04, db: -27}, {f: 'crowd_laugh.wav', at: SOB5 + 0.1, db: -26, to: 0.95},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 8})),
    // X-RAY C: the scar
    {f: 'zap.wav', at: XC_IN - 0.02, db: -27}, {f: 'scribble.wav', at: SCARC0, db: -28, to: 0.45}, {f: 'bonk.wav', at: BUMPC, db: -31},
    // the ending: hide the arm, tiptoe, the croc lunges
    {f: 'whoosh.wav', at: S7 - 0.02, db: -30}, {f: 'bubbles.wav', at: S7 + 0.1, db: -33, to: 0.8}, {f: 'whoosh_slow.wav', at: HIDE0, db: -28},
    ...[0, 1, 2, 3, 4, 5].map((i) => ({f: 'step.wav', at: TIP0 + 0.06 + 0.22 * i, db: -33} as Cue)),
    {f: 'squeak.wav', at: TUCK + 0.04, db: -30}, {f: 'crocodile.wav', at: LUNGE0 - 0.1, db: -25, from: 0.1, to: 1.25}, {f: 'splash.wav', at: LUNGE0 + 0.06, db: -22},
    {f: 'whoosh.wav', at: PUSH - 0.05, db: -25},
  ];
  // every effect after frame 0 sits 3 dB lower than written above, so the voice stays clear
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 3} : cc));
};
/** the sound effects alone (no voice) - for checking the mix: render.mjs AxoFx work/fx.wav */
export const AxoFx: React.FC = () => <SoundLayer cues={axoCues()} />;
export const AxoVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<AxoScene t={0} />}>
        <AxoScene t={t} />
      </LoopOut>
      <Look />
      <SoundLayer voice="axolotl/vo/tight.mp3" voiceAt={0.1} cues={axoCues()} />
    </AbsoluteFill>
  );
};
export const AxoWide: React.FC = () => <WideFit.Provider value={0.72}><AxoVideo /></WideFit.Provider>;
