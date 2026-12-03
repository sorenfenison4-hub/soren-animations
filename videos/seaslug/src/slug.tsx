// The sea slug (Elysia, side view facing right; origin = ground under its middle). Green leaf body with ruffled side flaps
// (parapodia), a head with two rolled "ear" tentacles (rhinophores) and a cartoon face. headOff 0..1 = the head has let go
// (a pink stump on both sides), headDx = how far the head has crawled away from the body.
import React from 'react';
import {INK, W, lerp} from './lib/kit';
import {P, P2, smoothD} from './rig';

export const SLUG = '#5FBF4A', SLUG_DK = '#3E9A33', SLUG_LT = '#A6E08A', SLUG_SPOT = '#F2F7D9', STUMP = '#F5A3B5';
export type SM = 'smug' | 'happy' | 'focus' | 'shock' | 'calm';
export type SS = {x: number; y: number; s: number; dir: 1 | -1; m: SM; headOff: number; headDx: number; strain: number; look?: number};

const frill = (t: number, cx: number, cy: number, rx: number, ry: number, ph: number, n = 22): string => {
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, wob = 1 + 0.07 * Math.sin(a * 7 + t * 3 + ph);
    pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob]);
  }
  return smoothD(pts);
};
const SlugHead: React.FC<{t: number; m: SM; strain: number; look: number; stump: boolean}> = ({t, m, strain, look, stump}) => {
  const wig = strain * 4 * Math.sin(t * 40);
  const eye = (ex: number) => {
    if (m === 'happy') return <path d={`M ${ex - 8} -46 Q ${ex} -55 ${ex + 8} -46`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    if (m === 'focus') return <path d={`M ${ex - 8} -48 L ${ex + 8} -48`} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    const r = m === 'shock' ? 9 : 7.5, lid = m === 'smug' ? 0.5 : 0;
    return <g>
      <circle cx={ex} cy={-48} r={r} fill={INK} /><circle cx={ex - 2 + look * 2} cy={-51} r={2.6} fill="#fff" />
      {lid ? <path d={`M ${ex - r - 2} ${-48 - r - 2} H ${ex + r + 2} V ${-48 - r + 2 * r * lid} H ${ex - r - 2} Z`} fill={SLUG} stroke={INK} strokeWidth={3} /> : null}
    </g>;
  };
  return (
    <g transform={`translate(${wig.toFixed(1)} 0)`}>
      {/* rhinophores (rolled ear tentacles) */}
      {[[-2, -14], [22, 8]].map(([dx, rr], i) => <g key={i} transform={`translate(${dx} -70) rotate(${rr + 6 * Math.sin(t * 2.4 + i)})`}>
        <path d="M -9 6 Q -14 -26 -4 -44 Q 8 -30 9 6 Z" fill={SLUG} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -3 2 Q -5 -20 -2 -34" stroke={SLUG_DK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>)}
      <ellipse cx={8} cy={-38} rx={44} ry={34} fill={SLUG} stroke={INK} strokeWidth={5.5} />
      <ellipse cx={-2} cy={-24} rx={26} ry={10} fill={SLUG_LT} opacity={0.8} />
      {stump ? <ellipse cx={-34} cy={-36} rx={9} ry={22} fill={STUMP} stroke={INK} strokeWidth={4} /> : null}
      {eye(10)}{eye(32)}
      {m === 'shock' ? <ellipse cx={36} cy={-22} rx={6} ry={7} fill="#5A2328" stroke={INK} strokeWidth={2.5} />
        : m === 'smug' || m === 'happy' ? <path d="M 22 -26 Q 34 -16 46 -28" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        : <path d="M 26 -22 L 44 -24" stroke={INK} strokeWidth={4} strokeLinecap="round" />}
      {m === 'smug' ? <path d="M 2 -64 Q 10 -70 18 -64 M 26 -63 Q 33 -70 41 -64" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};
export const Slug: React.FC<{t: number; S: SS}> = ({t, S}) => {
  const off = S.headOff > 0.01;
  const crawl = S.headDx > 0.5 ? Math.sin(t * 14) : 0;
  const twitch = off ? 3 * Math.sin(t * 9) : 0;
  return (
    <W><g transform={`translate(${S.x.toFixed(1)} ${S.y.toFixed(1)}) scale(${(S.s * S.dir).toFixed(3)} ${S.s.toFixed(3)})`}>
      {/* the body: a leaf with ruffled side flaps */}
      <g transform={`rotate(${twitch.toFixed(2)} -40 -30)`}>
        <path d={frill(t, -60, -42, 108, 44, 0)} fill={SLUG_DK} stroke={INK} strokeWidth={5.5} />
        <path d={frill(t, -56, -34, 92, 32, 1.3, 18)} fill={SLUG} stroke={INK} strokeWidth={4.5} />
        <path d="M -140 -34 Q -60 -40 20 -32 M -120 -22 Q -60 -26 0 -20 M -110 -48 Q -60 -54 -6 -46" stroke={SLUG_DK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {[[-110, -40], [-80, -26], [-40, -44], [-20, -24], [-130, -28], [-60, -50]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4.5} fill={SLUG_SPOT} />)}
        <path d="M -150 -6 Q -60 4 30 -6" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        {off ? <ellipse cx={34} cy={-34} rx={9} ry={22} fill={STUMP} stroke={INK} strokeWidth={4} opacity={S.headOff} /> : null}
      </g>
      {/* the neck seam while it lets go */}
      {S.strain > 0.05 && !off ? <path d={`M 36 -64 L 30 -52 L 38 -42 L 30 -30 L 38 -18 L 32 -8`} stroke={INK} strokeWidth={4} fill="none" strokeDasharray="7 7" opacity={S.strain} /> : null}
      <g transform={`translate(${(lerp(0, 18, S.headOff) + S.headDx).toFixed(1)} ${(-Math.abs(crawl) * 4).toFixed(1)}) scale(${(1 + 0.06 * crawl).toFixed(3)} ${(1 - 0.05 * crawl).toFixed(3)}) translate(70 0)`}>
        <SlugHead t={t} m={S.m} strain={S.strain} look={S.look ?? 0} stump={off} />
      </g>
    </g></W>
  );
};
void P;
