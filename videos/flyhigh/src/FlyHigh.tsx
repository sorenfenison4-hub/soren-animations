// "What if you could fly as high as these animals?" - the fourth LADDER (flea, lifespan, speed): one question, three birds, one
// altitude counter, the top rung hits his body.
// (1) frame 0: he flaps on duck wings beside a smug duck above the clouds, the Alps far below, the counter climbing to 6,400 m;
// (2) POOF - goose wings: a bar-headed goose (and its V) over the Himalayas, Everest above them (7,290 m, HONK);
// (3) POOF - vulture wings: the counter rockets past EVEREST to 11,300 m beside a huge smug vulture; an airliner with a face
//     slides in and BONKs the vulture (the 1973 strike, played as a gag - it comes back with a plaster); 11 KM UP;
// (4) side by side up there: the vulture breathes easy, he gasps; close-up: blue lips, a stopwatch (UNDER 1 MIN), the view closes
//     to black (BLACK OUT); (5) he drops, limp, Zzz - EACH BREATH: five oxygen dots -> one (1/5); VULTURE BLOOD grabs them, YOUR
//     BLOOD can't; (6) he falls through a cloud (POMF), wakes in the thicker air, POOF - duck wings, the duck flies in = frame 0.
// Comment bubble opener, CTA, CommentAsk (no either/or ending). All drawn in code; the guy is the code-drawn front view (catland
// rig) with feathered wings on his back that swap per rung, and front-view birds that wear the same wings.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, HEAD_R, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, rnd, clamp, hit, WideFit, LoopOut,
  LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sky, Poof, Cam} from './lib/kit';

// voice: tight.mp3 at 0.1 s (vsplice: line 1 at 1.22, the rest at 1.12; Scribe times refined to the loudness chunks).
// Last word ends 19.04 s; + 0.86 s so the push starts after it.
export const DURATION = 19.9;
export const T = {
  fly: 0.11, duck: 0.63, soar: 1.46, higher: 1.77, alps: 2.42,                 // "Fly like a duck, and you'd soar higher than the Alps."
  like2: 3.19, goose: 3.44, cross: 4.29, himalayas: 4.50,                      // "Like a goose, you'd cross the Himalayas."
  but: 5.68, vulture: 5.87, once: 6.30, hit: 6.55, jet: 6.80,                  // "But a vulture once hit a jet,
  eleven: 7.56, km: 7.99, up: 8.70,                                            //  eleven kilometres up."
  fly2: 9.53, high: 9.99, and: 10.56, black: 10.91, out: 11.09, under: 11.33, minute: 11.63,   // "Fly that high, and you'd black out in under a minute."
  each: 12.70, breath: 12.97, holds: 13.34, fifth: 13.80, oxygen: 14.27,       // "Each breath holds a fifth of the oxygen."
  its: 15.06, blood: 15.24, grab: 15.60, it: 15.83,                            // "Its blood can grab it."
  yours: 16.36, cant: 16.72,                                                   // "Yours can't."
  so: 17.49, he: 17.98, flies: 18.20, ducks: 18.54,                            // "So he flies with the ducks."
  cta: 12.78,
};
export const PUSH = DURATION - LOOP_DUR;
// beats
const POOF1 = 3.12, POOF2 = 5.62;                                // duck -> goose wings, goose -> vulture wings
const CL0 = 5.74, CL1 = 6.74, EVER_T = 6.12;                     // the rocket climb to 11,300 m; Everest's summit passes his eyes
const JET_IN = 6.16, BONK = 6.80, PEEL = 7.04, VB1 = 8.35;        // the jet, the strike, the vulture peels off, back in place
const S_D1 = 9.40, S_D2 = 10.45, IR0 = 10.95, IR1 = 11.74, S_E = 12.05;   // two-shot, close-up, the view closes, he drops
const P1_IN = 12.62, P_FLIP1 = 15.0, P_FLIP2 = 16.25, P_OUT = 17.0;      // the panels
const POMF = 17.08, WAKE = 17.30, POOF3 = 17.80, DUCK_IN = 18.0;          // through the cloud, awake, duck wings, the duck

const GOLD = '#FFD43B', RED = '#E2453C', WHITE = '#FFFFFF', FACE_C = '#F1EFEA', O2 = '#3D7BE0';
const SNOW = '#FFFFFF', ROCK = '#AEBCD3', ROCK2 = '#8D9DB9', ROCK3 = '#C9D3E3';
const JET_W = '#FBFBFD', JET_B = '#3E6FD8', GLASS = '#CDEBFF';
const CELL = '#D9363E', CELL2 = '#B5222B';

