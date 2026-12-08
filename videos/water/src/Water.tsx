// "What if you drank too much water?" - wider "What if...?" niche test #17 (research/2026-12-08-findings.md).
// Frame 0: close on him chugging a huge upside-down jug, cheeks puffed, water spilling (SPLASH + glugs). 3.8 an X-ray of his
// kidneys: IN 4 L vs OUT 1 L, a slow drip (1 L / HOUR). 6.7 his blood: water floods in, the SALT bar drops. 9.35 his cells soak it
// up and swell (CELLS SWELL). 11.95 the skull X-ray: the brain swells against the bone (NO ROOM). 14.1 back to the chug = frame 0
// ("So sip it. Don't chug it.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, XNAVY, XBONE, headPt, rot2, P2} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s, tempo 1.1, word times in src/data/words.json. Last word ends ~16.25 s.
export const DURATION = 994 / FPS;   // 16.57 s
export const TLAST = (994 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  four: wt(1), hour: wt(7), kill: wt(11), kidneys: wt(14), one: wt(21), hour2: wt(24), extra: wt(26), dilutes: wt(28), salt: wt(30),
  blood: wt(33), soaks: wt(36), cells: wt(39), swell: wt(42), skull: wt(46), no: wt(48), that: wt(51), sip: wt(53), dont: wt(55), cta: 8.9,
};
const CUT_B = 3.8, CUT_C = 6.7, CUT_C2 = 9.35, CUT_D = 11.95, CUT_F = 14.1;
type Shot = 'A' | 'B' | 'C' | 'C2' | 'D' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_D, 'D'], [CUT_C2, 'C2'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const mod = (a: number, m: number) => ((a % m) + m) % m;

const BG = '#BFE6F7', WATER = '#5BB8F0', WATER_DK = '#2E8FD0', JUG = '#E3F4FD', PINK = '#E8768C', CELL = '#F6BFC8';

// ====================================================================================================================
// props
// ====================================================================================================================
const JUG_D = 'M -70 -30 Q -70 -50 -40 -60 L -24 -66 L -24 -100 L 24 -100 L 24 -66 L 40 -60 Q 70 -50 70 -30 L 70 120 Q 70 140 50 140 L -50 140 Q -70 140 -70 120 Z';
/** the huge water jug, neck at local (0, -100); lv = how full; turned upside down the water sits at the neck end */
const Jug: React.FC<{x: number; y: number; a: number; lv: number; tau: number; uid: string}> = ({x, y, a, lv, tau, uid}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})`}>
    <defs><clipPath id={`jug${uid}`}><path d={JUG_D} /></clipPath></defs>
    <path d={JUG_D} fill={JUG} />
    <g clipPath={`url(#jug${uid})`}>
      <rect x={-90} y={-110} width={180} height={40 + 210 * lv} fill={WATER} />
      <path d={`M -90 ${(-70 + 210 * lv).toFixed(1)} Q -45 ${(-78 + 210 * lv + 6 * Math.sin(tau * 9)).toFixed(1)} 0 ${(-70 + 210 * lv).toFixed(1)} T 90 ${(-70 + 210 * lv).toFixed(1)}`} stroke={WATER_DK} strokeWidth={6} fill="none" />
      {Array.from({length: 6}, (_, i) => { const u = mod(tau * 1.4 + i / 6, 1); const by = lerp(-90, -70 + 210 * lv, 1 - u) + 0 * u;
        return <circle key={i} cx={-40 + rnd(i + 3) * 80} cy={by} r={6 + 8 * rnd(i + 7)} fill="#FFFFFF" opacity={0.75} />; })}
      <rect x={-56} y={-40} width={14} height={150} rx={7} fill="#FFFFFF" opacity={0.6} />
    </g>
    <path d={JUG_D} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -70 20 L 70 20 M -70 70 L 70 70" stroke={INK} strokeWidth={4} opacity={0.35} />
  </g>
);
/** drops spilling from the corners of his mouth */
const Spill: React.FC<{x: number; y: number; tau: number}> = ({x, y, tau}) => <g>
  {Array.from({length: 8}, (_, i) => { const sd = i % 2 ? 1 : -1; const u = mod(tau * 1.5 + i / 8, 1);
    const dx = x + sd * (46 + 90 * u * (0.6 + 0.6 * rnd(i + 11))) + 20, dy = y + 50 + 380 * u * u;
    const r = 9 + 6 * rnd(i + 21);
    return <path key={i} d={`M ${dx} ${dy - r * 1.8} Q ${dx + r} ${dy} ${dx} ${dy + r} Q ${dx - r} ${dy} ${dx} ${dy - r * 1.8} Z`} fill={WATER} stroke={INK} strokeWidth={4} />; })}
