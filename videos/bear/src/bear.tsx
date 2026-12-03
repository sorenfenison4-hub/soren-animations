// The brown bear, front view, drawn in code (from videos/polarbear's polar bear, recoloured brown): standing / walking, or
// sitting with its soles to the camera (sit 0..1), moods incl. asleep and a big yawn, paws placed freely (pawL / pawR).
import React from 'react';
import {INK, W, lerp} from './lib/kit';
import {P2, add, ik, lidPath} from './rig';

export const BROWN = '#A86B3C', BROWN_SH = '#8A5228', BROWN_LT = '#D9A877', SOLE = '#5A3A26', NOSE = '#2A1C14';
const quad = (a: P2, c: P2, b: P2, u: number): P2 => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
const puffRow = (S: P2, C: P2, H: P2, n: number, r0: number, r1: number) => Array.from({length: n}, (_, i) => {
  const u = i / (n - 1); const p = quad(S, C, H, u); return {p, r: lerp(r0, r1, u)};
});
const limbCtl = (S: P2, H: P2, L: number, sd: number): P2 => {
  const E = ik(S, H, L, L, sd);
  return [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2];
};
const PuffInk: React.FC<{row: {p: P2; r: number}[]; w?: number}> = ({row, w = 5.5}) => <>{row.map((c, i) => <circle key={i} cx={c.p[0]} cy={c.p[1]} r={c.r + w} fill={INK} />)}</>;
const PuffFill: React.FC<{row: {p: P2; r: number}[]; fill: string}> = ({row, fill}) => <>{row.map((c, i) => <circle key={i} cx={c.p[0]} cy={c.p[1]} r={c.r} fill={fill} />)}</>;

export type BMood = 'smug' | 'look' | 'happy' | 'sleep' | 'yawn' | 'chew' | 'pop' | 'deadpan';
export type BS = {x: number; y: number; s: number; mood: BMood; pawL: P2; pawR: P2; tilt: number; walk: number; ph: number; rot: number;
  lookX: number; lookY: number; sq: number; sit: number; breathe?: number; holdR?: React.ReactNode};
