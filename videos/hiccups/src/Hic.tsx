// "What if your hiccups never stopped?" - wider "What if...?" niche test #13 (research/2026-12-08-findings.md). All in code.
// Frame 0: a big HIC! jolts him off the ground (HIC sound). 3.0 the year counter 1922 -> 1990: 68 YEARS. 4.7 the farm: a real
// farmer in Iowa, the pig hiccups along. 7.7 the counter to 430,000,000 HICS, HIC stickers fill the screen. 11.0 married twice,
// eight kids - all hiccupping. 13.9 a sunrise in 1990: STOPPED. 16.9 ...HIC = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.1), word times in src/data/words.json. Last word ends 17.07 s.
export const DURATION = 1039 / FPS;   // 17.32 s: the frame before the last (1037) is on boil wobble 0, like frame 0
export const TLAST = (1039 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  sixty: wt(11), years: wt(12), farmer: wt(18), charles: wt(20), hiccupped: wt(23), four: wt(25), million: wt(29), times: wt(30),
  married: wt(34), twice: wt(35), eight: wt(38), kids: wt(39), then: wt(40), morning: wt(42), y1990: wt(44), stopped: wt(47), cta: 9.6,
};
const CUT_B = 3.0, CUT_C = 4.7, CUT_D = 7.7, CUT_E = 11.0, CUT_F = 13.9, CUT_G = 16.9;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const CUTS: [number, Shot][] = [[CUT_G, 'G'], [CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const P = 1.1;   // seconds between hiccups

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
/** hiccup jolt 0..1, peak at tau = 0, P, 2P ... */
const jolt = (tau: number) => Math.pow(0.5 + 0.5 * Math.cos((2 * Math.PI * tau) / P), 14);

const SKY = '#DDEFF8', GRASS = '#8CC665', PIG = '#F6A9B8';

// ====================================================================================================================
// props
// ====================================================================================================================
const HicBurst: React.FC<{x: number; y: number; s: number; rot?: number; size?: number}> = ({x, y, s, rot = -8, size = 120}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`}}>
    <svg width={size * 3.2} height={size * 2} viewBox="-160 -100 320 200" style={{position: 'absolute', left: -size * 1.6, top: -size}}>
      <path d={Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 70 : 100; return `${i ? 'L' : 'M'} ${(Math.cos(a) * r * 1.5).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(' ') + ' Z'}
        fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </svg>
    <div style={{position: 'relative', transform: 'translate(-50%,-50%)', fontFamily: FONT, fontWeight: 900, fontSize: size * 0.8, color: GOLD, WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>HIC!</div>
  </div>
) : null;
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
const Barn: React.FC = () => (
  <g transform="translate(-520 0)">
    <path d="M -230 0 L -230 -330 L 0 -480 L 230 -330 L 230 0 Z" fill="#C8463D" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -90 0 L -90 -190 L 90 -190 L 90 0 M -90 -190 L 90 0 M 90 -190 L -90 0" stroke="#FFFFFF" strokeWidth={12} fill="none" />
    <path d="M -90 0 L -90 -190 L 90 -190 L 90 0" stroke={INK} strokeWidth={6} fill="none" />
  </g>
);
const Pig: React.FC<{x: number; y: number; j: number}> = ({x, y, j}) => (
  <g transform={`translate(${x} ${y - 50 * j})`}>
    {[-50, -20, 30, 60].map((lx) => <rect key={lx} x={lx - 12} y={-30} width={24} height={34} rx={8} fill={PIG} stroke={INK} strokeWidth={6} />)}
    <ellipse cx={0} cy={-80} rx={110} ry={70} fill={PIG} stroke={INK} strokeWidth={8} />
    <circle cx={-100} cy={-110} r={56} fill={PIG} stroke={INK} strokeWidth={8} />
    <path d="M -130 -160 L -150 -200 L -110 -168 M -80 -162 L -70 -205 L -58 -160" fill={PIG} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={-146} cy={-100} rx={24} ry={18} fill="#F48DA3" stroke={INK} strokeWidth={6} />
    <circle cx={-152} cy={-100} r={4} fill={INK} /><circle cx={-140} cy={-100} r={4} fill={INK} />
    <ellipse cx={-110} cy={-124} rx={7} ry={j > 0.3 ? 12 : 8} fill={INK} /><ellipse cx={-82} cy={-124} rx={7} ry={j > 0.3 ? 12 : 8} fill={INK} />
    <path d="M 108 -90 q 24 -10 14 -30 q -10 -16 8 -22" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
const Kid: React.FC<{x: number; y: number; s: number; j: number}> = ({x, y, s, j}) => s > 0.01 ? (
  <g transform={`translate(${x} ${y - 40 * j}) scale(${s})`}>
    <rect x={-26} y={-10} width={52} height={70} rx={22} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-52} r={48} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
    <ellipse cx={-16} cy={-58} rx={6} ry={j > 0.3 ? 11 : 7} fill={INK} /><ellipse cx={16} cy={-58} rx={6} ry={j > 0.3 ? 11 : 7} fill={INK} />
    {j > 0.3 ? <ellipse cx={0} cy={-30} rx={9} ry={11} fill={INK} /> : <path d="M -14 -34 Q 0 -24 14 -34" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
  </g>
) : null;
const Ring: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => s > 0.01 ? (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={60} fill="none" stroke={INK} strokeWidth={30} /><circle r={60} fill="none" stroke={GOLD} strokeWidth={18} />
    <path d="M -24 -70 L 0 -110 L 24 -70 Z" fill="#BFE6F7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
const hicState = (tau0: number, x = 0): GS => {
  const tau = hold0(tau0), j = jolt(tau);
  return {...G0, x, y: -84 - 60 * j, mood: j > 0.25 ? 'pop' : 'worry', look: [0, j > 0.25 ? -0.5 : 0.2], tilt: 6 * j, sq: -0.25 * j,
    hA: [-70 - 50 * j, -10 - 90 * j], hB: [70 + 50 * j, -10 - 90 * j], fA: [-30 - 10 * j, 70 + 10 * j], fB: [30 + 10 * j, 70 + 10 * j]};
};
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'B') return hicState(t);
  if (sh === 'C') return hicState(t, 120);
  if (sh === 'D') return hicState(t, 0);
  if (sh === 'E') return {...hicState(t, 0), mood: jolt(t) > 0.25 ? 'pop' : 'happy'};
  if (sh === 'F') { const calm = t > T.stopped - 0.1;
    return {...G0, x: 0, y: -84, mood: t < T.morning ? 'sleep' : calm ? 'joy' : 'focus', look: [0, -0.3], hA: calm ? [-120, -160] : [-70, -10], hB: calm ? [120, -160] : [70, -10]}; }
  return hicState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') { const tau = sh === 'G' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.6, CUT_B);
    const k = Math.exp(lerp(Math.log(2.1), Math.log(1.8), u)); return {x: 0, y: lerp(-260, -250, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -280, k: 1.5}, {t: CUT_C - 0.001, x: 0, y: -280, k: 1.55},
    {t: CUT_C, x: -150, y: -280, k: 1.15}, {t: CUT_D - 0.001, x: -100, y: -280, k: 1.2},
    {t: CUT_D, x: 0, y: -260, k: 1.5}, {t: CUT_E - 0.001, x: 0, y: -260, k: 1.6},
    {t: CUT_E, x: 0, y: -240, k: 1.25}, {t: CUT_F - 0.001, x: 0, y: -240, k: 1.3},
    {t: CUT_F, x: 0, y: -320, k: 1.4}, {t: CUT_G - 0.001, x: 0, y: -270, k: 1.8},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const HicScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'G' ? hold0(t - TLAST) : sh === 'A' || sh === 'B' ? hold0(t) : t;
  const hicOn = sh !== 'F';
  const j = hicOn ? jolt(tau) : 0;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hicOn ? 8 * j : 0);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const head = headPt(g, [0, 0]);
  const hs = {x: 540 + (head[0] - cam.x) * c0.k, y: 960 + (head[1] - cam.y) * c0.k};
  const burstS = hicOn ? Math.min(1, j * 1.6) : 0;
  const sunUp = sh === 'F' ? seg(t, CUT_F, T.morning + 0.4) : 0;
  const count = Math.round(430e6 * seg(t, T.four, T.million + 0.3));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: sh === 'F' ? `linear-gradient(#FFD9A0, ${SKY})` : SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><W>
        {sh === 'F' ? <g transform={`translate(230 ${lerp(60, -520, sunUp)})`}><circle r={130} fill="#FFD43B" stroke={INK} strokeWidth={10} /></g> : null}
        <rect x={-4000} y={0} width={8000} height={3000} fill={GRASS} stroke={INK} strokeWidth={8} />
        {sh === 'C' ? <><Barn /><Pig x={-200} y={0} j={jolt(t)} /></> : null}
        {sh === 'E' ? <>{Array.from({length: 8}, (_, i) => <Kid key={i} x={(i < 4 ? -460 : 160) + (i % 4) * 100} y={0} s={popIn(t, T.eight + i * 0.06, 0.25)} j={jolt(t + i * 0.13)} />)}
          <Ring x={-140} y={-380} s={popIn(t, T.married, 0.25)} /><Ring x={140} y={-380} s={popIn(t, T.twice, 0.25)} /></> : null}
      </W></Layer>
      <Layer cam={cam} z={1000}>
        <Guy t={tau} g={g} />
      </Layer>
      {hicOn ? <HicBurst x={hs.x + 230} y={hs.y - 170} s={burstS} size={sh === 'A' || sh === 'G' || sh === 'B' ? 120 : 80} /> : null}
      {thumb ? null : <>
        {sh === 'B' ? <Card t={t} at={T.sixty - 0.1} until={CUT_C} top={`${Math.round(lerp(1922, 1990, seg(t, T.sixty, T.years + 0.3)))}`} big="68 YEARS" y={1450} /> : null}
        {sh === 'C' ? <Card t={t} at={T.farmer} until={CUT_D} top="A REAL FARMER" big="IOWA, USA" y={560} fs={100} color="#FFFFFF" /> : null}
        {sh === 'D' ? <>
          {Array.from({length: 14}, (_, i) => { const at = T.hiccupped + i * 0.16; return <HicBurst key={i} x={i % 2 ? 90 + rnd(i) * 220 : 770 + rnd(i) * 220} y={420 + rnd(i + 20) * 1150} s={popIn(t, at, 0.2) * 0.55} rot={-20 + rnd(i + 7) * 40} size={90} />; })}
          <Card t={t} at={T.four - 0.1} until={CUT_E} top="HICCUPS" big={count.toLocaleString('en-US')} y={560} fs={96} />
        </> : null}
        {sh === 'E' ? <><BigWord text="MARRIED x2" top={560} s={popIn(t, T.twice, 0.22)} color={GOLD} size={110} rot={-4} /><BigWord text="8 KIDS" top={1520} s={popIn(t, T.kids, 0.22)} color="#FFFFFF" size={130} rot={4} /></> : null}
        {sh === 'F' ? <><Card t={t} at={T.y1990 - 0.1} until={CUT_G} top="ONE MORNING" big="1990" y={560} />
          <BigWord text="STOPPED" top={1520} s={popIn(t, T.stopped, 0.2)} color="#3DBB61" size={150} rot={-5} /></> : null}
        {sh === 'A' || (sh === 'G' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'G' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'G' ? 0 : t} text="what if your hiccups never stopped??" handle="@hic_doodle" likes="3.9K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={300} />
        <CommentAsk t={t} at={CUT_E + 0.1} until={CUT_G - 0.2} text="What's your hiccup cure?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const hicCues = (): Cue[] => {
  const hics: Cue[] = [];
  for (let k = 1; k * P < CUT_F - 0.3; k++) hics.push({f: 'squeak.wav', at: k * P - 0.03, db: -12}, {f: 'boing.wav', at: k * P, db: -24});
  const cues: Cue[] = [
    // A (frame 0): the hiccup
    {f: 'squeak.wav', at: 0, db: -4}, {f: 'boing.wav', at: 0.02, db: -14}, ...hics,
    {f: 'page_flip.wav', at: T.sixty, db: -16}, {f: 'tick.wav', at: T.years, db: -16},
    {f: 'whoosh.wav', at: CUT_C, db: -20}, {f: 'pop.wav', at: T.farmer, db: -16},
    {f: 'drumroll.wav', at: T.four - 0.1, db: -22, to: T.million + 0.3 - T.four}, {f: 'ding.mp3', at: T.times, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    {f: 'shimmer.wav', at: T.married, db: -18}, {f: 'kids_laugh.wav', at: T.eight + 0.1, db: -22, to: 1.4},
    // F: the quiet morning
    {f: 'chirp.wav', at: CUT_F + 0.2, db: -22}, {f: 'tada.wav', at: T.stopped, db: -18, to: 0.8},
    // G: ...HIC (frame 0's squeak is the next loop's first sound)
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const HicFx: React.FC = () => <SoundLayer cues={hicCues()} />;
export const HicVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<HicScene t={0} uid="s" />}>
        <HicScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="hiccups/vo/tight.mp3" voiceAt={0.1} cues={hicCues()} />
    </AbsoluteFill>
  );
};
export const HicWide: React.FC = () => <WideFit.Provider value={0.72}><HicVideo /></WideFit.Provider>;