</g>;
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** a round X-ray panel in screen space; children are drawn in -300..300 */
const Panel: React.FC<{s: number; title: string; cy?: number; children: React.ReactNode}> = ({s, title, cy = 720, children}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: cy, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={660} height={660} viewBox="-330 -330 660 660" style={{overflow: 'visible'}}>
      <defs><clipPath id={`pn${title.replace(/ /g, '')}`}><circle r={300} /></clipPath></defs>
      <circle r={312} fill={INK} transform="translate(0 14)" />
      <circle r={300} fill={XNAVY} />
      <g clipPath={`url(#pn${title.replace(/ /g, '')})`}>{children}</g>
      <circle r={300} fill="none" stroke={INK} strokeWidth={14} />
      <circle r={286} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.35} />
    </svg>
    <div style={{position: 'absolute', left: 330, top: 12, transform: 'translate(-50%,-50%) rotate(-3deg)', background: GOLD, border: `7px solid ${INK}`, borderRadius: 18,
      padding: '2px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, whiteSpace: 'nowrap'}}>{title}</div>
  </div>
) : null;
const KIDNEY = 'M 0 -100 C 70 -100 92 -20 72 40 C 52 100 -20 112 -42 70 C -56 40 -12 12 -30 -20 C -50 -52 -52 -100 0 -100 Z';
const Kidneys: React.FC<{t: number}> = ({t}) => {
  const fill = seg(t, CUT_B, T.hour2 + 0.3);
  return <g>
    {/* water pouring in from the top (4 L) */}
    {Array.from({length: 10}, (_, i) => { const u = mod(t * 2.2 + i / 10, 1); const x = -150 + (i % 5) * 75; const y = -300 + 200 * u;
      return <circle key={i} cx={x + 10 * Math.sin(i)} cy={y} r={14} fill={WATER} stroke={INK} strokeWidth={3} />; })}
    <text x={0} y={-215} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke">IN: 4 L</text>
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 110} 10) scale(${-sd} 1) scale(${1 + 0.04 * Math.sin(t * 6)})`}>
      <path d={KIDNEY} fill={PINK} stroke={XBONE} strokeWidth={8} />
      <path d="M 10 -60 Q 40 0 10 60" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.5} />
    </g>)}
    {/* full to the top: the water piles up around them */}
    <rect x={-300} y={300 - 280 * fill} width={600} height={300} fill={WATER} opacity={0.35} />
    <path d="M -110 70 Q -60 160 0 170 Q 60 160 110 70" stroke={XBONE} strokeWidth={14} fill="none" />
    <path d="M 0 170 L 0 200" stroke={XBONE} strokeWidth={14} />
    {(() => { const u = mod(t * 0.9, 1); return <circle cx={0} cy={210 + 50 * u * u} r={14} fill={WATER} stroke={INK} strokeWidth={3} />; })()}
    <text x={0} y={290} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke">OUT: 1 L</text>
  </g>;
};
const Blood: React.FC<{t: number}> = ({t}) => {
  const u = seg(t, T.extra, T.blood + 0.2), saltLv = 1 - 0.62 * u;
  return <g>
    <rect x={-300} y={-300} width={600} height={600} fill="#9E2B3C" />
    {/* water drops crowding in between the salt */}
    {Array.from({length: 26}, (_, i) => { const on = seg(u, i / 30, i / 30 + 0.08); if (on < 0.01) return null;
      const x = -230 + rnd(i + 51) * 400, y = -200 + rnd(i + 61) * 380 + 8 * Math.sin(t * 3 + i);
      return <circle key={'w' + i} cx={x} cy={y} r={20 * on} fill={WATER} stroke={INK} strokeWidth={3} />; })}
    {Array.from({length: 10}, (_, i) => { const x = -230 + rnd(i + 71) * 400 + 6 * Math.sin(t * 2 + i), y = -200 + rnd(i + 81) * 380;
      return <rect key={'s' + i} x={x - 14} y={y - 14} width={28} height={28} transform={`rotate(${20 + i * 17} ${x} ${y})`} fill="#FFFFFF" stroke={INK} strokeWidth={4} />; })}
    {/* the salt bar */}
    <rect x={150} y={-170} width={70} height={340} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    <rect x={158} y={162 - 324 * saltLv} width={54} height={324 * saltLv} rx={8} fill={u > 0.6 ? RED : GOLD} />
    <text x={185} y={-190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">SALT</text>
  </g>;
};
const Cells: React.FC<{t: number}> = ({t}) => {
  const g = seg(t, T.soaks, T.swell + 0.35), k = 1 + 0.55 * (g * g * (3 - 2 * g)), strain = seg(t, T.swell, T.swell + 0.3);
  return <g>
    <rect x={-300} y={-300} width={600} height={600} fill="#7E2236" />
    {[[-120, -90, 0], [120, -60, 1], [0, 130, 2]].map(([x, y, i]) => {
      const wob = 1 + 0.03 * strain * Math.sin(t * 30 + i * 2);
      return <g key={i} transform={`translate(${x} ${y}) scale(${(k * wob).toFixed(3)})`}>
        <circle r={78} fill={CELL} stroke={INK} strokeWidth={7 / k} />
        <circle r={26} cx={10} cy={-6} fill="#B0566A" stroke={INK} strokeWidth={5 / k} />
        <ellipse cx={-34} cy={-36} rx={16} ry={9} fill="#FFFFFF" opacity={0.6} transform="rotate(-35 -34 -36)" />
        {strain > 0.01 ? [0, 1, 2].map((j) => <path key={j} d={`M ${88} ${-30 + 30 * j} l 20 0`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={strain} />) : null}
      </g>; })}
    {/* water arrows going in */}
    {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3; const u = mod(t * 1.6 + i / 8, 1);
      const r = 290 - 90 * u; const x = Math.cos(a) * r, y = Math.sin(a) * r;
      return <circle key={i} cx={x} cy={y} r={13} fill={WATER} stroke={INK} strokeWidth={3} opacity={g < 1 ? 1 : 0.4} />; })}
  </g>;
};
const Skull: React.FC<{t: number}> = ({t}) => {
  const g = seg(t, CUT_D + 0.1, T.no), rb = lerp(150, 206, g * g * (3 - 2 * g)), press = seg(t, T.no - 0.1, T.no + 0.2);
  const jit = press * 4 * Math.sin(t * 40);
  return <g>
    <path d="M -230 40 C -240 -190 240 -190 230 40 C 228 120 190 150 150 170 L 140 250 L -140 250 L -150 170 C -190 150 -228 120 -230 40 Z" fill="none" stroke={XBONE} strokeWidth={22} />
    <circle cx={0} cy={-10} r={218} fill="none" stroke={RED} strokeWidth={16 * press} opacity={press * (0.6 + 0.4 * Math.sin(t * 18))} />
    <g transform={`translate(${jit} -10)`}>
      <circle r={rb} fill={CELL} stroke={INK} strokeWidth={8} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * rb * 0.15} ${-rb * 0.8} q ${sd * 40} 30 ${sd * 10} 70 q ${sd * -30} 40 ${sd * 30} 80 q ${sd * 50} 30 ${sd * 20} 90`}
        stroke="#C9667B" strokeWidth={9} fill="none" strokeLinecap="round" />)}
      <path d={`M 0 ${-rb} L 0 ${rb * 0.9}`} stroke="#C9667B" strokeWidth={9} />
    </g>
    {press > 0.01 ? [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; const r = 238 + 10 * Math.sin(t * 14 + i);
      return <path key={i} d={`M ${Math.cos(a) * r} ${Math.sin(a) * r - 10} l ${Math.cos(a) * 34} ${Math.sin(a) * 34}`} stroke={RED} strokeWidth={14 * press} strokeLinecap="round" />; }) : null}
  </g>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
