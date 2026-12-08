// "What if you never slept?" - wider "What if...?" niche test #8 (research/2026-12-08-findings.md). All in code.
// Frame 0: close on him wide-eyed, gulping a mug of coffee, the wall clock's hands racing (+8 HOURS). 3.65 a tear-off calendar
// flips DAY 1 -> 4 while his eye bags grow; squiggles around his head (SEEING THINGS). 6.75 outside: a stop sign grows eyes and
// waves, he waves back (HI?). 8.8 swaying, half asleep: RECORD 11 DAYS. 10.75 a lab rat kept awake on a tiny platform keels over
// (WITHIN A MONTH). 13.2 back in the kitchen he pours another coffee and gulps it = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, camAt, Key, lerp,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.06), word times in src/data/words.json. Last word ends 15.23 s.
export const DURATION = 931 / FPS;    // 15.52 s: the frame before the last (929) is on boil wobble 0, like frame 0
export const TLAST = (931 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  eight: wt(5), hours: wt(7), but: wt(10), four: wt(13), see: wt(15), there: wt(19), street: wt(21), sign: wt(22), person: wt(27),
  record: wt(29), eleven: wt(31), rats: wt(33), awake: wt(35), die: wt(36), month: wt(39), so: wt(40), pours: wt(42),
  cta: 8.9,
};
const CUT_B = 3.65, CUT_C = 6.75, CUT_D = 8.8, CUT_E = 10.75, CUT_F = 13.2;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };
const SIP = -0.45;   // tau: the mug reaches his mouth (F), held through frame 0

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const BG = '#F6EEDD', FLOOR = '#C9A57A', COFFEE = '#6B3E26', BAG = '#8E6FB3';

