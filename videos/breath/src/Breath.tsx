// "What if you could hold your breath like these animals?" - the sixth LADDER (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Rung 1 (frame 0): underwater in a river, he bounces along the riverbed beside a smug hippo, cheeks puffed, NO AIR 3:50 -> 5:00 MIN;
// the hippo dozes off, floats up for air in its sleep and sinks back down on top of him (SQUASH). Bubble wipe.
// Rung 2: the deep sea - he dives beside a huge sperm whale, 5 -> 90 MIN. Bubble wipe.
// Rung 3: a frozen pond - he lies in the mud beside a painted turtle under the ice; time-lapse above (snow piles up, a snowman),
// the counter turns into days, 150 DAYS = 5 MONTHS, 0 BREATHS. Cut: X-RAY: PAINTED TURTLE - ACID builds up in its body, the shell
// SOAKS IT UP; he pokes the shell: SQUISH, SOFT. Cut: him - NO SHELL (a dashed shell on his back, crossed out), his X-ray: the acid
// goes into his bones, SOFT BONES, his legs turn to noodles and he flops into the mud (laugh). Bubble wipe back to the hippo:
// thumbs up, they bounce on = the loop push into frame 0. Comment bubble opener, CTA, CommentAsk (no either/or ending).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd, camAt, Key,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Poof} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, Big, smoothD, mixC, GOLD, RED, XGuy, XBODY, XACID, wavyD, Hand, Tube, angOf, sub,
  lidPath} from './rig';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.2, the rest at 1.15; refined with scripts/refine_words.py).
// Last word ends 19.12 s; + 0.84 s for the loop push.
export const DURATION = 19.96;
export const T = {
  hold: 0.15, breath: 0.50, hippo: 0.92, last: 1.82, five: 2.06, minutes: 2.44, underwater: 2.81,
  like: 3.77, sperm: 3.93, whale: 4.19, hour: 4.80, half: 5.21,
  but: 6.10, painted: 6.33, turtle: 6.69, lasts: 7.08, five2: 7.63, months: 8.08, under: 8.48, ice: 8.70,
  without: 9.36, one: 9.58, breath2: 9.81,
  acid: 10.85, builds: 11.18, up: 11.36,
  its: 12.02, shell: 12.25, soaks: 12.45, up2: 12.73, goes: 13.07, soft: 13.39,
  you: 14.56, no: 14.80, shell2: 14.93,
  your: 15.68, bones: 15.84, go: 16.05, soft2: 16.14,
  so: 17.52, back: 18.18, hippo2: 18.49,
  cta: 13.95,
};
export const PUSH = DURATION - LOOP_DUR;
const W1 = 3.52, W2 = 5.86, W3 = 17.42;          // bubble wipes: river -> deep sea -> pond ... -> river
const CUT_D = 10.55, CUT_E = 14.30;               // hard cuts: the turtle close-up, him
const shotOf = (t: number) => (t < W1 ? 'A' : t < W2 ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < W3 ? 'E' : 'F');

// ---------- colours ----------
const RIVER = '#98CDBF', RIVER_FAR = '#82BBAD', BED = '#C9A97D', BED_DK = '#A88759', REED = '#74B266', REED_DK = '#52914A';
const DEEP0 = '#2F548A', DEEP1 = '#172649';
const SKY_W = '#E3ECF5', TREE_W = '#B8C6D6', ICE = '#CDEAF7', ICE_DK = '#9FCFE6', POND = '#6E9CB8', POND_DK = '#5A86A3';
const MUD = '#7B5F46', MUD_DK = '#5F4835', LEAF = '#C98445', LEAF2 = '#A8642E';
const HIP = '#A796BD', HIP_DK = '#8977A1', HIP_LT = '#C6B9D8', HIP_PINK = '#F3A8BC';
const WH = '#5E6676', WH_LT = '#7D8696', WH_DK = '#454D5C', JAW = '#ECE8F0';
const SHELL_T = '#43533C', SEAM_T = '#8A9B62', RIM_T = '#303B2C', SKIN_T = '#34412F', STRIPE_Y = '#F3D34A', STRIPE_R = '#DE563B', PLAS = '#F0C35A';

// ---------- small helpers ----------
const frac = (v: number) => v - Math.floor(v);
const fmtMS = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
/** height of a bounce (0 on the ground) for landings at t0 + n * per */
const bounceH = (t: number, t0: number, per: number) => Math.sin(Math.PI * frac((t - t0) / per));
const landedAt = (t: number, t0: number, per: number) => t0 + Math.floor((t - t0) / per) * per;   // the last landing time

// ====================================================================================================================
// sets
// ====================================================================================================================
const Weed: React.FC<{x: number; y: number; h: number; t: number; seed: number; col?: string; dk?: string}> = ({x, y, h, t, seed, col = REED, dk = REED_DK}) => {
  const sw = 14 * Math.sin(t * 1.5 + seed);
  return <g>{[0, 1].map((j) => {
    const dx = j ? 20 : -8, hh = h * (j ? 0.72 : 1), s = sw * (j ? 1.2 : 1);
    const d = `M ${x + dx} ${y + 4} C ${x + dx + s * 0.4 - 16} ${y - hh * 0.35} ${x + dx + s + 18} ${y - hh * 0.65} ${x + dx + s * 1.3} ${y - hh}`;
    return <g key={j}><path d={d} stroke={INK} strokeWidth={21} fill="none" strokeLinecap="round" /><path d={d} stroke={j ? dk : col} strokeWidth={10} fill="none" strokeLinecap="round" /></g>;
  })}</g>;
};
/** sun rays from the surface (non-paper layer) */
const Rays: React.FC<{t: number; op: number}> = ({t, op}) => (
  <W><g opacity={op}>{[-1100, -700, -300, 100, 500, 900, 1300].map((x, i) => {
    const sw = 30 * Math.sin(t * 0.7 + i);
    return <path key={i} d={`M ${x - 40} -1600 L ${x + 40} -1600 L ${x + 300 + sw} 600 L ${x + 110 + sw} 600 Z`} fill="#FFFFFF" />;
  })}</g></W>
);
/** floating specks; dir = drift direction (deep sea: everything streams up past the divers) */
const Specks: React.FC<{t: number; n: number; x0: number; x1: number; y0: number; y1: number; vx: number; vy: number; col?: string; seed?: number; r?: number}> =
  ({t, n, x0, x1, y0, y1, vx, vy, col = '#EAF8FF', seed = 1, r = 6}) => (
  <W><g>{Array.from({length: n}, (_, i) => {
    const w = x1 - x0, h = y1 - y0;
    const x = x0 + ((((rnd(i * 3.3 + seed) * w + t * vx * (0.7 + 0.6 * rnd(i * 1.3))) % w) + w) % w) + 14 * Math.sin(t * 1.2 + i);
    const y = y0 + ((((rnd(i * 9.7 + seed) * h + t * vy * (0.7 + 0.6 * rnd(i * 2.9))) % h) + h) % h);
    return <circle key={i} cx={x} cy={y} r={r * (0.5 + rnd(i * 1.7 + seed))} fill={col} fillOpacity={0.65} stroke={INK} strokeWidth={2.5} />;
  })}</g></W>
);

