// "What if you had a horror frog's claws?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: on a jungle stream bank he has bone claws out of all his fingers and slices a flying melon in half (SHING), a smug
// horror frog on a log beside him shows its own toe claws. 1.55 close-up: he pops them again and they rip out through his
// fingertips (2.46 RIP, OUCH, red drops, STAB). 4.85 X-RAY: FROG TOE - a bare bone claw tied to a little nodule (BARE BONE);
// 7.75 (closer) the muscle flexes, the claw SNAPs loose and BURSTs out through the skin. 10.75 the frog's feet: CLAWS 0 -> 8,
// 8 HOLES (tiny dots, the frog shrugs it off). 12.5 "How do they go back in?" he pushes on a claw, it won't go, he scratches his
// head - POKE, BOING, laugh; both shrug "???". 14.6 his hands: plasters pop onto ten fingertips (HOLES 0 -> 10). 16.85 he grins,
// the frog tosses a new melon, he pops them out again = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, inS, pulse, Txt, GOLD, RED, headPt, ik, ctrl, angOf, sub, SA, SB, ARM, SHY} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py), word times in src/data/words.json. Last word ends 18.55 s.
export const DURATION = 1128 / FPS;   // 18.8 s: the frame before the last (1126) is on boil wobble 0, like frame 0
export const TLAST = (1128 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  pop: wt(9), stab: wt(12), own: wt(16), skin: wt(17), its: wt(18), bare: wt(21), bones: wt(22), toes: wt(25),
  flex: wt(27), snap: wt(30), burst: wt(33), skin2: wt(36), eight: wt(37), eight2: wt(39), holes: wt(40),
  how: wt(41), back: wt(45), no: wt(47), knows: wt(49), you: wt(50), ten: wt(52), fingertips: wt(56), but: wt(57), pops: wt(60),
  cta: 10.95,
};
const CUT_B = 1.55, CUT_C = 4.85, CUT_D = 7.75, CUT_E = 10.75, CUT_F = 12.5, CUT_G = 14.6, CUT_H = 16.85;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : t < CUT_H ? 'G' : 'H');
const RIP = T.pop + 0.04;                 // his claws rip through his fingertips (B)
const POKE = T.no - 0.25;                 // he scratches his head with a claw (F)

// ---------- colours / layout ----------
const GRASS = '#8CCB6A', GRASS_DK = '#5FA34A', WATER = '#7FD3F0', WATER_DK = '#4FB3DA', BARK = '#8B5E3C', BARK_DK = '#6B442A';
const FROG = '#9B7A4A', FROG_DK = '#715632', FROG_BELLY = '#E8D3A6', BONE = '#F6EFDC', BLOOD = '#E2453C';
const XNAVY = '#17204A', XLINE = '#DCE6FF';
const HIM_X = -70, FROG_X = 150, LOG_Y = -52;

