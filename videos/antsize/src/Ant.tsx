// "What if you shrank to the size of an ant?" - wider "What if...?" niche test #4 (research/2026-12-08-findings.md). All in code.
// Ant-sized world: he is drawn at the usual size, everything else is giant (windows taller than him, an ant as big as him).
// Frame 0: he floats down past a skyscraper's giant windows, relaxed and grinning, the roof edge just above (WHEEE).
// 2.4 he lands softly on the giant sidewalk beside an ant (POF), dusts off and strolls away (SAFE). 4.6 high in the sky: air
// arrows push up under him, he drifts down like a leaf (AIR / GENTLE). 8.75 a seesaw: he sits on one end, a giant raindrop
// lands on the other and flings him up (HEAVIER). 11.2 he falls into the drop: trapped in a water dome, cheeks puffed, he
// pushes the wall, it stretches and snaps back (STICKS / STUCK). 14.8 on the roof again: he steps off the edge = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, inS, pulse, Txt, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.08), word times in src/data/words.json. Last word ends 16.54 s.
export const DURATION = 1015 / FPS;   // 16.92 s: the frame before the last (1013) is on boil wobble 0, like frame 0
export const TLAST = (1015 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  jump: wt(10), skyscraper: wt(13), walk: wt(15), away: wt(16), small: wt(18), air: wt(20), slows: wt(21), land: wt(28), gently: wt(29),
  raindrop: wt(32), weigh: wt(34), more: wt(35), you: wt(37), water: wt(39), sticks: wt(40), glue: wt(44), stuck: wt(47), inside: wt(48),
  so: wt(50), skips: wt(52), stairs: wt(54),
  cta: 9.3,
};
const CUT_B = 2.4, CUT_C = 4.6, CUT_D = 8.75, CUT_E = 11.2, CUT_F = 14.8;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const LAND = CUT_B + 0.55;           // he touches down on the sidewalk (B)
const DROP_HIT = T.raindrop + 0.55;  // the raindrop hits the seesaw (D)
const SPLOOSH = CUT_E + 0.25;        // he drops into the water dome (E)
const STEP = -0.75;                  // tau when he steps off the roof (F / frame 0)

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

// ---------- colours / layout ----------
const SKY = '#CDEBF5', WALL = '#B9C3D6', WALL_DK = '#9AA6B8', GLASS = '#DDF3FB', WATER = '#7FD3F0';
const ANT = '#3B2B26', ANT_HI = '#6A4E44', WALK = '#C9CED6', WALK_DK = '#A9AFB9';
const ROOF = -3000, BX1 = -170;      // roof top y, the facade's right edge
const FALL_V = 260;                  // his (slow) falling speed, world units / s