// ---------- river (rungs 1 and back) ----------
const RIVER_W = 2400;
const RiverFar: React.FC = () => (
  <W><g>
    {[[-1500, 300, 220], [-1050, 260, 160], [-650, 340, 250], [-200, 260, 170], [260, 320, 230], [700, 260, 160], [1150, 330, 240], [1600, 280, 190]].map(([x, w, h], i) => (
      <path key={i} d={`M ${x - w / 2} 500 Q ${x - w * 0.4} ${360 - h} ${x} ${340 - h} Q ${x + w * 0.45} ${360 - h} ${x + w / 2} 500 Z`} fill={RIVER_FAR} />))}
    <rect x={-6000} y={480} width={12000} height={2000} fill={RIVER_FAR} />
  </g></W>
);
const RiverBed: React.FC<{t: number; scroll: number}> = ({t, scroll}) => {
  const off = -(((scroll % 400) + 400) % 400);
  return (
    <W><g>
      <rect x={-3000} y={0} width={7000} height={2000} fill={BED} />
      <path d={`M -3000 0 ` + Array.from({length: 35}, (_, i) => `Q ${-3000 + i * 200 + 100} -16 ${-3000 + (i + 1) * 200} 0`).join(' ')} fill={BED} stroke={INK} strokeWidth={7} />
      {Array.from({length: 12}, (_, i) => {
        const x = -1400 + i * 260 + 40 * rnd(i) - off * 0, y = 40 + 50 * rnd(i * 3.1);
        return <ellipse key={'p' + i} cx={x} cy={y} rx={16 + 10 * rnd(i * 2)} ry={10 + 5 * rnd(i * 5)} fill={BED_DK} stroke={INK} strokeWidth={4} />;
      })}
      {[[-560, 190, 1], [-330, 140, 2], [430, 200, 3], [640, 150, 4], [-820, 160, 5], [880, 170, 6]].map(([x, h, sd]) => <Weed key={x} x={x} y={0} h={h} t={t} seed={sd} />)}
    </g></W>
  );
};
/** a small fish crossing the river */
const Fish: React.FC<{x: number; y: number; dir: number; t: number; col: string; s?: number}> = ({x, y, dir, t, col, s = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(dir * s).toFixed(3)} ${s})`}>
    <path d={`M -34 0 L -58 ${-16 + 6 * Math.sin(t * 14)} L -58 ${16 + 6 * Math.sin(t * 14)} Z`} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={40} ry={20} fill={col} stroke={INK} strokeWidth={5.5} />
    <circle cx={20} cy={-5} r={5} fill={INK} /><circle cx={19} cy={-7} r={1.6} fill="#fff" />
  </g>
);

// ---------- deep sea (rung 2) ----------
const DeepSet: React.FC<{t: number}> = ({t}) => (
  <W><g>
    {Array.from({length: 7}, (_, i) => {   // far fish silhouettes drifting by
      const x = -1200 + ((i * 520 + t * (40 + 20 * rnd(i))) % 2400), y = -700 + 260 * i;
      return <path key={i} d={`M ${x} ${y} q 40 -22 80 0 q -40 22 -80 0 Z M ${x} ${y} l -24 -14 l 0 28 Z`} fill="#0F1B38" opacity={0.35} />;
    })}
  </g></W>
);

// ---------- frozen pond (rung 3) ----------
const MUD_Y = 60, ICE_B = -440, ICE_T = -476;
const PondSky: React.FC = () => <W><rect x={-6000} y={-6000} width={12000} height={12000} fill={SKY_W} /></W>;
const FarTrees: React.FC = () => (
  <W><g>
    <path d="M -3000 -470 Q -2000 -560 -1000 -500 Q 0 -440 1000 -520 Q 2000 -580 3000 -480 L 3000 0 L -3000 0 Z" fill="#D4DFEA" />
    {[-1300, -980, -700, -380, 520, 820, 1150, 1450].map((x, i) => {
      const h = 420 + 140 * rnd(i * 2.3), y0 = -470;
      return <g key={i} stroke={TREE_W} strokeLinecap="round" fill="none">
        <path d={`M ${x} ${y0} L ${x + 6} ${y0 - h}`} strokeWidth={22} />
        <path d={`M ${x + 3} ${y0 - h * 0.45} L ${x - 70} ${y0 - h * 0.75} M ${x + 4} ${y0 - h * 0.6} L ${x + 80} ${y0 - h * 0.9} M ${x + 5} ${y0 - h * 0.78} L ${x - 50} ${y0 - h * 1.02}`} strokeWidth={12} />
      </g>;
    })}
  </g></W>
);
const PondWater: React.FC = () => (
  <W><g>
    <rect x={-4000} y={ICE_B - 10} width={8000} height={MUD_Y - ICE_B + 40} fill={POND} />
    <rect x={-4000} y={-120} width={8000} height={MUD_Y + 160} fill={POND_DK} opacity={0.55} />
  </g></W>
);
/** the ice sheet with snow on top; snow = extra snow depth (time-lapse), crackT = the ice creaks at that time */
const IceSheet: React.FC<{t: number; snow: number}> = ({t, snow}) => {
  const top = ICE_T - 14 - snow;
  return (
    <W><g>
      <path d={`M -4000 ${ICE_T} ` + Array.from({length: 40}, (_, i) => `Q ${-4000 + i * 200 + 100} ${top - 14 * rnd(i * 1.9)} ${-4000 + (i + 1) * 200} ${top}`).join(' ') + ` L 4000 ${ICE_T} Z`}
        fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-4000} y={ICE_T} width={8000} height={ICE_B - ICE_T} fill={ICE} stroke={INK} strokeWidth={6} />
      <path d={`M -4000 ${ICE_B} ` + Array.from({length: 80}, (_, i) => `Q ${-4000 + i * 100 + 50} ${ICE_B + 10 + 8 * rnd(i * 4.1)} ${-4000 + (i + 1) * 100} ${ICE_B}`).join(' ')} fill={ICE_DK} stroke={INK} strokeWidth={5} />
      {[-900, -520, -160, 230, 610, 980].map((x, i) => <path key={i} d={`M ${x} ${ICE_T + 8} l 60 22`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.9} />)}
      {[-640, 120, 760].map((x, i) => <path key={'c' + i} d={`M ${x} ${ICE_T + 4} l 18 12 l -10 10 l 22 8`} stroke="#7FB6D2" strokeWidth={3.5} fill="none" strokeLinecap="round" />)}
      {void t}
    </g></W>
  );
};
const MudBed: React.FC = () => (
  <W><g>
    <path d={`M -3000 ${MUD_Y} ` + Array.from({length: 30}, (_, i) => `Q ${-3000 + i * 200 + 100} ${MUD_Y - 18 - 8 * rnd(i * 2.2)} ${-3000 + (i + 1) * 200} ${MUD_Y}`).join(' ') + ` L 3000 2200 L -3000 2200 Z`}
      fill={MUD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 16}, (_, i) => {
      const x = -900 + i * 120 + 40 * rnd(i * 3.7), y = MUD_Y + 30 + 90 * rnd(i * 1.3), a = 360 * rnd(i * 6.1);
      return <ellipse key={i} cx={x} cy={y} rx={22} ry={10} fill={i % 2 ? LEAF : LEAF2} stroke={INK} strokeWidth={3.5} transform={`rotate(${a.toFixed(0)} ${x} ${y})`} />;
    })}
    {[-640, -420, 470, 690].map((x, i) => <path key={'r' + i} d={`M ${x} ${MUD_Y - 4} l ${-8 + 16 * rnd(i)} ${-120 - 60 * rnd(i * 2)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
    {[-640, -420, 470, 690].map((x, i) => <path key={'q' + i} d={`M ${x} ${MUD_Y - 4} l ${-8 + 16 * rnd(i)} ${-120 - 60 * rnd(i * 2)}`} stroke="#8C7350" strokeWidth={6} strokeLinecap="round" />)}
  </g></W>
);
/** a snowman that builds itself on the ice (b 0..1) */
const Snowman: React.FC<{x: number; y: number; b: number; t: number; k?: number}> = ({x, y, b, t, k = 1}) => {
  if (b < 0.01) return null;
  const part = (k: number) => eout(seg(b, k * 0.25, k * 0.25 + 0.3));
  const ball = (cy: number, r: number, k: number) => part(k) > 0.01 ? <circle cx={x} cy={y + cy} r={r * part(k)} fill="#FFFFFF" stroke={INK} strokeWidth={6} /> : null;
  const top = part(2);
  return (
    <W><g transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
      {ball(-58, 62, 0)}{ball(-160, 46, 1)}{ball(-240, 36, 2)}
      {top > 0.5 ? <g>
        <circle cx={x - 12} cy={y - 248} r={5} fill={INK} /><circle cx={x + 12} cy={y - 248} r={5} fill={INK} />
        <path d={`M ${x} ${y - 236} l 34 6 l -34 6 Z`} fill="#F28C38" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M ${x - 12} ${y - 222} Q ${x} ${y - 214} ${x + 12} ${y - 222}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M ${x - 40} ${y - 166} l -60 ${-30 + 6 * Math.sin(t * 3)} M ${x + 40} ${y - 166} l 60 -40`} stroke="#7A5232" strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${x - 30} ${y - 270} h 60 v -8 h -10 v -42 h -40 v 42 h -10 Z`} fill={INK} />
      </g> : null}
    </g></W>
  );
};

// ====================================================================================================================
// characters
// ====================================================================================================================
// ---------- hippo (front view, origin = ground point between its feet) ----------
type HM = 'smug' | 'sleep' | 'happy' | 'shock';
type HS = {x: number; y: number; s: number; mood: HM; sq: number; tuck: number; look: P2; rot: number};
const HEye: React.FC<{cx: number; cy: number; m: HM; look: P2}> = ({cx, cy, m, look}) => {
  if (m === 'sleep' || m === 'happy') return <path d={m === 'sleep' ? `M ${cx - 14} ${cy} Q ${cx} ${cy + 10} ${cx + 14} ${cy}` : `M ${cx - 14} ${cy + 4} Q ${cx} ${cy - 10} ${cx + 14} ${cy + 4}`}
    stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  const rx = m === 'shock' ? 15 : 13, ry = m === 'shock' ? 18 : 15, lid = m === 'smug' ? 0.46 : 0;
  const px = cx + look[0] * 5, py = cy + look[1] * 5 + lid * 6;
  return <g>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
    <circle cx={px} cy={py} r={m === 'shock' ? 5 : 6.5} fill={INK} /><circle cx={px - 1.5} cy={py - 2} r={2} fill="#fff" />
    {lid ? <path d={lidPath(cx, cy, rx + 0.5, ry + 0.5, lid)} fill={HIP_LT} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
  </g>;
};
const Hippo: React.FC<{t: number; h: HS}> = ({t, h}) => {
  const sx = 1 + 0.12 * h.sq, sy = 1 - 0.14 * h.sq;
  const footY = -36 * h.tuck;
  const leg = (x: number) => (
    <g key={x}>
      <path d={`M ${x - 44} -150 L ${x - 46} ${footY - 6} Q ${x} ${footY + 12} ${x + 46} ${footY - 6} L ${x + 44} -150 Z`} fill={HIP} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[-24, 0, 24].map((d) => <ellipse key={d} cx={x + d} cy={footY - 4} rx={9} ry={7} fill="#F4EEE4" stroke={INK} strokeWidth={3.5} />)}
    </g>
  );
  const brow = h.mood === 'smug' ? 'M -84 -414 L -40 -408 M 40 -420 Q 62 -430 86 -420' : h.mood === 'shock' ? 'M -84 -424 Q -60 -436 -36 -424 M 36 -424 Q 60 -436 84 -424' : '';
  const mouth = h.mood === 'smug' ? 'M -128 -168 Q -10 -140 112 -170 Q 126 -176 134 -190' : h.mood === 'happy' ? 'M -120 -172 Q 0 -128 120 -172'
    : h.mood === 'shock' ? '' : 'M -120 -164 Q 0 -150 120 -164';
  return (
    <W><g transform={`translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${h.rot.toFixed(2)}) scale(${(h.s * sx).toFixed(4)} ${(h.s * sy).toFixed(4)})`}>
      {leg(-98)}{leg(98)}
      <ellipse cx={0} cy={-222} rx={206} ry={150} fill={HIP} stroke={INK} strokeWidth={7.5} />
      <ellipse cx={0} cy={-150} rx={128} ry={56} fill={HIP_LT} opacity={0.5} />
      {/* ears */}
      {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 96} -398) rotate(${sd * 24})`}>
        <ellipse rx={20} ry={27} fill={HIP} stroke={INK} strokeWidth={6} /><ellipse rx={9} ry={15} fill={HIP_PINK} /></g>)}
      {/* upper head + eye bumps */}
      <ellipse cx={0} cy={-336} rx={114} ry={84} fill={HIP} stroke={INK} strokeWidth={7} />
      {[-1, 1].map((sd) => <circle key={'b' + sd} cx={sd * 58} cy={-388} r={32} fill={HIP} stroke={INK} strokeWidth={6.5} />)}
      <ellipse cx={0} cy={-340} rx={104} ry={74} fill={HIP} />
      {[-1, 1].map((sd) => <circle key={'c' + sd} cx={sd * 58} cy={-386} r={26} fill={HIP} />)}
      {/* muzzle */}
      <ellipse cx={0} cy={-226} rx={170} ry={110} fill={HIP} stroke={INK} strokeWidth={7.5} />
      <ellipse cx={0} cy={-200} rx={148} ry={76} fill={HIP_LT} opacity={0.45} />
      {[-1, 1].map((sd) => <ellipse key={'k' + sd} cx={sd * 120} cy={-212} rx={30} ry={18} fill={HIP_PINK} opacity={0.7} />)}
      {/* nostrils on top, shut tight under water */}
      {[-1, 1].map((sd) => <g key={'n' + sd}>
        <ellipse cx={sd * 48} cy={-302} rx={30} ry={19} fill={HIP} stroke={INK} strokeWidth={5.5} />
        <path d={`M ${sd * 48 - 12} -302 q 12 -5 24 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>)}
      {[[-70, -236], [-90, -220], [70, -236], [92, -222], [-52, -222], [54, -222]].map(([x, y], i) => <circle key={'w' + i} cx={x} cy={y} r={3.4} fill={HIP_DK} />)}
      {mouth ? <path d={mouth} stroke={INK} strokeWidth={6.5} fill="none" strokeLinecap="round" /> : <ellipse cx={0} cy={-168} rx={46} ry={30} fill="#5A2328" stroke={INK} strokeWidth={6} />}
      <HEye cx={-58} cy={-388} m={h.mood} look={h.look} /><HEye cx={58} cy={-388} m={h.mood} look={h.look} />
      {brow ? <path d={brow} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" /> : null}
      {void t}
    </g></W>
  );
};

