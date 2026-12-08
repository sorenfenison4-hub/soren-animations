// "What if you could jump like a froghopper?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: on a garden lawn he and a smug froghopper launch off the grass together on long bug legs (BOING). 1.45 close-up: he
// crouches for a real jump, and at "break" the takeoff CRUNCHes his spine (X-ray flash, zigzag spine) - he crumples (YOUR BACK).
// 3.45 the bug at real size beside a ruler jumps 70 CM (counter 0 -> 115x ITS LENGTH). 6.05 for you: a 200 m tower, a dot shooting
// up beside it (METERS 0 -> 200). 8.2 G-meter over the bug: it launches, needle 0 -> 400 (400 G). 10.8 an ejection seat fires him
// out of a jet (BANG, 20 G). 12.8 four X-ray pilot spines, one CRACKs (1 IN 4). 15.25 the bug POOFs to its real tiny size: a 400 G
// arrow bounces off it (TINY, EASY). 17.75 he tries again and FOLDs in half (X-ray flash, squash, dizzy, laugh). 19.15 he pops back
// up, grins (ONE MORE), crouches beside the bug and launches = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, XGuy, GS, G0, P2, P, inS, pulse, Txt, GOLD, RED, headPt, lp2} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py), word times in src/data/words.json. Last word ends 21.49 s.
export const DURATION = 1307 / FPS;   // 21.78 s: the frame before the last (1305) is on boil wobble 0, like frame 0
export const TLAST = (1307 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  takeoff: wt(6), brk: wt(9), back: wt(11), jumps: wt(13), over: wt(14), length: wt(20), you: wt(22), two: wt(24), meters: wt(26),
  launches: wt(29), four: wt(31), g: wt(33), ejection: wt(34), seats: wt(35), twenty: wt(38), one: wt(40), pilot: wt(41), four2: wt(43),
  cracks: wt(44), spine: wt(46), bug: wt(48), tiny: wt(50), barely: wt(53), fold: wt(57), half: wt(59), but: wt(60), wants: wt(63), jump: wt(66),
  cta: 12.85,
};
const CUT_B = 1.45, CUT_C = 3.45, CUT_D = 6.05, CUT_E = 8.2, CUT_F = 10.8, CUT_G = 12.8, CUT_H = 15.25, CUT_I = 17.75, CUT_J = 19.15;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
const CUTS: [number, Shot][] = [[CUT_J, 'J'], [CUT_I, 'I'], [CUT_H, 'H'], [CUT_G, 'G'], [CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const CRUNCH = T.brk - 0.05;              // the takeoff breaks his back (B)
const FOLD = T.fold - 0.04;               // he folds in half (I)
const BUG_UP = T.launches;                // the bug launches under the G-meter (E)
const SEAT = T.seats;                     // the ejection seat fires (F)

// ---------- colours / layout ----------
const GRASS = '#8CCB6A', GRASS_DK = '#5FA34A', LEG = '#8BC34A', LEG_DK = '#6E9E35';
const BUG = '#C99A4E', BUG_DK = '#9C7434', BUG_PALE = '#EBD6A2';
const XNAVY = '#17204A', XLINE = '#DCE6FF';
const HIM_X = -80, BUG_X = 160, CX = 1000, JX = -2400, JY = -1000;

// ====================================================================================================================
// the set: a garden lawn - hedge and flowers behind, grass, tall grass blades
// ====================================================================================================================
const Garden: React.FC<{t: number}> = ({t}) => (
  <W>
    {/* hedge */}
    <path d={`M -3600 -40 ${Array.from({length: 48}, (_, i) => `Q ${-3600 + i * 150 + 75} ${-190 - 40 * rnd(i)} ${-3600 + (i + 1) * 150} -40`).join(' ')} Z`}
      fill="#6FB257" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({length: 30}, (_, i) => { const x = -3400 + i * 230 + 60 * rnd(i * 1.7), y = -70 - 60 * rnd(i * 2.9);
      return <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)})`}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-14} rx={9} ry={14} transform={`rotate(${a})`} fill={i % 3 ? '#FFFFFF' : '#FFB3C7'} stroke={INK} strokeWidth={3.5} />)}
        <circle r={7} fill={GOLD} stroke={INK} strokeWidth={3} /></g>; })}
    {/* lawn */}
    <path d="M -3600 -30 Q 0 -46 3600 -30 L 3600 1400 L -3600 1400 Z" fill={GRASS} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 110}, (_, i) => { const x = -3400 + i * 62 + 18 * rnd(i), y = 16 + 170 * rnd(i * 4.4);
      return <path key={i} d={`M ${x} ${y} l -6 -16 M ${x + 6} ${y} l 2 -20 M ${x + 12} ${y} l 8 -15`} stroke={GRASS_DK} strokeWidth={4} strokeLinecap="round" />; })}
    {/* tall blades */}
    {[-430, -330, 420, 520, 700, 1180, 1320].map((x, i) => { const sw = 6 * Math.sin(t * 1.6 + i);
      return <path key={x} d={`M ${x} 4 Q ${x - 10 + sw} -90 ${x + 14 + sw * 2} -${150 + 30 * rnd(i)} Q ${x + 6 + sw} -80 ${x + 18} 4 Z`} fill="#7CC05E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })}
  </W>
);

// ====================================================================================================================
// his froghopper legs: thick green thigh + spiky shin, folded (ext 0) or kicked straight (ext 1). Local space = the rig's hip space.
// ====================================================================================================================
const legPts = (sd: number, ext: number) => {
  const S: P2 = [sd * 19, 4];
  const K = lp2([sd * 80, -26], [sd * 32, 70], ext), F = lp2([sd * 38, 84], [sd * 30, 191], ext);
  return {S, K, F};
};
/** hip y for his bug legs: feet on the ground at ext 0 (crouched) and ext 1 (kicked straight), h = height off the ground */
const hipY = (ext: number, h: number) => -84 - 107 * ext - h;
const Tb: React.FC<{d: string; w: number; fill: string}> = ({d, w, fill}) => (
  <g><path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={fill} strokeWidth={w - 11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const BugLeg: React.FC<{S: P2; K: P2; F: P2; sd: number; w?: number}> = ({S, K, F, sd, w = 1}) => {
  const spikes = [0.3, 0.55, 0.8].map((u) => { const p = lp2(K, F, u), d = [F[0] - K[0], F[1] - K[1]], L = Math.hypot(d[0], d[1]) || 1, n: P2 = [-d[1] / L * sd, d[0] / L * sd];
    const o: P2 = [p[0] - n[0] * 12 * w, p[1] - n[1] * 12 * w];
    return <path key={u} d={`M ${P(lp2(K, F, u - 0.06))} L ${P([o[0] - d[0] / L * 6, o[1] - d[1] / L * 6])} L ${P(lp2(K, F, u + 0.03))} Z`} fill={LEG_DK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />; });
  return <g>
    {spikes}
    <Tb d={`M ${P(K)} L ${P(F)}`} w={24 * w} fill={LEG} />
    <Tb d={`M ${P(S)} Q ${P([(S[0] + K[0]) / 2 + sd * 10 * w, (S[1] + K[1]) / 2 - 8 * w])} ${P(K)}`} w={38 * w} fill={LEG} />
    <circle cx={K[0]} cy={K[1]} r={11 * w} fill={LEG_DK} stroke={INK} strokeWidth={4} />
    <path d={`M ${P(F)} l ${sd * 16 * w} ${4 * w} M ${P(F)} l ${sd * -8 * w} ${8 * w}`} stroke={INK} strokeWidth={6 * w} strokeLinecap="round" />
  </g>;
};
const HisLegs: React.FC<{g: GS; ext: number; fold?: number}> = ({g, ext}) => (
  <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`}>
    {[-1, 1].map((sd) => { const {S, K, F} = legPts(sd, ext); return <BugLeg key={sd} S={S} K={K} F={F} sd={sd} />; })}
  </g></W>
);

