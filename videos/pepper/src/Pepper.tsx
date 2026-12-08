// "What if you ate the world's hottest pepper?" - wider "What if...?" niche test #21 (research/2026-12-08-findings.md).
// Frame 0: close on him biting a huge red pepper, fire blasting out of his mouth, face red, steam from his ears (WHOOSH + sizzle).
// 2.4 an X-ray bubble: the arteries in his brain SQUEEZE. 4.15 X-ray of his mouth: 37 °C, NOT BURNING - the heat sensors are TRICKED.
// 8.3 REAL STORY: a pepper contest, then thunderclap headaches (bolts around his head), HOSPITAL. 12.9 his brain arteries NARROWED.
// 15.2 back to the bite = frame 0 ("So maybe just smell it.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sweat} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, XNAVY, XBONE, headPt, P2} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s, tempo 1.12, word times in src/data/words.json. Last word ends ~16.85 s.
export const DURATION = 1037 / FPS;   // 17.28 s
export const TLAST = (1037 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  hottest: wt(3), squeeze: wt(8), brain: wt(13), nothing: wt(14), actually: wt(19), burning: wt(20), tricks: wt(24), sensors: wt(27),
  man: wt(30), contest: wt(35), headaches: wt(38), hospital: wt(44), arteries: wt(46), narrowed: wt(51), maybe: wt(53), cta: 8.6,
};
const CUT_B = 4.15, CUT_C = 8.3, CUT_D = 12.85, CUT_F = 15.2;
type Shot = 'A' | 'B' | 'C' | 'D' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;
const BG = '#FFE9D2', PEP = '#E2321E', PEP_DK = '#A81E12', STEM = '#3DA34A', ART = '#D93A4A', GREEN = '#3DBB61';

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
const Panel: React.FC<{s: number; title: string; cx?: number; cy?: number; children: React.ReactNode}> = ({s, title, cx = 540, cy = 720, children}) => {
  const id = 'pn' + title.replace(/[^A-Z]/gi, '');
  return s > 0.01 ? (
  <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${s})`}}>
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
/** the pepper, stem at local (0, -110), bitten tip at the bottom */
const Pepper: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s})`}>
    <path d="M -44 -90 Q -60 -20 -34 50 Q -14 100 10 120 L 18 104 L 30 112 Q 40 40 44 -20 Q 46 -80 30 -96 Q 0 -112 -44 -90 Z" fill={PEP} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -26 -70 Q -36 -10 -18 50" stroke="#FF8A7A" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M 20 -60 Q 26 0 18 60" stroke={PEP_DK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
    <path d="M -24 -96 Q -10 -112 6 -100 Q 22 -112 30 -96 L 4 -86 Z" fill={STEM} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 2 -100 Q 0 -130 18 -146" stroke={STEM} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M 2 -100 Q 0 -130 18 -146" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
  </g>
);
/** fire blasting out of his mouth to the left */
const Fire: React.FC<{x: number; y: number; tau: number; s: number}> = ({x, y, tau, s}) => s > 0.01 ? <g transform={`translate(${x} ${y}) scale(${s})`}>
  {[0, 1, 2, 3, 4].map((i) => { const u = mod(tau * 2.4 + i / 5, 1); const fx = -40 - 260 * u, fy = 20 * Math.sin(u * 9 + i) + 40 * u * (i % 2 ? 1 : -1); const r = 24 + 46 * Math.sin(Math.PI * Math.min(1, u * 1.2));
    return <g key={i} transform={`translate(${fx} ${fy}) rotate(${-90 + 10 * Math.sin(tau * 7 + i)})`} opacity={u > 0.85 ? (1 - u) / 0.15 : 1}>
      <path d={`M 0 ${-r * 1.6} Q ${r * 0.9} ${-r * 0.3} ${r * 0.7} ${r * 0.4} Q ${r * 0.4} ${r} 0 ${r} Q ${-r * 0.4} ${r} ${-r * 0.7} ${r * 0.4} Q ${-r * 0.9} ${-r * 0.3} 0 ${-r * 1.6} Z`} fill="#FF7A1A" stroke={INK} strokeWidth={6} />
      <path d={`M 0 ${-r * 0.8} Q ${r * 0.45} 0 ${r * 0.3} ${r * 0.5} Q 0 ${r * 0.75} ${-r * 0.3} ${r * 0.5} Q ${-r * 0.45} 0 0 ${-r * 0.8} Z`} fill="#FFD43B" />
    </g>; })}
