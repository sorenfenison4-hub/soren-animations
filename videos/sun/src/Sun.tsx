// "What if you stared at the sun?" - wider "What if...?" niche test #19 (research/2026-12-08-findings.md).
// Frame 0: close on him staring straight up at a huge smug sun, a sunbeam pouring into his eye (WHOOSH + sizzle). 1.7 a red-hot dot
// burns in his pupil, a wisp of smoke: BURN, and he doesn't flinch (NO PAIN). 4.4 X-ray of the eye: the lens focuses the beam onto
// 1 TINY SPOT. 8.1 that spot is how you READ and see FACES. 10.7 PAIN NERVES 0. 12.75 later: his view with a dark BLIND SPOT right in
// the middle. 16.45 back to the stare = frame 0 ("So don't stare. Look away.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, ObjectFace, FACE0} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, XNAVY, XBONE, headPt, P2} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s, tempo 1.12, word times in src/data/words.json. Last word ends ~18.2 s.
export const DURATION = 1107 / FPS;   // 18.45 s
export const TLAST = (1107 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  burn: wt(7), eye: wt(12), feeling: wt(15), lens: wt(19), focuses: wt(20), tiny: wt(25), back: wt(29), read: wt(34), faces: wt(38),
  no: wt(43), pain: wt(44), later: wt(51), blind: wt(55), middle: wt(60), dont: wt(62), look: wt(64), cta: 9.0,
};
const CUT_B = 4.3, CUT_C = 8.05, CUT_D = 10.65, CUT_E = 12.7, CUT_F = 16.45;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;
const SKY = '#9FD8F5', SUN = '#FFD43B', SUN_DK = '#F5A623', GREEN = '#3DBB61';
const LOOK: P2 = [0.75, -0.7];

