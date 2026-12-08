// "What if you could stop time?" - wider "What if...?" niche test #5 (research/2026-12-08-findings.md). All in code.
// Frozen world: raindrops hang in the air, a bird hangs mid-flap, the street clock has stopped; only he moves.
// Frame 0: close on his face, mid-snap (a time ring bursting out of his fingers), grinning at the frozen bird beside his head.
// 3.6 the air is frozen too: he leans into a wall of air dots that piles up in front of him (WET SAND). 8.2 his flashlight:
// the light dashes stop just past the lens, a counter rolls 300,000 KM/S -> 0. 13.0 close on his face: the light never
// reaches his eyes - black, only his eye whites (BLIND). 15.95 lights up: he can't breathe in, turning blue (NO AIR).
// 17.2 he snaps again = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, pulse, Txt, GOLD, RED, headPt, mixC} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.1), word times in src/data/words.json. Last word ends 19.03 s.
export const DURATION = 1172 / FPS;   // 19.53 s: the frame before the last (1170) is on boil wobble 0, like frame 0
export const TLAST = (1172 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  except: wt(7), you: wt(8), but: wt(9), air: wt(11), stops2: wt(12), step: wt(15), push: wt(17), wet: wt(21), sand: wt(22),
  light: wt(24), stops3: wt(25), three: wt(31), second: wt(36), so: wt(37), eyes: wt(41), blind: wt(44), breathe: wt(48), in: wt(49),
  so2: wt(50), snaps: wt(52),
  cta: 10.9,
};
const CUT_B = 3.62, CUT_C = 8.25, CUT_D = 13.0, CUT_E = 15.95, CUT_F = 17.2;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const SNAP = -0.1;                    // tau of the snap (F / frame 0)
const FREEZE_L = T.stops3;            // the light dashes stop (C)
const DARK = T.blind - 0.25;          // the screen goes black (D)

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

// ---------- colours (the frozen world is blue-grey) ----------
const SKY = '#DCE8F2', ICE = '#9FB7CC', ICE_DK = '#6F8AA3', ICE_LT = '#C9D9E8', GROUND = '#B8C6D3', LIGHT = '#FFE36B';
const BLUE_SKIN = '#B9D3EE';

