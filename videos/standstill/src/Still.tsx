// "What if you stood perfectly still for too long?" - wider "What if...?" niche test #20 (research/2026-12-08-findings.md).
// Frame 0: close on him standing rigid, swaying, eyes spinning, stars circling (WHOOSH + dizzy). 2.9 he tips over stiff as a plank:
// FAINT + THUD. 3.45 X-ray of the legs: the calf muscles squeeze blood up (MUSCLE PUMP). 6.75 he stops: the blood POOLS IN HIS LEGS.
// 9.65 his brain runs short (BLOOD bar drops), down he goes. 11.95 soldiers on parade wiggle their toes. 14.6 back to the sway =
// frame 0 ("So keep wiggling.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Star} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, XNAVY, XBONE, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s, tempo 1.08, word times in src/data/words.json. Last word ends ~15.85 s.
export const DURATION = 970 / FPS;   // 16.17 s
export const TLAST = (970 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  still: wt(2), faint: wt(9), muscles: wt(12), squeeze: wt(14), heart: wt(20), stop: wt(21), pools: wt(25), legs: wt(28),
  brain: wt(31), short: wt(33), down: wt(35), soldiers: wt(40), wiggle: wt(43), toes: wt(45), keep: wt(47), cta: 7.6,
};
const CUT_B = 3.45, CUT_C = 6.75, CUT_D = 9.65, CUT_E = 11.95, CUT_F = 14.6;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;
const BG = '#E4F1D8', BLOOD = '#D93A4A', VEIN = '#5B4BB0', MUSCLE = '#E8768C', GREEN = '#3DBB61';

