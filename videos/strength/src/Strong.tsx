// "What if you had super strength?" - wider "What if...?" niche test #10 (research/2026-12-08-findings.md). All in code.
// Frame 0: he presses a red car over his head, smug, the pavement cracking under his feet (CLANG). 3.6 an X-ray circle: a
// normal spine (NOT SUPER). 5.4 the world-record barbell, 501 KG. 9.0 the car vs three of those barbells (x3). 11.5 he tries
// a real car: the X-ray spine cracks red before the wheels move (CRACK). 14.3 back to the easy press = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.1), word times in src/data/words.json. Last word ends 16.39 s.
export const DURATION = 999 / FPS;    // 16.65 s: the frame before the last (997) is on boil wobble 0, like frame 0
export const TLAST = (999 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  lift: wt(7), car: wt(9), head: wt(12), but: wt(13), bones: wt(15), super: wt(17), heaviest: wt(19), deadlift: wt(20), five: wt(23),
  kg: wt(27), small: wt(29), three: wt(33), spine: wt(37), crack: wt(39), wheels: wt(42), ground: wt(45), unless: wt(46), super2: wt(50),
  cta: 9.2,
};
const CUT_B = 3.6, CUT_C = 5.35, CUT_D = 8.95, CUT_E = 11.45, CUT_F = 14.3;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const PRESS = 1.3;   // seconds per overhead press (A / F)

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SKY = '#D8ECF7', ROAD = '#B7BCC4', CAR = '#E2453C', XNAVY = '#151C40', XBONE = '#DCE6FF';