</g> : null;
const EarSteam: React.FC<{g: GS; tau: number}> = ({g, tau}) => <g>
  {[-1, 1].map((sd) => [0, 1, 2].map((i) => { const u = mod(tau * 1.8 + i / 3, 1); const p = headPt(g, [sd * (68 + 60 * u), -6 - 70 * u]); const r = 6 + 12 * Math.sin(Math.PI * u);
    return <g key={sd + '' + i} opacity={1 - u * u}><circle cx={p[0]} cy={p[1]} r={r + 4} fill="#9A9A9A" /><circle cx={p[0]} cy={p[1]} r={r} fill="#FFFFFF" /></g>; }))}
</g>;
/** brain arteries: k = 1 open .. 0 narrowed */
const Arteries: React.FC<{t: number; k: number}> = ({t, k}) => {
  const w = lerp(10, 34, k);
  const paths = ['M -200 220 Q -120 60 -60 0 Q -10 -60 -60 -180', 'M 200 220 Q 120 60 60 0 Q 10 -60 60 -180', 'M -60 0 Q 0 30 60 0', 'M -60 -180 Q -160 -200 -220 -120', 'M 60 -180 Q 160 -200 220 -120'];
  return <g>
    <circle cx={0} cy={-30} r={250} fill="#F2A7B4" opacity={0.25} />
    {paths.map((d, i) => <g key={i}><path d={d} stroke={INK} strokeWidth={w + 12} fill="none" strokeLinecap="round" /><path d={d} stroke={ART} strokeWidth={w} fill="none" strokeLinecap="round" /></g>)}
    {k < 0.6 ? [[-112, 80], [112, 80], [-120, -190], [120, -190]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 40})`} opacity={1 - k / 0.6}>
      <path d="M -40 0 L -14 0 M 40 0 L 14 0" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
      <path d="M -24 -12 L -12 0 L -24 12 M 24 -12 L 12 0 L 24 12" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>) : null}
    {Array.from({length: 5}, (_, i) => { const u = mod(t * (0.4 + 0.8 * k) + i / 5, 1); return <circle key={i} cx={lerp(-200, -60, u)} cy={lerp(220, 0, u)} r={w * 0.3} fill="#FFB3B3" />; })}
  </g>;
};
const Mouth: React.FC<{t: number}> = ({t}) => {
  const alarm = seg(t, T.tricks, T.tricks + 0.2);
  return <g>
    <path d="M -260 -40 Q 0 -200 260 -40 L 260 300 L -260 300 Z" fill="#B23A52" />
    <ellipse cx={0} cy={140} rx={170} ry={90} fill={PEP_DK} stroke={INK} strokeWidth={8} />
    {/* heat sensors on the tongue, flashing */}
    {[[-100, 120], [-30, 160], [40, 120], [100, 160], [0, 100]].map(([x, y], i) => { const on = alarm * (0.5 + 0.5 * Math.sin(t * 20 + i));
      return <g key={i}><circle cx={x} cy={y} r={16} fill={on > 0.5 ? '#FFD43B' : '#FFFFFF'} stroke={INK} strokeWidth={4} />
        {alarm > 0.01 ? <text x={x} y={y - 26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke" opacity={alarm}>HOT!</text> : null}</g>; })}
    {/* thermometer: stays at body temperature */}
    <g transform="translate(-170 -110)">
      <rect x={-22} y={-120} width={44} height={200} rx={22} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <rect x={-10} y={-20} width={20} height={90} fill={RED} />
      <circle cx={0} cy={90} r={34} fill={RED} stroke={INK} strokeWidth={6} />
    </g>
    <text x={-80} y={-150} fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">37 °C</text>
  </g>;
};
/** thunderclap headache bolts around his head */
const Bolts: React.FC<{g: GS; t: number; s: number}> = ({g, t, s}) => s > 0.01 ? <g>
  {[-1, 1].map((sd) => { const c = headPt(g, [sd * 100, -50]); const fl = Math.sin(t * 25 + sd) > -0.3 ? 1 : 0.4;
    return <g key={sd} transform={`translate(${c[0]} ${c[1]}) scale(${s * sd} ${s}) rotate(-10)`} opacity={fl}>
      <path d="M 0 -60 L -26 6 L 0 6 L -16 64 L 34 -14 L 8 -14 L 26 -60 Z" fill="#FFD43B" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>; })}
</g> : null;

// ====================================================================================================================
// states
// ====================================================================================================================
const biteGuy = (tau: number): GS => {
  const base: GS = {...G0, x: 0, y: -84, mood: 'shock', look: [0.3, -0.3], tilt: -4 + 3 * Math.sin(tau * 13), wig: 1, sq: 0.06 * Math.sin(tau * 11)};
  return {...base, hB: [70, -60], hA: [-60, -20]};
};
const pepperAt = (g: GS): {x: number; y: number; a: number} => { const m = headPt(g, [30, 26]); return {x: m[0] + 105, y: m[1] + 62, a: -62}; };
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return biteGuy(hold0(t));
  if (sh === 'F') return biteGuy(hold0(t - TLAST));
  const base: GS = {...G0, x: 0, y: -84, look: [0, -0.6], tilt: 3 * Math.sin(t * 2)};
  if (sh === 'B') return {...base, mood: 'shock', hA: [-80, -20], hB: [84, -24], wig: 0.6};
  if (sh === 'C') return t < T.headaches ? {...base, mood: 'grin', hA: [-80, -20], hB: [70, -60]} : {...base, mood: 'oof', hA: [-66, -236], hB: [66, -236], wig: 1, tilt: 5 * Math.sin(t * 14)};
  return {...base, mood: 'worry', hA: [-80, -20], hB: [84, -24]};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 0.8, CUT_B);
    const k = Math.exp(lerp(Math.log(2.6), Math.log(2.9), u)); return {x: lerp(-40, -30, u), y: lerp(-215, -210, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -512, k: 1.4}, {t: CUT_C - 0.001, x: 0, y: -512, k: 1.45},
    {t: CUT_C, x: 0, y: -260, k: 1.8}, {t: CUT_D - 0.001, x: 0, y: -260, k: 1.95},
    {t: CUT_D, x: 0, y: -512, k: 1.4}, {t: CUT_F - 0.001, x: 0, y: -512, k: 1.45},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const PepperScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, (sh === 'A' || sh === 'F' ? 4 : 1.5) + hit(t, T.squeeze, 8, 6) + hit(t, T.headaches, 12, 4));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const hot = sh === 'A' || sh === 'F';
  const mouth = headPt(g, [0, 14]);
  const pep = pepperAt(g);
  const hc = headPt(g, [0, 0]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      {hot ? <Layer cam={cam} z={1000}><W>
        <EarSteam g={g} tau={tau} />
        <Fire x={mouth[0] - 30} y={mouth[1] + 10} tau={tau} s={0.5} />
        <Pepper x={pep.x} y={pep.y} a={pep.a} s={0.62} />
        <Sweat x={hc[0] - 52} y={hc[1] - 30 + 40 * mod(tau * 0.8, 1)} s={0.8} raw />
      </W></Layer> : null}
      {sh === 'C' ? <Layer cam={cam} z={1000}><W>
        {t < T.headaches ? <Pepper x={110} y={-230} a={-30} s={0.7} /> : null}
        <Bolts g={g} t={t} s={popIn(t, T.headaches, 0.2)} />
      </W></Layer> : null}
      {thumb ? null : <>
        {sh === 'A' ? <>
          <Panel s={0.5 * popIn(t, T.squeeze - 0.1, 0.3)} title="YOUR BRAIN" cx={860} cy={560}><Arteries t={t} k={1 - seg(t, T.squeeze, T.brain)} /></Panel>
          <BigWord text="SQUEEZE" top={1560} s={popIn(t, T.squeeze, 0.2)} color={RED} size={170} rot={-6} />
        </> : null}
        {sh === 'B' ? <><Panel s={popIn(t, CUT_B + 0.02, 0.3)} title="YOUR MOUTH"><Mouth t={t} /></Panel>
          <BigWord text="NOT BURNING" top={1110} s={popIn(t, T.actually, 0.22) * (t < T.tricks ? 1 : 0)} color="#FFFFFF" size={110} rot={-4} />
          <BigWord text="TRICKED" top={1110} s={popIn(t, T.tricks, 0.2)} color={GOLD} size={150} rot={-5} /></> : null}
        {sh === 'C' ? <>
          <Card t={t} at={T.man} until={T.headaches} top="REAL STORY" big="PEPPER CONTEST" y={560} fs={90} />
          <Card t={t} at={T.hospital} until={CUT_D} top="HEADACHES SO BAD" big="HOSPITAL" y={560} color="#FFFFFF" />
          <BigWord text="HEADACHES" top={1600} s={popIn(t, T.headaches, 0.2)} color={GOLD} size={130} rot={-5} />
        </> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="HIS BRAIN"><Arteries t={t} k={1 - seg(t, T.arteries, T.narrowed + 0.2)} /></Panel>
          <BigWord text="NARROWED" top={1110} s={popIn(t, T.narrowed, 0.2)} color={RED} size={150} rot={-5} /></> : null}
        {sh === 'F' ? <BigWord text="JUST SMELL IT" top={1560} s={popIn(t, T.maybe, 0.2) * (tau < -0.45 ? 1 : 0)} color={GREEN} size={120} rot={-4} /> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you ate the world's hottest pepper??" handle="@spicy_doodle" likes="4.4K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="What's the hottest thing you've eaten?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const pepperCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the fire
    {f: 'blast_short.wav', at: 0, db: -10}, {f: 'chomp.wav', at: 0.02, db: -10}, {f: 'sizzle.wav', at: 0.1, db: -20, to: 3.5}, {f: 'kettle.wav', at: 0.4, db: -26, to: 2.0},
    {f: 'stretch.wav', at: T.squeeze, db: -14},
    // B: the mouth
    {f: 'whoosh_slow.wav', at: CUT_B, db: -18}, {f: 'record_scratch.wav', at: T.actually, db: -16}, {f: 'alarm.wav', at: T.tricks, db: -24, to: 1.4},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // C: the contest + thunderclap headaches
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'crowd_cheer.wav', at: T.contest, db: -24, to: 0.9}, {f: 'thunder.wav', at: T.headaches, db: -12}, {f: 'beep.wav', at: T.hospital, db: -20},
    // D: narrowed
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, {f: 'heartbeat_fast.wav', at: CUT_D + 0.1, db: -20, to: 2.0}, {f: 'slide_down.wav', at: T.narrowed, db: -16},
    // F: back to the bite (frame 0's blast is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'sizzle.wav', at: CUT_F + 0.1, db: -22, to: 1.5}, {f: 'pop.wav', at: T.maybe, db: -16},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const PepperFx: React.FC = () => <SoundLayer cues={pepperCues()} />;
export const PepperVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<PepperScene t={0} uid="s" />}>
        <PepperScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="pepper/vo/tight.mp3" voiceAt={0.1} cues={pepperCues()} />
    </AbsoluteFill>
  );
};
export const PepperWide: React.FC = () => <WideFit.Provider value={0.72}><PepperVideo /></WideFit.Provider>;