// ====================================================================================================================
// sets
// ====================================================================================================================
const Drop: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <path transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`} d="M 0 -26 Q 6 -12 12 2 Q 14 16 0 18 Q -14 16 -12 2 Q -6 -12 0 -26 Z" fill={ICE_LT} stroke={ICE_DK} strokeWidth={4} />
);
/** the frozen bird, mid-flap, wings up */
const Bird: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -10 -10 Q -60 -90 -20 -110 Q 0 -60 20 -16 Z" fill={ICE_LT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={56} ry={36} fill={ICE} stroke={INK} strokeWidth={6} />
    <path d="M -52 -6 L -96 -20 L -90 10 Z" fill={ICE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={46} cy={-26} r={26} fill={ICE} stroke={INK} strokeWidth={6} />
    <path d="M 68 -30 L 96 -22 L 68 -16 Z" fill="#E3C58A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={52} cy={-32} r={6} fill={INK} />
    <path d="M 4 -14 Q 40 -110 74 -120 Q 60 -60 26 -10 Z" fill={ICE_LT} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
/** the street: a stopped clock on a post, frozen rain everywhere */
const Street: React.FC = () => (
  <W>
    <rect x={-3000} y={-3000} width={6000} height={3000} fill={SKY} />
    {[-1700, -900, 900, 1800].map((x, i) => <rect key={i} x={x} y={-900 - 200 * rnd(i)} width={520} height={900 + 200 * rnd(i)} fill={ICE_LT} stroke={ICE_DK} strokeWidth={8} />)}
    <rect x={-3000} y={0} width={6000} height={1500} fill={GROUND} stroke={INK} strokeWidth={8} />
    {/* the stopped clock */}
    <g transform="translate(-420 0)">
      <rect x={-14} y={-560} width={28} height={560} fill={ICE_DK} stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={-640} r={110} fill="#FFFFFF" stroke={INK} strokeWidth={9} />
      {Array.from({length: 12}, (_, i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={88 * Math.sin(a)} cy={-640 - 88 * Math.cos(a)} r={6} fill={INK} />; })}
      <path d="M 0 -640 L 0 -720 M 0 -640 L 50 -610" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </g>
    {Array.from({length: 70}, (_, i) => <Drop key={i} x={-1500 + 3000 * rnd(i * 7 + 1)} y={-1700 + 1650 * rnd(i * 11 + 3)} s={0.8 + 0.5 * rnd(i)} />)}
  </W>
);

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** C: the light-speed counter: 300,000 km/s rolling down to 0 */
const SpeedCard: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t, T.three - 0.1, 0.25) * inS(t, T.three - 0.1, CUT_D);
  if (s < 0.01) return null;
  const u = seg(t, T.second - 0.2, T.second + 0.45);
  const v = Math.round((300000 * (1 - u)) / 1000) * 1000;
  return <div style={{position: 'absolute', left: 540, top: 640, transform: `translate(-50%,-50%) rotate(-3deg) scale(${s})`, background: '#FFFFFF', border: `8px solid ${INK}`,
    borderRadius: 26, padding: '14px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`}}>
    <div style={{fontSize: 44, color: INK}}>SPEED OF LIGHT</div>
    <div style={{fontSize: 104, color: u >= 1 ? RED : '#E0A400', WebkitTextStroke: `5px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{v.toLocaleString('en-US')}</div>
    <div style={{fontSize: 44, color: INK}}>KM / SECOND</div>
  </div>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; torch: number; dark: number};
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'grin', look: [0.4, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
/** frame 0 and F: the snap. tau < SNAP: hand winding up, worried; after: grin, hand up, then he pokes the bird */
const openState = (tau0: number): ST => {
  const tau = hold0(tau0);
  if (tau < SNAP) {
    const up = seg(tau, SNAP - 0.7, SNAP - 0.12);
    return {him: base({mood: tau < SNAP - 0.5 ? 'worry' : 'focus', puff: 1 - up, body: mixC(BLUE_SKIN, '#FFFFFF', seg(tau, -1.8, -0.9)), look: [0.5, -0.4],
      hA: [-40, -150 + 60 * up], hB: [lerp(40, 80, up), lerp(-150, -250, up)], sq: 0.1 * up}), torch: 0, dark: 0};
  }
  const u = tau - SNAP;
  const poke = seg(tau, 1.5, 1.9) * (1 - seg(tau, 2.4, 2.8));
  const wave = seg(tau, T.except - 0.2, T.except + 0.1);
  return {him: base({mood: tau > 2.0 && tau < 2.5 ? 'pop' : 'joy', look: [0.7, -0.6], sq: -0.25 * Math.exp(-u * 8) * Math.cos(u * 30),
    hA: wave > 0 ? [-130, -230 + 20 * Math.sin(tau * 12)] : [-50, 40],
    hB: wave > 0 ? [130, -230 + 20 * Math.cos(tau * 12)] : [lerp(80, 150, poke), lerp(-250, -300, poke) + 60 * seg(tau, 0.3, 1.2) * (1 - poke)]}), torch: 0, dark: 0};
};
const HIM_B = (t: number) => { const u = seg(t, CUT_B + 0.25, CUT_C); return 320 * u + 14 * Math.sin(u * 22); };
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') {
    // he leans into the frozen air, slow steps
    const s = Math.sin(t * 5);
    return {him: base({x: HIM_B(t), rot: 14, mood: t > T.wet - 0.3 ? 'oof' : 'focus', look: [1, 0], hA: [70, -170], hB: [110, -120], fA: [-40 + 22 * s, 70], fB: [30 - 22 * s, 70], sq: 0.05 * s}), torch: 0, dark: 0};
  }
  if (sh === 'C') {
    // he points the flashlight right; after the light stops he leans in and pokes a stuck dash
    const poke = seg(t, T.three + 0.6, T.three + 1.0);
    return {him: base({x: -260, mood: t < FREEZE_L ? 'grin' : t < T.three ? 'pop' : 'worry', look: [1, 0], hA: [-50, 40 - 80 * poke], hB: [120, -130], rot: 4 * poke}), torch: 1, dark: 0};
  }
  if (sh === 'D') {
    // he turns the flashlight on his own face; nothing reaches his eyes - black
    return {him: base({mood: t < DARK ? 'focus' : 'shock', look: [0.3, 0.2], hA: [-50, 40], hB: [50, 50]}), torch: 2, dark: seg(t, DARK, DARK + 0.18)};
  }
  if (sh === 'E') {
    // lights back on: he tries to breathe in - nothing - turning blue, hands at his throat
    const b = seg(t, T.breathe - 0.2, T.in + 0.4);
    return {him: base({mood: 'hold', puff: 0, body: mixC('#FFFFFF', BLUE_SKIN, b), sq: -0.15 * b, look: [0, -0.4], hA: [-28, -112], hB: [28, -112], tilt: 3 * Math.sin(t * 14) * b}), torch: 0, dark: 0};
  }
  return openState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const camOpen = (tau: number): Key => {
  const u = seg(tau, 1.0, 3.2);
  return {t: 0, x: lerp(40, 60, u), y: lerp(-250, -300, u), k: Math.exp(lerp(Math.log(2.9), Math.log(1.9), u))};
};
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const c = camOpen(tau); return {x: c.x, y: c.y, z: 1000 - 1000 / c.k}; }
  if (sh === 'B') { const k = lerp(1.6, 1.75, seg(t, CUT_B, CUT_C)); return {x: HIM_B(t) + 170, y: -300, z: 1000 - 1000 / k}; }
  return camAt([
    {t: CUT_C, x: 0, y: -260, k: 1.5}, {t: CUT_D - 0.001, x: 20, y: -270, k: 1.6},
    {t: CUT_D, x: 30, y: -250, k: 2.9}, {t: CUT_E - 0.001, x: 30, y: -250, k: 3.1},
    {t: CUT_E, x: 0, y: -260, k: 2.8}, {t: CUT_F - 0.001, x: 0, y: -260, k: 3.0},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const StopScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const S = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, FREEZE_L, 8, 6) + hit(t, DARK, 10, 7);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const head = headPt(g, [0, 0]);
  const snapOn = (sh === 'A' || sh === 'F') && tau >= SNAP;
  const su = tau - SNAP;
  const sk = {
    only: popIn(t, T.except, 0.22) * inS(t, T.except, CUT_B),
    air: popIn(t, T.air, 0.22) * inS(t, T.air, T.wet - 0.1),
    sand: popIn(t, T.wet, 0.22) * inS(t, T.wet, CUT_C),
    lstop: popIn(t, FREEZE_L, 0.22) * inS(t, FREEZE_L, T.three - 0.1),
    blind: popIn(t, T.blind, 0.22) * inS(t, T.blind, CUT_E),
    noair: popIn(t, T.breathe, 0.22) * inS(t, T.breathe, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  // the flashlight + its light dashes
  const lamp: [number, number] = S.torch === 1 ? [g.x + 150, g.y - 136] : [g.x + 170, g.y - 150];
  const dashes = S.torch ? Array.from({length: 14}, (_, i) => {
    if (S.torch === 1) {
      const tm = Math.min(t, FREEZE_L);
      const d = ((tm * 2600 + i * 140) % 1960);
      const frozenFar = t >= FREEZE_L ? d : d;
      return {x: lamp[0] + 40 + frozenFar, y: lamp[1] + (rnd(i) - 0.5) * 0.14 * frozenFar, a: 0};
    }
    // D: pointing back at his face - the dashes hang between the lens and his eyes
    const d = 105 + 30 * i;
    return {x: head[0] + d, y: head[1] - 8 + (rnd(i) - 0.5) * 60, a: 180};
  }) : [];
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Street />
        {sh === 'A' || sh === 'F' ? <W><Bird x={175} y={-385} s={0.75} /></W> : null}
        {/* B: the frozen air - a grid of dots that piles up in front of him */}
        {sh === 'B' ? <W>{(() => { const front = HIM_B(t) + 80, start = HIM_B(CUT_B) + 80, out: React.ReactNode[] = [];
          for (let ix = 0; ix < 40; ix++) for (let iy = 0; iy < 9; iy++) {
            const x0 = -400 + ix * 46 + 14 * rnd(ix * 9 + iy), y = -440 + iy * 48 + 12 * rnd(ix + iy * 31);
            const x = x0 > start && x0 < front ? front + (x0 - start) * 0.22 + 10 * rnd(ix * iy) : x0 < front && x0 > start - 200 ? x0 : x0;
            out.push(<circle key={ix + '_' + iy} cx={x} cy={y} r={9} fill={ICE} stroke={ICE_DK} strokeWidth={3} opacity={x0 > start - 120 && x0 < start ? 0 : 1} />);
          }
          return out; })()}</W> : null}
      </Layer>
      <Layer cam={cam} z={1000}>
        <Guy t={tau} g={g} />
        {S.torch === 1 ? <W><g transform={`translate(${lamp[0]} ${lamp[1]})`}>
          <rect x={-60} y={-18} width={80} height={36} rx={8} fill="#5A6B80" stroke={INK} strokeWidth={6} />
          <path d="M 20 -18 L 50 -30 L 50 30 L 20 18 Z" fill="#7D8EA3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g></W> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {dashes.map((p, i) => <path key={i} d={`M ${p.x - 18} ${p.y} L ${p.x + 18} ${p.y}`} stroke={LIGHT} strokeWidth={14} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 2px #8A6A00)'}} />)}
          {/* the snap: a time ring and a burst from his fingers */}
          {snapOn && su < 0.9 ? <g transform={`translate(${g.x + g.hB[0]} ${g.y + g.hB[1]})`}>
            <circle r={40 + 900 * su} fill="none" stroke={GOLD} strokeWidth={22 * (1 - su / 0.9)} opacity={1 - su / 0.9} />
            {su < 0.35 ? Array.from({length: 8}, (_, i) => { const a = -Math.PI * (0.05 + 0.9 * i / 7), r0 = 30 + 140 * su, r1 = 70 + 220 * su;
              return <path key={i} d={`M ${r0 * Math.cos(a)} ${r0 * Math.sin(a)} L ${r1 * Math.cos(a)} ${r1 * Math.sin(a)}`} stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={1 - su / 0.35} />; }) : null}
          </g> : null}
          {/* B: sweat */}
          {sh === 'B' && t > T.push ? <path transform={`translate(${head[0] - 70} ${head[1] - 20 + 40 * ((t * 0.8) % 1)})`} d="M 0 -20 Q 12 0 8 10 Q 0 18 -8 10 Q -12 0 0 -20 Z" fill="#9BD7F5" stroke={INK} strokeWidth={4} /> : null}
        </W>
      </Layer>
      {/* D: blackout, only his eye whites */}
      {S.dark > 0.01 ? <AbsoluteFill style={{background: '#0B0B10', opacity: S.dark}}>
        <svg width={1080} height={1920}>{[-1, 1].map((sd) => { const lx = Math.sin(t * 3.1) * 14, ly = Math.cos(t * 2.3) * 6;
          return <g key={sd} transform={`translate(${540 + sd * 95} 900)`}><ellipse rx={58} ry={70} fill="#FFFFFF" /><circle cx={lx} cy={ly} r={24} fill="#0B0B10" /></g>; })}</svg>
      </AbsoluteFill> : null}
      {thumb ? null : <>
        {sh === 'B' ? <><BigWord text="AIR STOPS TOO" top={560} s={sk.air} color="#FFFFFF" size={96} />
          <BigWord text="LIKE WET SAND" top={560} s={sk.sand} color={GOLD} size={100} rot={-5} /></> : null}
        {sh === 'A' ? <BigWord text="ONLY YOU MOVE" top={1500} s={sk.only} color={GOLD} size={100} rot={-5} /> : null}
        {sh === 'C' ? <BigWord text="LIGHT STOPS" top={560} s={sk.lstop} color={LIGHT} size={110} rot={-5} /> : null}
        {sh === 'C' ? <SpeedCard t={t} /> : null}
        {sh === 'D' ? <BigWord text="BLIND" top={1400} s={sk.blind} color={RED} size={150} rot={-6} /> : null}
        {sh === 'E' ? <BigWord text="NO AIR" top={1450} s={sk.noair} color="#FFFFFF" size={140} rot={-6} /> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? tau : t} text="what if you could stop time??" handle="@frozen_doodle" likes="5.1K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_E + 0.1} until={TLAST - 0.55} text="Would you still stop time?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const stopCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the snap's zap + freeze shimmer
    {f: 'zap.wav', at: 0, db: -8}, {f: 'ice_crack.wav', at: 0.02, db: -16}, {f: 'shimmer.wav', at: 0.1, db: -20}, {f: 'tick.wav', at: 1.7, db: -18}, {f: 'tada.wav', at: T.except, db: -24, to: 0.9},
    // B: the frozen air - straining steps in wet sand
    {f: 'whoosh_slow.wav', at: CUT_B, db: -24}, {f: 'strain.mp3', at: T.step, db: -20, to: 2.0}, {f: 'sand.wav', at: T.push, db: -18, to: 2.4}, {f: 'squelch.wav', at: T.wet, db: -18},
    // C: the flashlight - the light stops (record scratch), the counter rolls down
    {f: 'click.wav', at: CUT_C + 0.05, db: -16}, {f: 'hum.wav', at: CUT_C, db: -26, to: FREEZE_L - CUT_C}, {f: 'record_scratch.wav', at: FREEZE_L, db: -12},
    {f: 'tick2.wav', at: T.second - 0.2, db: -20}, {f: 'slide_down.wav', at: T.second - 0.15, db: -18}, {f: 'wrong.wav', at: T.second + 0.45, db: -20},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: the flashlight on his face, then blackout
    {f: 'click.wav', at: CUT_D + 0.05, db: -16}, {f: 'thud.wav', at: DARK, db: -14}, {f: 'gasp.wav', at: T.blind + 0.05, db: -20},
    // E: can't breathe in
    {f: 'heartbeat_fast.wav', at: CUT_E, db: -22, to: 1.3}, {f: 'strain.mp3', at: T.breathe, db: -20, to: 0.9},
    // F: the snap again (frame 0's zap is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -26}, {f: 'click.wav', at: TLAST + SNAP, db: -12},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const StopFx: React.FC = () => <SoundLayer cues={stopCues()} />;
export const StopVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<StopScene t={0} uid="s" />}>
        <StopScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="stoptime/vo/tight.mp3" voiceAt={0.1} cues={stopCues()} />
    </AbsoluteFill>
  );
};
export const StopWide: React.FC = () => <WideFit.Provider value={0.72}><StopVideo /></WideFit.Provider>;
