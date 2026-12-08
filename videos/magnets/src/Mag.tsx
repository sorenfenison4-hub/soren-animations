// "What if you swallowed two tiny magnets?" - wider "What if...?" niche test #22 (research/2026-12-08-findings.md).
// Frame 0: close on him, mouth wide open, two shiny ball magnets whirling around each other right in front of it, sparks and field
// lines (ZAP). 2.4 a gut X-ray bubble: HOLES. 3.9 one magnet rides through the whole gut and out: PASSES. 6.25 two magnets in two
// loops find each other through the walls: CLACK. 10.45 they pinch the walls, the tissue goes dark: TISSUE DIES. 13.6 doctors CUT THEM
// OUT. 15.25 back to the open mouth = frame 0 ("So keep magnets out of your mouth.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, XNAVY, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s, tempo 1.12, word times in src/data/words.json. Last word ends ~17.1 s.
export const DURATION = 1044 / FPS;   // 17.40 s
export const TLAST = (1044 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  punch: wt(7), gut: wt(11), one: wt(12), passes: wt(16), two: wt(19), find: wt(21), walls: wt(26), loops: wt(30), pinch: wt(35),
  tissue: wt(42), dies: wt(43), doctors: wt(44), cut: wt(48), keep: wt(52), cta: 8.4,
};
const CUT_B = 3.9, CUT_C = 6.25, CUT_D = 10.45, CUT_E = 13.6, CUT_F = 15.25;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;
const BG = '#E3E8F7', GUT = '#F2A7B4', GUT_DK = '#D27A8E', DEAD = '#5A3A44', GREEN = '#3DBB61';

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
const Ball: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <g>
  <circle cx={x} cy={y} r={r} fill="#AEB8C4" stroke={INK} strokeWidth={Math.max(3, r * 0.22)} />
  <circle cx={x + r * 0.15} cy={y + r * 0.15} r={r * 0.65} fill="#8D98A6" />
  <ellipse cx={x - r * 0.35} cy={y - r * 0.38} rx={r * 0.3} ry={r * 0.2} fill="#FFFFFF" transform={`rotate(-35 ${x - r * 0.35} ${y - r * 0.38})`} />
