// The elephant (from videos/beetle, plus a free trunk tip for snorkelling, a walk cycle and a trunk spray) and a duck.
import React from 'react';
import {INK, lerp} from './lib/kit';
import {P, P2, lp2, lidPath} from './rig';

export const ELE = '#A9B3BF', ELE2 = '#8D99A7', ELE_LT = '#C9D0D8', EAR_IN = '#E8B4BE';
export const cbez = (a: P2, c1: P2, c2: P2, b: P2, n = 16): P2[] => Array.from({length: n + 1}, (_, i) => {
  const u = i / n, v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0],
    v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]] as P2;
});
/** a ribbon along pts tapering from w0 to w1 with a round tip */
export const taper = (pts: P2[], w0: number, w1: number) => {
  const n = pts.length, L: P2[] = [], R: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  return `M ${P(L[0])} ${L.slice(1).map((p) => 'L ' + P(p)).join(' ')} A ${w1 / 2} ${w1 / 2} 0 0 1 ${P(R[n - 1])} ${R.slice(0, n - 1).reverse().map((p) => 'L ' + P(p)).join(' ')} Z`;
};
/** the snorkel tip: a rim with two nostrils (drawn at the end of a trunk, angle a in degrees) */
export const TrunkTip: React.FC<{p: P2; a: number; w: number; fill: string; flare?: number}> = ({p, a, w, fill, flare = 0}) => (
  <g transform={`translate(${P(p)}) rotate(${a.toFixed(1)})`}>
    <ellipse cx={0} cy={0} rx={w * 0.62 * (1 + 0.25 * flare)} ry={w * 0.3} fill={fill} stroke={INK} strokeWidth={5} />
    <ellipse cx={-w * 0.2} cy={0} rx={w * 0.12} ry={w * 0.09} fill={INK} /><ellipse cx={w * 0.2} cy={0} rx={w * 0.12} ry={w * 0.09} fill={INK} />
  </g>
);

export type EFace = 'calm' | 'smile' | 'smug' | 'worry' | 'whee';
/** a chunky cartoon elephant, side view facing right (dir -1 = left), feet at (0, 0). tip = trunk end in local coords
 * (default: curled down), walk = leg swing phase amount, ph = walk phase */
