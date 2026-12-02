// The cat (front view, sitting, one paw that can swipe / grab), copied from videos/catland. Moods: smug, happy, wide,
// annoyed, shock, lick, cross, squeeze, grin.
import React from 'react';
import {INK, W, lerp, eio, clamp} from './lib/kit';
import {P2, P, lp2} from './rig';
export const GOLD_C = '#FFD43B';
const XNAVY = '#151C40', XLINE = '#7F93D1', XFILL = '#2E3B7E', XBONE = '#DCE6FF';
const PLASTER = '#F2C88F', PLASTER_DK = '#D9A867';
const GOLD = GOLD_C;
export const cbez = (a: P2, b: P2, c: P2, d: P2, n = 18): P2[] => Array.from({length: n + 1}, (_, i) => {
  const u = i / n, v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]] as P2;
});
/** a tapered tube along pts (tail) as one closed outline */
export const taper = (pts: P2[], w0: number, w1: number) => {
  const L: P2[] = [], R: P2[] = [];
  pts.forEach((p, i) => {
    const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1;
    const w = lerp(w0, w1, i / (pts.length - 1)) / 2;
    L.push([p[0] - (dy / d) * w, p[1] + (dx / d) * w]); R.push([p[0] + (dy / d) * w, p[1] - (dx / d) * w]);
  });
  const e = pts[pts.length - 1], r = w1 / 2;
  return `M ${L.map(P).join(' L ')} A ${r} ${r} 0 0 1 ${P(R[R.length - 1])} L ${R.reverse().map(P).join(' L ')} Z` + (e ? '' : '');
};
export const quadD = (S: P2, E: P2, H: P2) => { const C: P2 = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2]; return `M ${P(S)} Q ${P(C)} ${P(H)}`; };
const Plaster: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => s > 0.01 ? (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[-28, 28].map((a) => <g key={a} transform={`rotate(${a})`}>
      <rect x={-27} y={-9} width={54} height={18} rx={8} fill={PLASTER} stroke={INK} strokeWidth={4} />
      <rect x={-9} y={-7} width={18} height={14} rx={3} fill={PLASTER_DK} />
      {[-18, 14].map((dx) => <circle key={dx} cx={dx} cy={0} r={1.8} fill={PLASTER_DK} />)}
    </g>)}
  </g>
) : null;