// ====================================================================================================================
// the froghopper (origin = between its feet on the ground): wedge body, frog face, big jump legs, moods
// ====================================================================================================================
type BMood = 'smug' | 'laugh' | 'happy' | 'shrug';
type BugS = {x: number; y: number; s: number; mood: BMood; ext: number; h: number; arms: number; rot?: number};
const Bug: React.FC<{t: number; b: BugS}> = ({t, b}) => {
  const br = Math.sin(t * 2.8) * 2.2, m = b.mood, by = -74 * b.ext - b.h;
  const leg = (sd: number) => {
    const S: P2 = [sd * 44, -40 + by], K = lp2([sd * 108, -92], [sd * 64, -40], b.ext), F = lp2([sd * 74, 0], [sd * 58, 0], b.ext);
    return <BugLeg key={sd} S={S} K={[K[0], K[1] - b.h]} F={[F[0], F[1] - b.h]} sd={sd} w={0.9} />;
  };
  const eye = (sd: number) => {
    const ex = sd * 46, ey = -122 + br + by;
    return <g key={sd}>
      <circle cx={ex} cy={ey} r={24} fill={BUG} stroke={INK} strokeWidth={5.5} />
      {m === 'laugh' || m === 'happy' ? <path d={`M ${ex - 12} ${ey + 3} Q ${ex} ${ey - 10} ${ex + 12} ${ey + 3}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        : <g><circle cx={ex} cy={ey} r={16} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><circle cx={ex + 3} cy={ey + 2} r={7} fill={INK} />
          {m === 'smug' ? <path d={`M ${ex - 17} ${ey - 1} A 17 17 0 0 1 ${ex + 17} ${ey - 1} Z`} fill={BUG} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
          {m === 'shrug' ? <path d={`M ${ex - 14} ${ey - 28} Q ${ex} ${ey - 36} ${ex + 14} ${ey - 28}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : null}</g>}
    </g>;
  };
  const armY = lerp(-30, -110, b.arms) + by;
  return (
    <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.rot ?? 0).toFixed(1)}) scale(${b.s.toFixed(4)})`}>
      {[-1, 1].map(leg)}
      {/* front legs */}
      {[-1, 1].map((sd) => <g key={'a' + sd}><Tb d={`M ${sd * 40} ${-46 + by} Q ${sd * 70} ${(armY - 46 + by) / 2} ${sd * 64} ${armY}`} w={15} fill={BUG_DK} /></g>)}
      <g transform={`translate(0 ${by})`}>
        <path d="M -66 -22 Q -82 -100 -42 -132 Q 0 -150 42 -132 Q 82 -100 66 -22 Q 34 6 0 6 Q -34 6 -66 -22 Z" transform={`translate(0 ${br * 0.5})`} fill={BUG} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
        <path d="M -60 -60 Q 0 -44 60 -60 L 58 -46 Q 0 -30 -58 -46 Z" fill={BUG_PALE} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M -52 -30 Q 0 -16 52 -30 L 46 -20 Q 0 -6 -46 -20 Z" fill={BUG_PALE} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {[[-34, -88], [26, -96], [44, -76], [-12, -104], [-40, -40], [30, -38]].map(([x, y], i) => <circle key={i} cx={x} cy={y + br * 0.5} r={5.5} fill={BUG_DK} />)}
        <path d={`M 0 ${-60 + br * 0.5} L 0 0`} stroke={BUG_DK} strokeWidth={4} />
        {/* antennae */}
        {[-1, 1].map((sd) => <path key={'n' + sd} d={`M ${sd * 16} ${-140 + br} q ${sd * 10} -22 ${sd * 26} -26`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      </g>
      {eye(-1)}{eye(1)}
      <g transform={`translate(0 ${by + br * 0.5})`}>
        {m === 'laugh' ? <path d="M -34 -96 Q 0 -92 34 -96 Q 26 -68 0 -66 Q -26 -68 -34 -96 Z" fill="#5A2328" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          : <path d={m === 'smug' ? 'M -32 -98 Q 4 -82 36 -106' : m === 'shrug' ? 'M -28 -92 Q 0 -98 28 -92' : 'M -32 -98 Q 0 -80 32 -98'} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />}
      </g>
    </g>
  );
};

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
/** a G-meter: half dial 0..max with a needle (v), centre (cx, cy), radius r */
const Gauge: React.FC<{k: number; v: number; max: number; cx: number; cy: number; r: number; marks: number[]; red?: number}> = ({k, v, max, cx, cy, r, marks, red = 0.75}) => {
  if (k < 0.01) return null;
  const ang = (x: number) => -180 + 180 * clamp(x / max);
  const pt = (a: number, rr: number): P2 => [Math.cos((a * Math.PI) / 180) * rr, Math.sin((a * Math.PI) / 180) * rr];
  const arc = (a0: number, a1: number, rr: number) => { const p0 = pt(a0, rr), p1 = pt(a1, rr); return `M ${P(p0)} A ${rr} ${rr} 0 0 1 ${P(p1)}`; };
  const na = ang(v), np = pt(na, r * 0.82);
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${cx} ${cy}) scale(${k.toFixed(3)})`}>
      <path d={`M ${-r - 26} 30 L ${-r - 26} 0 A ${r + 26} ${r + 26} 0 0 1 ${r + 26} 0 L ${r + 26} 30 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d={arc(-180, -180 + 180 * red, r - 18)} stroke="#9ED67E" strokeWidth={30} fill="none" />
      <path d={arc(-180 + 180 * red, 0, r - 18)} stroke="#FF8A7A" strokeWidth={30} fill="none" />
      {marks.map((m) => { const a = ang(m), p0 = pt(a, r - 40), p1 = pt(a, r), pl = pt(a, r - 78);
        return <g key={m}><path d={`M ${P(p0)} L ${P(p1)}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <text x={pl[0]} y={pl[1]} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={INK}>{m}</text></g>; })}
      <path d={`M 0 0 L ${P(np)}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <path d={`M 0 0 L ${P(np)}`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
      <circle r={20} fill={GOLD} stroke={INK} strokeWidth={6} />
    </g>
  </svg>;
};
/** for you: a tall tower, a tiny you shooting up beside it to 200 m (u 0..1) */
const TowerPanel: React.FC<{t: number; k: number; u: number}> = ({t, k, u}) => {
  if (k < 0.01) return null;
  const G = 1720, TOP = 420, H = G - TOP, y = G - H * u;
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, k * 1.5)}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={1080} height={1920} fill="#D7F0FA" />
      {[[200, 560], [820, 760], [330, 1080]].map(([cx, cy], i) => <g key={i} transform={`translate(${cx + 20 * Math.sin(t * 0.6 + i)} ${cy})`}>
        <path d="M -90 20 Q -100 -20 -60 -26 Q -50 -60 -10 -56 Q 20 -80 50 -50 Q 96 -50 92 -6 Q 104 20 70 24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>)}
      <rect x={-20} y={G} width={1120} height={240} fill={GRASS} stroke={INK} strokeWidth={8} />
      {/* the tower */}
      <path d={`M 600 ${G} L 600 ${TOP + 40} L 640 ${TOP} L 840 ${TOP} L 880 ${TOP + 40} L 880 ${G} Z`} fill="#B9C3D6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({length: 24}, (_, r) => [0, 1, 2, 3].map((c) => <rect key={r + '_' + c} x={624 + c * 64} y={TOP + 64 + r * 52} width={40} height={30} rx={4} fill={(r * 4 + c) % 7 ? '#FFF3B0' : '#7FA7D9'} stroke={INK} strokeWidth={3.5} />))}
      <path d={`M 740 ${TOP} L 740 ${TOP - 70}`} stroke={INK} strokeWidth={8} /><circle cx={740} cy={TOP - 76} r={10} fill={RED} stroke={INK} strokeWidth={4} />
      {/* the dotted path and the tiny you */}
      <path d={`M 470 ${G} L 470 ${y}`} stroke={INK} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" />
      <g transform={`translate(470 ${y - 4})`}>
        <path d="M -6 0 L -10 18 M 6 0 L 10 18" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <rect x={-9} y={-24} width={18} height={26} rx={7} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-36} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
      </g>
      <g transform={`translate(380 ${y - 30})`}>
        <path d="M -60 -20 Q -60 -44 -36 -44 L 36 -44 Q 60 -44 60 -20 Q 60 4 36 4 L 10 4 L 40 24 L -6 4 L -36 4 Q -60 4 -60 -20 Z" transform="translate(-30 0)" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <text x={-30} y={-18} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK}>YOU</text>
      </g>
    </svg>
  </div>;
};
/** four X-ray pilot spines in seats; n = how many are shown, crack 0..1 on the third */
const SpinesPanel: React.FC<{t: number; k: number; n: number; crack: number}> = ({t, k, n, crack}) => {
  if (k < 0.01) return null;
  const xs = [210, 430, 650, 870];
  return <div style={{position: 'absolute', inset: 0}}>
    <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.9 * k})`}} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {xs.map((x, i) => {
        if (i >= n) return null;
        const pk = popIn(t, [T.one, T.pilot, T.four2 - 0.25, T.four2][i], 0.25), cr = i === 2 ? crack : 0;
        return <g key={i} transform={`translate(${x} 1180) scale(${pk.toFixed(3)})`}>
          {/* seat */}
          <path d="M -80 -320 L -80 300 L 90 300 L 90 240 L -40 240 L -40 -320 Z" fill="#2A3A7A" stroke={XLINE} strokeWidth={6} strokeLinejoin="round" />
          {/* skull */}
          <circle cx={10} cy={-300} r={56} fill="none" stroke={XLINE} strokeWidth={10} />
          <ellipse cx={-8} cy={-306} rx={11} ry={13} fill={XLINE} /><ellipse cx={28} cy={-306} rx={11} ry={13} fill={XLINE} />
          {/* vertebrae: the third pilot's squash at the crack */}
          {Array.from({length: 9}, (_, v) => { const hit2 = v >= 4 && v <= 5 ? cr : 0, hh = 40 * (1 - 0.55 * hit2), y = -220 + v * 50 + (v > 5 ? -44 * cr : v === 5 ? -22 * cr : 0);
            return <g key={v}><rect x={-16 - 8 * hit2} y={y} width={52 + 16 * hit2} height={hh} rx={12} fill={hit2 > 0.3 ? '#FF8A7A' : XLINE} stroke={INK} strokeWidth={4} /></g>; })}
          {cr > 0.2 ? <path d="M -40 10 L -10 -6 L 10 16 L 34 -4 L 58 14" stroke={RED} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
          <path d="M -30 210 Q 10 250 50 210" stroke={XLINE} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>;
      })}
    </svg>
    <div style={{position: 'absolute', left: 540, top: 690, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff', border: `8px solid ${INK}`, borderRadius: 24,
      padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 54, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>X-RAY: EJECTED PILOTS</div>
  </div>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; ext: number; xray: number; squash: number; bug: BugS; dizzy?: number};
const BUG_HOME: BugS = {x: BUG_X, y: 0, s: 1, mood: 'smug', ext: 0, h: 0, arms: 0};
/** the launch: legs kick straight from tau -0.1 to 0, then a ballistic hop (h) that lands at ~0.92 and crouches again */
const jumpH = (tau: number) => (tau <= 0 ? 0 : Math.max(0, 1100 * tau - 1200 * tau * tau));
const KICK = 0.1 - 1.5 / 60;   // the kick is done one frame before frame 0, so the frame before the loop's last looks like frame 0
const jumpExt = (tau: number) => (tau < 0 ? clamp((tau + 0.1) / KICK) : 1 - eio(seg(tau, 0.9, 1.08)));
const himAt = (ext: number, h: number, extra: Partial<GS> = {}): GS => ({...G0, x: HIM_X, y: hipY(ext, h), noLegs: true, fA: [-30, 70], fB: [30, 70], ...extra});
const openState = (tau: number): ST => {
  const ext = jumpExt(tau), h = jumpH(tau), up = clamp((tau + 0.1) / KICK);
  const landed = tau > 0.9;
  const him = himAt(ext, h, {mood: tau < -0.1 ? 'focus' : landed ? 'grin' : 'joy', look: [0.6, -0.5],
    hA: lp2([-70, 40], [-104, -196], up * (landed ? 1 - seg(tau, 0.9, 1.1) : 1)), hB: lp2([70, 40], [104, -196], up * (landed ? 1 - seg(tau, 0.9, 1.1) : 1)),
    sq: tau < -0.1 ? -0.12 * seg(tau, -1, -0.1) : landed ? 0.3 * Math.exp(-(tau - 0.92) * 7) * Math.sin((tau - 0.92) * 30) : -0.08 * Math.exp(-tau * 5)});
  const bug: BugS = {...BUG_HOME, ext, h: 1.22 * h, mood: landed ? 'happy' : 'smug', arms: up * 0.8 * (landed ? 1 - seg(tau, 0.9, 1.1) : 1)};
  return {him, ext, xray: 0, squash: 0, bug};
};
const calm = (extra: Partial<GS> = {}): GS => himAt(0, 0, {mood: 'worry', look: [0.6, -0.2], hA: [-62, 40], hB: [62, 40], ...extra});
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // close-up: he crouches deep for a real jump; at CRUNCH the kick snaps his spine (X-ray), he crumples
    if (t < CRUNCH) {
      const d = seg(t, CUT_B, CRUNCH - 0.1);
      return {him: calm({mood: 'focus', look: [0.3, -0.6], hA: lp2([-62, 40], [-90, 70], d), hB: lp2([62, 40], [90, 70], d), sq: -0.14 * d + 0.03 * Math.sin(t * 30) * d}), ext: 0, xray: 0, squash: 0, bug: {...BUG_HOME}};
    }
    const u = t - CRUNCH, ext = 0.55 * clamp(u / 0.05) * (1 - seg(u, 0.32, 0.5));
    const him = himAt(ext, 0, {mood: u < 0.45 ? 'pop' : 'oof', look: [0, 0], hA: u < 0.45 ? [-104, -150] : [-58, 58], hB: u < 0.45 ? [104, -150] : [58, 58],
      sq: 0.45 * Math.exp(-u * 6) * Math.sin(u * 40), tilt: u > 0.45 ? 16 * seg(u, 0.45, 0.7) : 0, rot: u > 0.45 ? 5 * seg(u, 0.45, 0.7) : 0, tears: clamp((u - 0.6) * 3)});
    return {him, ext, xray: u < 0.38 ? 1 : 0, squash: 0, bug: {...BUG_HOME, mood: u > 0.4 ? 'laugh' : 'smug'}};
  }
  if (sh === 'C' || sh === 'D' || sh === 'G') return {him: calm(), ext: 0, xray: 0, squash: 0, bug: {...BUG_HOME}};
  if (sh === 'E') {
    // the bug launches out of frame under the G-meter and drops back
    const u = t - BUG_UP, air = u > 0 && u < 1.0;
    const h = air ? Math.max(0, 2600 * u - 2600 * u * u) : 0;
    const ext = u < -0.08 ? 0 : u < 0 ? clamp((u + 0.08) / 0.08) : air ? 1 : 1 - eio(seg(u, 1.0, 1.15));
    return {him: calm({look: [0.7, -0.6], mood: u > 0 ? 'pop' : 'worry'}), ext: 0, xray: 0, squash: 0, bug: {...BUG_HOME, ext, h, mood: u > 1.0 ? 'smug' : u > 0 ? 'happy' : 'smug', arms: air ? 0.8 : 0}};
  }
  if (sh === 'F') return {him: {...G0, x: JX + 120, y: JY - 6, s: 0.62, mood: t < SEAT ? 'grin' : 'pop', look: [0, -0.5], hA: [-50, -30], hB: [50, -30], fA: [-26, 30], fB: [26, 30]},
    ext: 0, xray: 0, squash: 0, bug: {...BUG_HOME}};
  if (sh === 'H') {
    // the bug POOFs down to its real tiny size; the 400 G arrow bounces off; it shrugs
    const sk = lerp(1, 0.2, eio(seg(t, T.bug, T.bug + 0.25)));
    return {him: calm({look: [0.8, 0.6]}), ext: 0, xray: 0, squash: 0,
      bug: {...BUG_HOME, s: sk, mood: t > T.barely - 0.05 ? 'shrug' : t > T.bug + 0.3 ? 'happy' : 'smug', arms: t > T.barely - 0.05 ? 0.9 : 0, h: 6 * Math.abs(Math.sin(t * 7)) * seg(t, T.barely - 0.05, T.barely + 0.1)}};
  }
  if (sh === 'I') {
    // he tries once more: crouch, kick -> FOLD (X-ray flash, accordion squash, dizzy); the bug laughs
    if (t < FOLD) { const d = seg(t, CUT_I, FOLD - 0.05); return {him: calm({mood: 'focus', look: [0.3, -0.6], hA: [-90, 70], hB: [90, 70], sq: -0.14 * d}), ext: 0, xray: 0, squash: 0, bug: {...BUG_HOME}}; }
    const u = t - FOLD, sq = eio(seg(u, 0.06, 0.2));
    return {him: himAt(0.3 * (1 - sq), 0, {mood: u < 0.25 ? 'pop' : 'dizzy', look: [0, 0], hA: [-100, -40], hB: [100, -40], sq: 0.3 * Math.exp(-u * 5) * Math.sin(u * 36)}),
      ext: 0.3 * (1 - sq), xray: u < 0.14 ? 1 : 0, squash: sq, bug: {...BUG_HOME, mood: u > 0.15 ? 'laugh' : 'smug'}, dizzy: u > 0.3 ? 1 : 0};
  }
  // J: he springs back up (BOING), grins, then crouches beside the bug and launches = frame 0
  const tau = t - TLAST;
  if (tau >= -1.0) return openState(tau);
  const u = t - CUT_J, back = 1 - eio(seg(u, 0.05, 0.22));
  return {him: himAt(0, 0, {mood: u < 0.3 ? 'dizzy' : 'grin', look: [0.6, -0.4], hA: [-70, 40], hB: [70, 40], sq: 0.35 * Math.exp(-u * 5) * Math.sin(u * 30)}),
    ext: 0, xray: 0, squash: 0.5 * back, bug: {...BUG_HOME, mood: 'smug'}};
};

