// "What if you could never feel pain?" - wider "What if...?" niche test #7 (research/2026-12-08-findings.md). All in code.
// Frame 0: close on his face as a spring boxing glove hits his cheek (BONK) - he just grins. 4.05 his pain alarm: a siren
// with its bulb dead (ALARM OFF). 5.9 close-up chewing: he chomps his own tongue, smiling (BITES HIS TONGUE). 8.3 his hand
// flat on a red-hot pan, smoke rising, still smiling (NO FLINCH). 9.9 he strolls along; an X-ray circle shows his shin bone
// cracked (BROKEN). 12.45 the glove again = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, inS, pulse, Txt, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.04), word times in src/data/words.json. Last word ends 14.35 s.
export const DURATION = 882 / FPS;    // 14.70 s: the frame before the last (880) is on boil wobble 0, like frame 0
export const TLAST = (882 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  hit: wt(8), keep: wt(10), smiling: wt(11), but: wt(12), alarm: wt(16), kids: wt(17), bite: wt(21), tongues: wt(24),
  burn: wt(25), hands: wt(27), stove: wt(30), walk: wt(32), broken: wt(34), bones: wt(35), noticing: wt(37), so: wt(38),
  cta: 8.4,
};
const CUT_B = 4.05, CUT_C = 5.9, CUT_D = 8.3, CUT_E = 9.9, CUT_F = 12.45;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const HITS = [0, 1.35, T.hit + 0.05];       // glove hits (tau, A / F)
const CHOMP = T.tongues - 0.05;             // C: the bite

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const BG = '#FFF4E3', FLOOR = '#E6C9A0', HOT = '#FF5A2B', XNAVY = '#151C40', XBONE = '#DCE6FF';

// ====================================================================================================================
// glove timing
// ====================================================================================================================
/** glove distance from his cheek (0 = contact) and time since the last hit */
const gloveAt = (tau: number): {d: number; since: number} => {
  let d = 520, since = 9;
  for (const h of HITS) {
    if (tau >= h - 0.22 && tau < h) d = Math.min(d, 520 * Math.pow((h - tau) / 0.22, 2));
    if (tau >= h && tau < h + 0.55) { d = Math.min(d, 520 * seg(tau, h + 0.1, h + 0.55)); since = tau - h; }
    if (tau >= h + 0.55 && tau - h < since) since = tau - h;
  }
  return {d, since};
};

