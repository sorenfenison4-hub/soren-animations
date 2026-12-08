// "What if you held in a sneeze?" - wider "What if...?" niche test #18 (research/2026-12-08-findings.md).
// Frame 0: close on him holding in a huge sneeze - nose pinched, cheeks ballooning, steam puffing from his ears (AH- / gasp).
// 1.6 RIP: a red tear opens on his throat. 3.1 REAL STORY: a man in England pinched his nose and shut his mouth. 6.7 X-ray: the blast
// bounces around with nowhere to go. 8.5 X-ray of the throat: it rips. 10.3 a week in hospital, fed through a tube (DAY 1 -> 7).
// 13.45 back to the held sneeze = frame 0 ("So let it out. Into your elbow.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, Hand, GS, G0, inS, GOLD, RED, XNAVY, XBONE, headPt, P2} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 (leading silence trimmed) at 0.1 s, tempo 1.08, word times in src/data/words.json. Last word ends ~15.49 s.
export const DURATION = 947 / FPS;   // 15.78 s
export const TLAST = (947 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  tear: wt(7), throat: wt(12), man: wt(14), england: wt(16), pinched: wt(17), shut: wt(21), blast: wt(28), nowhere: wt(30),
  ripped: wt(34), throat2: wt(39), week: wt(44), hospital: wt(46), fed: wt(47), tube: wt(50), let: wt(52), into: wt(55), cta: 7.9,
};
const CUT_B = 3.05, CUT_C = 6.7, CUT_D = 8.5, CUT_E = 10.3, CUT_F = 13.45;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;
const BG = '#F7E3C8', PINK = '#E8768C', THROAT = '#F2A7B4', GREEN = '#3DBB61';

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
/** a round X-ray panel in screen space; children are drawn in -300..300 */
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
/** steam puffs from his ears */
const EarSteam: React.FC<{g: GS; tau: number}> = ({g, tau}) => <g>
  {[-1, 1].map((sd) => [0, 1, 2].map((i) => { const u = mod(tau * 1.8 + i / 3, 1); const p = headPt(g, [sd * (68 + 60 * u), -6 - 70 * u]); const r = 6 + 12 * Math.sin(Math.PI * u);
    return <g key={sd + '' + i} opacity={1 - u * u}><circle cx={p[0]} cy={p[1]} r={r + 4} fill="#9A9A9A" /><circle cx={p[0]} cy={p[1]} r={r} fill="#FFFFFF" /></g>; }))}
