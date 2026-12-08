// "What if you fell out of a plane without a parachute?" - wider "What if...?" niche test #16 (research/2026-12-08-findings.md).
// Frame 0: he is already falling, flailing, clouds and speed lines rushing up, the plane shrinking above (WIND). 2.3 a speed dial and
// a 0-12 s timer: the needle climbs, then stops (MAX SPEED). 5.3 the air pushes up on him: 200 KM/H. 8.1 1 KM vs 10 KM: SAME speed.
// 10.5 1972: a piece of a plane's tail falls 10 km with a little figure in it: LIVED. 16.75 back to his fall = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 (leading silence trimmed) at 0.1 s, tempo 1.1, word times in src/data/words.json. Last word ends 17.26 s.
export const DURATION = 1044 / FPS;   // 17.40 s: the frame before the last (1042) is on boil wobble 0, like frame 0
export const TLAST = (1044 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  after: wt(9), twelve: wt(11), stop: wt(14), air: wt(18), two: wt(23), hour: wt(27), one: wt(32), ten: wt(35), y1972: wt(37),
  flight: wt(39), fell: wt(41), ten2: wt(43), stuck: wt(45), piece: wt(48), and: wt(52), lived: wt(53), cta: 9.6,
};
const CUT_B = 2.3, CUT_C = 5.3, CUT_D = 8.1, CUT_E = 10.5, CUT_F = 16.75;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;

const SKY_TOP = '#7FC4EC', SKY_BOT = '#CFEAF8', PLANE = '#E9EEF3';

