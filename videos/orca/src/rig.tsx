// The guy drawn in code (front view, from videos/regrow + videos/porcupine), trimmed for this video: no powers on the body;
// his mouth is drawn separately (OrcaMouth in Orca.tsx) in head space via headTf(), so a shark's tail can sit between his teeth.
import React from 'react';
import {INK, FONT, W, HEAD_R, seg, popIn, lerp, clamp} from './lib/kit';

export const GOLD = '#FFD43B', RED = '#E2453C', WHITE = '#FFFFFF', FACE_C = '#F1EFEA';
export const XNAVY = '#151C40', XBONE = '#DCE6FF';

export type P2 = [number, number];
export const P = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
export const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P2, k: number): P2 => [a[0] * k, a[1] * k];
export const lp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const angOf = (v: P2) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
export const len2 = (v: P2) => Math.hypot(v[0], v[1]);
export const rot2 = (p: P2, deg: number): P2 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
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

// ---------- stickers ----------
export const Txt: React.FC<{x: number; y: number; s: number; text: string; size?: number; rot?: number; fill?: string}> = ({x, y, s, text, size = 80, rot = 0, fill = '#FFFFFF'}) => s > 0.01 ? (
  <W><text x={0} y={0} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`} textAnchor="middle" dominantBaseline="middle"
    fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round"
    style={{paintOrder: 'stroke'}} letterSpacing={-1}>{text}</text></W>) : null;
export const Card: React.FC<{text: string; top: number; color?: string; fg?: string; s?: number; rot?: number; size?: number; left?: number}> = ({text, top, color = '#fff', fg = INK, s = 1, rot = -3, size = 54, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: fg, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: size, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** a big screen-space sticker word (white text, thick ink outline) */
export const Big: React.FC<{text: string; left: number; top: number; s: number; size?: number; rot?: number; color?: string}> = ({text, left, top, s, size = 96, rot = -4, color = '#FFFFFF'}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.15)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', letterSpacing: -1}}>{text}</div>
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
export const Face: React.FC<{t: number; m: Mood; look: P2; lidC: string; noMouth?: boolean; tears?: number}> = ({t, m, look, lidC, noMouth, tears = 0}) => {
  const eye = (sd: number) => {
    const ex = sd * 24, ey = -12;
    if (m === 'joy' || m === 'happy' || m === 'grin') return <path key={sd} d={`M ${ex - 12} ${ey + 4} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 4}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (m === 'oof') return <path key={sd} d={`M ${ex + 11 * sd} ${ey - 9} L ${ex - 8 * sd} ${ey} L ${ex + 11 * sd} ${ey + 9}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (m === 'dizzy') return <g key={sd} transform={`translate(${ex} ${ey}) rotate(${(t * 720 * sd).toFixed(0)})`}><path d={SPIRAL} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /></g>;
    const big = m === 'pop' ? 1.3 : m === 'worry' || m === 'sad' ? 1.1 : 1;
    const rx = 12 * big, ry = 15 * big;
    const lid = m === 'focus' ? 0.34 : m === 'smug' ? 0.46 : m === 'sad' ? 0.32 : 0;
    const px = ex + look[0] * 4.8, py = ey + look[1] * 5;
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
  let mouth: React.ReactNode = null;
  if (!noMouth) {
    if (m === 'joy') mouth = <g><path d="M -30 -4 Q 0 -9 30 -4 Q 26 30 0 33 Q -26 30 -30 -4 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>;
    else if (m === 'smug') mouth = <path d="M -20 10 Q 4 22 24 2" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    else if (m === 'sad') mouth = <path d="M -16 16 Q 0 4 16 16" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    else mouth = <path d="M -18 10 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
  // tears: two blue streams running down from the eyes
  const tear = tears > 0.01 ? [-1, 1].map((sd) => {
    const ph = (t * 1.6 + (sd > 0 ? 0.5 : 0)) % 1;
    return <g key={'t' + sd} opacity={tears}>
      <path d={`M ${sd * 30} 0 q ${sd * 4} 14 ${sd * 2} 30`} stroke="#7FD3F0" strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={sd * 33} cy={6 + ph * 40} rx={6} ry={8} fill="#7FD3F0" stroke={INK} strokeWidth={3} />
    </g>;
  }) : null;
  return <g>{eye(-1)}{eye(1)}{brow(-1)}{brow(1)}{tear}<g transform="translate(0 28)">{mouth}</g></g>;
};

export type GS = {x: number; y: number; s: number; mood: Mood; look: P2; tilt: number; sq: number; rot: number;
  hA: P2; hB: P2; fA: P2; fB: P2; wig: number; puff: number; tears: number; noMouth: boolean};
export const SHX = 38, SHY = -90, NECK = -165, LEG = 40, ARM = 77, HIPY = -84;
export const SA: P2 = [-SHX, SHY], SB: P2 = [SHX, SHY];
export const LS = (sd: number): P2 => [sd * 19, 4];
export const HA_REST: P2 = [-56, 54], HB_REST: P2 = [56, 54];
export const G0: GS = {x: 0, y: HIPY, s: 1, mood: 'smug', look: [0.3, 0.2], tilt: 0, sq: 0, rot: 0, hA: [-90, -6], hB: [94, -26], fA: [-26, 70], fB: [26, 70],
  wig: 0, puff: 0, tears: 0, noMouth: true};
const armSd = (h: P2, sdDefault: number) => (h[1] > SHY + 10 ? sdDefault : -sdDefault);
export const torsoD = (tw: number, top: number, bot: number) => {
  const h = bot - top, r1 = Math.min(34, h * 0.3), r2 = Math.min(29, h * 0.26), sw = tw * 0.6;
  return `M ${-sw} ${top} C ${-tw + 5} ${top + r1 * 0.18} ${-tw} ${top + r1 * 0.5} ${-tw} ${top + r1} L ${-tw + 1} ${bot - r2} Q ${-tw + 1} ${bot} ${-tw + r2} ${bot} ` +
    `L ${tw - r2} ${bot} Q ${tw - 1} ${bot} ${tw - 1} ${bot - r2} L ${tw} ${top + r1} C ${tw} ${top + r1 * 0.5} ${tw - 5} ${top + r1 * 0.18} ${sw} ${top} Z`;
};
/** SVG transform from world space into his head space (head centre at 0, 0, radius HEAD_R) */
export const headTf = (g: GS) => `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)}) translate(0 ${NECK}) rotate(${g.tilt.toFixed(2)}) scale(${(1 + 0.08 * g.sq).toFixed(3)} ${(1 - 0.1 * g.sq).toFixed(3)})`;
/** a world point given in head space */
export const headPt = (g: GS, p: P2): P2 => {
  const q: P2 = [p[0] * (1 + 0.08 * g.sq), p[1] * (1 - 0.1 * g.sq)];
  const r = rot2(q, g.tilt), h: P2 = [r[0], r[1] + NECK];
  return add([g.x, g.y], rot2(mul(h, g.s), g.rot));
};

/** the guy: legs, torso, arms, head with face (no mouth when noMouth - draw OrcaMouth after him in head space) */
export const Guy: React.FC<{t: number; g: GS; arms?: 'front' | 'back'}> = ({t, g, arms = 'front'}) => {
  const body = WHITE;
  const SAl = LS(-1), EA = ik(SAl, g.fA, LEG, LEG, 1), CA = ctrl(SAl, EA, g.fA);
  const SBl = LS(1), EB = ik(SBl, g.fB, LEG, LEG, -1), CB = ctrl(SBl, EB, g.fB);
  const armGeo = (S: P2, H: P2, sd: number) => { const E = ik(S, H, ARM, ARM, sd); return ctrl(S, E, H); };
  const CAa = armGeo(SA, g.hA, armSd(g.hA, 1)), CBa = armGeo(SB, g.hB, armSd(g.hB, -1));
  const armA = <g><Tube d={`M ${P(SA)} Q ${P(CAa)} ${P(g.hA)}`} w={29} fill={body} /><Hand x={g.hA[0]} y={g.hA[1]} a={angOf(sub(g.hA, CAa))} fill={body} wig={g.wig} /></g>;
  const armB = <g><Tube d={`M ${P(SB)} Q ${P(CBa)} ${P(g.hB)}`} w={29} fill={body} /><Hand x={g.hB[0]} y={g.hB[1]} a={angOf(sub(g.hB, CBa))} fill={body} wig={g.wig} /></g>;
  const headT = `translate(0 ${NECK}) rotate(${g.tilt.toFixed(2)}) scale(${(1 + 0.08 * g.sq).toFixed(3)} ${(1 - 0.1 * g.sq).toFixed(3)})`;
  const puff = g.puff;
  return (
    <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`}>
      {arms === 'back' ? <g>{armA}{armB}</g> : null}
      <Tube d={`M ${P(SAl)} Q ${P(CA)} ${P(g.fA)}`} w={30} fill={body} />
      <ellipse cx={g.fA[0] - 2} cy={g.fA[1] + 5} rx={23} ry={9.5} fill={body} stroke={INK} strokeWidth={6} />
      <Tube d={`M ${P(SBl)} Q ${P(CB)} ${P(g.fB)}`} w={30} fill={body} />
      <ellipse cx={g.fB[0] + 2} cy={g.fB[1] + 5} rx={23} ry={9.5} fill={body} stroke={INK} strokeWidth={6} />
      <path d={torsoD(47, -112, 13)} fill={body} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      {arms === 'front' ? <g>{armA}{armB}</g> : null}
      <g transform={headT}>
        <ellipse rx={(HEAD_R + 1) * (1 + 0.12 * puff)} ry={HEAD_R + 1} fill="url(#rgFace)" stroke={INK} strokeWidth={6.5} />
        <Face t={t} m={g.mood} look={g.look} lidC={FACE_C} noMouth={g.noMouth} tears={g.tears} />
      </g>
    </g></W>
  );
};
