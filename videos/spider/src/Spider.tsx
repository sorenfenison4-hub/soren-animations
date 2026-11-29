// "What if you could spin webs like a spider?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: he swings on a silk line through a garden, a smug spider riding its own thread beside him (the power at its best,
// a whoosh on frame 0). 1.88 SPLAT - he swings into his own web and is glued in; 2.08 close-up: his face squashed into the
// sticky threads (STUCK, OWN WEB). 3.56 the spider laps the web along the sticky spiral (GLUE TOUCHES 0 -> 900, HUNDREDS),
// stops at his face, boops his nose (NEVER STUCK), pulls out a fork and knife (LUNCH?). 7.98 ZOOM: SPIDER LEG - branched
// hairs touch the glue only at their tips (BRANCHED HAIRS), a shine sweeps the leg (NON-STICK), it lifts off clean.
// 11.42 he yanks a hand - the glue stretches and SPROINGs it back (STICKY); a frame thread snaps and he drops out.
// 12.55 on the grass: the hero wrist pose - nothing (PFFT) - then FWIP, a line shoots out of his rear and he dangles from
// it upside down beside the spider (REAR END, SAME). 15.02 he butters himself (BUTTER, NON-STICK?), grabs the line and
// swings off -> the loop push to frame 0 (where he splats into the web again).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, HEAD_R, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sky} from './lib/kit';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, the rest at 1.12; word times refined to the loudness
// chunks with scripts/refine_words.py) - src/data/words.json. Last word ends 17.81 s; + 0.85 s for the loop push.
export const DURATION = 18.66;
export const T = {
  spin: 0.13, spider: 0.86, and: 1.54, glue: 1.88, yourself: 2.05, own: 2.68, web: 2.86,
  spider2: 3.79, touches: 4.14, glue2: 4.91, hundreds: 5.25, times: 5.88, web2: 6.23, never: 6.84, stuck: 7.34,
  legs: 8.40, tiny: 9.00, branched: 9.25, hairs: 9.63, nonstick: 10.30, coating: 10.87,
  your: 11.55, skin: 11.75, doesnt: 12.02,
  and2: 12.81, silk: 13.10, comes: 13.50, rear: 14.06, end: 14.35,
  so: 15.12, now: 15.48, butters: 15.95, himself: 16.26, before: 16.63, every: 17.00, swing: 17.25,
  cta: 12.10,
};
// shots (hard cuts)
const S2 = 2.08, S3 = 3.56, S4 = 7.98, S5 = 11.42, S6 = 12.55, S7 = 15.02;
const PUSH = DURATION - LOOP_DUR;
const HIT = T.glue;                                   // he swings into his own web
const SET1 = HIT + 0.2;                               // flattened into it
// S3: the spider laps the web
const ZIP0 = 3.95, ZIP1 = 6.30, FACE0 = 6.30, FACE1 = 6.78, BOOP = 7.02, FORK = 7.44;
const CNT0 = T.touches, CNT1 = T.web2;
// S4: the zoom on its leg
const ZIN = 8.04, ZOUT = 11.30, LEG_DOWN0 = 8.30, LEG_DOWN1 = 8.62, SHINE0 = 10.28, SHINE1 = 10.75, LIFT0 = 10.86, LIFT1 = 11.08;
// S5: the yank, the snap back, the drop
const PULL0 = 11.50, PULL1 = 11.98, SNAP = 12.04, BREAK = 12.28;
// S6: the wrist pose, the line out of his rear
const LAND = 12.62, POSE0 = 12.78, PFFT = 13.10, FWIP = 13.50, YANK0 = 13.56, YANK1 = 13.92, SPDN0 = 14.08, SPDN1 = 14.40;
// S7: butter, then the swing
const RUB = [15.52, 15.90, 16.26], RUB_D = 0.32, SHINE7 = 16.62, GRAB = 17.0, KICK = 17.22;

const GOLD = '#FFD43B', RED = '#E2453C', WHITE = '#FFFFFF', FACE_C = '#F1EFEA';
const SP_AB = '#E99B3F', SP_AB_DK = '#C77A26', SP_CE = '#B8722F', SP_LEG = '#7A5030', SP_LEG_LT = '#9C6A42';
const GRASS = '#C4E6A2', GRASS_DK = '#8EC56E', GRASS_FAR = '#D7EDBD', BARK = '#B98450', BARK_DK = '#8E6136';
const LEAF = '#7DBE5C', LEAF_LT = '#8CCB6A', SILK = '#FFFFFF', GLUE = '#CFEFFF', BUTTER = '#FFE066', BUTTER_DK = '#F2C230';

type P2 = [number, number];
const P = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const mul = (a: P2, k: number): P2 => [a[0] * k, a[1] * k];
const lp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rot2 = (p: P2, deg: number): P2 => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const angOf = (v: P2) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;
const len2 = (v: P2) => Math.hypot(v[0], v[1]);
const inS = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
const pulse = (t: number, a: number, d: number) => popIn(t, a, 0.24) * (1 - seg(t, a + d, a + d + 0.16));
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixC = (a: string, b: string, u: number) => { const A = hx(a), B = hx(b), k = clamp(u); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
const polyD = (pts: P2[]) => 'M ' + pts.map(P).join(' L ');

// ---------- stickers ----------
const Txt: React.FC<{x: number; y: number; s: number; text: string; size?: number; rot?: number; fill?: string}> = ({x, y, s, text, size = 80, rot = 0, fill = '#FFFFFF'}) => s > 0.01 ? (
  <W><text x={0} y={0} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`} textAnchor="middle" dominantBaseline="middle"
    fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round"
    style={{paintOrder: 'stroke'}} letterSpacing={-1}>{text}</text></W>) : null;
const Card: React.FC<{text: string; top: number; color?: string; fg?: string; s?: number; rot?: number; size?: number; left?: number}> = ({text, top, color = '#fff', fg = INK, s = 1, rot = -3, size = 54, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: fg, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: size, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const CountBox: React.FC<{label: string; val: string; sub2?: string; col: string; s: number; top: number; left?: number; bump?: number}> = ({label, val, sub2, col, s, top, left = 540, bump = 0}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${s * (1 + 0.1 * bump)})`, background: '#FFFDF6', border: `9px solid ${INK}`,
    borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '4px 36px 10px', textAlign: 'center', minWidth: 320, fontFamily: FONT, color: INK, whiteSpace: 'nowrap'}}>
    <div style={{fontWeight: 900, fontSize: 42, lineHeight: 1.1}}>{label}</div>
    <div style={{fontWeight: 900, fontSize: 118, lineHeight: 1, color: col}}>{val}</div>
    {sub2 ? <div style={{fontWeight: 900, fontSize: 36, lineHeight: 1.1}}>{sub2}</div> : null}
  </div>
) : null;