// ====================================================================================================================
// props
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Card: React.FC<{t: number; at: number; until: number; top: string; big: string; color?: string; y?: number; fs?: number}> = ({t, at, until, top, big, color = GOLD, y = 560, fs = 100}) => {
  const s = popIn(t, at, 0.25) * inS(t, at, until);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: color, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '10px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 46, color: INK}}>{top}</div>
    <div style={{fontSize: fs, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{big}</div>
  </div>;
};
const Panel: React.FC<{s: number; title: string; cy?: number; children: React.ReactNode}> = ({s, title, cy = 720, children}) => {
  const id = 'pn' + title.replace(/[^A-Z]/gi, '');
  return s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: cy, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={660} height={660} viewBox="-330 -330 660 660" style={{overflow: 'visible'}}>
      <defs><clipPath id={id}><circle r={300} /></clipPath></defs>
      <circle r={312} fill={INK} transform="translate(0 14)" />
      <circle r={300} fill={XNAVY} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <circle r={300} fill="none" stroke={INK} strokeWidth={14} />
    </svg>
    <div style={{position: 'absolute', left: 330, top: 12, transform: 'translate(-50%,-50%) rotate(-3deg)', background: GOLD, border: `7px solid ${INK}`, borderRadius: 18,
      padding: '2px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, whiteSpace: 'nowrap'}}>{title}</div>
  </div>) : null;
};
/** X-ray of both legs: pump = the calf muscles squeezing (blood climbs), pool = 0..1 blood pooled low */
const Legs: React.FC<{t: number; pump: number; pool: number}> = ({t, pump, pool}) => <g>
  {[-1, 1].map((sd) => { const x = sd * 95; const sq = 1 - 0.22 * pump * (0.5 + 0.5 * Math.sin(t * 9 + (sd > 0 ? Math.PI : 0)));
    return <g key={sd}>
      <path d={`M ${x - 70} -320 L ${x - 55} 250 L ${x + 55} 250 L ${x + 70} -320`} fill="none" stroke={XBONE} strokeWidth={14} />
      <path d={`M ${x - 60} 250 L ${x - 60} 290 L ${x + sd * 100} 290 L ${x + sd * 100} 250`} fill="none" stroke={XBONE} strokeWidth={14} />
      <ellipse cx={x} cy={60} rx={48 * sq} ry={110} fill={MUSCLE} stroke={INK} strokeWidth={6} />
      <path d={`M ${x} 260 L ${x} -320`} stroke={VEIN} strokeWidth={14} />
      {/* blood going up (pump) or settling (pool) */}
      {Array.from({length: 7}, (_, i) => { const u = mod(t * (0.2 + 0.9 * pump) + i / 7, 1); const y = lerp(260, -320, u * (0.15 + 0.85 * pump) + (1 - pump) * 0);
        return <circle key={i} cx={x} cy={pump > 0.05 ? y : 250 - (i % 4) * 22} r={13} fill={BLOOD} stroke={INK} strokeWidth={3} />; })}
      <ellipse cx={x} cy={250 - 60 * pool} rx={45 * pool + 1} ry={90 * pool + 1} fill={BLOOD} opacity={0.85 * pool} stroke={INK} strokeWidth={5 * pool} />
    </g>; })}
  {pump > 0.05 ? <g opacity={pump}><path d="M 0 -150 L 0 -280 M -30 -245 L 0 -285 L 30 -245" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={0} y={-110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">TO HEART</text></g> : null}
</g>;
const Brain: React.FC<{t: number}> = ({t}) => {
  const lv = 1 - 0.75 * seg(t, T.brain, T.short + 0.4), grey = 1 - lv;
  return <g>
    <circle cx={-50} cy={-20} r={190} fill="none" stroke={XBONE} strokeWidth={16} />
    <circle cx={-50} cy={-20} r={150} fill={grey > 0.5 ? '#C9B7BC' : '#F2A7B4'} stroke={INK} strokeWidth={8} />
    <path d="M -50 -170 L -50 130 M -120 -90 q 40 30 0 70 q -40 30 0 70 M 20 -90 q -40 30 0 70 q 40 30 0 70" stroke="#B0566A" strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={130} y={-200} width={70} height={360} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    <rect x={138} y={152 - 344 * lv} width={54} height={344 * lv} rx={8} fill={lv < 0.5 ? RED : BLOOD} />
    <text x={165} y={-215} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">BLOOD</text>
  </g>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
/** rigid, arms at his sides, swaying more and more, eyes spinning */
const stiffGuy = (tau: number, x = 0): GS => ({...G0, x, y: -84, mood: 'dizzy', look: [0, 0], tilt: 5 * Math.sin(tau * 2.6),
  hA: [-52, 40], hB: [52, 40], fA: [-18, 84], fB: [18, 84], wig: 0});
/** the whole body tipping over, about the feet; 0 upright .. 1 flat */
const fallAng = (u: number) => -84 * (u * u);
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return stiffGuy(hold0(t));
  if (sh === 'F') return stiffGuy(hold0(t - TLAST));
  const base: GS = {...G0, x: 0, y: -84, look: [0, -0.6], tilt: 3 * Math.sin(t * 2)};
  if (sh === 'B') { const ph = t * 9; return {...base, mood: 'happy', hA: [-80, 0], hB: [80, 0], fA: [-24, 70 - 24 * Math.max(0, Math.sin(ph))], fB: [24, 70 - 24 * Math.max(0, -Math.sin(ph))]}; }
  if (sh === 'C') return {...base, mood: 'worry', hA: [-52, 40], hB: [52, 40], fA: [-18, 84], fB: [18, 84]};
  if (sh === 'D') return {...stiffGuy(t), mood: t > T.short ? 'dizzy' : 'worry'};
  return {...base, mood: 'focus', hA: [-52, 40], hB: [52, 40], fA: [-18, 84], fB: [18, 84], tilt: 0};
};
const swayRot = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A') return 3 * Math.sin(hold0(t) * 2.2) + fallAng(seg(t, T.faint, T.faint + 0.45));
  if (sh === 'F') return 3 * Math.sin(hold0(t - TLAST) * 2.2);
  if (sh === 'D') return 2 * Math.sin(t * 3) + fallAng(seg(t, T.down, T.down + 0.45));
  return 0;
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 0.6, T.faint);
    const k = Math.exp(lerp(Math.log(2.9), Math.log(3.2), u)); return {x: 0, y: lerp(-190, -180, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -512, k: 1.4}, {t: CUT_C - 0.001, x: 0, y: -512, k: 1.45},
    {t: CUT_C, x: 0, y: -500, k: 1.45}, {t: CUT_D - 0.001, x: 0, y: -500, k: 1.5},
    {t: CUT_D, x: 0, y: -512, k: 1.4}, {t: CUT_E - 0.001, x: 0, y: -512, k: 1.42},
    {t: CUT_E, x: 0, y: -330, k: 1.15}, {t: CUT_F - 0.001, x: 0, y: -280, k: 1.3},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const StillScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, 1.5 + hit(t, T.faint + 0.45, 16, 6) + hit(t, T.down + 0.45, 12, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const rot = swayRot(t);
  const dizzy = sh === 'A' || sh === 'F';
  const hc = headPt(g, [0, -80]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {sh === 'E' ? <Layer cam={cam} z={1000}>
        {[-300, 0, 300].map((x, i) => { const w = seg(t, T.wiggle, T.wiggle + 0.1); const b = (k: number) => 10 * w * Math.max(0, Math.sin(t * 22 + i + k));
          return <Guy key={i} t={t + i} g={{...g, x, fA: [-18, 84 - b(0)], fB: [18, 84 - b(1.6)]}} />; })}
      </Layer> : <Layer cam={cam} z={1000}><div style={{transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `rotate(${rot.toFixed(2)}deg)`}}>
          <Guy t={tau} g={g} />
          {dizzy || (sh === 'D' && t > T.short) ? <W>{[0, 1, 2].map((i) => { const a = tau * 3 + (i * Math.PI * 2) / 3;
            return <Star key={i} x={hc[0] + 95 * Math.cos(a)} y={hc[1] + 22 * Math.sin(a)} s={0.55} rot={a * 40} />; })}</W> : null}
        </div>
      </div></Layer>}
      {thumb ? null : <>
        {sh === 'A' ? <>
          <BigWord text="TOTALLY STILL" top={1480} s={popIn(t, T.still, 0.22) * (t < T.faint ? 1 : 0)} color="#FFFFFF" size={110} rot={-4} />
          <BigWord text="FAINT" top={1480} s={popIn(t, T.faint, 0.2)} color={RED} size={200} rot={-7} />
        </> : null}
        {sh === 'B' ? <><Panel s={popIn(t, CUT_B + 0.02, 0.3)} title="YOUR LEGS"><Legs t={t} pump={seg(t, T.squeeze - 0.3, T.squeeze)} pool={0} /></Panel>
          <BigWord text="MUSCLE PUMP" top={1110} s={popIn(t, T.squeeze, 0.22)} color={GOLD} size={110} rot={-4} /></> : null}
        {sh === 'C' ? <><Panel s={popIn(t, CUT_C + 0.02, 0.3)} title="YOUR LEGS"><Legs t={t} pump={1 - seg(t, T.stop, T.stop + 0.3)} pool={seg(t, T.pools - 0.2, T.legs + 0.5)} /></Panel>
          <BigWord text="STOP" top={1110} s={popIn(t, T.stop, 0.2) * (t < T.pools ? 1 : 0)} color={RED} size={150} rot={-5} />
          <BigWord text="IT POOLS" top={1110} s={popIn(t, T.pools, 0.2)} color={RED} size={130} rot={-5} /></> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="YOUR BRAIN"><Brain t={t} /></Panel>
          <BigWord text="DOWN YOU GO" top={1110} s={popIn(t, T.down, 0.2)} color="#FFFFFF" size={110} rot={-5} /></> : null}
        {sh === 'E' ? <>
          <Card t={t} at={CUT_E + 0.05} until={CUT_F} top="SOLDIERS ON PARADE" big="THE TRICK" y={520} />
          <BigWord text="WIGGLE TOES" top={1640} s={popIn(t, T.wiggle, 0.2)} color={GREEN} size={120} rot={-4} />
        </> : null}
        {sh === 'F' ? <BigWord text="KEEP WIGGLING" top={1480} s={popIn(t, T.keep, 0.2) * (tau < -0.45 ? 1 : 0)} color={GREEN} size={120} rot={-4} /> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you stood totally still for hours??" handle="@statue_doodle" likes="2.7K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="Have you ever fainted?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const stillCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): woozy + the fall
    {f: 'whoosh.wav', at: 0, db: -8}, {f: 'dizzy_birds.wav', at: 0.05, db: -16, to: 2.6}, {f: 'creak.wav', at: T.faint, db: -14}, {f: 'thud.wav', at: T.faint + 0.45, db: -6},
    // B: the muscle pump
    {f: 'whoosh_slow.wav', at: CUT_B, db: -18}, {f: 'footsteps.mp3', at: CUT_B + 0.1, db: -20, to: 3.0}, {f: 'squelch.wav', at: T.squeeze, db: -18},
    // C: it pools
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'record_scratch.wav', at: T.stop, db: -16}, {f: 'slide_down.wav', at: T.pools, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: the brain runs short
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, {f: 'slide_down.wav', at: T.brain, db: -18}, {f: 'thud.wav', at: T.down + 0.45, db: -8},
    // E: the parade trick
    {f: 'whoosh_slow.wav', at: CUT_E, db: -18}, {f: 'drumroll.wav', at: CUT_E + 0.1, db: -24, to: 1.4}, {f: 'squeak.wav', at: T.wiggle, db: -16}, {f: 'squeak.wav', at: T.toes, db: -18},
    // F: back to the sway (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'correct.wav', at: T.keep, db: -20},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const StillFx: React.FC = () => <SoundLayer cues={stillCues()} />;
export const StillVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<StillScene t={0} uid="s" />}>
        <StillScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="standstill/vo/tight.mp3" voiceAt={0.1} cues={stillCues()} />
    </AbsoluteFill>
  );
};
export const StillWide: React.FC = () => <WideFit.Provider value={0.72}><StillVideo /></WideFit.Provider>;
