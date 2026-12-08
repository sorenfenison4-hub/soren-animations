// "What if you could breathe in space?" - wider "What if...?" niche test #6 (research/2026-12-08-findings.md). All in code.
// Frame 0: close on him mid-bounce over the Moon, no suit, smug, the Earth behind (BOING). 3.85 the air arrows that press on
// his body fly away (NOTHING PRESSES). 6.7 a glass of water at 37 °C boils on the Moon, 19 KM marker (BOILS AT BODY HEAT).
// 10.2 close on his open mouth: his spit bubbles (SPIT BOILS). 12.35 he puffs up like a balloon and floats a little (BALLOON).
// 14.7 mouth shut, bouncing again = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.06), word times in src/data/words.json. Last word ends 16.53 s.
export const DURATION = 1015 / FPS;   // 16.92 s: the frame before the last (1013) is on boil wobble 0, like frame 0
export const TLAST = (1015 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  bounce: wt(6), moon: wt(9), no: wt(11), suit: wt(12), but: wt(13), nothing: wt(16), presses: wt(17), body: wt(20),
  above: wt(21), nineteen: wt(22), water: wt(24), boils: wt(25), heat: wt(28), spit: wt(31), bubble: wt(36),
  skin: wt(39), puff: wt(41), balloon: wt(45), so: wt(46), shut: wt(51),
  cta: 9.9,
};
const CUT_B = 3.85, CUT_C = 6.7, CUT_D = 10.2, CUT_E = 12.35, CUT_F = 14.7;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SPACE = '#1E2448', MOON = '#C9CBD3', MOON_DK = '#A2A5B2', WATER = '#7FD3F0';

