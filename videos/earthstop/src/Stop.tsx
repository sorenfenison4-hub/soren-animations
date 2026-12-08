// "What if Earth stopped spinning for one second?" - wider "What if...?" niche test #9 (research/2026-12-08-findings.md). All in code.
// Frame 0: he clings to a lamppost, his body blown out flat like a flag, leaves and a cow whipping past (WHOOSH).
// 3.6 a globe panel: the spin arrows stop, a dot (him) keeps flying east off the equator. 6.1 he flies through the sky, a
// speed counter rolls to 1,670 KM/H and he overtakes a passenger jet. 10.9 the air, a wave and a house fly with him (AIR /
// OCEANS / HOUSES). 14.3 back on the lamppost = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.08), word times in src/data/words.json. Last word ends 15.93 s.
export const DURATION = 972 / FPS;    // 16.20 s: the frame before the last (970) is on boil wobble 0, like frame 0
export const TLAST = (972 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  second: wt(6), stop: wt(9), equator: wt(12), flying: wt(15), east: wt(16), sixteen: wt(18), seventy: wt(21), hour: wt(24),
  faster: wt(26), jet: wt(30), air: wt(35), oceans: wt(37), house: wt(40), so: wt(41), tight: wt(45),
  cta: 8.7,
};
const CUT_B = 3.6, CUT_C = 6.1, CUT_D = 10.9, CUT_F = 14.3;
type Shot = 'A' | 'B' | 'C' | 'D' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SKY = '#CFE8F7', GRASS = '#9CCB7A', COW = '#FFFFFF';
const POLE_X = -170, HIP = {x: 140, y: -520};

