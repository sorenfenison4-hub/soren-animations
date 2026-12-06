// "What if you could see in the dark like a bat?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: in a dark cave he shouts with big bat ears on his round head, white sonar rings pour out of his mouth and light up the
// cave; a smug bat hangs beside him and screams its own rings. 1.55 close-up: he shouts harder, 2.67 BANG - his ears ring, flop
// and turn red (EEEEE, DEAF). 3.4 the bat close: it screams (5.04), the rings hit a moth, the echo comes back (6.64), CHOMP.
// 7.15 a decibel meter climbs TALK 60 -> CONCERT 115 -> BAT 140 while he air-guitars beside the screaming bat (he can't hear it).
// 11.4 X-ray of the bat's ear: a tiny muscle clamps the ear bones before every scream (SHUT). 14.6 his ears: the meter's red zone
// from 120 (YOUR EARS: DAMAGE), he winces. 17.0 dark: he whispers, a tiny ring, walks into a stalactite (BONK, dizzy), then shouts
// again = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, inS, pulse, Txt, GOLD, RED, headTf, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py), word times refined in src/data/words.json. Last word ends 19.94 s.
export const DURATION = 1217 / FPS;   // 20.28 s: the frame before the last (1215) is on boil wobble 0, like frame 0
export const TLAST = (1217 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  shout: wt(10), deaf: wt(14), bats: wt(15), sound: wt(18), scream: wt(20), echo: wt(25),
  some: wt(26), hundred: wt(30), forty: wt(32), decibels: wt(33), louder: wt(34), concert: wt(38),
  tightens: wt(41), muscle: wt(43), ears: wt(46), every: wt(48), scream2: wt(49),
  your: wt(50), damaged: wt(53), twenty: wt(58), still: wt(61), dark: wt(62), so: wt(63), shouts: wt(65),
  cta: 11.45,
};
const CUT_B = 1.55, CUT_C = 3.4, CUT_D = 7.15, CUT_E = 11.4, CUT_F = 14.6, CUT_G = 17.0;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : 'G');
const BANG = T.deaf;                       // his ears blow (B)
const BAT_SCREAM = T.scream, ECHO = T.echo, CHOMP = T.echo + 0.24;
const BONK = T.dark + 0.08;                // he walks into the stalactite (G)

// ---------- colours / layout ----------
const ROCK = '#4B4466', ROCK_DK = '#352F4D', ROCK_HI = '#6A6290', CAVE = '#2A2540', FLOOR = '#5C5478', FLOOR_DK = '#463F60';
const RINGC = '#E9FBFF', RINGC2 = '#9FE8FF';
const FUR = '#7B6A9A', FUR_DK = '#584A74', WING = '#3E3358', PINK = '#F2A3B8', EAR_OUT = '#6E5C8E';
const XNAVY = '#17204A', XLINE = '#DCE6FF';
const HIM_X = -30, BAT_X = 168, BAT_TOP = -478, LOW_X = -178, LOW_TIP = -228;