/** thumbnail state: the crunch - X-ray spine zigzag, eyes popping, the bug laughing */
export const thumbState = (): Partial<ST> => {
  const st = stateAt(CRUNCH + 0.12);
  return {him: {...st.him, sq: 0, tilt: 0}, ext: 0.55, xray: 1, bug: {...BUG_HOME, mood: 'laugh'}};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 30, y: -300, k: 2.35};
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'J') return camAt([{t: CUT_J, x: HIM_X + 30, y: -250, k: 2.9}, {t: TLAST - 1.25, x: 20, y: -270, k: 2.6}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: 0.46, x: 40, y: -430, k: 2.3}, {t: 0.95, x: 40, y: -310, k: 2.35}, {t: CUT_B - 0.001, x: 40, y: -300, k: 2.45},
    {t: CUT_B, x: HIM_X, y: -240, k: 3.4}, {t: CRUNCH, x: HIM_X, y: -240, k: 3.6}, {t: CUT_C - 0.001, x: HIM_X, y: -236, k: 3.8},
    {t: CUT_C, x: CX, y: -440, k: 1.95}, {t: CUT_D - 0.001, x: CX, y: -450, k: 1.85},
    {t: CUT_D, x: CX, y: -450, k: 1.85}, {t: CUT_E - 0.001, x: CX, y: -450, k: 1.85},
    {t: CUT_E, x: BUG_X + 50, y: -220, k: 2.6}, {t: CUT_F - 0.001, x: BUG_X + 50, y: -226, k: 2.75},
    {t: CUT_F, x: JX, y: JY - 40, k: 1.8}, {t: SEAT, x: JX, y: JY - 40, k: 1.8}, {t: CUT_G - 0.001, x: JX + 60, y: JY - 320, k: 1.6},
    {t: CUT_G, x: CX, y: -450, k: 1.85}, {t: CUT_H - 0.001, x: CX, y: -450, k: 1.85},
    {t: CUT_H, x: 40, y: -250, k: 2.4}, {t: T.bug + 0.2, x: 40, y: -250, k: 2.4}, {t: T.tiny, x: BUG_X - 30, y: -150, k: 3.3}, {t: CUT_I - 0.001, x: BUG_X - 30, y: -150, k: 3.4},
    {t: CUT_I, x: 0, y: -250, k: 3.0}, {t: CUT_J - 0.001, x: 0, y: -240, k: 3.15},
  ] as Key[], t);
};