// ---------- sperm whale (side view, facing right, origin mid-body) ----------
type WS = {x: number; y: number; s: number; rot: number; mood: 'smug' | 'happy' | 'sleep'; fluke: number; jaw: number};
const WHALE_BODY = smoothD([[96, -176], [300, -184], [430, -180], [492, -150], [508, -60], [500, 40], [474, 92], [420, 112], [260, 126], [80, 132],
  [-140, 116], [-330, 72], [-470, 28], [-530, 14], [-530, -14], [-470, -34], [-380, -66], [-330, -92], [-290, -82], [-250, -104], [-190, -96], [-140, -124], [-40, -150]]);
const WHALE_FLUKES = 'M -520 -10 C -560 -40 -600 -96 -640 -132 C -666 -126 -680 -110 -672 -94 C -640 -50 -620 -16 -596 0 C -620 16 -640 50 -672 94 C -680 110 -666 126 -640 132 C -600 96 -560 40 -520 10 Z';
const SpermWhale: React.FC<{t: number; S: WS}> = ({t, S}) => {
  const eye: P2 = [292, 52];
  return (
    <W><g transform={`translate(${S.x.toFixed(1)} ${S.y.toFixed(1)}) rotate(${S.rot.toFixed(2)}) scale(${S.s.toFixed(4)})`}>
      <g transform={`rotate(${(10 * S.fluke).toFixed(2)} -520 0)`}><path d={WHALE_FLUKES} fill={WH} stroke={INK} strokeWidth={8} strokeLinejoin="round" /></g>
      <path d={WHALE_BODY} fill={WH} stroke={INK} strokeWidth={8.5} strokeLinejoin="round" />
      {/* lighter top of the head + wrinkles */}
      <path d="M 120 -168 Q 300 -176 430 -170 Q 480 -150 492 -110 Q 380 -126 260 -128 Q 160 -128 110 -150 Z" fill={WH_LT} />
      {[-60, -130, -200, -270, -340].map((x, i) => <path key={i} d={`M ${x} ${-120 + i * 14} q 14 40 0 ${120 - i * 10} q -10 30 6 ${60 - i * 6}`} stroke={WH_DK} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {/* lower jaw (narrow, with teeth) under the head */}
      <g transform={`rotate(${(9 * S.jaw).toFixed(2)} 170 112)`}>
        <path d="M 170 108 Q 300 112 438 100 Q 450 104 446 114 Q 330 140 180 132 Z" fill={JAW} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({length: 9}, (_, i) => { const x = 200 + i * 26; return <path key={i} d={`M ${x - 7} 108 L ${x} ${96 - 2 * (i % 2)} L ${x + 7} 108 Z`} fill="#FFFFFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />; })}
      </g>
      <path d="M 170 108 Q 300 112 438 100" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* flipper */}
      <path d="M 210 120 Q 200 190 150 214 Q 140 190 160 130 Z" fill={WH_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* blowhole at the front of the head */}
      <path d="M 438 -182 q 10 -8 18 0 q 8 8 18 0" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* eye */}
      {S.mood === 'happy' || S.mood === 'sleep' ? <path d={`M ${eye[0] - 14} ${eye[1] + 2} Q ${eye[0]} ${eye[1] + (S.mood === 'sleep' ? 10 : -10)} ${eye[0] + 14} ${eye[1] + 2}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        : <g><ellipse cx={eye[0]} cy={eye[1]} rx={14} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
          <circle cx={eye[0] + 4} cy={eye[1] + 3} r={5.5} fill={INK} />
          <path d={lidPath(eye[0], eye[1], 14.5, 13.5, 0.48)} fill={WH} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>}
      <path d={`M ${eye[0] - 18} ${eye[1] - 22} L ${eye[0] + 16} ${eye[1] - 28}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M 446 86 Q 470 72 480 50" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {void t}
    </g></W>
  );
};
/** sperm whale clicks: arcs leaving the front of its head */
const Clicks: React.FC<{t: number; S: WS}> = ({t, S}) => (
  <W><g transform={`translate(${S.x.toFixed(1)} ${S.y.toFixed(1)}) rotate(${S.rot.toFixed(2)}) scale(${S.s.toFixed(4)})`}>
    {[0, 1, 2].map((i) => {
      const u = frac(t * 1.6 + i / 3), r = 60 + 260 * u;
      return <path key={i} d={`M ${520 + r * 0.3} ${-r * 0.6} Q ${520 + r} 0 ${520 + r * 0.3} ${r * 0.6}`} stroke="#BFE3FF" strokeWidth={10 * (1 - u)} fill="none" strokeLinecap="round" opacity={0.8 * (1 - u)} />;
    })}
  </g></W>
);

// ---------- painted turtle (side view, facing right, origin = ground point under the shell) ----------
type TM = 'sleep' | 'smug' | 'annoyed' | 'shock';
type TS = {x: number; y: number; s: number; dir: 1 | -1; mood: TM; soft: number; dent: number; sq: number; head: number};
const DOME_N = 28;
/** carapace outline, sampled so it can wobble (soft) and dent where it is poked */
const domePts = (t: number, soft: number, dent: number): P2[] => {
  const pts: P2[] = [];
  for (let k = 0; k <= DOME_N; k++) {
    const u = k / DOME_N, a = Math.PI * (1 - u);
    let x = 152 * Math.cos(a), y = -46 - 88 * Math.pow(Math.sin(a), 0.85);
    y += soft * 7 * Math.sin(u * Math.PI * 4 + t * 11) * Math.sin(u * Math.PI);
    y += dent * 44 * Math.exp(-(((x + 50) / 46) ** 2));
    pts.push([x, y]);
  }
  return pts;
};
const PaintedTurtle: React.FC<{t: number; S: TS}> = ({t, S}) => {
  const sx = 1 + 0.1 * S.sq, sy = 1 - 0.2 * S.sq;
  const dome = domePts(t, S.soft, S.dent);
  const domeD = 'M ' + dome.map(P).join(' L ') + ' Q 0 -30 -152 -46 Z';
  const headP: P2 = [lerp(150, 206, S.head), lerp(-44, -66, S.head)];
  const eyeOpen = S.mood !== 'sleep';
  const leg = (x: number, far: boolean) => (
    <g key={x}>
      <path d={`M ${x - 22} -52 L ${x + (x > 0 ? 18 : -18) - 20} -4 Q ${x + (x > 0 ? 18 : -18)} 8 ${x + (x > 0 ? 18 : -18) + 22} -4 L ${x + 22} -52 Z`} fill={far ? RIM_T : SKIN_T} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {far ? null : <path d={`M ${x - 8} -40 l 6 26`} stroke={STRIPE_R} strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
  return (
    <W><g transform={`translate(${S.x.toFixed(1)} ${S.y.toFixed(1)}) scale(${(S.s * S.dir * sx).toFixed(4)} ${(S.s * sy).toFixed(4)})`}>
      {leg(-92, true)}{leg(116, true)}
      <path d="M -150 -48 Q -176 -42 -184 -30 Q -164 -30 -146 -36 Z" fill={SKIN_T} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* neck + head */}
      <path d={`M 120 -50 Q ${lerp(150, 170, S.head)} -54 ${headP[0] - 12} ${headP[1] + 6}`} stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d={`M 120 -50 Q ${lerp(150, 170, S.head)} -54 ${headP[0] - 12} ${headP[1] + 6}`} stroke={SKIN_T} strokeWidth={32} fill="none" strokeLinecap="round" />
      <path d={`M 126 -58 Q 156 -64 ${headP[0] - 14} ${headP[1] - 2}`} stroke={STRIPE_Y} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M 126 -44 Q 156 -48 ${headP[0] - 14} ${headP[1] + 12}`} stroke={STRIPE_R} strokeWidth={5} fill="none" strokeLinecap="round" />
      <g transform={`translate(${headP[0].toFixed(1)} ${headP[1].toFixed(1)})`}>
        <ellipse cx={0} cy={0} rx={38} ry={27} fill={SKIN_T} stroke={INK} strokeWidth={6} />
        <path d="M -30 -12 Q 0 -24 30 -10" stroke={STRIPE_Y} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -32 8 Q 0 18 34 6" stroke={STRIPE_Y} strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={-6} cy={-6} rx={7} ry={5} fill={STRIPE_Y} />
        {eyeOpen ? <g>
          <ellipse cx={14} cy={-6} rx={11} ry={12} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          <circle cx={17} cy={-4} r={4.6} fill={INK} />
          {S.mood === 'smug' || S.mood === 'annoyed' ? <path d={lidPath(14, -6, 11.5, 12.5, S.mood === 'smug' ? 0.5 : 0.36)} fill={SKIN_T} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
          {S.mood === 'annoyed' ? <path d="M 2 -24 L 28 -16" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /> : null}
        </g> : <path d="M 4 -4 Q 14 4 24 -4" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        <path d={S.mood === 'smug' ? 'M 14 12 Q 26 14 36 4' : S.mood === 'shock' ? 'M 18 12 Q 26 18 34 10' : 'M 14 12 Q 26 10 36 6'} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {/* plastron + carapace */}
      <path d="M -142 -44 Q 0 -22 142 -44 L 136 -32 Q 0 -10 -136 -32 Z" fill={PLAS} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={domeD} fill={SHELL_T} />
      {/* scute seams */}
      {[-0.66, -0.22, 0.22, 0.66].map((f, i) => { const k = Math.round((f + 1) / 2 * DOME_N); const p = dome[k];
        return <path key={i} d={`M ${p[0].toFixed(1)} ${(p[1] + 4).toFixed(1)} Q ${(p[0] * 0.9).toFixed(1)} ${((p[1] - 50) / 2).toFixed(1)} ${(p[0] * 0.85).toFixed(1)} -66`} stroke={SEAM_T} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
      <path d={'M ' + dome.slice(4, DOME_N - 3).map((p) => P([p[0] * 0.78, lerp(p[1], -60, 0.42)])).join(' L ')} stroke={SEAM_T} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* marginal rim with red bars */}
      {Array.from({length: 11}, (_, i) => { const x = -140 + i * 28;
        return <g key={'m' + i}><rect x={x} y={-62} width={26} height={16} fill={RIM_T} /><rect x={x + 9} y={-61} width={8} height={14} fill={STRIPE_R} /></g>; })}
      <path d={domeD} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={'M ' + dome.slice(6, 14).map((p) => P([p[0] * 0.8, p[1] + 12])).join(' L ')} stroke="#7B8D63" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
      {leg(-120, false)}{leg(92, false)}
    </g></W>
  );
};

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const RUNG = [{name: 'HIPPO', v: '5 MIN'}, {name: 'SPERM WHALE', v: '90 MIN'}, {name: 'PAINTED TURTLE', v: '5 MONTHS'}];
const MONTHS = ['NOV', 'DEC', 'JAN', 'FEB', 'MAR'];
const MONTH_FLIPS = [7.30, 7.48, 7.66, 7.84, 8.02];
const counterState = (t: number): {head: string; big: string; sub: string; chips: string[]; bumpAt: number} | null => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') {
    const sec = sh === 'A' ? 230 + 70 * seg(t, 0, T.minutes) : 230 + (70 / T.minutes) * (t - PUSH);
    if (sh === 'F' && t < W3 + 0.45) return null;
    return {head: '1. HIPPO', big: fmtMS(Math.max(0, sec)), sub: 'NO AIR', chips: [], bumpAt: T.minutes};
  }
  if (sh === 'B') {
    const m = Math.round(lerp(5, 90, eio(seg(t, W1 + 0.15, T.half))));
    return {head: '2. SPERM WHALE', big: `${m} MIN`, sub: 'NO AIR', chips: ['1. HIPPO 5 MIN'], bumpAt: T.half};
  }
  if (sh === 'C') {
    const nFlip = MONTH_FLIPS.filter((f) => t >= f).length;
    const days = t < MONTH_FLIPS[0] ? Math.round(lerp(0, 18, seg(t, W2 + 0.3, MONTH_FLIPS[0]))) : Math.round(lerp(18, 150, seg(t, MONTH_FLIPS[0], T.months)));
    const big = t >= T.months ? '5 MONTHS' : `${days} DAYS`;
    const sub = t >= T.months ? 'NO AIR AT ALL' : nFlip ? MONTHS[nFlip - 1] : 'NO AIR';
    return {head: '3. PAINTED TURTLE', big, sub, chips: ['1. HIPPO 5 MIN', '2. SPERM WHALE 90 MIN'], bumpAt: T.months};
  }
  return null;
};
const Counter: React.FC<{t: number}> = ({t}) => {
  const c = counterState(t);
  if (!c) return null;
  const s0 = shotOf(t) === 'F' ? popIn(t, W3 + 0.45, 0.3) : 1;
  const bump = t >= c.bumpAt && t < c.bumpAt + 1 ? 1 + 0.12 * Math.exp(-6 * (t - c.bumpAt)) : 1;
  const red = t >= T.months && shotOf(t) === 'C';
  return (
    <div style={{position: 'absolute', left: 52, top: 488, transform: `scale(${s0})`, transformOrigin: '0 0', fontFamily: FONT, color: INK}}>
      <div style={{background: '#FFFDF6', border: `9px solid ${INK}`, borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '8px 26px 12px', minWidth: 330,
        transform: `rotate(-2deg) scale(${bump})`, transformOrigin: '20% 50%'}}>
        <div style={{fontWeight: 900, fontSize: 34, letterSpacing: -0.5}}>{c.head}</div>
        <div style={{fontWeight: 900, fontSize: 92, lineHeight: 1, color: red ? RED : INK, whiteSpace: 'nowrap'}}>{c.big}</div>
        <div style={{fontWeight: 900, fontSize: 30, color: '#3E5E9A', minHeight: 36}}>{c.sub}</div>
      </div>
      {c.chips.map((ch, i) => (
        <div key={i} style={{marginTop: 14, marginLeft: 12, display: 'table', background: '#F3EDE0', border: `6px solid ${INK}`, borderRadius: 18, padding: '2px 16px',
          fontWeight: 900, fontSize: 28, transform: `rotate(${i ? 1.5 : -1}deg)`, whiteSpace: 'nowrap'}}>{ch}</div>
      ))}
    </div>
  );
};
/** a rising curtain of bubbles that hides a scene change at `at` */
const WIPE_B = Array.from({length: 26}, (_, i) => ({x: -60 + (i % 13) * 92 + 30 * rnd(i * 2.7), r: 70 + 60 * rnd(i * 5.1), dy: 40 * rnd(i * 1.9)}));
const Wipe: React.FC<{t: number; at: number}> = ({t, at}) => {
  const u = seg(t, at - 0.34, at + 0.34);
  if (u <= 0 || u >= 1) return null;
  const H = 3600, top = lerp(1980, -H - 60, eio(u));
  const edge = (y: number, flip: number) => WIPE_B.slice(flip ? 13 : 0, flip ? 26 : 13).map((b, i) => ({cx: b.x, cy: y + flip * b.dy - (1 - flip) * b.dy, r: b.r, i}));
  const circ = [...edge(top, 0), ...edge(top + H, 1)];
  const free = Array.from({length: 14}, (_, i) => ({cx: 1080 * rnd(i * 4.4), cy: top - 160 - 600 * rnd(i * 2.2), r: 22 + 30 * rnd(i * 7.7)}));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={-20} y={top} width={1120} height={H} fill={INK} />
      {circ.map((c) => <circle key={'o' + c.i + c.cy} cx={c.cx} cy={c.cy} r={c.r + 9} fill={INK} />)}
      <rect x={-20} y={top + 9} width={1120} height={H - 18} fill="#E6F6FF" />
      {circ.map((c) => <circle key={'f' + c.i + c.cy} cx={c.cx} cy={c.cy} r={c.r} fill="#E6F6FF" />)}
      {circ.map((c) => <path key={'h' + c.i + c.cy} d={`M ${c.cx - c.r * 0.55} ${c.cy - c.r * 0.2} A ${c.r * 0.6} ${c.r * 0.6} 0 0 1 ${c.cx - c.r * 0.1} ${c.cy - c.r * 0.62}`} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" />)}
      {free.map((b, i) => <g key={'b' + i}><circle cx={b.cx} cy={b.cy} r={b.r} fill="#E6F6FF" stroke={INK} strokeWidth={6} />
        <path d={`M ${b.cx - b.r * 0.5} ${b.cy - b.r * 0.1} A ${b.r * 0.55} ${b.r * 0.55} 0 0 1 ${b.cx} ${b.cy - b.r * 0.55}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" /></g>)}
    </svg>
  );
};
/** X-RAY: PAINTED TURTLE - acid dots build up in its body, then soak into the shell, which goes soft */
const XR_R = 330, XR_CX = 540, XR_CY = 900;
const ACID_N = 28;
const acidHome = (i: number): P2 => [-104 + 208 * rnd(i * 3.1), -86 + 36 * rnd(i * 7.3)];   // in the body (turtle local)
const acidShell = (i: number): P2 => { const u = 0.1 + 0.8 * rnd(i * 5.7), a = Math.PI * (1 - u);
  return [146 * Math.cos(a), -46 - 80 * Math.pow(Math.sin(a), 0.85) * (0.9 + 0.06 * rnd(i * 2.2))]; };
const XBone: React.FC<{d: string; w: number; col: string}> = ({d, w, col}) => (
  <g><path d={d} stroke={INK} strokeWidth={w + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
const TurtleXRay: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const nIn = Math.round(ACID_N * seg(t, T.acid + 0.08, T.up + 0.2));
  const mig = (i: number) => eio(seg(t, T.soaks - 0.12 + 0.012 * i, T.up2 + 0.12 + 0.012 * i));
  const soaked = seg(t, T.soaks, T.goes);
  const soft = seg(t, T.goes - 0.1, T.goes + 0.2);
  const dome = domePts(t, soft * 1.4, 0);
  const domeD = 'M ' + dome.map(P).join(' L ') + ' Q 0 -30 -152 -46 Z';
  const innerPts = dome.map((p) => [p[0] * 0.88, lerp(p[1], -46, 0.22)] as P2);
  const inner = 'M ' + innerPts.map(P).join(' L ');
  const bone = mixC('#DCE6FF', '#FFB09E', soaked), shellFill = mixC('#2E4678', '#83403A', soaked);
  const spine = innerPts.slice(5, DOME_N - 4).map((p) => [p[0], p[1] + 9] as P2);
  return (
    <div style={{position: 'absolute', left: XR_CX, top: XR_CY, transform: `translate(-50%,-50%) scale(${s})`}}>
      <svg width={900} height={900} viewBox="-450 -450 900 900" style={{overflow: 'visible'}}>
        <clipPath id="xrT"><circle r={XR_R} /></clipPath>
        <circle r={XR_R + 18} fill={INK} />
        <g clipPath="url(#xrT)">
          <rect x={-450} y={-450} width={900} height={900} fill="#16223A" />
          {Array.from({length: 13}, (_, i) => <path key={i} d={`M ${-450 + i * 75} -450 V 450 M -450 ${-450 + i * 75} H 450`} stroke="#2A3A5C" strokeWidth={3} />)}
          <g transform="translate(-44 112) scale(1.56)">
            {/* body silhouette: legs, tail, neck + head */}
            {[[-112, -1], [104, 1]].map(([x, d]) => <path key={x} d={`M ${x - 24} -52 L ${x - 24 + 16 * d} 0 L ${x + 24 + 16 * d} 0 L ${x + 24} -52 Z`} fill={XBODY} stroke="#4C64A8" strokeWidth={3} strokeLinejoin="round" />)}
            <path d="M -146 -50 L -190 -32 L -146 -36 Z" fill={XBODY} stroke="#4C64A8" strokeWidth={3} />
            <path d="M 110 -52 Q 160 -58 200 -64" stroke={XBODY} strokeWidth={40} fill="none" strokeLinecap="round" />
            <ellipse cx={212} cy={-66} rx={40} ry={29} fill={XBODY} stroke="#4C64A8" strokeWidth={3} />
            <ellipse cx={0} cy={-46} rx={146} ry={14} fill={XBODY} />
            {/* bones: skull, neck, legs, tail */}
            <ellipse cx={214} cy={-68} rx={29} ry={18} fill="none" stroke={INK} strokeWidth={11} />
            <ellipse cx={214} cy={-68} rx={29} ry={18} fill="none" stroke="#DCE6FF" strokeWidth={6} />
            <circle cx={222} cy={-72} r={7} fill={INK} />
            <XBone d="M 128 -54 L 150 -57 M 158 -58 L 178 -61" w={9} col="#DCE6FF" />
            <XBone d="M -104 -50 L -110 -26 L -100 -4 M 98 -50 L 108 -26 L 118 -4" w={9} col="#DCE6FF" />
            <XBone d="M -150 -44 L -166 -38 M -172 -36 L -184 -33" w={7} col="#DCE6FF" />
            {/* the shell: its bone, the ribs fused into it, the spine along the inside of the top */}
            <path d={domeD} fill={shellFill} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
            <path d={domeD} fill="none" stroke={bone} strokeWidth={7} strokeLinejoin="round" />
            <path d={inner} stroke={bone} strokeWidth={5} fill="none" strokeLinecap="round" />
            {[-0.72, -0.44, -0.16, 0.16, 0.44, 0.72].map((f, i) => { const k = Math.round((f + 1) / 2 * DOME_N); const p = innerPts[k];
              return <path key={i} d={`M ${P(p)} Q ${(p[0] * 0.8).toFixed(1)} ${(p[1] + 14).toFixed(1)} ${(p[0] * 0.6).toFixed(1)} -50`} stroke={bone} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
            {spine.map((p, i) => <rect key={'v' + i} x={p[0] - 6} y={p[1] - 5} width={12} height={10} rx={4} fill={bone} stroke={INK} strokeWidth={2.5} />)}
            <path d="M -140 -46 Q 0 -28 140 -46" stroke="#DCE6FF" strokeWidth={7} fill="none" strokeLinecap="round" />
            {Array.from({length: ACID_N}, (_, i) => {
              if (i >= nIn) return null;
              const born = T.acid + 0.08 + (i / ACID_N) * (T.up + 0.12 - T.acid);
              const k = popIn(t, born, 0.22), m = mig(i), p = lp2(acidHome(i), acidShell(i), m);
              const r = 7.5 * k * (1 - 0.4 * m);
              return <g key={i}><circle cx={p[0]} cy={p[1]} r={r} fill={XACID} stroke={INK} strokeWidth={2} />
                {m < 0.5 ? <path d={`M ${p[0] - r * 0.5} ${p[1]} h ${r} M ${p[0]} ${p[1] - r * 0.5} v ${r}`} stroke="#FFE1D8" strokeWidth={2} /> : null}</g>;
            })}
          </g>
          <rect x={-450} y={((t * 520) % 900) - 450} width={900} height={14} fill="#9FD3FF" opacity={0.2} />
        </g>
        <circle r={XR_R} fill="none" stroke="#3E6FB0" strokeWidth={20} />
      </svg>
    </div>
  );
};

// ====================================================================================================================
// the story over time
// ====================================================================================================================
const PER = 1.25;                           // bounce period on the riverbed
const H_T0 = -0.05, G_T0 = 0.57;            // first landings (hippo just landed at frame 0; he is mid-air)
const F_SHIFT = PUSH;                       // in the last shot the bounces run so that at PUSH they match frame 0
const H_X = -90, G_X = 150;                // where they bounce in the river
const SLEEP0 = 2.55, UP1 = 2.95, LAND_ON = 3.14, SQ1 = 3.30;   // the hippo dozes off, floats up, sinks onto him

const hippoAt = (t: number): HS => {
  const sh = shotOf(t);
  const base: HS = {x: H_X, y: 0, s: 0.9, mood: 'smug', sq: 0, tuck: 0, look: [0.7, 0.1], rot: 0};
  const tt = sh === 'F' ? t - F_SHIFT : t;
  const hb = bounceH(tt, H_T0, PER), sinceL = tt - landedAt(tt, H_T0, PER);
  if (sh === 'A' && t >= T.minutes) {
    // 5:00 - it lands, dozes off, floats up for air asleep and sinks back down - onto him
    const upU = eout(seg(t, SLEEP0, UP1)), dnU = eio(seg(t, UP1, SQ1));
    const x = lerp(H_X, G_X + 6, eio(seg(t, SLEEP0, LAND_ON)));
    const yTop = -300, yHit = -246, yLand = -122;
    const y = t < UP1 ? lerp(0, yTop, upU) : t < LAND_ON ? lerp(yTop, yHit, eio(seg(t, UP1, LAND_ON))) : lerp(yHit, yLand, eout(seg(t, LAND_ON, SQ1)))
      + 8 * Math.sin((t - SQ1) * 22) * Math.exp(-6 * Math.max(0, t - SQ1)) * (t > SQ1 ? 1 : 0);
    void dnU;
    const sq = t > LAND_ON ? 0.6 * Math.exp(-5 * (t - LAND_ON)) : hit(t, T.minutes, 0.8, 9);
    return {...base, x, y, mood: t < SLEEP0 - 0.05 ? 'smug' : 'sleep', tuck: t < SLEEP0 ? 0 : 0.6, sq, rot: 6 * Math.sin((t - SLEEP0) * 3) * (t > SLEEP0 ? 1 : 0)};
  }
  const tuck = clamp(hb * 1.6);
  return {...base, y: -78 * hb, tuck, sq: sinceL < 0.35 ? 0.9 * Math.exp(-9 * sinceL) : 0,
    mood: sh === 'F' && t > T.back && t < T.back + 0.9 ? 'happy' : 'smug', look: sh === 'F' ? [0.7, 0.1] : [0.7, 0.1]};
};

const riverGuy = (t: number, tt: number): GS => {
  const hb = bounceH(tt, G_T0, PER);
  const g: GS = {...G0, x: G_X, y: -80 - 96 * hb, s: 1, mood: 'hold', puff: 1, noMouth: false,
    look: [-0.6, -0.1], hA: lp2([-62, 40], [-80, -62], hb), hB: lp2([62, 40], [80, -62], hb),
    fA: lp2([-26, 70], [-36, 46], hb), fB: lp2([26, 70], [36, 46], hb), tilt: 4 * Math.sin(tt * 2.4)};
  void t;
  return g;
};

type GX = GS & {squash: number; xr: number; acid: number; softB: number; ph: number; flop: number; shellDash: number; cross: number; arms: 'front' | 'back'; show: boolean};
const GX0 = {squash: 0, xr: 0, acid: 0, softB: 0, ph: 0, flop: 0, shellDash: 0, cross: 0, arms: 'front' as const, show: true};
const POKE0 = 13.12, POKE = T.soft, POKE1 = 13.80;
const SCAN0 = 15.70, SCAN1 = 15.95, UNSCAN0 = 16.38, UNSCAN1 = 16.52, NOODLE = 16.45, FLOP0 = 16.62, FLOP1 = 16.86;
const guyAt = (t: number): GX => {
  const sh = shotOf(t);
  if (sh === 'A') {
    const g = riverGuy(t, t);
    if (t >= LAND_ON) {
      const u = eout(seg(t, LAND_ON, SQ1));
      return {...g, ...GX0, y: -80, hA: [-80, 40], hB: [80, 40], fA: [-34, 70], fB: [34, 70], squash: u, mood: 'shock', puff: 1.4, look: [0, -0.6]};
    }
    if (t >= 2.7) return {...g, ...GX0, look: lp2([-0.6, -0.1], [-0.4, -0.9], seg(t, 2.7, 2.9))};
    return {...g, ...GX0};
  }
  if (sh === 'B') {
    const k = Math.sin(t * 9);
    return {...G0, ...GX0, x: 236, y: 440 + 8 * Math.sin(t * 2), s: 1.12, rot: 0, mood: 'hold', puff: 1, noMouth: false, look: [-0.8, -0.5],
      hA: [-6, -148], hB: [86, -236], fA: [-16 + 8 * k, 76], fB: [16 - 8 * k, 72], tilt: -6};
  }
  if (sh === 'C') {
    // sitting in the mud, hands behind his head; dozes through the winter
    const mood = t < 7.2 ? 'proud' : t < 9.45 ? 'sleep' : 'proud';
    return {...G0, ...GX0, x: -138, y: MUD_Y - 44, s: 1, rot: 0, mood, puff: 1, noMouth: false, look: [0.6, -0.1],
      hA: [-58, -200], hB: [60, -200], fA: [-40, 30], fB: [40, 30], tilt: t < 7.2 || t > 9.45 ? 4 : -6};
  }
  if (sh === 'D') {
    const reach = eout(seg(t, POKE0, POKE)) * (1 - eio(seg(t, POKE1 - 0.15, POKE1 + 0.2)));
    return {...G0, ...GX0, x: -104, y: MUD_Y - 44, s: 1, mood: t < POKE ? 'proud' : 'shock', puff: 1, noMouth: false, look: [1, 0.2],
      hA: [-58, -200], hB: lp2([60, -200], [106, -70], reach), fA: [-40, 30], fB: [40, 30], tilt: 4, show: t > 12.98};
  }
  if (sh === 'E') {
    const base: GX = {...G0, ...GX0, x: 60, y: MUD_Y - 80, s: 1, mood: 'proud', puff: 1, noMouth: false, look: [0.6, 0], hA: [-62, 40], hB: [62, 40],
      fA: [-26, 70], fB: [26, 70], tilt: 0};
    // NO SHELL: he looks over his shoulder and points at his back
    const lookBack = seg(t, T.you - 0.05, T.you + 0.25) * (1 - seg(t, 15.45, 15.7));
    base.tilt = -12 * lookBack; base.look = lp2([0.6, 0], [-1, -0.3], lookBack);
    base.hA = lp2(base.hA, [-96, -96], lookBack);
    base.shellDash = popIn(t, T.no - 0.05, 0.3) * (1 - seg(t, 15.5, 15.7));
    base.cross = popIn(t, T.shell2, 0.25) * (1 - seg(t, 15.5, 15.7));
    // X-ray: the acid soaks into his bones, they go soft
    base.xr = seg(t, SCAN0, SCAN1) * (1 - seg(t, UNSCAN0, UNSCAN1));
    base.acid = eio(seg(t, T.bones, T.soft2 + 0.05));
    base.softB = eio(seg(t, T.soft2 - 0.05, T.soft2 + 0.25));
    base.ph = t * 9;
    if (t > T.bones) base.mood = 'shock';
    // noodle legs, then the flop to the left
    const nd = eio(seg(t, NOODLE, NOODLE + 0.14));
    base.legW = nd; base.legPh = t * 22; base.armW = nd;
    base.y = MUD_Y - 80 + 10 * nd;
    base.x = 60 + 16 * Math.sin(t * 17) * nd;
    base.fA = lp2([-26, 70], [-40, 44], nd); base.fB = lp2([26, 70], [40, 44], nd);
    base.hA = nd ? lp2(base.hA, [-110, -40 + 20 * Math.sin(t * 20)], nd) : base.hA;
    base.hB = nd ? lp2(base.hB, [110, -40 - 20 * Math.sin(t * 20)], nd) : base.hB;
    base.flop = eio(seg(t, FLOP0, FLOP1));
    if (t > FLOP1) { base.mood = 'dizzy'; base.puff = 0.6; }
    return base;
  }
  // F: back with the hippo (bouncing in step with frame 0 by PUSH)
  const g = riverGuy(t, t - F_SHIFT);
  const thumb = seg(t, T.back - 0.1, T.back + 0.12) * (1 - seg(t, T.hippo2 + 0.35, T.hippo2 + 0.6));
  if (thumb > 0) { g.hB = lp2(g.hB, [92, -150], thumb); g.mood = thumb > 0.5 ? 'proud' : g.mood; g.look = lp2(g.look, [0.2, 0], thumb); }
  return {...g, ...GX0};
};

const WHALE_S: WS = {x: -120, y: -40, s: 0.95, rot: 30, mood: 'smug', fluke: 0, jaw: 0};
const whaleAt = (t: number): WS => ({...WHALE_S, fluke: Math.sin(t * 3.2), y: WHALE_S.y + 10 * Math.sin(t * 1.4), mood: t > T.half && t < T.half + 0.7 ? 'happy' : 'smug'});

const TURTLE_X = 172;
const turtleAt = (t: number): TS => {
  const sh = shotOf(t);
  const base: TS = {x: TURTLE_X, y: MUD_Y, s: 0.86, dir: -1, mood: 'sleep', soft: 0, dent: 0, sq: 0, head: 0.6};
  if (sh === 'C') {
    base.mood = t > T.painted && t < 7.25 ? 'smug' : t > T.one ? 'smug' : 'sleep';
    base.head = t > T.painted && t < 7.25 ? 1 : 0.6;
    return base;
  }
  if (sh === 'D') {
    const pk = t >= POKE ? 1 : 0;
    base.soft = seg(t, T.goes - 0.1, T.goes + 0.2);
    base.dent = pk * (eout(seg(t, POKE, POKE + 0.08)) * (1 - 0.6 * seg(t, POKE + 0.3, POKE1)));
    base.sq = pk * 0.55 * Math.exp(-4 * (t - POKE)) * Math.cos((t - POKE) * 26);
    base.mood = t < POKE ? (t > T.acid ? 'sleep' : 'sleep') : t < POKE + 0.16 ? 'shock' : 'annoyed';
    base.head = t < POKE ? 0.6 : 1;
    return base;
  }
  if (sh === 'E') return {...base, x: 345, soft: 1, mood: t > FLOP1 ? 'smug' : 'annoyed', head: 1};
  return base;
};

// ---------- camera ----------
const camFor = (t: number) => camAt([
  {t: 0, x: -14, y: -358, k: 1.9}, {t: W1 - 0.001, x: 0, y: -380, k: 1.98},                // rung 1: the river
  {t: W1, x: 165, y: 165, k: 1.42}, {t: W2 - 0.001, x: 172, y: 182, k: 1.5},                // rung 2: the deep sea
  {t: W2, x: 34, y: -196, k: 1.92}, {t: CUT_D - 0.001, x: 40, y: -186, k: 2.02},            // rung 3: the frozen pond
  {t: CUT_D, x: TURTLE_X - 6, y: -40, k: 2.85}, {t: 13.0, x: TURTLE_X - 8, y: -44, k: 2.95}, {t: 13.3, x: 70, y: -40, k: 2.12},
  {t: CUT_E - 0.001, x: 66, y: -42, k: 2.16},                                     // the turtle close-up: X-ray, poke
  {t: CUT_E, x: 60, y: -150, k: 2.35}, {t: FLOP0, x: 40, y: -140, k: 2.3}, {t: FLOP1 + 0.1, x: -10, y: -120, k: 1.95}, {t: W3 - 0.001, x: -10, y: -120, k: 1.95},
  {t: W3, x: -14, y: -358, k: 1.9}, {t: PUSH, x: -14, y: -358, k: 1.9},                      // back to the hippo = frame 0
] as Key[], t);

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const BreathScene: React.FC<{t: number; uid?: string; camK?: {x: number; y: number; k: number}; thumb?: boolean;
  thumbG?: Partial<GX>; thumbT?: Partial<TS>; thumbShot?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F'}> = ({t, uid = 'm', camK, thumb, thumbG, thumbT, thumbShot}) => {
  const sh = thumbShot ?? shotOf(t);
  const g0 = guyAt(t), g = thumbG ? {...g0, ...thumbG} : g0;
  const H = hippoAt(t), Wh = whaleAt(t), Tt = {...turtleAt(t), ...(thumbT ?? {})};
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, 0, 7, 8) + hit(t, LAND_ON, 9, 7) + hit(t, POKE, 4, 9) + hit(t, FLOP1, 8, 8));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const river = sh === 'A' || sh === 'F', deep = sh === 'B', pond = sh === 'C' || sh === 'D' || sh === 'E';
  const bg = river ? RIVER : deep ? mixC(DEEP0, DEEP1, seg(t, W1, W2)) : SKY_W;
  // the guy, wrapped: squash (under the hippo) about his feet; flop (rotation about his feet)
  const feetY = g.y + 80 * g.s;
  const guyTf = `translate(${g.x} ${feetY}) rotate(${(-84 * g.flop).toFixed(2)}) scale(${(1 + 0.4 * g.squash).toFixed(3)} ${(1 - 0.42 * g.squash).toFixed(3)}) translate(${-g.x} ${-feetY})`;
  const guyEl = g.show ? <W><g transform={guyTf}>
    {g.shellDash > 0.01 ? <g opacity={g.shellDash}>
      <path d={`M ${g.x - 124} ${g.y + 24} Q ${g.x - 134} ${g.y - 200} ${g.x} ${g.y - 206} Q ${g.x + 134} ${g.y - 200} ${g.x + 124} ${g.y + 24} Z`} fill="#CFE6B4" fillOpacity={0.75}
        stroke={INK} strokeWidth={8} strokeDasharray="24 16" strokeLinejoin="round" />
    </g> : null}
    {g.xr < 0.999 ? <g clipPath={g.xr > 0.001 ? `url(#scanN${uid})` : undefined}><Guy t={t} g={g} /></g> : null}
    {g.xr > 0.001 ? <g clipPath={g.xr < 0.999 ? `url(#scanX${uid})` : undefined}><XGuy t={t} g={g} acid={g.acid} soft={g.softB} ph={g.ph} /></g> : null}
    {g.cross > 0.01 ? <g transform={`translate(${g.x + 104} ${g.y - 150}) scale(${g.cross})`}>
      <path d="M -34 -34 L 34 34 M 34 -34 L -34 34" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M -34 -34 L 34 34 M 34 -34 L -34 34" stroke={RED} strokeWidth={12} strokeLinecap="round" /></g> : null}
  </g></W> : null;
  // scan line position for the X-ray swap (world y, top -> bottom of him)
  const scanY = (() => {
    const top = g.y - 250, bot = g.y + 90;
    if (t < UNSCAN0) return lerp(top, bot, seg(t, SCAN0, SCAN1));
    return lerp(bot, top, seg(t, UNSCAN0, UNSCAN1));
  })();
  const scanning = sh === 'E' && g.xr > 0.001 && g.xr < 0.999;
  // the poking arm in the close-up (enters from the left)
  const pokeU = sh === 'D' ? eout(seg(t, POKE0, POKE)) * (1 - eio(seg(t, POKE1 - 0.15, POKE1 + 0.2))) : 0;
  const reedHand: P2 = [g.x + g.hB[0], g.y + g.hB[1]];
  const reedTip: P2 = lp2([reedHand[0] + 150, reedHand[1] - 120], [TURTLE_X + 40, MUD_Y - 118], pokeU);
  // stickers
  const sk = {
    five: popIn(t, T.minutes, 0.24) * inS(t, T.minutes, 2.78),
    zzz: t > 2.8 && t < LAND_ON ? 1 : 0,
    squash: popIn(t, LAND_ON + 0.04, 0.22) * inS(t, LAND_ON, W1),
    ninety: popIn(t, T.half, 0.24) * inS(t, T.half, W2),
    months: popIn(t, T.months, 0.26) * inS(t, T.months, T.without - 0.1),
    breaths: popIn(t, T.one, 0.24) * inS(t, T.one, CUT_D),
    soft: popIn(t, POKE + 0.02, 0.24) * inS(t, POKE, CUT_E),
    squish: pulse(t, POKE + 0.05, 0.5),
    noShell: popIn(t, T.shell2 + 0.02, 0.24) * inS(t, T.shell2, 15.62),
    softBones: popIn(t, T.soft2, 0.24) * inS(t, T.soft2, FLOP0 + 0.05),
    flop: pulse(t, FLOP1 + 0.02, 0.5),
  };
  const xrS = popIn(t, T.acid - 0.05, 0.3) * inS(t, T.acid - 0.05, 13.1) * (1 - seg(t, 12.98, 13.1));
  const snow = sh === 'C' ? 26 * eio(seg(t, 7.3, 8.1)) : 26;
  const snowman = sh === 'C' ? seg(t, 7.42, 7.86) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: bg}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
        <clipPath id={`scanN${uid}`}><rect x={-4000} y={scanY} width={8000} height={4000} /></clipPath>
        <clipPath id={`scanX${uid}`}><rect x={-4000} y={scanY - 4000} width={8000} height={4000} /></clipPath>
      </defs></svg>
      {river ? <>
        <Layer cam={cam} z={2600} paper={false}><RiverFar /></Layer>
        <Layer cam={cam} z={1800} paper={false}><Rays t={t} op={0.2} /></Layer>
        <Layer cam={cam} z={1000}>
          <RiverBed t={t} scroll={0} />
          <W><Fish x={-700 + ((t * 70) % 1600)} y={-560} dir={1} t={t} col="#F5B342" /><Fish x={700 - ((t * 55 + 400) % 1600)} y={-700} dir={-1} t={t} col="#7FC4F0" s={0.8} /></W>
          {sh === 'A' && t > UP1 ? null : <Hippo t={t} h={H} />}
          {guyEl}
          {sh === 'A' && t > UP1 ? <Hippo t={t} h={H} /> : null}
        </Layer>
        <Layer cam={cam} z={1000} paper={false}>
          <Specks t={t} n={34} x0={-900} x1={900} y0={-1000} y1={100} vx={-12} vy={-24} />
          {/* mud puffs where they land */}
          <W>{[[H_T0, H_X, 150], [G_T0, G_X, 70]].flatMap(([t0, x, w], j) => {
            const tt = sh === 'F' ? t - F_SHIFT : t;
            if (sh === 'A' && j === 0 && t > T.minutes) return [];
            const tl = landedAt(tt, t0, PER), u = (tt - tl) / 0.7;
            if (u < 0 || u > 1) return [];
            return [-1, 1].map((sd) => <ellipse key={j + '_' + sd} cx={x + sd * (w * 0.6 + 70 * u)} cy={-14 - 26 * u} rx={34 + 40 * u} ry={20 + 18 * u}
              fill="#D9C29C" stroke={INK} strokeWidth={4} opacity={0.85 * (1 - u)} />);
          })}</W>
        </Layer>
      </> : null}
      {deep ? <>
        <Layer cam={cam} z={1800} paper={false}><Rays t={t} op={0.08} /><DeepSet t={t} /></Layer>
        <Layer cam={cam} z={1000}>
          <SpermWhale t={t} S={Wh} />
          {guyEl}
        </Layer>
        <Layer cam={cam} z={1000} paper={false}>
          <Clicks t={t} S={Wh} />
          <Specks t={t} n={60} x0={-1100} x1={1100} y0={-1100} y1={1300} vx={-110} vy={-170} seed={4} r={5} />
        </Layer>
      </> : null}
      {pond ? <>
        <Layer cam={cam} z={3000} paper={false}><PondSky /></Layer>
        <Layer cam={cam} z={2000} paper={false}><FarTrees /></Layer>
        <Layer cam={cam} z={1000} paper={false}><PondWater /></Layer>
        <Layer cam={cam} z={1000}>
          <IceSheet t={t} snow={snow} />
          <Snowman x={222} y={ICE_T - 14 - snow} b={snowman} t={t} k={0.56} />
          <MudBed />
          <PaintedTurtle t={t} S={Tt} />
          {guyEl}
          {sh === 'D' && g.show ? <W><path d={`M ${P(reedHand)} L ${P(reedTip)}`} stroke={INK} strokeWidth={17} strokeLinecap="round" />
            <path d={`M ${P(reedHand)} L ${P(reedTip)}`} stroke="#A9884F" strokeWidth={8} strokeLinecap="round" />
            <Hand x={reedHand[0]} y={reedHand[1]} a={angOf(sub(reedTip, reedHand))} nf={4} /></W> : null}
          {scanning ? <W><rect x={g.x - 200} y={scanY - 6} width={400} height={12} fill="#9FD3FF" stroke={INK} strokeWidth={3} /></W> : null}
        </Layer>
        <Layer cam={cam} z={1000} paper={false}>
          <Specks t={t} n={30} x0={-1200} x1={1200} y0={-1500} y1={ICE_T - 60} vx={8} vy={sh === 'C' && t > 7.3 && t < 8.1 ? 260 : 70} col="#FFFFFF" seed={9} r={8} />
        </Layer>
      </> : null}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {river ? <>
          <Txt x={150} y={-610} s={sk.five} text="5 MIN" size={74} rot={-6} fill={GOLD} />
          {sk.zzz ? [0, 1, 2].map((i) => { const u = frac((t - 2.8) * 0.9 + i / 3); return <Txt key={i} x={H.x - 110 + 40 * u + 26 * i} y={H.y - 360 - 120 * u} s={(1 - u) * 1.1} text="Z" size={60 + 14 * i} fill="#FFFFFF" />; }) : null}
          <Txt x={110} y={-590} s={sk.squash} text="SQUASH" size={74} rot={-6} fill={GOLD} />
        </> : null}
        {deep ? <Txt x={230} y={-190} s={sk.ninety} text="90 MIN" size={76} rot={-6} fill={GOLD} /> : null}
        {sh === 'C' ? <Txt x={70} y={-214} s={sk.breaths} text="0 BREATHS" size={62} rot={-5} fill={GOLD} /> : null}
        {sh === 'D' ? <>
          <Txt x={TURTLE_X + 60} y={-150} s={sk.soft} text="SOFT" size={58} rot={7} fill={GOLD} />
          <Txt x={TURTLE_X - 70} y={-96} s={sk.squish} text="SQUISH" size={40} rot={-8} fill="#FFFFFF" />
        </> : null}
        {sh === 'E' ? <>
          <Txt x={g.x + 70} y={-300} s={sk.noShell} text="NO SHELL" size={54} rot={-5} fill={RED} />
          <Txt x={g.x} y={-320} s={sk.softBones} text="SOFT BONES" size={56} rot={4} fill={GOLD} />
          <Txt x={-120} y={-60} s={sk.flop} text="FLOP" size={60} rot={-8} fill="#FFFFFF" />
        </> : null}
        <W>{t > FLOP1 && t < W3 ? [0, 1, 2].map((i) => { const a = t * 4 + i * 2.1, p: P2 = [g.x - 250 + 60 * Math.cos(a), MUD_Y - 70 + 18 * Math.sin(a)];
          return <Star key={i} x={p[0]} y={p[1]} s={0.4} rot={t * 200} />; }) : null}</W>
        <W>{sh === 'E' && t > FLOP1 - 0.02 && t < FLOP1 + 0.6 ? [-1, 1].map((sd) => { const u = seg(t, FLOP1 - 0.02, FLOP1 + 0.6);
          return <ellipse key={sd} cx={g.x - 120 + sd * (150 + 70 * u)} cy={MUD_Y - 4 - 26 * u} rx={26 + 20 * u} ry={14 + 8 * u} fill="#9C7D5E" stroke={INK} strokeWidth={4} opacity={0.9 * (1 - u)} />; }) : null}</W>
      </Layer>}
      {thumb ? null : <>
        <Counter t={t} />
        <TurtleXRay t={t} s={xrS} />
        {xrS > 0.01 ? <Big text="X-RAY: PAINTED TURTLE" left={540} top={505} s={xrS} size={56} rot={-2} /> : null}
        <Big text="ACID" left={300} top={1325} s={popIn(t, T.acid + 0.02, 0.24) * inS(t, T.acid, T.soaks - 0.05)} size={110} rot={-6} color={RED} />
        <Big text="SOAKS IT UP" left={560} top={1325} s={popIn(t, T.soaks, 0.24) * inS(t, T.soaks, 13.1)} size={84} rot={-3} color={GOLD} />
        <Big text="5 MONTHS" left={712} top={985} s={sk.months} size={112} rot={-4} color={GOLD} />
        <Wipe t={t} at={W1} /><Wipe t={t} at={W2} /><Wipe t={t} at={W3} />
        <CommentBubble t={t} text="what if you could hold your breath like a turtle??" handle="@bubbles_doodle" likes="3.3K" y={252} out={1.5} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so + 0.03} until={PUSH - 0.4} text="Where would you dive first?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const breathCues = (): Cue[] => {
  const bedRiver: Cue[] = [0, 3.4].map((at) => ({f: 'underwater.wav', at, db: -28} as Cue));
  const bedDeep: Cue[] = [{f: 'underwater.wav', at: W1 - 0.1, db: -25, to: 2.5}];
  const bedPond: Cue[] = [W2, W2 + 3.6, W2 + 7.2, W2 + 10.8].map((at) => ({f: 'wind.wav', at, db: -36, to: Math.min(3.6, W3 - at)} as Cue));
  const bedEnd: Cue[] = [{f: 'underwater.wav', at: W3, db: -28, to: DURATION - W3}];
  const thuds = (t0: number, from: number, to: number, db: number, f = 'thud.wav'): Cue[] => {
    const out: Cue[] = [];
    for (let k = 0; k < 40; k++) { const at = t0 + k * PER; if (at >= from && at < to) out.push({f, at, db}); }
    return out;
  };
  const ticks = (a: number, b: number, n: number, db = -33): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    ...bedRiver, ...bedDeep, ...bedPond, ...bedEnd,
    // frame 0: the hippo lands on the riverbed - a heavy thud + mud splash
    {f: 'thud.wav', at: 0, db: -7}, {f: 'splash.wav', at: 0, db: -17}, {f: 'bubbles.wav', at: 0.04, db: -22},
    ...thuds(H_T0, 0.5, T.minutes + 0.05, -23), ...thuds(G_T0, 0.1, LAND_ON - 0.1, -27, 'step.wav'),
    ...ticks(0.2, T.minutes - 0.08, 14), {f: 'ding.mp3', at: T.minutes, db: -22}, {f: 'pop.wav', at: T.minutes + 0.02, db: -25},
    // the hippo dozes off, floats up, sinks onto him
    {f: 'snore.mp3', at: SLEEP0, db: -27, to: 0.9}, {f: 'bubbles.wav', at: SLEEP0 + 0.1, db: -24}, {f: 'slide_down.wav', at: UP1 - 0.02, db: -24, to: 0.5},
    {f: 'squelch.wav', at: LAND_ON, db: -16}, {f: 'thud.wav', at: LAND_ON + 0.02, db: -19}, {f: 'pfft.wav', at: LAND_ON + 0.1, db: -27}, {f: 'crowd_laugh.wav', at: 3.38, db: -27, to: 0.85},
    // wipe -> the deep sea
    {f: 'bubblestream.wav', at: W1 - 0.3, db: -16, to: 0.75}, {f: 'whoosh.wav', at: W1 - 0.14, db: -24},
    {f: 'whale_song.wav', at: W1 + 0.05, db: -27, to: 2.3}, ...ticks(W1 + 0.2, T.half - 0.06, 16), {f: 'ding.mp3', at: T.half, db: -22}, {f: 'pop.wav', at: T.half + 0.02, db: -25},
    ...[3.9, 4.25, 4.6, 4.95, 5.3, 5.65].map((at) => ({f: 'click.wav', at, db: -31} as Cue)),
    // wipe -> the frozen pond
    {f: 'bubblestream.wav', at: W2 - 0.3, db: -16, to: 0.75}, {f: 'whoosh.wav', at: W2 - 0.14, db: -24},
    {f: 'ice_crack.wav', at: W2 + 0.02, db: -29, to: 0.9},
    ...MONTH_FLIPS.map((at) => ({f: 'page_flip.wav', at: at - 0.38, db: -25} as Cue)),
    {f: 'snowball.wav', at: 7.45, db: -22}, {f: 'snowball.wav', at: 7.6, db: -23}, {f: 'snowball.wav', at: 7.74, db: -24},
    {f: 'ding.mp3', at: T.months, db: -21}, {f: 'pop.wav', at: T.months + 0.02, db: -23},
    {f: 'pop.wav', at: T.one, db: -23},
    // the turtle close-up: X-ray, acid, the shell soaks it up, the poke
    {f: 'whoosh.wav', at: CUT_D - 0.04, db: -30}, {f: 'zap.wav', at: T.acid - 0.05, db: -26, to: 0.4}, {f: 'scanner.wav', at: T.acid, db: -34, to: 1.8},
    {f: 'sizzle.wav', at: T.acid + 0.1, db: -25, to: 1.5}, {f: 'pop.wav', at: T.acid + 0.02, db: -24},
    {f: 'gulp.wav', at: T.soaks, db: -22}, {f: 'pop.wav', at: T.soaks, db: -25},
    {f: 'squelch.wav', at: POKE, db: -17}, {f: 'boing.wav', at: POKE + 0.04, db: -25}, {f: 'crowd_laugh.wav', at: 13.96, db: -27, to: 0.75},
    // him: no shell, his X-ray, soft bones, noodle legs, the flop
    {f: 'whoosh.wav', at: CUT_E - 0.04, db: -30}, {f: 'wrong.wav', at: T.shell2, db: -24, to: 0.8},
    {f: 'zap.wav', at: SCAN0, db: -26, to: 0.4}, {f: 'scanner.wav', at: SCAN0 + 0.05, db: -33, to: 0.7}, {f: 'sizzle.wav', at: T.bones, db: -27, to: 0.5},
    {f: 'stretch.wav', at: T.soft2 - 0.04, db: -20}, {f: 'pop.wav', at: T.soft2, db: -24},
    {f: 'boing.wav', at: NOODLE, db: -26}, {f: 'boing.wav', at: NOODLE + 0.12, db: -28}, {f: 'slide_down.wav', at: FLOP0, db: -24, to: 0.4},
    {f: 'thud.wav', at: FLOP1, db: -9}, {f: 'squelch.wav', at: FLOP1 + 0.01, db: -16}, {f: 'dizzy_birds.wav', at: FLOP1 + 0.12, db: -26, to: 0.9}, {f: 'crowd_laugh.wav', at: FLOP1 + 0.06, db: -25, to: 0.85},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 6})),
    // wipe back to the hippo: thumbs up, they bounce on
    {f: 'bubblestream.wav', at: W3 - 0.3, db: -21, to: 0.75}, {f: 'whoosh.wav', at: W3 - 0.14, db: -24},
    ...thuds(H_T0 + F_SHIFT, W3 + 0.1, PUSH, -23), ...thuds(G_T0 + F_SHIFT, W3, PUSH, -27, 'step.wav'),
    {f: 'shimmer.wav', at: T.back + 0.05, db: -25}, {f: 'pop.wav', at: W3 + 0.45, db: -26},
    {f: 'whoosh.wav', at: PUSH - 0.05, db: -24},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const BreathFx: React.FC = () => <SoundLayer cues={breathCues()} />;
export const BreathVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<BreathScene t={0} uid="s" />}>
        <BreathScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="breath/vo/tight.mp3" voiceAt={0.1} cues={breathCues()} />
    </AbsoluteFill>
  );
};
export const BreathWide: React.FC = () => <WideFit.Provider value={0.72}><BreathVideo /></WideFit.Provider>;
void eout; void Poof; void wavyD; void smoothD;
