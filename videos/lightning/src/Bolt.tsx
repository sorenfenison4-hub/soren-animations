// "What if you got struck by lightning?" - wider "What if...?" niche test #12 (research/2026-12-08-findings.md). All in code.
// Frame 0: a bolt hits his head, his skeleton flashes through his body, hair on end (THUNDER + ZAP). 2.6 a thermometer to
// ~30,000 °C. 4.95 the Sun (5,500 °C) vs the bolt: x5. 7.7 X-ray heart, the beat line goes flat (HEART STOPS). 9.2 ten little
// heads: 9 OUT OF 10 SURVIVE. 12.4 flashover: the current runs over his skin. 14.55 a fern-shaped mark on his chest. 15.6 the
// strike again = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.1), word times in src/data/words.json. Last word ends 16.87 s.
export const DURATION = 1021 / FPS;   // 17.02 s: the frame before the last (1019) is on boil wobble 0, like frame 0
export const TLAST = (1021 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  air: wt(6), thirty: wt(11), degrees: wt(13), five: wt(15), sun: wt(23), stop: wt(26), heart: wt(28), nine: wt(31), survive: wt(39),
  current: wt(43), skin: wt(47), mark: wt(52), fern: wt(56), cta: 9.6,
};
const CUT_B = 2.6, CUT_C = 4.95, CUT_D = 7.7, CUT_E = 9.2, CUT_F = 12.4, CUT_G = 14.55, CUT_H = 15.6;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';
const CUTS: [number, Shot][] = [[CUT_H, 'H'], [CUT_G, 'G'], [CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SKY = '#5B6B8C', CLOUD = '#3B4256', BOLT = '#FFE14A', XNAVY = '#151C40', XBONE = '#E8EEFF', FERN = '#E0605A';

// ====================================================================================================================
// props
// ====================================================================================================================
/** zigzag bolt from (x0,y0) to (x1,y1); seed changes the shape */
const boltD = (x0: number, y0: number, x1: number, y1: number, seed: number, n = 9, amp = 60) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, j = i === 0 || i === n ? 0 : (rnd(seed * 13 + i) - 0.5) * 2 * amp;
    pts.push(`${(lerp(x0, x1, u) + j).toFixed(1)} ${lerp(y0, y1, u).toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ');
};
const Bolt: React.FC<{x0: number; y0: number; x1: number; y1: number; seed: number; w?: number}> = ({x0, y0, x1, y1, seed, w = 1}) => {
  const d = boltD(x0, y0, x1, y1, seed);
  return <g>
    <path d={d} stroke={BOLT} strokeOpacity={0.35} strokeWidth={70 * w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} stroke={INK} strokeWidth={34 * w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} stroke={BOLT} strokeWidth={22 * w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    <path d={d} stroke="#FFFFFF" strokeWidth={7 * w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
  </g>;
};
const Cloud: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {[[-300, 30, 150], [-130, -40, 190], [80, -20, 200], [280, 40, 150], [0, 70, 170]].map(([cx, cy, r], i) => <circle key={'o' + i} cx={cx} cy={cy} r={r + 9} fill={INK} />)}
    {[[-300, 30, 150], [-130, -40, 190], [80, -20, 200], [280, 40, 150], [0, 70, 170]].map(([cx, cy, r], i) => <circle key={'f' + i} cx={cx} cy={cy} r={r} fill={CLOUD} />)}
  </g>
);
/** the cartoon X-ray: navy body with white bones, drawn over the guy (world coords) */
const Skeleton: React.FC<{g: GS}> = ({g}) => {
  const hp = (p: [number, number]): [number, number] => [g.x + p[0], g.y + p[1]];
  const head = headPt(g, [0, 0]);
  const bone = (a: [number, number], b: [number, number], k: string) => <path key={k} d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={XBONE} strokeWidth={13} strokeLinecap="round" />;
  const shA = hp([-38, -90]), shB = hp([38, -90]), hip = hp([0, 0]);
  return <g>
    {bone(hp([0, -100]), hip, 'sp')}
    {[0, 1, 2, 3].map((i) => <path key={'r' + i} d={`M ${hip[0] - 34} ${hip[1] - 82 + i * 18} Q ${hip[0]} ${hip[1] - 70 + i * 18} ${hip[0] + 34} ${hip[1] - 82 + i * 18}`} stroke={XBONE} strokeWidth={8} fill="none" strokeLinecap="round" />)}
    {bone(shA, hp(g.hA), 'aa')}{bone(shB, hp(g.hB), 'ab')}
    {bone(hp([-18, 6]), hp(g.fA), 'la')}{bone(hp([18, 6]), hp(g.fB), 'lb')}
    <ellipse cx={hip[0]} cy={hip[1] + 4} rx={34} ry={14} fill={XBONE} />
    <g transform={`translate(${head[0]} ${head[1]})`}>
      <circle r={50} fill={XBONE} />
      <ellipse cx={-18} cy={-4} rx={13} ry={15} fill={XNAVY} /><ellipse cx={18} cy={-4} rx={13} ry={15} fill={XNAVY} />
      <path d="M -4 18 L 0 10 L 4 18 Z" fill={XNAVY} />
      <path d="M -22 32 L 22 32 M -14 28 L -14 38 M -4 28 L -4 38 M 6 28 L 6 38 M 16 28 L 16 38" stroke={XNAVY} strokeWidth={4} />
    </g>
  </g>;
};
/** hair on end: spikes on top of the head */
const Spikes: React.FC<{g: GS; tau: number}> = ({g, tau}) => <g>
  {Array.from({length: 7}, (_, i) => { const a = -60 + i * 20, r0 = headPt(g, [Math.sin(a * Math.PI / 180) * 62, -Math.cos(a * Math.PI / 180) * 62]),
    r1 = headPt(g, [Math.sin(a * Math.PI / 180) * (100 + 8 * Math.sin(tau * 40 + i)), -Math.cos(a * Math.PI / 180) * (100 + 8 * Math.sin(tau * 40 + i))]);
    return <path key={i} d={`M ${r0[0]} ${r0[1]} L ${r1[0]} ${r1[1]}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />; })}