// ====================================================================================================================
// props
// ====================================================================================================================
const Car: React.FC<{x: number; y: number; a?: number; s?: number}> = ({x, y, a = 0, s = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s})`}>
    <path d="M -300 20 L -300 -40 Q -290 -70 -240 -76 L -150 -80 L -90 -160 Q -80 -170 -60 -170 L 110 -170 Q 140 -170 160 -140 L 210 -80 L 270 -70 Q 310 -60 310 -20 L 310 20 Z" fill={CAR} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -70 -150 L -120 -86 L 0 -86 L 0 -150 Z M 20 -150 L 20 -86 L 180 -86 L 140 -150 Z" fill="#BFE6F7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={270} y={-50} width={36} height={22} rx={6} fill="#FFE36B" stroke={INK} strokeWidth={5} />
    {[-190, 190].map((wx) => <g key={wx}><circle cx={wx} cy={24} r={56} fill="#3A3A3A" stroke={INK} strokeWidth={8} /><circle cx={wx} cy={24} r={22} fill="#C9CED6" stroke={INK} strokeWidth={5} /></g>)}
  </g>
);
const Barbell: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-80} width={660} height={20} rx={8} fill="#C9CED6" stroke={INK} strokeWidth={6} />
    {[-1, 1].map((sd) => <g key={sd}>{[0, 1, 2].map((i) => <rect key={i} x={sd > 0 ? 200 + i * 34 : -232 - i * 34} y={-70 - 70 + i * 0 - 10} width={32} height={160} rx={8} fill={['#2F3640', '#E2453C', '#3FA7D6'][i]} stroke={INK} strokeWidth={6} transform={`translate(0 ${-0})`} />)}</g>)}
  </g>
);
/** X-ray circle of his spine; crack 0..1 */
const Spine: React.FC<{t: number; s: number; crack: number; left?: number; top?: number; size?: number}> = ({t, s, crack, left = 540, top = 700, size = 560}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, width: size, height: size, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={size} height={size} viewBox="-280 -280 560 560">
      <circle r={264} fill={XNAVY} stroke={INK} strokeWidth={14} />
      {Array.from({length: 7}, (_, i) => { const y = -210 + i * 62, sh = crack > 0 && i === 4 ? 6 * Math.sin(t * 40) * crack : 0;
        return <g key={i} transform={`translate(${sh} ${y})`}>
          <rect x={-56} y={-22} width={112} height={44} rx={14} fill={XBONE} stroke="#FFFFFF" strokeWidth={4} />
          <path d="M -56 0 L -90 -10 M 56 0 L 90 -10" stroke={XBONE} strokeWidth={12} strokeLinecap="round" />
          <rect x={-46} y={24} width={92} height={14} rx={6} fill="#8FA0D8" />
        </g>; })}
      {crack > 0 ? <path d="M -60 38 L -20 52 L 0 36 L 24 58 L 60 44" stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} /> : null}
      <text x={0} y={-240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">X-RAY</text>
    </svg>
  </div>
) : null;
const Card: React.FC<{t: number; at: number; until: number; top: string; big: string; color?: string; y?: number}> = ({t, at, until, top, big, color = GOLD, y = 620}) => {
  const s = popIn(t, at, 0.25) * inS(t, at, until);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: color, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '12px 44px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`}}>
    <div style={{fontSize: 50, color: INK}}>{top}</div>
    <div style={{fontSize: 130, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{big}</div>
  </div>;
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; car?: {x: number; y: number; a: number}};
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'smug', look: [0.4, 0], hA: [-58, 50], hB: [58, 50], fA: [-30, 70], fB: [30, 70], ...extra});
/** frame 0 / F: overhead presses, easy */
const pressState = (tau0: number): ST => {
  const tau = hold0(tau0);
  const p = 0.5 - 0.5 * Math.cos((2 * Math.PI * (tau + PRESS * 0.5)) / PRESS);  // 1 = arms straight at tau 0
  const handY = -200 - 110 * p;
  return {him: base({mood: 'smug', look: [0.3, -0.6], hA: [-80, handY], hB: [80, handY], fA: [-44, 70], fB: [44, 70], sq: 0.06 * (1 - p)}),
    car: {x: 0, y: -84 + handY - 20, a: 3 * Math.sin(tau * 2.1)}};
};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return pressState(t);
  if (sh === 'B') return {him: base({mood: 'focus', look: [0, 0.4], hA: [-60, 30], hB: [60, 30]})};
  if (sh === 'C') return {him: base({x: -190, mood: t > T.kg ? 'pop' : 'grin', look: [1, 0.3]})};
  if (sh === 'D') return {him: base({x: 60, mood: 'worry', look: [0.6, -0.2], hB: [90, -60]})};
  if (sh === 'E') { const strain = seg(t, CUT_E + 0.2, T.spine), tr = Math.sin(t * 40) * strain;
    return {him: base({x: -360, rot: 22, mood: t > T.crack ? 'oof' : 'hold', puff: t > T.crack ? 0 : strain, look: [1, 0], hA: [150, 30 + 3 * tr], hB: [170, 20 - 3 * tr], fA: [-60, 70], fB: [10, 70], sq: 0.04 * tr}),
      car: {x: 40, y: -80, a: 0}}; }
  return pressState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.8, CUT_B);
    const k = Math.exp(lerp(Math.log(1.5), Math.log(1.35), u)); return {x: 0, y: lerp(-300, -290, u), z: 1000 - 1000 / k}; }
  return camAt([
    {t: CUT_B, x: 140, y: -230, k: 2.0}, {t: CUT_C - 0.001, x: 140, y: -230, k: 2.15},
    {t: CUT_C, x: 0, y: -250, k: 1.2}, {t: CUT_D - 0.001, x: 0, y: -250, k: 1.25},
    {t: CUT_D, x: 0, y: -260, k: 1.1}, {t: CUT_E - 0.001, x: 0, y: -260, k: 1.15},
    {t: CUT_E, x: -150, y: -200, k: 1.5}, {t: CUT_F - 0.001, x: -150, y: -200, k: 1.6},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const StrongScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const S = stateAt(t);
  const g = S.him;
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.crack, 14, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const sk = {
    easy: popIn(t, T.head, 0.22) * inS(t, T.head, CUT_B),
    normal: popIn(t, T.super, 0.22) * inS(t, T.super, CUT_C),
    xray: popIn(t, CUT_B + 0.05, 0.25) * inS(t, CUT_B, CUT_C),
    x3: popIn(t, T.three, 0.22) * inS(t, T.three, CUT_E),
    crack: popIn(t, T.crack, 0.2) * inS(t, T.crack, CUT_F),
    spineE: popIn(t, T.spine - 0.15, 0.25) * inS(t, T.spine - 0.15, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><W>
        <rect x={-4000} y={-4000} width={8000} height={4000} fill={SKY} />
        {[-1700, -1000, 700, 1300].map((x, i) => <rect key={i} x={x} y={-800 - 160 * (i % 2)} width={460} height={800 + 160 * (i % 2)} fill="#EAD9BF" stroke={INK} strokeWidth={8} />)}
        <rect x={-4000} y={0} width={8000} height={2000} fill={ROAD} stroke={INK} strokeWidth={8} />
        {sh === 'A' || sh === 'F' ? <path d="M -40 70 L -90 130 L -60 170 L -130 230 M 40 70 L 100 120 L 80 170 L 150 220 M 0 75 L 10 140" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        {sh === 'C' ? <Barbell x={170} y={0} s={0.8} /> : null}
        {sh === 'D' ? <g><Car x={-250} y={-45} s={0.6} />{[0, 1, 2].map((i) => <Barbell key={i} x={340} y={-i * 140} s={0.45} />)}</g> : null}
      </W></Layer>
      <Layer cam={cam} z={1000}>
        <Guy t={tau} g={g} />
        {S.car ? <W><Car x={S.car.x} y={S.car.y} a={S.car.a} /></W> : null}
      </Layer>
      {thumb ? null : <>
        {sh === 'A' ? <BigWord text="EASY" top={1500} s={sk.easy} color={GOLD} size={150} rot={-6} /> : null}
        {sh === 'B' ? <><Spine t={t} s={sk.xray} crack={0} left={790} top={560} size={440} /><BigWord text="NOT SUPER" top={1150} s={sk.normal} color={RED} size={120} rot={-5} /></> : null}
        {sh === 'C' ? <Card t={t} at={T.deadlift} until={CUT_D} top="DEADLIFT RECORD" big={t >= T.kg ? '501 KG' : '?'} /> : null}
        {sh === 'D' ? <><Card t={t} at={T.small - 0.1} until={CUT_E} top="SMALL CAR" big="1,500 KG" color="#FFFFFF" y={560} /><BigWord text="x3" left={830} top={1250} s={sk.x3} color={GOLD} size={170} rot={-8} /></> : null}
        {sh === 'E' ? <><Spine t={t} s={sk.spineE} crack={seg(t, T.crack - 0.05, T.crack + 0.1)} left={760} top={560} size={460} /><BigWord text="CRACK" top={1500} s={sk.crack} color={RED} size={150} rot={-6} /></> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? tau : t} text="what if you had super strength??" handle="@mighty_doodle" likes="5.4K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_E + 0.1} until={TLAST - 0.55} text="What would you lift first?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const strongCues = (): Cue[] => {
  const reps: Cue[] = [];
  for (let k = 1; k * PRESS < CUT_B; k++) reps.push({f: 'clack.wav', at: k * PRESS, db: -18});
  const cues: Cue[] = [
    // A (frame 0): the press clang + the pavement cracking
    {f: 'clack.wav', at: 0, db: -6}, {f: 'crack.wav', at: 0.02, db: -12}, ...reps, {f: 'tada.wav', at: T.head, db: -22, to: 0.9},
    // B: x-ray
    {f: 'scanner.wav', at: CUT_B + 0.05, db: -16}, {f: 'wrong.wav', at: T.super, db: -18},
    // C: the record
    {f: 'drumroll.wav', at: T.deadlift, db: -22, to: T.kg - T.deadlift}, {f: 'ding.mp3', at: T.kg, db: -16},
    // D: x3
    {f: 'pop.wav', at: T.small, db: -16}, {f: 'boing.wav', at: T.three, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: strain, crack
    {f: 'strain.mp3', at: CUT_E + 0.2, db: -14, to: T.crack - CUT_E}, {f: 'crack.wav', at: T.crack, db: -6}, {f: 'crowd_gasp.wav', at: T.crack + 0.15, db: -20, to: 0.9},
    // F: back to pressing (frame 0's clang is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -22}, {f: 'shimmer.wav', at: T.super2, db: -18},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const StrongFx: React.FC = () => <SoundLayer cues={strongCues()} />;
export const StrongVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<StrongScene t={0} uid="s" />}>
        <StrongScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="strength/vo/tight.mp3" voiceAt={0.1} cues={strongCues()} />
    </AbsoluteFill>
  );
};
export const StrongWide: React.FC = () => <WideFit.Provider value={0.72}><StrongVideo /></WideFit.Provider>;