// ====================================================================================================================
// the set: a jungle stream bank - big leaves behind, grass, a stream at the back, a log for the frog
// ====================================================================================================================
const Bank: React.FC<{t: number}> = ({t}) => (
  <W>
    {/* far jungle leaves */}
    {Array.from({length: 16}, (_, i) => { const x = -900 + i * 120 + 30 * rnd(i), y = -380 - 160 * rnd(i * 2.3), a = -30 + 60 * rnd(i * 3.1);
      return <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)})`}>
        <path d="M 0 0 Q 60 -70 0 -170 Q -60 -70 0 0 Z" fill={i % 2 ? GRASS_DK : '#77B95A'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 0 -6 L 0 -150" stroke={INK} strokeWidth={3} /></g>; })}
    {/* stream */}
    <path d="M -1200 -70 Q 0 -96 1200 -70 L 1200 -20 Q 0 -40 -1200 -20 Z" fill={WATER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((i) => { const x = ((-600 + i * 300 + t * 40) % 1500) - 300; return <path key={i} d={`M ${x} -56 q 20 -8 40 0`} stroke={WATER_DK} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
    {/* grass */}
    <path d="M -1200 -26 Q 0 -44 1200 -26 L 1200 1400 L -1200 1400 Z" fill={GRASS} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 40}, (_, i) => { const x = -1100 + i * 58 + 18 * rnd(i), y = 20 + 160 * rnd(i * 4.4);
      return <path key={i} d={`M ${x} ${y} l -6 -16 M ${x + 6} ${y} l 2 -20 M ${x + 12} ${y} l 8 -15`} stroke={GRASS_DK} strokeWidth={4} strokeLinecap="round" />; })}
    {/* the log */}
    <rect x={FROG_X - 110} y={LOG_Y} width={220} height={58} rx={29} fill={BARK} stroke={INK} strokeWidth={6.5} />
    <ellipse cx={FROG_X + 110} cy={LOG_Y + 29} rx={18} ry={29} fill="#C79A6B" stroke={INK} strokeWidth={5.5} />
    <path d={`M ${FROG_X - 80} ${LOG_Y + 20} h 70 M ${FROG_X - 30} ${LOG_Y + 38} h 90`} stroke={BARK_DK} strokeWidth={5} strokeLinecap="round" />
  </W>
);

// ====================================================================================================================
// claws on his hands: bone spikes out of each fingertip (same finger angles as the rig's 4-finger Hand)
// ====================================================================================================================
const FANG = [-74, -26, 2, 30], FLEN = [10, 14, 15, 14];
const armSd = (h: P2, sd: number) => (h[1] > SHY + 10 ? sd : -sd);
const handAng = (S: P2, H: P2, sd: number) => { const E = ik(S, H, ARM, ARM, sd); return angOf(sub(H, ctrl(S, E, H))); };
const ClawSet: React.FC<{x: number; y: number; a: number; ext: number; blood: number; t: number}> = ({x, y, a, ext, blood, t}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`}>
    {FANG.map((fa, i) => {
      const r0 = 13 * 0.4 + FLEN[i] + 13 * 0.5 + 2, L = 30 * ext;
      return <g key={i} transform={`rotate(${fa})`}>
        {L > 1 ? <path d={`M ${r0 - 4} -5 L ${r0 + L} ${-1 - 0.12 * L} Q ${r0 + L * 0.7} 4 ${r0 - 4} 5 Z`} fill={BONE} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
        {blood > 0.01 ? <g opacity={blood}>
          <circle cx={r0 - 2} cy={0} r={6} fill={BLOOD} stroke={INK} strokeWidth={2.5} />
          <ellipse cx={r0 - 2 + 3 * Math.sin(i)} cy={9 + ((t * 1.4 + i * 0.3) % 1) * 18} rx={3} ry={4.5} fill={BLOOD} opacity={1 - ((t * 1.4 + i * 0.3) % 1)} />
        </g> : null}
      </g>;
    })}
  </g>
);
const HisClaws: React.FC<{g: GS; ext: number; blood: number; t: number}> = ({g, ext, blood, t}) => (
  <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`}>
    <ClawSet x={g.hA[0]} y={g.hA[1]} a={handAng(SA, g.hA, armSd(g.hA, 1))} ext={ext} blood={blood} t={t} />
    <ClawSet x={g.hB[0]} y={g.hB[1]} a={handAng(SB, g.hB, armSd(g.hB, -1))} ext={ext} blood={blood} t={t} />
  </g></W>
);

// ====================================================================================================================
// the horror frog, sitting (origin = between its feet on the log): moods, toe claws, a shrug, a melon toss
// ====================================================================================================================
type FMood = 'smug' | 'laugh' | 'happy' | 'shrug';
type FrogS = {x: number; y: number; s: number; mood: FMood; claw: number; dots: number; arms: number; lift?: number};
const Frog: React.FC<{t: number; f: FrogS}> = ({t, f}) => {
  const br = Math.sin(t * 2.6) * 2.5, m = f.mood;
  const foot = (sd: number) => (
    <g key={sd} transform={`translate(${sd * 62} -4) scale(${sd} 1)`}>
      <path d="M -30 -24 Q 10 -50 34 -16 Q 20 -4 -26 -6 Z" fill={FROG} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => { const tx = 22 + i * 10, ty = -4 + i * 1.5;
        return <g key={i}>
          <path d={`M ${tx - 10} ${ty - 6} L ${tx + 4} ${ty - 2} L ${tx - 8} ${ty + 4} Z`} fill={FROG} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          {f.claw > 0.02 ? <path d={`M ${tx + 2} ${ty - 3} q ${10 * f.claw} -1 ${13 * f.claw} ${7 * f.claw} q -6 -2 -12 4 Z`} fill={BONE} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}
          {f.dots > 0.02 ? <circle cx={tx + 2} cy={ty} r={3.4 * f.dots} fill={BLOOD} stroke={INK} strokeWidth={1.8} /> : null}
        </g>; })}
    </g>
  );
  const eye = (sd: number) => {
    const ex = sd * 34, ey = -112 + br;
    return <g key={sd}>
      <circle cx={ex} cy={ey} r={24} fill={FROG} stroke={INK} strokeWidth={5.5} />
      {m === 'laugh' || m === 'happy' ? <path d={`M ${ex - 12} ${ey + 3} Q ${ex} ${ey - 10} ${ex + 12} ${ey + 3}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        : <g><circle cx={ex} cy={ey} r={15} fill="#FFE07A" stroke={INK} strokeWidth={4} /><rect x={ex - 9} y={ey - 3} width={18} height={6} rx={3} fill={INK} />
          {m === 'smug' ? <path d={`M ${ex - 16} ${ey - 2} A 16 16 0 0 1 ${ex + 16} ${ey - 2} Z`} fill={FROG} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
          {m === 'shrug' ? <path d={`M ${ex - 14} ${ey - 26} Q ${ex} ${ey - 34} ${ex + 14} ${ey - 26}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /> : null}</g>}
    </g>;
  };
  const armY = lerp(-30, -96, f.arms);
  return (
    <g transform={`translate(${f.x.toFixed(1)} ${(f.y - (f.lift ?? 0)).toFixed(1)}) scale(${f.s.toFixed(4)})`}>
      {[-1, 1].map(foot)}
      <path d={`M -78 -20 Q -86 -100 -40 -118 Q 0 -128 40 -118 Q 86 -100 78 -20 Q 40 0 0 0 Q -40 0 -78 -20 Z`} transform={`translate(0 ${br * 0.5})`} fill={FROG} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <path d="M -46 -16 Q -50 -64 0 -70 Q 50 -64 46 -16 Q 20 -6 0 -6 Q -20 -6 -46 -16 Z" fill={FROG_BELLY} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* the "hair": skin strands on its flanks */}
      {[-1, 1].map((sd) => Array.from({length: 6}, (_, i) => <path key={sd + '_' + i} d={`M ${sd * (60 + i * 3)} ${-34 - i * 9} q ${sd * 14} 2 ${sd * 18} ${8 + 2 * Math.sin(t * 5 + i)}`}
        stroke={FROG_DK} strokeWidth={4} fill="none" strokeLinecap="round" />))}
      {[[-30, -86], [22, -96], [40, -74], [-12, -100]].map(([x, y], i) => <circle key={i} cx={x} cy={y + br * 0.5} r={6} fill={FROG_DK} />)}
      {eye(-1)}{eye(1)}
      {m === 'laugh' ? <path d="M -40 -70 Q 0 -66 40 -70 Q 30 -40 0 -38 Q -30 -40 -40 -70 Z" fill="#5A2328" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        : <path d={m === 'smug' ? 'M -40 -72 Q 4 -54 44 -80' : m === 'shrug' ? 'M -34 -64 Q 0 -72 34 -64' : 'M -40 -72 Q 0 -54 40 -72'} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />}
      {/* front arms (raised for a shrug / toss) */}
      {[-1, 1].map((sd) => <g key={'a' + sd}>
        <path d={`M ${sd * 36} -40 Q ${sd * 60} ${(armY - 40) / 2} ${sd * 54} ${armY}`} stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d={`M ${sd * 36} -40 Q ${sd * 60} ${(armY - 40) / 2} ${sd * 54} ${armY}`} stroke={FROG} strokeWidth={8} fill="none" strokeLinecap="round" />
        <circle cx={sd * 54} cy={armY} r={9} fill={FROG} stroke={INK} strokeWidth={4} /></g>)}
    </g>
  );
};

/** a watermelon: whole, or split into two halves flying apart (split 0..1 = time since the cut, in s) */
const Melon: React.FC<{x: number; y: number; rot: number; split: number; s?: number}> = ({x, y, rot, split, s = 1}) => {
  const half = (sd: number) => {
    const d = split > 0 ? split : 0, dx = sd * (26 * d + 120 * d * d), dy = 240 * d * d, a = sd * 70 * d;
    return <g key={sd} transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${a.toFixed(1)})`}>
      <path d={sd < 0 ? 'M -2 -34 A 34 34 0 0 0 -2 34 Z' : 'M 2 -34 A 34 34 0 0 1 2 34 Z'} fill="#3E9E4A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {split > 0 ? <path d={sd < 0 ? 'M -2 -28 A 28 28 0 0 0 -2 28 Z' : 'M 2 -28 A 28 28 0 0 1 2 28 Z'} fill="#F2546B" /> : null}
      {split > 0 ? [-14, 0, 14].map((yy) => <ellipse key={yy} cx={sd * 12} cy={yy} rx={2.5} ry={4} fill={INK} />) : null}
      {split <= 0 ? [-18, 0, 18].map((xx) => <path key={xx} d={`M ${xx} -30 Q ${xx * 1.4} 0 ${xx} 30`} stroke="#2A7A35" strokeWidth={5} fill="none" />) : null}
    </g>;
  };
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s})`}>{split > 0 ? [half(-1), half(1)] : <g>{half(-1)}{half(1)}</g>}</g>;
};

// ====================================================================================================================
// screen-space panels
// ====================================================================================================================
/** X-ray of one frog toe: skin, toe bones, the hooked claw bone tied to a nodule by collagen; flex 0..1 pulls the muscle,
 *  snap 0..1 breaks it loose and swings it down, out 0..1 pushes it out through the skin of the toe tip */
const ToeXray: React.FC<{t: number; k: number; flex: number; snap: number; out: number; zoom: number}> = ({t, k, flex, snap, out, zoom}) => {
  if (k < 0.01) return null;
  const R = 360;
  const tear = out > 0.05;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="txclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 980) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#txclip)"><g transform={`scale(${zoom.toFixed(3)}) translate(${(-40 * (zoom - 1)).toFixed(1)} 0)`}>
            {/* the toe: skin outline from the left, rounded tip at x 200 */}
            <path d={`M -420 -90 L 150 -70 Q 236 -60 236 0 Q 236 60 150 70 L -420 90 Z`} fill="#2A3A7A" stroke={XLINE} strokeWidth={8} strokeLinejoin="round" />
            {tear ? <path d="M 226 -18 L 244 -8 L 230 0 L 246 10 L 228 18" stroke={BLOOD} strokeWidth={8} fill="none" strokeLinejoin="round" /> : null}
            {/* toe bones */}
            <rect x={-400} y={-26} width={210} height={52} rx={26} fill={XLINE} stroke={INK} strokeWidth={5} />
            <rect x={-176} y={-24} width={160} height={48} rx={24} fill={XLINE} stroke={INK} strokeWidth={5} />
            {/* the nodule at the tip */}
            <circle cx={150} cy={-4} r={22} fill="#AFC0F0" stroke={INK} strokeWidth={5} />
            {/* collagen ties (break on snap) */}
            {snap < 0.5 ? [-14, 0, 14].map((dy) => <path key={dy} d={`M ${110} ${dy - 4} Q 126 ${dy + 6 * Math.sin(t * 9 + dy)} 136 ${dy - 4}`} stroke="#FFD1DC" strokeWidth={4} fill="none" strokeDasharray="6 5" />) : null}
            {/* the muscle under the bones, pulling the claw */}
            <path d={`M -360 60 Q -100 ${66 - 12 * flex} 60 ${40 - 8 * flex}`} stroke={INK} strokeWidth={30 + 20 * flex} fill="none" strokeLinecap="round" />
            <path d={`M -360 60 Q -100 ${66 - 12 * flex} 60 ${40 - 8 * flex}`} stroke={flex > 0.4 ? '#FF4D4D' : '#B8475A'} strokeWidth={20 + 20 * flex} fill="none" strokeLinecap="round" />
            {/* the claw bone: hooked, sits in the toe; snaps loose, swings down and out through the tip */}
            <g transform={`translate(${(-6 + 120 * out).toFixed(1)} ${(4 * snap).toFixed(1)}) rotate(${(26 * snap - 26 * out).toFixed(1)} -4 0)`}>
              <path d="M -10 -22 L 120 -14 Q 168 -8 176 22 Q 150 2 120 10 L -10 20 Z" fill={BONE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
            {snap > 0.3 && snap < 1 ? <path d="M 120 -50 l 20 -24 M 150 -52 l 4 -30 M 176 -44 l 18 -20" stroke={GOLD} strokeWidth={8} strokeLinecap="round" /> : null}
          </g></g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 540, top: 980 - 360 * k - 10, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff',
        border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>X-RAY: FROG TOE</div>
    </div>
  );
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Counter: React.FC<{label: string; v: number; s: number; top: number; color?: string; left?: number}> = ({label, v, s, top, color = INK, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`, borderRadius: 28,
    padding: '4px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 76, color, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>{label} {Math.round(v)}</div>
) : null;
/** two big 5-finger hands (screen space); plasters pop onto the fingertips one by one (n = how many so far) */
const TenTips: React.FC<{t: number; k: number; n: number}> = ({t, k, n}) => {
  if (k < 0.01) return null;
  const hand = (sd: number) => {
    const cx = 540 + sd * 220, cy = 1060;
    return <g key={sd} transform={`translate(${cx} ${cy}) scale(${sd} 1)`}>
      {[[-92, -40, -40], [-52, -130, -12], [0, -150, 0], [48, -136, 10], [86, -100, 24]].map(([fx, fy, a], i) => {
        const idx = sd < 0 ? 4 - i : 5 + i, on = n > idx, pk = on ? popIn(t, 0, 0.01) : 0;
        return <g key={i} transform={`translate(${fx} ${fy}) rotate(${a})`}>
          <rect x={-24} y={-20} width={48} height={i === 0 ? 110 : 160} rx={24} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
          {on ? <g transform={`scale(${pk || 1})`}><rect x={-30} y={-6} width={60} height={34} rx={8} fill="#F3C38D" stroke={INK} strokeWidth={5} />
            <circle cx={-10} cy={11} r={3} fill="#C98D55" /><circle cx={10} cy={11} r={3} fill="#C98D55" />
            <circle cx={0} cy={-20} r={7} fill={BLOOD} stroke={INK} strokeWidth={3} /></g> : null}
        </g>;
      })}
      <rect x={-110} y={-60} width={220} height={230} rx={70} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
      <rect x={-60} y={150} width={120} height={140} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
    </g>;
  };
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: '540px 1060px'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{hand(-1)}{hand(1)}</svg></div>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; claw: number; blood: number; frog: FrogS; melon?: {x: number; y: number; rot: number; split: number}; dizzy?: number};
const FROG_HOME: FrogS = {x: FROG_X, y: LOG_Y, s: 1, mood: 'smug', claw: 1, dots: 0, arms: 0};
/** frame-0 pose: claws out, a slash across from up-left to down-right; tau = time since the loop start (negative before it) */
const SLASH = 0.12;
const slashPose = (tau: number): GS => {
  const u = eio(seg(tau, SLASH - 0.12, SLASH + 0.1));
  return {...G0, x: HIM_X, y: -84, mood: tau > SLASH ? 'joy' : 'focus', look: [0.8, -0.6], tilt: lerp(-4, 6, u), rot: lerp(-3, 4, u),
    hA: [lerp(-112, -100, u), lerp(-150, -110, u)], hB: [lerp(96, 140, u), lerp(-236, -40, u)], fA: [-34, 70], fB: [30, 70], sq: 0.06 * Math.sin(tau * 11)};
};
/** the melon: tossed by the frog from about -0.75 s, cut at SLASH, the halves fly apart */
const melonAt = (tau: number) => {
  const t0 = -0.75, p0: P2 = [FROG_X - 30, -140], p1: P2 = [HIM_X + 120, -330];
  const u = clamp((tau - t0) / (SLASH - t0));
  const x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u) - 160 * Math.sin(Math.PI * u) * 0.6;
  if (tau < SLASH) return {x, y, rot: 200 * tau, split: 0};
  const d = tau - SLASH;
  return {x: p1[0] + 60 * d, y: p1[1] - 80 * d, rot: 200 * SLASH, split: d};
};
const openState = (tau: number): ST => ({him: slashPose(tau), claw: 1, blood: 0, frog: {...FROG_HOME, arms: tau < 0 ? Math.sin(Math.PI * seg(tau, -0.95, -0.55)) : 0, mood: tau > SLASH + 0.15 ? 'happy' : 'smug'},
  melon: tau > -0.75 && tau < 1.6 ? melonAt(tau) : undefined});
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  const calm: GS = {...G0, x: HIM_X, y: -84, mood: 'worry', look: [0.6, -0.2], hA: [-58, 40], hB: [58, 40], fA: [-30, 70], fB: [30, 70]};
  if (sh === 'B') {
    // close-up: claws back in, hands up by his face; "pop": they rip out through his fingertips
    const g: GS = {...calm, mood: t < RIP ? 'grin' : t < RIP + 0.4 ? 'pop' : 'oof', look: [0, -0.4], hA: [-86, -150], hB: [86, -150]};
    let claw = 0, blood = 0;
    if (t >= RIP) {
      const u = t - RIP;
      claw = clamp(u / 0.06); blood = clamp(u / 0.2);
      g.sq = 0.4 * Math.exp(-u * 6) * Math.sin(u * 42);
      g.tears = clamp((u - 0.5) * 3);
      g.hA = [-86 - 10 * Math.exp(-u * 5), -150 + 6 * Math.sin(u * 30) * Math.exp(-u * 3)]; g.hB = [86 + 10 * Math.exp(-u * 5), -150 + 6 * Math.sin(u * 30 + 1) * Math.exp(-u * 3)];
    } else { g.sq = -0.1 * seg(t, RIP - 0.35, RIP); }
    return {him: g, claw, blood, frog: {...FROG_HOME, mood: t > RIP + 0.3 ? 'laugh' : 'smug'}};
  }
  if (sh === 'C' || sh === 'D') return {him: {...calm, mood: 'worry'}, claw: 1, blood: 1, frog: {...FROG_HOME, claw: sh === 'D' && t > T.burst ? 1 : 0.0}};
  if (sh === 'E') {
    // the frog's feet: 8 claws, 8 little holes; it shrugs it off
    const dots = seg(t, T.eight2, T.holes + 0.2);
    return {him: {...calm, mood: 'worry'}, claw: 1, blood: 1, frog: {...FROG_HOME, claw: 1, dots, mood: t > T.holes + 0.1 ? 'shrug' : 'smug', arms: 0.6 * seg(t, T.holes, T.holes + 0.2), lift: 4 * Math.abs(Math.sin(t * 6)) * seg(t, T.holes, T.holes + 0.2)}};
  }
  if (sh === 'F') {
    // "How do they go back in?" he pushes a claw with his palm - nope; scratches his head: POKE, BOING; both shrug
    const push = seg(t, CUT_F + 0.1, CUT_F + 0.35) * (1 - seg(t, POKE - 0.35, POKE - 0.15));
    const g: GS = {...calm, mood: 'focus', look: [0.5, 0.4], hA: [lerp(-58, -14, push), lerp(40, -30, push)], hB: [lerp(58, 20, push), lerp(40, -40, push)]};
    g.sq = push > 0.9 ? 0.06 * Math.sin(t * 40) : 0;
    let dizzy = 0;
    if (t >= POKE - 0.25) {
      const scratch = seg(t, POKE - 0.25, POKE);
      g.hB = [lerp(58, 40, scratch), lerp(40, -270, scratch)]; g.hA = [-58, 40];
      if (t >= POKE) { const u = t - POKE; g.mood = u < 0.3 ? 'pop' : 'dizzy'; g.sq = 0.4 * Math.exp(-u * 6) * Math.sin(u * 40); g.hB = [70, -230]; dizzy = u > 0.15 ? 1 : 0; }
    }
    if (t > T.knows - 0.05) { g.hA = [-92, -120]; g.hB = [92, -120]; g.mood = 'dizzy'; }
    return {him: g, claw: 1, blood: 1, frog: {...FROG_HOME, claw: 1, dots: 1, mood: t > POKE + 0.1 && t < T.knows - 0.05 ? 'laugh' : t >= T.knows - 0.05 ? 'shrug' : 'smug', arms: t >= T.knows - 0.05 ? 0.7 : 0}, dizzy};
  }
  if (sh === 'G') return {him: {...calm, mood: 'sad', hA: [-70, -110], hB: [70, -110]}, claw: 0, blood: 0, frog: {...FROG_HOME, claw: 1, dots: 1}};
  // H: he grins (plasters off), the frog tosses a new melon, claws SHING out and he slashes = frame 0
  const tau = t - TLAST;
  if (tau >= -1.05) {
    const o = openState(tau), pre = seg(tau, -1.05, -0.55);
    if (tau < -0.5) {
      // getting ready: fists up, claws in, then SHING at -0.5
      const g: GS = {...o.him, mood: 'grin', hA: [lerp(-70, -112, pre), lerp(-110, -150, pre)], hB: [lerp(70, 96, pre), lerp(-110, -236, pre)], tilt: -4, rot: -3};
      return {...o, him: g, claw: 0};
    }
    return {...o, claw: clamp((tau + 0.5) / 0.06)};
  }
  return {him: {...calm, mood: 'grin', look: [0.6, -0.4], hA: [-70, -150], hB: [70, -110]}, claw: 0, blood: 0, frog: {...FROG_HOME, claw: 1, dots: 0}};
};