export const B0: BS = {x: 0, y: 0, s: 1, mood: 'smug', pawL: [-120, -170], pawR: [120, -170], tilt: 0, walk: 0, ph: 0, rot: 0, lookX: 0, lookY: 0, sq: 0, sit: 0};
const BODY_D = 'M -92 -40 C -152 -100 -148 -252 -98 -320 C -66 -358 66 -358 98 -320 C 148 -252 152 -100 92 -40 Q 0 -8 -92 -40 Z';
const HEAD_D = 'M -84 -394 C -86 -456 -42 -482 0 -482 C 42 -482 86 -456 84 -394 C 82 -342 46 -314 0 -314 C -46 -314 -82 -342 -84 -394 Z';
/** where the bear's paw point (local) lands in world space */
export const bearPt = (B: BS, p: P2): P2 => [B.x + p[0] * B.s, B.y + p[1] * B.s];
/** the bear's head centre in world space */
export const bearHead = (B: BS): P2 => [B.x, B.y + (-400 + 70 * B.sit) * B.s];
export const Bear: React.FC<{t: number; B: BS}> = ({t, B}) => {
  const sL = Math.sin(B.ph), bob = -7 * B.walk * Math.abs(sL) + (B.breathe ?? 0) * 4 * Math.sin(t * 3.2);
  const sitY = 70 * B.sit;               // the body drops onto its bottom
  const feet: P2[] = [[-54, -12 - 30 * B.walk * Math.max(0, sL)], [54, -12 - 30 * B.walk * Math.max(0, -sL)]];
  const legs = feet.map((f, i) => puffRow([(i ? 1 : -1) * 50, -70 + bob], [(i ? 1 : -1) * 56, -40], f, 4, 36, 32));
  const SL: P2 = [-94, -292 + bob], SR: P2 = [94, -292 + bob];
  const arms = [[SL, B.pawL, 1], [SR, B.pawR, -1]].map(([S, H, sd]) => { const s = S as P2, h = add(H as P2, [0, bob - sitY]); return {row: puffRow(s, limbCtl(s, h, 92, (sd as number)), h, 6, 33, 29), h}; });
  const eyes = (sd: number) => {
    const cx = sd * 31 + B.lookX * 3, cy = -414 + B.lookY * 3;
    if (B.mood === 'happy' || B.mood === 'chew') return <path key={sd} d={`M ${cx - 11} ${cy + 4} Q ${cx} ${cy - 9} ${cx + 11} ${cy + 4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (B.mood === 'sleep' || B.mood === 'yawn') return <path key={sd} d={`M ${cx - 12} ${cy - 2} Q ${cx} ${cy + 9} ${cx + 12} ${cy - 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (B.mood === 'pop') return <g key={sd}><ellipse cx={cx} cy={cy} rx={14} ry={16} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><circle cx={cx} cy={cy + 2} r={6.5} fill={INK} /></g>;
    const lid = B.mood === 'smug' ? 0.5 : B.mood === 'deadpan' ? 0.55 : 0;
    return <g key={sd}>
      <ellipse cx={cx} cy={cy} rx={10} ry={12} fill={INK} />
      <circle cx={cx - 3} cy={cy - 4} r={3.2} fill="#FFFFFF" />
      {lid ? <path d={lidPath(cx, cy, 11.5, 13.5, lid)} fill={BROWN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /> : null}
    </g>;
  };
  const brows = B.mood === 'smug' ? 'M -46 -438 L -18 -432 M 18 -436 L 46 -446' : B.mood === 'pop' ? 'M -46 -448 Q -32 -456 -18 -448 M 18 -448 Q 32 -456 46 -448'
    : 'M -46 -440 Q -32 -446 -18 -440 M 18 -440 Q 32 -446 46 -440';
  const chew = 4 * Math.abs(Math.sin(t * 14));
  const mouth = B.mood === 'yawn' ? <g><ellipse cx={0} cy={-332} rx={26} ry={30} fill="#5A2328" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-316} rx={14} ry={8} fill="#E4677A" />
      <path d="M -14 -360 l 4 9 l 4 -9 M 6 -360 l 4 9 l 4 -9" fill="#fff" stroke={INK} strokeWidth={2.5} /></g>
    : B.mood === 'pop' ? <ellipse cx={0} cy={-340} rx={12} ry={14} fill="#5A2328" stroke={INK} strokeWidth={5} />
    : B.mood === 'chew' ? <ellipse cx={0} cy={-344} rx={16} ry={5 + chew} fill="#5A2328" stroke={INK} strokeWidth={5} />
    : B.mood === 'sleep' ? <path d="M 0 -364 V -354 M -12 -346 Q 0 -340 12 -346" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    : B.mood === 'smug' ? <path d="M 0 -364 V -354 M -22 -350 Q -10 -342 0 -354 Q 12 -340 30 -356" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    : B.mood === 'deadpan' ? <path d="M 0 -364 V -354 M -18 -348 L 18 -348" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    : <path d="M 0 -364 V -354 M -18 -350 Q -8 -342 0 -354 Q 8 -342 18 -350" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const standLegs = B.sit < 0.5;
  // sitting: two big soles pointing at the camera at the bottom of the body
  const soles = [-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 78} ${-18}) rotate(${sd * -12})`}>
    <ellipse rx={46} ry={40} fill={BROWN} stroke={INK} strokeWidth={6.5} />
    <ellipse cy={6} rx={26} ry={22} fill={SOLE} />
    {[-20, 0, 20].map((dx) => <circle key={dx} cx={dx} cy={-24} r={7} fill={SOLE} />)}
  </g>);
  return (
    <W><g transform={`translate(${B.x.toFixed(1)} ${B.y.toFixed(1)}) rotate(${B.rot.toFixed(1)} 0 -200) scale(${(B.s * (1 + 0.1 * B.sq)).toFixed(3)} ${(B.s * (1 - 0.12 * B.sq)).toFixed(3)})`}>
      {standLegs ? <>
        {legs.map((row, i) => <PuffInk key={'li' + i} row={row} w={6.5} />)}
        {legs.map((row, i) => <PuffFill key={'lf' + i} row={row} fill={BROWN} />)}
        {feet.map((f, i) => <g key={'f' + i}><ellipse cx={f[0] + (i ? 6 : -6)} cy={f[1] + 4} rx={48} ry={20} fill={BROWN} stroke={INK} strokeWidth={6.5} />
          <path d={`M ${f[0] + (i ? 6 : -6) - 18} ${f[1] + 14} v -8 M ${f[0] + (i ? 6 : -6)} ${f[1] + 16} v -8 M ${f[0] + (i ? 6 : -6) + 18} ${f[1] + 14} v -8`} stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>)}
      </> : null}
      <g transform={`translate(0 ${(bob + sitY).toFixed(1)})`}>
        <path d={BODY_D} fill={BROWN} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={0} cy={-170} rx={74} ry={94} fill={BROWN_LT} />
        <path d="M 70 -300 Q 120 -220 98 -80" stroke={BROWN_SH} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.75} />
        {[[-50, -210], [30, -120], [-20, -90], [52, -230]].map(([x, y], i) => <path key={i} d={`M ${x - 10} ${y} q 10 -12 20 0`} stroke={BROWN_SH} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      </g>
      {!standLegs ? <g transform={`translate(0 ${bob.toFixed(1)})`}>{soles}</g> : null}
      <g transform={`translate(0 ${sitY.toFixed(1)})`}>
        {arms.map((a, i) => <PuffInk key={'ai' + i} row={a.row} w={6.5} />)}
        {arms.map((a, i) => <PuffFill key={'af' + i} row={a.row} fill={BROWN} />)}
        {B.holdR ? <g transform={`translate(${arms[1].h[0].toFixed(1)} ${arms[1].h[1].toFixed(1)})`}>{B.holdR}</g> : null}
        <g transform={`translate(0 ${bob.toFixed(1)}) rotate(${B.tilt.toFixed(1)} 0 -330)`}>
          {[-1, 1].map((sd) => <g key={sd}><circle cx={sd * 60} cy={-458} r={25} fill={BROWN} stroke={INK} strokeWidth={6.5} /><circle cx={sd * 60} cy={-456} r={12} fill={BROWN_SH} /></g>)}
          <path d={HEAD_D} fill={BROWN} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <ellipse cx={0} cy={-360} rx={46} ry={34} fill={BROWN_LT} stroke={INK} strokeWidth={5} />
          <path d="M -18 -384 Q 0 -395 18 -384 Q 15 -367 0 -363 Q -15 -367 -18 -384 Z" fill={NOSE} />
          <ellipse cx={-6} cy={-386} rx={5} ry={2.6} fill="#8A7A70" />
          {mouth}
          {eyes(-1)}{eyes(1)}
          <path d={brows} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g></W>
  );
};
