// "What if you could grow a new body like a sea slug?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: on a beach he flexes a shiny brand-new body (BOING, sparkles); beside him his old body stands with no head, groping
// around; a smug sea slug in front. 2.05 close-up: how he got it - he grabs his own head, twists, POP (3.12), the head flies up and
// lands on the sand (HEAD: OFF). 4.3 the sea slug really does it: strains, POP, its head crawls off and leaves the body.
// 7.35 his head on the sand: DAY 0 -> 7, a tiny body with a new HEART; DAY 7 -> 22, a whole NEW BODY grows out of the head.
// 11.55 the old body keeps moving: walks into a rock (BONK, laugh); a beach ball lands on its neck, rolls off (NO HEAD, laugh).
// 14.95 the last line "So now he has a spare." is spoken over the opening picture: the old body shuffles back in beside him and he
// flexes = frame 0 (LOOP WITHOUT AN ENDING: no push, the shot itself returns to frame 0).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sea, Ball, HEAD_R, rnd} from './lib/kit';
import {Guy, GS, G0, P2, lp2, inS, pulse, Txt, Big, GOLD, RED, HeadOnly, hipForK, PIV, NECK, Mood} from './rig';
import {Slug, SS} from './slug';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.2, the rest 1.14 / 1.12, the last 1.06; word times refined with
// scripts/refine_words.py). The last word ends 16.47 s; the composition ends 0.25 s later.
export const DURATION = 16.65;   // 999 frames: the frame before the last sits on boil frame 0, like frame 0
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  grow: 0.12, body: 0.65, sea: 1.24, slug: 1.41, first: 2.36, pop: 3.12, head: 3.51, off: 3.69,
  sea2: 4.63, slug2: 4.81, really: 5.11, does: 5.45, it: 5.60, head2: 6.20, crawls: 6.49, away: 6.88,
  week: 7.98, grows: 8.44, heart: 8.96, three: 9.86, weeks: 10.02, whole: 10.73, body2: 11.04,
  old: 11.96, keeps: 12.37, moving: 12.64, days: 13.32, never: 13.90, head3: 14.37,
  so: 15.17, spare: 15.89,
  cta: 9.2,
};
const CUT_B = 2.05, CUT_C = 4.3, CUT_D = 7.35, CUT_E = 11.55, CUT_G = 14.95;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_G ? 'E' : 'G');

// ---------- colours / stages ----------
const SAND = '#F1D9A4', SAND_DK = '#DDBB78', SEA = '#7CC6E8', ROCK = '#A9A39A', ROCK_DK = '#857F76';
const OLD = '#E6E2DA';                   // the old body: a little greyer than the shiny new one
const XB = 1600, XC = 3200, XD = 4800, XE = 6400;
const HIM_X = -112, OLD_X = 116;

