// "What if you fell through a hole in the Earth?" - wider "What if...?" niche test #3 (research/2026-12-08-findings.md). All in code.
// Frame 0: he falls head-first down a rock tunnel, walls streaming past (WHOOSH). 2.3 Earth cross-section: a tiny him dropping down
// the hole, MINUTES 0 -> 40. 4.1 back in the tunnel, now at the core: walls glow, he turns red-hot and smokes (5,000+ °C).
// 7.9 the cross-section again: past the centre he slows and stops right at the far surface (STOP). 11.9 the other side: he hangs
// at the top of a hole on a little island, reaching up - nobody grabs him (NOBODY?) - and drops back in. 14.4 he falls head-first
// down the tunnel again = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, pulse, Txt, GOLD, RED, headPt, mixC} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.08), word times in src/data/words.json. Last word ends 15.97 s.
export const DURATION = 975 / FPS;   // 16.25 s: the frame before the last (973) is on boil wobble 0, like frame 0
export const TLAST = (975 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  earth: wt(6), fall: wt(9), forty: wt(12), minutes: wt(13), halfway: wt(14), core: wt(18), five: wt(21), degrees: wt(23),
  made: wt(26), through: wt(28), slow: wt(30), stop: wt(33), side: wt(38), nobody: wt(39), grabs: wt(40), fall2: wt(44), back: wt(45), again: wt(51),
  cta: 8.9,
};
const CUT_B = 2.3, CUT_C = 4.1, CUT_D = 7.9, CUT_E = 11.9, CUT_F = 14.4;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const DROP = T.fall2;                    // he drops back into the hole (E)

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

// ---------- colours ----------
const ROCK = ['#B98A5E', '#9E7149', '#C99B6B', '#8C6240'], HOT = ['#FF7A3D', '#FF9F43', '#FFC25A', '#FF6A2B'];
const SKY = '#BDE7FF', SAND = '#F2D48F', SAND_DK = '#D9B56A', SEA = '#5EC2E8';

// ====================================================================================================================
// the tunnel (screen space): rock walls streaming up past him; hot = glowing core walls
// ====================================================================================================================
const Tunnel: React.FC<{t: number; hot: number}> = ({t, hot}) => {
  const sc = (t * 2200) % 480;
  const band = (i: number) => mixC(ROCK[((i % 4) + 4) % 4], HOT[((i % 4) + 4) % 4], hot);
  const wall = (side: number) => {
    const x0 = side < 0 ? -20 : 880, w = 220;
    return <g key={side}>
      {Array.from({length: 7}, (_, i) => { const y = i * 480 - sc - 480;
        return <g key={i}>
          <path d={`M ${x0} ${y} h ${w} v 480 h ${-w} Z`} fill={band(i + Math.floor((t * 2200) / 480))} />
          <path d={`M ${x0} ${y + 160} q ${w / 2} ${side * 30} ${w} 0 M ${x0} ${y + 330} q ${w / 2} ${-side * 24} ${w} 0`} stroke={INK} strokeWidth={6} fill="none" opacity={0.5} />
          {[0, 1].map((k) => <circle key={k} cx={x0 + 50 + 110 * rnd(i * 3 + k + side)} cy={y + 80 + 300 * rnd(i * 7 + k)} r={14 + 10 * rnd(i + k * 2)} fill={mixC('#7A5435', '#FFE07A', hot)} stroke={INK} strokeWidth={4} />)}
        </g>; })}
      <path d={`M ${side < 0 ? 200 : 880} -40 V 1960`} stroke={INK} strokeWidth={12} />
    </g>;
  };
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect x={0} y={0} width={1080} height={1920} fill={mixC('#3A2A22', '#7A2A14', hot)} />
    {/* depth rings rushing up */}
    {Array.from({length: 5}, (_, i) => { const u = ((t * 1.6 + i / 5) % 1), r = 40 + 600 * u * u;
      return <ellipse key={i} cx={540} cy={1500 - 600 * u} rx={r} ry={r * 0.25} fill="none" stroke={mixC('#5A4236', '#FFB15A', hot)} strokeWidth={8} opacity={0.6 * u} />; })}
    {/* speed lines */}
    {Array.from({length: 8}, (_, i) => { const x = 240 + 600 * rnd(i * 1.3), y = ((i * 263 - t * 3000) % 2200 + 2200) % 2200 - 150;
      return <path key={i} d={`M ${x} ${y} v 160`} stroke={mixC('#E9D8C8', '#FFF0B0', hot)} strokeWidth={7} strokeLinecap="round" opacity={0.7} />; })}
    {wall(-1)}{wall(1)}
  </svg>;
};