// ---------- helpers ----------
type P2 = [number, number];
const P = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const lp2 = (a: P2, b: P2, u: number): P2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const pulse = (t: number, a: number, d: number) => popIn(t, a, 0.26) * (1 - seg(t, a + d, a + d + 0.18));
const hx = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixC = (a: string, b: string, u: number) => { const A = hx(a), B = hx(b), k = clamp(u); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
const fmt = (v: number) => Math.round(v).toLocaleString('en-US');
const Txt: React.FC<{x: number; y: number; s: number; text: string; size?: number; rot?: number; fill?: string}> = ({x, y, s, text, size = 80, rot = 0, fill = '#FFFFFF'}) => s > 0.01 ? (
  <W><text x={0} y={0} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`} textAnchor="middle" dominantBaseline="middle"
    fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.17} strokeLinejoin="round"
    style={{paintOrder: 'stroke'}} letterSpacing={-1}>{text}</text></W>) : null;
const Card: React.FC<{text: string; top: number; color?: string; fg?: string; s?: number; rot?: number; size?: number; left?: number}> = ({text, top, color = '#fff', fg = INK, s = 1, rot = -3, size = 54, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, background: color, color: fg, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '6px 26px', fontFamily: FONT, fontWeight: 900, fontSize: size, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ---------- limbs (catland rig) ----------
const ik = (A: P2, F: P2, L1: number, L2: number, bend: number): P2 => {
  const dx = F[0] - A[0], dy = F[1] - A[1], D = Math.hypot(dx, dy) || 1;
  const d = Math.min(D, L1 + L2 - 0.01);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const ux = dx / D, uy = dy / D;
  return [A[0] + ux * a - uy * h * bend, A[1] + uy * a + ux * h * bend];
};
const quadD = (S: P2, E: P2, H: P2) => { const C: P2 = [2 * E[0] - (S[0] + H[0]) / 2, 2 * E[1] - (S[1] + H[1]) / 2]; return `M ${P(S)} Q ${P(C)} ${P(H)}`; };
const Limb: React.FC<{S: P2; H: P2; L: number; sd: number; w?: number; hand?: boolean}> = ({S, H, L, sd, w = 29, hand = true}) => {
  const d = quadD(S, ik(S, H, L, L, sd), H);
  return (
    <g>
      <path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={d} stroke={WHITE} strokeWidth={w - 11} fill="none" strokeLinecap="round" />
      {hand ? <circle cx={H[0]} cy={H[1]} r={13} fill={WHITE} stroke={INK} strokeWidth={5.5} /> : null}
    </g>
  );
};
const torsoD = (tw: number, top: number, bot: number) => {
  const h = bot - top, r1 = Math.min(34, h * 0.3), r2 = Math.min(29, h * 0.26), sw = tw * 0.6;
  return `M ${-sw} ${top} C ${-tw + 5} ${top + r1 * 0.18} ${-tw} ${top + r1 * 0.5} ${-tw} ${top + r1} L ${-tw + 1} ${bot - r2} Q ${-tw + 1} ${bot} ${-tw + r2} ${bot} ` +
    `L ${tw - r2} ${bot} Q ${tw - 1} ${bot} ${tw - 1} ${bot - r2} L ${tw} ${top + r1} C ${tw} ${top + r1 * 0.5} ${tw - 5} ${top + r1 * 0.18} ${sw} ${top} Z`;
};
const lidPath = (ex: number, ey: number, rx: number, ry: number, h: number) => {
  const y = ey - ry + 2 * ry * h, w = rx * Math.sqrt(Math.max(0, 1 - ((y - ey) / ry) ** 2));
  return `M ${ex - rx} ${ey} A ${rx} ${ry} 0 0 1 ${ex + rx} ${ey} L ${ex + w} ${y} L ${ex - w} ${y} Z`;
};

// ---------- his face (catland moods + gasp / sleepy / out) ----------
type Mood = 'joy' | 'happy' | 'grin' | 'smug' | 'pop' | 'worry' | 'oof' | 'gasp' | 'sleepy' | 'out';
const Face: React.FC<{t: number; m: Mood; look: P2; hyp: number}> = ({t, m, look, hyp}) => {
  const lipFill = mixC('#5A2328', '#2C3577', hyp), lipInk = mixC(INK, '#1E2A78', hyp);
  const eye = (sd: number) => {
    const ex = sd * 24, ey = -12;
    if (m === 'joy' || m === 'happy' || m === 'grin') return <path key={sd} d={`M ${ex - 12} ${ey + 4} Q ${ex} ${ey - 11} ${ex + 12} ${ey + 4}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
    if (m === 'oof') return <path key={sd} d={`M ${ex + 11 * sd} ${ey - 9} L ${ex - 8 * sd} ${ey} L ${ex + 11 * sd} ${ey + 9}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    if (m === 'out') return <g key={sd}><path d={`M ${ex - 12} ${ey - 1} Q ${ex} ${ey + 9} ${ex + 12} ${ey - 1}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      <path d={`M ${ex - 9} ${ey + 4} l -5 5 M ${ex} ${ey + 7} v 6 M ${ex + 9} ${ey + 4} l 5 5`} stroke={INK} strokeWidth={3} strokeLinecap="round" /></g>;
    const big = m === 'pop' ? 1.3 : m === 'worry' || m === 'gasp' ? 1.1 : 1;
    const rx = 12 * big, ry = 15 * big;
    const lid = m === 'smug' ? 0.46 : m === 'gasp' ? 0.3 : m === 'sleepy' ? 0.62 + 0.18 * seg(t, IR0, IR1) : 0;
    const px = ex + look[0] * 4.5, py = ey + look[1] * 5;
    return (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
        <circle cx={px} cy={py + lid * 6} r={m === 'pop' ? 5 : 6.3} fill={INK} />
        <circle cx={px - 1.5} cy={py - 2 + lid * 6} r={2} fill="#fff" />
        {lid ? <path d={lidPath(ex, ey, rx + 0.5, ry + 0.5, Math.min(0.96, lid))} fill={mixC(FACE_C, '#B8C8EE', hyp * 0.8)} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      </g>
    );
  };
  const brow = (sd: number) => {
    let d = `M ${sd * 12} -44 Q ${sd * 24} -52 ${sd * 37} -46`;
    if (m === 'oof') d = `M ${sd * 8} -32 L ${sd * 36} -44`;
    else if (m === 'worry' || m === 'gasp') d = `M ${sd * 10} -48 L ${sd * 36} -37`;
    else if (m === 'sleepy' || m === 'out') d = `M ${sd * 11} -40 Q ${sd * 24} -44 ${sd * 37} -38`;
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
  else if (m === 'oof') mouth = <g><path d="M -31 2 Q -16 -6 0 0 Q 16 -6 31 2 L 29 18 Q 14 26 0 20 Q -14 26 -29 18 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -30 10 Q -15 4 0 10 Q 15 4 30 10 M -18 0 V 22 M -6 2 V 21 M 6 2 V 21 M 18 0 V 22" stroke={INK} strokeWidth={3} fill="none" /></g>;
  else if (m === 'pop') mouth = <g><ellipse cx={0} cy={12} rx={17} ry={21} fill="#5A2328" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={23} rx={9} ry={6} fill="#E4677A" /></g>;
  else if (m === 'gasp') { const o = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 2.6);   // panting
    mouth = <g><ellipse cx={0} cy={10} rx={13 + 3 * o} ry={14 + 8 * o} fill={lipFill} stroke={lipInk} strokeWidth={5.5} /><ellipse cx={0} cy={18 + 3 * o} rx={7} ry={4} fill="#C9647A" opacity={1 - hyp * 0.5} /></g>; }
  else if (m === 'sleepy') mouth = <ellipse cx={0} cy={12} rx={9} ry={10 + 2 * Math.sin(t * 9)} fill={lipFill} stroke={lipInk} strokeWidth={5} />;
  else if (m === 'out') mouth = <g><ellipse cx={0} cy={12} rx={10} ry={8} fill={lipFill} stroke={lipInk} strokeWidth={5} /><path d="M 2 14 Q 9 30 16 16" fill="#E4677A" stroke={INK} strokeWidth={4} /></g>;
  else mouth = <path d="M -18 10 q 6 -6 12 0 t 12 0 t 12 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;   // worry
  return <g>{eye(-1)}{eye(1)}{brow(-1)}{brow(1)}<g transform="translate(0 28)">{mouth}</g></g>;
};

// ---------- feathered wings (root at 0,0, pointing +x; len scales it; mirrored with scale(-1 1)) ----------
type WingT = 'duck' | 'goose' | 'vult';
const WCOL: Record<WingT, {cov: string; cov2: string; sec: string; pri: string; edge: string}> = {
  duck: {cov: '#A48D74', cov2: '#8E7760', sec: '#3F5BD9', pri: '#6E5D4D', edge: '#FFFFFF'},
  goose: {cov: '#CDD1D8', cov2: '#B3B9C3', sec: '#9EA5B0', pri: '#727A86', edge: '#F2F4F7'},
  vult: {cov: '#7A5E46', cov2: '#664D38', sec: '#4A3A2D', pri: '#2F251D', edge: '#D9C6A5'},
};
const Feather: React.FC<{x: number; y: number; a: number; L: number; w: number; fill: string; sw?: number}> = ({x, y, a, L, w, fill, sw = 5}) => (
  <ellipse cx={0} cy={0} rx={L / 2} ry={w / 2} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) translate(${(L / 2 - w * 0.25).toFixed(1)} 0)`}
    fill={fill} stroke={INK} strokeWidth={sw} />
);
const Wing: React.FC<{type: WingT; len?: number; fold?: number}> = ({type, len = 1, fold = 0}) => {
  const c = WCOL[type], v = type === 'vult';
  const fx = 1 - 0.42 * fold;
  // flight feathers: secondaries hang off the forearm, primaries fan out from the hand
  const secs = Array.from({length: v ? 7 : 6}, (_, i) => {
    const u = i / ((v ? 7 : 6) - 1), x = lerp(10, v ? 150 : 140, u);
    return {x, y: lerp(14, 4, u), a: lerp(98, 82, u), L: v ? 74 : 56, w: v ? 34 : 28};
  });
  const pris = v
    ? Array.from({length: 6}, (_, i) => ({x: lerp(160, 196, i / 5), y: lerp(4, -26, i / 5), a: lerp(62, -14, i / 5), L: lerp(84, 118, i / 5), w: 25}))   // fingers
    : Array.from({length: 6}, (_, i) => ({x: lerp(140, 196, i / 5), y: lerp(4, -14, i / 5), a: lerp(52, 6, i / 5) * (type === 'duck' ? 0.8 : 1), L: lerp(74, 98, i / 5), w: 24}));
  const cov = v
    ? 'M 0 -18 Q 70 -44 150 -40 Q 196 -38 214 -24 Q 200 6 170 16 Q 100 30 40 34 Q 12 34 0 30 Z'
    : type === 'goose'
      ? 'M 0 -16 Q 66 -36 146 -34 Q 196 -30 222 -10 Q 196 6 160 12 Q 96 22 36 28 Q 10 28 0 26 Z'
      : 'M 0 -16 Q 62 -34 138 -32 Q 186 -28 214 -8 Q 186 6 152 10 Q 92 20 34 26 Q 10 26 0 24 Z';
  return (
    <g transform={`scale(${(len * fx).toFixed(3)} ${len.toFixed(3)})`}>
      {secs.map((f, i) => <Feather key={'s' + i} {...f} fill={c.sec} />)}
      {type === 'duck' ? secs.map((f, i) => <path key={'sp' + i} d={`M ${f.x - 12} ${f.y + 40} h 26`} stroke={c.edge} strokeWidth={6} strokeLinecap="round" />) : null}
      {[...pris].reverse().map((f, i) => <Feather key={'p' + i} {...f} fill={c.pri} />)}
      <path d={cov} fill={c.cov} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* covert rows: scallops */}
      {Array.from({length: v ? 6 : 5}, (_, i) => {
        const x0 = 26 + i * (v ? 30 : 30);
        return <path key={'c' + i} d={`M ${x0} ${8 - i * 2} q 9 10 18 0 q 9 10 18 0`} stroke={v ? c.edge : c.cov2} strokeWidth={v ? 5 : 4} fill="none" strokeLinecap="round" />;
      })}
      {type === 'duck' ? <path d="M 20 24 Q 80 18 140 8" stroke={c.edge} strokeWidth={6} fill="none" strokeLinecap="round" /> : null}
      <path d={v ? 'M 14 -10 Q 80 -32 150 -30' : 'M 14 -8 Q 76 -26 140 -24'} stroke={WHITE} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
    </g>
  );
};
/** both wings at roots (+-rx, ry); a = flap angle for the right wing (negative = up) */
const Wings: React.FC<{type: WingT; len: number; a: number; fold?: number; rx: number; ry: number}> = ({type, len, a, fold = 0, rx, ry}) => (
  <g>
    <g transform={`translate(${-rx} ${ry}) scale(-1 1) rotate(${a.toFixed(2)})`}><Wing type={type} len={len} fold={fold} /></g>
    <g transform={`translate(${rx} ${ry}) rotate(${a.toFixed(2)})`}><Wing type={type} len={len} fold={fold} /></g>
  </g>
);

// ---------- the guy: front view, hip at (x, y), wings on his back ----------
type GS = {x: number; y: number; rot: number; wing: WingT; fa: number; fold: number; hA: P2; hB: P2; fA: P2; fB: P2; mood: Mood; look: P2;
  hyp: number; zz: number; sq: number};
const WLEN: Record<WingT, number> = {duck: 0.92, goose: 1.04, vult: 1.16};
const Flyer: React.FC<{t: number; g: GS}> = ({t, g}) => {
  const SA: P2 = [-38, -90], SB: P2 = [38, -90];
  const legs = [g.fA, g.fB].map((f, i) => ({S: [i ? 19 : -19, 4] as P2, H: f, sd: i ? -1 : 1}));
  const sdA = g.hA[1] > -90 ? 1 : -1, sdB = g.hB[1] > -90 ? -1 : 1;
  return (
    <W><g transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) translate(0 -70) rotate(${g.rot.toFixed(2)}) translate(0 70) scale(${(1 + 0.12 * g.sq).toFixed(3)} ${(1 - 0.12 * g.sq).toFixed(3)})`}>
      <Wings type={g.wing} len={WLEN[g.wing]} a={g.fa} fold={g.fold} rx={26} ry={-84} />
      {legs.map((l, i) => <Limb key={'l' + i} S={l.S} H={l.H} L={40} sd={l.sd} w={30} hand={false} />)}
      {legs.map((l, i) => <ellipse key={'f' + i} cx={l.H[0] + (i ? 3 : -3)} cy={l.H[1] + 6} rx={15} ry={12} fill={WHITE} stroke={INK} strokeWidth={6} />)}
      <path d={torsoD(47, -112, 13)} fill={WHITE} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <Limb S={SA} H={g.hA} L={77} sd={sdA} />
      <Limb S={SB} H={g.hB} L={77} sd={sdB} />
      <g transform="translate(0 -165)">
        <circle r={HEAD_R + 1} fill="url(#fFace)" stroke={INK} strokeWidth={6.5} />
        {g.hyp > 0.01 ? <circle r={HEAD_R - 2} fill="#6F93E6" opacity={0.34 * g.hyp} /> : null}
        <Face t={t} m={g.mood} look={g.look} hyp={g.hyp} />
      </g>
    </g>
    {g.zz > 0.01 ? [0, 1, 2].map((i) => {
      const u = ((t * 0.9 + i / 3) % 1), r = (g.rot * Math.PI) / 180;
      const hx0 = g.x + 95 * Math.sin(r), hy0 = g.y - 70 - 95 * Math.cos(r);
      return <text key={i} x={hx0 + 70 + 40 * u} y={hy0 - 40 - 110 * u} fontFamily={FONT} fontWeight={900} fontSize={36 + 18 * u} fill="#fff" stroke={INK} strokeWidth={6}
        style={{paintOrder: 'stroke'}} opacity={g.zz * Math.sin(Math.PI * u)}>z</text>;
    }) : null}</W>
  );
};