// ====================================================================================================================
// props
// ====================================================================================================================
const Kitchen: React.FC<{t: number; spin: number}> = ({t, spin}) => (
  <W>
    <rect x={-3000} y={-3000} width={6000} height={3000} fill={BG} />
    <rect x={-3000} y={0} width={6000} height={1500} fill={FLOOR} stroke={INK} strokeWidth={8} />
    <rect x={-900} y={-300} width={700} height={300} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <rect x={-920} y={-330} width={740} height={34} rx={6} fill="#DCD3C4" stroke={INK} strokeWidth={8} />
    {/* the wall clock, hands racing */}
    <g transform="translate(-250 -620)">
      <circle r={120} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
      {Array.from({length: 12}, (_, i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={96 * Math.sin(a)} cy={-96 * Math.cos(a)} r={7} fill={INK} />; })}
      <path d={`M 0 0 L ${80 * Math.sin(t * spin * 6)} ${-80 * Math.cos(t * spin * 6)}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M 0 0 L ${52 * Math.sin(t * spin * 0.5)} ${-52 * Math.cos(t * spin * 0.5)}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <circle r={10} fill={RED} />
    </g>
  </W>
);
const Mug: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`}>
    <path d="M 40 -30 Q 80 -30 80 0 Q 80 30 40 30" stroke={INK} strokeWidth={14} fill="none" />
    <path d="M 40 -30 Q 80 -30 80 0 Q 80 30 40 30" stroke="#FFFFFF" strokeWidth={6} fill="none" />
    <rect x={-50} y={-60} width={96} height={120} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
    <rect x={-40} y={-30} width={76} height={20} fill={RED} />
    <ellipse cx={-2} cy={-60} rx={46} ry={10} fill={COFFEE} stroke={INK} strokeWidth={5} />
  </g>
);
const StopSign: React.FC<{alive: number; t: number}> = ({alive, t}) => (
  <g transform="translate(250 0)">
    <rect x={-14} y={-560} width={28} height={560} fill="#9AA3AF" stroke={INK} strokeWidth={7} />
    {alive > 0.01 ? <path d={`M -10 -560 Q -110 ${-600 - 80 * alive} -160 ${-700 - 60 * Math.max(0, Math.sin(t * 10)) * alive}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /> : null}
    {alive > 0.01 ? <path d="M 10 -560 Q 100 -520 150 -470" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /> : null}
    <path d="M -55 -780 L 55 -780 L 133 -702 L 133 -592 L 55 -514 L -55 -514 L -133 -592 L -133 -702 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {alive > 0.5 ? <g>
      <circle cx={-40} cy={-690} r={26} fill="#FFFFFF" stroke={INK} strokeWidth={5} /><circle cx={40} cy={-690} r={26} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <circle cx={-46} cy={-688} r={11} fill={INK} /><circle cx={34} cy={-688} r={11} fill={INK} />
      <path d="M -50 -610 Q 0 -570 50 -610" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" />
    </g> : <text x={0} y={-628} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FFFFFF">STOP</text>}
  </g>
);
/** E: a lab rat kept awake on a small platform; down 0..1 = keels over */
const Rat: React.FC<{t: number; down: number}> = ({t, down}) => (
  <g transform="translate(330 0)">
    <rect x={-400} y={-120} width={800} height={120} fill="#9FD4EE" stroke={INK} strokeWidth={8} />
    <rect x={-120} y={-190} width={240} height={34} rx={8} fill="#B9BEC6" stroke={INK} strokeWidth={7} />
    <rect x={-14} y={-156} width={28} height={40} fill="#9AA3AF" stroke={INK} strokeWidth={6} />
    <g transform={`translate(0 -190) rotate(${(-90 * down).toFixed(1)} 0 0)`}>
      <path d="M 70 -30 Q 160 -10 190 -70" stroke="#E9A2AE" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-60} rx={90} ry={56} fill="#C7C9CE" stroke={INK} strokeWidth={7} />
      <circle cx={-70} cy={-104} r={30} fill="#C7C9CE" stroke={INK} strokeWidth={6} /><circle cx={-70} cy={-104} r={15} fill="#E9A2AE" />
      <ellipse cx={-100} cy={-50} rx={40} ry={32} fill="#C7C9CE" stroke={INK} strokeWidth={6} />
      <circle cx={-140} cy={-46} r={9} fill="#E9A2AE" stroke={INK} strokeWidth={3} />
      {down > 0.5 ? <path d="M -116 -68 l 16 16 M -100 -68 l -16 16" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        : <g><circle cx={-108} cy={-60} r={7} fill={INK} /><path d={`M -120 ${-66 + 4 * Math.sin(t * 6)} h 24`} stroke={INK} strokeWidth={4} /></g>}
    </g>
  </g>
);
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
/** B: the tear-off calendar, DAY 1 -> 4 */
const Calendar: React.FC<{t: number}> = ({t}) => {
  const day = 1 + Math.min(3, Math.floor(seg(t, CUT_B + 0.1, T.four) * 3.999));
  const s = popIn(t, CUT_B + 0.02, 0.2);
  const flip = ((seg(t, CUT_B + 0.1, T.four) * 3.999) % 1);
  return <div style={{position: 'absolute', left: 830, top: 560, transform: `translate(-50%,-50%) rotate(4deg) scale(${0.8 * s})`, width: 300, background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: 18,
    textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`, overflow: 'hidden'}}>
    <div style={{background: RED, color: '#FFFFFF', fontSize: 52, padding: '6px 0', borderBottom: `8px solid ${INK}`}}>DAY</div>
    <div style={{fontSize: 150, lineHeight: 1.1, color: day === 4 ? RED : INK, transform: `translateY(${day < 4 && flip > 0.8 ? -(flip - 0.8) * 300 : 0}px)`}}>{day}</div>
  </div>;
};
const RecordCard: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t, T.record, 0.25) * inS(t, T.record, CUT_E);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: 540, top: 620, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: GOLD, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '14px 44px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`}}>
    <div style={{fontSize: 52, color: INK}}>RECORD AWAKE</div>
    <div style={{fontSize: 130, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{t >= T.eleven ? '11 DAYS' : '?'}</div>
  </div>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; mug?: {x: number; y: number; a: number}; tired: number; pour: number};
const base = (extra: Partial<GS> = {}): GS => ({...G0, x: 0, y: -84, mood: 'pop', look: [0.2, 0], hA: [-58, 50], hB: [58, 50], fA: [-26, 70], fB: [26, 70], ...extra});
/** frame 0 / F: wide-eyed, gulping coffee (mug at his mouth); before SIP (F) he pours and lifts it */
const openState = (tau0: number): ST => {
  const tau = hold0(tau0);
  const g0 = base({mood: 'pop', look: [0.3, -0.5], tilt: -6});
  const m = headPt(g0, [10, 22]);
  const atMouth = {x: m[0] + 92, y: m[1] + 40, a: -52};
  if (tau < SIP) {
    const lift = seg(tau, SIP - 0.4, SIP);
    const low = {x: 150, y: -140, a: 0};
    const mug = {x: lerp(low.x, atMouth.x, lift), y: lerp(low.y, atMouth.y, lift), a: lerp(0, atMouth.a, lift)};
    return {him: base({mood: 'focus', look: [0.8, 0.6], hB: [mug.x - g0.x - 40, mug.y - g0.y + 30], hA: [60, -90 + 50 * lift]}), mug, tired: 0.4 * (1 - lift), pour: 1 - seg(tau, SIP - 0.55, SIP - 0.4)};
  }
  const gulp = Math.sin(Math.max(0, tau - SIP) * 9) * (tau < 1.6 ? 1 : 0);
  const down = seg(tau, 1.6, 2.0);
  const mug = {x: lerp(atMouth.x, 160, down), y: lerp(atMouth.y, -150, down), a: lerp(atMouth.a, 0, down)};
  return {him: base({mood: tau > 2.0 ? 'joy' : 'pop', look: [0.3, -0.5], tilt: -6 * (1 - down), sq: 0.04 * gulp, hB: [mug.x - g0.x - 40, mug.y - g0.y + 30], hA: tau > 2.0 ? [-120, -190] : [-58, 50]}), mug, tired: 0, pour: 0};
};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'B') { const tr = seg(t, CUT_B + 0.1, T.four + 0.3);
    return {him: base({mood: t > T.there - 0.2 ? 'dizzy' : tr > 0.6 ? 'oof' : 'focus', look: [0, 0], tilt: 5 * Math.sin(t * 3) * tr}), tired: tr, pour: 0}; }
  if (sh === 'C') { const wave = seg(t, T.person + 0.15, T.person + 0.4);
    return {him: base({x: -200, mood: t > T.person ? 'joy' : 'oof', look: [1, -0.4], hB: wave > 0 ? [120, -200 + 30 * Math.sin(t * 12)] : [58, 50]}), tired: 1, pour: 0}; }
  if (sh === 'D') return {him: base({mood: 'sleep', look: [0, 0.3], rot: 8 * Math.sin(t * 2.2), tilt: 10 * Math.sin(t * 1.7 + 1)}), tired: 1, pour: 0};
  if (sh === 'E') return {him: base({x: -170, mood: t > T.die ? 'shock' : 'worry', look: [1, 0.3]}), tired: 1, pour: 0};
  return openState(t - TLAST);
};