// ====================================================================================================================
// props
// ====================================================================================================================
const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    {[[-80, 10, 60], [0, -20, 80], [80, 10, 60]].map(([cx, cy, r], i) => <circle key={'o' + i} cx={cx} cy={cy} r={r + 7} fill={INK} />)}
    {[[-80, 10, 60], [0, -20, 80], [80, 10, 60]].map(([cx, cy, r], i) => <circle key={'f' + i} cx={cx} cy={cy} r={r} fill="#FFFFFF" />)}
  </g>
);
/** clouds + speed lines scrolling up past the camera; v = world px per second */
const Rush: React.FC<{tau: number; v: number; cx: number; cy: number}> = ({tau, v, cx, cy}) => <g>
  {Array.from({length: 7}, (_, i) => { const y = cy - 1400 + mod(rnd(i + 1) * 2800 - v * tau, 2800); return <Cloud key={'c' + i} x={cx - 700 + rnd(i + 5) * 1400} y={y} s={0.7 + rnd(i + 9) * 0.8} />; })}
  {Array.from({length: 14}, (_, i) => { const y = cy - 1200 + mod(rnd(i + 30) * 2400 - v * 1.6 * tau, 2400); const x = cx - 600 + rnd(i + 40) * 1200;
    return Math.abs(x - cx) < 140 ? null : <path key={'l' + i} d={`M ${x} ${y} L ${x} ${y + 160}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.85} />; })}
</g>;
const Plane: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -180 0 Q -180 -30 -140 -34 L 150 -34 Q 200 -30 210 0 Q 200 30 150 30 L -140 30 Q -180 26 -180 0 Z" fill={PLANE} stroke={INK} strokeWidth={10} />
    <path d="M -20 -30 L -90 -130 L -40 -130 L 60 -30 Z M -20 30 L -90 130 L -40 130 L 60 30 Z M -150 -30 L -190 -100 L -160 -100 L -120 -30 Z" fill={PLANE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {[-100, -60, -20, 20, 60, 100].map((wx) => <circle key={wx} cx={wx} cy={-8} r={9} fill="#9FD2EE" stroke={INK} strokeWidth={4} />)}
  </g>
);
/** the broken tail piece with a little figure inside (world) */
const TailPiece: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d="M -160 -70 L 120 -70 L 200 -230 L 250 -230 L 230 -70 L 240 70 L -160 70 L -140 30 L -170 0 L -140 -30 Z" fill={PLANE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <circle cx={-20} cy={0} r={34} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    <circle cx={-30} cy={-6} r={5} fill={INK} /><circle cx={-10} cy={-6} r={5} fill={INK} /><ellipse cx={-20} cy={14} rx={7} ry={9} fill={INK} />
    <path d="M -160 -70 L -140 -30 L -170 0 L -140 30 L -160 70" stroke={INK} strokeWidth={10} fill="none" />
  </g>
);
const Card: React.FC<{t: number; at: number; until: number; top: string; big: string; color?: string; y?: number; x?: number; fs?: number}> = ({t, at, until, top, big, color = GOLD, y = 560, x = 540, fs = 120}) => {
  const s = popIn(t, at, 0.25) * inS(t, at, until);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: color, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '10px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 46, color: INK}}>{top}</div>
    <div style={{fontSize: fs, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{big}</div>
  </div>;
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** speed dial + seconds timer (screen space) */
const Dial: React.FC<{t: number; s: number; left?: number; top?: number}> = ({t, s, left = 500, top = 1380}) => {
  if (s < 0.01) return null;
  const u = seg(t, T.after, T.stop), v = 1 - Math.pow(1 - u, 2.2), kmh = Math.round(200 * v), secs = Math.round(12 * u);
  const a = -120 + 240 * v;
  return <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={460} height={400} viewBox="-230 -230 460 400">
      <circle r={210} fill="#FFFFFF" stroke={INK} strokeWidth={12} />
      <path d={`M ${210 * Math.sin(Math.PI * 2 / 3) * 0.86} ${-210 * Math.cos(Math.PI * 2 / 3) * 0.86} A 180 180 0 0 0 ${-210 * Math.sin(Math.PI * 2 / 3) * 0.86} ${-210 * Math.cos(Math.PI * 2 / 3) * 0.86}`} stroke={RED} strokeWidth={0} fill="none" />
      {Array.from({length: 11}, (_, i) => { const r = ((-120 + i * 24) * Math.PI) / 180; return <path key={i} d={`M ${170 * Math.sin(r)} ${-170 * Math.cos(r)} L ${195 * Math.sin(r)} ${-195 * Math.cos(r)}`} stroke={INK} strokeWidth={8} />; })}
      <g transform={`rotate(${a})`}><path d="M -10 20 L 0 -170 L 10 20 Z" fill={RED} stroke={INK} strokeWidth={5} /></g>
      <circle r={22} fill={INK} />
      <text x={0} y={110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={INK}>{kmh} KM/H</text>
    </svg>
    <div style={{position: 'absolute', left: 380, top: 20, background: GOLD, border: `7px solid ${INK}`, borderRadius: 18, padding: '4px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 60, color: INK, transform: 'rotate(6deg)'}}>{secs} S</div>
  </div>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
const fallGuy = (tau: number, x = 0, mood: GS['mood'] = 'shock'): GS => ({...G0, x, y: -84, mood, look: [0, -0.6], tilt: 6 * Math.sin(tau * 3.1),
  hA: [-130 + 14 * Math.sin(tau * 13), -170 + 22 * Math.sin(tau * 11)], hB: [130 + 14 * Math.sin(tau * 12 + 1), -170 + 22 * Math.sin(tau * 10 + 2)],
  fA: [-50 + 16 * Math.sin(tau * 9), 60 + 12 * Math.sin(tau * 14)], fB: [50 + 16 * Math.sin(tau * 9 + 2), 60 + 12 * Math.sin(tau * 13 + 1)], wig: 1, sq: 0.05 * Math.sin(tau * 25)});
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'B') return fallGuy(hold0(t), 0, sh === 'B' && t > T.stop ? 'worry' : 'shock');
  if (sh === 'C') return fallGuy(t, 0, 'worry');
  if (sh === 'D') return fallGuy(t, 0, 'oof');
  if (sh === 'E') return fallGuy(t, 0, 'shock');
  return fallGuy(hold0(t - TLAST));
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.0, CUT_B);
    const k = Math.exp(lerp(Math.log(2.0), Math.log(1.75), u)); return {x: 0, y: lerp(-230, -220, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -330, k: 1.35}, {t: CUT_C - 0.001, x: 0, y: -330, k: 1.35},
    {t: CUT_C, x: 0, y: -160, k: 1.25}, {t: CUT_D - 0.001, x: 0, y: -160, k: 1.3},
    {t: CUT_D, x: 0, y: -160, k: 1.0}, {t: CUT_E - 0.001, x: 0, y: -160, k: 1.0},
    {t: CUT_E, x: 0, y: -160, k: 1.3}, {t: CUT_F - 0.001, x: 0, y: -160, k: 1.3},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const FallScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' || sh === 'B' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, 3 + hit(t, T.stop, 6, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const tailA = sh === 'E' ? 20 * Math.sin(t * 1.3) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: `linear-gradient(${SKY_TOP}, ${SKY_BOT})`}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><W>
        <Rush tau={tau} v={sh === 'B' ? lerp(300, 1300, seg(t, T.after, T.stop)) : 1300} cx={0} cy={-200} />
        {sh === 'A' || sh === 'F' ? <Plane x={180} y={-760 - 160 * (tau + 2)} s={Math.max(0.15, 0.55 - 0.12 * (tau + 2))} /> : null}
        {sh === 'C' ? [-90, 0, 90].map((x, i) => { const y = 120 + mod(-t * 500 + i * 90, 240); return <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M 0 60 L 0 -40 M -30 -10 L 0 -46 L 30 -10" stroke={INK} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 0 60 L 0 -40 M -30 -10 L 0 -46 L 30 -10" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; }) : null}
        {sh === 'E' ? <TailPiece x={0} y={-160} a={tailA} /> : null}
      </W></Layer>
      {sh !== 'E' && sh !== 'D' ? <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer> : null}
      {sh === 'D' ? <Layer cam={cam} z={1000}><Guy t={t} g={{...g, x: -260, s: 0.7}} /><Guy t={t + 0.7} g={{...g, x: 260, s: 0.7}} /></Layer> : null}
      {thumb ? null : <>
        {sh === 'B' ? <><Dial t={t} s={popIn(t, CUT_B + 0.05, 0.3)} /><BigWord text="MAX SPEED" top={520} s={popIn(t, T.stop, 0.2)} color={RED} size={130} rot={-5} /></> : null}
        {sh === 'C' ? <><BigWord text="AIR PUSHES BACK" top={560} s={popIn(t, T.air, 0.22)} color="#FFFFFF" size={90} rot={-4} /><BigWord text="200 KM/H" top={1640} s={popIn(t, T.two, 0.22)} color={GOLD} size={150} rot={-5} /></> : null}
        {sh === 'D' ? <>
          <BigWord text="FROM 1 KM" left={290} top={560} s={popIn(t, T.one, 0.22)} color="#FFFFFF" size={70} rot={-4} />
          <BigWord text="FROM 10 KM" left={800} top={560} s={popIn(t, T.ten, 0.22)} color="#FFFFFF" size={70} rot={4} />
          <BigWord text="200 KM/H" left={290} top={1330} s={popIn(t, T.one + 0.1, 0.22)} color={GOLD} size={70} rot={-4} />
          <BigWord text="200 KM/H" left={800} top={1330} s={popIn(t, T.ten + 0.1, 0.22)} color={GOLD} size={70} rot={4} />
          <BigWord text="SAME" top={1640} s={popIn(t, T.ten + 0.3, 0.2)} color={RED} size={150} rot={-5} />
        </> : null}
        {sh === 'E' ? <>
          <Card t={t} at={T.y1972} until={T.fell} top="REAL STORY" big="1972" y={560} />
          <Card t={t} at={T.ten2} until={CUT_F} top="FELL" big="10,160 M" y={560} fs={110} color="#FFFFFF" />
          <BigWord text="INSIDE THE TAIL" top={1560} s={popIn(t, T.piece, 0.22) * (t < T.and ? 1 : 0)} color="#FFFFFF" size={90} rot={-4} />
          <BigWord text="LIVED" top={1560} s={popIn(t, T.and + 0.05, 0.2)} color="#3DBB61" size={170} rot={-6} />
        </> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you fell from a plane with no parachute??" handle="@skydive_doodle" likes="5.2K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={300} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="Would you ever skydive?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const fallCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the rushing wind
    {f: 'wind.wav', at: 0, db: -6, to: 0.7}, {f: 'wind.wav', at: 0.6, db: -24, to: DURATION - 0.6}, {f: 'whoosh.wav', at: 0.02, db: -10}, {f: 'jet.wav', at: 0.3, db: -24, to: 1.6},
    // B: the dial
    {f: 'heart_up.wav', at: T.after, db: -18}, {f: 'record_scratch.wav', at: T.stop, db: -14},
    // C: the air pushes back
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'ding.mp3', at: T.two, db: -16},
    // D: same speed
    {f: 'pop.wav', at: T.one, db: -16}, {f: 'pop.wav', at: T.ten, db: -16}, {f: 'correct.wav', at: T.ten + 0.3, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: 1972
    {f: 'page_flip.wav', at: T.y1972, db: -16}, {f: 'creak.wav', at: T.stuck, db: -18}, {f: 'crowd_cheer.wav', at: T.and + 0.1, db: -20, to: 1.0},
    // F: back to the fall (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const FallFx: React.FC = () => <SoundLayer cues={fallCues()} />;
export const FallVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<FallScene t={0} uid="s" />}>
        <FallScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="freefall/vo/tight.mp3" voiceAt={0.1} cues={fallCues()} />
    </AbsoluteFill>
  );
};
export const FallWide: React.FC = () => <WideFit.Provider value={0.72}><FallVideo /></WideFit.Provider>;