// ====================================================================================================================
// sets
// ====================================================================================================================
const MoonSet: React.FC = () => (
  <W>
    <rect x={-3000} y={-4000} width={6000} height={4000} fill={SPACE} />
    {Array.from({length: 90}, (_, i) => <circle key={i} cx={-2000 + 4000 * rnd(i * 3 + 1)} cy={-3600 + 3500 * rnd(i * 5 + 2)} r={4 + 5 * rnd(i)} fill="#FFFFFF" opacity={0.85} />)}
    {/* the Earth */}
    <g transform="translate(190 -540) scale(0.8)">
      <circle r={150} fill="#4FA3E3" stroke={INK} strokeWidth={9} />
      <path d="M -90 -80 Q -40 -120 10 -90 Q 40 -40 -10 -10 Q -60 20 -100 -20 Z M 30 40 Q 90 20 120 60 Q 80 120 30 100 Z" fill="#7BC86C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
    <path d="M -3000 0 Q -1500 -40 0 0 Q 1500 40 3000 0 L 3000 2000 L -3000 2000 Z" fill={MOON} stroke={INK} strokeWidth={9} />
    {[[-700, 120, 130], [300, 90, 90], [900, 260, 160], [-200, 330, 110], [-1300, 220, 120]].map(([x, y, r], i) =>
      <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill={MOON_DK} stroke={INK} strokeWidth={6} /><ellipse cx={x + r * 0.1} cy={y + r * 0.06} rx={r * 0.75} ry={r * 0.2} fill="#8E92A0" /></g>)}
  </W>
);
/** the glass of water + thermometer (C) */
const Glass: React.FC<{t: number; boil: number}> = ({t, boil}) => (
  <g transform="translate(260 0)">
    <path d="M -80 -260 L -64 0 L 64 0 L 80 -260 Z" fill="#E9F4FA" fillOpacity={0.5} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M -74 ${-180 + 6 * Math.sin(t * 20) * boil} L -64 0 L 64 0 L 74 ${-180 + 6 * Math.cos(t * 23) * boil} Z`} fill={WATER} fillOpacity={0.8} />
    {boil > 0.01 ? Array.from({length: 12}, (_, i) => { const ph = (t * (1.2 + rnd(i)) + rnd(i * 3)) % 1;
      return <circle key={i} cx={-50 + 100 * rnd(i * 7)} cy={-10 - 190 * ph} r={(6 + 10 * rnd(i)) * boil} fill="#FFFFFF" fillOpacity={0.7} stroke={INK} strokeWidth={3} />; }) : null}
    {boil > 0.3 ? [0, 1, 2].map((i) => { const ph = (t * 0.7 + i / 3) % 1;
      return <path key={'s' + i} d={`M ${-30 + 30 * i} ${-200 - 160 * ph} q 18 -30 0 -60 q -18 -30 0 -60`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={(1 - ph) * boil} />; }) : null}
    {/* thermometer */}
    <g transform="translate(170 -40)">
      <rect x={-18} y={-260} width={36} height={260} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
      <rect x={-8} y={-160} width={16} height={150} fill={RED} />
      <circle cx={0} cy={10} r={34} fill={RED} stroke={INK} strokeWidth={7} />
    </g>
  </g>
);

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'smug', look: [0.4, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
const HOP = 1.6;
const hopH = (tau: number) => Math.abs(Math.sin((Math.PI * (tau + 0.55)) / HOP));
/** frame 0 / F: a slow moon bounce, smug, mouth shut */
const openState = (tau0: number): GS => {
  const tau = hold0(tau0);
  const h = hopH(tau);
  return base({y: -84 - 170 * h, mood: 'smug', look: [0.5, -0.2], hA: [-110, -80 - 40 * h], hB: [110, -80 - 40 * h], fA: [-40, 60 - 20 * h], fB: [40, 60 - 20 * h], rot: 6 * Math.sin((Math.PI * tau) / HOP)});
};
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') return base({mood: t < T.nothing ? 'smug' : 'pop', look: [0, -0.5], hA: [-60, 30], hB: [60, 30]});
  if (sh === 'C') return base({x: -120, mood: t < T.boils ? 'focus' : 'shock', look: [1, 0.2], hA: [-50, 40], hB: t > T.boils ? [70, -120] : [60, 40]});
  if (sh === 'D') return base({mood: 'shock', look: [0, 0.5], hA: [-60, 40], hB: [60, 40], sq: 0.05 * Math.sin(t * 30)});
  if (sh === 'E') {
    const p = seg(t, T.puff - 0.25, T.balloon + 0.2);
    return base({y: -84 - 200 * p + 10 * Math.sin(t * 5) * p, s: 1 + 0.75 * p, bodyK: 1 + 0.25 * p, puff: p, mood: p > 0.5 ? 'worry' : 'pop', look: [0, -0.4],
      hA: [-60 - 60 * p, 30 - 60 * p], hB: [60 + 60 * p, 30 - 60 * p], fA: [-26 - 20 * p, 70], fB: [26 + 20 * p, 70], rot: 5 * Math.sin(t * 2.3) * p});
  }
  return openState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const camOpen = (tau: number): Key => ({t: 0, x: 20, y: -84 - 170 * hopH(tau) * 0.5 - 200, k: 2.0});
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const c = camOpen(tau);
    const k = sh === 'A' ? Math.exp(lerp(Math.log(c.k), Math.log(1.6), seg(tau, 1.6, CUT_B))) : c.k; return {x: c.x, y: c.y - (sh === 'A' ? 120 * seg(tau, 1.6, CUT_B) : 0), z: 1000 - 1000 / k}; }
  return camAt([
    {t: CUT_B, x: 0, y: -250, k: 2.0}, {t: CUT_C - 0.001, x: 0, y: -250, k: 2.2},
    {t: CUT_C, x: 140, y: -230, k: 1.55}, {t: CUT_D - 0.001, x: 160, y: -230, k: 1.7},
    {t: CUT_D, x: 0, y: -300, k: 3.6}, {t: CUT_E - 0.001, x: 0, y: -300, k: 3.9},
    {t: CUT_E, x: 0, y: -330, k: 1.6}, {t: CUT_F - 0.001, x: 0, y: -380, k: 1.5},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SpaceScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.boils, 6, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const head = headPt(g, [0, 0]);
  const mouth = headPt(g, [0, 16]);
  const sk = {
    nosuit: popIn(t, T.no, 0.22) * inS(t, T.no, CUT_B),
    nothing: popIn(t, T.nothing, 0.22) * inS(t, T.nothing, CUT_C),
    km: popIn(t, T.nineteen, 0.22) * inS(t, T.nineteen, CUT_D),
    boils: popIn(t, T.boils, 0.22) * inS(t, T.boils, CUT_D),
    spit: popIn(t, T.bubble - 0.2, 0.22) * inS(t, T.bubble - 0.2, CUT_E),
    balloon: popIn(t, T.balloon, 0.22) * inS(t, T.balloon, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  const hopTau = sh === 'A' || sh === 'F' ? tau : 99;
  const landPh = ((hopTau + 0.55) / HOP) % 1;  // dust when he touches the ground (h = 0)
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SPACE}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><MoonSet />{sh === 'C' ? <W><Glass t={t} boil={seg(t, T.boils - 0.1, T.boils + 0.5)} /></W> : null}</Layer>
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* frame 0 / F: moon dust at every landing */}
          {hopTau < 50 && (landPh > 0.85 || landPh < 0.3) ? [-1, 1].map((sd) => { const u = landPh > 0.85 ? 0 : landPh / 0.3;
            return <circle key={sd} cx={g.x + sd * (50 + 110 * u)} cy={-10 - 30 * u} r={26 * (1 - u) + 4} fill={MOON} stroke={INK} strokeWidth={4} opacity={landPh > 0.85 ? 0 : 1 - u} />; }) : null}
          {/* B: the air arrows pressing on him fly away */}
          {sh === 'B' ? Array.from({length: 8}, (_, i) => { const a = (i * Math.PI) / 4, gone = seg(t, T.nothing + i * 0.03, T.nothing + 0.6 + i * 0.03);
            const r = 260 + 900 * gone * gone, cx = head[0] * 0.5, cy = (head[1] - 84) * 0.5 + 20;
            return <g key={i} transform={`translate(${cx + r * Math.cos(a)} ${cy + r * Math.sin(a) * 1.2}) rotate(${(a * 180) / Math.PI + 180})`} opacity={1 - gone}>
              <path d="M -50 0 L 40 0 M 14 -26 L 44 0 L 14 26" stroke="#9BD7F5" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; }) : null}
          {/* D: spit bubbles boiling out of his mouth */}
          {sh === 'D' && t > T.spit - 0.1 ? Array.from({length: 10}, (_, i) => { const ph = (t * (1.4 + 0.6 * rnd(i)) + rnd(i * 5)) % 1;
            return <circle key={i} cx={mouth[0] + (rnd(i * 3) - 0.5) * 50 + 20 * Math.sin(t * 6 + i)} cy={mouth[1] - 120 * ph} r={(4 + 9 * rnd(i * 7)) * (0.6 + ph)} fill="#FFFFFF" fillOpacity={0.75} stroke={INK} strokeWidth={2.5} opacity={1 - ph * 0.8} />; }) : null}
          {/* E: balloon string */}
          {sh === 'E' && t > T.balloon - 0.2 ? <path d={`M ${g.x} ${g.y + 75} q 30 60 0 120 q -30 60 0 120`} stroke={INK} strokeWidth={5} fill="none" /> : null}
        </W>
      </Layer>
      {thumb ? null : <>
        {sh === 'A' ? <BigWord text="NO SUIT" top={1480} s={sk.nosuit} color={GOLD} size={130} rot={-6} /> : null}
        {sh === 'B' ? <BigWord text="NOTHING PRESSES" top={1480} s={sk.nothing} color="#FFFFFF" size={90} /> : null}
        {sh === 'C' ? <><BigWord text="ABOVE 19 KM" top={560} s={sk.km} color="#FFFFFF" size={100} rot={-4} />
          <BigWord text="BOILS AT 37 °C" top={1480} s={sk.boils} color={RED} size={100} rot={-5} /></> : null}
        {sh === 'D' ? <BigWord text="SPIT BOILS" top={1500} s={sk.spit} color="#FFFFFF" size={130} rot={-6} /> : null}
        {sh === 'E' ? <BigWord text="LIKE A BALLOON" top={1480} s={sk.balloon} color={GOLD} size={100} rot={-5} /> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? tau : t} text="what if you could breathe in space??" handle="@moon_doodle" likes="3.8K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_E + 0.1} until={TLAST - 0.55} text="Would you still go?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const spaceCues = (): Cue[] => {
  const hops: Cue[] = [];
  for (let k = 0; k < 4; k++) { const at = HOP * (k + 1) - 0.55; if (at < CUT_B) hops.push({f: 'boing.wav', at, db: -16}); }
  const cues: Cue[] = [
    // A (frame 0): boing + whoosh of the bounce
    {f: 'boing.wav', at: 0, db: -8}, {f: 'whoosh.wav', at: 0.02, db: -14}, ...hops, {f: 'tada.wav', at: T.suit, db: -24, to: 0.9},
    // B: the air arrows fly away
    {f: 'whoosh_slow.wav', at: CUT_B, db: -24}, {f: 'whisper_whoosh.wav', at: T.nothing, db: -12}, {f: 'pfft.wav', at: T.nothing + 0.1, db: -18},
    // C: the glass boils
    {f: 'whoosh_slow.wav', at: CUT_C, db: -24}, {f: 'ding.mp3', at: T.nineteen, db: -22}, {f: 'kettle.wav', at: T.boils, db: -18, to: CUT_D - T.boils}, {f: 'bubbles.wav', at: T.boils + 0.1, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: spit bubbling
    {f: 'gasp.wav', at: CUT_D + 0.02, db: -20}, {f: 'sizzle.wav', at: T.spit, db: -18, to: CUT_E - T.spit}, {f: 'bubbles.wav', at: T.bubble - 0.2, db: -14},
    // E: puffing up
    {f: 'stretch.wav', at: T.puff - 0.2, db: -14}, {f: 'squeak.wav', at: T.balloon, db: -18}, {f: 'crowd_laugh.wav', at: T.balloon + 0.3, db: -26, to: 0.9},
    // F: back to bouncing (frame 0's boing is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -26}, {f: 'boing.wav', at: TLAST - 0.55, db: -18},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const SpaceFx: React.FC = () => <SoundLayer cues={spaceCues()} />;
export const SpaceVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SpaceScene t={0} uid="s" />}>
        <SpaceScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="spacebreath/vo/tight.mp3" voiceAt={0.1} cues={spaceCues()} />
    </AbsoluteFill>
  );
};
export const SpaceWide: React.FC = () => <WideFit.Provider value={0.72}><SpaceVideo /></WideFit.Provider>;