// ====================================================================================================================
// camera
// ====================================================================================================================
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 2.0, CUT_B);
    const k = Math.exp(lerp(Math.log(3.0), Math.log(2.2), u)); return {x: lerp(50, 0, u), y: lerp(-270, -300, u), z: 1000 - 1000 / k}; }
  return camAt([
    {t: CUT_B, x: 0, y: -230, k: 2.6}, {t: CUT_C - 0.001, x: 0, y: -240, k: 3.0},
    {t: CUT_C, x: 30, y: -360, k: 1.35}, {t: CUT_D - 0.001, x: 30, y: -360, k: 1.42},
    {t: CUT_D, x: 0, y: -240, k: 2.6}, {t: CUT_E - 0.001, x: 0, y: -240, k: 2.8},
    {t: CUT_E, x: 90, y: -300, k: 1.5}, {t: CUT_F - 0.001, x: 90, y: -300, k: 1.55},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SleepScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const S = stateAt(t);
  const g = S.him;
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.die, 6, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const head = headPt(g, [0, 0]);
  const kitchen = sh === 'A' || sh === 'B' || sh === 'D' || sh === 'F';
  const sk = {
    plus8: popIn(t, T.eight, 0.22) * inS(t, T.eight, CUT_B),
    seeing: popIn(t, T.see, 0.22) * inS(t, T.see, CUT_C),
    hi: popIn(t, T.person + 0.2, 0.22) * inS(t, T.person + 0.2, CUT_D),
    month: popIn(t, T.month - 0.1, 0.22) * inS(t, T.month - 0.1, CUT_F),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  const bags = S.tired;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: BG}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}>
        {kitchen ? <Kitchen t={tau} spin={sh === 'B' ? 3 : 1} /> : <W>
          <rect x={-3000} y={-3000} width={6000} height={3000} fill={sh === 'E' ? '#EEF3F6' : '#D8ECF7'} />
          <rect x={-3000} y={0} width={6000} height={1500} fill={sh === 'E' ? '#DADFE4' : '#BFC5CC'} stroke={INK} strokeWidth={8} />
          {sh === 'C' ? <StopSign alive={seg(t, T.person - 0.25, T.person + 0.05)} t={t} /> : null}
          {sh === 'E' ? <Rat t={t} down={seg(t, T.die, T.die + 0.25)} /> : null}
        </W>}
      </Layer>
      <Layer cam={cam} z={1000}>
        <Guy t={tau} g={g} />
        <W>
          {/* eye bags */}
          {bags > 0.05 ? [-1, 1].map((sd) => { const p = headPt(g, [sd * 26, 12]); return <path key={sd} d={`M ${p[0] - 20} ${p[1]} Q ${p[0]} ${p[1] + 16 * bags} ${p[0] + 20} ${p[1]}`} stroke={BAG} strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.min(1, bags * 1.5)} />; }) : null}
          {/* coffee pot pouring (F) */}
          {S.mug && S.pour > 0.01 ? <g transform={`translate(${S.mug.x - 30} ${S.mug.y - 170}) rotate(${-40 * S.pour})`}>
            <path d="M -60 -60 L 60 -60 L 70 60 L -70 60 Z" fill="#E8EEF2" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d="M -60 -60 L 60 -60 L 66 0 L -66 0 Z" fill={COFFEE} opacity={0.8} />
            <path d="M 60 -50 L 100 -70" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          </g> : null}
          {S.mug && S.pour > 0.01 ? <path d={`M ${S.mug.x + 40} ${S.mug.y - 180} Q ${S.mug.x + 20} ${S.mug.y - 120} ${S.mug.x} ${S.mug.y - 60}`} stroke={COFFEE} strokeWidth={14} fill="none" strokeLinecap="round" opacity={S.pour} /> : null}
          {S.mug ? <Mug x={S.mug.x} y={S.mug.y} a={S.mug.a} /> : null}
        </W>
      </Layer>
      <Layer cam={cam} z={1000} paper={false}>
        <W>
          {/* steam from the mug */}
          {S.mug ? [0, 1].map((i) => { const ph = (tau * 0.9 + i / 2 + 10) % 1;
            return <path key={i} d={`M ${S.mug!.x - 10 + 26 * i} ${S.mug!.y - 80 - 90 * ph} q 14 -20 0 -40 q -14 -20 0 -40`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.9 * (1 - ph)} />; }) : null}
          {/* B: squiggles around his head (seeing things) */}
          {sh === 'B' && t > T.see - 0.2 ? Array.from({length: 5}, (_, i) => { const a = t * 1.5 + (i * 2 * Math.PI) / 5;
            return <path key={i} transform={`translate(${head[0] + 130 * Math.cos(a)} ${head[1] - 20 + 70 * Math.sin(a)}) rotate(${a * 60})`} d="M -20 0 q 10 -16 20 0 q 10 16 20 0" stroke={['#8E6FB3', '#3FA7D6', '#E2453C', '#59B36B', '#E0A400'][i]} strokeWidth={7} fill="none" strokeLinecap="round" />; }) : null}
          {/* D: Zzz */}
          {sh === 'D' ? [0, 1, 2].map((i) => { const ph = (t * 0.7 + i / 3) % 1;
            return <text key={i} x={head[0] + 80 + 60 * ph} y={head[1] - 60 - 120 * ph} fontFamily={FONT} fontWeight={900} fontSize={30 + 20 * ph} fill="#FFFFFF" stroke={INK} strokeWidth={5} paintOrder="stroke" opacity={1 - ph}>Z</text>; }) : null}
        </W>
      </Layer>
      {thumb ? null : <>
        {sh === 'A' ? <BigWord text="+8 HOURS" top={1480} s={sk.plus8} color={GOLD} size={140} rot={-6} /> : null}
        {sh === 'B' ? <><Calendar t={t} /><BigWord text="SEEING THINGS" top={1480} s={sk.seeing} color="#FFFFFF" size={100} rot={-5} /></> : null}
        {sh === 'C' ? <BigWord text="HI?" top={1450} s={sk.hi} color={GOLD} size={150} rot={-6} /> : null}
        {sh === 'D' ? <RecordCard t={t} /> : null}
        {sh === 'E' ? <BigWord text="DEAD IN A MONTH" top={600} s={sk.month} color={RED} size={96} rot={-5} /> : null}
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? tau : t} text="what if you never had to sleep??" handle="@wideawake_doodle" likes="4.9K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={CUT_E + 0.2} until={TLAST - 0.55} text="How long have you stayed awake?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const sleepCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): a big gulp + the clock ticking fast
    {f: 'gulp.wav', at: 0, db: -6}, {f: 'tick.wav', at: 0.05, db: -18}, {f: 'tick2.wav', at: 0.6, db: -20}, {f: 'gulp.wav', at: 0.75, db: -14},
    {f: 'ding.mp3', at: T.eight, db: -18}, {f: 'tada.wav', at: T.hours + 0.1, db: -24, to: 0.9},
    // B: calendar flips, the world wobbles
    {f: 'page_flip.wav', at: CUT_B + 0.1 + 0.75, db: -16}, {f: 'page_flip.wav', at: CUT_B + 0.1 + 1.5, db: -16}, {f: 'page_flip.wav', at: T.four - 0.05, db: -14},
    {f: 'shimmer.wav', at: T.see, db: -16}, {f: 'dizzy_birds.wav', at: T.there - 0.2, db: -22, to: 0.9},
    // C: the sign comes alive
    {f: 'whoosh_slow.wav', at: CUT_C, db: -24}, {f: 'fwoop.wav', at: T.person - 0.2, db: -14}, {f: 'giggle.mp3', at: T.person + 0.3, db: -22, to: 0.8},
    // D: swaying, snore, the record
    {f: 'yawn.wav', at: CUT_D + 0.05, db: -16}, {f: 'drumroll.wav', at: T.record, db: -22, to: T.eleven - T.record}, {f: 'tada.wav', at: T.eleven, db: -18, to: 1.0},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: the rat keels over
    {f: 'squeak.wav', at: CUT_E + 0.3, db: -18}, {f: 'yawn.wav', at: T.awake - 0.2, db: -22}, {f: 'thud.wav', at: T.die + 0.2, db: -12}, {f: 'crowd_gasp.wav', at: T.die + 0.3, db: -22, to: 0.9},
    // F: pouring coffee (frame 0's gulp is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -26}, {f: 'glug.wav', at: TLAST + SIP - 0.55, db: -14},
  ];
  return cues.filter((c) => c.at >= 0).map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const SleepFx: React.FC = () => <SoundLayer cues={sleepCues()} />;
export const SleepVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SleepScene t={0} uid="s" />}>
        <SleepScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="nosleep/vo/tight.mp3" voiceAt={0.1} cues={sleepCues()} />
    </AbsoluteFill>
  );
};
export const SleepWide: React.FC = () => <WideFit.Provider value={0.72}><SleepVideo /></WideFit.Provider>;