// ====================================================================================================================
// props
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Card: React.FC<{t: number; at: number; until: number; top: string; big: string; color?: string; y?: number; fs?: number}> = ({t, at, until, top, big, color = GOLD, y = 560, fs = 110}) => {
  const s = popIn(t, at, 0.25) * inS(t, at, until);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: color, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '10px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 46, color: INK}}>{top}</div>
    <div style={{fontSize: fs, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{big}</div>
  </div>;
};
const Panel: React.FC<{s: number; title: string; cy?: number; bg?: string; children: React.ReactNode}> = ({s, title, cy = 720, bg = XNAVY, children}) => {
  const id = 'pn' + title.replace(/[^A-Z]/gi, '');
  return s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: cy, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={660} height={660} viewBox="-330 -330 660 660" style={{overflow: 'visible'}}>
      <defs><clipPath id={id}><circle r={300} /></clipPath></defs>
      <circle r={312} fill={INK} transform="translate(0 14)" />
      <circle r={300} fill={bg} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <circle r={300} fill="none" stroke={INK} strokeWidth={14} />
    </svg>
    <div style={{position: 'absolute', left: 330, top: 12, transform: 'translate(-50%,-50%) rotate(-3deg)', background: GOLD, border: `7px solid ${INK}`, borderRadius: 18,
      padding: '2px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, whiteSpace: 'nowrap'}}>{title}</div>
  </div>) : null;
};
const Sun: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => <g transform={`translate(${x} ${y})`}>
  <g transform={`rotate(${(t * 25) % 360})`}>
    {Array.from({length: 12}, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M ${-r * 0.16} ${-r * 1.08} L 0 ${-r * 1.5} L ${r * 0.16} ${-r * 1.08} Z`} fill={SUN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
  </g>
  <circle r={r} fill={SUN} stroke={INK} strokeWidth={8} />
  <circle r={r * 0.82} fill={SUN_DK} opacity={0.25} cx={r * 0.1} cy={r * 0.12} />
  <ObjectFace x={0} y={0} r={r * 0.8} f={{...FACE0, lid: 0.45, lx: -0.6, ly: 0.5, mouth: 'smile'}} t={t} lidColor={SUN_DK} />
</g>;
/** the sunbeam from the sun into his eye + the burning dot in his pupil */
const Beam: React.FC<{from: P2; to: P2; w: number; burn: number; t: number}> = ({from, to, w, burn, t}) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const p = (k: number, s: number): string => `${(from[0] + dx * k + nx * s).toFixed(1)} ${(from[1] + dy * k + ny * s).toFixed(1)}`;
  return <g>
    <path d={`M ${p(0, -w)} L ${p(1, -3)} L ${p(1, 3)} L ${p(0, w)} Z`} fill="#FFF3A6" opacity={0.75 + 0.1 * Math.sin(t * 9)} />
    {burn > 0.01 ? <g>
      <circle cx={to[0]} cy={to[1]} r={4 + 3 * burn} fill={RED} stroke="#FFB000" strokeWidth={2} />
      {[0, 1, 2].map((i) => { const u = mod(t * 0.9 + i / 3, 1); const x = to[0] + 10 * Math.sin(u * 8 + i) - 6, y = to[1] - 14 - 80 * u;
        return <circle key={i} cx={x} cy={y} r={(4 + 8 * u) * burn} fill="#BDBDBD" stroke={INK} strokeWidth={2} opacity={1 - u} />; })}
    </g> : null}
  </g>;
};
const EyeXRay: React.FC<{t: number}> = ({t}) => {
  const f = seg(t, T.focuses, T.focuses + 0.6), hot = seg(t, T.tiny, T.tiny + 0.3);
  return <g>
    <circle cx={30} cy={0} r={220} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
    <circle cx={30} cy={0} r={200} fill="none" stroke="#E8768C" strokeWidth={18} opacity={0.7} />
    {/* lens */}
    <ellipse cx={-170} cy={0} rx={36} ry={80} fill="#BFE6F7" stroke={INK} strokeWidth={7} />
    <text x={-170} y={-100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">LENS</text>
    {/* sunlight in from the left, then focused to one spot at the back */}
    {[-60, -20, 20, 60].map((y, i) => <g key={i}>
      <path d={`M -330 ${y} L -170 ${y}`} stroke={SUN} strokeWidth={12} />
      <path d={`M -170 ${y} L ${lerp(-170, 225, f)} ${lerp(y, y * (1 - f), f)}`} stroke={SUN} strokeWidth={10} />
    </g>)}
    <circle cx={228} cy={0} r={8 + 16 * hot + 3 * hot * Math.sin(t * 20)} fill={RED} stroke="#FFB000" strokeWidth={4} opacity={Math.max(f > 0.95 ? 1 : 0, hot)} />
  </g>;
};
const SpotUse: React.FC<{t: number}> = ({t}) => {
  const a = popIn(t, T.read, 0.25), b = popIn(t, T.faces, 0.25);
  return <g>
    <rect x={-300} y={-300} width={600} height={600} fill="#FFF8E6" />
    <g transform={`translate(-120 0) scale(${a}) rotate(-6)`}>
      <rect x={-100} y={-130} width={200} height={260} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
      {[-90, -55, -20, 15, 50, 85].map((y) => <path key={y} d={`M -70 ${y} L 70 ${y}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
      <text x={0} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={INK}>READ</text>
    </g>
    <g transform={`translate(130 0) scale(${b}) rotate(5)`}>
      <circle r={110} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
      <circle cx={-36} cy={-20} r={12} fill={INK} /><circle cx={36} cy={-20} r={12} fill={INK} />
      <path d="M -45 30 Q 0 70 45 30" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <text x={0} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={INK}>FACES</text>
    </g>
  </g>;
};
const NoNerves: React.FC<{t: number}> = ({t}) => {
  const x = popIn(t, T.no, 0.2);
  return <g>
    <circle cx={0} cy={0} r={160} fill="#E8768C" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={0} r={34} fill={RED} stroke="#FFB000" strokeWidth={5} />
    <text x={0} y={-190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">PAIN NERVES</text>
    <text x={0} y={250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={GOLD} stroke={INK} strokeWidth={12} paintOrder="stroke" transform={`scale(${x})`}>0</text>
    {x > 0.01 ? <path d="M -120 -120 L 120 120 M 120 -120 L -120 120" stroke={RED} strokeWidth={22 * x} strokeLinecap="round" opacity={0.9} /> : null}
  </g>;
};
/** his view later: a face with a dark blind spot growing in the middle */
const BlindView: React.FC<{t: number}> = ({t}) => {
  const g = seg(t, T.blind - 0.2, T.middle + 0.2), r = 150 * (g * g * (3 - 2 * g));
  return <g>
    <rect x={-300} y={-300} width={600} height={600} fill="#FFF8E6" />
    <circle cx={0} cy={0} r={200} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
    <circle cx={-70} cy={-40} r={22} fill={INK} /><circle cx={70} cy={-40} r={22} fill={INK} />
    <path d="M -80 70 Q 0 130 80 70" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
    {r > 1 ? <circle cx={0} cy={0} r={r} fill="#2A2A2A" opacity={0.92} /> : null}
    <circle cx={0} cy={0} r={r + 18} opacity={r > 1 ? 0.4 : 0} fill="none" stroke="#2A2A2A" strokeWidth={22} />
  </g>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
const stareGuy = (tau: number): GS => ({...G0, x: 0, y: -84, mood: 'pop', look: LOOK, tilt: 8 + 1.5 * Math.sin(tau * 2.2), hA: [-70, -10], hB: [70, -10], wig: 0.2});
const SUN_AT: P2 = [190, -470];
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return stareGuy(hold0(t));
  if (sh === 'F') return stareGuy(hold0(t - TLAST));
  const base: GS = {...G0, x: 0, y: -84, look: [0, -0.6], tilt: 3 * Math.sin(t * 2)};
  if (sh === 'B') return {...base, mood: 'worry', hA: [-80, -20], hB: [84, -24]};
  if (sh === 'C') return {...base, mood: 'happy', hA: [-70, -10], hB: [70, -10]};
  if (sh === 'D') return {...base, mood: 'grin', hA: [-90, -60], hB: [90, -60]};
  return {...base, mood: t > T.blind ? 'shock' : 'worry', hA: [-80, -20], hB: [84, -24], wig: seg(t, T.blind, T.blind + 0.3)};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.0, CUT_B);
    const k = Math.exp(lerp(Math.log(2.3), Math.log(2.6), u)); return {x: lerp(90, 70, u), y: lerp(-340, -320, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -512, k: 1.4}, {t: CUT_C - 0.001, x: 0, y: -512, k: 1.45},
    {t: CUT_C, x: 0, y: -500, k: 1.45}, {t: CUT_D - 0.001, x: 0, y: -500, k: 1.47},
    {t: CUT_D, x: 0, y: -512, k: 1.4}, {t: CUT_E - 0.001, x: 0, y: -512, k: 1.42},
    {t: CUT_E, x: 0, y: -500, k: 1.45}, {t: CUT_F - 0.001, x: 0, y: -500, k: 1.5},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SunScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, 1.5 + hit(t, T.burn, 8, 6) + hit(t, T.blind, 8, 5));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const stare = sh === 'A' || sh === 'F';
  const pupil = headPt(g, [24 + LOOK[0] * 4.8, -12 + LOOK[1] * 5]);
  const burn = sh === 'A' ? seg(t, T.burn - 0.05, T.burn + 0.25) : sh === 'F' ? 1 - seg(tau, -1.2, -0.6) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: stare ? `linear-gradient(${SKY}, #D9F0FB)` : '#FBF3DD'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {stare ? <Layer cam={cam} z={1000}><W><Sun x={SUN_AT[0]} y={SUN_AT[1]} r={80} t={tau} /></W></Layer> : null}
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      {stare ? <Layer cam={cam} z={1000}><W><Beam from={[SUN_AT[0] - 60, SUN_AT[1] + 60]} to={pupil} w={46} burn={burn} t={tau} /></W></Layer> : null}
      {thumb ? null : <>
        {sh === 'A' ? <>
          <BigWord text="BURN" top={1500} s={popIn(t, T.burn, 0.2) * (t < T.feeling ? 1 : 0)} color={RED} size={190} rot={-6} />
          <BigWord text="NO PAIN" top={1500} s={popIn(t, T.feeling, 0.2)} color="#FFFFFF" size={150} rot={-4} />
        </> : null}
        {sh === 'B' ? <><Panel s={popIn(t, CUT_B + 0.02, 0.3)} title="YOUR EYE"><EyeXRay t={t} /></Panel>
          <BigWord text="1 TINY SPOT" top={1110} s={popIn(t, T.tiny, 0.22)} color={RED} size={110} rot={-4} /></> : null}
        {sh === 'C' ? <><Panel s={popIn(t, CUT_C + 0.02, 0.3)} title="THAT SPOT"><SpotUse t={t} /></Panel></> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="THE BURN"><NoNerves t={t} /></Panel>
          <BigWord text="CAN'T FEEL IT" top={1110} s={popIn(t, T.pain, 0.22)} color="#FFFFFF" size={100} rot={-4} /></> : null}
        {sh === 'E' ? <><Panel s={popIn(t, CUT_E + 0.02, 0.3)} title="HIS VIEW"><BlindView t={t} /></Panel>
          <Card t={t} at={T.later} until={T.blind} top="YOU FIND OUT" big="LATER" y={1110} />
          <BigWord text="BLIND SPOT" top={1110} s={popIn(t, T.blind, 0.2)} color={RED} size={130} rot={-5} /></> : null}
        {sh === 'F' ? <>
          <BigWord text="DON'T STARE" top={1500} s={popIn(t, T.dont, 0.2) * (t < T.look ? 1 : 0)} color={RED} size={130} rot={-5} />
          <BigWord text="LOOK AWAY" top={1500} s={popIn(t, T.look, 0.2) * (tau < -0.45 ? 1 : 0)} color={GREEN} size={140} rot={-4} />
        </> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you stared at the sun??" handle="@sunny_doodle" likes="3.2K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="Did your parents warn you about this?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const sunCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the beam hits
    {f: 'whoosh.wav', at: 0, db: -8}, {f: 'shimmer.wav', at: 0.05, db: -16}, {f: 'sizzle.wav', at: T.burn - 0.03, db: -12, to: 1.8}, {f: 'crowd_gasp.wav', at: T.burn + 0.25, db: -22, to: 1.0},
    {f: 'record_scratch.wav', at: T.feeling, db: -18},
    // B: the eye
    {f: 'whoosh_slow.wav', at: CUT_B, db: -18}, {f: 'scanner.wav', at: CUT_B + 0.1, db: -24, to: 1.2}, {f: 'zap.wav', at: T.tiny, db: -16},
    // C: reading + faces
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'page_flip.wav', at: T.read, db: -16}, {f: 'pop.wav', at: T.faces, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: no pain nerves
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, {f: 'wrong.wav', at: T.no, db: -16},
    // E: the blind spot
    {f: 'whoosh_slow.wav', at: CUT_E, db: -18}, {f: 'tick.wav', at: T.later, db: -16}, {f: 'thud.wav', at: T.blind, db: -12}, {f: 'tinnitus.wav', at: T.blind + 0.1, db: -28, to: 1.4},
    // F: back to the stare (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'pop.wav', at: T.dont, db: -16}, {f: 'correct.wav', at: T.look, db: -20},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const SunFx: React.FC = () => <SoundLayer cues={sunCues()} />;
export const SunVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SunScene t={0} uid="s" />}>
        <SunScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="sun/vo/tight.mp3" voiceAt={0.1} cues={sunCues()} />
    </AbsoluteFill>
  );
};
export const SunWide: React.FC = () => <WideFit.Provider value={0.72}><SunVideo /></WideFit.Provider>;