export type Pal = {fur: string; st: string; lt: string; pink: string; face?: string};
export const ORANGE: Pal = {fur: '#F2A33A', st: '#B9601A', lt: '#FFF0D9', pink: '#F49AA4'};
// cat eye: almond with a pupil (pw 0 = slit, 1 = round)
const almond = (rx: number, ry: number) => {
  const a = (rx * 0.62).toFixed(1), b = (ry * 1.32).toFixed(1);
  return `M ${-rx} 0 C -${a} -${b} ${a} -${b} ${rx} 0 C ${a} ${b} -${a} ${b} ${-rx} 0 Z`;
};
export type CMood = 'smug' | 'happy' | 'wide' | 'annoyed' | 'shock' | 'lick' | 'cross' | 'squeeze' | 'grin';
const CatEye: React.FC<{x: number; y: number; rx: number; ry: number; m: CMood; look: P2; sd: number; lidC: string; id: string; xr?: boolean}> = ({x, y, rx, ry, m, look, sd, lidC, id, xr}) => {
  if (m === 'happy' || m === 'lick' || m === 'grin') return <path d={`M ${x - rx} ${y + 5} Q ${x} ${y - ry * 0.95} ${x + rx} ${y + 5}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  if (m === 'squeeze') return <path d={`M ${x + sd * rx * 0.7} ${y - ry * 0.75} L ${x - sd * rx * 0.6} ${y} L ${x + sd * rx * 0.7} ${y + ry * 0.75}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const A = almond(rx, ry);
  const lid = m === 'smug' ? 0.45 : m === 'annoyed' ? 0.5 : 0;
  const lk: P2 = m === 'cross' ? [-sd * 0.9, 0.2] : look;
  const pw = m === 'shock' || m === 'wide' ? 0.9 : m === 'cross' ? 0.5 : 0.3;
  const prx = lerp(rx * 0.08, rx * 0.5, pw), pry = ry * lerp(0.98, 0.84, pw);
  const px = lk[0] * rx * 0.3, py = lk[1] * ry * 0.22;
  const ly = -ry * 1.05 + 2.1 * ry * lid;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><path d={A} /></clipPath></defs>
      <path d={A} fill={xr ? XFILL : '#B5D94A'} />
      <g clipPath={`url(#${id})`}>
        {xr ? null : <path d={A} fill="none" stroke="#7A9E2C" strokeWidth={rx * 0.32} opacity={0.6} />}
        <ellipse cx={px} cy={py} rx={prx} ry={pry} fill={xr ? XNAVY : INK} />
        <circle cx={px - rx * 0.3} cy={py - ry * 0.42} r={rx * 0.15} fill="#FFFFFF" />
        {lid > 0.01 ? <path d={`M ${-rx - 6} ${-ry * 2} H ${rx + 6} V ${ly.toFixed(1)} H ${-rx - 6} Z`} fill={lidC} /> : null}
        {lid > 0.01 ? <path d={`M ${-rx - 6} ${ly.toFixed(1)} H ${rx + 6}`} stroke={INK} strokeWidth={4.5} /> : null}
      </g>
      <path d={A} fill="none" stroke={xr ? XBONE : INK} strokeWidth={4.8} strokeLinejoin="round" />
    </g>
  );
};
/** the cat's head, front view, centre at 0,0 (radius ~66) */
const CatHead: React.FC<{p: Pal; m: CMood; look: P2; uid: string; band?: number; xr?: boolean; ear?: number; tongue?: number}> = ({p, m, look, uid, band = 0, xr = false, ear = 0, tongue = 0}) => {
  const fur = xr ? XFILL : p.fur, st = xr ? XLINE : p.st, lt = xr ? XFILL : p.lt, pink = xr ? XFILL : p.pink, ink = xr ? XBONE : INK;
  let mouth: React.ReactNode;
  if (m === 'shock') mouth = <ellipse cx={0} cy={31} rx={8} ry={10} fill="#5A2328" stroke={ink} strokeWidth={4} />;
  else if (m === 'annoyed' || m === 'cross') mouth = <path d="M -11 27 L 11 27" stroke={ink} strokeWidth={4} strokeLinecap="round" />;
  else if (m === 'smug') mouth = <path d="M -13 24 Q -6 31 0 24 Q 7 30 15 20" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  else if (m === 'grin') mouth = <path d="M -17 22 Q -8 36 0 24 Q 8 36 17 22" stroke={ink} strokeWidth={4.5} fill="#5A2328" strokeLinecap="round" strokeLinejoin="round" />;
  else if (m === 'squeeze') mouth = <path d="M -14 28 Q 0 20 14 28" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />;
  else mouth = <path d="M -13 23 Q -6 31 0 23 Q 6 31 13 23" stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const brows = m === 'smug' ? 'M -42 -32 L -17 -30 M 16 -37 Q 28 -45 41 -38'
    : m === 'annoyed' ? 'M -42 -38 L -15 -28 M 15 -28 L 42 -38' : m === 'shock' ? 'M -41 -40 Q -28 -48 -15 -41 M 15 -41 Q 28 -48 41 -40' : '';
  return (
    <g>
      <path d="M -62 -24 L -52 -86 L -14 -50 Z" fill={fur} stroke={ink} strokeWidth={6.5} strokeLinejoin="round" /><path d="M -53 -36 L -48 -71 L -25 -50 Z" fill={pink} />
      <path d="M 62 -24 L 52 -86 L 14 -50 Z" fill={fur} stroke={ink} strokeWidth={6.5} strokeLinejoin="round" /><path d="M 53 -36 L 48 -71 L 25 -50 Z" fill={pink} />
      <path d="M -58 4 L -82 16 L -60 28 Z M 58 4 L 82 16 L 60 28 Z" fill={fur} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={66} ry={56} fill={fur} stroke={ink} strokeWidth={7} />
      <path d="M -12 -54 L -9 -38 M 0 -56 L 0 -39 M 12 -54 L 9 -38 M -65 -2 L -48 1 M -63 11 L -48 9 M 65 -2 L 48 1 M 63 11 L 48 9" stroke={st} strokeWidth={5.5} strokeLinecap="round" />
      <ellipse cx={-12} cy={20} rx={17} ry={13} fill={lt} /><ellipse cx={12} cy={20} rx={17} ry={13} fill={lt} />
      <CatEye x={-27} y={-6} rx={21} ry={17} sd={-1} m={m} look={look} lidC={fur} id={`ce${uid}l`} xr={xr} />
      <CatEye x={27} y={-6} rx={21} ry={17} sd={1} m={m} look={look} lidC={fur} id={`ce${uid}r`} xr={xr} />
      {brows && !xr ? <path d={brows} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : null}
      <path d="M -8 9 L 8 9 L 0 18 Z" fill={xr ? XNAVY : pink} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      {mouth}
      {tongue > 0.01 ? <path d={`M -7 27 Q 0 ${27 + 18 * tongue} 7 27 Z`} fill="#E4677A" stroke={INK} strokeWidth={3} /> : null}
      {xr ? null : <path d="M -26 18 L -82 8 M -26 23 L -84 22 M -26 28 L -80 36 M 26 18 L 82 8 M 26 23 L 84 22 M 26 28 L 80 36" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />}
      <Plaster x={0} y={46} s={band * 0.8} rot={6} />
      {ear > 0.01 ? <g opacity={ear}>
        {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 44} -28)`}>
          <circle r={22} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.5} />
          <path d="M -9 0 A 9 9 0 1 1 0 9 A 5 5 0 1 1 5 0" fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
        </g>)}
      </g> : null}
    </g>
  );
};

/** the cat sitting, front view, paws on the ground at (x, y) */
export type CF = {x: number; y: number; s: number; p: Pal; m: CMood; look: P2; tilt: number; paw: number; pawTo: P2; band: number; tongue: number; sx?: number; sy?: number};
/** world position of the cat's moving paw */
export const catPaw = (c: CF): P2 => { const pw = c.paw > 0.01 ? eio(clamp(c.paw)) : 0; const p = lp2([20, -8], c.pawTo, pw);
  return [c.x + p[0] * c.s * (c.sx ?? 1), c.y + p[1] * c.s * (c.sy ?? 1)]; };
/** claws 0..1 = three hooked claws out of the moving paw; atPaw = drawn at the paw (local, unscaled units) */
export const CatFront: React.FC<{t: number; c: CF; uid: string; claws?: number; atPaw?: React.ReactNode}> = ({t, c, uid, claws = 0, atPaw}) => {
  const {fur, st, lt} = c.p;
  const sw = 12 * Math.sin(t * 2.4);
  const tailPts = cbez([42, -20], [104, -8], [124 + sw * 0.4, -92], [92 + sw, -142]);
  const pw = c.paw > 0.01 ? eio(clamp(c.paw)) : 0;
  const pawRest: P2 = [20, -8], pawS: P2 = [20, -90];
  const pawP = lp2(pawRest, c.pawTo, pw);
  const pawD = quadD(pawS, lp2(pawS, pawP, 0.5), pawP);
  return (
    <W><g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${(c.s * (c.sx ?? 1)).toFixed(3)} ${(c.s * (c.sy ?? 1)).toFixed(3)})`}>
      <path d={taper(tailPts, 22, 14)} fill={fur} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[0.42, 0.64, 0.86].map((u, i) => { const q = tailPts[Math.round(u * (tailPts.length - 1))]; return <circle key={i} cx={q[0]} cy={q[1]} r={5} fill={st} />; })}
      <ellipse cx={-50} cy={-30} rx={30} ry={32} fill={fur} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={50} cy={-30} rx={30} ry={32} fill={fur} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={0} cy={-68} rx={56} ry={68} fill={fur} stroke={INK} strokeWidth={7} />
      <path d="M -42 -100 Q -32 -92 -28 -78 M 42 -100 Q 32 -92 28 -78 M -52 -62 Q -42 -56 -38 -44 M 52 -62 Q 42 -56 38 -44" stroke={st} strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-72} rx={28} ry={44} fill={lt} />
      {[-1, 1].map((sd) => (pw > 0.01 && sd === 1) ? null : <g key={sd}>
        <rect x={sd * 20 - 11} y={-80} width={22} height={76} rx={11} fill={fur} stroke={INK} strokeWidth={6} />
        <ellipse cx={sd * 20} cy={-6} rx={16} ry={9} fill={lt} stroke={INK} strokeWidth={4.5} />
      </g>)}
      <g transform={`translate(0 -158) rotate(${c.tilt.toFixed(2)})`}>
        <CatHead p={c.p} m={c.m} look={c.look} uid={uid} band={c.band} tongue={c.tongue} />
      </g>
      {pw > 0.01 ? <g>
        <path d={pawD} stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={pawD} stroke={fur} strokeWidth={15} fill="none" strokeLinecap="round" />
        <circle cx={pawP[0]} cy={pawP[1]} r={15} fill={lt} stroke={INK} strokeWidth={4.5} />
        <path d={`M ${pawP[0] - 6} ${pawP[1] - 12} v 7 M ${pawP[0] + 1} ${pawP[1] - 14} v 7 M ${pawP[0] + 8} ${pawP[1] - 12} v 7`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
        {claws > 0.01 ? [-1, 0, 1].map((k) => <path key={k} transform={`translate(${pawP[0] - 12 + k * 3} ${pawP[1] + k * 10}) scale(${claws})`}
          d="M 0 -5 Q -16 -4 -24 8 Q -12 2 0 5 Z" fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />) : null}
        {atPaw ? <g transform={`translate(${pawP[0]} ${pawP[1]})`}>{atPaw}</g> : null}
      </g> : null}
    </g></W>
  );
};