// ---------- the birds (front view, same wings), origin = body centre ----------
type BMood = 'smug' | 'wide' | 'calm' | 'cross' | 'happy';
const BEye: React.FC<{x: number; y: number; r: number; m: BMood; look: P2; lid: string; iris?: string}> = ({x, y, r, m, look, lid, iris}) => {
  if (m === 'happy') return <path d={`M ${x - r} ${y + 2} Q ${x} ${y - r} ${x + r} ${y + 2}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  if (m === 'cross') return <path d={`M ${x - r * 0.8} ${y - r * 0.8} L ${x + r * 0.8} ${y + r * 0.8} M ${x + r * 0.8} ${y - r * 0.8} L ${x - r * 0.8} ${y + r * 0.8}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />;
  const big = m === 'wide' ? 1.3 : 1, rr = r * big;
  const h = m === 'smug' ? 0.5 : m === 'calm' ? 0.36 : 0;
  return (
    <g>
      <circle cx={x} cy={y} r={rr} fill={iris ?? '#FFFFFF'} stroke={INK} strokeWidth={4} />
      <circle cx={x + look[0] * rr * 0.35} cy={y + look[1] * rr * 0.35 + h * rr * 0.4} r={rr * 0.48} fill={INK} />
      <circle cx={x + look[0] * rr * 0.35 - rr * 0.18} cy={y + look[1] * rr * 0.35 - rr * 0.2 + h * rr * 0.4} r={rr * 0.16} fill="#fff" />
      {h ? <path d={lidPath(x, y, rr + 0.5, rr + 0.5, h)} fill={lid} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
    </g>
  );
};
type BS = {x: number; y: number; s: number; fa: number; m: BMood; look: P2; rot?: number; sqx?: number; sqy?: number; band?: number};
const Duck: React.FC<{b: BS}> = ({b}) => (
  <W><g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.rot ?? 0).toFixed(1)}) scale(${b.s})`}>
    <Wings type="duck" len={0.6} a={b.fa} rx={22} ry={-14} />
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 14} 50 l ${sd * -10} 22 l ${sd * 12} -4 l ${sd * 10} 6 Z`} fill="#F28B2C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
    <ellipse cx={0} cy={10} rx={44} ry={50} fill="#D3CEC4" stroke={INK} strokeWidth={6} />
    <path d="M -38 -10 Q 0 -44 38 -10 Q 30 20 0 22 Q -30 20 -38 -10 Z" fill="#8A5236" />
    <ellipse cx={0} cy={-38} rx={25} ry={7} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
    <circle cx={0} cy={-70} r={33} fill="#2F8C5A" stroke={INK} strokeWidth={6} />
    <path d="M -18 -88 Q -6 -98 8 -94" stroke="#7BD3A0" strokeWidth={6} fill="none" strokeLinecap="round" />
    <BEye x={-13} y={-78} r={8.5} m={b.m} look={b.look} lid="#2F8C5A" />
    <BEye x={13} y={-78} r={8.5} m={b.m} look={b.look} lid="#2F8C5A" />
    <path d="M -24 -60 Q -26 -46 0 -45 Q 26 -46 24 -60 Q 12 -66 0 -65 Q -12 -66 -24 -60 Z" fill="#F2C230" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <circle cx={-6} cy={-58} r={2} fill={INK} /><circle cx={6} cy={-58} r={2} fill={INK} />
    {b.m === 'smug' ? <path d="M -8 -50 Q 4 -46 14 -52" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
  </g></W>
);
const Goose: React.FC<{b: BS}> = ({b}) => (
  <W><g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.rot ?? 0).toFixed(1)}) scale(${b.s})`}>
    <Wings type="goose" len={0.86} a={b.fa} rx={26} ry={-10} />
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 16} 56 l ${sd * -10} 24 l ${sd * 12} -4 l ${sd * 10} 6 Z`} fill="#F2A23A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
    <ellipse cx={0} cy={12} rx={50} ry={54} fill="#D8DBE0" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-34 + i * 6} ${14 + i * 14} q 17 9 34 0 q 17 9 34 0`} stroke="#AEB4BE" strokeWidth={4} fill="none" strokeLinecap="round" />)}
    <path d="M -14 -36 Q -16 -76 -10 -104 L 10 -104 Q 16 -76 14 -36 Z" fill="#6F737B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -9 -42 Q -11 -74 -6 -98 M 9 -42 Q 11 -74 6 -98" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-120} rx={30} ry={29} fill="#FFFFFF" stroke={INK} strokeWidth={5.5} />
    <path d="M -24 -138 Q 0 -150 24 -138" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -27 -128 Q 0 -140 27 -128" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <BEye x={-12} y={-122} r={7} m={b.m} look={b.look} lid="#FFFFFF" />
    <BEye x={12} y={-122} r={7} m={b.m} look={b.look} lid="#FFFFFF" />
    <path d="M -12 -110 Q 0 -104 12 -110 Q 7 -90 0 -86 Q -7 -90 -12 -110 Z" fill="#F0B43A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -3 -89 Q 0 -86 3 -89" stroke={INK} strokeWidth={4} fill="none" />
  </g></W>
);
const Vulture: React.FC<{b: BS}> = ({b}) => (
  <W><g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.rot ?? 0).toFixed(1)}) scale(${b.s * (b.sqx ?? 1)} ${b.s * (b.sqy ?? 1)})`}>
    <Wings type="vult" len={1.02} a={b.fa} rx={30} ry={-18} />
    {[-1, 1].map((sd) => <g key={sd}><path d={`M ${sd * 18} 62 L ${sd * 20} 84`} stroke="#8F8A86" strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${sd * 20} 84 l ${sd * -9} 9 M ${sd * 20} 84 l 0 12 M ${sd * 20} 84 l ${sd * 9} 9`} stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>)}
    <ellipse cx={0} cy={14} rx={54} ry={62} fill="#5E4836" stroke={INK} strokeWidth={6} />
    {Array.from({length: 9}, (_, i) => { const r = Math.floor(i / 3), c = i % 3;
      return <path key={i} d={`M ${-30 + c * 22 + (r % 2) * 11} ${0 + r * 20} q 8 7 16 0`} stroke="#D9C6A5" strokeWidth={4} fill="none" strokeLinecap="round" />; })}
    {Array.from({length: 9}, (_, i) => { const a = Math.PI * (0.92 + 1.16 * i / 8);
      return <circle key={i} cx={Math.cos(a) * 34} cy={-36 + Math.sin(a) * 14 + 14} r={15} fill="#F4EFE4" stroke={INK} strokeWidth={4} />; })}
    <ellipse cx={0} cy={-34} rx={36} ry={14} fill="#F4EFE4" />
    <path d="M -10 -40 L -8 -66 L 8 -66 L 10 -40 Z" fill="#D9B4AA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={-84} rx={27} ry={25} fill="#C99D96" stroke={INK} strokeWidth={5} />
    <path d="M -16 -100 q 6 -4 12 0 M 4 -104 q 6 -4 12 0" stroke="#A97F79" strokeWidth={3} fill="none" strokeLinecap="round" />
    <BEye x={-12} y={-88} r={7} m={b.m} look={b.look} lid="#C99D96" iris="#F3C04A" />
    <BEye x={12} y={-88} r={7} m={b.m} look={b.look} lid="#C99D96" iris="#F3C04A" />
    <path d={b.m === 'cross' ? 'M -20 -100 L -4 -96 M 20 -100 L 4 -96' : 'M -22 -100 L -4 -94 M 22 -100 L 4 -94'} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path d="M -11 -80 L 11 -80 Q 14 -66 8 -58 Q 3 -50 0 -48 Q -3 -50 -8 -58 Q -14 -66 -11 -80 Z" fill="#EADBB0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -11 -80 L 11 -80 L 10 -73 L -10 -73 Z" fill="#5A4A3A" />
    {b.band ? <g transform={`translate(10 -104) rotate(-14) scale(${b.band})`}>
      {[-28, 28].map((a) => <g key={a} transform={`rotate(${a})`}><rect x={-22} y={-7} width={44} height={14} rx={6} fill="#F2C88F" stroke={INK} strokeWidth={3.5} /></g>)}
    </g> : null}
  </g></W>
);

// ---------- the jet (videos/speed), flying left ----------
const Jet: React.FC<{look: P2; wow: number}> = ({look, wow}) => {
  const eye = (ex: number, k: number) => (
    <g key={k}><ellipse cx={ex} cy={-26} rx={18} ry={20 + 4 * wow} fill="#fff" stroke={INK} strokeWidth={5} />
      <circle cx={ex + look[0] * 6} cy={-26 + look[1] * 8} r={7} fill={INK} /></g>
  );
  return (
    <g>
      {[0, 1].map((i) => <path key={i} d={`M ${-430} ${-8 + i * 26} h ${-620 - i * 160}`} stroke="#FFFFFF" strokeWidth={16 - i * 4} strokeLinecap="round" opacity={0.9} />)}
      <path d="M 40 -10 L -60 -10 L -190 -96 L -140 -96 Z" fill="#D9DEE8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -340 -30 L -420 -30 L -470 -70 L -430 -70 Z" fill="#D9DEE8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -300 -40 L -400 -40 L -470 -196 L -414 -196 Z" fill={JET_B} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -440 -28 Q -460 -10 -440 20 L 300 44 Q 420 44 452 6 Q 440 -40 340 -46 L -380 -46 Q -420 -44 -440 -28 Z" fill={JET_W} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -430 6 L 420 14" stroke={JET_B} strokeWidth={12} strokeLinecap="round" />
      {Array.from({length: 14}, (_, i) => <circle key={i} cx={-300 + i * 40} cy={-16} r={9} fill={GLASS} stroke={INK} strokeWidth={3.5} />)}
      {eye(352, 0)}{eye(396, 1)}
      <ellipse cx={414} cy={16} rx={wow ? 12 : 9} ry={wow ? 14 : 5} fill="#5A2328" stroke={INK} strokeWidth={4} />
      <path d="M 120 18 L 20 18 L -120 140 L -60 140 Z" fill="#E4E8F0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 20 60 Q 20 40 50 40 L 150 40 Q 170 50 170 64 Q 170 80 150 86 L 50 86 Q 20 86 20 60 Z" fill="#C3CAD6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={164} cy={63} rx={8} ry={20} fill="#5B6270" stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------- clouds and mountains ----------
const PUFF: [number, number, number][] = [[-0.62, 0.05, 0.36], [-0.3, -0.18, 0.46], [0.08, -0.3, 0.52], [0.44, -0.12, 0.42], [0.7, 0.08, 0.3], [0, 0.12, 0.42]];
const Cloud: React.FC<{x: number; y: number; w: number; seed?: number}> = ({x, y, w, seed = 1}) => {
  const p = PUFF.map(([a, b, r], i) => [x + w * (a + 0.06 * (rnd(seed + i) - 0.5)), y + w * b, w * r * (0.9 + 0.2 * rnd(seed * 3 + i))] as [number, number, number]);
  return <g>
    {p.map(([cx, cy, r], i) => <circle key={'o' + i} cx={cx} cy={cy} r={r + 7} fill={INK} />)}
    <rect x={x - w * 0.7} y={y + w * 0.02} width={w * 1.4} height={w * 0.26} rx={w * 0.13} fill={INK} />
    {p.map(([cx, cy, r], i) => <circle key={'f' + i} cx={cx} cy={cy} r={r} fill="#FFFFFF" />)}
    <rect x={x - w * 0.7 + 7} y={y + w * 0.02 + 7} width={w * 1.4 - 14} height={w * 0.26 - 14} rx={w * 0.1} fill="#FFFFFF" />
    <path d={`M ${x - w * 0.6} ${y + w * 0.2} Q ${x} ${y + w * 0.3} ${x + w * 0.6} ${y + w * 0.2}`} stroke="#DCE7F5" strokeWidth={w * 0.07} fill="none" strokeLinecap="round" />
  </g>;
};
const Wisp: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g>
    <path d={`M ${x - w / 2} ${y} Q ${x} ${y - w * 0.08} ${x + w / 2} ${y - w * 0.02}`} stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d={`M ${x - w / 2} ${y} Q ${x} ${y - w * 0.08} ${x + w / 2} ${y - w * 0.02}`} stroke="#FFFFFF" strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d={`M ${x - w * 0.3} ${y + 40} Q ${x + w * 0.1} ${y + 26} ${x + w * 0.42} ${y + 34}`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
    <path d={`M ${x - w * 0.3} ${y + 40} Q ${x + w * 0.1} ${y + 26} ${x + w * 0.42} ${y + 34}`} stroke="#FFFFFF" strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);
/** a mountain range: peaks [x, height, half-width], base at y = 0 (world units of the far layer); one merged silhouette */
const peakY = (pk: [number, number, number], x: number) => {
  const [px, h, hw] = pk, u = (x - px) / hw;
  if (Math.abs(u) >= 1) return 1e9;
  // a jagged cone: shoulders at 45-72 % height
  const pts: P2[] = [[-1, 0], [-0.45, -0.55], [-0.2, -0.72], [0, -1], [0.18, -0.78], [0.5, -0.5], [1, 0]];
  for (let i = 0; i < pts.length - 1; i++) if (u >= pts[i][0] && u <= pts[i + 1][0]) return h * lerp(pts[i][1], pts[i + 1][1], (u - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
  return 1e9;
};
const Range: React.FC<{peaks: [number, number, number][]; plume?: number}> = ({peaks, plume = -1}) => {
  const x0 = Math.min(...peaks.map((p) => p[0] - p[2])), x1 = Math.max(...peaks.map((p) => p[0] + p[2]));
  const xs: number[] = [];
  for (let x = x0; x <= x1; x += 24) xs.push(x);
  peaks.forEach(([px, , hw]) => [-0.45, -0.2, 0, 0.18, 0.5].forEach((u) => xs.push(px + u * hw)));
  xs.sort((a, b) => a - b);
  const ridge: P2[] = xs.map((x) => [x, Math.min(0, ...peaks.map((pk) => peakY(pk, x)))]);
  const D = 5000;
  const line = 'M ' + ridge.map(P).join(' L ');
  return (
    <g>
      <defs><linearGradient id={`rg${peaks.length}`} gradientUnits="userSpaceOnUse" x1={0} y1={-Math.max(...peaks.map((p) => p[1]))} x2={0} y2={1400}>
        <stop offset="0" stopColor={ROCK3} /><stop offset="0.55" stopColor={ROCK} /><stop offset="1" stopColor="#8495B4" /></linearGradient></defs>
      <path d={`${line} L ${x1} ${D} L ${x0} ${D} Z`} fill={`url(#rg${peaks.length})`} />
      {peaks.map(([px, h, hw], i) => <path key={'r' + i} d={`M ${px - hw * 0.3} ${-h * 0.42} l ${hw * 0.12} ${h * 0.16} M ${px + hw * 0.32} ${-h * 0.3} l ${-hw * 0.1} ${h * 0.18} M ${px - hw * 0.55} ${-h * 0.18} l ${hw * 0.14} ${h * 0.12}`}
        stroke="#6F81A3" strokeWidth={8} strokeLinecap="round" fill="none" />)}
      {peaks.map(([px, h, hw], i) => <path key={'s' + i} d={`M ${px} ${-h} L ${px + hw * 0.18} ${-h * 0.78} L ${px + hw * 0.5} ${-h * 0.5} L ${px + hw * 0.62} ${-h * 0.38} L ${px + hw * 0.1} ${-h * 0.3} L ${px + hw * 0.05} ${-h * 0.62} Z`}
        fill={ROCK2} opacity={0.7} />)}
      {peaks.map(([px, h, hw], i) => <path key={'c' + i} d={`M ${px - hw * 0.34} ${-h * 0.62} L ${px - hw * 0.2} ${-h * 0.72} L ${px} ${-h} L ${px + hw * 0.18} ${-h * 0.78} L ${px + hw * 0.3} ${-h * 0.66} ` +
        `L ${px + hw * 0.16} ${-h * 0.6} L ${px + hw * 0.06} ${-h * 0.68} L ${px - hw * 0.06} ${-h * 0.58} L ${px - hw * 0.18} ${-h * 0.66} Z`} fill={SNOW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />)}
      <path d={line} stroke={INK} strokeWidth={9} fill="none" strokeLinejoin="round" />
      {plume >= 0 ? (() => { const [px, h, hw] = peaks[plume]; return <g>
        <path d={`M ${px + 6} ${-h + 6} Q ${px + hw * 0.5} ${-h - 30} ${px + hw * 1.1} ${-h + 10}`} stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d={`M ${px + 6} ${-h + 6} Q ${px + hw * 0.5} ${-h - 30} ${px + hw * 1.1} ${-h + 10}`} stroke="#FFFFFF" strokeWidth={30} fill="none" strokeLinecap="round" />
      </g>; })() : null}
    </g>
  );
};
const ALPS_P: [number, number, number][] = [[-1900, 640, 520], [-1300, 860, 560], [-700, 700, 500], [-150, 1000, 600], [450, 760, 520], [1000, 920, 560], [1600, 680, 520], [2100, 800, 520]];
const HIMA_P: [number, number, number][] = [[-2300, 1500, 820], [-1500, 1900, 900], [-650, 1650, 820], [0, 2600, 1150], [800, 1800, 880], [1600, 2050, 900], [2400, 1600, 820]];

// ---------- altitude, camera ----------
const SC = 0.5;                                                  // world units per metre of altitude (z = 1000 layer)
const DT = 1 / 240;
const FALL_TAB = (() => {                                        // altitude while falling: speed ramps up, then the wake-up flap stops it
  const n = Math.ceil((DURATION + 1 - S_E) / DT), v: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = S_E + i * DT;
    v.push(t < WAKE ? eio(seg(t, S_E, S_E + 1.0)) : 1 - eout(seg(t, WAKE, WAKE + 0.4)));
  }
  const a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + (v[i - 1] + v[i]) / 2 * DT);
  const iStop = Math.round((WAKE + 0.4 - S_E) / DT), scale = (11300 - 5500) / a[iStop];
  return a.map((x, i) => (i <= iStop ? 11300 - x * scale : 5500 + 100 * clamp((S_E + i * DT - WAKE - 0.4) / (DURATION - WAKE - 0.4))));
})();
export const ALT = (t: number) => {
  if (t < T.alps) return 5600 + 800 * eout(t / T.alps);
  if (t < POOF1 + 0.05) return 6400 + 40 * seg(t, T.alps, POOF1 + 0.05);
  if (t < T.himalayas) return lerp(6440, 7290, eio(seg(t, POOF1 + 0.05, T.himalayas)));
  if (t < CL0) return 7290 + 30 * seg(t, T.himalayas, CL0);
  if (t < CL1) return lerp(7320, 11300, eio(seg(t, CL0, CL1)));
  if (t < S_E) return 11300;
  const f = clamp((t - S_E) / DT, 0, FALL_TAB.length - 2), i = Math.floor(f);
  return lerp(FALL_TAB[i], FALL_TAB[i + 1], f - i);
};
const gyB = (t: number) => -(ALT(t) - 6000) * SC;                 // his hip, no flapping bob
type Shot = {k: number; ax: number; ay: number};
const shotAt = (t: number): Shot => {
  if (t < POOF1) return {k: 1.75, ax: 420, ay: 1180};
  if (t < POOF2) return {k: 1.38, ax: 400, ay: 1100};
  if (t < S_D1) return {k: 1.2, ax: 330, ay: 1200 - 200 * Math.sin(Math.PI * seg(t, CL0, CL1 + 0.15))};
  if (t < S_D2) return {k: 1.4, ax: 300, ay: 1250};
  if (t < S_E) return {k: 3.35 + 0.1 * seg(t, S_D2, IR1), ax: 540, ay: 960 + 165 * (3.35 + 0.1 * seg(t, S_D2, IR1))};
  if (t < POMF) return {k: 1.25, ax: 330, ay: 1230};
  return {k: 1.75, ax: 420, ay: 1180};
};
const camOf = (t: number): Cam => {
  const s = shotAt(t), gy = gyB(t);
  return {x: -(s.ax - 540) / s.k, y: gy - (s.ay - 960) / s.k, z: 1000 - 1000 / s.k};
};
const kz = (z: number, cam: Cam) => 1000 / (z - cam.z);
const ZM = 4200, ZFC = 2600, ZMC = 1300;                         // mountains, far / mid clouds
// the Alps sit under him at frame 0 (tops at screen y ~1480); Everest's summit passes his eyes at EVER_T in the vulture shot
const ALPS_O: P2 = (() => { const c = camOf(0), k = kz(ZM, c); return [c.x + 40 / k, c.y + (1330 - 960) / k + 1000]; })();
const EVER_O: P2 = (() => {
  const c = camOf(EVER_T), k = kz(ZM, c), s = shotAt(EVER_T), head = gyB(EVER_T) - 165;
  return [c.x + (590 - 540) / k, c.y + (head - c.y) * s.k / k + 2600];
})();
// clouds: a deck under the duck's height, scattered clouds all the way up, thin wisps up high
const CLOUDS = (() => {
  const out: {z: number; x: number; y: number; w: number; seed: number; wisp?: boolean}[] = [];
  for (let i = 0; i < 8; i++) out.push({z: ZMC, x: -1050 + 320 * i + 60 * rnd(i), y: 790 + 60 * rnd(i + 9), w: 300 + 70 * rnd(i + 4), seed: i + 1});   // the deck, ~4,700 m
  for (let i = 0; i < 15; i++) out.push({z: ZFC, x: -1700 + 3400 * rnd(i * 1.7 + 3), y: 520 - i * 280 - 90 * rnd(i + 2), w: 130 + 90 * rnd(i * 2.1), seed: i + 20});
  for (let i = 0; i < 13; i++) out.push({z: ZMC, x: i % 2 ? 470 + 200 * rnd(i * 3.3) : -300 - 140 * rnd(i * 3.3), y: 260 - i * 280 - 90 * rnd(i + 5), w: 160 + 80 * rnd(i * 1.3), seed: i + 50});
  for (let i = 0; i < 6; i++) out.push({z: ZFC, x: -1400 + 2800 * rnd(i * 4.1 + 1), y: -2900 - 260 * i, w: 560 + 240 * rnd(i), seed: i + 90, wisp: true});
  return out;
})();
/** screen position of a peak top on the mountain layer */
const peakS = (o: P2, px: number, h: number, cam: Cam): P2 => { const k = kz(ZM, cam); return [540 + (o[0] + px - cam.x) * k, 960 + (o[1] - h - cam.y) * k]; };
const CloudLayer: React.FC<{cam: Cam; z: number}> = ({cam, z}) => {
  const k = kz(z, cam), y0 = cam.y - 1100 / k, y1 = cam.y + 1100 / k;
  return <W>{CLOUDS.filter((c) => c.z === z && c.y > y0 - c.w && c.y < y1 + c.w).map((c, i) =>
    c.wisp ? <Wisp key={i} x={c.x} y={c.y} w={c.w} /> : <Cloud key={i} x={c.x} y={c.y} w={c.w} seed={c.seed} />)}</W>;
};