// ====================================================================================================================
// the set: a cave - dark back wall, rock ceiling with stalactites, a floor with stalagmites; lit = how much the rings light it
// ====================================================================================================================
const Cave: React.FC<{t: number}> = ({t}) => (
  <W>
    <rect x={-1600} y={-1500} width={3400} height={1600} fill={CAVE} />
    {/* back-wall rock blobs */}
    {Array.from({length: 22}, (_, i) => <ellipse key={i} cx={-1300 + i * 130 + 40 * rnd(i)} cy={-200 - 300 * rnd(i * 2.7)} rx={60 + 50 * rnd(i * 1.9)} ry={40 + 40 * rnd(i * 3.3)}
      fill="#332D4C" />)}
    {/* ceiling */}
    <path d={`M -1600 -1500 L 1800 -1500 L 1800 -560 ${Array.from({length: 34}, (_, i) => { const x = 1800 - (i + 1) * 100; return `Q ${x + 50} ${-500 - 50 * rnd(i * 4.1)} ${x} ${-560 - 30 * rnd(i)}`; }).join(' ')} L -1600 -560 Z`}
      fill={ROCK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {/* the ledge the bat hangs from */}
    <path d={`M ${BAT_X - 120} -560 Q ${BAT_X - 70} ${BAT_TOP - 6} ${BAT_X} ${BAT_TOP} Q ${BAT_X + 80} ${BAT_TOP + 4} ${BAT_X + 130} -560 Z`} fill={ROCK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {/* stalactites (the low one at LOW_X is the one he walks into) */}
    {[[-560, -330], [-380, -440], [LOW_X, LOW_TIP], [40, -470], [360, -400], [520, -455], [700, -380]].map(([x, tip], i) => (
      <path key={i} d={`M ${x - 34 - 6 * (i % 2)} -548 Q ${x - 14} ${(-548 + tip) / 2} ${x} ${tip} Q ${x + 14} ${(-548 + tip) / 2} ${x + 34} -548 Z`}
        fill={i === 2 ? ROCK_HI : ROCK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />))}
    {/* floor */}
    <path d="M -1600 0 Q -800 -16 0 0 T 1800 0 L 1800 1400 L -1600 1400 Z" fill={FLOOR} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 50}, (_, i) => <ellipse key={i} cx={-1500 + i * 64 + 20 * rnd(i)} cy={40 + 170 * rnd(i * 3.1)} rx={8 + 6 * rnd(i * 1.3)} ry={5 + 3 * rnd(i * 2.2)} fill={FLOOR_DK} />)}
    {[[-420, 90], [330, 70], [600, 110]].map(([x, h], i) => <path key={i} d={`M ${x - 40} 6 Q ${x - 10} ${-h / 2} ${x} ${-h} Q ${x + 10} ${-h / 2} ${x + 40} 6 Z`}
      fill={ROCK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    {/* a drip from the low stalactite */}
    <circle cx={LOW_X} cy={LOW_TIP + 10 + ((t * 0.7) % 1) * 300} r={6} fill={RINGC2} opacity={1 - ((t * 0.7) % 1)} />
  </W>
);

/** sonar rings: arcs leaving a point; times = emission times, a = direction (deg), spread = half-angle (deg) */
const Rings: React.FC<{at: P2; t: number; times: number[]; a: number; spread?: number; speed?: number; max?: number; w?: number; col?: string; inward?: boolean}> =
  ({at, t, times, a, spread = 46, speed = 520, max = 520, w = 9, col = RINGC, inward}) => (
  <g transform={`translate(${P(at)}) rotate(${a})`}>
    {times.map((e, i) => {
      const age = t - e; if (age < 0) return null;
      const r0 = age * speed; if (r0 > max) return null;
      const r = inward ? max - r0 : r0 + 12, op = inward ? 0.3 + 0.7 * (r0 / max) : 1 - r0 / max;
      const s = (spread * Math.PI) / 180;
      const x1 = r * Math.cos(-s), y1 = r * Math.sin(-s), x2 = r * Math.cos(s), y2 = r * Math.sin(s);
      return <g key={i} opacity={op}>
        <path d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke={INK} strokeWidth={w + 7} fill="none" strokeLinecap="round" />
        <path d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke={i % 2 ? RINGC2 : col} strokeWidth={w} fill="none" strokeLinecap="round" />
      </g>;
    })}
  </g>
);
/** emission times every `per` s in a window, phase-locked to the clock so frame 0 and the last frame match */
const every = (t: number, per: number, n: number) => { const base = Math.floor(t / per) * per; return Array.from({length: n}, (_, i) => base - i * per); };

// ====================================================================================================================
// his bat ears (drawn in head space, behind the head): droop 0..1 flops them down, red 0..1 = ringing
// ====================================================================================================================
const Ears: React.FC<{g: GS; t: number; droop: number; red: number; glow?: number}> = ({g, t, droop, red, glow = 0}) => {
  const ear = (sd: number) => {
    const jit = red > 0.05 ? 4 * red * Math.sin(t * 70 + sd) : 0;
    const a = sd * (8 + 104 * droop) + jit;
    const outer = red > 0.01 ? `rgb(${Math.round(lerp(110, 226, red))},${Math.round(lerp(92, 69, red))},${Math.round(lerp(142, 60, red))})` : EAR_OUT;
    return <g key={sd} transform={`translate(${sd * 36} -40) rotate(${a.toFixed(1)})`}>
      {glow > 0.01 ? <path d={`M ${-sd * 4} 10 L ${sd * 58} -118 L ${sd * 40} 6 Z`} fill="none" stroke={RINGC2} strokeWidth={22} opacity={glow} strokeLinejoin="round" /> : null}
      <path d={`M ${-sd * 26} 18 Q ${sd * 2} -70 ${sd * 62} -128 Q ${sd * 64} -40 ${sd * 44} 14 Z`} fill={outer} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <path d={`M ${-sd * 10} 6 Q ${sd * 10} -56 ${sd * 52} -100 Q ${sd * 50} -36 ${sd * 32} 6 Z`} fill={PINK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>;
  };
  return <W><g transform={headTf(g)}>{ear(-1)}{ear(1)}</g></W>;
};

// ====================================================================================================================
// the bat (hanging upside down from its feet at x, y; drawn standing, then flipped): moods + an open mouth (scream / chomp)
// ====================================================================================================================
type BMood = 'smug' | 'scream' | 'laugh' | 'chomp' | 'happy';
type BatS = {x: number; y: number; s: number; mood: BMood; swing: number; earGlow?: number; moth?: boolean};
const batMouth = (b: BatS): P2 => {
  const r = ((180 + b.swing) * Math.PI) / 180, lx = 0, ly = -106 * b.s;
  return [b.x + lx * Math.cos(r) - ly * Math.sin(r), b.y + lx * Math.sin(r) + ly * Math.cos(r)];
};
const Bat: React.FC<{t: number; b: BatS}> = ({t, b}) => {
  const m = b.mood, br = Math.sin(t * 3) * 2;
  const open = m === 'scream' ? 1 : m === 'chomp' ? 0.7 : m === 'laugh' ? 0.6 : 0;
  const eye = (sd: number) => {
    const ex = sd * 15, ey = -136;
    if (m === 'laugh' || m === 'happy') return <path key={sd} d={`M ${ex - 8} ${ey + 3} Q ${ex} ${ey - 7} ${ex + 8} ${ey + 3}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    if (m === 'scream') return <path key={sd} d={`M ${ex - 8 * sd} ${ey - 7} L ${ex + 6 * sd} ${ey} L ${ex - 8 * sd} ${ey + 7}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    return <g key={sd}><ellipse cx={ex} cy={ey} rx={8} ry={9.5} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} /><circle cx={ex + 1.5} cy={ey + 1} r={4} fill={INK} />
      {m === 'smug' ? <path d={`M ${ex - 9} ${ey - 1} A 9 10 0 0 1 ${ex + 9} ${ey - 1} Z`} fill={FUR} stroke={INK} strokeWidth={3} strokeLinejoin="round" /> : null}</g>;
  };
  const ear = (sd: number) => <g key={'e' + sd}>
    {(b.earGlow ?? 0) > 0.01 ? <path d={`M ${sd * 8} -150 L ${sd * 40} -212 L ${sd * 34} -142 Z`} fill="none" stroke={RINGC2} strokeWidth={18} strokeLinejoin="round" opacity={b.earGlow} /> : null}
    <path d={`M ${sd * 4} -150 Q ${sd * 14} -190 ${sd * 40} -214 Q ${sd * 44} -170 ${sd * 32} -138 Z`} fill={FUR_DK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${sd * 12} -150 Q ${sd * 20} -180 ${sd * 36} -198 Q ${sd * 38} -168 ${sd * 29} -146 Z`} fill={PINK} />
  </g>;
  return (
    <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(180 + b.swing).toFixed(2)}) scale(${b.s.toFixed(4)})`}>
      {/* feet gripping the rock */}
      {[-10, 10].map((dx) => <path key={dx} d={`M ${dx} -14 L ${dx} 4 M ${dx - 7} 6 L ${dx} 2 L ${dx + 7} 6`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {/* folded wings (a cloak) behind + body */}
      <path d={`M -22 -20 Q -58 -60 -50 -108 Q -40 -128 -24 -112 Z`} fill={WING} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d={`M 22 -20 Q 58 -60 50 -108 Q 40 -128 24 -112 Z`} fill={WING} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <ellipse cx={0} cy={-64 + br} rx={32} ry={46} fill={FUR} stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-58 + br} rx={18} ry={28} fill="#9C8CBA" />
      {ear(-1)}{ear(1)}
      <circle cx={0} cy={-132} r={30} fill={FUR} stroke={INK} strokeWidth={6} />
      {eye(-1)}{eye(1)}
      <ellipse cx={0} cy={-122} rx={6} ry={4} fill={INK} />
      {open > 0.05 ? <g>
        <path d={`M -13 -112 Q 0 ${-112 + 26 * open} 13 -112 Z`} fill="#5A2328" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M -9 -112 l 3 6 l 3 -6 M 3 -112 l 3 6 l 3 -6" stroke="#FFFFFF" strokeWidth={2.5} fill="#FFFFFF" />
      </g> : <path d={m === 'smug' ? 'M -10 -110 Q 2 -102 12 -114' : 'M -9 -112 Q 0 -106 9 -112'} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {b.moth ? <g transform="translate(0 -104)"><path d="M -10 0 l -12 10 M 10 0 l 12 10" stroke="#E8D3A6" strokeWidth={8} strokeLinecap="round" /></g> : null}
    </g>
  );
};
/** a little moth fluttering (screen-up), lit = outlined by the echo */
const Moth: React.FC<{x: number; y: number; t: number; lit: number; s?: number}> = ({x, y, t, lit, s = 1}) => {
  const f = Math.sin(t * 40);
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    {lit > 0.01 ? <circle r={46} fill="none" stroke={RINGC2} strokeWidth={8} opacity={lit} /> : null}
    {[-1, 1].map((sd) => <path key={sd} d={`M 0 0 Q ${sd * 30} ${-26 * (0.4 + 0.6 * Math.abs(f))} ${sd * 34} ${-4} Q ${sd * 24} 14 0 6 Z`} fill="#E8D3A6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
    <ellipse cx={0} cy={2} rx={6} ry={14} fill="#B9A275" stroke={INK} strokeWidth={4} />
    <path d="M -3 -10 q -6 -10 -12 -12 M 3 -10 q 6 -10 12 -12" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>;
};

// ====================================================================================================================
// screen-space panels
// ====================================================================================================================
const MARKS: [number, string, string][] = [[60, 'TALK', INK], [115, 'CONCERT', INK], [140, 'BAT', RED]];
const Meter: React.FC<{s: number; v: number; t: number; danger: number; showMarks: number; hide?: string}> = ({s, v, t, danger, showMarks, hide}) => {
  if (s < 0.01) return null;
  const H = 560, y = (d: number) => 260 - (d / 150) * H;
  return <div style={{position: 'absolute', left: 300, top: 930, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`}}>
    <svg width={420} height={700} viewBox="-90 -330 420 700" style={{overflow: 'visible'}}>
      <rect x={-46} y={y(150) - 20} width={92} height={H + 40} rx={30} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
      {danger > 0.01 ? <rect x={-34} y={y(150) - 8} width={68} height={y(120) - y(150) + 8} rx={14} fill={RED} opacity={0.35 * danger + 0.15 * danger * Math.sin(t * 12)} /> : null}
      <rect x={-30} y={y(v)} width={60} height={Math.max(0, y(0) - y(v) + 10)} rx={16} fill={v > 125 ? RED : v > 100 ? '#F59A3C' : '#7ED56F'} />
      {MARKS.map(([d, l, c], i) => { const k = l === hide ? 0 : clamp(showMarks * 3 - i); return k > 0.01 ? <g key={l} opacity={k}>
        <path d={`M 46 ${y(d)} L 80 ${y(d)}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <text x={92} y={y(d) + 2} dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={c === RED ? RED : '#FFFFFF'} stroke={INK} strokeWidth={9}
          style={{paintOrder: 'stroke'}}>{l} {d}</text></g> : null; })}
      {danger > 0.01 ? <g opacity={danger}><path d={`M -60 ${y(120)} L 80 ${y(120)}`} stroke={RED} strokeWidth={9} strokeDasharray="16 10" />
        <text x={92} y={y(120) + 2} dominantBaseline="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={GOLD} stroke={INK} strokeWidth={9} style={{paintOrder: 'stroke'}}>YOU 120</text></g> : null}
    </svg>
    <div style={{position: 'absolute', left: 40, top: 410, transform: 'translate(-50%,-50%)', background: '#fff', border: `8px solid ${INK}`, borderRadius: 22, padding: '2px 18px',
      fontFamily: FONT, fontWeight: 900, fontSize: 58, color: v > 125 ? RED : INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{Math.round(v)} dB</div>
  </div>;
};
/** X-ray of the bat's ear: canal -> eardrum -> three tiny bones -> cochlea; a red muscle clamps the bones before each scream */
const EarXray: React.FC<{t: number; k: number; clamps: number[]; label: number}> = ({t, k, clamps, label}) => {
  if (k < 0.01) return null;
  const R = 350;
  const c = Math.max(0, ...clamps.map((a) => (t >= a - 0.05 && t < a + 0.42 ? Math.sin(Math.PI * seg(t, a - 0.05, a + 0.42)) : 0)));
  const wave = clamps.map((a) => t - a).filter((u) => u >= 0 && u < 0.5).map((u) => u / 0.5)[0];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="exclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 1000) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#exclip)">
            {/* ear canal from the left */}
            <path d="M -360 -60 L -120 -40 L -120 40 L -360 60 Z" fill="#22306A" stroke={XLINE} strokeWidth={6} />
            {/* the bat's own scream coming down the canal (jagged wave) */}
            {wave !== undefined ? <path d={`M ${-340 + 200 * wave} -36 l 18 36 l -18 36`} stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={1 - wave * 0.4} /> : null}
            {/* eardrum */}
            <ellipse cx={-112} cy={0} rx={16} ry={66} fill="#F4C7D2" stroke={XLINE} strokeWidth={5} />
            {/* three bones: hammer, anvil, stirrup (pulled back by the muscle) */}
            <g transform={`translate(${-8 * c} 0)`}>
              <path d="M -96 -10 L -40 -30 L -30 -12 L -86 8 Z" fill={XLINE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -40 -34 Q -2 -60 18 -26 L 6 -8 Q -14 -26 -32 -12 Z" fill={XLINE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 16 -24 L 60 -40 L 70 -4 L 60 32 L 20 4 Z" fill="none" stroke={XLINE} strokeWidth={10} strokeLinejoin="round" />
              <path d="M 60 -40 L 70 -4 L 60 32" stroke={INK} strokeWidth={3} fill="none" />
            </g>
            {/* the muscle: a red band from the wall to the stirrup, thick and bright when it clamps */}
            <path d={`M 40 150 Q ${20 - 10 * c} ${80} ${30 - 8 * c} 0`} stroke={INK} strokeWidth={30 + 22 * c} fill="none" strokeLinecap="round" />
            <path d={`M 40 150 Q ${20 - 10 * c} ${80} ${30 - 8 * c} 0`} stroke={c > 0.3 ? '#FF4D4D' : '#B8475A'} strokeWidth={20 + 22 * c} fill="none" strokeLinecap="round" />
            <path d="M -40 160 L 140 160 L 140 360 L -40 360 Z" fill="#22306A" stroke={XLINE} strokeWidth={5} />
            {/* cochlea */}
            <path d="M 170 0 m -6 0 a 18 18 0 1 1 24 12 a 36 36 0 1 1 -50 -30 a 60 60 0 1 1 84 50" stroke={XLINE} strokeWidth={14} fill="none" strokeLinecap="round" transform="translate(30 -10)" />
            {c > 0.5 ? <path d="M 74 -46 l 30 -30 M 74 40 l 30 30" stroke={GOLD} strokeWidth={8} strokeLinecap="round" /> : null}
          </g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 540, top: 1000 - 350 * k - 10, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff',
        border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>X-RAY: BAT EAR</div>
      <div style={{position: 'absolute', left: 640, top: 1240, transform: `translate(-50%,-50%) rotate(4deg) scale(${label * k})`, fontFamily: FONT, fontWeight: 900, fontSize: 62, color: '#FF6B6B',
        WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>MUSCLE</div>
      {c > 0.3 ? <div style={{position: 'absolute', left: 560, top: 760, transform: `translate(-50%,-50%) rotate(-6deg) scale(${k * (0.9 + 0.2 * c)})`, fontFamily: FONT, fontWeight: 900, fontSize: 92,
        color: GOLD, WebkitTextStroke: `13px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>SHUT</div> : null}
    </div>
  );
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; droop: number; red: number; earGlow?: number; myRings: number[]; ringK: number; whisper?: number[];
  bat: BatS; batRings: number[]; echoRings?: number[]; moth?: {x: number; y: number; lit: number}; dizzy?: number};
const BAT_HOME: BatS = {x: BAT_X, y: BAT_TOP, s: 1, mood: 'smug', swing: 0};
/** frame-0 pose: shouting with joy, hands cupped round the mouth, rings pouring out */
const shoutPose = (t: number): GS => ({...G0, x: HIM_X, y: -84, rot: 0, mood: 'joy', look: [0.5, -0.1], tilt: 0,
  hA: [-44, -126 + 3 * Math.sin(t * 9)], hB: [44, -126 + 3 * Math.sin(t * 9 + 1)], fA: [-30, 70], fB: [30, 70], sq: 0.07 * Math.sin(t * 13)});
const RPER = 0.4;
const openState = (tau: number): ST => ({him: shoutPose(tau), droop: 0, red: 0, myRings: every(tau, RPER, 3), ringK: 1,
  bat: {...BAT_HOME, mood: 'scream'}, batRings: every(tau + 0.2, 0.3, 3)});
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // close-up: he shouts harder ("shout"), BANG on "deaf": ears flop and ring red, eyes spin
    const g = shoutPose(t);
    if (t >= T.shout - 0.1 && t < BANG) { g.sq = 0.15 * Math.sin(t * 30); g.mood = 'joy'; }
    let droop = 0, red = 0;
    if (t >= BANG) {
      const u = t - BANG;
      droop = clamp(u / 0.18);
      red = clamp(1 - u * 0.35);
      g.mood = u < 0.35 ? 'pop' : 'dizzy';
      g.hA = [-70, -150]; g.hB = [70, -150];
      g.sq = 0.45 * Math.exp(-u * 6) * Math.sin(u * 45);
      g.tilt = 6 * Math.sin(u * 9) * Math.exp(-u * 2);
    }
    const rings = t < BANG ? every(t, t > T.shout - 0.1 ? 0.22 : RPER, 4) : every(BANG, 0.22, 4);
    return {him: g, droop, red, myRings: rings, ringK: 1, bat: {...BAT_HOME, mood: t > BANG + 0.3 ? 'laugh' : 'smug'}, batRings: []};
  }
  const sad: GS = {...G0, x: HIM_X, y: -84, mood: 'worry', look: [0.6, -0.3], hA: [-58, 40], hB: [58, 40], fA: [-28, 70], fB: [28, 70]};
  if (sh === 'C') {
    // the bat close: it screams, the rings reach the moth, the echo comes back, it lunges and chomps the moth
    const scream = t >= BAT_SCREAM - 0.05 && t < BAT_SCREAM + 0.55;
    const lunge = Math.sin(Math.PI * seg(t, CHOMP - 0.2, CHOMP + 0.25));
    const caught = t >= CHOMP;
    const bat: BatS = {...BAT_HOME, swing: 34 * lunge, mood: caught ? (t > CHOMP + 0.3 ? 'laugh' : 'chomp') : scream ? 'scream' : 'smug',
      earGlow: seg(t, ECHO - 0.1, ECHO) * (1 - seg(t, ECHO + 0.4, ECHO + 0.6)), moth: caught};
    const mx = BAT_X - 160 + 24 * Math.sin(t * 2.1), my = -430 + 20 * Math.sin(t * 3.3);
    const lit = seg(t, BAT_SCREAM + 0.3, BAT_SCREAM + 0.45) * (1 - seg(t, CHOMP - 0.1, CHOMP));
    return {him: {...sad, mood: 'focus', look: [1, -0.4]}, droop: 1, red: 0.25, myRings: [], ringK: 0,
      bat, batRings: t >= BAT_SCREAM ? [BAT_SCREAM, BAT_SCREAM + 0.1, BAT_SCREAM + 0.2] : [],
      echoRings: t >= ECHO - 0.35 ? [ECHO - 0.35, ECHO - 0.25] : [], moth: caught ? undefined : {x: mx, y: my, lit}};
  }
  if (sh === 'D') {
    // the meter; the bat screams on and on (he can't hear it): he air-guitars on "rock concert"
    const rock = seg(t, T.louder - 0.1, T.louder + 0.1);
    const g: GS = {...sad, mood: rock > 0.5 ? 'joy' : 'happy', look: [0.6, -0.2]};
    if (rock > 0) {
      const b = Math.sin(t * 16);
      g.hA = [-30, -40 + 8 * b]; g.hB = [64, -150]; g.tilt = 10 * b; g.rot = 4 * b; g.sq = 0.1 * b;
    }
    return {him: g, droop: 0, red: 0, myRings: [], ringK: 0, bat: {...BAT_HOME, mood: 'scream'}, batRings: every(t, 0.2, 4)};
  }
  if (sh === 'E') return {him: sad, droop: 0, red: 0, myRings: [], ringK: 0, bat: {...BAT_HOME, mood: 'scream'}, batRings: every(t, 0.3, 3)};
  if (sh === 'F') {
    // his ears: hands on the ears, wince; on "damaged" they flash red
    const g: GS = {...sad, mood: t > T.damaged ? 'oof' : 'worry', look: [0.4, -0.2], hA: [-76, -168], hB: [76, -168]};
    const red = seg(t, T.damaged - 0.05, T.damaged + 0.1) * (1 - 0.6 * seg(t, T.damaged + 0.8, CUT_G));
    g.sq = t > T.damaged ? 0.25 * Math.exp(-(t - T.damaged) * 5) * Math.sin((t - T.damaged) * 40) : 0;
    return {him: g, droop: 0.15 + 0.35 * seg(t, T.damaged, T.damaged + 0.2), red, myRings: [], ringK: 0, bat: {...BAT_HOME, mood: 'scream'}, batRings: every(t, 0.3, 3)};
  }
  // G: dark again - he whispers (a tiny ring), shuffles left into the low stalactite (BONK), dizzy, then back into the shout
  const tau = t - TLAST;
  const walk = seg(t, CUT_G + 0.3, BONK);
  const back = eio(seg(tau, -1.1, -0.45));
  const g: GS = {...sad, x: lerp(HIM_X, LOW_X + 72, eio(walk)), mood: t < BONK ? 'hold' : 'dizzy', look: [-0.8, -0.2],
    hA: [-60, 20 + 6 * Math.sin(t * 12)], hB: [52, 30], tilt: t < BONK ? -6 : 0,
    fA: [-28 + (walk > 0 && walk < 1 ? 12 * Math.sin(t * 14) : 0), 70], fB: [28 - (walk > 0 && walk < 1 ? 12 * Math.sin(t * 14) : 0), 70]};
  if (t >= BONK) {
    const u = t - BONK;
    g.x = LOW_X + 72 + 26 * (1 - Math.exp(-u * 8)); g.rot = -10 * Math.exp(-u * 4) * Math.cos(u * 14); g.sq = 0.4 * Math.exp(-u * 6) * Math.sin(u * 40);
  }
  if (back > 0) {
    const s0 = shoutPose(tau);
    const mixed: GS = {...s0, x: lerp(g.x, HIM_X, back), hA: [lerp(g.hA[0], s0.hA[0], back), lerp(g.hA[1], s0.hA[1], back)], hB: [lerp(g.hB[0], s0.hB[0], back), lerp(g.hB[1], s0.hB[1], back)],
      rot: lerp(g.rot, 0, back), sq: lerp(g.sq, s0.sq, back), mood: back > 0.5 ? 'joy' : 'grin', tilt: 0};
    const ringK = seg(tau, -0.6, -0.4);
    return {him: mixed, droop: 0, red: 0, myRings: every(tau, RPER, 3).filter((e) => e > -1.0), ringK, bat: {...BAT_HOME, mood: tau > -0.95 ? 'scream' : 'laugh'},
      batRings: every(tau + 0.2, 0.3, 3).filter((e) => e > -0.95)};
  }
  return {him: g, droop: 0, red: 0, myRings: [], ringK: 0, whisper: t < BONK - 0.1 ? [CUT_G + 0.15, CUT_G + 0.75] : [], bat: {...BAT_HOME, mood: t > BONK + 0.15 ? 'laugh' : 'smug'},
    batRings: [], dizzy: t >= BONK ? 1 : 0};
};

/** thumbnail state: the moment after the bang - ears up but red and shaking, his face in shock, hands up by his ears */
export const thumbState = (): Partial<ST> => {
  const st = stateAt(T.deaf + 0.5);
  return {him: {...st.him, mood: 'pop', look: [0, -0.2], sq: 0, tilt: 0, hA: [-74, -150], hB: [74, -150]}, droop: 0.12, red: 1, bat: {...BAT_HOME, mood: 'laugh'}};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 52, y: -300, k: 2.3};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: -60, y: -290, k: 2.6}, {t: BONK + 0.4, x: -80, y: -290, k: 2.75}, {t: TLAST - 0.5, x: 30, y: -300, k: 2.4}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: 46, y: -306, k: 2.45},                                                         // A: frame 0
    {t: CUT_B, x: HIM_X + 4, y: -300, k: 3.3}, {t: BANG, x: HIM_X + 4, y: -296, k: 3.7}, {t: CUT_C - 0.001, x: HIM_X + 4, y: -300, k: 3.8}, // B
    {t: CUT_C, x: BAT_X - 70, y: -380, k: 3.0}, {t: CUT_D - 0.001, x: BAT_X - 90, y: -370, k: 3.3},           // C: the bat + the moth
    {t: CUT_D, x: -80, y: -300, k: 1.9}, {t: CUT_E - 0.001, x: -86, y: -300, k: 2.0},                            // D: meter + both
    {t: CUT_E, x: BAT_X - 20, y: -340, k: 2.9}, {t: CUT_F - 0.001, x: BAT_X - 20, y: -340, k: 3.1},              // E: behind the X-ray
    {t: CUT_F, x: HIM_X - 80, y: -300, k: 2.8}, {t: CUT_G - 0.001, x: HIM_X - 84, y: -296, k: 3.0},            // F: his ears + meter
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SonarScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'G' ? t - TLAST : t;
  const tc = sh === 'G' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, BANG, 16, 6) + hit(t, CHOMP, 5, 8) + hit(t, BONK, 12, 7) + hit(t, T.damaged, 6, 7);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const mouth = headPt(g, [0, 34]);
  const bm = batMouth(S.bat);
  const sk = {
    sonar: popIn(tau, 0.3, 0.22) * inS(tau, 0.3, CUT_B),
    eee: popIn(t, BANG, 0.16) * inS(t, BANG, CUT_C),
    deaf: popIn(t, BANG + 0.25, 0.2) * inS(t, BANG + 0.25, CUT_C),
    scream: popIn(t, BAT_SCREAM, 0.2) * inS(t, BAT_SCREAM, ECHO),
    echo: popIn(t, ECHO, 0.2) * inS(t, ECHO, CUT_D),
    chomp: pulse(t, CHOMP, 0.45),
    cantHear: popIn(t, T.some + 0.4, 0.2) * inS(t, T.some + 0.4, T.louder - 0.1),
    rock: popIn(t, T.concert - 0.15, 0.2) * inS(t, T.concert - 0.15, CUT_E),
    every: popIn(t, T.every, 0.22) * inS(t, T.every, CUT_F),
    damage: popIn(t, T.damaged, 0.22) * inS(t, T.damaged, CUT_G),
    whisper: popIn(t, CUT_G + 0.15, 0.2) * inS(t, CUT_G + 0.15, BONK),
    bonk: pulse(t, BONK, 0.6),
    again: popIn(tau, -0.55, 0.2) * inS(tau, -0.55, -0.1),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  const clamps = [T.tightens, T.ears, T.scream2].map((a) => a - 0.05);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: CAVE}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Cave t={tc} /></Layer>
      <Layer cam={cam} z={1000}>
        <W><Bat t={tc} b={S.bat} /></W>
        {S.moth ? <W><Moth x={S.moth.x} y={S.moth.y} t={t} lit={S.moth.lit} /></W> : null}
        <Ears g={g} t={tc} droop={S.droop} red={S.red} glow={S.earGlow} />
        <Guy t={tc} g={g} />
        <W><path d={`M ${LOW_X - 40} -548 Q ${LOW_X - 16} ${(-548 + LOW_TIP) / 2} ${LOW_X} ${LOW_TIP} Q ${LOW_X + 16} ${(-548 + LOW_TIP) / 2} ${LOW_X + 40} -548 Z`}
          fill={ROCK_HI} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></W>
      </Layer>
      {/* sonar rings: flat layer */}
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {S.ringK > 0.01 || sh === 'B' ? <g opacity={sh === 'B' ? 1 : S.ringK}>
            <Rings at={mouth} t={tc} times={S.myRings} a={-10} spread={50} />
            <Rings at={mouth} t={tc} times={S.myRings} a={190} spread={50} />
          </g> : null}
          {S.whisper ? <Rings at={mouth} t={t} times={S.whisper} a={180} spread={30} speed={160} max={70} w={6} /> : null}
          <Rings at={bm} t={tc} times={S.batRings} a={sh === 'C' ? 195 : 180} spread={sh === 'C' ? 34 : 42} speed={sh === 'C' ? 380 : 480} max={sh === 'C' ? 300 : 440} w={sh === 'C' ? 7 : 8} />
          {S.echoRings ? <Rings at={bm} t={t} times={S.echoRings} a={195} spread={26} speed={600} max={190} w={6} col={GOLD} inward /> : null}
          {S.dizzy ? Array.from({length: 3}, (_, i) => { const a = t * 6 + (i * Math.PI * 2) / 3, hp = headPt(g, [0, -80]);
            return <path key={i} transform={`translate(${(hp[0] + 60 * Math.cos(a)).toFixed(1)} ${(hp[1] + 18 * Math.sin(a)).toFixed(1)})`} d="M 0 -14 L 4 -4 L 14 -4 L 6 3 L 9 14 L 0 7 L -9 14 L -6 3 L -14 -4 L -4 -4 Z"
              fill={GOLD} stroke={INK} strokeWidth={3.5} />; }) : null}
          {sh === 'B' && t > BANG ? [0, 1, 2].map((i) => { const u = ((t - BANG) * 2.4 + i / 3) % 1, hp = headPt(g, [0, -20]);
            return <circle key={i} cx={hp[0]} cy={hp[1]} r={90 + 120 * u} fill="none" stroke={RED} strokeWidth={8} opacity={(1 - u) * 0.7} />; }) : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'G' ? <>
          <Txt x={HIM_X + 120} y={-130} s={sk.sonar} text="SONAR" size={46} rot={-8} fill={GOLD} />
          <Txt x={-40} y={-470} s={sk.again} text="AGAIN" size={46} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <>
          <Txt x={HIM_X} y={-430} s={sk.eee} text="EEEEEE" size={46} rot={-4} fill="#FFFFFF" />
          <Txt x={HIM_X + 70} y={-160} s={sk.deaf} text="DEAF" size={46} rot={8} fill={RED} />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={BAT_X - 110} y={-545} s={sk.scream} text="SCREAM" size={36} rot={-6} fill="#FFFFFF" />
          <Txt x={BAT_X - 110} y={-545} s={sk.echo} text="ECHO" size={42} rot={-6} fill={GOLD} />
          <Txt x={BAT_X - 60} y={-250} s={sk.chomp} text="CHOMP" size={40} rot={7} fill={GOLD} />
        </> : null}
        {sh === 'D' ? <Txt x={150} y={-40} s={sk.cantHear} text="TOO HIGH TO HEAR" size={26} rot={-4} fill="#FFFFFF" /> : null}
        {sh === 'G' ? <>
          <Txt x={HIM_X - 40} y={-400} s={sk.whisper} text="hi?" size={34} rot={-6} fill="#FFFFFF" />
          <Txt x={LOW_X + 40} y={-350} s={sk.bonk} text="BONK" size={50} rot={-8} fill={GOLD} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'D' ? <>
          <Meter s={popIn(t, CUT_D + 0.05, 0.25)} v={140 * eio(seg(t, T.some, T.forty + 0.1))} t={t} danger={0} showMarks={seg(t, T.some, T.forty + 0.2)} />
          <BigWord text="LOUDER THAN A CONCERT" top={1560} s={sk.rock} color={GOLD} size={64} rot={3} left={600} />
        </> : null}
        {sh === 'E' ? <>
          <EarXray t={t} k={popIn(t, CUT_E, 0.3)} clamps={clamps} label={popIn(t, T.muscle, 0.22)} />
          <BigWord text="EVERY SCREAM" top={1490} s={sk.every} color="#FFFFFF" size={84} rot={3} />
        </> : null}
        {sh === 'F' ? <>
          <Meter s={popIn(t, CUT_F + 0.05, 0.25)} v={lerp(140, 120, eio(seg(t, T.damaged, T.twenty)))} t={t} danger={seg(t, T.your, T.your + 0.3)} showMarks={1} hide="CONCERT" />
          <BigWord text="DAMAGE" top={1560} s={sk.damage} color={RED} size={110} rot={-4} left={620} />
        </> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could see in the dark like a bat??" handle="@cave_doodle" likes="3.1K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.0} until={TLAST - 0.75} text="Worth your ears?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const sonarCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the sonar blast + whoosh, his rings keep pinging, the bat chirps
    {f: 'sonar.wav', at: 0, db: -4}, {f: 'whoosh.wav', at: 0, db: -16}, {f: 'batchirp.wav', at: 0.25, db: -20},
    {f: 'echo_ping.wav', at: 0.4, db: -22}, {f: 'echo_ping.wav', at: 0.8, db: -24}, {f: 'batchirp.wav', at: 1.0, db: -22},
    // B: the shout gets bigger, BANG - tinnitus, his ears flop, a crowd ooh
    {f: 'whoosh.wav', at: CUT_B, db: -20}, {f: 'sonar.wav', at: T.shout - 0.08, db: -9}, {f: 'tinnitus.wav', at: BANG, db: -4}, {f: 'crack.wav', at: BANG, db: -14},
    {f: 'slide_down.wav', at: BANG + 0.05, db: -20}, {f: 'crowd_ooh.wav', at: BANG + 0.4, db: -26, to: 0.6},
    // C: the bat screams (chirps), the echo pings back, CHOMP + laugh
    {f: 'page_flip.wav', at: CUT_C - 0.25, db: -24}, {f: 'flap.wav', at: CUT_C + 0.2, db: -22}, {f: 'batchirp.wav', at: BAT_SCREAM, db: -12}, {f: 'screech.wav', at: BAT_SCREAM, db: -22},
    {f: 'echo_ping.wav', at: ECHO - 0.12, db: -12}, {f: 'whoosh.wav', at: CHOMP - 0.2, db: -22}, {f: 'chomp.wav', at: CHOMP, db: -8}, {f: 'crowd_laugh.wav', at: CHOMP + 0.25, db: -26, to: 0.6},
    // D: the meter climbs (ticks), the bat keeps chirping, the concert rung
    {f: 'page_flip.wav', at: CUT_D - 0.25, db: -24}, ...ticks(T.some, T.forty + 0.1, 10), {f: 'ding.mp3', at: T.forty + 0.12, db: -18},
    ...[7.6, 8.4, 9.6, 10.4].map((a) => ({f: 'batchirp.wav', at: a, db: -27})), {f: 'twang.mp3', at: T.louder - 0.05, db: -18}, {f: 'crowd_cheer.wav', at: T.concert - 0.1, db: -30, to: 0.7},
    // E: X-ray of the bat's ear - scanner, a clack each time the muscle shuts
    {f: 'scanner.wav', at: CUT_E, db: -22}, ...clampTimes().flatMap((a) => [{f: 'batchirp.wav', at: a, db: -26}, {f: 'clack.wav', at: a, db: -14}]),
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: his ears - the red zone, ringing on "damaged"
    {f: 'whoosh.wav', at: CUT_F, db: -22}, {f: 'wrong.wav', at: T.your + 0.05, db: -24, to: 0.5}, {f: 'ring.wav', at: T.damaged, db: -20, to: 1.0},
    // G: the whisper, the shuffle, BONK, dizzy birds, a laugh, then the big shout (frame 0's blast is the next loop's first sound)
    {f: 'echo_ping.wav', at: CUT_G + 0.15, db: -30}, {f: 'step.wav', at: CUT_G + 0.5, db: -26}, {f: 'step.wav', at: CUT_G + 0.75, db: -26},
    {f: 'bonk.wav', at: BONK, db: -6}, {f: 'dizzy_birds.wav', at: BONK + 0.1, db: -20, to: 0.9}, {f: 'crowd_laugh.wav', at: BONK + 0.25, db: -24, to: 1.0},
    {f: 'fwoop.wav', at: TLAST - 0.6, db: -22},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
const clampTimes = () => [T.tightens, T.ears, T.scream2].map((a) => a - 0.05);
export const SonarFx: React.FC = () => <SoundLayer cues={sonarCues()} />;
export const SonarVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SonarScene t={0} uid="s" />}>
        <SonarScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="sonar/vo/tight.mp3" voiceAt={0.1} cues={sonarCues()} />
    </AbsoluteFill>
  );
};
export const SonarWide: React.FC = () => <WideFit.Provider value={0.72}><SonarVideo /></WideFit.Provider>;
