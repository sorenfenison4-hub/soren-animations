// "What if you drank seawater?" - wider "What if...?" niche test #11 (research/2026-12-08-findings.md). All in code.
// Frame 0: stranded on a tiny raft, he gulps a tin cup of seawater (SPLASH + GULP). 2.9 the THIRST meter jumps to MAX and
// his face dries up (close-up). 3.6 the cup cut open: salt crystals, 3.5 % SALT. 6.3 X-ray kidneys + bars: the sea is
// saltier than his pee can ever be (TOO SALTY). 8.7 IN 1 cup vs OUT: the pee cup passes the 1-cup line (MORE). 12.9 dried up,
// he scoops again. 14.4 back to the gulp = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key, Sea, Sweat,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, clamp, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.08), word times in src/data/words.json. Last word ends 15.79 s.
export const DURATION = 970 / FPS;    // 16.17 s: the frame before the last (968) is on boil wobble 0, like frame 0
export const TLAST = (970 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  thirst: wt(9), sea: wt(11), three: wt(14), percent: wt(18), salt: wt(19), kidneys: wt(21), pee: wt(24), salty: wt(26),
  flush: wt(29), cup: wt(32), sea2: wt(34), pee2: wt(36), more: wt(38), water: wt(43), thirst2: wt(46), drinks: wt(52),
  cta: 9.2,
};
const CUT_B = 3.6, CUT_C = 6.3, CUT_D = 8.65, CUT_E = 12.9, CUT_F = 14.4;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const GULP = 0.9;

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SKY = '#CDEBFA', SEA = '#3FA7D6', SEA2 = '#2C86B8', WOOD = '#C98B4E', PEE = '#F4D35E', XNAVY = '#151C40', XBONE = '#DCE6FF';