// ---------- the story over time ----------
const wingAt = (t: number): WingT => (t < POOF1 ? 'duck' : t < POOF2 ? 'goose' : t < POOF3 ? 'vult' : 'duck');
/** flap: [frequency, mean angle, amplitude] */
const flapOf = (t: number): [number, number, number] => {
  if (t < POOF1 || t >= POOF3) return [2.6, -12, 32];
  if (t < POOF2) return [2.0, -10, 30];
  if (t < CL1 + 0.2) return [1.8, -22, 26];
  if (t < S_D1) return [0.9, -24, 14];
  if (t < S_E) return [0.7, -20, 10 * (1 - seg(t, S_D2, IR1))];
  return [4, -10, 36];                                             // the wake-up flapping (vulture wings)
};
const guyAt = (t: number): GS => {
  const [f, a0, a1] = flapOf(t);
  const ph = Math.sin(2 * Math.PI * f * t);
  let fa = a0 + a1 * ph, fold = 0, rot = 0, by = -7 * ph * clamp(a1 / 30);
  const th = (fa * 0.55 + 12) * Math.PI / 180;                     // he flaps his arms along
  let hA: P2 = [-38 - 118 * Math.cos(th), -90 + 118 * Math.sin(th)], hB: P2 = [38 + 118 * Math.cos(th), -90 + 118 * Math.sin(th)];
  let fA: P2 = [-24 + 4 * Math.sin(t * 5), 72], fB: P2 = [24 + 4 * Math.sin(t * 5 + 2), 70];
  let mood: Mood = 'joy', look: P2 = [0.5, -0.2], hyp = 0, zz = 0, sq = 0;
  if (t < POOF1) { mood = t < T.alps ? 'joy' : 'happy'; look = t < 1.2 ? [0.6, -0.2] : [0.3, 0.6]; }
  else if (t < POOF2) { mood = t < 4.0 ? 'grin' : 'joy'; look = [0.7, -0.3]; }
  else if (t < S_D1) {
    mood = t < CL1 ? 'pop' : t < BONK ? 'joy' : t < 7.45 ? 'oof' : 'happy';
    look = t < BONK - 0.25 ? [0, -0.8] : t < 8.2 ? [0.9, 0] : [0.4, 0.3];
    if (t > CL0 && t < CL1) { fA = [-20, 80]; fB = [20, 82]; }
  } else if (t < S_E) {
    // up there: the vulture breathes easy, he gasps; one hand on his chest
    mood = t < S_D2 ? 'gasp' : t < IR0 + 0.25 ? 'gasp' : 'sleepy';
    hyp = t < S_D2 ? 0.45 * seg(t, S_D1, S_D2) : 0.45 + 0.55 * seg(t, S_D2, IR1);
    look = t < S_D2 ? [0.8, 0] : [0, 0.2];
    hB = lp2(hB, [14, -66], 0.85);
  } else if (t < WAKE) {
    // blacked out, falling head first, limbs trailing up
    const u = eio(seg(t, S_E, S_E + 0.9));
    rot = lerp(0, 168, u) + 10 * Math.sin(1.7 * (t - S_E)) * u;
    const fl = Math.sin(t * 2 * Math.PI * 6);
    fa = lerp(-10, 74, u) + 6 * fl; fold = 0.3 * u; by = 0;
    hA = lp2(hA, [-92 - 6 * fl, 30], u); hB = lp2(hB, [92 + 6 * fl, 34], u);
    fA = lp2(fA, [-30, 76], u); fB = lp2(fB, [30, 78], u);
    mood = 'out'; hyp = lerp(1, 0.35, seg(t, S_E, WAKE)); zz = seg(t, S_E + 0.5, S_E + 0.9) * (1 - seg(t, WAKE - 0.2, WAKE)); look = [0, 0];
  } else {
    // awake: snaps upright, frantic flapping, then duck wings = frame 0
    const u = eout(seg(t, WAKE, WAKE + 0.28));
    rot = lerp(150, 0, u);
    if (t < POOF3) { mood = t < WAKE + 0.35 ? 'pop' : 'worry'; look = [0, -0.6]; hyp = 0.3 * (1 - u); }
    else { mood = t < 18.4 ? 'grin' : 'joy'; look = t < 18.5 ? [0.8, -0.1] : [0.6, -0.2]; }
    sq = t > WAKE && t < WAKE + 0.3 ? hit(t, WAKE, 0.6, 9) : 0;
  }
  return {x: 0, y: gyB(t) + by, rot, wing: wingAt(t), fa, fold, hA, hB, fA, fB, mood, look, hyp, zz, sq};
};
// co-stars: positions relative to his (bob-free) hip, in their own layers
const duckAt = (t: number): BS | null => {
  const ph = Math.sin(2 * Math.PI * 3.1 * t + 1.1), base: P2 = [300, -150];
  if (t < POOF1 + 0.7) {
    let [dx, dy] = base; let rot = 0;
    if (t > POOF1) { const u = seg(t, POOF1, POOF1 + 0.7); dx += 260 * u; dy += 700 * u * u; rot = 30 * u; }    // left behind
    return {x: dx, y: gyB(t) + dy - 8 * ph, s: 0.95, fa: -10 + 34 * ph, m: t > POOF1 ? 'wide' : 'smug', look: t < 1.4 ? [-0.8, 0.1] : [-0.5, 0.4], rot};
  }
  if (t >= DUCK_IN) {
    const u = eout(seg(t, DUCK_IN, DUCK_IN + 0.75));
    return {x: lerp(820, base[0], u), y: gyB(t) + lerp(-60, base[1], u) - 8 * ph, s: 0.95, fa: -10 + 34 * ph, m: 'smug', look: [-0.8, 0.1]};
  }
  return null;
};
const gooseAt = (t: number): BS | null => {
  if (t < POOF1 || t > CL1 + 0.3) return null;
  const ph = Math.sin(2 * Math.PI * 2.3 * t + 0.4), u = eout(seg(t, POOF1, POOF1 + 0.4));
  const alt = t < CL0 ? gyB(t) : gyB(CL0);                        // it stays at its height while he rockets up
  return {x: lerp(860, 420, u), y: alt - 200 - 9 * ph, s: 1.0, fa: -10 + 30 * ph, m: t > CL0 ? 'wide' : 'smug', look: t > CL0 ? [-0.3, -0.9] : [-0.8, 0]};
};
const V_X = 470, V_Y = -380;
const vultAt = (t: number): BS | null => {
  if (t < POOF2 || t >= S_D2) return null;
  const climb = t < CL1 + 0.2, f = climb ? 1.5 : 0.8;
  const ph = Math.sin(2 * Math.PI * f * t + 0.7);
  let x = lerp(820, V_X, eout(seg(t, POOF2, POOF2 + 0.4))), y = gyB(t) + V_Y - 9 * ph, rot = 0, sqx = 1, sqy = 1;
  let m: BMood = 'smug', look: P2 = [-0.8, 0.1], fa = -20 + (climb ? 26 : 12) * ph, band = 0;
  if (t >= BONK && t < VB1) {
    if (t < PEEL) { x = Math.min(V_X, jetNose(t) + 30); sqx = 0.55; sqy = 1.25; m = 'cross'; fa = 60; rot = -8; }   // pressed flat on the jet's nose
    else {
      const u = t - PEEL, back = eio(seg(t, 7.6, VB1));
      const fx = jetNose(PEEL) + 30 - 120 * Math.min(u, 0.6), fy = gyB(t) + V_Y + 380 * Math.min(u, 0.55) ** 2 * 3;
      x = lerp(fx, V_X, back); y = lerp(fy, gyB(t) + V_Y, back);
      rot = ((u * 540) % 360) * (1 - back); m = back > 0.5 ? 'calm' : 'cross'; fa = lerp(50 + 20 * Math.sin(u * 30), fa, back);
    }
  }
  if (t >= VB1 - 0.6) band = popIn(t, VB1 - 0.6, 0.3);
  if (t >= S_D1) { m = 'calm'; look = [-0.9, 0.2]; }
  return {x, y, s: 1.0, fa, m, look, rot, sqx, sqy, band};
};
const JS = 0.95, VJET = 1500;
const jetNose = (t: number) => V_X + VJET * (BONK - t);           // world x of the nose (flying left)
const jetY = () => gyB(CL1) + V_Y - 10;