// ---------- the set: notebook sky, a sea band, sand ----------
const Beach: React.FC<{t: number}> = ({t}) => (
  <W>
    <g transform="translate(0 -150)"><Sea t={t} x0={-1200} x1={7600} fill={SEA} op={1} amp={8} len={360} /></g>
    <path d={`M -1200 6 ${Array.from({length: 45}, (_, i) => `Q ${-1200 + i * 200 + 100} ${i % 2 ? 0 : 14} ${-1200 + (i + 1) * 200} 6`).join(' ')} L 7800 1400 L -1200 1400 Z`}
      fill={SAND} stroke={INK} strokeWidth={7} />
    {Array.from({length: 120}, (_, i) => <circle key={i} cx={-1150 + i * 73 + 30 * rnd(i)} cy={40 + 260 * rnd(i * 3.3)} r={4 + 3 * rnd(i * 1.7)} fill={SAND_DK} />)}
    {/* the rock the old body walks into (E) */}
    <path d={`M ${XE + 250} 12 Q ${XE + 240} -150 ${XE + 330} -190 Q ${XE + 430} -205 ${XE + 470} -120 Q ${XE + 500} -40 ${XE + 480} 12 Z`} fill={ROCK} stroke={INK} strokeWidth={7} />
    <path d={`M ${XE + 300} -120 Q ${XE + 340} -160 ${XE + 400} -150`} stroke={ROCK_DK} strokeWidth={7} fill="none" strokeLinecap="round" />
    {/* shells */}
    {[[-250, 60], [230, 90], [XD - 230, 70], [XC + 260, 80], [XB - 200, 90]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 25})`}>
      <path d="M -18 6 Q 0 -26 18 6 Z" fill="#F7B6A8" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M 0 4 L 0 -14 M -8 4 L -5 -10 M 8 4 L 5 -10" stroke={INK} strokeWidth={2.5} /></g>)}
  </W>
);

// ---------- the opening picture (A and G share it through the opening clock tau) ----------
/** him in the new body, flexing: arms pump up at tau 0 (frame 0), sparkles; before tau 0 (shot G) he turns to wave at the old body */
const openHim = (tau: number): GS => {
  const g: GS = {...G0, x: HIM_X, y: -80, mood: 'smug', look: [0.4, -0.2], shine: 1, hA: [-80, -60], hB: [80, -60], fA: [-28, 70], fB: [28, 70]};
  const FLEX_A: P2 = [-96, -178], FLEX_B: P2 = [96, -178];
  const pump = tau >= 0 ? 0.75 + 0.25 * Math.cos(Math.min(tau, 1.9) * 9) * Math.exp(-tau * 1.2) : 0;
  const up = tau >= 0 ? eout(seg(tau, 0, 0.18)) : 0;
  const start: P2[] = [[-82, -110], [82, -110]];
  g.hA = lp2(start[0], FLEX_A, up * (0.9 + 0.1 * pump));
  g.hB = lp2(start[1], FLEX_B, up * (0.9 + 0.1 * pump));
  g.sq = tau >= 0 ? 0.4 * Math.sin(Math.PI * seg(tau, 0, 0.3)) : 0;
  if (tau > 0.9) g.mood = 'grin';
  if (tau < 0) {
    // G: he waves at the old body as it shuffles in, then turns back and raises his arms to the start of the flex
    const wave = seg(tau, -1.55, -1.3) * (1 - seg(tau, -0.62, -0.42));
    g.hB = lp2(start[1], [110, -230 + 14 * Math.sin(tau * 16)], wave);
    g.hA = lp2([-60, 40], start[0], seg(tau, -0.6, -0.25));
    if (tau < -0.6) g.hA = [-60, 40];
    g.mood = tau < -0.5 ? 'happy' : 'smug';
    g.look = tau < -0.5 ? [1, 0] : [0.4, -0.2];
    g.tilt = tau < -0.5 ? 6 : 0;
  }
  return g;
};
/** the old body (no head): arms out like a sleepwalker, shuffling */
const zombie = (t: number, x: number, walk: number): GS => {
  const ph = t * 7;
  return {...G0, x, y: -80 - (walk > 0 ? 3 * Math.abs(Math.sin(ph)) * walk : 0), mood: 'smug', noHead: true, body: OLD, look: [0, 0],
    hA: [-58 + 6 * Math.sin(t * 3), -128 + 8 * Math.sin(t * 4)], hB: [70 + 6 * Math.sin(t * 3.3 + 1), -132 + 8 * Math.sin(t * 4.2 + 2)],
    fA: [-26 + 18 * Math.sin(ph) * walk, 70 - 10 * Math.max(0, Math.sin(ph)) * walk], fB: [26 - 18 * Math.sin(ph) * walk, 70 - 10 * Math.max(0, -Math.sin(ph)) * walk],
    rot: 3 * Math.sin(t * 2.2)};
};
const openOld = (tau: number, t: number): GS => {
  if (tau >= 0) return zombie(t, OLD_X, 0.3);
  const u = eio(seg(tau, -1.6, -0.55));
  return zombie(t, lerp(330, OLD_X, u), tau < -0.55 ? 1 : 0.3);
};
const openSlug = (tau: number): SS => ({x: 6, y: 30, s: 0.62, dir: 1, m: tau > -0.4 || tau < -1.0 ? 'smug' : 'happy', headOff: 0, headDx: 0, strain: 0});

// ---------- per-shot states ----------
type ST = {him?: GS; old?: GS; slug?: SS; head?: {x: number; y: number; s: number; rot: number; m: Mood; look: P2; sq: number}; ball?: {x: number; y: number; rot: number}};
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') {
    const tau = sh === 'G' ? t - TLAST : t;
    return {him: openHim(tau), old: openOld(tau, tau), slug: openSlug(tau)};
  }
  if (sh === 'B') {
    // he grabs his head, twists, POP: the head flies up and lands on the sand
    const POP = T.pop + 0.02, LAND = T.off + 0.02;
    const g: GS = {...G0, x: XB, y: -80, mood: 'focus', look: [0, 0], hA: [-74, -150], hB: [74, -150], fA: [-28, 70], fB: [28, 70]};
    const grab = eio(seg(t, CUT_B + 0.05, 2.3));
    g.hA = lp2([-60, 40], [-70, -168], grab); g.hB = lp2([60, 40], [70, -168], grab);
    const twist = t < POP ? 14 * Math.sin((t - 2.3) * 22) * seg(t, 2.3, 2.5) : 0;
    g.tilt = twist; g.sq = t < POP ? 0.5 * seg(t, 2.6, POP) : 0;
    if (t > 2.55) g.mood = 'oof';
    if (t < POP) return {him: g};
    // after the pop: the body stands headless, hands up where the head was, then fumble
    const body: GS = {...g, noHead: true, tilt: 0, sq: 0, hA: lp2([-70, -168], [-66, -120], seg(t, POP + 0.3, POP + 0.6)), hB: lp2([70, -168], [76, -124], seg(t, POP + 0.3, POP + 0.6))};
    const u = seg(t, POP, LAND);
    const hx = lerp(XB, XB + 150, u);
    const y0 = -80 + NECK, y1 = -HEAD_R;
    const hy = u < 1 ? lerp(y0, y1, u) - 250 * Math.sin(Math.PI * u) : y1 - 40 * Math.abs(Math.sin((t - LAND) * 9)) * Math.exp(-(t - LAND) * 5);
    const rot = u < 1 ? 380 * u : 20 * Math.exp(-(t - LAND) * 4) * Math.sin((t - LAND) * 12);
    const head = {x: hx, y: hy, s: 1, rot, m: (t < LAND ? 'pop' : t < LAND + 0.25 ? 'oof' : 'dizzy') as Mood, look: [0, 0] as P2, sq: t > LAND ? 0.6 * Math.exp(-(t - LAND) * 7) : 0};
    return {him: body, head};
  }
  if (sh === 'C') {
    const POP = T.it + 0.02;
    const strain = seg(t, T.really, T.really + 0.15) * (t < POP ? 1 : 0);
    const S: SS = {x: XC - 40, y: 10, s: 1.1, dir: 1, m: t < T.really ? 'smug' : t < POP ? 'focus' : t < 6.0 ? 'shock' : 'happy',
      headOff: t < POP ? 0 : 1, headDx: t < 6.15 ? 0 : 190 * eio(seg(t, 6.15, 7.3)), strain, look: 0.5};
    return {slug: S};
  }
  if (sh === 'D') {
    // his head on the sand grows a body: DAY 0 -> 7 (a heart), DAY 7 -> 22 (a whole body)
    const k = t < 9.6 ? lerp(0.07, 0.3, eio(seg(t, 7.6, 8.9))) : lerp(0.3, 1, eio(seg(t, 9.86, 11.0)));
    const g: GS = {...G0, x: XD, y: hipForK(k), bodyK: k, mood: t < 8.0 ? 'worry' : t < 10.9 ? 'smug' : 'joy', look: [0.3, 0.6],
      hA: [-62, 30], hB: [62, 30], fA: [-26, 70], fB: [26, 70], shine: seg(t, 10.9, 11.1), tilt: 4 * Math.sin(t * 2)};
    if (t > 11.0) { const fl = eout(seg(t, 11.0, 11.2)); g.hA = lp2([-62, 30], [-96, -178], fl); g.hB = lp2([62, 30], [96, -178], fl); }
    if (t < 7.6) g.look = [0, 1];
    return {him: g};
  }
  // E: the old body walks into the rock, a beach ball lands on its neck and rolls off
  const BONK = 12.95;
  const walkX = t < BONK ? lerp(XE - 120, XE + 205, seg(t, CUT_E, BONK)) : XE + 205 - 50 * eout(seg(t, BONK, BONK + 0.3));
  const o = zombie(t, walkX, t < BONK ? 1 : 0.25);
  if (t > BONK && t < BONK + 0.6) o.rot = -10 * Math.exp(-(t - BONK) * 4) * Math.cos((t - BONK) * 14);
  // the ball: bounces in from the left, lands on the neck stump at 13.9, wobbles, rolls off at 14.37
  const nx = walkX + (o.rot * Math.PI / 180) * 114, ny = -80 - 114 - 40;
  const LANDB = 13.9, OFF = T.head3;
  let ball = {x: XE - 300, y: -600, rot: 0};
  if (t > 13.3) {
    if (t < LANDB) { const u = seg(t, 13.3, LANDB); ball = {x: lerp(XE - 260, nx, u), y: lerp(-40, ny, u) - 300 * Math.sin(Math.PI * u), rot: 500 * u}; }
    else if (t < OFF) ball = {x: nx + 6 * Math.sin((t - LANDB) * 18), y: ny - 18 * Math.abs(Math.sin((t - LANDB) * 9)) * Math.exp(-(t - LANDB) * 6), rot: 500 + 10 * Math.sin((t - LANDB) * 18)};
    else { const u = seg(t, OFF, OFF + 0.45); ball = {x: nx + 170 * u, y: lerp(ny, -40, u) - 60 * Math.sin(Math.PI * u), rot: 500 + 300 * u}; }
  }
  if (t > LANDB && t < OFF) { o.hA = lp2(o.hA, [-40, -250], 0.6); o.hB = lp2(o.hB, [40, -250], 0.6); }
  return {old: o, ball};
};

// ---------- camera ----------
const OPEN: Key = {t: 0, x: 0, y: -245, k: 2.42};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: 20, y: -240, k: 2.2}, {t: TLAST - 0.35, x: 0, y: -245, k: 2.42}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: 0, y: -250, k: 2.55},                                       // A: frame 0
    {t: CUT_B, x: XB, y: -250, k: 3.55}, {t: 3.1, x: XB, y: -250, k: 3.75},                   // B: the twist (his face big)
    {t: 3.45, x: XB + 60, y: -220, k: 2.5}, {t: CUT_C - 0.001, x: XB + 110, y: -150, k: 2.7},  // the head lands
    {t: CUT_C, x: XC - 20, y: -120, k: 2.45}, {t: 5.6, x: XC + 10, y: -110, k: 2.75},           // C: the slug
    {t: 6.2, x: XC + 30, y: -115, k: 2.5}, {t: CUT_D - 0.001, x: XC + 110, y: -120, k: 2.4},
    {t: CUT_D, x: XD, y: -110, k: 3.6}, {t: 9.6, x: XD, y: -140, k: 3.3},                       // D: the head grows a body
    {t: 11.0, x: XD, y: -235, k: 2.45}, {t: CUT_E - 0.001, x: XD, y: -245, k: 2.5},
    {t: CUT_E, x: XE + 40, y: -240, k: 2.25}, {t: CUT_G - 0.001, x: XE + 150, y: -250, k: 2.35}, // E: the old body
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const SlugScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> =
  ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'G' ? t - TLAST : t;
  const tc = sh === 'G' ? tau : t;        // idle wobble clock: the last shot runs on the opening clock so it lands on frame 0 exactly
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, 0.0, 6, 9) + hit(t, T.pop + 0.02, 9, 8) + hit(t, T.off + 0.02, 7, 8) + hit(t, T.it + 0.02, 7, 8) + hit(t, 12.95, 10, 7) + hit(t, 13.9, 5, 9);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  // sparkles round the new body (A / G after tau 0, and D when it is done)
  const sparkle = (cx: number, cy: number, a0: number, k: number) => k > 0.01 ? [0, 1, 2, 3, 4].map((j) => {
    const a = j * 1.26 + a0; return <Star key={j} x={cx + Math.cos(a) * 150} y={cy + Math.sin(a) * 190} s={k * (0.45 + 0.15 * Math.sin(a0 * 3 + j))} rot={a0 * 90 + j * 40} />;
  }) : null;
  const sparkA = (sh === 'A' || sh === 'G') && tau >= 0 ? sparkle(HIM_X, -200, tau * 1.6, popIn(tau, 0, 0.25)) : null;
  const sparkD = sh === 'D' ? sparkle(XD, -200, t * 1.6, popIn(t, 11.0, 0.25)) : null;
  // the heart in the tiny body (D)
  const g = S.him;
  let heart: React.ReactNode = null;
  if (sh === 'D' && g) {
    const k = g.bodyK ?? 1, hy = g.y + PIV + (-62 - PIV) * k, hx = g.x - 12 * k;
    const beat = 1 + 0.18 * Math.max(0, Math.sin(t * 13));
    const sc = (0.45 + 0.35 * k) * popIn(t, T.heart - 0.05, 0.3) * beat * (1 - seg(t, 10.6, 10.9));
    heart = sc > 0.01 ? <g transform={`translate(${hx} ${hy}) scale(${sc})`}>
      <path d="M 0 22 C -40 -4 -30 -34 -12 -34 C -4 -34 0 -26 0 -20 C 0 -26 4 -34 12 -34 C 30 -34 40 -4 0 22 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g> : null;
  }
  const day = sh === 'D' ? Math.round(t < 9.6 ? lerp(0, 7, eio(seg(t, 7.55, 8.2))) : lerp(7, 22, eio(seg(t, 9.86, 11.0)))) : 0;
  const sk = {
    newBody: popIn(tau, 0.3, 0.24) * inS(tau, 0.3, 1.95),
    pop: pulse(t, T.pop + 0.02, 0.55),
    headOff: popIn(t, T.off + 0.05, 0.24) * inS(t, T.off + 0.05, CUT_C),
    really: popIn(t, T.really, 0.22) * inS(t, T.really, T.it),
    pop2: pulse(t, T.it + 0.02, 0.5),
    crawls: popIn(t, T.crawls, 0.24) * inS(t, T.crawls, CUT_D),
    heart: popIn(t, T.heart, 0.24) * inS(t, T.heart, 9.8),
    body2: popIn(t, T.body2, 0.24) * inS(t, T.body2, CUT_E),
    keeps: popIn(t, T.keeps, 0.24) * inS(t, T.keeps, 12.9),
    bonk: pulse(t, 12.95, 0.55),
    noHead: popIn(t, T.head3 + 0.03, 0.22) * inS(t, T.head3 + 0.03, CUT_G),
    spare: popIn(t, T.spare, 0.22) * inS(t, T.spare, TLAST - 0.5),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FBF7EC'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000} paper={false}><Beach t={tc} /></Layer>
      <Layer cam={cam} z={1000}>
        {S.old ? <Guy t={tc} g={S.old} /> : null}
        {S.him ? <Guy t={tc} g={S.him} /> : null}
        {S.head ? <HeadOnly t={t} x={S.head.x} y={S.head.y} s={S.head.s} rot={S.head.rot} m={S.head.m} look={S.head.look} sq={S.head.sq} /> : null}
        {S.slug ? <Slug t={tc} S={S.slug} /> : null}
        {S.ball ? <Ball x={S.ball.x} y={S.ball.y} r={42} fill="#FF6B6B" shade="#E04848" rot={S.ball.rot} /> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}><W>{heart}</W></Layer>
      {thumb ? null : <Layer cam={cam} z={1000} paper={false}><W>{sparkA}{sparkD}</W></Layer>}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'G' ? <>
          <Txt x={HIM_X + 20} y={112} s={sk.newBody} text="NEW BODY" size={50} rot={-5} fill={GOLD} />
          <Txt x={0} y={-430} s={sk.spare} text="SPARE" size={66} rot={-4} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <>
          <Txt x={XB - 70} y={-360} s={sk.pop} text="POP" size={62} rot={-6} fill={RED} />
          <Txt x={XB + 120} y={-300} s={sk.headOff} text="HEAD: OFF" size={48} rot={5} fill={GOLD} />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={XC + 20} y={-280} s={sk.really} text="REALLY" size={50} rot={-5} fill="#FFFFFF" />
          <Txt x={XC + 60} y={-250} s={sk.pop2} text="POP" size={56} rot={6} fill={RED} />
          <Txt x={XC + 110} y={-280} s={sk.crawls} text="CRAWLS OFF" size={46} rot={-4} fill={GOLD} />
        </> : null}
        {sh === 'D' ? <>
          <Txt x={XD} y={52} s={sk.heart} text="NEW HEART" size={36} rot={-6} fill={RED} />
          <Txt x={XD} y={-20} s={sk.body2} text="NEW BODY" size={50} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'E' ? <>
          <Txt x={XE - 40} y={-30} s={sk.keeps} text="KEEPS MOVING" size={46} rot={-4} fill="#FFFFFF" />
          <Txt x={XE + 190} y={-340} s={sk.bonk} text="BONK" size={60} rot={7} fill={RED} />
          <Txt x={XE + 130} y={-20} s={sk.noHead} text="NO HEAD" size={58} rot={-5} fill={GOLD} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'D' ? <div style={{position: 'absolute', left: 540, top: 560, transform: `translate(-50%,-50%) rotate(-3deg) scale(${popIn(t, CUT_D + 0.05, 0.25)})`,
          background: '#fff', border: `9px solid ${INK}`, borderRadius: 28, padding: '10px 44px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 92,
          color: INK, whiteSpace: 'nowrap'}}>DAY <span style={{color: RED}}>{day}</span></div> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could grow a new body like a sea slug??" handle="@sluggo_doodle" likes="2.7K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={12.2} until={CUT_G - 0.08} text="Would you pop yours off?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const slugCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the flex - a boing + whoosh on frame 0, sparkles, waves
    {f: 'boing.wav', at: 0, db: -11}, {f: 'whoosh.wav', at: 0, db: -20, from: 0.1}, {f: 'shimmer.wav', at: 0.05, db: -20},
    {f: 'waves.wav', at: 0, db: -34, to: CUT_B}, {f: 'pop.wav', at: 0.3, db: -24},
    // B: grab, twist (creak + strain), POP, the head lands
    {f: 'whoosh.wav', at: CUT_B - 0.03, db: -30}, {f: 'creak.wav', at: 2.3, db: -22, to: 0.8}, {f: 'strain.mp3', at: 2.4, db: -26, to: 0.7},
    {f: 'pop.wav', at: T.pop + 0.02, db: -8}, {f: 'slide_up.wav', at: T.pop + 0.05, db: -24}, {f: 'thud.wav', at: T.off + 0.02, db: -14},
    {f: 'boing.wav', at: T.off + 0.06, db: -26}, {f: 'dizzy_birds.wav', at: 3.95, db: -28, to: 0.4},
    // C: the slug does it - strain, squelchy POP, crawls off
    {f: 'page_flip.wav', at: CUT_C - 0.36, db: -24}, {f: 'strain.mp3', at: T.really, db: -28, to: 0.5}, {f: 'pop.wav', at: T.it + 0.02, db: -11},
    {f: 'squelch.wav', at: T.it + 0.04, db: -20}, {f: 'squelch.wav', at: 6.3, db: -28}, {f: 'squelch.wav', at: 6.75, db: -30},
    {f: 'crowd_laugh.wav', at: 6.9, db: -29, to: 0.7},
    // D: the new heart, the new body
    {f: 'page_flip.wav', at: CUT_D - 0.36, db: -24}, ...ticks(7.55, 8.2, 8), {f: 'heartbeat_fast.wav', at: T.heart - 0.05, db: -12, to: 0.9},
    {f: 'pop.wav', at: T.heart, db: -24}, ...ticks(9.86, 11.0, 14), {f: 'stretch.wav', at: 9.9, db: -26, to: 1.0}, {f: 'tada.wav', at: T.body2, db: -20},
    {f: 'shimmer.wav', at: T.body2 + 0.05, db: -22},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: the old body wanders - steps, BONK on the rock, the ball on its neck rolls off
    {f: 'whoosh.wav', at: CUT_E - 0.03, db: -30}, ...[11.7, 12.0, 12.3, 12.6, 12.85].map((a) => ({f: 'step.wav', at: a, db: -26})),
    {f: 'bonk.wav', at: 12.95, db: -10}, {f: 'crowd_laugh.wav', at: 13.1, db: -27, to: 0.75},
    {f: 'whoosh.wav', at: 13.35, db: -28, from: 0.1}, {f: 'boing.wav', at: 13.9, db: -18}, {f: 'slide_down.wav', at: T.head3 + 0.02, db: -24},
    {f: 'thud.wav', at: T.head3 + 0.45, db: -24}, {f: 'crowd_laugh.wav', at: 14.5, db: -26, to: 0.7},
    // G: back to the opening picture (waves, steps); frame 0's boing is the next loop's first sound
    {f: 'whoosh.wav', at: CUT_G - 0.03, db: -30}, {f: 'waves.wav', at: CUT_G, db: -34, to: TLAST - CUT_G - 0.1},
    ...[15.15, 15.45, 15.75].map((a) => ({f: 'step.wav', at: a, db: -28})), {f: 'pop.wav', at: T.spare, db: -24},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const SlugFx: React.FC = () => <SoundLayer cues={slugCues()} />;
export const SlugVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<SlugScene t={0} uid="s" />}>
        <SlugScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="seaslug/vo/tight.mp3" voiceAt={0.1} cues={slugCues()} />
    </AbsoluteFill>
  );
};
export const SlugWide: React.FC = () => <WideFit.Provider value={0.72}><SlugVideo /></WideFit.Provider>;
void clamp; void Big;