// ====================================================================================================================
// props
// ====================================================================================================================
const Raft: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    {[-150, -75, 0, 75].map((lx) => <rect key={lx} x={lx} y={0} width={75} height={44} rx={20} fill={WOOD} stroke={INK} strokeWidth={7} />)}
    <path d="M -130 22 L 130 22" stroke="#8A5A2B" strokeWidth={6} />
  </g>
);
/** tin cup, origin at the rim centre, a = tilt in degrees (negative tips the water out to the left), fill 0..1 */
const Cup: React.FC<{x: number; y: number; a: number; s?: number; fill?: number; salt?: boolean; color?: string}> = ({x, y, a, s = 1, fill = 0.7, salt, color = SEA}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s})`}>
    <path d="M 46 20 Q 86 24 84 52 Q 82 78 44 80" stroke={INK} strokeWidth={9} fill="none" />
    <path d="M -50 0 L 50 0 L 42 110 Q 0 120 -42 110 Z" fill="#C9CED6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {fill > 0 ? <path d={`M ${-50 + 8 * (1 - fill)} ${110 - 110 * fill} L ${50 - 8 * (1 - fill)} ${110 - 110 * fill} L 42 108 Q 0 116 -42 108 Z`} fill={color} stroke={INK} strokeWidth={4} /> : null}
    {salt ? Array.from({length: 7}, (_, i) => <rect key={i} x={-34 + rnd(i) * 64} y={110 - 100 * fill + 14 + rnd(i + 9) * 80 * fill} width={9} height={9} fill="#FFFFFF" stroke={INK} strokeWidth={2} transform={`rotate(${(rnd(i + 3) * 90).toFixed(1)} ${(-30 + rnd(i) * 64).toFixed(1)} ${(110 - 100 * fill + 18 + rnd(i + 9) * 80 * fill).toFixed(1)})`} />) : null}
  </g>
);
const Sun: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(-420 -760)">
    {Array.from({length: 10}, (_, i) => <path key={i} d="M 0 -120 L 0 -160" stroke="#F2A93B" strokeWidth={14} strokeLinecap="round" transform={`rotate(${i * 36 + t * 12})`} />)}
    <circle r={96} fill="#FFD43B" stroke={INK} strokeWidth={9} />
  </g>
);
/** THIRST gauge (screen space), v 0..1 */
const Thirst: React.FC<{v: number; s: number; left?: number; top?: number}> = ({v, s, left = 150, top = 900}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={150} height={560} viewBox="-75 -290 150 560">
      <rect x={-44} y={-240} width={88} height={460} rx={40} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
      <rect x={-32} y={210 - 430 * v} width={64} height={430 * v} rx={28} fill={v > 0.85 ? RED : '#F2A93B'} />
      <text x={0} y={262} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={INK}>THIRST</text>
    </svg>
  </div>
) : null;
const Card: React.FC<{t: number; at: number; until: number; top: string; big: string; color?: string; y?: number; x?: number; fs?: number}> = ({t, at, until, top, big, color = GOLD, y = 560, x = 540, fs = 120}) => {
  const s = popIn(t, at, 0.25) * inS(t, at, until);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: color, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '10px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`}}>
    <div style={{fontSize: 46, color: INK}}>{top}</div>
    <div style={{fontSize: fs, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{big}</div>
  </div>;
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** X-ray circle with two kidneys; v = how hard they strain 0..1 */
const Kidneys: React.FC<{t: number; s: number; v: number; left?: number; top?: number; size?: number}> = ({t, s, v, left = 300, top = 640, size = 440}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, width: size, height: size, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={size} height={size} viewBox="-220 -220 440 440">
      <circle r={206} fill={XNAVY} stroke={INK} strokeWidth={12} />
      {[-1, 1].map((sd) => { const w = 1 + 0.04 * v * Math.sin(t * 30 + sd);
        return <g key={sd} transform={`translate(${sd * 80} 0) scale(${sd * w} ${w})`}>
          <path d="M -40 -90 Q -100 -90 -100 0 Q -100 90 -40 90 Q 10 90 10 40 Q -20 0 10 -40 Q 10 -90 -40 -90 Z" fill={v > 0.5 ? '#FF9A9A' : XBONE} stroke="#FFFFFF" strokeWidth={5} />
          <path d="M 4 0 L 50 0 L 50 160" stroke={XBONE} strokeWidth={10} fill="none" />
        </g>; })}
      <text x={0} y={-160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">X-RAY</text>
      <text x={0} y={178} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">KIDNEYS</text>
    </svg>
  </div>
) : null;
/** salt bars: the sea vs the saltiest pee kidneys can make */
const SaltBars: React.FC<{t: number; s: number}> = ({t, s}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 780, top: 660, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={440} height={560} viewBox="-220 -300 440 560">
      <rect x={-200} y={-290} width={400} height={540} rx={26} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
      <text x={0} y={-240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={INK}>SALTINESS</text>
      <rect x={-150} y={200 - 360 * seg(t, CUT_C + 0.2, CUT_C + 0.7)} width={120} height={360 * seg(t, CUT_C + 0.2, CUT_C + 0.7)} fill={SEA} stroke={INK} strokeWidth={6} />
      <rect x={30} y={200 - 250 * seg(t, T.pee, T.pee + 0.5)} width={120} height={250 * seg(t, T.pee, T.pee + 0.5)} fill={PEE} stroke={INK} strokeWidth={6} />
      <path d="M -180 -50 L 180 -50" stroke={RED} strokeWidth={7} strokeDasharray="18 12" opacity={seg(t, T.pee + 0.4, T.pee + 0.6)} />
      <text x={90} y={-64} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill={RED} opacity={seg(t, T.pee + 0.4, T.pee + 0.6)}>MAX</text>
      <text x={-90} y={238} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={INK}>SEA</text>
      <text x={90} y={238} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={INK}>YOUR PEE</text>
    </svg>
  </div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; cup?: {x: number; y: number; a: number; fill: number}; raftY: number};
const bob = (tau: number) => 7 * Math.sin(tau * 2.4);
/** frame 0 / F: gulping from the cup, tau = time from the loop's start */
const drinkState = (tau0: number): ST => {
  const tau = hold0(tau0);
  const ry = bob(tau);
  const p = 0.5 - 0.5 * Math.cos((2 * Math.PI * (tau + GULP * 0.5)) / GULP);  // 1 = tipped most at tau 0
  const him: GS = {...G0, x: 0, y: -84 + ry, mood: 'hold', look: [-0.2, -0.6], tilt: -6 - 8 * p, hA: [-70, -10], hB: [40, -170 - 10 * p], fA: [-30, 70], fB: [30, 70], sq: 0.05 * p};
  const m = headPt(him, [0, 18]);
  return {him, raftY: ry, cup: {x: m[0] + 30, y: m[1] - 26 - 6 * p, a: -70 - 25 * p, fill: 0.6}};
};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') {
    if (t < T.thirst - 0.12) return drinkState(t);
    const ry = bob(t), u = seg(t, T.thirst - 0.12, T.thirst + 0.1);
    const him: GS = {...G0, x: 0, y: -84 + ry, mood: 'oof', look: [0, 0], tilt: 4 * Math.sin(t * 9) * u, hA: [-70, -10], hB: [lerp(40, 90, u), lerp(-170, -40, u)], fA: [-30, 70], fB: [30, 70]};
    return {him, raftY: ry, cup: {x: lerp(60, 110, u), y: lerp(-300, -140, u) + ry, a: lerp(-80, 0, u), fill: 0.2}};
  }
  if (sh === 'B') return {him: {...G0, x: -230, y: -84 + bob(t), mood: 'focus', look: [1, 0.3], hA: [-70, -10], hB: [120, -60]}, raftY: bob(t)};
  if (sh === 'C') return {him: {...G0, x: 0, y: -84 + bob(t), mood: t > T.salty ? 'shock' : 'worry', look: [0, 0]}, raftY: bob(t)};
  if (sh === 'D') return {him: {...G0, x: 0, y: -84 + bob(t), mood: t > T.more ? 'oof' : 'worry', look: [t > T.pee2 ? 0.8 : -0.8, 0.3], hA: [-90, -40], hB: [90, -40]}, raftY: bob(t)};
  if (sh === 'E') { const ry = bob(t), reach = seg(t, T.thirst2 + 0.3, CUT_F - 0.1);
    const him: GS = {...G0, x: 0, y: -84 + ry, mood: reach > 0.3 ? 'focus' : 'oof', look: [0.6, 0.8], tilt: 10 * reach, hA: [-70, -10], hB: [lerp(90, 150, reach), lerp(-40, 40, reach)], fA: [-30, 70], fB: [30, 70]};
    return {him, raftY: ry, cup: {x: lerp(110, 170, reach), y: lerp(-140, -40, reach) + ry, a: lerp(0, 30, reach), fill: 0.1 + 0.5 * reach}}; }
  return drinkState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, T.thirst - 0.1, T.thirst + 0.25);
    const k = Math.exp(lerp(Math.log(2.0), Math.log(2.8), u)); return {x: lerp(20, 0, u), y: lerp(-250, -290, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -240, k: 1.6}, {t: CUT_C - 0.001, x: 0, y: -240, k: 1.7},
    {t: CUT_C, x: 0, y: -200, k: 1.4}, {t: CUT_D - 0.001, x: 0, y: -200, k: 1.45},
    {t: CUT_D, x: 0, y: -240, k: 1.25}, {t: CUT_E - 0.001, x: 0, y: -240, k: 1.3},
    {t: CUT_E, x: 30, y: -260, k: 1.9}, {t: CUT_F - 0.001, x: 30, y: -230, k: 1.75},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SeaScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const S = stateAt(t);
  const g = S.him;
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.thirst, 10, 6) + hit(t, T.salty, 8, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const sk = {
    thirsty: popIn(t, T.thirst, 0.22) * inS(t, T.thirst, CUT_B),
    salt: popIn(t, T.percent, 0.25) * inS(t, T.percent, CUT_C),
    xray: popIn(t, CUT_C + 0.05, 0.25) * inS(t, CUT_C, CUT_D),
    bars: popIn(t, CUT_C + 0.15, 0.25) * inS(t, CUT_C, CUT_D),
    tooSalty: popIn(t, T.salty, 0.2) * inS(t, T.salty, CUT_D),
    more: popIn(t, T.more, 0.2) * inS(t, T.more, CUT_E),
    drier: popIn(t, T.water, 0.2) * inS(t, T.water, CUT_E),
    again: popIn(t, T.thirst2, 0.22) * inS(t, T.thirst2, CUT_F),
  };
  // thirst gauge: on in A (a little below max, jumps to max) and E (max, blinking)
  const thirstV = sh === 'A' ? (t < T.thirst ? 0.6 + 0.04 * Math.sin(t * 3) : lerp(0.6, 1, seg(t, T.thirst, T.thirst + 0.25))) : sh === 'E' ? 1 : sh === 'F' ? 0.6 + 0.04 * Math.sin(tau * 3) : 0;
  const thirstS = sh === 'A' || sh === 'F' ? 1 : sh === 'E' ? popIn(t, CUT_E, 0.2) : 0;
  // D: the two cups (world, on the raft's left and right)
  const inFill = 0.85, outFill = 0.95 * seg(t, T.pee2, T.more + 0.4);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><W>
        <rect x={-4000} y={-4000} width={8000} height={4000} fill={SKY} />
        <Sun t={t} />
      </W></Layer>
      <Layer cam={cam} z={1000}>
        <Sea t={t} x0={-3000} x1={3000} fill={SEA2} op={1} amp={9} len={380} phase={1} />
        <W><Raft x={0} y={S.raftY} /></W>
        <Guy t={tau} g={g} />
        {S.cup ? <W><Cup x={S.cup.x} y={S.cup.y} a={S.cup.a} fill={S.cup.fill} /></W> : null}
        {sh === 'A' && t < T.thirst - 0.12 || sh === 'F' ? (() => { const m = headPt(g, [0, 18]); const p = 0.5 - 0.5 * Math.cos((2 * Math.PI * (tau + GULP * 0.5)) / GULP);
          return <W><path d={`M ${m[0] + 34} ${m[1] - 8} Q ${m[0] + 14} ${m[1] - 4} ${m[0] + 4} ${m[1]}`} stroke={SEA} strokeWidth={14 * p} strokeLinecap="round" fill="none" /></W>; })() : null}
        {sh === 'D' ? <W>
          <Cup x={-215} y={-200} a={0} s={1.4} fill={inFill} salt />
          <Cup x={215} y={-200} a={0} s={1.4} fill={outFill} color={PEE} />
          <path d={`M 145 ${-200 + 154 - 154 * inFill} L 290 ${-200 + 154 - 154 * inFill}`} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
        </W> : null}
        <Sea t={t} x0={-3000} x1={3000} fill={SEA} op={1} amp={8} len={300} phase={0} line={6} />
      </Layer>
      {sh === 'A' || sh === 'E' ? (() => { const hp = headPt(g, [62, -40]); const sx = 540 + (hp[0] - cam.x) * c0.k, sy = 960 + (hp[1] - cam.y) * c0.k;
        const s = sh === 'A' ? seg(t, T.thirst, T.thirst + 0.2) : 1; return s > 0.01 ? <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><Sweat x={sx} y={sy} s={s * c0.k * 0.8} raw /></svg> : null; })() : null}
      {thumb ? null : <>
        <Thirst v={thirstV} s={thirstS} left={sh === 'E' ? 140 : 130} top={sh === 'A' && t > T.thirst ? 1180 : 1120} />
        {sh === 'A' ? <BigWord text="THIRSTIER" top={1560} s={sk.thirsty} color={RED} size={130} rot={-5} /> : null}
        {sh === 'B' ? <>
          <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
            <g transform={`translate(700 ${lerp(1400, 820, popIn(t, CUT_B, 0.35))}) scale(3.2)`}><Cup x={0} y={0} a={0} fill={0.75} salt={t > T.sea} /></g>
          </svg>
          <Card t={t} at={T.percent} until={CUT_C} top="THE SEA IS" big="3.5 % SALT" y={520} />
        </> : null}
        {sh === 'C' ? <><Kidneys t={t} s={sk.xray} v={seg(t, T.salty, T.salty + 0.2)} /><SaltBars t={t} s={sk.bars} /><BigWord text="TOO SALTY" top={1580} s={sk.tooSalty} color={RED} size={130} rot={-5} /></> : null}
        {sh === 'D' ? <>
          <BigWord text="IN: 1 CUP" left={300} top={680} s={popIn(t, T.cup, 0.22)} color="#FFFFFF" size={70} rot={-4} />
          <BigWord text="OUT" left={790} top={680} s={popIn(t, T.pee2, 0.22)} color={PEE} size={80} rot={4} />
          <BigWord text="MORE" left={790} top={1520} s={sk.more} color={GOLD} size={130} rot={-6} />
          <BigWord text="DRIER" left={300} top={1520} s={sk.drier} color={RED} size={110} rot={5} />
        </> : null}
        {sh === 'E' ? <BigWord text="STILL THIRSTY" top={1560} s={sk.again} color={RED} size={110} rot={-4} /> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}><CommentBubble t={sh === 'F' ? 0 : t} text="what if you drank seawater??" handle="@salty_doodle" likes="4.8K" y={252} out={1.5} /></div> : null}
        <CallToAction t={t} at={T.cta} y={300} />
        <CommentAsk t={t} at={CUT_E + 0.1} until={TLAST - 0.55} text="Would you risk one sip?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const seaCues = (): Cue[] => {
  const gulps: Cue[] = [];
  for (let k = 1; k * GULP < T.thirst - 0.2; k++) gulps.push({f: 'gulp.wav', at: k * GULP, db: -14});
  const cues: Cue[] = [
    {f: 'waves.wav', at: 0, db: -26, to: DURATION},
    // A (frame 0): a wave slaps the raft + the gulp
    {f: 'splash.wav', at: 0, db: -8}, {f: 'gulp.wav', at: 0.02, db: -8}, ...gulps,
    {f: 'wrong.wav', at: T.thirst, db: -14}, {f: 'pfft.wav', at: T.thirst + 0.1, db: -16},
    // B: salt
    {f: 'whoosh.wav', at: CUT_B, db: -20}, {f: 'sand.wav', at: T.sea, db: -18, to: 1.2}, {f: 'pop.wav', at: T.percent, db: -14},
    // C: x-ray, too salty
    {f: 'scanner.wav', at: CUT_C + 0.05, db: -16}, {f: 'tick.wav', at: T.pee, db: -16}, {f: 'wrong.wav', at: T.salty, db: -12},
    // D: in vs out
    {f: 'pop.wav', at: T.cup, db: -16}, {f: 'glug.wav', at: T.pee2, db: -14, to: T.more - T.pee2 + 0.4}, {f: 'ding.mp3', at: T.more, db: -14}, {f: 'crowd_laugh.wav', at: T.more + 0.2, db: -22, to: 1.2},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: dried up, scoops again
    {f: 'gasp.wav', at: CUT_E + 0.1, db: -18}, {f: 'splash.wav', at: CUT_F - 0.15, db: -16},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const SeaFx: React.FC = () => <SoundLayer cues={seaCues()} />;
export const SeaVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SeaScene t={0} uid="s" />}>
        <SeaScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="seawater/vo/tight.mp3" voiceAt={0.1} cues={seaCues()} />
    </AbsoluteFill>
  );
};
export const SeaWide: React.FC = () => <WideFit.Provider value={0.72}><SeaVideo /></WideFit.Provider>;