</g>;
/** the red tear on his throat (opens with o) */
const NeckTear: React.FC<{g: GS; o: number}> = ({g, o}) => {
  if (o < 0.01) return null;
  const c = headPt(g, [0, 80]);
  const w = 46 * o;
  return <g transform={`translate(${c[0]} ${c[1]})`}>
    <path d={`M ${-w} 0 L ${-w * 0.6} ${-9 * o} L ${-w * 0.2} ${7 * o} L ${w * 0.2} ${-9 * o} L ${w * 0.6} ${7 * o} L ${w} ${-3 * o}`} stroke={INK} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={`M ${-w} 0 L ${-w * 0.6} ${-9 * o} L ${-w * 0.2} ${7 * o} L ${w * 0.2} ${-9 * o} L ${w * 0.6} ${7 * o} L ${w} ${-3 * o}`} stroke={RED} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </g>;
};
const HeadXRay: React.FC<{t: number}> = ({t}) => {
  const n = seg(t, T.nowhere, T.nowhere + 0.3);
  return <g>
    <circle cx={0} cy={-90} r={170} fill="none" stroke={XBONE} strokeWidth={16} />
    <path d="M -60 70 L -60 320 M 60 70 L 60 320" stroke={XBONE} strokeWidth={14} />
    {/* blocked nose + mouth */}
    {[[0, -70], [0, 10]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>
      <path d="M -26 -26 L 26 26 M 26 -26 L -26 26" stroke={RED} strokeWidth={14} strokeLinecap="round" /></g>)}
    <text x={140} y={-66} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">NOSE</text>
    <text x={140} y={22} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">MOUTH</text>
    {/* the blast bouncing around */}
    {Array.from({length: 12}, (_, i) => { const u = mod(t * 1.5 + i / 12, 1); const tri = 1 - Math.abs(2 * u - 1);
      const y = 300 - 360 * tri, x = 28 * Math.sin(i * 2.1 + t * 6) * (1 + n);
      return <g key={i}><circle cx={x} cy={y} r={18} fill="#FFFFFF" stroke={INK} strokeWidth={4} /></g>; })}
  </g>;
};
const ThroatXRay: React.FC<{t: number}> = ({t}) => {
  const o = seg(t, T.ripped - 0.05, T.ripped + 0.25), j = 4 * Math.sin(t * 40) * seg(t, T.ripped, T.ripped + 0.1) * (1 - seg(t, T.ripped + 0.4, T.ripped + 0.8));
  return <g transform={`translate(${j} 0)`}>
    <path d="M -150 -300 L -150 300 L 150 300 L 150 -300 Z" fill={THROAT} stroke={INK} strokeWidth={10} />
    <path d="M -70 -300 Q -90 0 -70 300 L 70 300 Q 90 0 70 -300 Z" fill="#7E2236" stroke={INK} strokeWidth={8} />
    {/* the air pushing on the back wall */}
    {Array.from({length: 7}, (_, i) => { const u = mod(t * 1.8 + i / 7, 1); return <circle key={i} cx={-30 + 60 * ((i * 37) % 7) / 7} cy={260 - 420 * u} r={15} fill="#FFFFFF" stroke={INK} strokeWidth={3} />; })}
    {o > 0.01 ? <g>
      <path d={`M 70 ${-120 * o} L ${110} ${-60 * o} L 86 0 L ${120} ${60 * o} L 70 ${120 * o} L ${70 + 60 * o} ${60 * o} L ${70 + 40 * o} 0 L ${70 + 70 * o} ${-60 * o} Z`} fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => { const u = mod(t * 2 + i / 3, 1); return <circle key={i} cx={150 + 120 * u} cy={-40 + 40 * i} r={16 * (1 - u) + 4} fill="#FFFFFF" stroke={INK} strokeWidth={3} opacity={o} />; })}
    </g> : null}
  </g>;
};
const Drip: React.FC<{g: GS; t: number}> = ({g, t}) => {
  const n = headPt(g, [6, -4]);
  const bx = 300, by = -520;
  return <g>
    <path d={`M ${bx} ${by + 60} L ${bx} 0 M ${bx - 50} 0 L ${bx + 50} 0`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M ${bx - 45} ${by - 70} Q ${bx} ${by - 100} ${bx + 45} ${by - 70} L ${bx + 40} ${by + 40} Q ${bx} ${by + 70} ${bx - 40} ${by + 40} Z`} fill="#FFFDF4" stroke={INK} strokeWidth={8} />
    <rect x={bx - 36} y={by - 20} width={72} height={55} fill="#EFE3C0" />
    <path d={`M ${bx} ${by + 60} C ${bx} ${by + 220} ${n[0] + 140} ${n[1] - 120} ${n[0]} ${n[1]}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d={`M ${bx} ${by + 60} C ${bx} ${by + 220} ${n[0] + 140} ${n[1] - 120} ${n[0]} ${n[1]}`} stroke="#F4EFE0" strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={n[0]} cy={n[1]} r={8} fill="#F4EFE0" stroke={INK} strokeWidth={4} />
    <text x={bx} y={by + 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill={INK}>FOOD</text>
    {Math.sin(t) > 2 ? null : null}
  </g>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
const holdGuy = (tau: number): GS => {
  const base: GS = {...G0, x: 0, y: -84, mood: 'hold', look: [0, -0.1], tilt: 3 * Math.sin(tau * 17) * 0.6 - 6, puff: 0.9 + 0.2 * Math.sin(tau * 6), sq: -0.12 + 0.08 * Math.sin(tau * 6), wig: 1};
  const nose = headPt(base, [8, 6]);
  return {...base, hB: [nose[0] - 22, nose[1] + 112], hA: [-74, -40]};
};
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return holdGuy(hold0(t));
  if (sh === 'F') return holdGuy(hold0(t - TLAST));
  const base: GS = {...G0, x: 0, y: -84, look: [0, 0], tilt: 3 * Math.sin(t * 2)};
  if (sh === 'B') { const p = seg(t, T.pinched - 0.1, T.pinched + 0.15), m = seg(t, T.shut - 0.1, T.shut + 0.15);
    const g0: GS = {...base, mood: p > 0.5 ? 'hold' : 'worry', puff: 0.6 * m, wig: 0.3};
    const nose = headPt(g0, [8, 6]), mouth = headPt(g0, [-4, 14]);
    return {...g0, hB: [lerp(90, nose[0] + 10, p), lerp(-20, nose[1] + 90, p)], hA: [lerp(-90, mouth[0] - 6, m), lerp(-20, mouth[1] + 100, m)]}; }
  if (sh === 'C') return {...base, mood: 'hold', puff: 1, hA: [-80, -30], hB: [80, -30], wig: 1, sq: 0.1 * Math.sin(t * 20)};
  if (sh === 'D') return {...base, mood: 'shock', hA: [-30, -96], hB: [30, -96], wig: 1};          // clutching his throat
  return {...base, mood: 'sad', hA: [-70, -10], hB: [70, -10]};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 0.8, CUT_B);
    const k = Math.exp(lerp(Math.log(3.0), Math.log(3.3), u)); return {x: 0, y: lerp(-235, -225, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -300, k: 1.55}, {t: CUT_C - 0.001, x: 0, y: -280, k: 1.7},
    {t: CUT_C, x: 0, y: -500, k: 1.45}, {t: CUT_D - 0.001, x: 0, y: -500, k: 1.47},
    {t: CUT_D, x: 0, y: -500, k: 1.45}, {t: CUT_E - 0.001, x: 0, y: -500, k: 1.5},
    {t: CUT_E, x: 120, y: -300, k: 1.3}, {t: CUT_F - 0.001, x: 120, y: -300, k: 1.38},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SneezeScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, (sh === 'A' || sh === 'F' ? 4 : 1.5) + hit(t, T.tear, 14, 6) + hit(t, T.ripped, 12, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const held = sh === 'A' || sh === 'F';
  const tearO = sh === 'A' ? seg(t, T.tear - 0.03, T.tear + 0.15) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {sh === 'E' ? <Layer cam={cam} z={1000}><W><Drip g={g} t={t} /></W></Layer> : null}
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      {held || sh === 'C' ? <Layer cam={cam} z={1000}><W><EarSteam g={g} tau={tau} /><NeckTear g={g} o={tearO} />{held ? (() => { const n = headPt(g, [14, 6]); return <Hand x={n[0]} y={n[1]} a={180} s={0.85} />; })() : null}</W></Layer> : null}
      {sh === 'E' ? <Layer cam={cam} z={1000}><W><NeckTear g={g} o={0} /></W></Layer> : null}
      {thumb ? null : <>
        {sh === 'A' ? <>
          <BigWord text="AAAH..." top={1420} s={popIn(t, 0, 0.01) * (t < T.tear ? 1 : 0)} color="#FFFFFF" size={130} rot={-5} />
          <BigWord text="RIP" top={1400} s={popIn(t, T.tear, 0.18)} color={RED} size={200} rot={-8} />
          <BigWord text="IN YOUR THROAT" top={1600} s={popIn(t, T.throat, 0.22)} color="#FFFFFF" size={96} rot={-3} />
        </> : null}
        {sh === 'B' ? <>
          <Card t={t} at={CUT_B + 0.02} until={T.pinched} top="REAL STORY" big="ENGLAND" y={520} />
          <BigWord text="PINCHED NOSE" top={520} s={popIn(t, T.pinched, 0.22)} color="#FFFFFF" size={100} rot={-4} />
          <BigWord text="+ SHUT MOUTH" top={660} s={popIn(t, T.shut, 0.22)} color={GOLD} size={100} rot={3} />
        </> : null}
        {sh === 'C' ? <><Panel s={popIn(t, CUT_C + 0.02, 0.3)} title="THE BLAST"><HeadXRay t={t} /></Panel>
          <BigWord text="NOWHERE TO GO" top={1110} s={popIn(t, T.nowhere, 0.22)} color={RED} size={100} rot={-4} /></> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="HIS THROAT"><ThroatXRay t={t} /></Panel>
          <BigWord text="RIPPED" top={1110} s={popIn(t, T.ripped, 0.2)} color={RED} size={150} rot={-6} /></> : null}
        {sh === 'E' ? <>
          <Card t={t} at={T.week} until={CUT_F} top="IN HOSPITAL" big={`DAY ${1 + Math.floor(6 * seg(t, T.week + 0.1, T.hospital + 0.6))}`} y={560} />
          <BigWord text="FED BY A TUBE" top={1640} s={popIn(t, T.fed, 0.22)} color="#FFFFFF" size={100} rot={-4} />
        </> : null}
        {sh === 'F' ? <>
          <BigWord text="LET IT OUT" top={1420} s={popIn(t, T.let, 0.2) * (t < T.into ? 1 : 0)} color={GREEN} size={140} rot={-5} />
          <BigWord text="INTO YOUR ELBOW" top={1420} s={popIn(t, T.into, 0.2) * (tau < -0.5 ? 1 : 0)} color={GREEN} size={100} rot={-4} />
        </> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you held in a sneeze??" handle="@achoo_doodle" likes="4.1K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="Do you hold your sneezes in?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const sneezeCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the big inhale, straining
    {f: 'gasp.wav', at: 0, db: -6}, {f: 'stretch.wav', at: 0.05, db: -14}, {f: 'kettle.wav', at: 0.3, db: -26, to: 1.3},
    {f: 'rip.wav', at: T.tear - 0.02, db: -8}, {f: 'crowd_gasp.wav', at: T.tear + 0.2, db: -22, to: 1.0},
    // B: the real story
    {f: 'page_flip.wav', at: CUT_B, db: -16}, {f: 'squeak.wav', at: T.pinched, db: -16}, {f: 'pop.wav', at: T.shut, db: -16},
    // C: the blast bouncing
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'boing.wav', at: T.blast + 0.1, db: -18}, {f: 'boing.wav', at: T.nowhere, db: -18},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: the rip
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, {f: 'rip_short.wav', at: T.ripped, db: -10}, {f: 'pfft.wav', at: T.ripped + 0.3, db: -18},
    // E: hospital
    {f: 'beep.wav', at: CUT_E + 0.1, db: -22}, {f: 'tick.wav', at: T.week, db: -16}, {f: 'beep.wav', at: T.hospital, db: -22}, {f: 'squelch.wav', at: T.fed, db: -20},
    // F: back to the held sneeze (frame 0's gasp is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'pop.wav', at: T.let, db: -16}, {f: 'correct.wav', at: T.into, db: -20},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const SneezeFx: React.FC = () => <SoundLayer cues={sneezeCues()} />;
export const SneezeVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SneezeScene t={0} uid="s" />}>
        <SneezeScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="sneeze/vo/tight.mp3" voiceAt={0.1} cues={sneezeCues()} />
    </AbsoluteFill>
  );
};
export const SneezeWide: React.FC = () => <WideFit.Provider value={0.72}><SneezeVideo /></WideFit.Provider>;