/** the Earth in cross-section with the hole; u 0..1 = where tiny-him is (0 = top surface, 1 = far surface) */
const EarthPanel: React.FC<{t: number; k: number; u: number; label?: string}> = ({t, k, u, label}) => {
  if (k < 0.01) return null;
  const cx = 540, cy = 1030, R = 400, y = cy - R + 2 * R * u;
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, k * 1.5)}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={1080} height={1920} fill="#14193A" />
      {Array.from({length: 26}, (_, i) => <circle key={i} cx={1080 * rnd(i)} cy={1920 * rnd(i * 2.7)} r={2 + 3 * rnd(i * 5)} fill="#FFFFFF" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}
      <g transform={`translate(${cx} ${cy}) scale(${k.toFixed(3)})`}>
        <circle r={R} fill="#4FA3E0" stroke={INK} strokeWidth={12} />
        <path d={`M ${-R * 0.7} ${-R * 0.55} q 120 -60 220 10 q 60 80 -40 120 q -120 20 -180 -130 Z M ${R * 0.2} ${R * 0.3} q 120 -40 160 40 q -20 90 -120 60 Z`} fill="#7CC05E" stroke={INK} strokeWidth={7} />
        <circle r={R * 0.9} fill="#E36F3A" stroke={INK} strokeWidth={8} />
        <circle r={R * 0.55} fill="#FF9F43" stroke={INK} strokeWidth={8} />
        <circle r={R * 0.25} fill="#FFE066" stroke={INK} strokeWidth={8} />
        <rect x={-20} y={-R - 30} width={40} height={2 * R + 60} fill="#1B1B24" stroke={INK} strokeWidth={6} />
        {/* tiny him (a head) in the hole */}
        <g transform={`translate(0 ${(y - cy).toFixed(1)})`}>
          <circle r={34} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
          <circle cx={-11} cy={-4} r={6} fill={INK} /><circle cx={11} cy={-4} r={6} fill={INK} />
          <ellipse cx={0} cy={14} rx={7} ry={8} fill="#5A2328" />
        </g>
        {/* labels */}
        <text x={R * 0.25 + 30} y={-10} fontFamily={FONT} fontWeight={900} fontSize={34} fill={INK}>CORE</text>
      </g>
    </svg>
    {label ? <div style={{position: 'absolute', left: 540, top: 520, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff', border: `8px solid ${INK}`, borderRadius: 24,
      padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 56, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{label}</div> : null}
  </div>;
};

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Counter: React.FC<{text: string; s: number; top: number; color?: string; left?: number; size?: number}> = ({text, s, top, color = INK, left = 540, size = 72}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`, borderRadius: 28,
    padding: '4px 30px', fontFamily: FONT, fontWeight: 900, fontSize: size, color, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// the falling guy (world space, head down) and the island
// ====================================================================================================================
const fallG = (tau0: number, extra: Partial<GS> = {}): GS => {
  const tau = hold0(tau0), w = tau * 9;
  return {...G0, x: 0, y: -60, rot: 180 + 7 * Math.sin(tau * 2.2), mood: 'pop', look: [0, -0.6],
    hA: [-70 + 14 * Math.sin(w), -250 + 10 * Math.cos(w)], hB: [70 - 14 * Math.sin(w + 1), -250 + 10 * Math.cos(w + 1)],
    fA: [-40 + 18 * Math.sin(w * 1.3), 60 + 16 * Math.cos(w * 1.3)], fB: [40 - 18 * Math.sin(w * 1.3 + 2), 60 + 16 * Math.cos(w * 1.3 + 2)],
    tilt: 5 * Math.sin(tau * 3), ...extra};
};
const Island: React.FC<{t: number}> = ({t}) => (
  <W>
    <rect x={-2000} y={-2400} width={4000} height={2400} fill={SKY} />
    {[[-380, -900], [300, -1100]].map(([x, y], i) => <path key={i} transform={`translate(${x + 20 * Math.sin(t * 0.5 + i)} ${y})`} d="M -90 20 Q -100 -20 -60 -26 Q -50 -60 -10 -56 Q 20 -80 50 -50 Q 96 -50 92 -6 Q 104 20 70 24 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    <rect x={-2000} y={-120} width={4000} height={1600} fill={SEA} stroke={INK} strokeWidth={7} />
    {Array.from({length: 10}, (_, i) => <path key={i} d={`M ${-1200 + i * 260 + 30 * Math.sin(t * 2 + i)} -80 q 30 -16 60 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    {/* palm tree */}
    <g transform="translate(330 -20)">
      <path d="M 0 0 Q 30 -200 -20 -420" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
      <path d="M 0 0 Q 30 -200 -20 -420" stroke="#B9844F" strokeWidth={32} fill="none" strokeLinecap="round" />
      {[-150, -100, -40, 20, 80].map((a, i) => <path key={i} transform={`translate(-20 -420) rotate(${a + 4 * Math.sin(t * 1.5 + i)})`} d="M 0 0 Q 90 -40 180 10 Q 90 -10 0 0 Z" fill="#6DBA4F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
    </g>
  </W>
);
/** the island sand in front of him (covers the part of him still inside the hole) */
const SandFront: React.FC = () => (
  <W>
    <path d="M -700 -10 Q 0 -60 700 -10 L 700 1400 L -700 1400 Z" fill={SAND} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 14}, (_, i) => <circle key={i} cx={-600 + 90 * i + 30 * rnd(i)} cy={60 + 200 * rnd(i * 3)} r={5} fill={SAND_DK} />)}
    {/* the hole's front lip */}
    <path d="M -120 -24 Q 0 16 120 -24" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
  </W>
);
const HoleBack: React.FC = () => <W><ellipse cx={0} cy={-26} rx={124} ry={34} fill="#1B1B24" stroke={INK} strokeWidth={8} /></W>;

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const HoleScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const tau = sh === 'F' ? t - TLAST : t;
  const fallShot = sh === 'A' || sh === 'C' || sh === 'F';
  const hot = sh === 'C' ? seg(t, CUT_C, T.core) : 0;
  const hits = hit(t, CUT_C + 0.05, 10, 6) + hit(t, T.five, 8, 6) + hit(t, DROP, 8, 7);
  const sh0 = shake(t, hits);
  // the falling shot: a fixed camera on him; the island: a camera on the hole
  const ck = sh === 'E' ? {x: 0, y: -260 - 40 * seg(t, CUT_E, DROP), k: 2.5} : {x: 0, y: 40, k: sh === 'C' ? 3.2 + 0.2 * seg(t, CUT_C, CUT_D) : 2.9};
  const cam = {x: ck.x + sh0.x / ck.k, y: ck.y + sh0.y / ck.k, z: 1000 - 1000 / ck.k};
  // him
  let g: GS = fallG(sh === 'C' ? t : tau);
  if (sh === 'C') g = fallG(t, {mood: t < T.core ? 'pop' : 'oof', body: mixC('#FFFFFF', '#FF9A6A', seg(t, T.core - 0.3, T.five)), tears: 0});
  if (sh === 'E') {
    // at the top of the hole: hanging still (top of his arc), reaching up; then the drop
    const up = 1 - eio(seg(t, CUT_E, CUT_E + 0.35)), d = t > DROP ? 2600 * (t - DROP) * (t - DROP) + 200 * (t - DROP) : 0;
    const reach = Math.sin(t * 7);
    g = {...G0, x: 0, y: -40 + 160 * up + d, mood: t > DROP ? 'pop' : t > T.nobody + 0.3 ? 'sad' : 'worry', look: [0.6 * Math.sin(t * 2.5), -0.7],
      hA: [-80, -260 - 20 * reach], hB: [80, -260 + 20 * reach], fA: [-26, 70], fB: [26, 70]};
  }
  const sk = {
    whoosh: popIn(tau, -0.02, 0.18) * inS(tau, -0.02, 0.9),
    hot: pulse(t, T.core, 0.7),
    nobody: popIn(t, T.nobody, 0.22) * inS(t, T.nobody, DROP),
    stop: popIn(t, T.stop, 0.22) * inS(t, T.stop, CUT_E),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  const head = headPt(g, [0, 0]);
  // smoke puffs trailing up off him at the core
  const smoke = sh === 'C' && t > T.core - 0.2 ? Array.from({length: 9}, (_, i) => {
    const ph = (t * 1.4 + i / 9) % 1, x = -80 + 160 * rnd(i * 2.1) + 30 * Math.sin(t * 3 + i);
    return <circle key={i} cx={x} cy={-60 - 700 * ph} r={26 + 40 * ph} fill="#8A8A8A" stroke={INK} strokeWidth={4} opacity={0.85 * (1 - ph)} />;
  }) : null;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#3A2A22'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {fallShot ? <Tunnel t={sh === 'C' ? t : hold0(tau)} hot={hot} /> : null}
      {fallShot ? <Layer cam={cam} z={1000}>
        <W>{smoke}</W>
        <Guy t={tau} g={g} />
        {/* wind lines off his head */}
        <W>{[-1, 0, 1].map((i) => { const ph = ((hold0(tau) * 2.5 + i * 0.33) % 1 + 1) % 1;
          return <path key={i} d={`M ${i * 70} ${-40 - 420 * ph} v -90`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.8 * (1 - ph)} />; })}</W>
      </Layer> : null}
      {sh === 'E' ? <>
        <Layer cam={cam} z={1000}><Island t={t} /><HoleBack /></Layer>
        <Layer cam={cam} z={1000} paper={false}><Guy t={t} g={g} /></Layer>
        <Layer cam={cam} z={1000}><SandFront /></Layer>
      </> : null}
      {thumb ? null : <>
        {sh === 'E' ? <BigWord text="NOBODY?" top={580} s={sk.nobody} color="#FFFFFF" size={110} rot={-5} /> : null}
        {(sh === 'A' || sh === 'F') ? <BigWord text="WHOOSH" top={1500} s={sk.whoosh} color={GOLD} size={110} rot={-6} /> : null}
        {sh === 'B' ? <>
          <EarthPanel t={t} k={popIn(t, CUT_B, 0.3)} u={0.3 * eio(seg(t, CUT_B + 0.1, CUT_C))} label="A HOLE THROUGH THE EARTH" />
          <Counter text={`MINUTES ${Math.round(40 * seg(t, T.fall, T.minutes + 0.2))}`} s={popIn(t, T.fall - 0.1, 0.25)} top={1560} />
        </> : null}
        {sh === 'C' ? <>
          <Counter text={`${Math.round(5000 * eio(seg(t, T.core, T.degrees))).toLocaleString('en-US')} °C`} s={popIn(t, T.core - 0.1, 0.25)} top={1560} color={RED} size={84} />
          <BigWord text="THE CORE" top={420} s={popIn(t, T.halfway, 0.25)} color={GOLD} size={100} rot={-4} />
          <BigWord text="HOT" top={1380} s={sk.hot} color={RED} size={130} rot={6} left={780} />
        </> : null}
        {sh === 'D' ? <>
          <EarthPanel t={t} k={popIn(t, CUT_D, 0.3)} u={0.5 + 0.5 * Math.sin((Math.PI / 2) * seg(t, CUT_D + 0.1, T.side))} />
          <Counter text={t > T.side ? 'SPEED 0' : t > T.slow ? 'SLOWING DOWN' : 'FULL SPEED'} s={popIn(t, CUT_D + 0.2, 0.25)} top={1560} />
          <BigWord text="STOP" top={540} s={sk.stop} color={RED} size={130} rot={-5} />
        </> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you fell through the earth??" handle="@deep_doodle" likes="3.9K" y={252} out={1.4} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_E + 0.15} until={TLAST - 0.5} text="Where would you pop out?" />
      </>}
      {void head}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const holeCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -30): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the fall - whoosh + wind
    {f: 'whoosh.wav', at: 0, db: -6}, {f: 'wind.wav', at: 0, db: -18, to: 2.2},
    // B: the cross-section - page flip, the minutes tick up
    {f: 'page_flip.wav', at: CUT_B - 0.2, db: -22}, {f: 'whistle.wav', at: CUT_B + 0.1, db: -26, to: 1.5}, ...ticks(T.fall, T.minutes + 0.2, 12, -28), {f: 'ding.mp3', at: T.minutes + 0.22, db: -18},
    // C: the core - whoosh in, sizzle, alarm, gasp
    {f: 'whoosh.wav', at: CUT_C, db: -12}, {f: 'wind.wav', at: CUT_C, db: -20, to: 3.6}, {f: 'sizzle.wav', at: T.core - 0.1, db: -12, to: 3.0},
    ...ticks(T.core, T.degrees, 10, -28), {f: 'alarm.wav', at: T.degrees, db: -24, to: 0.6}, {f: 'gasp.wav', at: T.core + 0.1, db: -18},
    // D: the cross-section - past the centre, slowing, stop
    {f: 'page_flip.wav', at: CUT_D - 0.2, db: -22}, {f: 'slide_down.wav', at: CUT_D + 0.1, db: -22}, {f: 'record_scratch.wav', at: T.stop, db: -20, to: 0.6},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: the island - waves, seagulls, crickets of nobody, then the drop
    {f: 'waves.wav', at: CUT_E, db: -24, to: 2.4}, {f: 'pop.wav', at: CUT_E + 0.05, db: -18}, {f: 'seagulls.wav', at: CUT_E + 0.2, db: -26, to: 1.4},
    {f: 'crickets.mp3', at: T.nobody + 0.1, db: -22, to: 1.2}, {f: 'slide_down.wav', at: DROP - 0.06, db: -14},
    // F: back in the tunnel (frame 0's whoosh is the next loop's first sound)
    {f: 'wind.wav', at: CUT_F, db: -18, to: 1.9},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const HoleFx: React.FC = () => <SoundLayer cues={holeCues()} />;
export const HoleVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<HoleScene t={0} uid="s" />}>
        <HoleScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="earthhole/vo/tight.mp3" voiceAt={0.1} cues={holeCues()} />
    </AbsoluteFill>
  );
};
export const HoleWide: React.FC = () => <WideFit.Provider value={0.72}><HoleVideo /></WideFit.Provider>;