// ====================================================================================================================
// sets / props
// ====================================================================================================================
const Room: React.FC = () => (
  <W>
    <rect x={-3000} y={-3000} width={6000} height={3000} fill={BG} />
    <rect x={-900} y={-900} width={420} height={330} rx={10} fill="#CFE9F6" stroke={INK} strokeWidth={8} />
    <path d="M -690 -900 v 330 M -900 -735 h 420" stroke={INK} strokeWidth={7} />
    <rect x={-3000} y={0} width={6000} height={1500} fill={FLOOR} stroke={INK} strokeWidth={8} />
  </W>
);
/** the spring boxing glove from the right; d = distance from his cheek */
const Glove: React.FC<{x: number; y: number; d: number}> = ({x, y, d}) => {
  const gx = x + d;
  const n = 7, len = 900 - d * 0.2;
  const coil = Array.from({length: n + 1}, (_, i) => `${i ? 'L' : 'M'} ${gx + 90 + (len * i) / n} ${y + (i % 2 ? -34 : 34)}`).join(' ');
  return <g>
    <path d={coil} stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" />
    <rect x={gx + 60} y={y - 40} width={60} height={80} rx={10} fill="#F2F2F2" stroke={INK} strokeWidth={7} />
    <path d={`M ${gx + 70} ${y - 70} Q ${gx - 10} ${y - 90} ${gx - 10} ${y} Q ${gx - 10} ${y + 80} ${gx + 70} ${y + 70} Z`} fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M ${gx + 20} ${y - 70} Q ${gx + 2} ${y - 120} ${gx + 50} ${y - 110} Q ${gx + 80} ${y - 90} ${gx + 60} ${y - 60}`} fill={RED} stroke={INK} strokeWidth={7} />
    <path d={`M ${gx + 10} ${y - 40} q 10 -10 26 -6`} stroke="#FFB3A8" strokeWidth={9} fill="none" strokeLinecap="round" />
  </g>;
};
/** B: the pain alarm, bulb dead */
const Siren: React.FC<{t: number}> = ({t}) => (
  <g transform="translate(-260 0)">
    <rect x={-16} y={-420} width={32} height={420} fill="#9AA3AF" stroke={INK} strokeWidth={7} />
    <rect x={-90} y={-460} width={180} height={50} rx={10} fill="#5E6672" stroke={INK} strokeWidth={8} />
    <path d="M -70 -460 Q -70 -600 0 -600 Q 70 -600 70 -460 Z" fill="#B9BEC6" stroke={INK} strokeWidth={8} />
    <path d="M -40 -500 Q -36 -560 0 -566" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
    {t > T.alarm ? <path d="M -60 -620 L 60 -440 M 60 -620 L -60 -440" stroke={RED} strokeWidth={16} strokeLinecap="round" /> : null}
    <text x={0} y={-640} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={INK}>PAIN</text>
  </g>
);
/** D: a stove with a red-hot pan */
const Stove: React.FC = () => (
  <g transform="translate(120 0)">
    <rect x={-260} y={-300} width={520} height={300} rx={12} fill="#F3F3F3" stroke={INK} strokeWidth={8} />
    {[-160, 0, 160].map((x) => <circle key={x} cx={x} cy={-120} r={26} fill="#DADADA" stroke={INK} strokeWidth={6} />)}
    <rect x={-270} y={-330} width={540} height={34} rx={8} fill="#E2E2E2" stroke={INK} strokeWidth={8} />
    <ellipse cx={-20} cy={-350} rx={190} ry={36} fill={HOT} stroke={INK} strokeWidth={8} />
    <ellipse cx={-20} cy={-356} rx={150} ry={24} fill="#FF8A4A" />
    <rect x={170} y={-366} width={220} height={30} rx={14} fill="#3A3A3A" stroke={INK} strokeWidth={7} />
  </g>
);
/** E: X-ray circle of his shin, the bone cracked */
const XPanel: React.FC<{t: number; s: number}> = ({t, s}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 760, top: 640, width: 520, height: 520, transform: `translate(-50%,-50%) scale(${0.78 * s})`}}>
    <svg width={520} height={520} viewBox="-260 -260 520 520">
      <circle r={244} fill={XNAVY} stroke={INK} strokeWidth={14} />
      <path d="M -60 -230 Q -80 -100 -70 0 Q -60 110 -80 230 L 60 230 Q 40 110 50 0 Q 60 -100 40 -230 Z" fill="#2B3566" />
      <path d="M -26 -230 L -30 -10 L 6 20 L -20 230 L 18 230 L 40 20 L 6 -10 L 12 -230 Z" fill={XBONE} stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
      <path d="M -36 -2 L -10 -12 L 2 6 L 28 -4 L 46 10" stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6 + 0.4 * Math.sin(t * 9)} />
      <text x={0} y={-180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">X-RAY</text>
    </svg>
  </div>
) : null;

const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'grin', look: [0.4, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
/** frame 0 / F: the glove hits his cheek, he tilts and grins */
const openState = (tau0: number): GS => {
  const tau = hold0(tau0);
  const {d, since} = gloveAt(tau);
  const knock = since < 9 ? Math.exp(-since * 5) * Math.cos(since * 14) : 0;
  const contact = d < 30 ? 1 - d / 30 : 0;
  return base({mood: 'joy', look: [0.6, -0.2], tilt: -22 * Math.max(knock, contact), sq: 0.25 * Math.max(knock, contact), rot: -4 * Math.max(knock, contact),
    hA: [-60, 40], hB: [70, 30], x: -10 * Math.max(knock, contact)});
};
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') return base({x: 60, mood: 'grin', look: [-0.8, -0.4], hA: [-120, -100], hB: [58, 50]});
  if (sh === 'C') { const c = seg(t, CHOMP - 0.05, CHOMP) * (1 - seg(t, CHOMP + 0.25, CHOMP + 0.4)) + 0.4 * Math.max(0, Math.sin(t * 9)) * (t < CHOMP - 0.1 ? 1 : 0);
    return base({mood: 'joy', look: [0, 0], sq: -0.06 * c, hA: [-50, 40], hB: [50, 40]}); }
  if (sh === 'D') return base({x: -230, mood: 'grin', look: [1, 0.4], hA: [-50, 40], hB: [200, -270 + 6 * Math.sin(t * 3)]});
  if (sh === 'E') { const s = Math.sin(t * 9);
    return base({x: -200 + 160 * seg(t, CUT_E, CUT_F), mood: 'joy', look: [1, 0], fA: [-26 + 18 * s, 70], fB: [26 - 18 * s, 70], hA: [-50 - 16 * s, 40], hB: [50 + 16 * s, 40]}); }
  return openState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const k = Math.exp(Math.log(2.8) + (Math.log(2.2) - Math.log(2.8)) * seg(tau, 1.8, CUT_B));
    return {x: 60, y: -250 + 40 * seg(tau, 1.8, CUT_B), z: 1000 - 1000 / k}; }
  return camAt([
    {t: CUT_B, x: -100, y: -340, k: 1.35}, {t: CUT_C - 0.001, x: -100, y: -340, k: 1.42},
    {t: CUT_C, x: 0, y: -240, k: 3.6}, {t: CUT_D - 0.001, x: 0, y: -240, k: 3.9},
    {t: CUT_D, x: -40, y: -300, k: 1.8}, {t: CUT_E - 0.001, x: -40, y: -300, k: 1.95},
    {t: CUT_E, x: -50, y: -230, k: 1.6}, {t: CUT_F - 0.001, x: 110, y: -230, k: 1.6},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const PainScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, HITS[1], 8, 6) + hit(t, HITS[2], 8, 6) + hit(t, CHOMP, 8, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const head = headPt(g, [0, 0]);
  const mouth = headPt(g, [2, 18]);
  const glove = sh === 'A' || sh === 'F' ? gloveAt(tau) : null;
  const sk = {
    smiling: popIn(t, T.keep, 0.22) * inS(t, T.keep, CUT_B),
    alarm: popIn(t, T.alarm, 0.22) * inS(t, T.alarm, CUT_C),
    chomp: pulse(t, CHOMP, 0.45),
    tongue: popIn(t, CHOMP + 0.5, 0.22) * inS(t, CHOMP + 0.5, CUT_D),
    flinch: popIn(t, T.stove, 0.22) * inS(t, T.stove, CUT_E),
    broken: popIn(t, T.broken, 0.22) * inS(t, T.broken, CUT_F),
    xray: popIn(t, T.walk - 0.1, 0.3) * inS(t, T.walk - 0.1, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  const chompK = sh === 'C' ? seg(t, CHOMP - 0.08, CHOMP) * (1 - seg(t, CHOMP + 0.3, CHOMP + 0.45)) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Room />{sh === 'B' ? <W><Siren t={t} /></W> : null}{sh === 'D' ? <W><Stove /></W> : null}</Layer>
      <Layer cam={cam} z={1000}>
        <Guy t={tau} g={g} />
        <W>
          {/* C: the tongue out, then teeth chomp on it */}
          {sh === 'C' ? <g>
            <ellipse cx={mouth[0]} cy={mouth[1] + 18} rx={22} ry={26} fill="#F07A8E" stroke={INK} strokeWidth={5} />
            <path d={`M ${mouth[0]} ${mouth[1] + 6} v 26`} stroke="#C2506A" strokeWidth={4} />
            <rect x={mouth[0] - 30} y={mouth[1] - 30 + 26 * chompK} width={60} height={20} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
            <rect x={mouth[0] - 30} y={mouth[1] + 34 - 20 * chompK} width={60} height={16} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          </g> : null}
          {glove ? <Glove x={head[0] + 92} y={head[1] + 10} d={glove.d} /> : null}
        </W>
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* A / F: stars after each hit */}
          {glove && glove.since < 1.0 ? [0, 1, 2].map((i) => { const a = glove.since * 5 + (i * 2 * Math.PI) / 3;
            return <path key={i} transform={`translate(${head[0] + 90 * Math.cos(a)} ${head[1] - 90 + 22 * Math.sin(a)}) scale(${1 - glove.since * 0.6})`} d="M 0 -18 L 5 -5 L 19 -5 L 8 4 L 12 18 L 0 9 L -12 18 L -8 4 L -19 -5 L -5 -5 Z" fill={GOLD} stroke={INK} strokeWidth={4} />; }) : null}
          {/* D: smoke rising off his hand */}
          {sh === 'D' && t > T.burn - 0.2 ? [0, 1, 2, 3].map((i) => { const ph = (t * 0.8 + i / 4) % 1;
            return <circle key={i} cx={g.x + g.hB[0] + 20 * Math.sin(t * 3 + i)} cy={g.y + g.hB[1] - 30 - 260 * ph} r={18 + 30 * ph} fill="#D9D9D9" stroke={INK} strokeWidth={4} opacity={1 - ph} />; }) : null}
        </W>
      </Layer>
      {thumb ? null : <>
        {sh === 'A' ? <BigWord text="STILL SMILING" top={1500} s={sk.smiling} color={GOLD} size={110} rot={-6} /> : null}
        {sh === 'B' ? <BigWord text="ALARM OFF" top={1450} s={sk.alarm} color={RED} size={130} rot={-5} /> : null}
        {sh === 'C' ? <BigWord text="CHOMP" top={560} s={sk.chomp} color="#FFFFFF" size={130} rot={-6} /> : null}
        {sh === 'C' ? <BigWord text="BIT HIS TONGUE" top={1500} s={sk.tongue} color="#FFFFFF" size={100} rot={-5} /> : null}
        {sh === 'D' ? <BigWord text="NO FLINCH" top={1450} s={sk.flinch} color={GOLD} size={130} rot={-6} /> : null}
        {sh === 'E' ? <><XPanel t={t} s={sk.xray} /><BigWord text="BROKEN" left={760} top={940} s={sk.broken} color={RED} size={110} rot={-6} /></> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? tau : t} text="what if you could never feel pain??" handle="@ouchless_doodle" likes="4.6K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={11.15} until={TLAST - 0.55} text="Would you switch pain off?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const painCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the glove BONK + spring
    {f: 'bonk.wav', at: 0, db: -6}, {f: 'twang.mp3', at: 0.05, db: -18, to: 0.5}, {f: 'bonk.wav', at: HITS[1], db: -10}, {f: 'bonk.wav', at: HITS[2], db: -10},
    {f: 'dizzy_birds.wav', at: 0.2, db: -24, to: 1.0}, {f: 'giggle.mp3', at: T.smiling, db: -24, to: 0.8},
    // B: the dead alarm
    {f: 'whoosh_slow.wav', at: CUT_B, db: -24}, {f: 'click.wav', at: T.alarm - 0.1, db: -16}, {f: 'sad_trombone.wav', at: T.alarm + 0.1, db: -22, to: 1.1},
    // C: chewing, the chomp
    {f: 'gnaw.wav', at: CUT_C + 0.1, db: -20, to: CHOMP - CUT_C - 0.2}, {f: 'chomp.wav', at: CHOMP, db: -8}, {f: 'crowd_gasp.wav', at: CHOMP + 0.15, db: -22, to: 0.9},
    // D: sizzle
    {f: 'sizzle.wav', at: T.burn - 0.1, db: -12, to: CUT_E - T.burn}, {f: 'crowd_ooh.wav', at: T.stove, db: -24, to: 0.9},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: walking, crack
    {f: 'footsteps.mp3', at: CUT_E, db: -22, to: 2.4}, {f: 'scanner.wav', at: T.walk - 0.1, db: -20}, {f: 'crack.wav', at: T.broken, db: -10}, {f: 'crowd_laugh.wav', at: T.noticing + 0.2, db: -26, to: 0.8},
    // F: the glove coming back (frame 0's bonk is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -26}, {f: 'whoosh.wav', at: TLAST - 0.28, db: -16},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const PainFx: React.FC = () => <SoundLayer cues={painCues()} />;
export const PainVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<PainScene t={0} uid="s" />}>
        <PainScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="nopain/vo/tight.mp3" voiceAt={0.1} cues={painCues()} />
    </AbsoluteFill>
  );
};
export const PainWide: React.FC = () => <WideFit.Provider value={0.72}><PainVideo /></WideFit.Provider>;