/** thumbnail state: the moment after the rip - claws out of bloody fingertips, eyes popping, the frog laughing */
export const thumbState = (): Partial<ST> => {
  const st = stateAt(RIP + 0.3);
  return {him: {...st.him, mood: 'pop', sq: 0, tilt: 0, tears: 0, hA: [-118, -170], hB: [118, -170]}, claw: 1, blood: 1, frog: {...FROG_HOME, mood: 'laugh'}};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 14, y: -238, k: 2.65};
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'H') return camAt([{t: CUT_H, x: HIM_X + 10, y: -260, k: 3.0}, {t: TLAST - 1.1, x: 10, y: -255, k: 2.6}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: 24, y: -236, k: 2.8},
    {t: CUT_B, x: HIM_X, y: -262, k: 3.55}, {t: RIP, x: HIM_X, y: -262, k: 3.75}, {t: CUT_C - 0.001, x: HIM_X, y: -262, k: 3.85},
    {t: CUT_C, x: FROG_X, y: -100, k: 3.0}, {t: CUT_D - 0.001, x: FROG_X, y: -100, k: 3.1},
    {t: CUT_D, x: FROG_X + 20, y: -90, k: 3.3}, {t: CUT_E - 0.001, x: FROG_X + 20, y: -90, k: 3.4},
    {t: CUT_E, x: FROG_X, y: -70, k: 3.6}, {t: CUT_F - 0.001, x: FROG_X, y: -74, k: 3.8},
    {t: CUT_F, x: 30, y: -230, k: 2.6}, {t: CUT_G - 0.001, x: 30, y: -232, k: 2.75},
    {t: CUT_G, x: HIM_X, y: -230, k: 3.0}, {t: CUT_H - 0.001, x: HIM_X, y: -230, k: 3.1},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const FrogScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'H' ? t - TLAST : t;
  const tc = sh === 'H' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, RIP, 16, 6) + hit(t, POKE, 10, 7) + hit(t, T.snap, 6, 7) + hit(t, T.burst, 8, 7) + hit(tc, SLASH, 6, 7);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const sk = {
    shing: popIn(tau, 0.08, 0.2) * inS(tau, 0.08, CUT_B),
    rip: pulse(t, RIP, 0.7),
    ouch: popIn(t, RIP + 0.35, 0.2) * inS(t, RIP + 0.35, CUT_C),
    stab: popIn(t, T.stab, 0.2) * inS(t, T.stab, CUT_C),
    skin: popIn(t, T.own, 0.22) * inS(t, T.own, CUT_C),
    bare: popIn(t, T.bones, 0.22) * inS(t, T.bones, CUT_D),
    nodule: popIn(t, T.toes, 0.22) * inS(t, T.toes, CUT_D),
    flex: popIn(t, T.flex, 0.2) * inS(t, T.flex, T.snap),
    snap: popIn(t, T.snap, 0.2) * inS(t, T.snap, T.burst),
    burst: popIn(t, T.burst, 0.2) * inS(t, T.burst, CUT_E),
    holes: popIn(t, T.holes, 0.22) * inS(t, T.holes, CUT_F),
    nope: pulse(t, CUT_F + 0.4, 0.5),
    poke: pulse(t, POKE, 0.6),
    q: popIn(t, T.knows - 0.05, 0.22) * inS(t, T.knows - 0.05, CUT_G),
    again: popIn(tau, -0.5, 0.2) * inS(tau, -0.5, -0.1),
  };
  const bubbleK = sh === 'H' ? popIn(tau, -0.42, 0.3) : 1;
  const flex = sh === 'D' ? seg(t, T.flex - 0.05, T.flex + 0.2) : 0;
  const snap = sh === 'D' ? seg(t, T.snap - 0.04, T.snap + 0.08) : 0;
  const out = sh === 'D' ? eio(seg(t, T.burst - 0.06, T.burst + 0.12)) : 0;
  const plasters = Math.floor(clamp(seg(t, T.ten - 0.15, T.fingertips + 0.35) * 10.999, 0, 10));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#CDEBF5'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Bank t={tc} /></Layer>
      <Layer cam={cam} z={1000}>
        <W><Frog t={tc} f={S.frog} /></W>
        <Guy t={tc} g={g} />
        <HisClaws g={g} ext={S.claw} blood={S.blood} t={tc} />
        {S.melon ? <W><Melon {...S.melon} /></W> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* the slash streak at frame 0 */}
          {tau > SLASH - 0.08 && tau < SLASH + 0.3 ? <path d={`M ${HIM_X + 40} -400 Q ${HIM_X + 150} -340 ${HIM_X + 190} -230`} stroke="#FFFFFF" strokeWidth={16 * (1 - seg(tau, SLASH, SLASH + 0.3))}
            fill="none" strokeLinecap="round" opacity={0.9} /> : null}
          {S.dizzy ? Array.from({length: 3}, (_, i) => { const a = t * 6 + (i * Math.PI * 2) / 3, hp = headPt(g, [0, -80]);
            return <path key={i} transform={`translate(${(hp[0] + 60 * Math.cos(a)).toFixed(1)} ${(hp[1] + 18 * Math.sin(a)).toFixed(1)})`} d="M 0 -14 L 4 -4 L 14 -4 L 6 3 L 9 14 L 0 7 L -9 14 L -6 3 L -14 -4 L -4 -4 Z"
              fill={GOLD} stroke={INK} strokeWidth={3.5} />; }) : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'H' ? <>
          <Txt x={HIM_X + 230} y={-300} s={sk.shing} text="SHING" size={44} rot={-8} fill={GOLD} />
          <Txt x={HIM_X + 150} y={-330} s={sk.again} text="SHING" size={50} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <>
          <Txt x={HIM_X} y={-370} s={sk.rip} text="RIP" size={50} rot={-6} fill={RED} />
          <Txt x={HIM_X + 2} y={-372} s={sk.ouch * (1 - sk.rip)} text="OUCH" size={44} rot={-4} fill="#FFFFFF" />
          <Txt x={HIM_X - 4} y={-150} s={sk.stab} text="STAB" size={34} rot={6} fill={RED} />
          <Txt x={HIM_X + 6} y={-112} s={sk.skin} text="YOUR OWN SKIN" size={22} rot={-3} fill="#FFFFFF" />
        </> : null}
        {sh === 'E' ? <Txt x={FROG_X + 60} y={-170} s={sk.holes} text="8 HOLES" size={34} rot={6} fill={RED} /> : null}
        {sh === 'F' ? <>
          <Txt x={HIM_X + 20} y={-60} s={sk.nope} text="NOPE" size={36} rot={-6} fill="#FFFFFF" />
          <Txt x={HIM_X + 60} y={-400} s={sk.poke} text="POKE" size={44} rot={8} fill={GOLD} />
          <Txt x={40} y={-420} s={sk.q} text="???" size={60} rot={-4} fill={GOLD} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' || sh === 'D' ? <>
          <ToeXray t={t} k={sh === 'C' ? popIn(t, CUT_C, 0.3) : 1} flex={flex} snap={snap} out={out} zoom={sh === 'D' ? 1.25 : 1} />
          <BigWord text="BARE BONE" top={1460} s={sk.bare} color="#FFFFFF" size={80} rot={3} />
          <BigWord text="NO SHEATH" top={1570} s={sk.nodule} color={GOLD} size={60} rot={-3} left={620} />
          <BigWord text="FLEX" top={1460} s={sk.flex} color="#FF6B6B" size={90} rot={-4} />
          <BigWord text="SNAP" top={1460} s={sk.snap} color={GOLD} size={110} rot={4} />
          <BigWord text="BURST" top={1460} s={sk.burst} color={RED} size={120} rot={-5} />
        </> : null}
        {sh === 'E' ? <Counter label="CLAWS" v={8 * seg(t, T.eight - 0.05, T.eight + 0.7)} s={popIn(t, CUT_E + 0.05, 0.25)} top={560} /> : null}
        {sh === 'G' ? <>
          <div style={{position: 'absolute', inset: 0, background: `rgba(255,250,235,${0.75 * popIn(t, CUT_G, 0.25)})`}} />
          <TenTips t={t} k={popIn(t, CUT_G, 0.3)} n={plasters} />
          <Counter label="YOUR HOLES" v={plasters} s={popIn(t, T.ten - 0.2, 0.25)} top={560} color={plasters >= 10 ? RED : INK} />
        </> : null}
        {sh === 'A' || sh === 'H' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you had wolverine claws like a frog??" handle="@claw_doodle" likes="2.7K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={14.7} until={TLAST - 1.1} text="Would you still pop them?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const frogCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the slash - shing + whoosh, the melon splits (squelch), the frog croaks
    {f: 'shing.wav', at: 0, db: -4}, {f: 'whoosh.wav', at: 0, db: -14}, {f: 'squelch.wav', at: SLASH, db: -12}, {f: 'splat.wav', at: 0.9, db: -26},
    {f: 'frog_croak.wav', at: 0.7, db: -20},
    // B: claws pop through his fingertips - shing, rip, yelp-ish gasp, crowd ooh, the frog laughs
    {f: 'whoosh.wav', at: CUT_B, db: -22}, {f: 'shing.wav', at: RIP - 0.02, db: -10}, {f: 'rip.wav', at: RIP, db: -6}, {f: 'squelch.wav', at: RIP + 0.03, db: -16},
    {f: 'gasp.wav', at: RIP + 0.3, db: -18}, {f: 'crowd_ooh.wav', at: RIP + 0.4, db: -24, to: 0.7}, {f: 'frog_croak.wav', at: RIP + 0.6, db: -22},
    
    // C/D: X-ray - scanner, the flex strains, SNAP, BURST
    {f: 'page_flip.wav', at: CUT_C - 0.25, db: -24}, {f: 'scanner.wav', at: CUT_C, db: -20}, {f: 'whoosh.wav', at: CUT_D, db: -24},
    {f: 'stretch.wav', at: T.flex - 0.05, db: -18}, {f: 'crack.wav', at: T.snap, db: -8}, {f: 'rip_short.wav', at: T.burst, db: -8}, {f: 'pop.wav', at: T.burst + 0.03, db: -14},
    // E: the counter ticks to 8, the frog shrugs
    {f: 'page_flip.wav', at: CUT_E - 0.25, db: -24}, ...ticks(T.eight - 0.05, T.eight + 0.7, 8), {f: 'ding.mp3', at: T.eight + 0.72, db: -18},
    {f: 'boing.wav', at: T.holes + 0.05, db: -22},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: push (strain), NOPE, scratch -> POKE, BOING, dizzy, laugh
    {f: 'whoosh.wav', at: CUT_F, db: -22}, {f: 'strain.mp3', at: CUT_F + 0.15, db: -22, to: 0.5}, {f: 'wrong.wav', at: CUT_F + 0.4, db: -24, to: 0.4},
    {f: 'peck.wav', at: POKE, db: -8}, {f: 'boing.wav', at: POKE + 0.02, db: -12}, {f: 'dizzy_birds.wav', at: POKE + 0.15, db: -22, to: 0.8}, {f: 'crowd_laugh.wav', at: POKE + 0.25, db: -24, to: 1.0},
    // G: plasters slap on, one per fingertip
    {f: 'whoosh.wav', at: CUT_G, db: -22}, ...Array.from({length: 10}, (_, i) => ({f: 'slap.wav', at: lerp(T.ten - 0.15, T.fingertips + 0.35, (i + 0.5) / 10.999), db: -22})),
    {f: 'sad_trombone.wav', at: T.fingertips + 0.45, db: -26, to: 0.9},
    // H: grin, the frog tosses a melon (whoosh), fists up; frame 0's shing is the next loop's first sound
    {f: 'whoosh.wav', at: CUT_H, db: -24}, {f: 'whoosh_slow.wav', at: TLAST - 0.8, db: -22}, {f: 'shing.wav', at: TLAST - 0.5, db: -14},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const FrogFx: React.FC = () => <SoundLayer cues={frogCues()} />;
export const FrogVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<FrogScene t={0} uid="s" />}>
        <FrogScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="frogclaws/vo/tight.mp3" voiceAt={0.1} cues={frogCues()} />
    </AbsoluteFill>
  );
};
export const FrogWide: React.FC = () => <WideFit.Provider value={0.72}><FrogVideo /></WideFit.Provider>;
