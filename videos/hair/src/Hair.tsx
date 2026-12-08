// "What if you never cut your hair?" - wider "What if...?" niche test #14 (research/2026-12-08-findings.md). All in code.
// Frame 0: his hair shoots out in a timelapse (WHOOSH), a year counter ticks, +15 CM A YEAR. 4.4 it races for the floor and stops
// short (NOPE). 6.3 one hair in an X-ray of the scalp: it grows a few years... 9.0 ...then drops out (PLINK). 10.3 most people:
// STOPS AT THE WAIST. 12.7 the record: a 5.6 m river of hair. 15.5 back to the timelapse = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, headPt} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.08), word times in src/data/words.json. Last word ends 15.87 s.
export const DURATION = 970 / FPS;    // 16.17 s: the frame before the last (968) is on boil wobble 0, like frame 0
export const TLAST = (970 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  grows: wt(7), fifteen: wt(9), year: wt(12), but: wt(13), reach: wt(17), floor: wt(19), each: wt(20), few: wt(26), years: wt(27),
  falls: wt(30), own: wt(34), most: wt(36), stops: wt(39), waist: wt(43), record: wt(45), five: wt(48), metres: wt(52), cta: 9.3,
};
const CUT_B = 4.4, CUT_C = 6.3, CUT_E = 10.3, CUT_F = 12.7, CUT_G = 15.5;
type Shot = 'A' | 'B' | 'C' | 'E' | 'F' | 'G';
const CUTS: [number, Shot][] = [[CUT_G, 'G'], [CUT_F, 'F'], [CUT_E, 'E'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SKY = '#F3E6D2', FLOOR = '#C79A6B', HAIR = '#6B3F22', HAIR2 = '#8A5530', SKIN = '#F2C1A5', XNAVY = '#151C40';

// ====================================================================================================================
// props
// ====================================================================================================================
/** long hair behind him: from around the head down to len below the head top */
const HairBack: React.FC<{g: GS; len: number; t: number}> = ({g, len, t}) => {
  const top = headPt(g, [0, -72]), l = headPt(g, [-74, 0]), r = headPt(g, [74, 0]);
  const by = top[1] + len, w = 112 + Math.min(30, len * 0.08);
  const n = 8, bottom = Array.from({length: n + 1}, (_, i) => { const u = i / n, x = g.x + w - 2 * w * u, y = by + (i % 2 ? -18 : 0) + 6 * Math.sin(t * 5 + i);
    return `L ${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
  const d = `M ${l[0]} ${l[1]} Q ${l[0] - 6} ${top[1] - 10} ${top[0]} ${top[1] - 6} Q ${r[0] + 6} ${top[1] - 10} ${r[0]} ${r[1]} Q ${g.x + w + 10} ${lerp(r[1], by, 0.5)} ${g.x + w} ${by} ${bottom} Q ${g.x - w - 10} ${lerp(l[1], by, 0.5)} ${l[0]} ${l[1]} Z`;
  return <g>
    <path d={d} fill={HAIR} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-0.6, -0.2, 0.2, 0.6].map((k) => <path key={k} d={`M ${g.x + k * w * 0.8} ${l[1] + 20} Q ${g.x + k * w + 8 * Math.sin(t * 4 + k * 5)} ${lerp(l[1], by, 0.6)} ${g.x + k * w * 1.05} ${by - 30}`} stroke={HAIR2} strokeWidth={6} fill="none" strokeLinecap="round" />)}
  </g>;
};
/** the fringe over the top of his head (in front of the head) */
const Fringe: React.FC<{g: GS}> = ({g}) => {
  const p = (x: number, y: number) => headPt(g, [x, y]).map((v) => v.toFixed(1)).join(' ');
  return <path d={`M ${p(-70, -14)} Q ${p(-72, -80)} ${p(0, -76)} Q ${p(72, -80)} ${p(70, -14)} L ${p(52, -40)} L ${p(30, -30)} L ${p(10, -44)} L ${p(-12, -32)} L ${p(-34, -44)} L ${p(-52, -30)} Z`}
    fill={HAIR} stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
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
/** circle panel: one hair in the scalp; grows, then drops out (screen space) */
const OneHair: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const grow = seg(t, CUT_C + 0.2, T.years + 0.3), drop = seg(t, T.falls - 0.05, T.falls + 0.6), regrow = seg(t, T.own, CUT_E);
  const len = 40 + 300 * grow;
  const timer = Math.min(7, 1 + Math.floor(grow * 6));
  return <div style={{position: 'absolute', left: 540, top: 820, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={640} height={640} viewBox="-320 -320 640 640">
      <defs><clipPath id="hc"><circle r={300} /></clipPath></defs>
      <circle r={306} fill="#DFF1FB" stroke={INK} strokeWidth={14} />
      <g clipPath="url(#hc)">
        <rect x={-320} y={120} width={640} height={220} fill={SKIN} stroke={INK} strokeWidth={8} />
        <path d="M -40 330 Q -40 170 0 160 Q 40 170 40 330" fill="#F7D6C3" stroke={INK} strokeWidth={6} />
        {/* the hair: grows up out of the skin, then drops away */}
        <g transform={`translate(${60 * drop} ${420 * drop * drop}) rotate(${50 * drop})`}>
          <ellipse cx={0} cy={210} rx={22} ry={30} fill={HAIR} stroke={INK} strokeWidth={6} />
          <path d={`M 0 200 Q ${20 * Math.sin(t * 3)} ${200 - len * 0.5} ${10} ${200 - len}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M 0 200 Q ${20 * Math.sin(t * 3)} ${200 - len * 0.5} ${10} ${200 - len}`} stroke={HAIR} strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
        {regrow > 0 ? <path d={`M 0 210 L 0 ${210 - 70 * regrow}`} stroke={HAIR} strokeWidth={12} strokeLinecap="round" /> : null}
      </g>
      <g transform="translate(200 -170)" opacity={t < T.falls ? 1 : 0}>
        <rect x={-90} y={-46} width={180} height={92} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
        <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>{`YR ${timer}`}</text>
      </g>
      <text x={-150} y={-230} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={INK}>1 HAIR</text>
    </svg>
  </div>;
};
/** the record river of hair on the floor (world) */
const HairRiver: React.FC<{x: number; y: number; p: number; t: number}> = ({x, y, p, t}) => {
  const pts = Array.from({length: 40}, (_, i) => { const u = i / 39; return [x + 40 + u * 1500 * p, y - 20 - 30 * Math.sin(u * 14 + t * 2) * (0.5 + u)]; });
  const d = 'M ' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ');
  return <g><path d={d} stroke={INK} strokeWidth={74} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke={HAIR} strokeWidth={58} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
const HEADTOP = -84 - 165 - 64;     // world y of the top of his head when he stands
const WAIST = -110, LMAX = -110 - HEADTOP;   // hair length that reaches the waist
/** frame 0 / G: timelapse growth */
const growLen = (tau: number) => 120 + 18 * hold0(tau);
type ST = {him: GS; len: number};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  const base: GS = {...G0, x: 0, y: -84, mood: 'joy', look: [0, -0.7], hA: [-80, -10], hB: [80, -10], fA: [-30, 70], fB: [30, 70]};
  if (sh === 'A') return {him: {...base, mood: t > T.fifteen ? 'grin' : 'joy', look: [0.3, -0.6]}, len: growLen(t)};
  if (sh === 'B') { const u = seg(t, CUT_B, T.floor - 0.1); return {him: {...base, mood: t > T.floor ? 'sad' : 'focus', look: [0, 0.8]}, len: lerp(growLen(CUT_B), LMAX + 10, u)}; }
  if (sh === 'C') return {him: base, len: LMAX};
  if (sh === 'E') return {him: {...base, mood: 'worry', look: [0, 0.6], hA: [-120, 20], hB: [120, 20]}, len: LMAX};
  if (sh === 'F') return {him: {...base, x: -150, mood: 'shock', look: [1, 0.4]}, len: LMAX};
  return {him: {...base, mood: 'joy', look: [0, -0.7]}, len: growLen(t - TLAST)};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') { const tau = sh === 'G' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 2.0, CUT_B);
    const k = Math.exp(lerp(Math.log(2.2), Math.log(1.9), u)); return {x: 0, y: lerp(-250, -230, u), z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -170, k: 1.6}, {t: CUT_C - 0.001, x: 0, y: -150, k: 1.6},
    {t: CUT_C, x: 0, y: -260, k: 1.4}, {t: CUT_E - 0.001, x: 0, y: -260, k: 1.4},
    {t: CUT_E, x: 0, y: -190, k: 1.7}, {t: CUT_F - 0.001, x: 0, y: -190, k: 1.8},
    {t: CUT_F, x: -60, y: -200, k: 1.4}, {t: CUT_G - 0.001, x: 200, y: -150, k: 1.0},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const HairScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const S = stateAt(t);
  const g = S.him;
  const tau = sh === 'G' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.floor, 8, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const years = Math.max(1, 1 + Math.floor(tau * 1.6));
  const showYears = sh === 'A' || sh === 'G';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><W>
        <rect x={-4000} y={0} width={8000} height={3000} fill={FLOOR} stroke={INK} strokeWidth={8} />
        {sh === 'B' || sh === 'E' ? <path d={`M -300 ${HEADTOP + LMAX} L 300 ${HEADTOP + LMAX}`} stroke={RED} strokeWidth={8} strokeDasharray="22 14" /> : null}
        {sh === 'F' ? <HairRiver x={g.x} y={0} p={seg(t, CUT_F, T.five)} t={t} /> : null}
      </W></Layer>
      <Layer cam={cam} z={1000}>
        {sh !== 'C' ? <W><HairBack g={g} len={S.len} t={t} /></W> : null}
        <Guy t={tau} g={g} />
        {sh !== 'C' ? <W><Fringe g={g} /></W> : null}
      </Layer>
      {thumb ? null : <>
        {showYears ? <div style={{position: 'absolute', left: 880, top: 640, transform: 'translate(-50%,-50%) rotate(5deg)', background: '#FFFFFF', border: `7px solid ${INK}`, borderRadius: 18,
          padding: '8px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`}}>{`YEAR ${years}`}</div> : null}
        {sh === 'A' ? <BigWord text="+15 CM A YEAR" top={1560} s={popIn(t, T.fifteen, 0.22)} color={GOLD} size={100} rot={-4} /> : null}
        {sh === 'B' ? <><BigWord text="FLOOR?" top={1640} s={popIn(t, T.reach, 0.22)} color="#FFFFFF" size={90} rot={4} /><BigWord text="NOPE" top={560} s={popIn(t, T.floor, 0.2)} color={RED} size={170} rot={-6} /></> : null}
        {sh === 'C' ? <><OneHair t={t} s={popIn(t, CUT_C + 0.05, 0.3)} /><BigWord text="A FEW YEARS" top={1360} s={popIn(t, T.few, 0.22) * (t < T.falls ? 1 : 0)} color={GOLD} size={110} rot={-4} />
          <BigWord text="FALLS OUT" top={1360} s={popIn(t, T.falls, 0.2)} color={RED} size={130} rot={-5} /></> : null}
        {sh === 'E' ? <BigWord text="STOPS AT THE WAIST" top={1580} s={popIn(t, T.stops, 0.22)} color={GOLD} size={84} rot={-4} /> : null}
        {sh === 'F' ? <Card t={t} at={T.record} until={CUT_G} top="WORLD RECORD" big={t > T.five ? '5.6 M' : '?'} y={560} /> : null}
        {sh === 'A' || (sh === 'G' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'G' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'G' ? 0 : t} text="what if you never cut your hair??" handle="@fluffy_doodle" likes="2.7K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={300} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_G - 0.2} text="How long is your hair?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const hairCues = (): Cue[] => {
  const ticks: Cue[] = [];
  for (let k = 1; k / 1.6 < CUT_B - 0.05; k++) ticks.push({f: 'tick.wav', at: k / 1.6, db: -20});
  const cues: Cue[] = [
    // A (frame 0): the growth whoosh
    {f: 'whoosh.wav', at: 0, db: -6}, {f: 'stretch.wav', at: 0.05, db: -14}, ...ticks, {f: 'pop.wav', at: T.fifteen, db: -16},
    // B: races for the floor, stops
    {f: 'slide_down.wav', at: CUT_B, db: -16}, {f: 'record_scratch.wav', at: T.floor - 0.05, db: -14}, {f: 'sad_trombone.wav', at: T.floor + 0.2, db: -22, to: 0.9},
    // C: one hair
    {f: 'scanner.wav', at: CUT_C + 0.05, db: -18}, {f: 'tick2.wav', at: T.few, db: -18}, {f: 'pop.wav', at: T.falls, db: -14}, {f: 'slide_down.wav', at: T.falls + 0.05, db: -20},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: the waist
    {f: 'ding.mp3', at: T.stops, db: -16},
    // F: the record
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'crowd_ooh.wav', at: T.five, db: -20, to: 1.2},
    // G: back to the timelapse
    {f: 'stretch.wav', at: CUT_G + 0.05, db: -20},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const HairFx: React.FC = () => <SoundLayer cues={hairCues()} />;
export const HairVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<HairScene t={0} uid="s" />}>
        <HairScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="hair/vo/tight.mp3" voiceAt={0.1} cues={hairCues()} />
    </AbsoluteFill>
  );
};
export const HairWide: React.FC = () => <WideFit.Provider value={0.72}><HairVideo /></WideFit.Provider>;