export const Elephant: React.FC<{t: number; face: EFace; dir: number; tip?: P2; walk?: number; ph?: number; seed?: number; uid: string}> =
  ({t, face, dir, tip, walk = 0, ph = 0, seed = 0, uid}) => {
  const flap = 1 - 0.13 * Math.sin(t * 5.2 + seed * 1.7);
  const leg = (x: number, far: boolean, k: number) => (
    <g key={x} transform={walk ? `rotate(${(walk * 14 * Math.sin(ph + k)).toFixed(2)} ${x} -96)` : undefined}>
      <path d={`M ${x - 27} -96 L ${x - 27} -9 Q ${x - 27} 0 ${x - 18} 0 L ${x + 18} 0 Q ${x + 27} 0 ${x + 27} -9 L ${x + 27} -96 Z`} fill={far ? ELE2 : ELE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {!far ? [-13, 0, 13].map((dx) => <path key={dx} d={`M ${x + dx - 6} -1 Q ${x + dx} -11 ${x + dx + 6} -1`} fill="#F6F1E8" stroke={INK} strokeWidth={3.5} />) : null}
    </g>
  );
  const base: P2 = [180, -146];
  const pts = tip ? cbez(base, [214, -150], [tip[0] + 10, lerp(-150, tip[1], 0.45)], tip, 16)
    : cbez(base, [214, -118], [212, -62], [236, -46], 14);
  const last = pts[pts.length - 1], prev = pts[pts.length - 2];
  const ta = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI + 90;
  const ex = 148, ey = -180;
  let eye: React.ReactNode;
  if (face === 'smile') eye = <path d={`M ${ex - 11} ${ey + 3} Q ${ex} ${ey - 9} ${ex + 11} ${ey + 3}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  else {
    const big = face === 'whee' ? 1.25 : 1;
    eye = <g>
      <ellipse cx={ex} cy={ey} rx={11 * big} ry={13 * big} fill="#fff" stroke={INK} strokeWidth={4.5} />
      <circle cx={ex + 2} cy={ey + 1} r={5.5} fill={INK} />
      {face === 'smug' ? <path d={lidPath(ex, ey, 11.5, 13.5, 0.46)} fill={ELE} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
    </g>;
  }
  const brow = face === 'worry' ? `M ${ex - 14} ${ey - 26} L ${ex + 12} ${ey - 18}` : face === 'smug' ? `M ${ex - 14} ${ey - 22} L ${ex + 14} ${ey - 30}` : '';
  return (
    <g transform={`scale(${dir} 1)`}>
      <defs><radialGradient id={`bEle${uid}`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor={ELE_LT} /><stop offset="0.65" stopColor={ELE} /><stop offset="1" stopColor={ELE2} /></radialGradient></defs>
      {leg(-72, true, 0)}{leg(98, true, Math.PI)}
      <path d="M -160 -150 Q -194 -116 -182 -74" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M -160 -150 Q -194 -116 -182 -74" stroke={ELE2} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -191 -82 L -182 -54 L -171 -80 Z" fill={INK} />
      <ellipse cx={-14} cy={-130} rx={152} ry={96} fill={`url(#bEle${uid})`} stroke={INK} strokeWidth={8} />
      <path d="M -118 -192 Q -40 -224 58 -202" stroke={ELE_LT} strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.75} />
      {leg(-112, false, Math.PI)}{leg(62, false, 0)}
      <circle cx={122} cy={-152} r={78} fill={ELE} stroke={INK} strokeWidth={8} />
      <path d={taper(pts, 42, 22)} fill={ELE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[4, 7, 10].map((i) => { const p = pts[i], q = pts[i + 1]; const a = Math.atan2(q[1] - p[1], q[0] - p[0]); const w = lerp(42, 22, i / (pts.length - 1)) * 0.36;
        return <path key={i} d={`M ${P([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w])} L ${P([p[0] + Math.sin(a) * w * 0.5, p[1] - Math.cos(a) * w * 0.5])}`} stroke={ELE2} strokeWidth={4} strokeLinecap="round" />; })}
      {tip ? <TrunkTip p={last} a={ta} w={24} fill={ELE} /> : null}
      <path d="M 166 -116 Q 188 -94 212 -104 Q 192 -110 178 -126 Z" fill="#FFFDF4" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <g transform={`translate(106 0) scale(${flap.toFixed(3)} 1) translate(-106 0)`}>
        <path d="M 102 -214 C 40 -228 18 -150 38 -102 C 54 -70 98 -80 110 -112 Z" fill={ELE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 95 -197 C 54 -205 40 -152 53 -117 C 63 -96 90 -100 99 -122 Z" fill={EAR_IN} opacity={0.85} />
      </g>
      {eye}
      {brow ? <path d={brow} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : null}
      {face === 'whee' ? <ellipse cx={160} cy={-110} rx={9} ry={11} fill="#5A2328" stroke={INK} strokeWidth={4} />
        : <path d={face === 'worry' ? 'M 150 -108 q 6 -5 12 0' : 'M 146 -114 Q 156 -102 168 -112'} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      <circle cx={132} cy={-150} r={9} fill="#F0A9B6" opacity={0.5} />
    </g>
  );
};

/** a cartoon duck floating (side view facing right, waterline at y = 0); jump 0..1 = startled hop, flapK = wing flap */
export const Duck: React.FC<{x: number; y: number; s: number; dir: number; t: number; jump?: number; scared?: boolean}> = ({x, y, s, dir, t, jump = 0, scared = false}) => {
  const hop = -120 * Math.sin(Math.PI * jump);
  const wing = jump > 0 && jump < 1 ? -50 * Math.abs(Math.sin(t * 30)) : 0;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + hop + 3 * Math.sin(t * 3)).toFixed(1)}) scale(${(s * dir).toFixed(3)} ${s.toFixed(3)})`}>
      <path d="M -60 -10 Q -64 -46 -20 -44 L 22 -44 Q 52 -40 50 -10 Q 30 8 -20 8 Q -52 6 -60 -10 Z" fill="#FFE066" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -60 -26 L -78 -38 L -66 -14 Z" fill="#FFE066" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`rotate(${wing} -10 -30)`}><path d="M -34 -30 Q -6 -40 14 -26 Q -6 -6 -30 -14 Z" fill="#F5C842" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
      <circle cx={34} cy={-66} r={28} fill="#FFE066" stroke={INK} strokeWidth={6} />
      <path d="M 56 -66 Q 82 -64 84 -56 Q 74 -48 56 -54 Z" fill="#FF9F43" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {scared ? <g><circle cx={42} cy={-74} r={9} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={44} cy={-74} r={3.5} fill={INK} /></g>
        : <circle cx={42} cy={-72} r={5} fill={INK} />}
      {scared ? <path d="M 30 -98 L 34 -86 M 44 -102 L 44 -88 M 58 -98 L 52 -86" stroke={INK} strokeWidth={4} strokeLinecap="round" /> : null}
    </g>
  );
};
void lp2;