// ---------- screen-space pieces ----------
const RUNGS = [{name: 'DUCK', v: 6400, ref: 'HIGHER THAN THE ALPS'}, {name: 'GOOSE', v: 7290, ref: 'OVER THE HIMALAYAS'}, {name: 'VULTURE', v: 11300, ref: 'AS HIGH AS A JET'}];
const Counter: React.FC<{t: number}> = ({t}) => {
  if (t >= S_D2 && t < S_E) return null;                           // hidden in the close-up
  const fall = t >= S_E && t < POOF3;
  const rung = t < POOF1 || t >= POOF3 ? 0 : t < POOF2 ? 1 : 2;
  const v = ALT(t);
  let sub = RUNGS[rung].ref, subOn = 1, red = false, head = `${rung + 1}. ${RUNGS[rung].name} WINGS`;
  if (rung === 0 && t < POOF1) subOn = popIn(t, T.higher, 0.3);
  if (rung === 0 && t >= POOF3) subOn = 0;
  if (rung === 1) subOn = popIn(t, T.himalayas, 0.3);
  if (rung === 2 && !fall) { if (t < T.eleven) { sub = t > EVER_T ? 'PAST EVEREST' : ''; subOn = t > EVER_T ? 1 : 0; } }
  if (fall) { head = 'BLACKED OUT'; sub = 'FALLING'; red = true; subOn = 1; }
  const landT = rung === 0 ? T.alps : rung === 1 ? T.himalayas : CL1;
  const bump = !fall && t >= landT && t < landT + 1 ? 1 + 0.12 * Math.exp(-6 * (t - landT)) : 1;
  const chips = fall || t >= POOF3 ? [] : RUNGS.slice(0, rung);
  const s = t >= S_E && t < S_E + 0.3 ? popIn(t, S_E, 0.3) : 1;
  return (
    <div style={{position: 'absolute', left: 56, top: 470, transform: `scale(${s})`, transformOrigin: '0 0', fontFamily: FONT, color: INK}}>
      <div style={{background: '#FFFDF6', border: `9px solid ${INK}`, borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '8px 26px 12px', minWidth: 330,
        transform: `rotate(-2deg) scale(${bump})`, transformOrigin: '20% 50%'}}>
        <div style={{fontWeight: 900, fontSize: 34, letterSpacing: -0.5, color: red ? RED : INK}}>{head}</div>
        <div style={{fontWeight: 900, fontSize: 92, lineHeight: 1, color: red ? RED : INK}}>{fmt(Math.round(v / 10) * 10)}<span style={{fontSize: 46}}> m</span></div>
        <div style={{fontWeight: 900, fontSize: 30, color: red ? RED : '#3E5E9A', opacity: subOn > 0.01 && sub ? 1 : 0, transform: `scale(${Math.max(0.01, subOn)})`, transformOrigin: '0 50%', minHeight: 36}}>{sub}</div>
      </div>
      {chips.map((c, i) => (
        <div key={i} style={{marginTop: 14, marginLeft: 12, display: 'table', background: '#F3EDE0', border: `6px solid ${INK}`, borderRadius: 18, padding: '2px 16px',
          fontWeight: 900, fontSize: 28, transform: `rotate(${i ? 1.5 : -1}deg)`, whiteSpace: 'nowrap'}}>{`${i + 1}. ${c.name} ${fmt(c.v)} m`}</div>
      ))}
    </div>
  );
};
/** vertical speed lines: dir +1 = the world rushes down (climbing), -1 = up (falling) */
const Streaks: React.FC<{t: number; s: number; dir: number}> = ({t, s, dir}) => s < 0.02 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    {Array.from({length: 14}, (_, i) => {
      const x = 40 + 1000 * rnd(i * 3.7 + 1), L = (160 + 200 * rnd(i * 1.9)) * s, sp = 2600 + 1200 * rnd(i);
      const y = ((((t * sp * dir + 1920 * rnd(i * 5.3)) % 2400) + 2400) % 2400) - 240;
      if (Math.abs(x - 540) < 140 && y > 500 && y < 1500) return null;
      return <g key={i}><line x1={x} y1={y} x2={x} y2={y + L} stroke={INK} strokeWidth={13} strokeLinecap="round" opacity={0.85} />
        <line x1={x} y1={y} x2={x} y2={y + L} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" /></g>;
    })}
  </svg>
);
/** the view closing to black around his face */
const Blackout: React.FC<{t: number}> = ({t}) => {
  if (t < IR0 || t >= S_E) return null;
  const u = seg(t, IR0, IR1), r = 1300 * (1 - Math.pow(u, 2.2));
  return <AbsoluteFill style={{background: r > 2 ? `radial-gradient(circle at 540px 950px, transparent ${Math.max(0, r - 90)}px, #0B0C14 ${r}px)` : '#0B0C14'}}>
    {t > IR1 - 0.08 ? <div style={{position: 'absolute', left: 540, top: 930, transform: `translate(-50%,-50%) rotate(-3deg) scale(${popIn(t, IR1 - 0.08, 0.3)})`,
      fontFamily: FONT, fontWeight: 900, fontSize: 132, color: '#fff', whiteSpace: 'nowrap', letterSpacing: -2}}>BLACK OUT</div> : null}
  </AbsoluteFill>;
};
const Stopwatch: React.FC<{t: number; s: number}> = ({t, s}) => s < 0.01 ? null : (
  <svg width={300} height={340} viewBox="-150 -180 300 340" style={{position: 'absolute', left: 790, top: 520, transform: `translate(-50%,-50%) rotate(8deg) scale(${s})`}}>
    <rect x={-22} y={-150} width={44} height={36} rx={8} fill="#E9E4D8" stroke={INK} strokeWidth={8} />
    <circle r={112} fill="#FFFDF6" stroke={INK} strokeWidth={11} />
    <path d={`M 0 0 L 0 -112 A 112 112 0 ${seg(t, S_D2, IR1) > 0.5 ? 1 : 0} 1 ${(112 * Math.sin(2 * Math.PI * seg(t, S_D2, IR1))).toFixed(1)} ${(-112 * Math.cos(2 * Math.PI * seg(t, S_D2, IR1))).toFixed(1)} Z`} fill={RED} opacity={0.85} />
    {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-96} x2={0} y2={-80} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-92} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${360 * seg(t, S_D2, IR1)})`} />
    <circle r={12} fill={INK} />
  </svg>
);
/** circle panel in screen space */
const Panel: React.FC<{id: string; cx: number; cy: number; R: number; s: number; bg: string; children: React.ReactNode}> = ({id, cx, cy, R, s, bg, children}) => s < 0.01 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <clipPath id={id}><circle r={R} /></clipPath>
      <circle r={R + 18} fill={INK} />
      <g clipPath={`url(#${id})`}><rect x={-R} y={-R} width={2 * R} height={2 * R} fill={bg} />{children}</g>
      <circle r={R + 3} fill="none" stroke="#FFFDF6" strokeWidth={8} />
    </g>
  </svg>
);
const O2Dot: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => s < 0.01 ? null : (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
    <circle r={31} fill={O2} stroke={INK} strokeWidth={6} />
    <text x={-2} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">O</text>
    <text x={13} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={17} fill="#fff">2</text>
  </g>
);
const PX = 760, PY = 1010, PR = 228;
const DOTS: P2[] = [[-82, -26], [0, -52], [82, -26], [-46, 40], [48, 42]];
const BreathPanel: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t, P1_IN, 0.35) * (1 - seg(t, P_FLIP1 - 0.12, P_FLIP1));
  if (s < 0.01) return null;
  const br = 1 + 0.05 * Math.sin((t - P1_IN) * 2 * Math.PI * 0.9);
  return <Panel id="pBreath" cx={PX} cy={PY} R={PR} s={s} bg="#DDEBFA">
    <g transform={`scale(${br})`}><Cloud x={0} y={8} w={300} seed={7} /></g>
    {DOTS.map(([x, y], i) => {
      const kill = i === 1 ? 0 : seg(t, T.fifth + 0.07 * (i > 1 ? i - 1 : i), T.fifth + 0.07 * (i > 1 ? i - 1 : i) + 0.16);
      const jig = 4 * Math.sin(t * 7 + i * 1.7);
      return <O2Dot key={i} x={x + jig + kill * x * 0.8} y={y + jig * 0.6 - kill * 60} s={popIn(t, P1_IN + 0.25 + 0.06 * i, 0.3) * (1 - kill)} />;
    })}
    <g transform={`translate(0 ${PR - 62})`}>
      <rect x={-96} y={-30} width={192} height={60} rx={20} fill="#fff" stroke={INK} strokeWidth={6} />
      <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={INK}>{t < T.fifth ? 'GROUND' : '11 KM UP'}</text>
    </g>
  </Panel>;
};
const CELLS: P2[] = [[-100, 44], [8, -56], [104, 46]];
const RBC: React.FC<{x: number; y: number; m: 'happy' | 'sleepy'; reach: number; hand: P2}> = ({x, y, m, reach, hand}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    {[-1, 1].map((sd) => {
      const H: P2 = lp2([sd * 52, 6], [hand[0] - x + sd * 12, hand[1] - y], reach);
      return <g key={sd}><path d={`M ${sd * 34} 4 Q ${(sd * 34 + H[0]) / 2} ${H[1] - 18} ${H[0].toFixed(1)} ${H[1].toFixed(1)}`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d={`M ${sd * 34} 4 Q ${(sd * 34 + H[0]) / 2} ${H[1] - 18} ${H[0].toFixed(1)} ${H[1].toFixed(1)}`} stroke={CELL} strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={H[0]} cy={H[1]} r={9} fill={CELL} stroke={INK} strokeWidth={4} /></g>;
    })}
    <ellipse rx={50} ry={42} fill={CELL} stroke={INK} strokeWidth={6} />
    <ellipse rx={28} ry={21} fill={CELL2} />
    {m === 'happy' ? <g><path d="M -16 -6 Q -10 -14 -4 -6 M 4 -6 Q 10 -14 16 -6" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      <path d="M -10 6 Q 0 16 10 6" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" /></g>
      : <g><path d="M -17 -6 h 12 M 5 -6 h 12" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /><ellipse cx={0} cy={10} rx={5} ry={6} fill="#5A2328" stroke={INK} strokeWidth={3} /></g>}
  </g>
);
const BloodPanel: React.FC<{t: number}> = ({t}) => {
  const s = (t < P_FLIP2 ? popIn(t, P_FLIP1, 0.3) * (1 - seg(t, P_FLIP2 - 0.1, P_FLIP2)) : popIn(t, P_FLIP2, 0.3)) * (1 - seg(t, P_OUT - 0.14, P_OUT));
  if (s < 0.01 || t < P_FLIP1) return null;
  const vul = t < P_FLIP2, t0 = vul ? P_FLIP1 : P_FLIP2;
  // four oxygen dots drift left -> right; the vulture's cells grab them, yours miss
  const dot = (i: number): P2 => {
    const u = (t - t0) * 0.42 + i * 0.19 - 0.12;
    return [lerp(-270, 270, ((u % 1) + 1) % 1), [-10, 70, -84, 20][i] + 12 * Math.sin(t * 4 + i)];
  };
  return <Panel id={vul ? 'pVul' : 'pYou'} cx={PX} cy={PY} R={PR} s={s} bg={vul ? '#FCE4E0' : '#F4E1DE'}>
    {Array.from({length: 7}, (_, i) => <circle key={i} cx={-200 + 70 * i} cy={-150 + 60 * (i % 3)} r={6} fill="#F2C3BC" />)}
    {CELLS.map(([x, y], i) => {
      const gT = T.grab - 0.06 + 0.07 * i;
      const target: P2 = [x + 56, y - 30];
      const grabbed = vul ? eout(seg(t, gT, gT + 0.16)) : 0;
      const reach = vul ? grabbed : Math.max(0, Math.sin(Math.PI * seg(t, T.cant - 0.35, T.cant + 0.1)));
      return <g key={i}><RBC x={x} y={y} m={vul && t > gT ? 'happy' : vul ? 'happy' : 'sleepy'} reach={reach} hand={target} />
        {vul ? <O2Dot x={lerp(dot(i)[0], target[0], grabbed)} y={lerp(dot(i)[1], target[1], grabbed)} s={0.8} /> : null}</g>;
    })}
    {vul ? <O2Dot x={dot(3)[0]} y={dot(3)[1]} s={0.8} /> : [0, 1, 2, 3].map((i) => <O2Dot key={i} x={dot(i)[0]} y={dot(i)[1]} s={0.8} />)}
  </Panel>;
};
/** a cloud wipe: puffs rush up over the frame and clear (he falls through a cloud) */
const CloudWipe: React.FC<{t: number}> = ({t}) => {
  if (t < POMF - 0.26 || t > POMF + 0.3) return null;
  const y = lerp(2700, -900, seg(t, POMF - 0.26, POMF + 0.3));
  return <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <g transform={`translate(540 ${y.toFixed(1)})`}>
      {[[-420, -700, 330], [-60, -820, 380], [330, -700, 340], [-460, -260, 360], [0, -300, 420], [440, -240, 360], [-400, 200, 380], [80, 160, 420], [450, 240, 340],
        [-380, 620, 330], [60, 640, 380], [420, 640, 320]].map(([x, yy, r], i) => <circle key={'o' + i} cx={x} cy={yy} r={r + 8} fill={INK} />)}
      <rect x={-560} y={-760} width={1120} height={1500} fill="#fff" />
      {[[-420, -700, 330], [-60, -820, 380], [330, -700, 340], [-460, -260, 360], [0, -300, 420], [440, -240, 360], [-400, 200, 380], [80, 160, 420], [450, 240, 340],
        [-380, 620, 330], [60, 640, 380], [420, 640, 320]].map(([x, yy, r], i) => <circle key={'f' + i} cx={x} cy={yy} r={r} fill="#FFFFFF" />)}
      {[[-300, -420], [180, -120], [-220, 260], [260, 520], [-60, 760]].map(([x, yy], i) => <path key={'sh' + i} d={`M ${x - 190} ${yy} Q ${x} ${yy + 70} ${x + 190} ${yy}`}
        stroke="#DCE7F5" strokeWidth={34} fill="none" strokeLinecap="round" />)}
    </g>
  </svg>;
};

// ---------- the scene ----------
/** thumb: no stickers; camK / thumbV / thumbJ: thumbnail framing, the vulture's spot and a far jet (world x, y relative to his hip) */
export const FlyScene: React.FC<{t: number; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbV?: [number, number, number]; thumbJ?: [number, number, number]}> =
  ({t, thumb, camK, thumbV, thumbJ}) => {
  const cam: Cam = camK ? {x: camK.x, y: gyB(t) + camK.y, z: 1000 - 1000 / camK.k} : camOf(t);
  const g = guyAt(t), duck = duckAt(t), goose = gooseAt(t), v0 = vultAt(t);
  const vult = v0 && thumbV ? {...v0, x: thumbV[0], y: gyB(t) + thumbV[1], fa: thumbV[2]} : v0;
  const shotB = t >= POOF1 && t < POOF2;
  const himal = t >= POOF1 && t < POMF, alps = !himal;
  const k1 = shotAt(t).k;
  const headY = g.y - 165;
  // sky gets darker blue with height
  const sky = clamp((ALT(t) - 6600) / 4700) * 0.34;
  const jetOn = t > JET_IN && t < 8.3;
  const jx = jetNose(t), feathers = t > BONK && t < BONK + 2.6;
  const st = {
    quack: pulse(t, 0.99, 0.45), poof1: pulse(t, POOF1, 0.25), honk: pulse(t, 5.38, 0.32), poof2: pulse(t, POOF2, 0.25),
    whoosh: pulse(t, CL0 + 0.05, 0.5), bonk: popIn(t, BONK, 0.22) * (1 - seg(t, 7.5, 7.7)), up: popIn(t, T.up, 0.3) * (1 - seg(t, S_D1 - 0.12, S_D1)),
    gasp: popIn(t, 9.72, 0.25) * (1 - seg(t, S_D2 - 0.1, S_D2)), pomf: pulse(t, POMF - 0.05, 0.22), gasp2: pulse(t, WAKE + 0.02, 0.38), poof3: pulse(t, POOF3, 0.25),
    quack2: pulse(t, 19.05, 0.3),
  };
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="fFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Sky />
      {sky > 0.005 ? <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(38,66,150,${sky}) 0%, rgba(60,96,180,${sky * 0.55}) 60%, rgba(80,120,200,${sky * 0.25}) 100%)`}} /> : null}
      <Layer cam={cam} z={ZM}><W>
        {alps ? <g transform={`translate(${ALPS_O[0].toFixed(1)} ${ALPS_O[1].toFixed(1)})`}><Range peaks={ALPS_P} /></g> : null}
        {himal ? <g transform={`translate(${EVER_O[0].toFixed(1)} ${EVER_O[1].toFixed(1)})`}><Range peaks={HIMA_P} plume={3} /></g> : null}
      </W></Layer>
      <Layer cam={cam} z={ZFC}><CloudLayer cam={cam} z={ZFC} /></Layer>
      {shotB ? <Layer cam={cam} z={1750}>
        {[[-260, -380], [-120, -300], [20, -220], [-400, -300]].map(([dx, dy], i) => {
          const ph = Math.sin(2 * Math.PI * 2.3 * t + i * 1.3);
          const alt = t < CL0 ? gyB(t) : gyB(CL0);
          return <Goose key={i} b={{x: 520 + dx + 30 * (t - POOF1), y: alt + dy - 7 * ph, s: 0.42, fa: -10 + 30 * ph, m: 'calm', look: [-0.8, 0]}} />;
        })}
      </Layer> : null}
      {thumbJ ? <Layer cam={cam} z={2000}><W><g transform={`translate(${(thumbJ[0] + 452 * thumbJ[2]).toFixed(1)} ${(gyB(t) + thumbJ[1]).toFixed(1)}) scale(${-thumbJ[2]} ${thumbJ[2]})`}>
        <Jet look={[0.7, 0.5]} wow={1} /></g></W></Layer> : null}
      <Layer cam={cam} z={ZMC}><CloudLayer cam={cam} z={ZMC} /></Layer>
      {vult || jetOn ? <Layer cam={cam} z={1150}>
        {vult && !(t >= BONK && t < PEEL) ? <Vulture b={vult} /> : null}
        {jetOn ? <W><g transform={`translate(${(jx + 452 * JS).toFixed(1)} ${jetY().toFixed(1)}) scale(${-JS} ${JS})`}><Jet look={t < BONK ? [-0.3, 0.2] : [0.6, 0.4]} wow={t > BONK - 0.1 ? 1 : 0} /></g></W> : null}
        {vult && t >= BONK && t < PEEL ? <Vulture b={vult} /> : null}
        {vult && t > BONK && t < 8.0 ? [0, 1, 2].map((i) => {
          const a = t * 7 + (i * 2 * Math.PI) / 3;
          return <Star key={'st' + i} x={vult.x + Math.cos(a) * 70} y={vult.y - 150 + Math.sin(a) * 14} s={0.46} rot={t * 200} />;
        }) : null}
        {feathers ? <W>{Array.from({length: 8}, (_, i) => {
          const u = t - BONK, x = V_X + 40 + (rnd(i * 2.3) - 0.5) * 500 * Math.min(u, 0.5) * 2 + 30 * Math.sin(u * 3 + i), y = jetY() - 40 + (rnd(i * 4.1) - 0.7) * 300 * Math.min(u, 0.3) * 3 + 120 * u;
          return <ellipse key={i} cx={x} cy={y} rx={30} ry={9} transform={`rotate(${40 * Math.sin(u * 4 + i) + i * 30} ${x} ${y})`} fill={i % 2 ? '#5E4836' : '#D9C6A5'} stroke={INK} strokeWidth={4}
            opacity={1 - seg(u, 2.2, 2.6)} />;
        })}</W> : null}
      </Layer> : null}
      {duck || goose ? <Layer cam={cam} z={1100}>
        {duck ? <Duck b={duck} /> : null}
        {goose ? <Goose b={goose} /> : null}
      </Layer> : null}
      <Layer cam={cam} z={1000}>
        <Flyer t={t} g={g} />
        <Poof t={t} at={POOF1} x={0} y={gyB(POOF1) - 80} s={1.3} />
        <Poof t={t} at={POOF2} x={0} y={gyB(POOF2) - 80} s={1.4} />
        <Poof t={t} at={POOF3} x={0} y={gyB(t) - 80} s={1.3} />
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000} paper={false}>
        <Txt x={200} y={gyB(t) - 330} s={st.quack} text="QUACK" size={52} rot={8} fill={GOLD} />
        <Txt x={190} y={gyB(t) - 330} s={st.poof1} text="POOF" size={52} rot={8} fill="#FFFFFF" />
        <Txt x={330} y={gyB(t) - 380} s={st.honk} text="HONK" size={54} rot={-8} fill={GOLD} />
        <Txt x={150} y={gyB(t) - 300} s={st.poof2} text="POOF" size={52} rot={-8} fill="#FFFFFF" />
        <Txt x={230} y={gyB(t) + 40} s={st.whoosh} text="WHOOSH" size={58} rot={-6} fill="#FFFFFF" />
        <Txt x={V_X - 40} y={gyB(t) + V_Y - 250} s={st.bonk} text="BONK" size={96} rot={-6} fill={RED} />
        <Txt x={300} y={gyB(t) - 470} s={st.up} text="11 KM UP" size={70} rot={-4} fill={GOLD} />
        <Txt x={150} y={headY - 40} s={st.gasp} text="GASP" size={40} rot={8} fill="#FFFFFF" />
        <Txt x={160} y={headY - 120} s={st.gasp2} text="GASP" size={54} rot={-8} fill={GOLD} />
        <Txt x={170} y={gyB(t) - 330} s={st.poof3} text="POOF" size={52} rot={-8} fill="#FFFFFF" />
        <Txt x={210} y={gyB(t) - 340} s={st.quack2} text="QUACK" size={52} rot={-8} fill={GOLD} />
      </Layer>}
      {thumb ? null : <>
        <Streaks t={t} s={t > CL0 && t < CL1 ? Math.sin(Math.PI * seg(t, CL0, CL1)) : 0} dir={1} />
        <Streaks t={t} s={t > S_E + 0.3 && t < POMF ? seg(t, S_E + 0.3, S_E + 1.2) * 0.8 : 0} dir={-1} />
        <Counter t={t} />
        <Card text="ALPS 4,800 M" top={peakS(ALPS_O, -150, 1000, cam)[1] + 90} left={peakS(ALPS_O, -150, 1000, cam)[0] + 30} size={40} s={popIn(t, T.higher + 0.05, 0.3) * (1 - seg(t, POOF1 - 0.12, POOF1))} rot={2} />
        <Card text="EVEREST 8,849 M" top={peakS(EVER_O, 0, 2600, cam)[1] + 110} left={peakS(EVER_O, 0, 2600, cam)[0] + 40} size={42} s={popIn(t, EVER_T - 0.12, 0.25) * (1 - seg(t, 6.85, 7.05))} rot={-3} />
        <Stopwatch t={t} s={t >= S_D2 && t < IR1 ? popIn(t, S_D2 + 0.15, 0.3) : 0} />
        <Blackout t={t} />
        <Card text="UNDER 1 MIN" top={720} left={790} size={50} color={GOLD} s={t >= S_D2 && t < IR1 ? popIn(t, T.under, 0.3) * (1 - seg(t, IR1 - 0.1, IR1 - 0.02)) : 0} rot={6} />
        <BreathPanel t={t} />
        <BloodPanel t={t} />
        <Card text="EACH BREATH" top={PY - PR - 34} left={PX} size={44} s={popIn(t, T.each, 0.3) * (1 - seg(t, P_FLIP1 - 0.12, P_FLIP1))} rot={-3} />
        <Card text="1/5" top={PY + PR + 40} left={PX} size={64} color={GOLD} s={popIn(t, T.fifth + 0.05, 0.3) * (1 - seg(t, P_FLIP1 - 0.12, P_FLIP1))} rot={4} />
        <Card text="VULTURE BLOOD" top={PY - PR - 34} left={PX} size={42} color="#fff" s={popIn(t, P_FLIP1 + 0.06, 0.3) * (1 - seg(t, P_FLIP2 - 0.1, P_FLIP2))} rot={-3} />
        <Card text="GRAB" top={PY + PR + 40} left={PX} size={60} color={GOLD} s={popIn(t, T.grab + 0.06, 0.25) * (1 - seg(t, P_FLIP2 - 0.1, P_FLIP2))} rot={4} />
        <Card text="YOUR BLOOD" top={PY - PR - 34} left={PX} size={42} color="#fff" s={popIn(t, P_FLIP2 + 0.04, 0.3) * (1 - seg(t, P_OUT - 0.14, P_OUT))} rot={3} />
        <Card text="CAN'T" top={PY + PR + 40} left={PX} size={64} color={RED} fg="#fff" s={popIn(t, T.cant + 0.02, 0.25) * (1 - seg(t, P_OUT - 0.14, P_OUT))} rot={-4} />
        <CloudWipe t={t} />
        <div style={{position: 'absolute', left: 540, top: 600, transform: `translate(-50%,-50%) rotate(-5deg) scale(${st.pomf})`, fontFamily: FONT, fontWeight: 900, fontSize: 110,
          color: '#fff', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', display: st.pomf > 0.01 ? 'block' : 'none'}}>POMF</div>
        <CommentBubble t={t} text="what if you could fly as high as a vulture??" handle="@cloud_doodler" likes="3.1K" y={272} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so - 0.02} until={PUSH - 0.4} text="How high would you fly?" />
      </>}
    </AbsoluteFill>
  );
};

export const flyCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, (i + 1) / n), db: i === n - 1 ? -24 : db}));
  const flaps = (a: number, b: number, f: number, db: number): Cue[] => {
    const out: Cue[] = [];
    for (let k = Math.ceil(a * f - 0.25); k / f + 0.25 / f < b; k++) { const at = (k + 0.25) / f - 0.22 / f; if (at >= a && at > 0.05) out.push({f: 'flap.wav', at, db}); }
    return out;
  };
  const cues: Cue[] = [
    // frame 0: a hard wing flap + the tail of a whoosh, mostly gone before the first word (0.15 s)
    {f: 'flap.wav', at: 0, db: -8}, {f: 'whoosh.wav', at: 0, db: -22, from: 0.25, to: 0.55},
    {f: 'wind.wav', at: 0.3, db: -38, to: 3.5}, {f: 'wind.wav', at: 3.6, db: -37, to: 3.5}, {f: 'wind.wav', at: 7.0, db: -36, to: 3.4},
    ...flaps(0.3, POOF1, 2.6, -36), ...flaps(POOF1 + 0.2, POOF2, 2.0, -35), ...flaps(CL0, CL1, 1.8, -32),
    {f: 'quack.wav', at: 0.99, db: -20}, ...ticks(0.25, T.alps - 0.04, 9), {f: 'ding.mp3', at: T.alps, db: -27}, {f: 'pop.wav', at: T.higher + 0.05, db: -30},
    // goose wings: POOF, the goose, HONK
    {f: 'pop.wav', at: POOF1, db: -21}, {f: 'pfft.wav', at: POOF1 + 0.02, db: -28}, {f: 'whoosh.wav', at: POOF1 + 0.05, db: -34},
    ...ticks(POOF1 + 0.15, T.himalayas - 0.04, 7), {f: 'ding.mp3', at: T.himalayas, db: -27}, {f: 'goose.wav', at: 3.95, db: -27}, {f: 'goose.wav', at: 5.36, db: -18},
    // vulture wings: POOF, the rocket climb past Everest, the jet, BONK (the laugh in the gap after "jet,")
    {f: 'pop.wav', at: POOF2, db: -21}, {f: 'pfft.wav', at: POOF2 + 0.02, db: -28},
    {f: 'slide_up.wav', at: CL0 - 0.02, db: -32}, {f: 'whoosh.wav', at: CL0, db: -28}, {f: 'whisper_whoosh.wav', at: CL0 + 0.2, db: -34},
    ...ticks(CL0 + 0.05, CL1 - 0.04, 14, -32), {f: 'pop.wav', at: EVER_T - 0.1, db: -29}, {f: 'ding.mp3', at: CL1, db: -26},
    {f: 'jet.wav', at: JET_IN, db: -34}, {f: 'bonk.wav', at: BONK, db: -15}, {f: 'thud.wav', at: BONK, db: -24}, {f: 'squeak.wav', at: BONK + 0.06, db: -30},
    {f: 'crowd_laugh.wav', at: 7.18, db: -27, to: 0.55}, {f: 'slide_down.wav', at: PEEL + 0.02, db: -33}, {f: 'dizzy_birds.wav', at: PEEL + 0.1, db: -40, to: 0.9},
    {f: 'flap.wav', at: 7.7, db: -32}, {f: 'flap.wav', at: 8.0, db: -33}, {f: 'pop.wav', at: VB1 - 0.6, db: -31}, {f: 'pop.wav', at: T.up + 0.02, db: -28},
    // up there: he gasps; close-up, the stopwatch, the view closes, BLACK OUT
    {f: 'gasp.wav', at: 9.36, db: -27}, {f: 'heartbeat_fast.wav', at: S_D1 + 0.2, db: -27, to: 2.3, keys: [[S_D1 + 0.2, -30], [IR0, -26], [IR1, -30]]},
    {f: 'whoosh.wav', at: S_D2 - 0.03, db: -32}, {f: 'tick.wav', at: S_D2 + 0.2, db: -32}, {f: 'tick2.wav', at: S_D2 + 0.45, db: -32}, {f: 'tick.wav', at: S_D2 + 0.7, db: -32},
    {f: 'pop.wav', at: T.under + 0.02, db: -29},
    {f: 'whoosh_slow.wav', at: IR0 - 0.05, db: -35, from: 0.42}, {f: 'thud.wav', at: IR1 + 0.02, db: -20},
    // he drops: the whistle, the wind rushing
    {f: 'whistle.wav', at: S_E + 0.1, db: -29}, {f: 'wind.wav', at: S_E + 0.2, db: -33, keys: [[S_E + 0.2, -40], [S_E + 1.0, -32], [POMF, -32]], to: 3.6},
    {f: 'wind.wav', at: S_E + 3.6, db: -32, to: POMF - S_E - 3.6},
    // EACH BREATH: five oxygen dots, four pop away
    {f: 'zap.wav', at: P1_IN, db: -33}, {f: 'pop.wav', at: P1_IN + 0.06, db: -31},
    ...[0, 1, 2, 3].map((i): Cue => ({f: 'pop.wav', at: T.fifth + 0.07 * i + 0.04, db: -27})), {f: 'ding.mp3', at: T.fifth + 0.08, db: -29},
    ...ctaCues(T.cta).map((c) => ({...c, db: c.db - 8})),
    // VULTURE BLOOD grabs, YOUR BLOOD can't
    {f: 'page_flip.wav', at: P_FLIP1 - 0.4, db: -30}, ...[0, 1, 2].map((i): Cue => ({f: 'squelch.wav', at: T.grab - 0.02 + 0.07 * i, db: -30})), {f: 'correct.wav', at: T.grab + 0.12, db: -31},
    {f: 'page_flip.wav', at: P_FLIP2 - 0.4, db: -30}, {f: 'wrong.wav', at: T.cant + 0.02, db: -29},
    // through the cloud, awake, duck wings, the duck = frame 0
    {f: 'snowball.wav', at: POMF, db: -16}, {f: 'whoosh.wav', at: POMF - 0.2, db: -26}, {f: 'gasp.wav', at: WAKE - 0.02, db: -25},
    ...flaps(WAKE + 0.05, POOF3, 4, -30),
    {f: 'pop.wav', at: POOF3, db: -22}, {f: 'pfft.wav', at: POOF3 + 0.02, db: -26}, ...flaps(POOF3 + 0.2, PUSH, 2.6, -36),
    {f: 'whoosh.wav', at: DUCK_IN, db: -31}, {f: 'quack.wav', at: 19.05, db: -21},
    {f: 'whoosh.wav', at: PUSH - 0.05, db: -25},
  ];
  // every effect after frame 0 sits 3 dB lower than written above, so the voice stays clear
  return cues.map((c) => (c.at > 0.05 ? {...c, db: c.db - 3} : c));
};
/** the sound effects alone (no voice) - for checking the mix: render.mjs FlyFx work/fx.wav */
export const FlyFx: React.FC = () => <SoundLayer cues={flyCues()} />;

export const FlyVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<FlyScene t={0} />}>
        <FlyScene t={t} />
      </LoopOut>
      <Look />
      <SoundLayer voice="flyhigh/vo/tight.mp3" voiceAt={0.1} cues={flyCues()} />
    </AbsoluteFill>
  );
};
export const FlyWide: React.FC = () => <WideFit.Provider value={0.72}><FlyVideo /></WideFit.Provider>;