</g>;
/** Lichtenberg fern on his chest (world coords) */
const Fern: React.FC<{g: GS; p: number}> = ({g, p}) => {
  const o = [g.x - 6, g.y - 20];
  const br = (x: number, y: number, a: number, len: number, d: number, k: string): React.ReactNode[] => {
    if (d > 3 || len < 6) return [];
    const r = (a * Math.PI) / 180, x2 = x + Math.cos(r) * len * p, y2 = y + Math.sin(r) * len * p;
    return [<path key={k} d={`M ${x.toFixed(1)} ${y.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`} stroke={FERN} strokeWidth={7 - d * 1.5} strokeLinecap="round" />,
      ...br(x2, y2, a - 32, len * 0.62, d + 1, k + 'a'), ...br(x2, y2, a + 30, len * 0.62, d + 1, k + 'b'), ...br(x2, y2, a + 2, len * 0.7, d + 1, k + 'c')];
  };
  return <g>{br(o[0], o[1], -100, 40, 0, 'f')}{br(o[0], o[1], -40, 34, 1, 'g')}{br(o[0], o[1], -150, 34, 1, 'h')}</g>;
};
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
/** thermometer (screen space) */
const Thermo: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const v = seg(t, T.thirty - 0.1, T.degrees + 0.2), n = Math.round(30000 * v / 500) * 500;
  return <div style={{position: 'absolute', left: 800, top: 980, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={240} height={820} viewBox="-120 -420 240 820">
      <rect x={-46} y={-380} width={92} height={640} rx={46} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
      <circle cx={0} cy={300} r={90} fill={RED} stroke={INK} strokeWidth={10} />
      <rect x={-28} y={260 - 610 * v} width={56} height={40 + 610 * v} fill={RED} />
    </svg>
    <div style={{position: 'absolute', left: 60, top: 760, transform: 'translate(-50%,0) rotate(-4deg)', fontFamily: FONT, fontWeight: 900, fontSize: 84, color: '#FFFFFF',
      WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{n.toLocaleString('en-US')} °C</div>
  </div>;
};
/** the Sun vs the bolt (screen space) */
const SunVsBolt: React.FC<{t: number}> = ({t}) => {
  const a = popIn(t, CUT_C + 0.05, 0.3), b = popIn(t, CUT_C + 0.3, 0.3), x5 = popIn(t, T.five, 0.22);
  const look = t > T.sun ? 'worry' : 'smug';
  return <>
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      <g transform={`translate(300 880) scale(${a})`}>
        {Array.from({length: 12}, (_, i) => <path key={i} d="M 0 -200 L 0 -250" stroke="#F2A93B" strokeWidth={20} strokeLinecap="round" transform={`rotate(${i * 30 + t * 10})`} />)}
        <circle r={170} fill="#FFD43B" stroke={INK} strokeWidth={10} />
        <ellipse cx={-55} cy={-20} rx={18} ry={look === 'worry' ? 26 : 12} fill={INK} /><ellipse cx={55} cy={-20} rx={18} ry={look === 'worry' ? 26 : 12} fill={INK} />
        <path d={look === 'worry' ? 'M -50 70 Q 0 40 50 70' : 'M -50 50 Q 0 90 50 50'} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(800 900) scale(${b})`}><Bolt x0={-30} y0={-330} x1={20} y1={260} seed={Math.floor(t * 12)} w={1.2} /></g>
    </svg>
    <BigWord text="5,500 °C" left={300} top={1180} s={a} color="#FFFFFF" size={80} rot={-3} />
    <BigWord text="30,000 °C" left={800} top={1260} s={b} color={BOLT} size={80} rot={3} />
    <BigWord text="x5" left={560} top={620} s={x5} color={RED} size={190} rot={-8} />
  </>;
};
/** X-ray heart with the beat line (screen space) */
const Heart: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const flat = t > T.stop + 0.1, beat = flat ? 1 : 1 + 0.08 * Math.max(0, Math.sin(t * 14));
  const ecg = flat ? 'M -180 120 L 180 120' : 'M -180 120 L -80 120 L -60 80 L -40 170 L -20 120 L 60 120 L 80 80 L 100 170 L 120 120 L 180 120';
  return <div style={{position: 'absolute', left: 540, top: 760, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={520} height={520} viewBox="-260 -260 520 520">
      <circle r={246} fill={XNAVY} stroke={INK} strokeWidth={14} />
      <g transform={`translate(0 -40) scale(${beat})`}><path d="M 0 60 C -150 -30 -110 -150 -40 -120 C -15 -110 0 -90 0 -70 C 0 -90 15 -110 40 -120 C 110 -150 150 -30 0 60 Z" fill={flat ? '#8FA0D8' : '#FF7A7A'} stroke="#FFFFFF" strokeWidth={6} /></g>
      <path d={ecg} stroke={flat ? RED : '#7CFF9A'} strokeWidth={9} fill="none" strokeLinejoin="round" />
      <text x={0} y={-200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">X-RAY</text>
    </svg>
  </div>;
};
/** ten little heads, nine fine (screen space) */
const TenHeads: React.FC<{t: number}> = ({t}) => <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
  {Array.from({length: 10}, (_, i) => { const s = popIn(t, CUT_E + 0.1 + i * 0.07, 0.25), x = 160 + (i % 5) * 190, y = 760 + Math.floor(i / 5) * 230;
    const ok = i !== 7 || t < T.nine + 0.2, tick = popIn(t, T.survive + i * 0.04, 0.2);
    return s > 0.01 ? <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={70} fill={ok ? '#FFFFFF' : '#B9B9B9'} stroke={INK} strokeWidth={8} />
      {ok ? <><circle cx={-22} cy={-8} r={9} fill={INK} /><circle cx={22} cy={-8} r={9} fill={INK} /><path d="M -24 22 Q 0 42 24 22" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /></>
        : <path d="M -32 -20 L -12 0 M -12 -20 L -32 0 M 12 -20 L 32 0 M 32 -20 L 12 0 M -20 30 L 20 30" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
      {ok && tick > 0.01 ? <g transform={`translate(48 48) scale(${tick})`}><circle r={30} fill="#3DBB61" stroke={INK} strokeWidth={6} /><path d="M -13 0 L -3 11 L 14 -10" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> : null}
    </g> : null; })}
</svg>;

// ====================================================================================================================
// states
// ====================================================================================================================
const struck = (tau: number): GS => ({...G0, x: 0, y: -84, mood: 'shock', look: [0, -0.4], tilt: 3 * Math.sin(tau * 50), hA: [-120, -120 + 10 * Math.sin(tau * 45)], hB: [120, -120 + 10 * Math.sin(tau * 47)], fA: [-44, 70], fB: [44, 70], wig: 1, sq: 0.03 * Math.sin(tau * 60)});
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'B') return struck(hold0(t));
  if (sh === 'C' || sh === 'D') return {...G0, x: 0, y: -84, mood: 'dizzy', look: [0, 0], hA: [-80, -10], hB: [80, -10]};
  if (sh === 'E') return {...G0, x: 0, y: -84, mood: t > T.survive ? 'grin' : 'worry', look: [0, -0.4]};
  if (sh === 'F') return {...struck(t), mood: 'pop', hA: [-100, -60], hB: [100, -60]};
  if (sh === 'G') return {...G0, x: 0, y: -84, mood: 'pop', look: [0, 0.8], tilt: 8, hA: [-90, -30], hB: [90, -30]};
  return struck(hold0(t - TLAST));
};
/** X-ray flash on? (A, B, H) */
const xrayOn = (tau: number) => Math.floor((hold0(tau) + 1e-6) * 15) % 2 === 0;

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'H') { const tau = sh === 'H' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 0.9, CUT_B);
    const k = Math.exp(lerp(Math.log(1.75), Math.log(1.55), u)); return {x: 0, y: lerp(-300, -330, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 180, y: -380, k: 1.2}, {t: CUT_C - 0.001, x: 180, y: -380, k: 1.25},
    {t: CUT_C, x: 0, y: -200, k: 1.4}, {t: CUT_D - 0.001, x: 0, y: -200, k: 1.4},
    {t: CUT_D, x: 0, y: -300, k: 1.3}, {t: CUT_E - 0.001, x: 0, y: -300, k: 1.35},
    {t: CUT_E, x: 0, y: -100, k: 1.3}, {t: CUT_F - 0.001, x: 0, y: -100, k: 1.3},
    {t: CUT_F, x: 0, y: -300, k: 1.6}, {t: CUT_G - 0.001, x: 0, y: -280, k: 1.75},
    {t: CUT_G, x: 0, y: -150, k: 3.2}, {t: CUT_H - 0.001, x: 0, y: -150, k: 3.4},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const BoltScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'H' ? hold0(t - TLAST) : sh === 'A' || sh === 'B' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.stop, 10, 6) + hit(t, CUT_F, 12, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const striking = sh === 'A' || sh === 'B' || sh === 'H';
  const xr = striking && xrayOn(tau);
  const top = headPt(g, [0, -64]);
  const seed = Math.floor((sh === 'H' || sh === 'A' || sh === 'B' ? tau : t) * 12 + 100);
  const gDraw: GS = xr ? {...g, body: XNAVY} as GS : g;
  const showWorld = sh !== 'C' && sh !== 'D' && sh !== 'E';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {striking ? <AbsoluteFill style={{background: BOLT, opacity: xr ? 0.22 : 0.08}} /> : null}
      <Layer cam={cam} z={1000}><W>
        <rect x={-4000} y={0} width={8000} height={3000} fill="#6E8B5B" stroke={INK} strokeWidth={8} />
        <Cloud x={0} y={-1000} />
      </W></Layer>
      <Layer cam={cam} z={1000}>
        {showWorld && (striking || sh === 'F') ? <W><Bolt x0={-40} y0={-940} x1={top[0]} y1={top[1]} seed={seed} /></W> : null}
        {showWorld ? <>
          <Guy t={tau} g={gDraw} />
          {xr ? <W><Skeleton g={g} /></W> : null}
          {striking || sh === 'F' ? <W><Spikes g={g} tau={tau} /></W> : null}
          {sh === 'F' ? <W>{[0, 1, 2, 3].map((i) => { const a = headPt(g, [-70, 0]), b = headPt(g, [70, 0]);
            const side = i % 2 ? 1 : -1; const x = side * (70 + 6 * Math.sin(t * 30 + i));
            return <path key={i} d={boltD(side > 0 ? b[0] : a[0], a[1], g.x + x, g.y + 80, Math.floor(t * 15) + i * 7, 6, 14)} stroke={BOLT} strokeWidth={9} fill="none" strokeLinejoin="round" />; })}</W> : null}
          {sh === 'G' ? <W><Fern g={g} p={seg(t, CUT_G + 0.1, T.mark + 0.2)} /></W> : null}
        </> : null}
        {sh === 'C' || sh === 'D' || sh === 'E' ? <Guy t={t} g={{...g, x: sh === 'E' ? 0 : 250, y: sh === 'E' ? 360 : 260, s: 0.8}} /> : null}
      </Layer>
      {thumb ? null : <>
        {sh === 'B' ? <Thermo t={t} s={popIn(t, CUT_B + 0.05, 0.3)} /> : null}
        {sh === 'C' ? <SunVsBolt t={t} /> : null}
        {sh === 'D' ? <><Heart t={t} s={popIn(t, CUT_D + 0.05, 0.3)} /><BigWord text="HEART STOPS" top={1220} s={popIn(t, T.stop + 0.1, 0.22)} color={RED} size={120} rot={-5} /></> : null}
        {sh === 'E' ? <><TenHeads t={t} /><Card t={t} at={T.nine} until={CUT_F} top="STRUCK AND LIVED" big="9 OUT OF 10" y={500} fs={110} /></> : null}
        {sh === 'F' ? <BigWord text="OVER THE SKIN" top={1560} s={popIn(t, T.skin - 0.1, 0.22)} color={BOLT} size={110} rot={-5} /> : null}
        {sh === 'G' ? <BigWord text="FERN MARK" top={1560} s={popIn(t, T.mark, 0.22)} color={FERN} size={130} rot={-5} /> : null}
        {sh === 'A' || (sh === 'H' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'H' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'H' ? 0 : t} text="what if you got struck by lightning??" handle="@zappy_doodle" likes="6.1K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={300} />
        <CommentAsk t={t} at={CUT_F + 0.1} until={TLAST - 0.6} text="Would you stand outside in a storm?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const boltCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): thunder + zap
    {f: 'thunder.wav', at: 0, db: -6}, {f: 'zap.wav', at: 0.02, db: -8}, {f: 'buzz.wav', at: 0.3, db: -20, to: CUT_B + 1.2},
    // B: heat
    {f: 'whoosh.wav', at: CUT_B, db: -20}, {f: 'heart_up.wav', at: T.thirty - 0.1, db: -18}, {f: 'sizzle.wav', at: T.thirty, db: -20, to: 1.4},
    // C: the Sun
    {f: 'pop.wav', at: CUT_C + 0.05, db: -16}, {f: 'pop.wav', at: CUT_C + 0.3, db: -16}, {f: 'boing.wav', at: T.five, db: -16},
    // D: heart stops
    {f: 'heartbeat_fast.wav', at: CUT_D, db: -16, to: T.stop + 0.1 - CUT_D}, {f: 'beep.wav', at: T.stop + 0.1, db: -14, to: 1.0},
    // E: nine out of ten
    {f: 'pop.wav', at: CUT_E + 0.1, db: -18}, {f: 'correct.wav', at: T.survive, db: -14}, {f: 'crowd_cheer.wav', at: T.survive + 0.1, db: -22, to: 1.2},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // F: flashover
    {f: 'thunder.wav', at: CUT_F, db: -12}, {f: 'zap.wav', at: CUT_F + 0.02, db: -14}, {f: 'buzz.wav', at: CUT_F + 0.2, db: -22, to: 1.8},
    // G: fern
    {f: 'scribble.wav', at: CUT_G + 0.1, db: -18}, {f: 'ding.mp3', at: T.mark, db: -16},
    // H: back to the strike (frame 0's thunder is the next loop's first sound)
    {f: 'zap.wav', at: CUT_H, db: -14}, {f: 'buzz.wav', at: CUT_H + 0.1, db: -22},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const BoltFx: React.FC = () => <SoundLayer cues={boltCues()} />;
export const BoltVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<BoltScene t={0} uid="s" />}>
        <BoltScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="lightning/vo/tight.mp3" voiceAt={0.1} cues={boltCues()} />
    </AbsoluteFill>
  );
};
export const BoltWide: React.FC = () => <WideFit.Provider value={0.72}><BoltVideo /></WideFit.Provider>;