// ---------- limbs ----------
const ik = (A: P2, F: P2, L1: number, L2: number, bend: number): P2 => {
  const dx = F[0] - A[0], dy = F[1] - A[1], D = Math.hypot(dx, dy) || 1;
  const d = Math.min(D, L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / D, uy = dy / D;
  return [A[0] + ux * a - uy * h * bend, A[1] + uy * a + ux * h * bend];
};
const L_ARM = 82, L_LEG = 44, SHY = -90, NECK = -165;
const SA_L: P2 = [-38, SHY], SB_L: P2 = [38, SHY];
const armGeo = (S: P2, H: P2, sd: number, L = L_ARM) => {
  const E = ik(S, H, L, L, sd);
  const C: P2 = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2];
  return {E, C};
};
const Tube: React.FC<{d: string; w: number; fill: string; ink?: string; op?: number}> = ({d, w, fill, ink = INK, op = 1}) => (
  <g opacity={op}><path d={d} stroke={ink} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={fill} strokeWidth={Math.max(1, w - 11)} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const torsoD = (tw: number, top: number, bot: number) => {
  const h = bot - top, r1 = Math.min(34, h * 0.3), r2 = Math.min(29, h * 0.26), sw = tw * 0.6;
  return `M ${-sw} ${top} C ${-tw + 5} ${top + r1 * 0.18} ${-tw} ${top + r1 * 0.5} ${-tw} ${top + r1} L ${-tw + 1} ${bot - r2} Q ${-tw + 1} ${bot} ${-tw + r2} ${bot} ` +
    `L ${tw - r2} ${bot} Q ${tw - 1} ${bot} ${tw - 1} ${bot - r2} L ${tw} ${top + r1} C ${tw} ${top + r1 * 0.5} ${tw - 5} ${top + r1 * 0.18} ${sw} ${top} Z`;
};
const lidPath = (ex: number, ey: number, rx: number, ry: number, h: number) => {
  const y = ey - ry + 2 * ry * h, w = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return `M ${ex - rx} ${ey} A ${rx} ${ry} 0 0 1 ${ex + rx} ${ey} L ${ex + w} ${y} L ${ex - w} ${y} Z`;
};
const FING: [number, number][] = [[-74, 10], [-26, 14], [2, 15], [30, 14]];
const Hand: React.FC<{x: number; y: number; a: number; s?: number; fill?: string; wig?: number; r?: number}> = ({x, y, a, s = 1, fill = WHITE, wig = 0, r = 13}) => s > 0.03 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`}>
    {FING.map(([fa, fl], i) => <g key={i} transform={`rotate(${(fa + wig * Math.sin(i * 2.1 + 0.5)).toFixed(1)})`}>
      <rect x={r * 0.4} y={-5} width={fl + r * 0.5} height={10} rx={5} fill={fill} stroke={INK} strokeWidth={4.5} /></g>)}
    <circle r={r} fill={fill} stroke={INK} strokeWidth={5.5} />
  </g>
) : null;
const Burst: React.FC<{x: number; y: number; u: number; r?: number; n?: number; color?: string; w?: number}> = ({x, y, u, r = 34, n = 8, color = INK, w = 6}) => u > 0 && u < 1 ? (
  <g>{Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4, r0 = r * (0.5 + 0.9 * u), r1 = r * (0.8 + 1.3 * u);
    return <path key={i} d={`M ${(x + Math.cos(a) * r0).toFixed(1)} ${(y + Math.sin(a) * r0).toFixed(1)} L ${(x + Math.cos(a) * r1).toFixed(1)} ${(y + Math.sin(a) * r1).toFixed(1)}`}
      stroke={color} strokeWidth={w * (1 - u)} strokeLinecap="round" />;
  })}</g>
) : null;
/** a soft grey puff (the "pfft" from his wrist) */
const Puff: React.FC<{x: number; y: number; u: number; s?: number}> = ({x, y, u, s = 1}) => u > 0 && u < 1 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
    {[[0, 0, 13], [14, -8, 10], [-12, -6, 9], [6, 10, 8]].map(([dx, dy, r], i) => <circle key={'o' + i} cx={dx * (0.6 + u)} cy={dy * (0.6 + u) - 16 * u} r={(r + 4) * Math.sin(Math.PI * u)} fill={INK} />)}
    {[[0, 0, 13], [14, -8, 10], [-12, -6, 9], [6, 10, 8]].map(([dx, dy, r], i) => <circle key={'i' + i} cx={dx * (0.6 + u)} cy={dy * (0.6 + u) - 16 * u} r={r * Math.sin(Math.PI * u)} fill="#D9D6CF" />)}
  </g>
) : null;

// ---------- his face ----------
type Mood = 'joy' | 'happy' | 'grin' | 'smug' | 'pop' | 'worry' | 'oof' | 'focus' | 'sad';
const Face: React.FC<{m: Mood; look: P2}> = ({m, look}) => {
  const eye = (sd: number) => {
    const ex = sd * 24, ey = -12;
    if (m === 'joy' || m === 'happy' || m === 'grin') return <path key={sd} d={`M ${ex - 12} ${ey + 4} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 4}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (m === 'oof') return <path key={sd} d={`M ${ex + 11 * sd} ${ey - 9} L ${ex - 8 * sd} ${ey} L ${ex + 11 * sd} ${ey + 9}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    const big = m === 'pop' ? 1.3 : m === 'worry' || m === 'sad' ? 1.1 : 1;
    const rx = 12 * big, ry = 15 * big;
    const lid = m === 'focus' ? 0.34 : m === 'smug' ? 0.46 : m === 'sad' ? 0.32 : 0;
    const px = ex + look[0] * 4.5, py = ey + look[1] * 5;
    return (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
        <circle cx={px} cy={py + lid * 6} r={m === 'pop' ? 5 : 6.3} fill={INK} />
        <circle cx={px - 1.5} cy={py - 2 + lid * 6} r={2} fill="#fff" />
        {lid ? <path d={lidPath(ex, ey, rx + 0.5, ry + 0.5, lid)} fill={FACE_C} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      </g>
    );
  };
  const brow = (sd: number) => {
    let d = `M ${sd * 12} -44 Q ${sd * 24} -52 ${sd * 37} -46`;
    if (m === 'focus') d = `M ${sd * 10} -34 L ${sd * 37} -42`;
    else if (m === 'oof') d = `M ${sd * 8} -32 L ${sd * 36} -44`;
    else if (m === 'worry' || m === 'sad') d = `M ${sd * 10} -48 L ${sd * 36} -37`;
    else if (m === 'pop') d = `M ${sd * 12} -56 Q ${sd * 25} -66 ${sd * 38} -58`;
    else if (m === 'smug') d = sd < 0 ? `M -12 -40 L -37 -44` : `M 12 -50 Q 25 -60 38 -52`;
    return <path key={'b' + sd} d={d} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  };
  let mouth: React.ReactNode;
  if (m === 'joy') mouth = <g><path d="M -30 -4 Q 0 -9 30 -4 Q 26 30 0 33 Q -26 30 -30 -4 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={22} rx={13} ry={7} fill="#E4677A" /><path d="M -25 -3 Q 0 -7 25 -3 L 23 4 Q 0 1 -23 4 Z" fill="#fff" /></g>;
  else if (m === 'happy') mouth = <g><path d="M -22 2 Q 0 26 22 2 Z" fill="#5A2328" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={13} rx={9} ry={4} fill="#E4677A" /></g>;
  else if (m === 'grin') mouth = <g><path d="M -28 0 Q 0 6 28 0 Q 24 22 0 24 Q -24 22 -28 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -26 8 Q 0 13 26 8" stroke={INK} strokeWidth={3} fill="none" /></g>;
  else if (m === 'smug') mouth = <path d="M -20 10 Q 4 22 24 2" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'focus') mouth = <path d="M -15 9 Q 0 6 15 9" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'sad') mouth = <path d="M -16 16 Q 0 4 16 16" stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  else if (m === 'oof') mouth = <g><path d="M -31 2 Q -16 -6 0 0 Q 16 -6 31 2 L 29 18 Q 14 26 0 20 Q -14 26 -29 18 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -30 10 Q -15 4 0 10 Q 15 4 30 10 M -18 0 V 22 M -6 2 V 21 M 6 2 V 21 M 18 0 V 22" stroke={INK} strokeWidth={3} fill="none" /></g>;
  else if (m === 'pop') mouth = <g><ellipse cx={0} cy={12} rx={17} ry={21} fill="#5A2328" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={23} rx={9} ry={6} fill="#E4677A" /></g>;
  else mouth = <path d="M -18 10 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;   // worry
  return <g>{eye(-1)}{eye(1)}{brow(-1)}{brow(1)}<g transform="translate(0 28)">{mouth}</g></g>;
};

// ---------- the guy: front view, local origin at the hip; rot turns the whole body about the hip ----------
type GS = {x: number; y: number; rot: number; mood: Mood; look: P2; tilt: number; sq: number; hA: P2; hB: P2; fA: P2; fB: P2;
  aA: number | null; aB: number | null; wig: number; butter: number; scraps: number; bstick: number; sxy: [number, number]};
const HOLD_A: P2 = [-46, -248], HOLD_B: P2 = [46, -248];      // both hands up on the line
const SPREAD_A: P2 = [-150, -206], SPREAD_B: P2 = [150, -206]; // glued: arms spread
const REST_A: P2 = [-54, 54], REST_B: P2 = [54, 54];
const WRIST_B: P2 = [182, -150];                               // the hero wrist pose
const RUB_B: P2 = [128, -176];                                 // arm B held up to be buttered
const G0: GS = {x: 0, y: -82, rot: 0, mood: 'joy', look: [0.6, -0.2], tilt: 0, sq: 0, hA: REST_A, hB: REST_B, fA: [-26, 70], fB: [26, 70],
  aA: null, aB: null, wig: 0, butter: 0, scraps: 0, bstick: 0, sxy: [1, 1]};
const handWorld = (g: GS, h: P2): P2 => add([g.x, g.y], rot2([h[0] * g.sxy[0], h[1] * g.sxy[1]], g.rot));
const Guy: React.FC<{t: number; g: GS}> = ({t, g}) => {
  const legs = [g.fA, g.fB].map((f, i) => ({S: [i ? 19 : -19, 4] as P2, H: f, sd: i ? -1 : 1}));
  const headT = `translate(0 ${NECK}) rotate(${g.tilt.toFixed(2)}) scale(${(1 + 0.08 * g.sq).toFixed(3)} ${(1 - 0.1 * g.sq).toFixed(3)})`;
  const arm = (S: P2, H: P2, ang: number | null, key: string) => {
    const sd = key === 'A' ? (H[1] > SHY ? 1 : -1) : (H[1] > SHY ? -1 : 1);
    const {C} = armGeo(S, H, sd);
    return <g key={key}><Tube d={`M ${P(S)} Q ${P(C)} ${P(H)}`} w={29} fill={WHITE} />
      <Hand x={H[0]} y={H[1]} a={ang ?? angOf(sub(H, C))} wig={g.wig * (key === 'B' ? 1 : 0.3)} /></g>;
  };
  const bArmGeo = armGeo(SB_L, g.hB, g.hB[1] > SHY ? -1 : 1);
  const bu = g.butter;
  return (
    <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.sxy[0].toFixed(3)} ${g.sxy[1].toFixed(3)})`}>
      {legs.map((l, i) => { const E = ik(l.S, l.H, L_LEG, L_LEG, l.sd); const C: P2 = [2 * E[0] - (l.S[0] + l.H[0]) / 2, 2 * E[1] - (l.S[1] + l.H[1]) / 2];
        return <Tube key={'l' + i} d={`M ${P(l.S)} Q ${P(C)} ${P(l.H)}`} w={30} fill={WHITE} />; })}
      {legs.map((l, i) => <ellipse key={'f' + i} cx={l.H[0] + (i ? 2 : -2)} cy={l.H[1] + 5} rx={23} ry={9.5} fill={WHITE} stroke={INK} strokeWidth={6} />)}
      <path d={torsoD(47, -112, 13)} fill={WHITE} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      {bu > 0.01 ? <g opacity={0.6 * bu}><ellipse cx={-6} cy={-54} rx={30} ry={38} fill={BUTTER} /></g> : null}
      {arm(SA_L, g.hA, g.aA, 'A')}
      {arm(SB_L, g.hB, g.aB, 'B')}
      {bu > 0.01 ? <path d={`M ${P(SB_L)} Q ${P(bArmGeo.C)} ${P(g.hB)}`} stroke={BUTTER} strokeOpacity={0.62 * bu} strokeWidth={15} fill="none" strokeLinecap="round" /> : null}
      <g transform={headT}>
        <circle r={HEAD_R + 1} fill="url(#cFace)" stroke={INK} strokeWidth={6.5} />
        {bu > 0.01 ? <ellipse cx={-14} cy={-24} rx={40} ry={30} fill={BUTTER} opacity={0.5 * bu} /> : null}
        <Face m={g.mood} look={g.look} />
        {bu > 0.01 ? <g opacity={bu}><path d="M -40 -34 Q -34 -46 -22 -50" stroke={WHITE} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M 38 -26 L 44 -16" stroke={WHITE} strokeWidth={6} strokeLinecap="round" /></g> : null}
      </g>
      {bu > 0.01 ? <g opacity={bu}><path d="M -28 -86 Q -36 -70 -34 -54" stroke={WHITE} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M ${P(lp2(SB_L, g.hB, 0.3))} l 12 -10`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" /></g> : null}
      {g.scraps > 0.01 ? <g opacity={g.scraps}>
        {['M -52 -100 Q 0 -70 52 -96', 'M -48 -40 Q 4 -60 46 -20', 'M -40 -210 Q 0 -190 46 -214'].map((d, i) => <path key={i} d={d} stroke={INK} strokeWidth={2.6} fill="none" />)}
        {[[-30, -86], [20, -84], [-14, -50], [24, -36], [-10, -200], [26, -208]].map(([x, y], i) => <circle key={'d' + i} cx={x} cy={y} r={4.5} fill={GLUE} stroke={INK} strokeWidth={1.8} />)}
      </g> : null}
      {g.bstick > 0.01 ? <g transform={`translate(${P(g.hA)}) rotate(-20) scale(${g.bstick})`}>
        <rect x={-34} y={-46} width={44} height={64} rx={6} fill={BUTTER} stroke={INK} strokeWidth={5} />
        <rect x={-34} y={-6} width={44} height={24} rx={4} fill="#E8EEF5" stroke={INK} strokeWidth={4} />
        <path d="M -26 -36 L -26 -16" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />
      </g> : null}
    </g></W>
  );
};

// ---------- the spider: front view, origin at the middle of its head; legs arch out 4 a side ----------
type SMood = 'smug' | 'happy' | 'laugh' | 'hungry' | 'shock';
type SS = {x: number; y: number; s: number; rot: number; mood: SMood; look: P2; walk: number; walkAmp: number; tap: number; fork: number; thread: number; threadDir: P2; blur: number};
const legPts = (i: number, sd: number, sp: SS, t: number): {H: P2; K: P2; F: P2} => {
  const H: P2 = [sd * 30, -20 + i * 12];
  let K: P2 = [sd * (82 + 10 * i), -74 + 26 * i];
  let F: P2 = [sd * (108 + 18 * i), 34 + 14 * i];
  const ph = sp.walk + i * Math.PI * 0.5 + (sd > 0 ? Math.PI : 0);
  const lift = Math.max(0, Math.sin(ph)) * sp.walkAmp;
  F = [F[0] + sd * 8 * Math.cos(ph) * sp.walkAmp / 20, F[1] - lift]; K = [K[0], K[1] - lift * 0.6];
  if (i === 0 && sd > 0 && sp.tap > 0) { F = lp2(F, [150, -60], sp.tap); K = lp2(K, [96, -120], sp.tap); }
  if (i === 0 && sp.fork > 0) { F = lp2(F, [sd * 92, -112], sp.fork); K = lp2(K, [sd * 96, -40], sp.fork); }
  return {H, K, F};
};
const SpiderC: React.FC<{t: number; sp: SS}> = ({t, sp}) => {
  const closed = sp.mood === 'happy' || sp.mood === 'laugh';
  const eye = (sd: number) => {
    const ex = sd * 17, ey = -8;
    if (closed) return <path key={sd} d={`M ${ex - 11} ${ey + 3} Q ${ex} ${ey - 10} ${ex + 11} ${ey + 3}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    const r = sp.mood === 'shock' ? 15 : 13;
    const lid = sp.mood === 'smug' ? 0.46 : sp.mood === 'hungry' ? 0.18 : 0;
    const px = ex + sp.look[0] * 4, py = ey + sp.look[1] * 4;
    return <g key={sd}>
      <ellipse cx={ex} cy={ey} rx={r} ry={r + 3} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      <circle cx={px} cy={py + lid * 5} r={sp.mood === 'shock' ? 4.5 : 6.5} fill={INK} />
      <circle cx={px - 2} cy={py - 2.5 + lid * 5} r={2.2} fill="#FFFFFF" />
      {lid ? <path d={lidPath(ex, ey, r + 0.5, r + 3.5, lid)} fill={SP_CE} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
    </g>;
  };
  let mouth: React.ReactNode;
  if (sp.mood === 'laugh') mouth = <path d="M -16 16 Q 0 40 16 16 Z" fill="#6A2430" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />;
  else if (sp.mood === 'shock') mouth = <ellipse cx={0} cy={24} rx={7} ry={9} fill="#6A2430" stroke={INK} strokeWidth={4} />;
  else if (sp.mood === 'hungry') mouth = <g><path d="M -16 18 Q 0 30 16 18" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d={`M 4 24 q ${8 + 3 * Math.sin(t * 20)} 6 4 14 q -8 2 -8 -10 Z`} fill="#F08AA0" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /></g>;
  else if (sp.mood === 'smug') mouth = <path d="M -16 20 Q 2 30 18 14" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  else mouth = <path d="M -16 16 Q 0 32 16 16" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  const brow = sp.mood === 'smug' ? <g><path d="M 8 -34 Q 18 -42 30 -36" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /><path d="M -8 -30 L -30 -32" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></g>
    : sp.mood === 'hungry' ? <g><path d="M 6 -30 L 30 -38" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /><path d="M -6 -30 L -30 -38" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></g> : null;
  const legs = [0, 1, 2, 3].flatMap((i) => [-1, 1].map((sd) => ({i, sd, ...legPts(i, sd, sp, t)})));
  return (
    <W><g transform={`translate(${sp.x.toFixed(1)} ${sp.y.toFixed(1)}) rotate(${sp.rot.toFixed(2)}) scale(${sp.s})`}>
      {sp.thread > 0 ? <path d={`M 0 -110 L ${P(add([0, -110], mul(rot2(sp.threadDir, -sp.rot), sp.thread / sp.s)))}`} stroke={INK} strokeWidth={3.4 / sp.s} /> : null}
      {sp.blur > 0.01 ? [0, 1, 2].map((j) => <path key={'bl' + j} d={`M ${-150 - j * 30} ${-70 + j * 40} L ${-260 - j * 30} ${-70 + j * 40}`} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={sp.blur} />) : null}
      {/* abdomen behind */}
      <ellipse cx={0} cy={-64} rx={66} ry={58} fill={SP_AB} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={-14} cy={-80} rx={26} ry={16} fill="#F4BC72" />
      {[[0, -92], [0, -72], [-18, -80], [18, -80], [0, -54]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5.5} fill="#FFF6E6" stroke={INK} strokeWidth={2.5} />)}
      {/* legs */}
      {legs.map((l) => <g key={l.i + '-' + l.sd}>
        <Tube d={`M ${P(l.H)} L ${P(l.K)} L ${P(l.F)}`} w={20} fill={SP_LEG} />
        <circle cx={l.K[0]} cy={l.K[1]} r={6} fill={SP_LEG_LT} stroke={INK} strokeWidth={3} />
      </g>)}
      {/* head (cephalothorax) */}
      <circle r={48} fill={SP_CE} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={-16} cy={-24} rx={16} ry={9} fill="#D39150" />
      {[-1, 1].map((sd) => <circle key={'se' + sd} cx={sd * 9} cy={-33} r={4.5} fill={INK} />)}
      {eye(-1)}{eye(1)}{brow}
      {mouth}
      {[-1, 1].map((sd) => <path key={'fg' + sd} d={`M ${sd * 7} 34 q ${sd * 5} 8 0 14 q ${-sd * 4} -6 0 -14 Z`} fill="#8A5A33" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
      {/* fork and knife in its front legs */}
      {sp.fork > 0.02 ? <g>
        <g transform={`translate(-92 -112) rotate(-10) scale(${sp.fork})`}>
          <rect x={-5} y={-8} width={10} height={70} rx={4} fill="#D7DDE6" stroke={INK} strokeWidth={4} />
          <path d="M -14 -50 L -14 -10 Q -14 0 0 0 Q 14 0 14 -10 L 14 -50 M 0 -50 L 0 -6" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -14 -50 L -14 -10 Q -14 0 0 0 Q 14 0 14 -10 L 14 -50 M 0 -50 L 0 -6" stroke="#D7DDE6" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g transform={`translate(92 -112) rotate(10) scale(${sp.fork})`}>
          <rect x={-5} y={-8} width={10} height={70} rx={4} fill="#D7DDE6" stroke={INK} strokeWidth={4} />
          <path d="M -6 -6 L -6 -62 Q 14 -48 10 -6 Z" fill="#E8ECF2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      </g> : null}
    </g></W>
  );
};

// ---------- the web (world space): spokes + a sticky spiral with glue droplets ----------
const HUB: P2 = [40, -860], WR = 330, N_SPOKE = 18, SP_R0 = 54, SP_TURNS = 10;
const SPIRAL: {p: P2; r: number; phi: number}[] = (() => {
  const out: {p: P2; r: number; phi: number}[] = [];
  const tot = SP_TURNS * Math.PI * 2;
  for (let phi = 0; phi <= tot; phi += Math.PI / 30) {
    const r = SP_R0 + ((WR - 14 - SP_R0) * phi) / tot;
    out.push({p: [HUB[0] + r * Math.cos(phi - Math.PI / 2), HUB[1] + r * Math.sin(phi - Math.PI / 2)], r, phi});
  }
  return out;
})();
const SPIRAL_TOT = SP_TURNS * Math.PI * 2;
const spiralAt = (phi: number): P2 => { const r = SP_R0 + ((WR - 14 - SP_R0) * phi) / SPIRAL_TOT; return [HUB[0] + r * Math.cos(phi - Math.PI / 2), HUB[1] + r * Math.sin(phi - Math.PI / 2)]; };
const DROPS: P2[] = (() => {
  const out: P2[] = [];
  let acc = 0;
  for (let i = 1; i < SPIRAL.length; i++) {
    acc += len2(sub(SPIRAL[i].p, SPIRAL[i - 1].p));
    if (acc > 21) { out.push(SPIRAL[i].p); acc = 0; }
  }
  return out;
})();
const SPOKE_END = (i: number): P2 => { const a = (i / N_SPOKE) * Math.PI * 2 - Math.PI / 2 + 0.09; const r = WR * (1 + 0.05 * Math.sin(i * 2.7)); return [HUB[0] + r * Math.cos(a), HUB[1] + r * Math.sin(a)]; };
const ANCHORS: [number, P2][] = [[16, [-210, -1180]], [1, [240, -1180]], [4, [470, -930]], [6, [470, -650]], [9, [80, -6]], [12, [-420, -150]], [14, [-420, -760]]];
type WebSt = {wobT: number; wobA: number; sag: number; broke: number};
const webWarp = (p: P2, w: WebSt, t: number): P2 => {
  let q = p;
  const r = len2(sub(p, HUB));
  if (w.wobA > 0 && t >= w.wobT) {
    const u = t - w.wobT;
    const d = w.wobA * Math.exp(-4.2 * u) * Math.sin(r / 34 - u * 26) * (0.3 + 0.7 * clamp(1 - r / WR));
    const dir = r > 0.1 ? mul(sub(p, HUB), 1 / r) : [0, 0] as P2;
    q = add(q, mul(dir, d));
  }
  if (w.sag > 0) {
    const k = clamp((p[1] - (HUB[1] - WR)) / (2 * WR) + 0.15) * clamp(1 - (p[0] - HUB[0] + WR) / (2.6 * WR) + 0.4);
    q = add(q, [-50 * w.sag * k, 170 * w.sag * k]);
  }
  return q;
};
const Web: React.FC<{t: number; w: WebSt; clip?: string; front?: boolean}> = ({t, w, clip, front}) => {
  const warp = (p: P2) => webWarp(p, w, t);
  const sw = front ? 2.6 : 3;
  const spokes = Array.from({length: N_SPOKE}, (_, i) => {
    const e = SPOKE_END(i);
    return polyD(Array.from({length: 7}, (_, j) => warp(lp2(HUB, e, j / 6))));
  });
  const frame = polyD([...Array.from({length: N_SPOKE}, (_, i) => warp(SPOKE_END(i))), warp(SPOKE_END(0))]);
  const spiral = polyD(SPIRAL.map((s) => warp(s.p)));
  return (
    <W><g clipPath={clip ? `url(#${clip})` : undefined}>
      {!front ? ANCHORS.map(([i, a], k) => {
        const e = warp(SPOKE_END(i));
        if (w.broke > 0 && k === 0) {
          const end = lp2(a, e, 0.15 + 0.85 * (1 - w.broke));
          return <g key={'an' + k}><path d={polyD([a, end])} stroke={INK} strokeWidth={3} fill="none" /><path d={polyD([e, lp2(e, a, 0.3 * (1 - w.broke) + 0.05)])} stroke={INK} strokeWidth={3} fill="none" /></g>;
        }
        return <path key={'an' + k} d={polyD([a, e])} stroke={INK} strokeWidth={3} fill="none" />;
      }) : null}
      {!front ? <path d={frame} stroke={INK} strokeWidth={3.2} fill="none" strokeLinejoin="round" /> : null}
      {spokes.map((d, i) => <path key={'s' + i} d={d} stroke={INK} strokeWidth={sw} fill="none" />)}
      <path d={spiral} stroke={INK} strokeWidth={sw * 0.85} fill="none" strokeLinejoin="round" />
      {DROPS.map((p, i) => { const q = warp(p); return <circle key={'d' + i} cx={q[0].toFixed(1)} cy={q[1].toFixed(1)} r={front ? 5 : 4.4} fill={GLUE} stroke={INK} strokeWidth={1.7} />; })}
      <circle cx={warp(HUB)[0]} cy={warp(HUB)[1]} r={9} fill={SILK} stroke={INK} strokeWidth={2.5} />
    </g></W>
  );
};

// ---------- the garden ----------
const Far: React.FC<{t: number}> = ({t}) => (
  <W><g>
    <path d="M -3000 -40 C -2200 -80 -1600 -60 -1000 -90 C -500 -120 -100 -70 400 -100 C 900 -130 1500 -80 3000 -100 L 3000 900 L -3000 900 Z" fill={GRASS_FAR} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({length: 34}, (_, i) => { const x = -1700 + i * 100;
      return <path key={'fp' + i} d={`M ${x - 24} -40 L ${x - 24} -190 L ${x} -214 L ${x + 24} -190 L ${x + 24} -40 Z`} fill="#F4E8D2" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />; })}
    <path d="M -1800 -160 L 1800 -160 M -1800 -90 L 1800 -90" stroke={INK} strokeWidth={4} />
    {Array.from({length: 7}, (_, i) => { const x = -900 + i * 300 + 30 * Math.sin(t * 0.5 + i);
      return <path key={'cl' + i} d={`M ${x} -560 q 20 -22 46 -8 q 22 -24 50 0 q 24 -6 30 14 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={i % 2 ? 0 : 1} />; })}
  </g></W>
);
const LeafClump: React.FC<{x: number; y: number; r: number; seed: number}> = ({x, y, r, seed}) => {
  const cs = Array.from({length: 6}, (_, j) => [x + r * 0.9 * Math.cos(j * 1.05 + seed), y + r * 0.6 * Math.sin(j * 1.05 + seed), r * (0.55 + 0.25 * rnd(seed + j))]);
  return <g>{cs.map(([cx, cy, cr], j) => <circle key={'o' + j} cx={cx} cy={cy} r={cr + 5} fill={INK} />)}{cs.map(([cx, cy, cr], j) => <circle key={'i' + j} cx={cx} cy={cy} r={cr} fill={j % 2 ? LEAF : LEAF_LT} />)}</g>;
};
const Garden: React.FC<{t: number}> = ({t}) => (
  <W><g>
    {/* grass */}
    <path d="M -3000 -6 C -2000 -12 -1200 0 -600 -8 C -200 -14 200 -2 600 -10 C 1200 -16 2000 -4 3000 -8 L 3000 3000 L -3000 3000 Z" fill={GRASS} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    {Array.from({length: 46}, (_, i) => { const x = -1500 + i * 64 + 24 * rnd(i), y = 4 + 60 * rnd(i * 2.3);
      return <path key={'g' + i} d={`M ${x} ${y} l -5 -11 M ${x} ${y} l 0 -14 M ${x} ${y} l 5 -11`} stroke={GRASS_DK} strokeWidth={3.5} fill="none" strokeLinecap="round" />; })}
    {[[-620, 30, '#FFD43B'], [-140, 46, '#FFFFFF'], [250, 24, '#FFFFFF'], [380, 52, '#FFD43B'], [-760, 60, '#FFFFFF']].map(([x, y, c], i) => (
      <g key={'fl' + i}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={(x as number) + 6 * Math.cos((a * Math.PI) / 180)} cy={(y as number) + 6 * Math.sin((a * Math.PI) / 180)} r={4.5} fill={c as string} stroke={INK} strokeWidth={2} />)}
        <circle cx={x as number} cy={y as number} r={3.5} fill="#F2A33A" /></g>))}
    {/* the bush (lower left) */}
    <LeafClump x={-470} y={-76} r={88} seed={1.3} />
    {[[-510, -116], [-430, -56], [-410, -136]].map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r={9} fill={RED} stroke={INK} strokeWidth={3} />)}
    {/* the tree (right) and its long branch over the web */}
    <path d="M 470 20 C 478 -600 466 -1300 476 -2400 L 566 -2400 C 556 -1300 572 -600 580 20 Z" fill={BARK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[[-300, 0], [-760, 1], [-1500, 0]].map(([y, s], i) => <path key={'bk' + i} d={`M ${500 + s * 20} ${y} q 14 -40 4 -90`} stroke={BARK_DK} strokeWidth={4} fill="none" strokeLinecap="round" />)}
    <path d="M 480 -1150 C 200 -1196 -300 -1170 -1000 -1214 L -1004 -1190 C -300 -1146 200 -1170 480 -1112 Z" fill={BARK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[[-860, -1236, 70, 2.1], [-560, -1222, 82, 0.4], [-240, -1220, 76, 3.3], [90, -1236, 84, 1.7], [380, -1260, 96, 0.9], [560, -1360, 130, 2.6], [200, -1400, 120, 1.1], [-200, -1380, 110, 2.9], [-620, -1390, 120, 0.2]].map(([x, y, r, s], i) => <LeafClump key={'lc' + i} x={x} y={y} r={r} seed={s} />)}
    {t < 0 ? null : null}
  </g></W>
);

// ---------- ZOOM: SPIDER LEG (screen space) ----------
const ZFrame: React.FC<{R: number; id: string; children: React.ReactNode}> = ({R, id, children}) => (
  <svg width={900} height={900} viewBox="-450 -450 900 900" style={{overflow: 'visible'}}>
    <defs><clipPath id={id}><circle r={R} /></clipPath></defs>
    <path d={`M ${R * 0.72} ${R * 0.72} L ${R * 1.12} ${R * 1.12}`} stroke={INK} strokeWidth={70} strokeLinecap="round" />
    <path d={`M ${R * 0.74} ${R * 0.74} L ${R * 1.1} ${R * 1.1}`} stroke="#B8723A" strokeWidth={52} strokeLinecap="round" />
    <circle r={R + 22} fill={INK} />
    <g clipPath={`url(#${id})`}>
      <circle r={R} fill="#FFF7E2" />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-400 + i * 100} -400 V 400 M -400 ${-400 + i * 100} H 400`} stroke="#F0E3C2" strokeWidth={3} />)}
      {children}
      <ellipse cx={-R * 0.42} cy={-R * 0.5} rx={R * 0.3} ry={R * 0.12} transform={`rotate(-35 ${-R * 0.42} ${-R * 0.5})`} fill="#FFFFFF" opacity={0.45} />
    </g>
    <circle r={R} fill="none" stroke="#C9CED6" strokeWidth={22} />
    <circle r={R + 14} fill="none" stroke={INK} strokeWidth={6} />
  </svg>
);
// the leg: from top-left down to a foot over the droplet; hairs along its underside, branched at their tips
const ZL_A: P2 = [-470, -440], ZL_F: P2 = [36, 62];
const Hair: React.FC<{at: P2; ang: number; len: number; col: string; w: number}> = ({at, ang, len, col, w}) => {
  const tip = add(at, rot2([len, 0], ang));
  const f1 = add(tip, rot2([len * 0.32, 0], ang - 38)), f2 = add(tip, rot2([len * 0.32, 0], ang + 38)), f3 = add(tip, rot2([len * 0.3, 0], ang));
  const d = `M ${P(at)} L ${P(tip)} M ${P(tip)} L ${P(f1)} M ${P(tip)} L ${P(f2)} M ${P(tip)} L ${P(f3)}`;
  return <g><path d={d} stroke={INK} strokeWidth={w + 5} fill="none" strokeLinecap="round" /><path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" /></g>;
};
const ZoomLeg: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const down = eout(seg(t, LEG_DOWN0, LEG_DOWN1)) * (1 - eio(seg(t, LIFT0, LIFT1)));
  const dy = lerp(-130, 0, down);
  const glow = pulse(t, T.branched, 0.9);
  const hairC = glow > 0.05 ? mixC('#A9784C', GOLD, glow) : '#A9784C';
  const shineU = seg(t, SHINE0, SHINE1);
  const touch = clamp(seg(t, LEG_DOWN1 - 0.04, LEG_DOWN1 + 0.04)) * (1 - seg(t, LIFT0, LIFT0 + 0.06));
  const lift = seg(t, LIFT0, LIFT1);
  const wob = t > LIFT0 ? Math.exp(-7 * (t - LIFT0)) * Math.sin((t - LIFT0) * 40) : 0;
  const dir = angOf(sub(ZL_F, ZL_A));
  const perp: P2 = rot2([1, 0], dir + 90);
  const along = (u: number): P2 => add(lp2(ZL_A, ZL_F, u), [0, dy]);
  const hairs = Array.from({length: 14}, (_, i) => { const u = 0.3 + 0.7 * (i / 13); return {at: add(along(u), mul(perp, 40 - 18 * u)), ang: dir + 62 + 10 * Math.sin(i * 1.7), len: 58 + 12 * rnd(i)}; });
  const footHairs = Array.from({length: 5}, (_, i) => ({at: add(along(1), rot2([30, 0], dir + 40 + i * 22)), ang: 90 - 30 + i * 15, len: 48}));
  return (
    <div style={{position: 'absolute', left: 540, top: 1000, transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${s})`}}>
      <ZFrame R={370} id="zlclip">
        {/* the sticky thread and its glue droplets */}
        <path d="M -460 160 L 460 160" stroke={INK} strokeWidth={8} />
        {[-300, -150, 30, 190, 330].map((x, i) => {
          const big = i === 2;
          const ry = big ? 30 * (1 - 0.16 * touch + 0.22 * Math.sin(Math.PI * lift) + 0.1 * wob) : 26;
          return <g key={i}>
            <ellipse cx={x} cy={160 - (big ? ry - 30 : 0)} rx={big ? 30 : 26} ry={ry} fill={GLUE} stroke={INK} strokeWidth={5} />
            <ellipse cx={x - 9} cy={150 - (big ? ry - 30 : 0)} rx={7} ry={5} fill="#FFFFFF" />
          </g>;
        })}
        {/* the leg */}
        {hairs.map((h, i) => <Hair key={'h' + i} at={h.at} ang={h.ang} len={h.len} col={hairC} w={6} />)}
        <Tube d={`M ${P(along(0))} L ${P(along(1))}`} w={96} fill={SP_LEG} />
        {[0.25, 0.5, 0.75].map((u, i) => <path key={'band' + i} d={`M ${P(add(along(u), mul(perp, -38)))} L ${P(add(along(u), mul(perp, 38)))}`} stroke={SP_LEG_LT} strokeWidth={10} strokeLinecap="round" />)}
        {footHairs.map((h, i) => <Hair key={'fh' + i} at={h.at} ang={h.ang} len={h.len} col={hairC} w={6} />)}
        <circle cx={along(1)[0]} cy={along(1)[1]} r={46} fill={SP_LEG} stroke={INK} strokeWidth={6} />
        <path d={`M ${P(add(along(1), [26, 30]))} q 24 16 14 44`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        {/* the non-stick shine sweeping down the leg */}
        {shineU > 0 && shineU < 1 ? <g>
          <path d={`M ${P(add(along(shineU * 1.1 - 0.1), mul(perp, -34)))} L ${P(add(along(shineU * 1.1), mul(perp, 34)))}`} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g> : null}
        {shineU > 0.6 ? <Star x={along(1)[0] + 60} y={along(1)[1] - 70} s={pulse(t, SHINE0 + 0.3, 0.4) * 0.9} rot={t * 200} /> : null}
      </ZFrame>
      <Card text="ZOOM: SPIDER LEG" top={92} left={450} size={50} />
      <Card text="BRANCHED HAIRS" top={300} left={640} color={GOLD} rot={5} s={popIn(t, T.branched, 0.26) * inS(t, T.branched, SHINE0 - 0.05)} size={50} />
      <Card text="NON-STICK" top={300} left={640} color="#FFFFFF" rot={5} s={popIn(t, T.nonstick, 0.26) * inS(t, T.nonstick, ZOUT)} size={62} />
    </div>
  );
};

// ---------- the story over time ----------
// the swing: a pendulum about the branch
const SW_A: P2 = [-309, -1190], SW_R = 530, SW_TH0 = -30, SW_TH1 = 36, SW_E = 0.82;
// fast through the bottom, still moving when he hits the web
const swingTh = (t: number) => { const u = clamp(t / HIT); return SW_TH0 + (SW_TH1 - SW_TH0) * (0.5 - 0.5 * Math.cos(Math.PI * SW_E * u)) / (0.5 - 0.5 * Math.cos(Math.PI * SW_E)); };
const swingHip = (th: number): P2 => [SW_A[0] + SW_R * Math.sin((th * Math.PI) / 180), SW_A[1] + SW_R * Math.cos((th * Math.PI) / 180)];
const HIP_HIT = swingHip(swingTh(HIT));
const STUCK: P2 = [40, -792];
const DANGLE_PIV: P2 = [-220, -1180], DANGLE_L = 640;
const S6X = -200;
const S7X = -730, S7_PIV: P2 = [-640, -1180];
const s7Len = len2(sub([S7X, -82], S7_PIV));

const guyAt = (t: number): GS => {
  const g: GS = {...G0, look: [0.6, -0.2] as P2};
  if (t < HIT) {
    const th = swingTh(t);
    const hip = swingHip(th);
    g.x = hip[0]; g.y = hip[1]; g.rot = -th;
    g.hA = HOLD_A; g.hB = HOLD_B; g.aA = -100; g.aB = -80;
    const kick = Math.sin(t * 7);
    g.fA = [-30 - 14 * kick, 64]; g.fB = [26 - 14 * kick, 70];
    g.mood = t < 1.52 ? 'joy' : 'pop';
    g.look = t < 1.52 ? [0.8, -0.3] : [1, 0];
    g.tilt = 4 * Math.sin(t * 8) * (t < 1.4 ? 1 : 0);
    return g;
  }
  if (t < S5) {
    // glued into the web
    const u = eout(seg(t, HIT, SET1));
    const p = lp2(HIP_HIT, STUCK, u);
    g.x = p[0]; g.y = p[1]; g.rot = lerp(-swingTh(HIT), 0, u);
    g.hA = lp2(HOLD_A, SPREAD_A, u); g.hB = lp2(HOLD_B, SPREAD_B, u);
    g.fA = lp2([-30, 64], [-64, 74], u); g.fB = lp2([26, 70], [64, 74], u);
    g.sq = hit(t, HIT, 1.2, 9);
    g.sxy = [1 + 0.08 * hit(t, HIT, 1, 8), 1 - 0.08 * hit(t, HIT, 1, 8)];
    if (t < S3) {
      g.mood = t < 2.9 ? 'oof' : 'worry'; g.look = [0, 0.2];
      g.tilt = (t > SET1 ? 3 * Math.sin(t * 30) * (1 - seg(t, 2.9, 3.1)) : 0);
      g.x += t > SET1 && t < 2.9 ? 2 * Math.sin(t * 34) : 0;
      return g;
    }
    // S3/S4: he watches the spider lap the web, then it comes for him
    const sp = spiderAt(t);
    const v = sub([sp.x, sp.y], [g.x, g.y + NECK]);
    const d = Math.max(1, len2(v));
    g.look = [v[0] / d, v[1] / d];
    g.mood = t < BOOP ? 'worry' : t < BOOP + 0.22 ? 'oof' : t < FORK + 0.06 ? 'worry' : 'pop';
    g.tilt = t > FORK ? 1.5 * Math.sin(t * 40) : 0;
    return g;
  }
  if (t < S6) {
    // the yank: hand B pulls away, the glue drags it back; then a frame thread snaps and he drops
    g.x = STUCK[0]; g.y = STUCK[1];
    g.hA = SPREAD_A; g.fA = [-64, 74]; g.fB = [64, 74];
    const pull = eio(seg(t, PULL0, PULL1)) * (1 - seg(t, SNAP, SNAP + 0.06));
    const back = t > SNAP ? hit(t, SNAP, 1, 10) * Math.cos((t - SNAP) * 30) : 0;
    g.hB = lp2(SPREAD_B, [190, -150], pull);
    g.rot = 11 * pull - 8 * back;
    g.mood = t < SNAP ? 'focus' : 'oof'; g.look = [1, -0.2];
    g.sq = hit(t, SNAP, 0.8, 10);
    if (t > BREAK) {
      const u = t - BREAK;
      g.y += 2600 * u * u; g.x -= 300 * u; g.rot = -40 * u * 4;
      g.hA = lp2(SPREAD_A, [-120, -230], 0.5); g.hB = [150, -230]; g.mood = 'pop';
    }
    return g;
  }
  if (t < S7) {
    g.x = S6X; g.scraps = 1;
    if (t < LAND) { g.y = lerp(-1000, -82, seg(t, S6, LAND) ** 2); g.mood = 'pop'; g.hA = [-120, -230]; g.hB = [130, -230]; g.fA = [-40, 60]; g.fB = [40, 60]; return g; }
    g.y = -82;
    g.sq = hit(t, LAND, 1.1, 10);
    g.sxy = [1 + 0.1 * hit(t, LAND, 1, 12), 1 - 0.12 * hit(t, LAND, 1, 12)];
    if (t < FWIP) {
      const pose = eout(seg(t, POSE0, POSE0 + 0.12));
      g.hB = lp2(REST_B, WRIST_B, pose); g.aB = pose > 0.5 ? -62 : null;
      g.hA = lp2(REST_A, [-60, 30], pose);
      const shakeW = t > PFFT + 0.05 ? Math.sin((t - PFFT) * 46) * (1 - seg(t, FWIP - 0.1, FWIP)) : 0;
      g.hB = add(g.hB, [0, 10 * shakeW]); g.wig = 14 * shakeW;
      g.mood = t < POSE0 ? 'oof' : t < PFFT ? 'focus' : 'worry';
      g.look = t > PFFT ? [1, -0.4] : [0.2, 0];
      g.fA = [-34, 70]; g.fB = [34, 70];
      return g;
    }
    // FWIP: a line out of his rear yanks him up and flips him; he dangles upside down
    const y = eout(seg(t, YANK0, YANK1));
    const flip = eio(seg(t, YANK0, YANK1));
    const sway = t > YANK1 ? 7 * Math.sin((t - YANK1) * 3.4) * Math.exp(-0.6 * (t - YANK1)) : 0;
    const piv = DANGLE_PIV;
    const hang = lp2([S6X, -82], add(piv, rot2([0, DANGLE_L], sway)), y);
    g.x = hang[0]; g.y = hang[1];
    g.rot = 180 * flip - sway;
    g.hA = lp2([-60, 30], [-62, -240], flip); g.hB = lp2(WRIST_B, [66, -236], flip); g.aB = null;
    g.fA = lp2([-34, 70], [-58, 68], flip); g.fB = lp2([34, 70], [58, 68], flip);
    g.wig = t > YANK1 ? 10 * Math.sin(t * 18) : 0;
    g.mood = t < 14.36 ? 'pop' : t < 14.8 ? 'oof' : 'worry';
    g.look = [0.8, 0.1];
    return g;
  }
  // S7: butter, then the swing
  g.x = S7X; g.y = -82; g.butter = 0; g.scraps = 0;
  g.bstick = popIn(t, S7 + 0.05, 0.25) * (1 - seg(t, GRAB - 0.08, GRAB));
  g.hB = RUB_B; g.fA = [-30, 70]; g.fB = [30, 70];
  let k = -1; for (let i = 0; i < 3; i++) if (t >= RUB[i]) k = i;
  const rubTarget = (i: number, u: number): P2 => i === 0 ? lp2([40, -90], [110, -170], 0.5 + 0.5 * Math.sin(u * Math.PI * 4)) : i === 1 ? [-10 + 30 * Math.sin(u * Math.PI * 4), -60] : [-20 + 40 * Math.sin(u * Math.PI * 4), -220];
  g.hA = k >= 0 && t < RUB[k] + RUB_D ? rubTarget(k, seg(t, RUB[k], RUB[k] + RUB_D)) : [-40, -40];
  g.butter = clamp(seg(t, RUB[0], RUB[2] + RUB_D));
  g.mood = t < SHINE7 ? 'focus' : t < GRAB ? 'smug' : 'joy';
  g.look = t < SHINE7 ? [0.6, -0.5] : [0.2, 0];
  if (t >= GRAB) {
    g.hA = HOLD_A; g.hB = HOLD_B; g.aA = -100; g.aB = -80;
    const th = -Math.asin((S7X - S7_PIV[0]) / -s7Len) * 180 / Math.PI;
    const th0 = Math.asin((S7X - S7_PIV[0]) / s7Len) * 180 / Math.PI;
    const thK = th0 + 30 * Math.pow(seg(t, KICK, PUSH), 1.4);
    const hip = add(S7_PIV, [s7Len * Math.sin((thK * Math.PI) / 180), s7Len * Math.cos((thK * Math.PI) / 180)]);
    g.x = hip[0]; g.y = hip[1] - 20 * eout(seg(t, GRAB, KICK)) * (1 - seg(t, KICK, KICK + 0.3)) - 170 * eout(seg(t, KICK, KICK + 0.6)); g.rot = -thK;
    g.fA = [-30, 60 - 10 * seg(t, KICK, KICK + 0.2)]; g.fB = [26, 66];
    void th;
  }
  return g;
};

// the spider's poses
const SP0: SS = {x: 0, y: 0, s: 0.58, rot: 0, mood: 'smug', look: [-0.6, 0.2], walk: 0, walkAmp: 0, tap: 0, fork: 0, thread: 0, threadDir: [0, -1], blur: 0};
const SP_LAND: P2 = [262, -1012];
const SP_FACE: P2 = [176, -968];
const ZIP_PHI1 = SPIRAL_TOT - 0.25, ZIP_PHI0 = ZIP_PHI1 - 2.6 * Math.PI * 2;
function spiderAt(t: number): SS {
  const sp: SS = {...SP0, look: [-0.6, 0.2] as P2, threadDir: [0, -1] as P2};
  if (t < HIT) {
    const th = swingTh(t), hip = swingHip(th);
    const p = add(hip, rot2([236, -150], -th));
    sp.x = p[0]; sp.y = p[1]; sp.rot = -th * 0.7;
    sp.thread = 1500; sp.threadDir = mul(sub(SW_A, hip), 1 / len2(sub(SW_A, hip)));
    sp.look = [-0.8, 0.3];
    sp.walk = t * 3; sp.walkAmp = 4;
    return sp;
  }
  if (t < S3) {
    const th = swingTh(HIT), hip = swingHip(th);
    const p0 = add(hip, rot2([236, -150], -th));
    const p = lp2(p0, SP_LAND, eout(seg(t, HIT, HIT + 0.4)));
    sp.x = p[0]; sp.y = p[1]; sp.rot = lerp(-th * 0.7, 0, eout(seg(t, HIT, HIT + 0.4)));
    sp.mood = t < 2.6 ? 'smug' : 'happy'; sp.look = [-1, 0.3];
    return sp;
  }
  if (t < ZIP0) { sp.x = SP_LAND[0]; sp.y = SP_LAND[1]; sp.mood = 'smug'; sp.look = [-1, 0.2]; return sp; }
  if (t < ZIP1) {
    const u = eio(seg(t, ZIP0, ZIP1));
    const phi = lerp(ZIP_PHI1, ZIP_PHI0, u);
    const p = lp2(SP_LAND, spiralAt(phi), seg(t, ZIP0, ZIP0 + 0.12));
    sp.x = p[0]; sp.y = p[1];
    sp.walk = (t - ZIP0) * 34; sp.walkAmp = 16; sp.blur = 0.8 * Math.sin(Math.PI * u);
    sp.mood = 'happy'; sp.rot = 6 * Math.sin(t * 20);
    return sp;
  }
  const pz = spiralAt(ZIP_PHI0);
  const u = eio(seg(t, FACE0, FACE1));
  const p = lp2(pz, SP_FACE, u);
  sp.x = p[0]; sp.y = p[1];
  sp.walk = (t - FACE0) * 14; sp.walkAmp = 12 * (1 - u);
  sp.mood = t < FORK ? 'smug' : 'hungry'; sp.look = [-1, 0.1];
  sp.tap = Math.sin(Math.PI * seg(t, BOOP - 0.14, BOOP + 0.18));
  sp.fork = popIn(t, FORK, 0.3);
  return sp;
}
const spiderS6 = (t: number): SS => {
  const sp: SS = {...SP0, look: [-0.8, 0.4] as P2, threadDir: [0, -1] as P2};
  const down = eout(seg(t, SPDN0, SPDN1));
  sp.x = -20; sp.y = lerp(-1300, -520, down) + 6 * Math.sin(t * 3);
  sp.rot = 180; sp.thread = 900; sp.threadDir = [0, -1];
  sp.mood = t < 14.36 ? 'smug' : 'laugh'; sp.look = [-1, 0];
  return sp;
};

// ---------- camera ----------
type CK = {x: number; y: number; k: number};
const camFor = (t: number): CK => {
  if (t < S2) {
    const th = swingTh(t), hip = swingHip(th);
    const c = add(hip, [150, -136]);
    const u = eio(seg(t, 0, HIT));
    return {x: lerp(c[0], 50, seg(t, 1.1, S2) ** 2), y: lerp(c[1], -880, seg(t, 1.1, S2) ** 2), k: lerp(2.2, 1.8, u)};
  }
  if (t < S3) { const u = eio(seg(t, S2, S3)); return {x: 40, y: lerp(-948, -952, u), k: lerp(3.8, 3.95, u)}; }
  if (t < S5) return {x: lerp(42, 46, seg(t, S3, S4)), y: lerp(-846, -858, seg(t, S3, S4)), k: lerp(1.42, 1.5, eio(seg(t, S3, S4)))};
  if (t < S6) { const u = eio(seg(t, S5, S6)); return {x: lerp(118, 112, u), y: lerp(-930, -936, u), k: lerp(2.3, 2.4, u)}; }
  if (t < S7) { const u = eio(seg(t, S6, S7)); return {x: lerp(-140, -136, u), y: lerp(-470, -480, u), k: lerp(1.48, 1.54, u)}; }
  const g = guyAt(t);
  const u = eio(seg(t, KICK, PUSH));
  return {x: lerp(S7X + 40, g.x + 60, u), y: lerp(-210, g.y - 160, u), k: lerp(2.15, 1.9, eio(seg(t, S7, PUSH)))};
};

const WEB0: WebSt = {wobT: HIT, wobA: 18, sag: 0, broke: 0};
const webAt = (t: number): WebSt => {
  if (t < HIT) return {...WEB0, wobA: 0};
  const w: WebSt = {...WEB0};
  if (t > SNAP) { w.wobT = SNAP; w.wobA = 10; }
  if (t > BREAK) { w.broke = eout(seg(t, BREAK, BREAK + 0.2)); w.sag = eout(seg(t, BREAK, BREAK + 0.35)); }
  if (t >= S6) { w.broke = 1; w.sag = 1; w.wobA = 0; }
  return w;
};

export const SpiderScene: React.FC<{t: number; camK?: CK; thumb?: boolean; thumbG?: Partial<GS>; thumbS?: Partial<SS>}> = ({t, camK, thumb, thumbG, thumbS}) => {
  const g0 = guyAt(t);
  const g = thumbG ? {...g0, ...thumbG} : g0;
  const s0 = t >= S6 && t < S7 ? spiderS6(t) : spiderAt(t);
  const sp = thumbS ? {...s0, ...thumbS} : s0;
  const showSpider = t < S5 || (t >= S6 && t < S7 && t > SPDN0) || thumb;
  const ck = camK ?? camFor(t);
  const sh = shake(t, hit(t, HIT, 9, 8) + hit(t, S2, 4, 8) + hit(t, SNAP, 4, 9) + hit(t, LAND, 6, 9) + hit(t, FWIP, 3, 9));
  const k = ck.k;
  const cam = {x: ck.x + sh.x / k, y: ck.y + sh.y / k, z: 1000 - 1000 / k};
  const z = (n: number) => n / k;
  const w = webAt(t);
  const stuck = t >= HIT && t < BREAK + 0.05;
  const head: P2 = add([g.x, g.y], rot2([0, NECK], g.rot));
  // the swing line (frame 0 and the ending) / the line out of his rear (S6)
  let line: React.ReactNode = null;
  if (t < HIT) {
    const hm = handWorld(g, [0, -252]);
    line = <path d={polyD([hm, SW_A])} stroke={INK} strokeWidth={4} />;
  } else if (t < HIT + 0.3) {
    const u = eout(seg(t, HIT, HIT + 0.3));
    const hm = handWorld(guyAt(HIT - 0.001), [0, -252]);
    line = <path d={polyD([lp2(hm, SW_A, u), SW_A])} stroke={INK} strokeWidth={4} />;
  } else if (t >= S6 && t < S7 && t >= FWIP) {
    const rear = handWorld(g, [0, 8]);
    const grow = eout(seg(t, FWIP, FWIP + 0.08));
    line = <path d={polyD([rear, lp2(rear, DANGLE_PIV, grow)])} stroke={INK} strokeWidth={4} />;
  } else if (t >= S7) {
    const top = S7_PIV;
    const hand = t >= GRAB ? handWorld(g, [0, -252]) : ([S7_PIV[0], -300] as P2);
    line = <g><path d={polyD([top, hand])} stroke={INK} strokeWidth={4} />{t < GRAB ? <circle cx={S7_PIV[0]} cy={-300} r={6} fill={SILK} stroke={INK} strokeWidth={3} /> : null}</g>;
  }
  const clipC = add([g.x, g.y], [0, -110]);
  const cnt = Math.round(900 * eio(seg(t, CNT0, CNT1)));
  const stk = {
    splat: popIn(t, HIT, 0.2) * inS(t, HIT, S2 + 0.02),
    stuck: popIn(t, 2.30, 0.24) * inS(t, 2.30, S3),
    own: popIn(t, T.own, 0.26) * inS(t, T.own, S3),
    easy: popIn(t, ZIP0 + 0.1, 0.22) * inS(t, ZIP0, ZIP0 + 1.1),
    hundreds: popIn(t, T.hundreds, 0.26) * inS(t, T.hundreds, FACE1),
    never: popIn(t, T.never + 0.06, 0.24) * inS(t, T.never, FORK),
    lunch: popIn(t, FORK + 0.06, 0.24) * inS(t, FORK, S4 + 0.1),
    sticky: popIn(t, T.skin, 0.24) * inS(t, T.skin, SNAP),
    sproing: popIn(t, SNAP + 0.02, 0.2) * inS(t, SNAP, BREAK),
    pfft: popIn(t, PFFT + 0.04, 0.2) * inS(t, PFFT, FWIP),
    fwip: popIn(t, FWIP, 0.18) * inS(t, FWIP, YANK1 + 0.08),
    same: popIn(t, 14.5, 0.24) * inS(t, 14.5, S7),
    butter: popIn(t, T.butters, 0.26) * inS(t, T.butters, SHINE7),
    nonstick: popIn(t, SHINE7, 0.26) * inS(t, SHINE7, GRAB + 0.1),
    swing: popIn(t, KICK + 0.04, 0.24) * inS(t, KICK, PUSH),
  };
  const rearW = t >= YANK1 && t < S7 ? handWorld(g, [0, 8]) : ([0, 0] as P2);
  const handBW = handWorld(g, g.hB);
  const zoomS = popIn(t, ZIN, 0.32) * inS(t, S4, S5) * (1 - seg(t, ZOUT - 0.1, ZOUT + 0.06));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Sky />
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="cFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1700}><Far t={t} /></Layer>
      <Layer cam={cam} z={1000}>
        <Garden t={t} />
        {t < S6 || thumb ? <Web t={t} w={w} /> : <W><g>{[[-210, 300, 18], [-60, 220, -10], [90, 340, 12], [240, 260, -16], [380, 180, 8]].map(([x, l, b], i) => {
          const top: P2 = [x, -1160], bot: P2 = [x + b + 6 * Math.sin(t * 2 + i), -1160 + l];
          return <g key={'rm' + i}><path d={`M ${P(top)} Q ${P(add(lp2(top, bot, 0.5), [b, 0]))} ${P(bot)}`} stroke={INK} strokeWidth={3} fill="none" />
            <circle cx={bot[0]} cy={bot[1]} r={5} fill={GLUE} stroke={INK} strokeWidth={2} /></g>;
        })}</g></W>}
        {line ? <W>{line}</W> : null}
        {showSpider && (t < S3 || t >= S6) ? <SpiderC t={t} sp={sp} /> : null}
        <Guy t={t} g={g} />
        {/* threads over him once he is glued in */}
        {stuck && !thumb ? <>
          <W><defs><clipPath id="gclip"><circle cx={clipC[0]} cy={clipC[1]} r={250} /></clipPath></defs></W>
          <Web t={t} w={w} clip="gclip" front />
        </> : null}
        {showSpider && t >= S3 && t < S6 ? <SpiderC t={t} sp={sp} /> : null}
        {/* glue strands from his pulled hand back to the web */}
        {t >= PULL0 && t < SNAP + 0.04 ? <W><g>{[[-8, -4], [6, 8], [0, -12], [10, -2]].map(([dx, dy], i) => {
          const anchor = handWorld({...g, hB: SPREAD_B, rot: 0}, SPREAD_B);
          const a2 = add(anchor, [dx, dy]);
          const m = add(lp2(a2, handBW, 0.5), [0, 10 + 6 * i]);
          return <path key={i} d={`M ${P(a2)} Q ${P(m)} ${P(add(handBW, [dx * 0.4, dy * 0.4]))}`} stroke={INK} strokeWidth={3.2} fill="none" />;
        })}<circle cx={handBW[0]} cy={handBW[1]} r={7} fill={GLUE} stroke={INK} strokeWidth={2} /></g></W> : null}
        {t < HIT ? <W><g opacity={0.75}>{[-1, 0, 1].map((j) => {
          const th = swingTh(t), r = SW_R - 110 + j * 70;
          const pts: P2[] = Array.from({length: 7}, (_, i) => { const a = ((th - 26 + i * 2.2) * Math.PI) / 180; return [SW_A[0] + r * Math.sin(a), SW_A[1] + r * Math.cos(a)]; });
          return <path key={j} d={polyD(pts)} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
        })}</g></W> : null}
        <W>
          <Burst x={HIP_HIT[0]} y={HIP_HIT[1] - 120} u={seg(t, HIT, HIT + 0.22)} r={60} n={10} />
          {t >= S6 && t < S7 ? <Puff x={handBW[0] + 26} y={handBW[1] - 20} u={seg(t, PFFT, PFFT + 0.45)} s={1.4} /> : null}
          {t >= S6 && t < S7 ? <Burst x={S6X} y={-10} u={seg(t, LAND, LAND + 0.2)} r={50} /> : null}
          {t >= S7 && t < GRAB + 0.4 ? [0, 1, 2].map((i) => <Star key={'st' + i} x={g.x + [-90, 80, 10][i]} y={g.y + [-230, -170, -320][i]} s={pulse(t, SHINE7 + i * 0.08, 0.36) * 0.6} rot={t * 240} />) : null}
          {t >= S7 && t > GRAB - 0.02 && t < GRAB + 0.5 ? (() => { const u = seg(t, GRAB - 0.02, GRAB + 0.5); const bx = S7X - 40 - 260 * u, by = -100 - 300 * u + 900 * u * u;
            return <g transform={`translate(${bx} ${by}) rotate(${-400 * u})`}><rect x={-22} y={-32} width={44} height={64} rx={6} fill={BUTTER} stroke={INK} strokeWidth={5} /></g>; })() : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        <Txt x={HIP_HIT[0] + 30} y={HIP_HIT[1] - 330} s={stk.splat} text="SPLAT" size={z(130)} rot={-8} fill={GOLD} />
        <Txt x={head[0] + 6} y={head[1] - 150} s={stk.stuck} text="STUCK" size={z(110)} rot={-5} fill={RED} />
        <Txt x={SP_LAND[0] - 20} y={SP_LAND[1] - 120} s={stk.easy} text="EASY" size={z(90)} rot={6} fill="#FFFFFF" />
        <Txt x={HUB[0] + 10} y={HUB[1] - 420} s={stk.hundreds} text="HUNDREDS" size={z(104)} rot={-4} fill={GOLD} />
        <Txt x={SP_FACE[0] + 20} y={SP_FACE[1] - 150} s={stk.never} text="NEVER STUCK" size={z(84)} rot={5} fill="#FFFFFF" />
        <Txt x={SP_FACE[0] + 10} y={SP_FACE[1] - 170} s={stk.lunch} text="LUNCH?" size={z(100)} rot={-6} fill={GOLD} />
        <Txt x={handBW[0] + 10} y={handBW[1] - 110} s={stk.sticky} text="STICKY" size={z(92)} rot={-6} fill={GOLD} />
        <Txt x={handBW[0] - 30} y={handBW[1] - 120} s={stk.sproing} text="SPROING" size={z(88)} rot={6} fill="#FFFFFF" />
        <Txt x={S6X + 190} y={-300} s={stk.pfft} text="PFFT" size={z(96)} rot={6} fill="#FFFFFF" />
        <Txt x={S6X - 150} y={-420} s={stk.fwip} text="FWIP" size={z(110)} rot={-8} fill={GOLD} />
        <Txt x={0} y={-330} s={stk.same} text="SAME" size={z(96)} rot={6} fill="#FFFFFF" />
        <Txt x={S7X + 10} y={-420} s={stk.butter} text="BUTTER" size={z(100)} rot={-5} fill={GOLD} />
        <Txt x={S7X + 20} y={-440} s={stk.nonstick} text="NON-STICK?" size={z(84)} rot={5} fill="#FFFFFF" />
        <Txt x={g.x + 60} y={g.y - 400} s={stk.swing} text="SWING" size={z(96)} rot={-6} fill={GOLD} />
        {t >= YANK1 && t < S7 ? <W><g transform={`translate(${rearW[0] + 150} ${rearW[1] - 110}) scale(${popIn(t, T.rear, 0.26) * (t < S7 ? 1 : 0)})`}>
          <path d="M 0 0 L -86 32" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M -86 32 l 24 -26 M -86 32 l 34 8" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M 0 0 L -86 32" stroke={RED} strokeWidth={6} strokeLinecap="round" /><path d="M -86 32 l 24 -26 M -86 32 l 34 8" stroke={RED} strokeWidth={6} strokeLinecap="round" />
        </g></W> : null}
        {t >= YANK1 && t < S7 ? <Txt x={rearW[0] + 220} y={rearW[1] - 170} s={popIn(t, T.rear, 0.26)} text="REAR END" size={z(92)} rot={-5} fill={RED} /> : null}
      </Layer>}
      {zoomS > 0.01 ? <AbsoluteFill style={{background: '#0D1230', opacity: 0.45 * zoomS}} /> : null}
      {thumb ? null : <>
        <ZoomLeg t={t} s={zoomS} />
        <CountBox label="GLUE TOUCHES" val={cnt.toLocaleString('en-US')} sub2="ONE WEB" col={RED}
          s={popIn(t, CNT0 - 0.2, 0.26) * inS(t, S3, S4)} top={1680} bump={hit(t, CNT1, 1, 6)} />
        {t >= S2 && t < S3 ? <Card text="OWN WEB" top={1460} left={540} color={GOLD} rot={-4} s={stk.own} size={70} /> : null}
        <CommentBubble t={t} text="what if you could shoot webs like a spider??" handle="@sticky_doodle" likes="3.1K" out={1.5} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.2} until={PUSH - 0.4} text="Would you still want webs?" />
      </>}
    </AbsoluteFill>
  );
};

export const spiderCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, (i + 1) / n), db: i === n - 1 ? -22 : db}));
  const cues: Cue[] = [
    // frame 0: the swing
    {f: 'whoosh.wav', at: 0, db: -15, to: 0.55}, {f: 'creak.wav', at: 0.02, db: -27, to: 0.4}, {f: 'whoosh.wav', at: 1.3, db: -27},
    // he swings into his own web
    {f: 'splat.wav', at: HIT, db: -9, to: 1.2}, {f: 'squelch.wav', at: HIT + 0.02, db: -18}, {f: 'thud.wav', at: HIT, db: -19}, {f: 'twang.mp3', at: HIT + 0.06, db: -26, to: 0.6},
    {f: 'record_scratch.wav', at: S2 - 0.02, db: -22, to: 0.45}, {f: 'strain.mp3', at: 2.3, db: -24, to: 0.7}, {f: 'stretch.wav', at: 2.4, db: -28},
    // the spider laps the web
    {f: 'whoosh.wav', at: S3 - 0.02, db: -30}, {f: 'fwoop.wav', at: ZIP0, db: -24}, ...ticks(CNT0, CNT1, 16), {f: 'ding.mp3', at: CNT1 + 0.02, db: -25},
    {f: 'squeak.wav', at: FACE1, db: -28}, {f: 'pop.wav', at: BOOP, db: -22}, {f: 'shing.wav', at: FORK, db: -23, to: 0.5}, {f: 'gulp.wav', at: FORK + 0.2, db: -24},
    // ZOOM: the spider leg
    {f: 'whoosh.wav', at: S4 + 0.02, db: -29}, {f: 'shimmer.wav', at: ZIN + 0.04, db: -32, to: 0.7}, {f: 'squeak.wav', at: LEG_DOWN1, db: -29},
    {f: 'ding.mp3', at: T.branched, db: -27}, {f: 'shing.wav', at: SHINE0, db: -25, to: 0.5}, {f: 'pop.wav', at: LIFT0 + 0.04, db: -24}, {f: 'boing.wav', at: LIFT0 + 0.06, db: -31},
    // the yank, the snap back, the drop
    {f: 'whoosh.wav', at: S5 - 0.02, db: -30}, {f: 'stretch.wav', at: PULL0, db: -21}, {f: 'strain.mp3', at: PULL0 + 0.05, db: -27, to: 0.5},
    {f: 'boing.wav', at: SNAP, db: -21}, {f: 'twang.mp3', at: BREAK, db: -20, to: 0.6}, {f: 'slide_down.wav', at: BREAK + 0.04, db: -26},
    // the wrist pose and the line out of his rear
    {f: 'thud.wav', at: LAND, db: -14}, {f: 'click.wav', at: POSE0 + 0.08, db: -28}, {f: 'pfft.wav', at: PFFT, db: -19},
    {f: 'zip.wav', at: FWIP, db: -17}, {f: 'fwoop.wav', at: FWIP + 0.02, db: -22}, {f: 'slide_up.wav', at: YANK0, db: -24, to: 0.5},
    {f: 'pop.wav', at: T.rear + 0.02, db: -25}, {f: 'whoosh.wav', at: SPDN0, db: -30}, {f: 'crowd_laugh.wav', at: 14.38, db: -24, to: 1.3},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 8})),
    // butter, then the swing
    {f: 'whoosh.wav', at: S7 - 0.02, db: -30}, ...RUB.map((r) => ({f: 'brush.wav', at: r, db: -27, to: 0.35} as Cue)), {f: 'squelch.wav', at: T.butters, db: -29},
    {f: 'shimmer.wav', at: SHINE7, db: -27, to: 0.6}, {f: 'creak.wav', at: GRAB, db: -28, to: 0.35}, {f: 'whoosh.wav', at: KICK, db: -22},
    {f: 'whoosh.wav', at: PUSH - 0.05, db: -25},
  ];
  // every effect after frame 0 sits 3 dB lower than written above, so the voice stays clear
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 3} : cc));
};
/** the sound effects alone (no voice) - for checking the mix: render.mjs SpiderFx work/fx.wav */
export const SpiderFx: React.FC = () => <SoundLayer cues={spiderCues()} />;
export const SpiderVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SpiderScene t={0} />}>
        <SpiderScene t={t} />
      </LoopOut>
      <Look />
      <SoundLayer voice="spider/vo/tight.mp3" voiceAt={0.1} cues={spiderCues()} />
    </AbsoluteFill>
  );
};
export const SpiderWide: React.FC = () => <WideFit.Provider value={0.72}><SpiderVideo /></WideFit.Provider>;