const chugGuy = (tau: number): GS => ({...G0, x: 0, y: -84, mood: 'hold', look: [0.35, -0.7], tilt: -10 + 2 * Math.sin(tau * 2.3), puff: 0.75 + 0.25 * Math.sin(tau * 7),
  hA: [-58, -6], hB: [96, -214], fA: [-30, 70], fB: [30, 70], sq: 0.06 * Math.sin(tau * 7), wig: 0.3});
const jugAt = (g: GS, tau: number) => { const m = headPt(g, [22, 10]); const a = -140 + 3 * Math.sin(tau * 2.3);
  const tip = rot2([0, -100], a); return {x: m[0] - tip[0], y: m[1] - tip[1], a, mouth: m}; };
const lvAt = (tau: number) => 0.62 - 0.035 * tau;
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return chugGuy(hold0(t));
  if (sh === 'F') return chugGuy(hold0(t - TLAST));
  const base = {...G0, x: 0, y: -84, look: [0, -0.6] as P2, tilt: 3 * Math.sin(t * 2)};
  if (sh === 'B') return {...base, mood: 'oof', hA: [-50, 0], hB: [50, -4]};                    // holding his belly
  if (sh === 'C' || sh === 'C2') return {...base, mood: 'worry', hA: [-80, -20], hB: [84, -24], wig: 0.6};
  return {...base, mood: 'shock', hA: [-66, -236], hB: [66, -236], tilt: 4 * Math.sin(t * 9) * seg(t, T.no, T.no + 0.2), wig: 1};   // hands on his head
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.0, CUT_B);
    const k = Math.exp(lerp(Math.log(2.35), Math.log(2.05), u)); return {x: lerp(36, 30, u), y: lerp(-300, -290, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -512, k: 1.4}, {t: CUT_C - 0.001, x: 0, y: -512, k: 1.4},
    {t: CUT_C, x: 0, y: -500, k: 1.45}, {t: CUT_C2 - 0.001, x: 0, y: -500, k: 1.47},
    {t: CUT_C2, x: 0, y: -512, k: 1.4}, {t: CUT_D - 0.001, x: 0, y: -512, k: 1.4},
    {t: CUT_D, x: 0, y: -500, k: 1.45}, {t: CUT_F - 0.001, x: 0, y: -500, k: 1.5},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const WaterScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, uid = 'w', thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, 2 + hit(t, T.kill, 8, 6) + hit(t, T.no, 12, 5));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const chug = sh === 'A' || sh === 'F';
  const jug = jugAt(g, tau);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      {chug ? <Layer cam={cam} z={1000}><W>
        <Spill x={jug.mouth[0]} y={jug.mouth[1]} tau={tau} />
        <Jug x={jug.x} y={jug.y} a={jug.a} lv={lvAt(tau)} tau={tau} uid={uid} />
      </W></Layer> : null}
      {thumb ? null : <>
        {sh === 'A' ? <>
          <BigWord text="4 LITRES" top={1480} s={popIn(t, T.four, 0.22) * (t < T.kill ? 1 : 0)} color={WATER} size={130} rot={-5} />
          <BigWord text="IN 1 HOUR" top={1640} s={popIn(t, T.hour, 0.22) * (t < T.kill ? 1 : 0)} color="#FFFFFF" size={100} rot={-3} />
          <BigWord text="CAN KILL" top={1560} s={popIn(t, T.kill, 0.2)} color={RED} size={170} rot={-6} />
        </> : null}
        {sh === 'B' ? <><Panel s={popIn(t, CUT_B + 0.02, 0.3)} title="YOUR KIDNEYS"><Kidneys t={t} /></Panel>
          <BigWord text="1 L / HOUR" top={1110} s={popIn(t, T.one, 0.22)} color={GOLD} size={120} rot={-4} /></> : null}
        {sh === 'C' ? <><Panel s={popIn(t, CUT_C + 0.02, 0.3)} title="YOUR BLOOD"><Blood t={t} /></Panel>
          <BigWord text="SALT DROPS" top={1110} s={popIn(t, T.salt, 0.22)} color="#FFFFFF" size={110} rot={-4} /></> : null}
        {sh === 'C2' ? <><Panel s={popIn(t, CUT_C2 + 0.02, 0.3)} title="YOUR CELLS"><Cells t={t} /></Panel>
          <BigWord text="CELLS SWELL" top={1110} s={popIn(t, T.swell, 0.22)} color={RED} size={120} rot={-5} /></> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="YOUR SKULL"><Skull t={t} /></Panel>
          <BigWord text="NO ROOM" top={1110} s={popIn(t, T.no, 0.2)} color={RED} size={160} rot={-6} /></> : null}
        {sh === 'F' ? <>
          <BigWord text="SIP IT" top={1500} s={popIn(t, T.sip, 0.2) * (t < T.dont ? 1 : 0)} color="#3DBB61" size={160} rot={-5} />
          <BigWord text="DON'T CHUG" top={1500} s={popIn(t, T.dont, 0.2) * (tau < -0.5 ? 1 : 0)} color={RED} size={130} rot={-4} />
        </> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you drank way too much water??" handle="@thirsty_doodle" likes="3.9K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="How much water do you drink a day?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const waterCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): splash + glugging
    {f: 'splash.wav', at: 0, db: -8}, {f: 'glug.wav', at: 0.05, db: -12}, {f: 'gulp.wav', at: 1.3, db: -14}, {f: 'glug.wav', at: 2.0, db: -16},
    {f: 'record_scratch.wav', at: T.kill, db: -14},
    // B: kidneys
    {f: 'whoosh_slow.wav', at: CUT_B, db: -18}, {f: 'bubbles.wav', at: CUT_B + 0.1, db: -24, to: 1.6}, {f: 'tick.wav', at: T.one, db: -14}, {f: 'ding.mp3', at: T.one + 0.1, db: -18},
    // C: blood
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'bubblestream.wav', at: T.extra, db: -22, to: 1.6}, {f: 'slide_down.wav', at: T.salt, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // C2: cells
    {f: 'whoosh_slow.wav', at: CUT_C2, db: -18}, {f: 'stretch.wav', at: T.cells, db: -16}, {f: 'squelch.wav', at: T.swell, db: -14},
    // D: skull
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, {f: 'heartbeat_fast.wav', at: CUT_D + 0.1, db: -18, to: 1.9}, {f: 'creak.wav', at: T.skull + 0.2, db: -16}, {f: 'thud.wav', at: T.no, db: -10},
    // F: back to the chug (frame 0's splash is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'glug.wav', at: CUT_F + 0.1, db: -18}, {f: 'pop.wav', at: T.sip, db: -16}, {f: 'wrong.wav', at: T.dont, db: -18},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const WaterFx: React.FC = () => <SoundLayer cues={waterCues()} />;
export const WaterVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<WaterScene t={0} uid="s" />}>
        <WaterScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="water/vo/tight.mp3" voiceAt={0.1} cues={waterCues()} />
    </AbsoluteFill>
  );
};
export const WaterWide: React.FC = () => <WideFit.Provider value={0.72}><WaterVideo /></WideFit.Provider>;