</g>;
/** two magnets whirling round each other with a spark + field lines */
const Pair: React.FC<{x: number; y: number; tau: number; r: number}> = ({x, y, tau, r}) => {
  const a = tau * 5, d = r * 1.9;
  const p1 = [x + d * Math.cos(a), y + d * 0.55 * Math.sin(a)], p2 = [x - d * Math.cos(a), y - d * 0.55 * Math.sin(a)];
  return <g>
    {[1.7].map((k, i) => <ellipse key={i} cx={x} cy={y} rx={d * k} ry={d * k * 0.45} transform={`rotate(${(a * 57.3 * 0.2) % 360} ${x} ${y})`} fill="none" stroke="#5B7BE0" strokeWidth={5} strokeDasharray="14 12" opacity={0.7} />)}
    <Ball x={p1[0]} y={p1[1]} r={r} /><Ball x={p2[0]} y={p2[1]} r={r} />
    {Math.sin(tau * 13) > 0.2 ? <path d={`M ${x - 18} ${y - 10} L ${x - 2} ${y + 4} L ${x - 8} ${y + 8} L ${x + 16} ${y + 22}`} stroke="#FFD43B" strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" /> : null}
  </g>;
};
const Tube: React.FC<{d: string; w?: number; c?: string}> = ({d, w = 70, c = GUT}) => <g>
  <path d={d} stroke={INK} strokeWidth={w + 14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  <path d={d} stroke={GUT_DK} strokeWidth={w * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
</g>;
const ROWS = [-180, -60, 60, 180];
const SERP = 'M -330 -180 L 200 -180 Q 260 -180 260 -120 Q 260 -60 200 -60 L -200 -60 Q -260 -60 -260 0 Q -260 60 -200 60 L 200 60 Q 260 60 260 120 Q 260 180 200 180 L -330 180';
/** one magnet riding the whole gut */
const OneMagnet: React.FC<{t: number}> = ({t}) => {
  const u = seg(t, CUT_B + 0.3, CUT_C - 0.1) * 4; const row = Math.min(3, Math.floor(u)), f = u - row;
  const x = row % 2 === 0 ? lerp(-260, 230, f) : lerp(230, -230, f), y = ROWS[row];
  const ok = popIn(t, T.passes, 0.25);
  return <g>
    <Tube d={SERP} />
    <Ball x={x} y={y} r={22} />
    {ok > 0.01 ? <g transform={`translate(0 0) scale(${ok})`}><circle r={70} fill={GREEN} stroke={INK} strokeWidth={8} />
      <path d="M -30 0 L -8 24 L 32 -22" stroke="#FFFFFF" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> : null}
  </g>;
};
/** two loops, two magnets pulled together through the walls; pinch 0..1, dead 0..1 */
const TwoLoops: React.FC<{t: number; pull: number; dead: number; zoom?: number; out?: number}> = ({t, pull, dead, zoom = 1, out = 0}) => {
  const gy = 85 * zoom, w = 120 * zoom;
  const y1 = lerp(-gy - 10 * zoom, -36 * zoom, pull), y2 = lerp(gy + 10 * zoom, 36 * zoom, pull);
  return <g>
    <Tube d={`M -330 ${-gy} L 330 ${-gy}`} w={w} />
    <Tube d={`M -330 ${gy} L 330 ${gy}`} w={w} />
    {dead > 0.01 ? <g opacity={dead}>
      <ellipse cx={0} cy={-gy + w * 0.42} rx={60 * zoom} ry={18 * zoom} fill={DEAD} />
      <ellipse cx={0} cy={gy - w * 0.42} rx={60 * zoom} ry={18 * zoom} fill={DEAD} />
      <rect x={-60 * zoom} y={-gy + w * 0.5} width={120 * zoom} height={2 * gy - w} fill={DEAD} />
    </g> : null}
    <Ball x={0 + 4 * Math.sin(t * 30) * pull * (1 - pull)} y={y1 - 420 * out} r={26 * zoom} />
    <Ball x={0} y={y2 - 420 * out} r={26 * zoom} />
    {pull < 0.95 ? [0, 1, 2].map((i) => <path key={i} d={`M ${-30 + 30 * i} ${y1 + 30 * zoom} L ${-30 + 30 * i} ${y2 - 30 * zoom}`} stroke="#FFD43B" strokeWidth={6} strokeDasharray="10 10" opacity={0.8} />) : null}
  </g>;
};
const Holes: React.FC<{t: number}> = ({t}) => {
  const h = seg(t, T.punch, T.punch + 0.3);
  return <g>
    <Tube d={SERP} />
    {h > 0.01 ? [[60, -60], [60, 60], [-120, -180]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={30 * h} fill={INK} /><circle cx={x} cy={y} r={20 * h} fill={DEAD} /></g>) : null}
  </g>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
const openGuy = (tau: number): GS => ({...G0, x: 0, y: -84, mood: 'shock', look: [0.2, 0.5], tilt: -6 + 2 * Math.sin(tau * 3), hA: [-90, -40], hB: [90, -40], wig: 0.4, sq: 0.08});
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return openGuy(hold0(t));
  if (sh === 'F') return openGuy(hold0(t - TLAST));
  const base: GS = {...G0, x: 0, y: -84, look: [0, -0.6], tilt: 3 * Math.sin(t * 2)};
  if (sh === 'B') return {...base, mood: 'happy', hA: [-80, -10], hB: [80, -10]};
  if (sh === 'C') return {...base, mood: 'worry', hA: [-50, 0], hB: [50, -4]};
  if (sh === 'D') return {...base, mood: 'oof', hA: [-50, 0], hB: [50, -4], wig: 0.8};
  return {...base, mood: 'sad', hA: [-50, 0], hB: [50, -4]};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 0.8, CUT_B);
    const k = Math.exp(lerp(Math.log(2.7), Math.log(3.0), u)); return {x: 0, y: lerp(-205, -200, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -512, k: 1.4}, {t: CUT_C - 0.001, x: 0, y: -512, k: 1.45},
    {t: CUT_C, x: 0, y: -500, k: 1.45}, {t: CUT_D - 0.001, x: 0, y: -500, k: 1.5},
    {t: CUT_D, x: 0, y: -512, k: 1.4}, {t: CUT_E - 0.001, x: 0, y: -512, k: 1.45},
    {t: CUT_E, x: 0, y: -500, k: 1.45}, {t: CUT_F - 0.001, x: 0, y: -500, k: 1.5},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const MagScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, 1.5 + hit(t, T.punch, 10, 6) + hit(t, T.find + 0.25, 8, 7) + hit(t, T.dies, 8, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const open = sh === 'A' || sh === 'F';
  const m = headPt(g, [118, 40]);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      {open ? <Layer cam={cam} z={1000}><W><Pair x={m[0]} y={m[1]} tau={tau} r={19} /></W></Layer> : null}
      {thumb ? null : <>
        {sh === 'A' ? <>
          <Panel s={0.5 * popIn(t, T.punch - 0.1, 0.3)} title="YOUR GUT" cx={820} cy={620}><Holes t={t} /></Panel>
          <BigWord text="2 MAGNETS" top={1560} s={popIn(t, 0.55, 0.22) * (t < T.punch ? 1 : 0)} color="#FFFFFF" size={130} rot={-4} />
          <BigWord text="HOLES" top={1560} s={popIn(t, T.punch, 0.2)} color={RED} size={200} rot={-6} />
        </> : null}
        {sh === 'B' ? <><Panel s={popIn(t, CUT_B + 0.02, 0.3)} title="1 MAGNET"><OneMagnet t={t} /></Panel>
          <BigWord text="PASSES" top={1110} s={popIn(t, T.passes, 0.22)} color={GREEN} size={140} rot={-4} /></> : null}
        {sh === 'C' ? <><Panel s={popIn(t, CUT_C + 0.02, 0.3)} title="2 MAGNETS"><TwoLoops t={t} pull={seg(t, T.find - 0.3, T.find + 0.25)} dead={0} /></Panel>
          <BigWord text="THROUGH THE WALLS" top={1110} s={popIn(t, T.walls, 0.22)} color={GOLD} size={88} rot={-4} /></> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="PINCHED"><TwoLoops t={t} pull={1} dead={seg(t, T.tissue - 0.2, T.dies + 0.3)} zoom={1.5} /></Panel>
          <BigWord text="TISSUE DIES" top={1110} s={popIn(t, T.dies, 0.2)} color={RED} size={130} rot={-5} /></> : null}
        {sh === 'E' ? <>
          <Panel s={popIn(t, CUT_E + 0.02, 0.3)} title="SURGERY"><TwoLoops t={t} pull={1} dead={1} zoom={1.5} out={seg(t, T.cut, T.cut + 0.45)} /></Panel>
          <BigWord text="CUT THEM OUT" top={1110} s={popIn(t, T.cut, 0.2)} color={GOLD} size={110} rot={-4} />
        </> : null}
        {sh === 'F' ? <BigWord text="KEEP THEM OUT" top={1560} s={popIn(t, T.keep, 0.2) * (tau < -0.45 ? 1 : 0)} color={GREEN} size={120} rot={-4} /> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you swallowed magnets??" handle="@fridge_doodle" likes="3.6K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="Ever swallowed something you shouldn't?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const magCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the magnets zapping
    {f: 'zap.wav', at: 0, db: -8}, {f: 'hum.wav', at: 0.05, db: -22, to: 3.6}, {f: 'gulp.wav', at: 1.6, db: -14}, {f: 'squelch.wav', at: T.punch, db: -10},
    // B: one passes
    {f: 'whoosh_slow.wav', at: CUT_B, db: -18}, {f: 'slide_down.wav', at: CUT_B + 0.4, db: -20}, {f: 'correct.wav', at: T.passes, db: -16},
    // C: two find each other
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'clack.wav', at: T.find + 0.25, db: -8},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: pinched
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, {f: 'strain.mp3', at: T.pinch, db: -20, to: 1.4}, {f: 'thud.wav', at: T.dies, db: -12},
    // E: surgery
    {f: 'whoosh_slow.wav', at: CUT_E, db: -18}, {f: 'beep.wav', at: T.doctors, db: -20}, {f: 'shing.wav', at: T.cut, db: -16},
    // F: back to the open mouth (frame 0's zap is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'hum.wav', at: CUT_F + 0.1, db: -24, to: 1.8}, {f: 'pop.wav', at: T.keep, db: -16},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const MagFx: React.FC = () => <SoundLayer cues={magCues()} />;
export const MagVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<MagScene t={0} uid="s" />}>
        <MagScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="magnets/vo/tight.mp3" voiceAt={0.1} cues={magCues()} />
    </AbsoluteFill>
  );
};
export const MagWide: React.FC = () => <WideFit.Provider value={0.72}><MagVideo /></WideFit.Provider>;