// ====================================================================================================================
// pieces
// ====================================================================================================================
const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <path transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} d="M -90 20 Q -100 -20 -60 -26 Q -50 -60 -10 -56 Q 20 -80 50 -50 Q 96 -50 92 -6 Q 104 20 70 24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
);
/** wind streaks + leaves streaming right; tau-driven so they loop with frame 0 */
const Wind: React.FC<{tau: number; n?: number; y0?: number; h?: number}> = ({tau, n = 16, y0 = -1100, h = 1100}) => (
  <g>
    {Array.from({length: n}, (_, i) => { const x = ((tau * 2600 + i * 330 * (1 + rnd(i))) % 2600) - 1300, y = y0 + h * rnd(i * 7 + 3);
      return <path key={i} d={`M ${x} ${y} h ${160 + 120 * rnd(i)}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.85} />; })}
    {Array.from({length: 7}, (_, i) => { const x = ((tau * 1900 + i * 420) % 2600) - 1300, y = y0 + h * rnd(i * 13 + 5);
      return <path key={'l' + i} transform={`translate(${x} ${y}) rotate(${tau * 900 + i * 50})`} d="M -22 0 Q 0 -16 22 0 Q 0 16 -22 0 Z" fill="#7DBB55" stroke={INK} strokeWidth={4} />; })}
  </g>
);
/** a cow tumbling past (frame 0 gag) */
const Cow: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(0.8)`}>
    {[-50, 50].map((dx) => <path key={dx} d={`M ${dx} 30 v 60`} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
    <ellipse rx={110} ry={62} fill={COW} stroke={INK} strokeWidth={7} />
    <path d="M -30 -40 Q 0 -10 -20 30 Q -60 20 -60 -20 Z" fill={INK} />
    <circle cx={-120} cy={-30} r={44} fill={COW} stroke={INK} strokeWidth={7} />
    <ellipse cx={-150} cy={-14} rx={24} ry={18} fill="#F5B6C1" stroke={INK} strokeWidth={5} />
    <circle cx={-118} cy={-44} r={8} fill={INK} /><path d="M -100 -70 l 14 -20 M -138 -70 l -10 -20" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);
const Jet: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    <path d="M -60 -10 L 40 -110 L 90 -110 L 40 -10 Z" fill="#DDE3EA" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -300 -30 Q -300 -70 -240 -70 L 260 -70 Q 330 -60 340 -20 Q 330 20 260 20 L -240 20 Q -300 20 -300 -30 Z" fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <path d="M -290 -60 L -330 -150 L -260 -150 L -220 -66 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 9}, (_, i) => <circle key={i} cx={-180 + 46 * i} cy={-36} r={10} fill="#9BD7F5" stroke={INK} strokeWidth={3} />)}
    <path d="M -40 0 L 40 90 L 90 90 L 40 0 Z" fill="#DDE3EA" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
const House: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`}>
    <rect x={-120} y={-100} width={240} height={200} fill="#F6D7A7" stroke={INK} strokeWidth={8} />
    <path d="M -150 -100 L 0 -220 L 150 -100 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-30} y={20} width={60} height={80} fill="#9B6B43" stroke={INK} strokeWidth={6} />
    <rect x={-95} y={-60} width={50} height={50} fill="#9BD7F5" stroke={INK} strokeWidth={6} /><rect x={45} y={-60} width={50} height={50} fill="#9BD7F5" stroke={INK} strokeWidth={6} />
  </g>
);
const Wave: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    <path d="M -500 200 L -500 -60 Q -300 -340 -40 -300 Q 120 -270 110 -150 Q 30 -210 -40 -150 Q -90 -100 -40 -40 Q 100 40 300 0 L 300 200 Z" fill="#4FA3E3" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -380 -120 Q -250 -270 -60 -270" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);
/** B: the globe panel - spin arrows stop, the dot keeps going east */
const Globe: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t, CUT_B + 0.02, 0.25);
  const spin = t < T.stop ? t * 2.4 : T.stop * 2.4;
  const fly = seg(t, T.equator - 0.1, CUT_C);
  return <div style={{position: 'absolute', left: 540, top: 900, width: 860, height: 860, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={860} height={860} viewBox="-430 -430 860 860">
      <circle r={300} fill="#4FA3E3" stroke={INK} strokeWidth={12} />
      <g transform={`translate(${(((spin * 120) % 600) + 600) % 600 - 300} 0)`}>
        {[-600, 0].map((dx) => <path key={dx} transform={`translate(${dx} 0)`} d="M -120 -160 Q -40 -220 40 -150 Q 80 -60 0 -20 Q -80 20 -140 -60 Z M 60 40 Q 160 20 200 90 Q 150 190 60 160 Z" fill="#7BC86C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
      </g>
      <circle r={300} fill="none" stroke={INK} strokeWidth={12} />
      <path d="M -300 0 Q 0 60 300 0" stroke={GOLD} strokeWidth={8} fill="none" strokeDasharray="20 14" />
      {/* spin arrow (frozen + crossed after "stop") */}
      <path d="M -220 -300 Q 0 -400 220 -300" stroke={t < T.stop ? INK : '#9AA3AF'} strokeWidth={12} fill="none" />
      <path d="M 200 -330 L 232 -296 L 186 -280" stroke={t < T.stop ? INK : '#9AA3AF'} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {t > T.stop ? <text x={0} y={-330} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={RED} stroke={INK} strokeWidth={6} paintOrder="stroke">STOP</text> : null}
      {/* him: a dot on the equator that keeps flying east */}
      <g transform={`translate(${lerp(0, 420, fly * fly)} ${30 - 60 * fly})`}>
        {fly > 0.02 ? <path d={`M ${-140 * fly} 0 h ${120 * fly}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" /> : null}
        <circle r={26} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
        <text x={0} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF" stroke={INK} strokeWidth={5} paintOrder="stroke">YOU</text>
      </g>
    </svg>
  </div>;
};
const SpeedCard: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t, T.sixteen - 0.1, 0.25) * inS(t, T.sixteen - 0.1, CUT_D);
  if (s < 0.01) return null;
  const v = Math.round(1670 * seg(t, T.sixteen, T.seventy + 0.3) / 10) * 10;
  return <div style={{position: 'absolute', left: 540, top: 600, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`, background: '#FFFFFF', border: `8px solid ${INK}`,
    borderRadius: 26, padding: '10px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`}}>
    <div style={{fontSize: 120, color: v >= 1670 ? RED : INK, lineHeight: 1.05}}>{v.toLocaleString('en-US')}</div>
    <div style={{fontSize: 52, color: INK}}>KM / H</div>
  </div>;
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'shock', look: [0.4, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
/** frame 0 / F: clinging to the lamppost, body blown flat (head at the pole) */
const flagState = (tau0: number): GS => {
  const tau = hold0(tau0);
  const f = Math.sin(tau * 13), f2 = Math.sin(tau * 9 + 1);
  return base({x: HIP.x, y: HIP.y + 14 * f2, rot: -90 + 7 * f, mood: 'shock', look: [-0.6, -0.3], hA: [-14, -306], hB: [14, -306],
    fA: [-34 + 16 * f, 74], fB: [34 - 16 * f2, 70], tilt: 6 * f2});
};
/** C / D: flying flat east, scared */
const flyState = (t: number, x: number): GS => {
  const f = Math.sin(t * 11);
  return base({x, y: -84, rot: 80 + 5 * f, mood: 'shock', look: [0.8, 0], hA: [40, -220 + 20 * f], hB: [-40, -220 - 20 * f], fA: [-30, 74], fB: [30 + 12 * f, 72], tilt: -10});
};
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return flagState(t);
  if (sh === 'B') return base();
  if (sh === 'C') return flyState(t, 0);
  if (sh === 'D') return flyState(t, 0);
  return flagState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.8, CUT_B);
    const k = Math.exp(lerp(Math.log(2.0), Math.log(1.6), u)); return {x: lerp(40, 20, u), y: lerp(-560, -520, u), z: 1000 - 1000 / k}; }
  return camAt([
    {t: CUT_C, x: 0, y: -180, k: 2.0}, {t: CUT_D - 0.001, x: 0, y: -180, k: 2.0},
    {t: CUT_D, x: 100, y: -180, k: 1.2}, {t: CUT_F - 0.001, x: 100, y: -180, k: 1.25},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const EarthScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c = camFor(t);
  const cam = {x: c.x, y: c.y, z: c.z};
  const flat = sh === 'A' || sh === 'F';
  const sk = {
    stop: popIn(t, CUT_B + 0.1, 0.22) * inS(t, CUT_B + 0.1, CUT_C),
    jet: popIn(t, T.faster, 0.22) * inS(t, T.faster, CUT_D),
    air: popIn(t, T.air, 0.2) * inS(t, T.air, T.oceans),
    oceans: popIn(t, T.oceans, 0.2) * inS(t, T.oceans, T.house),
    house: popIn(t, T.house, 0.2) * inS(t, T.house, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  // C: the jet slides backwards past him; D: wave + house fly in from the left
  const jetX = lerp(700, -900, seg(t, CUT_C + 0.3, T.jet + 0.3));
  const cowU = (((tau + 1.6) % 3.2) + 3.2) % 3.2 / 3.2;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><W>
        <rect x={-4000} y={-4000} width={8000} height={8000} fill={SKY} />
        {flat ? <g>
          {[[-500, -1000], [420, -900], [700, -300]].map(([x, y], i) => <Cloud key={i} x={x + ((tau * 600 + i * 400) % 1800) - 600} y={y} s={1.1} />)}
          <rect x={-4000} y={0} width={8000} height={2000} fill={GRASS} stroke={INK} strokeWidth={8} />
          <rect x={POLE_X - 16} y={-760} width={32} height={760} fill="#7D8794" stroke={INK} strokeWidth={7} />
          <path d={`M ${POLE_X} -760 q 0 -60 70 -60 h 40`} stroke={INK} strokeWidth={14} fill="none" />
          <path d={`M ${POLE_X + 90} -836 h 60 l -10 40 h -40 Z`} fill="#FFE36B" stroke={INK} strokeWidth={6} />
        </g> : null}
        {sh === 'C' || sh === 'D' ? Array.from({length: 8}, (_, i) => <Cloud key={i} x={((-t * 1500 + i * 400) % 3200 + 3200) % 3200 - 1600} y={-700 + 900 * rnd(i * 3)} s={0.9 + 0.5 * rnd(i)} />) : null}
        {sh === 'C' ? <Jet x={jetX} y={180} /> : null}
        {sh === 'D' ? <><Wave x={lerp(-1600, 60, seg(t, T.oceans - 0.4, T.oceans + 0.3))} y={330} />
          <House x={lerp(-1400, 260, seg(t, T.house - 0.5, T.house + 0.2))} y={-330} a={-20 + 30 * seg(t, T.house - 0.5, CUT_F)} /></> : null}
      </W></Layer>
      <Layer cam={cam} z={1000}>
        <Guy t={tau} g={g} />
        {flat ? <W><Cow x={lerp(-1100, 1200, cowU)} y={-280 + 100 * Math.sin(cowU * 6)} a={cowU * 700} /></W> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>{flat ? <Wind tau={tau} /> : sh === 'C' || sh === 'D' ? <Wind tau={t * 1.6} n={22} y0={-700} h={900} /> : null}</W>
      </Layer>
      {sh === 'B' ? <AbsoluteFill style={{background: '#1E2448'}}>
        {Array.from({length: 40}, (_, i) => <div key={i} style={{position: 'absolute', left: 1080 * rnd(i * 3), top: 1920 * rnd(i * 5 + 1), width: 8, height: 8, borderRadius: 4, background: '#FFFFFF'}} />)}
        <Globe t={t} />
      </AbsoluteFill> : null}
      {thumb ? null : <>
        {sh === 'B' ? <BigWord text="YOU DON'T STOP" top={1500} s={sk.stop} color={GOLD} size={100} rot={-5} /> : null}
        {sh === 'C' ? <><SpeedCard t={t} /><BigWord text="FASTER THAN A JET" top={1450} s={sk.jet} color={GOLD} size={90} rot={-5} /></> : null}
        {sh === 'D' ? <><BigWord text="THE AIR" top={600} s={sk.air} color="#FFFFFF" size={120} rot={-5} />
          <BigWord text="THE OCEANS" top={600} s={sk.oceans} color="#4FA3E3" size={120} rot={-5} />
          <BigWord text="EVERY HOUSE" top={600} s={sk.house} color={RED} size={120} rot={-5} /></> : null}
        {flat ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? tau : t} text="what if earth stopped spinning for 1 second??" handle="@dizzy_doodle" likes="6.2K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={CUT_D + 0.1} until={TLAST - 0.55} text="Where would you land?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const earthCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): a gust + the cow
    {f: 'whoosh.wav', at: 0, db: -6}, {f: 'wind.wav', at: 0, db: -14, to: CUT_B}, {f: 'cow_moo.wav', at: 0.6, db: -18}, {f: 'creak.wav', at: 1.2, db: -20},
    // B: the globe stops
    {f: 'whoosh_slow.wav', at: CUT_B, db: -20}, {f: 'record_scratch.wav', at: T.stop, db: -12}, {f: 'flyby.wav', at: T.equator, db: -16},
    // C: flying, the counter, the jet
    {f: 'wind.wav', at: CUT_C, db: -18, to: CUT_F - CUT_C}, {f: 'slide_up.wav', at: T.sixteen, db: -18}, {f: 'ding.mp3', at: T.seventy + 0.3, db: -16},
    {f: 'jet.wav', at: CUT_C + 0.5, db: -16, to: T.jet + 0.5 - CUT_C}, {f: 'crowd_ooh.wav', at: T.jet, db: -24, to: 0.9},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: air, oceans, houses
    {f: 'whisper_whoosh.wav', at: T.air, db: -14}, {f: 'waves.wav', at: T.oceans - 0.3, db: -12, to: 1.4}, {f: 'creak.wav', at: T.house - 0.3, db: -16}, {f: 'crowd_gasp.wav', at: T.house + 0.2, db: -22, to: 0.9},
    // F: back on the lamppost (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -22}, {f: 'creak.wav', at: CUT_F + 0.3, db: -20},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const EarthFx: React.FC = () => <SoundLayer cues={earthCues()} />;
export const EarthVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<EarthScene t={0} uid="s" />}>
        <EarthScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="earthstop/vo/tight.mp3" voiceAt={0.1} cues={earthCues()} />
    </AbsoluteFill>
  );
};
export const EarthWide: React.FC = () => <WideFit.Provider value={0.72}><EarthVideo /></WideFit.Provider>;