// ====================================================================================================================
// sets
// ====================================================================================================================
/** the skyscraper beside him: a giant facade with windows taller than he is, a roof ledge at ROOF */
const Tower: React.FC = () => (
  <W>
    <rect x={-4000} y={ROOF - 4000} width={8000} height={12000} fill={SKY} />
    {[[500, ROOF - 700], [260, ROOF + 600], [620, ROOF + 1800]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y})`} d="M -90 20 Q -100 -20 -60 -26 Q -50 -60 -10 -56 Q 20 -80 50 -50 Q 96 -50 92 -6 Q 104 20 70 24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    <rect x={-1600} y={ROOF} width={1600 + BX1} height={8000} fill={WALL} stroke={INK} strokeWidth={9} />
    {Array.from({length: 26}, (_, r) => [0, 1, 2, 3].map((c) => <g key={r + '_' + c}>
      <rect x={-1380 + c * 300} y={ROOF + 110 + r * 320} width={220} height={240} rx={8} fill={GLASS} stroke={INK} strokeWidth={8} />
      <path d={`M ${-1380 + c * 300 + 30} ${ROOF + 160 + r * 320} l 60 -30`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
    </g>))}
    {/* roof ledge */}
    <rect x={-1640} y={ROOF - 40} width={1640 + BX1 + 60} height={60} rx={8} fill={WALL_DK} stroke={INK} strokeWidth={9} />
  </W>
);
/** the giant sidewalk with a crumb */
const Street: React.FC = () => (
  <W>
    <rect x={-3000} y={-2400} width={6000} height={2400} fill={SKY} />
    <rect x={-3000} y={-1400} width={6000} height={1400} fill="#E9E3D6" />
    {[-1600, -600, 400, 1400].map((x, i) => <rect key={i} x={x} y={-1300} width={700} height={1100} fill="#F3EFE6" stroke={WALK_DK} strokeWidth={8} />)}
    <rect x={-3000} y={0} width={6000} height={1400} fill={WALK} stroke={INK} strokeWidth={8} />
    {[-900, 700].map((x) => <path key={x} d={`M ${x} 0 L ${x - 160} 1400`} stroke={WALK_DK} strokeWidth={10} />)}
    {Array.from({length: 20}, (_, i) => <circle key={i} cx={-1400 + 150 * i + 60 * rnd(i)} cy={60 + 260 * rnd(i * 3)} r={8 + 8 * rnd(i * 5)} fill={WALK_DK} />)}
    {/* a giant crumb */}
    <path d="M -520 0 L -560 -90 L -470 -150 L -380 -120 L -350 -30 L -380 0 Z" fill="#E8B36A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </W>
);
/** a giant ant (as big as him), side view facing left; mood: 'calm' | 'laugh' | 'shock' */
const Ant: React.FC<{t: number; x: number; mood: 'calm' | 'laugh' | 'shock'; flip?: boolean}> = ({t, x, mood, flip}) => {
  const b = Math.sin(t * 3) * 3, lg = Math.sin(t * 8) * (mood === 'laugh' ? 6 : 1);
  return <W><g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
    {[-70, 0, 70].map((dx, i) => <g key={i}>
      <path d={`M ${dx} -100 Q ${dx - 30} -170 ${dx - 60 + lg} -10`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M ${dx} -100 Q ${dx + 40} -170 ${dx + 70 - lg} -10`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>)}
    <ellipse cx={150} cy={-120 + b} rx={110} ry={80} fill={ANT} stroke={INK} strokeWidth={7} />
    <ellipse cx={10} cy={-115 + b} rx={70} ry={44} fill={ANT} stroke={INK} strokeWidth={7} />
    <g transform={`translate(-120 ${-150 + b})`}>
      <path d="M -10 -60 Q -40 -140 -90 -150 M 20 -60 Q 30 -140 -10 -170" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle r={70} fill={ANT} stroke={INK} strokeWidth={7} />
      <ellipse cx={-6} cy={-14} rx={22} ry={26} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <circle cx={-12 + (mood === 'shock' ? 0 : -4)} cy={-12} r={mood === 'shock' ? 7 : 10} fill={INK} />
      {mood === 'laugh' ? <path d="M -50 22 Q -20 60 10 24 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        : mood === 'shock' ? <ellipse cx={-30} cy={34} rx={12} ry={16} fill="#5A2328" stroke={INK} strokeWidth={5} />
        : <path d="M -50 26 Q -26 40 -4 28" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
      <path d="M 10 -60 q 20 -6 40 0" stroke={ANT_HI} strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  </g></W>;
};
/** D: the seesaw on the sidewalk; tip -1..1 (1 = the right end down) */
const Seesaw: React.FC<{tip: number}> = ({tip}) => (
  <W>
    <path d="M -60 0 L 0 -110 L 60 0 Z" fill="#E0A35B" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <g transform={`translate(0 -110) rotate(${(11 * tip).toFixed(2)})`}>
      <rect x={-560} y={-26} width={1120} height={36} rx={10} fill="#C98B4F" stroke={INK} strokeWidth={8} />
    </g>
  </W>
);
/** the raindrop: falling teardrop (squash 0..1 on impact) or a dome on the ground (dome 1) */
const Drop: React.FC<{x: number; y: number; s: number; squash?: number; dome?: number; wob?: number; bulge?: number}> = ({x, y, s, squash = 0, dome = 0, wob = 0, bulge = 0}) => {
  const sx = 1 + 0.35 * squash + 0.5 * dome, sy = 1 - 0.3 * squash - 0.25 * dome;
  const d = dome > 0.5
    ? `M -330 0 Q -${360 + 60 * bulge} -${230 + 10 * wob} -${200 - 20 * wob} -${400 + 20 * wob} Q 0 -${470 - 10 * wob} ${200 + 20 * wob} -${400 - 20 * wob} Q ${360 + 140 * bulge} -${230 - 40 * bulge} 330 0 Z`
    : 'M 0 -230 Q 40 -150 110 -60 Q 150 30 80 80 Q 0 120 -80 80 Q -150 30 -110 -60 Q -40 -150 0 -230 Z';
  return <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * (dome > 0.5 ? 1 : sx)).toFixed(3)} ${(s * (dome > 0.5 ? 1 : sy)).toFixed(3)})`}>
    <path d={d} fill={WATER} fillOpacity={0.55} stroke="#2E8FB8" strokeWidth={10} strokeLinejoin="round" />
    <path d={dome > 0.5 ? 'M -220 -250 Q -180 -340 -90 -380' : 'M -60 -60 Q -70 0 -40 40'} stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.85} />
  </g></W>;
};

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; drop?: {x: number; y: number; squash: number; dome: number; bulge: number}; tip: number; ant: 'calm' | 'laugh' | 'shock'};
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'grin', look: [0.4, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
/** the skydive pose: arms and legs spread, relaxed grin, slowly bobbing */
const floatG = (tau: number, y: number, extra: Partial<GS> = {}): GS => base({x: 0, y, mood: 'joy', look: [0.3, 0.5], hA: [-130, -120 + 10 * Math.sin(tau * 3)], hB: [130, -120 + 10 * Math.cos(tau * 3)],
  fA: [-60, 60], fB: [60, 60], rot: 5 * Math.sin(tau * 1.7), ...extra});
/** frame 0 and the roof (F): he stands on the ledge, steps off at STEP and floats down past the windows */
const hipAt = (tau: number) => ROOF - 84 + 60 + (tau < STEP ? 0 : FALL_V * (tau - STEP) + 60 * clamp((tau - STEP) / 0.3));
const ROOF_X = BX1 - 60;
const openState = (tau0: number): ST => {
  const tau = hold0(tau0);
  if (tau < STEP) return {him: base({x: ROOF_X + 80 * seg(tau, STEP - 1.2, STEP - 0.15), y: ROOF - 40 - 84, mood: 'grin', look: [0.8, 0.6], hA: [-60, 40], hB: [100, -60]}), tip: 0, ant: 'calm'};
  return {him: floatG(tau, hipAt(tau), {x: ROOF_X + 80 + 120 * clamp((tau - STEP) / 0.4)}), tip: 0, ant: 'calm'};
};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // he floats down onto the sidewalk beside the ant, lands soft, dusts off, waves and strolls right
    if (t < LAND) return {him: floatG(t, -84 - 600 * (1 - seg(t, CUT_B, LAND))), tip: 0, ant: 'shock'};
    const u = t - LAND, w = seg(t, T.walk, CUT_C), s = Math.sin(t * 12);
    return {him: base({x: 360 * w, mood: 'grin', look: [0.8, 0], sq: 0.3 * Math.exp(-u * 6) * Math.sin(u * 30),
      hA: w > 0 ? [-60, 40] : [-40, 20 + 10 * s], hB: w > 0 ? [100, -150 + 20 * s] : [40, 20 - 10 * s], fA: [-26 + 14 * s * (w > 0 ? 1 : 0), 70], fB: [26 - 14 * s * (w > 0 ? 1 : 0), 70]}), tip: 0, ant: 'shock'};
  }
  if (sh === 'C') return {him: floatG(t, -84), tip: 0, ant: 'calm'};
  if (sh === 'D') {
    // he sits on the left end; the drop falls on the right end; he is flung up out of frame
    const tip = t < DROP_HIT ? -1 : lerp(-1, 1, eio(clamp((t - DROP_HIT) / 0.12)));
    const SN = Math.sin((11 * Math.PI) / 180);
    const fy = t < DROP_HIT ? -110 + 400 * SN - 26 - 72 : -110 + 400 * SN - 26 - 72 - 3600 * (t - DROP_HIT) + 900 * (t - DROP_HIT) * (t - DROP_HIT);
    const dy = t < DROP_HIT ? lerp(-2600, -110 - 400 * SN - 26 - 140, seg(t, T.raindrop, DROP_HIT)) : -110 + 400 * SN - 26 - 140;
    return {him: base({x: -400, y: fy, mood: t < T.raindrop ? 'grin' : t < DROP_HIT ? 'pop' : 'shock', look: [0.8, -0.8], hA: t > DROP_HIT ? [-110, -160] : [-60, 30], hB: t > DROP_HIT ? [110, -160] : [60, 30],
      fA: [-40, 50], fB: [40, 50], rot: t > DROP_HIT ? 200 * (t - DROP_HIT) : 0}),
      drop: {x: 400, y: dy, squash: t > DROP_HIT ? 0.6 * Math.exp(-(t - DROP_HIT) * 6) : 0, dome: 0, bulge: 0}, tip, ant: t > DROP_HIT ? 'laugh' : 'calm'};
  }
  if (sh === 'E') {
    // he drops into the water dome: trapped, cheeks puffed, pushes the wall - it stretches and snaps back
    const fall = t < SPLOOSH ? -84 - 900 * (1 - seg(t, CUT_E, SPLOOSH)) : -84;
    const push = Math.max(0, Math.sin((t - T.sticks) * 4)) * seg(t, T.sticks - 0.1, T.sticks + 0.2);
    return {him: base({x: 0, y: fall, mood: t < SPLOOSH ? 'pop' : 'hold', puff: t < SPLOOSH ? 0 : 1, look: [0.6, 0], hA: [-60, 30], hB: [120 + 60 * push, -70], fA: [-30, 70], fB: [30, 70],
      rot: t > SPLOOSH ? 3 * Math.sin(t * 2) : 0}),
      drop: {x: 0, y: 0, squash: 0, dome: t >= SPLOOSH ? 1 : 0, bulge: push}, tip: 0, ant: t > T.stuck ? 'laugh' : 'shock'};
  }
  // F: the roof again -> frame 0
  return openState(t - TLAST);
};

/** thumbnail state: trapped in the drop */
export const thumbState = (): ST => stateAt(T.glue);

// ====================================================================================================================
// camera
// ====================================================================================================================
const camOpen = (tau: number): Key => ({t: 0, x: ROOF_X + 40, y: hipAt(Math.max(tau, STEP)) - 90, k: 2.1});
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const c = camOpen(tau);
    return {x: c.x + (tau < STEP ? -40 * (1 - seg(tau, STEP - 1.5, STEP)) : 0), y: c.y, z: 1000 - 1000 / c.k}; }
  return camAt([
    {t: CUT_B, x: 120, y: -330, k: 2.1}, {t: LAND, x: 120, y: -260, k: 2.2}, {t: CUT_C - 0.001, x: 280, y: -250, k: 2.3},
    {t: CUT_C, x: 0, y: -240, k: 2.4}, {t: CUT_D - 0.001, x: 0, y: -240, k: 2.5},
    {t: CUT_D, x: 0, y: -360, k: 0.95}, {t: DROP_HIT, x: 0, y: -360, k: 1.0}, {t: CUT_E - 0.001, x: 0, y: -380, k: 1.0},
    {t: CUT_E, x: 60, y: -260, k: 2.1}, {t: SPLOOSH, x: 60, y: -260, k: 2.2}, {t: CUT_F - 0.001, x: 60, y: -250, k: 2.45},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const AntScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: ST}> = ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S = thumbS ?? stateAt(t);
  const tau = sh === 'F' ? t - TLAST : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, LAND, 6, 7) + hit(t, DROP_HIT, 16, 6) + hit(t, SPLOOSH, 12, 6);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const sk = {
    wheee: popIn(tau, -0.4, 0.2) * inS(tau, -0.4, 1.6),
    pof: pulse(t, LAND, 0.5),
    safe: popIn(t, T.walk, 0.22) * inS(t, T.walk, CUT_C),
    air: popIn(t, T.air, 0.22) * inS(t, T.air, CUT_D),
    gently: popIn(t, T.gently, 0.22) * inS(t, T.gently, CUT_D),
    heavier: popIn(t, T.more, 0.22) * inS(t, T.more, CUT_E),
    sploosh: pulse(t, SPLOOSH, 0.5),
    sticks: popIn(t, T.glue, 0.22) * inS(t, T.glue, T.stuck),
    stuck: popIn(t, T.stuck, 0.22) * inS(t, T.stuck, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  const onStreet = sh === 'B' || sh === 'D' || sh === 'E';
  const head = headPt(g, [0, 0]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {sh === 'A' || sh === 'F' ? <Layer cam={cam} z={1000}><Tower /></Layer> : null}
      {onStreet ? <Layer cam={cam} z={1000}><Street />{sh === 'D' ? <Seesaw tip={S.tip} /> : null}<Ant t={t} x={sh === 'D' ? 1000 : 380} mood={S.ant} /></Layer> : null}
      {sh === 'C' ? <Layer cam={cam} z={1000}><W>
        <rect x={-2000} y={-3000} width={4000} height={5000} fill={SKY} />
        {Array.from({length: 6}, (_, i) => { const y = ((-t * 500 + i * 330) % 2000 + 2000) % 2000 - 1100;
          return <path key={i} transform={`translate(${-520 + 1040 * rnd(i)} ${y})`} d="M -90 20 Q -100 -20 -60 -26 Q -50 -60 -10 -56 Q 20 -80 50 -50 Q 96 -50 92 -6 Q 104 20 70 24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />; })}
      </W></Layer> : null}
      <Layer cam={cam} z={1000}>
        {S.drop && sh === 'E' ? null : null}
        <Guy t={tau} g={g} />
        {S.drop ? <Drop x={S.drop.x} y={S.drop.y} s={sh === 'D' ? 1.25 : 1} squash={S.drop.squash} dome={S.drop.dome} wob={Math.sin(t * 9) * (sh === 'E' ? 1 : 0)} bulge={S.drop.bulge} /> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* C: air arrows pushing up under him */}
          {sh === 'C' && t > T.air - 0.1 ? [-110, 0, 110].map((dx, i) => { const ph = ((t * 1.5 + i * 0.3) % 1);
            return <g key={i} transform={`translate(${dx} ${120 - 140 * ph})`} opacity={1 - ph}>
              <path d="M 0 90 L 0 -10 M -26 16 L 0 -14 L 26 16" stroke="#2E8FB8" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; }) : null}
          {/* B: landing dust */}
          {sh === 'B' && t > LAND && t < LAND + 0.5 ? [-1, 1].map((sd) => { const u = seg(t, LAND, LAND + 0.5);
            return <circle key={sd} cx={sd * (50 + 90 * u)} cy={-12 - 16 * u} r={24 * (1 - u) + 5} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={1 - u} />; }) : null}
          {/* E: splash drops + bubbles from his puffed mouth */}
          {sh === 'E' && t > SPLOOSH && t < SPLOOSH + 0.5 ? Array.from({length: 8}, (_, i) => { const u = seg(t, SPLOOSH, SPLOOSH + 0.5), a = -Math.PI * (0.1 + 0.8 * i / 7);
            return <circle key={i} cx={Math.cos(a) * (300 + 200 * u)} cy={-300 + Math.sin(a) * (200 + 160 * u) + 300 * u * u} r={16} fill={WATER} stroke={INK} strokeWidth={4} opacity={1 - u} />; }) : null}
          {sh === 'E' && t > SPLOOSH ? [0, 1, 2].map((i) => { const ph = ((t * 0.9 + i / 3) % 1);
            return <circle key={i} cx={head[0] + 10 + 14 * Math.sin(t * 5 + i)} cy={head[1] + 20 - 300 * ph} r={9 + 6 * ph} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={1 - ph} />; }) : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'B' ? <>
          <Txt x={0} y={60} s={sk.pof} text="POF" size={44} rot={-6} fill="#FFFFFF" />
          <Txt x={260} y={-430} s={sk.safe} text="NOT A SCRATCH" size={40} rot={-4} fill={GOLD} />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={0} y={260} s={sk.air} text="AIR" size={56} rot={-5} fill="#FFFFFF" />
          <Txt x={0} y={-430} s={sk.gently} text="GENTLE" size={56} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <>

        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'A' || sh === 'F' ? <BigWord text="WHEEE" top={1450} s={sk.wheee} color={GOLD} size={110} rot={-6} /> : null}
        {sh === 'E' ? <><BigWord text="SPLOOSH" top={560} s={sk.sploosh} color={WATER} size={110} rot={-6} />
          <BigWord text="LIKE GLUE" top={560} s={sk.sticks} color="#FFFFFF" size={100} rot={-4} />
          <BigWord text="STUCK" top={560} s={sk.stuck} color={RED} size={130} rot={-6} /></> : null}
        {sh === 'D' ? <BigWord text="HEAVIER THAN YOU" top={560} s={sk.heavier} color="#FFFFFF" size={84} rot={-4} /> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you shrank to the size of an ant??" handle="@tiny_doodle" likes="4.2K" y={252} out={1.4} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_E + 0.9} until={TLAST - 0.5} text="Would you still shrink?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const antCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): whoosh + wind of the float
    {f: 'whoosh.wav', at: 0, db: -8}, {f: 'wind.wav', at: 0, db: -22, to: 2.3},
    // B: soft landing (pop + thud), ant gasp, footsteps
    {f: 'whoosh_slow.wav', at: CUT_B, db: -24}, {f: 'pop.wav', at: LAND, db: -12}, {f: 'thud.wav', at: LAND, db: -22}, {f: 'tada.wav', at: T.walk, db: -24, to: 1.0}, {f: 'footsteps.mp3', at: T.walk + 0.05, db: -28, to: 0.6},
    // C: in the sky - wind, the air push
    {f: 'wind.wav', at: CUT_C, db: -20, to: 4.0}, {f: 'whisper_whoosh.wav', at: T.air, db: -18}, {f: 'shimmer.wav', at: T.gently, db: -22},
    // D: the raindrop falls (whistle), hits the seesaw (splash + boing), he is flung up, the ant laughs
    {f: 'whistle.wav', at: T.raindrop, db: -22, to: 0.55}, {f: 'splash.wav', at: DROP_HIT, db: -8}, {f: 'boing.wav', at: DROP_HIT + 0.02, db: -10},
    {f: 'slide_up.wav', at: DROP_HIT + 0.05, db: -18}, {f: 'crowd_laugh.wav', at: DROP_HIT + 0.3, db: -24, to: 0.9},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: falls into the dome (splash), underwater, pushes (stretch), bubbles
    {f: 'whistle.wav', at: CUT_E, db: -26, to: 0.25}, {f: 'splash.wav', at: SPLOOSH, db: -8}, {f: 'underwater.wav', at: SPLOOSH + 0.1, db: -24, to: 3.2},
    {f: 'stretch.wav', at: T.sticks, db: -18}, {f: 'bubbles.wav', at: T.stuck - 0.3, db: -22}, {f: 'giggle.mp3', at: T.stuck, db: -26, to: 0.8},
    // F: the roof again - the step off (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -24}, {f: 'wind.wav', at: CUT_F + 0.2, db: -26, to: 1.8},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const AntFx: React.FC = () => <SoundLayer cues={antCues()} />;
export const AntVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<AntScene t={0} uid="s" />}>
        <AntScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="antsize/vo/tight.mp3" voiceAt={0.1} cues={antCues()} />
    </AbsoluteFill>
  );
};
export const AntWide: React.FC = () => <WideFit.Provider value={0.72}><AntVideo /></WideFit.Provider>;