// ====================================================================================================================
// world pieces for C (ruler + tiny jumping bug) and F (jet + ejection seat)
// ====================================================================================================================
const RULER_H = 900;
const Ruler: React.FC = () => (
  <W>
    <rect x={CX - 170} y={-RULER_H - 20} width={64} height={RULER_H + 20} fill="#FFE59A" stroke={INK} strokeWidth={6} />
    {Array.from({length: 15}, (_, i) => { const y = -i * (RULER_H / 14); return <g key={i}>
      <path d={`M ${CX - 170} ${y} h ${i % 2 ? 22 : 40}`} stroke={INK} strokeWidth={5} />
      {i % 2 === 0 ? <text x={CX - 116} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={INK} transform={`rotate(-90 ${CX - 116} ${y})`}>{i * 5}</text> : null}</g>; })}
  </W>
);
const tinyBugAt = (t: number): {x: number; y: number; ext: number} => {
  const u = seg(t, T.jumps, T.jumps + 1.3);
  if (u <= 0) return {x: CX + 80, y: 0, ext: 0};
  if (u >= 1) return {x: CX - 10, y: 0, ext: 1 - seg(t, T.jumps + 1.3, T.jumps + 1.45)};
  return {x: lerp(CX + 80, CX - 10, u), y: -RULER_H * Math.sin(Math.PI * u) * 0.98, ext: 1};
};
const seatY = (t: number) => (t < SEAT ? 0 : -(2600 * (t - SEAT) + 900 * (t - SEAT) * (t - SEAT)));
const Jet: React.FC<{t: number}> = ({t}) => {
  const can = t < SEAT ? 0 : t - SEAT;
  return <W><g transform={`translate(${JX} ${JY}) translate(0 ${(4 * Math.sin(t * 9)).toFixed(1)})`}>
    {[0, 1, 2, 3].map((i) => { const x = 420 + ((t * 900 + i * 160) % 640); return <path key={i} d={`M ${x} ${-30 + i * 22} h 90`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.6} />; })}
    <path d="M -380 -10 L -330 -150 L -260 -150 L -230 -40 Z" fill="#9AA6B8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -400 -40 Q -360 -80 200 -70 Q 380 -60 430 0 Q 380 50 200 46 L -400 30 Z" fill="#B9C3D6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -120 20 L 60 20 L -60 110 L -170 110 Z" fill="#9AA6B8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -400 -20 L -470 -26 L -470 18 L -400 14 Z" fill="#FF9F43" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {/* cockpit hole + canopy (flies off at the seat) */}
    <path d="M 40 -70 Q 120 -76 200 -70 L 200 -60 L 40 -60 Z" fill="#3B4766" stroke={INK} strokeWidth={5} />
    <g transform={`translate(${(-260 * can).toFixed(1)} ${(-500 * can + 600 * can * can).toFixed(1)}) rotate(${(-160 * can).toFixed(1)} 120 -80)`}>
      <path d="M 40 -68 Q 110 -170 210 -68 Z" fill="#BDEBFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.92} />
      <path d="M 80 -92 Q 100 -120 130 -126" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  </g></W>;
};
const SeatAndPilot: React.FC<{t: number; g: GS}> = ({t, g}) => {
  const dy = seatY(t);
  return <g transform={`translate(0 ${dy.toFixed(1)})`}>
    {t > SEAT ? <W><path d={`M ${JX + 120} ${JY - 40} L ${JX + 120} ${JY - 40 - dy + 30}`} stroke="#DADADA" strokeWidth={50} strokeLinecap="round" opacity={0.85} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${JX + 100 + i * 20} ${JY - 10} l ${-10 + i * 10} 60`} stroke="#FF9F43" strokeWidth={14} strokeLinecap="round" />)}</W> : null}
    <W><g transform={`translate(${JX + 120} ${JY - 40})`}>
      <path d="M -50 -150 L -50 40 L 60 40 L 60 10 L -20 10 L -20 -150 Z" fill="#596782" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform="translate(-6 -10)" />
    </g></W>
    <Guy t={t} g={g} />
  </g>;
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const HopScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'J' ? t - TLAST : t;
  const tc = sh === 'J' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, CRUNCH, 18, 6) + hit(t, FOLD, 12, 7) + hit(t, SEAT, 14, 6) + hit(t, T.cracks, 8, 7) + hit(t, BUG_UP, 6, 8) + hit(tc, 0, 7, 7);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const sk = {
    boing: popIn(tau, -0.02, 0.18) * inS(tau, -0.02, 0.85),
    crunch: pulse(t, CRUNCH, 0.75),
    back: popIn(t, T.back, 0.22) * inS(t, T.back, CUT_C),
    mm: popIn(t, CUT_C + 0.1, 0.25) * inS(t, CUT_C, T.jumps + 0.1),
    cm70: popIn(t, T.jumps + 0.6, 0.22) * inS(t, T.jumps + 0.6, CUT_D),
    m200: popIn(t, T.meters, 0.25) * inS(t, T.meters, CUT_E),
    zoom: pulse(t, BUG_UP + 0.02, 0.5),
    g400: popIn(t, T.g, 0.25) * inS(t, T.g, CUT_F),
    bang: pulse(t, SEAT, 0.6),
    g20: popIn(t, T.twenty, 0.25) * inS(t, T.twenty, CUT_G),
    oneIn4: popIn(t, T.four2, 0.25) * inS(t, T.four2, CUT_H),
    crack: pulse(t, T.cracks, 0.7),
    tiny: popIn(t, T.tiny, 0.22) * inS(t, T.tiny, CUT_I),
    easy: popIn(t, T.barely, 0.22) * inS(t, T.barely, CUT_I),
    fold: pulse(t, T.fold, 0.6),
    half: popIn(t, T.half, 0.22) * inS(t, T.half, CUT_J),
    more: popIn(t, T.wants, 0.22) * inS(t, T.wants, TLAST - 0.75),
  };
  const bubbleK = sh === 'J' ? popIn(tau, -0.42, 0.3) : 1;
  const tb = tinyBugAt(t);
  const showMain = sh !== 'C' && sh !== 'D' && sh !== 'G' && sh !== 'F';
  // the guy: X-ray flash, or the accordion fold (squash about his feet)
  const foot = 0;
  const fold = S.squash;
  const guyNode = S.xray > 0.5
    ? <XGuy t={tc} g={{...g, fA: legPts(-1, S.ext).F, fB: legPts(1, S.ext).F}} acid={0} soft={0.55} ph={t * 30} />
    : <g><HisLegs g={g} ext={S.ext} /><Guy t={tc} g={g} /></g>;
  const arrowY = T.bug + 0.45;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#CDEBF5'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Garden t={tc} />{sh === 'C' ? <Ruler /> : null}</Layer>
      <Layer cam={cam} z={1000}>
        {showMain ? <>
          <W><Bug t={tc} b={S.bug} /></W>
          <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: `${HIM_X}px 0px`, transform: fold > 0.01 ? `scale(${(1 + 0.3 * fold).toFixed(3)}, ${(1 - 0.5 * fold).toFixed(3)})` : undefined}}>
            {guyNode}
          </div>
        </> : null}
        {sh === 'C' ? <W><Bug t={tc} b={{...BUG_HOME, x: tb.x, y: tb.y, s: 0.26, ext: tb.ext, mood: tb.y < -40 ? 'happy' : 'smug'}} /></W> : null}
        {sh === 'F' ? <><Jet t={t} /><SeatAndPilot t={t} g={g} /></> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* dust puffs at the launch (frame 0) and the landing */}
          {showMain && tau > -0.1 && tau < 0.5 ? [[-1, HIM_X], [1, HIM_X], [-1, BUG_X], [1, BUG_X]].map(([sd, x], i) => { const u = seg(tau, -0.1, 0.5);
            return <circle key={i} cx={x + sd * (40 + 110 * u)} cy={-10 - 24 * u} r={26 * (1 - u) + 6} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={1 - u} />; }) : null}
          {/* speed lines under the jumpers while they rise */}
          {showMain && tau > -0.02 && tau < 0.4 ? [-40, 0, 40].map((dx, i) => <path key={i} d={`M ${HIM_X + dx} ${hipY(1, jumpH(tau)) + 230} l 0 ${80 + 40 * i % 2}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.7 * (1 - seg(tau, 0.2, 0.4))} />) : null}
          {/* the crack on his X-ray spine */}
          {S.xray > 0.5 ? <path transform={`translate(${g.x} ${g.y})`} d="M -26 -70 L -6 -84 L 6 -60 L 24 -78" stroke={RED} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
          {/* E: the bug's launch streak */}
          {sh === 'E' && t > BUG_UP && t < BUG_UP + 0.5 ? [-50, 0, 50].map((dx) => <path key={dx} d={`M ${BUG_X + dx} ${-40 - S.bug.h * 0.3} L ${BUG_X + dx} ${-140 - S.bug.h}`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.6} />) : null}
          {/* H: the poof and the 400 G arrow that bounces off the tiny bug */}
          {sh === 'H' && t > T.bug && t < T.bug + 0.45 ? Array.from({length: 7}, (_, i) => { const a = (i / 7) * Math.PI * 2, u = seg(t, T.bug, T.bug + 0.45);
            return <circle key={i} cx={BUG_X + Math.cos(a) * (40 + 90 * u)} cy={-70 + Math.sin(a) * (40 + 70 * u)} r={22 * (1 - u) + 4} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={1 - u} />; }) : null}
          {sh === 'H' && t > arrowY ? (() => { const u = t - arrowY, y = u < 0.25 ? lerp(-330, -62, eio(u / 0.25)) : -62 - 120 * Math.sin(Math.min(1, (u - 0.25) / 0.5) * Math.PI) * Math.exp(-(u - 0.25) * 2);
            return <g transform={`translate(${BUG_X} ${y.toFixed(1)})`}><path d="M -16 -90 L 16 -90 L 16 -30 L 34 -30 L 0 0 L -34 -30 L -16 -30 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <text x={0} y={-104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={INK}>400 G</text></g>; })() : null}
          {/* I: accordion fold lines + dizzy stars */}
          {sh === 'I' && fold > 0.3 ? [-1, 1].map((sd) => <path key={sd} d={`M ${HIM_X + sd * 90} -230 l ${sd * 16} 20 l ${-sd * 16} 20 l ${sd * 16} 20 l ${-sd * 16} 20 l ${sd * 16} 20`} stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />) : null}
          {S.dizzy ? Array.from({length: 3}, (_, i) => { const a = t * 6 + (i * Math.PI * 2) / 3, hp = headPt(g, [0, -70]), hy = lerp(hp[1], hp[1] * 0.5, fold);
            return <path key={i} transform={`translate(${(hp[0] + 64 * Math.cos(a)).toFixed(1)} ${(hy + 18 * Math.sin(a)).toFixed(1)})`} d="M 0 -14 L 4 -4 L 14 -4 L 6 3 L 9 14 L 0 7 L -9 14 L -6 3 L -14 -4 L -4 -4 Z"
              fill={GOLD} stroke={INK} strokeWidth={3.5} />; }) : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'J' ? <Txt x={HIM_X + 10} y={60} s={sk.boing} text="BOING" size={46} rot={-6} fill={GOLD} /> : null}
        {sh === 'B' ? <>
          <Txt x={HIM_X} y={-370} s={sk.crunch} text="CRUNCH" size={50} rot={-6} fill={RED} />
          <Txt x={HIM_X + 4} y={-372} s={sk.back * (1 - sk.crunch)} text="YOUR BACK" size={40} rot={-4} fill="#FFFFFF" />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={CX + 80} y={-90} s={sk.mm} text="6 MM" size={44} rot={5} fill="#FFFFFF" />
          <Txt x={CX + 120} y={-RULER_H + 20} s={sk.cm70} text="70 CM" size={70} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <Txt x={BUG_X + 20} y={-200} s={sk.zoom} text="ZOOM" size={50} rot={-8} fill={GOLD} /> : null}
        {sh === 'F' ? <Txt x={JX + 30} y={JY - 200} s={sk.bang} text="BANG" size={80} rot={-6} fill={RED} /> : null}
        {sh === 'H' ? <>
          <Txt x={BUG_X - 95} y={-30} s={sk.tiny} text="TINY" size={34} rot={-6} fill="#FFFFFF" />
          <Txt x={BUG_X + 62} y={-118} s={sk.easy} text="EASY" size={36} rot={6} fill={GOLD} />
        </> : null}
        {sh === 'I' ? <>
          <Txt x={HIM_X + 40} y={-400} s={sk.fold} text="FOLD" size={54} rot={-6} fill={RED} />
          <Txt x={HIM_X + 40} y={-400} s={sk.half * (1 - sk.fold)} text="IN HALF" size={46} rot={4} fill="#FFFFFF" />
        </> : null}
        {sh === 'J' ? <Txt x={HIM_X + 30} y={-460} s={sk.more} text="ONE MORE" size={42} rot={-5} fill={GOLD} /> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <Counter text={`${Math.round(115 * seg(t, T.over, T.length + 0.1))}x ITS LENGTH`} s={popIn(t, T.over - 0.1, 0.25)} top={1650} /> : null}
        {sh === 'D' ? <>
          <TowerPanel t={t} k={popIn(t, CUT_D, 0.3)} u={eio(seg(t, T.you, T.meters + 0.35))} />
          <Counter text={`METERS ${Math.round(200 * eio(seg(t, T.you, T.meters + 0.35)))}`} s={popIn(t, T.you - 0.1, 0.25)} top={1820} />
          <BigWord text="FOR YOU" top={300} s={popIn(t, T.you, 0.25)} color={GOLD} size={84} rot={-4} left={300} />
        </> : null}
        {sh === 'E' ? <>
          <Gauge k={popIn(t, CUT_E + 0.05, 0.3)} v={400 * eio(seg(t, T.four - 0.05, T.g + 0.2))} max={400} cx={540} cy={640} r={280} marks={[0, 100, 200, 300, 400]} red={0.25} />
          <BigWord text="400 G" top={790} s={sk.g400} color={RED} size={110} rot={-4} />
        </> : null}
        {sh === 'F' ? <>
          <Gauge k={popIn(t, T.twenty - 0.3, 0.25)} v={20 * seg(t, T.twenty - 0.1, T.twenty + 0.2)} max={400} cx={540} cy={1500} r={210} marks={[0, 100, 200, 300, 400]} red={0.25} />
          <BigWord text="20 G" top={1640} s={sk.g20} color={GOLD} size={100} rot={-4} />
        </> : null}
        {sh === 'G' ? <>
          <SpinesPanel t={t} k={popIn(t, CUT_G, 0.3)} n={4} crack={eio(seg(t, T.cracks, T.cracks + 0.15))} />
          <BigWord text="1 IN 4" top={1660} s={sk.oneIn4} color={GOLD} size={110} rot={-4} />
          <BigWord text="CRACK" top={1820} s={sk.crack} color={RED} size={80} rot={5} left={650} />
        </> : null}
        {sh === 'A' || sh === 'J' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could jump like a froghopper??" handle="@hop_doodle" likes="3.1K" y={252} out={1.4} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_H + 0.3} until={CUT_J - 0.05} text="Would you still jump?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const hopCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the launch - boing + whoosh, both land (thud)
    {f: 'boing.wav', at: 0, db: -4}, {f: 'whoosh.wav', at: 0, db: -12}, {f: 'thud.wav', at: 0.92, db: -20}, {f: 'chirp.wav', at: 1.05, db: -26},
    // B: crouch (strain), the kick CRUNCH (crack snap 0.32 s in), X-ray zap, gasp, crowd ooh
    {f: 'whoosh.wav', at: CUT_B, db: -22}, {f: 'strain.mp3', at: CUT_B + 0.2, db: -24, to: 0.8}, {f: 'crack.wav', at: CRUNCH - 0.31, db: -3}, {f: 'zap.wav', at: CRUNCH, db: -16},
    {f: 'thud.wav', at: CRUNCH + 0.45, db: -16}, {f: 'gasp.wav', at: CRUNCH + 0.5, db: -20}, {f: 'crowd_ooh.wav', at: CRUNCH + 0.55, db: -24, to: 0.8},
    // C: the tiny bug jumps the ruler, the counter ticks to 115
    {f: 'page_flip.wav', at: CUT_C - 0.25, db: -24}, {f: 'boing.wav', at: T.jumps, db: -18}, {f: 'slide_up.wav', at: T.jumps, db: -24},
    ...ticks(T.over, T.length + 0.1, 12), {f: 'ding.mp3', at: T.length + 0.12, db: -18},
    // D: the tower - you shoot up to 200 m
    {f: 'whoosh.wav', at: CUT_D, db: -22}, {f: 'slide_up.wav', at: T.you, db: -18}, ...ticks(T.you, T.meters + 0.35, 10), {f: 'ding.mp3', at: T.meters + 0.37, db: -18},
    // E: the bug launches (fwoop), lands (thud), the needle swings to 400, alarm
    {f: 'whoosh.wav', at: CUT_E, db: -22}, {f: 'fwoop.wav', at: BUG_UP, db: -12}, {f: 'thud.wav', at: BUG_UP + 1.0, db: -22},
    ...ticks(T.four - 0.05, T.g + 0.2, 12, -27), {f: 'alarm.wav', at: T.g + 0.05, db: -26, to: 0.6},
    // F: jet, BANG, the seat fwoops out, a ding at 20 G
    {f: 'jet.wav', at: CUT_F, db: -26, to: 1.6}, {f: 'blast_short.wav', at: SEAT, db: -8}, {f: 'fwoop.wav', at: SEAT + 0.02, db: -14}, {f: 'ding.mp3', at: T.twenty + 0.15, db: -20},
    // G: four X-ray spines pop in, one cracks
    {f: 'scanner.wav', at: CUT_G, db: -24}, ...[T.one, T.pilot, T.four2 - 0.25, T.four2].map((a) => ({f: 'pop.wav', at: a, db: -22})),
    {f: 'crack.wav', at: T.cracks - 0.31, db: -6}, {f: 'crowd_gasp.wav', at: T.cracks + 0.2, db: -26, to: 0.8},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // H: POOF to real size, the arrow bounces off (boing), the bug giggles
    {f: 'whoosh.wav', at: CUT_H, db: -22}, {f: 'shimmer.wav', at: T.bug, db: -16}, {f: 'pop.wav', at: T.bug + 0.05, db: -20},
    {f: 'whistle.wav', at: arrowAt() - 0.3, db: -24, to: 0.4}, {f: 'boing.wav', at: arrowAt() + 0.25, db: -18}, {f: 'giggle.mp3', at: T.barely, db: -24, to: 0.8},
    // I: crouch, FOLD (crack + slide down), boing, dizzy, laugh
    {f: 'whoosh.wav', at: CUT_I, db: -22}, {f: 'crack.wav', at: FOLD - 0.31, db: -8}, {f: 'slide_down.wav', at: FOLD + 0.04, db: -16}, {f: 'boing.wav', at: FOLD + 0.2, db: -14},
    {f: 'dizzy_birds.wav', at: FOLD + 0.35, db: -22, to: 0.8}, {f: 'crowd_laugh.wav', at: FOLD + 0.4, db: -24, to: 1.0},
    // J: he springs back up (boing), crouches (strain); frame 0's boing is the next loop's first sound
    {f: 'boing.wav', at: CUT_J + 0.06, db: -16}, {f: 'whoosh_slow.wav', at: TLAST - 1.0, db: -24}, {f: 'strain.mp3', at: TLAST - 0.85, db: -26, to: 0.6},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
function arrowAt() { return T.bug + 0.45; }
export const HopFx: React.FC = () => <SoundLayer cues={hopCues()} />;
export const HopVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<HopScene t={0} uid="s" />}>
        <HopScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="hopper/vo/tight.mp3" voiceAt={0.1} cues={hopCues()} />
    </AbsoluteFill>
  );
};
export const HopWide: React.FC = () => <WideFit.Provider value={0.72}><HopVideo /></WideFit.Provider>;
