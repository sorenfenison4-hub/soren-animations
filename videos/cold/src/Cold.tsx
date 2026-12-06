// "What if you could survive the cold like these animals?" - the seventh LADDER (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Rung 1 (frame 0): a blizzard, a snow clump WHUMPs into his chest and he just grins among emperor penguins, COLD -12 -> -40 °C;
// the huddle squeezes in on him (SQUISH) and he pops out of the top. Snow wipe.
// Rung 2: an Arctic ground squirrel's burrow - curled up asleep beside it, BODY 37 -> -2.9 °C, BELOW FREEZING; his snore bubble
// freezes and drops (CLINK); NOT FROZEN. Snow wipe.
// Rung 3: the winter forest floor - a wood frog freezes solid, he knocks on it (TINK TINK); HEART: the line goes flat, FOR WEEKS.
// Cut: X-RAY: WOOD FROG - its cells fill with SUGAR, the ice grows only between them (ICE STAYS OUT).
// Cut: him frozen in an ice block beside the thawed smug frog; YOUR CELLS - the ice grows inside and they BURST, the block cracks,
// the frog hops onto it (laugh). Snow wipe back to the penguins: the last line over the opening picture = frame 0
// (LOOP WITHOUT AN ENDING). Comment bubble opener, CTA, CommentAsk (no either/or ending).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, Big, mixC, GOLD, RED, lidPath, headPt, smoothD} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py), word times refined in src/data/words.json. Last word ends 18.45 s.
export const DURATION = 1127 / FPS;   // 18.78 s: the frame before the last (1125) is on boil wobble 0, like frame 0
export const TLAST = (1127 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  cold: wt(2), penguin: wt(5), stand: wt(8), minus: wt(10), forty: wt(11),
  like: wt(12), arctic: wt(14), squirrel: wt(16), body: wt(18), drops: wt(19), below: wt(20), freezing: wt(21), doesnt: wt(23), freeze: wt(24),
  but: wt(25), wood: wt(27), frog: wt(28), freezes: wt(29), solid: wt(30), heart: wt(32), stops: wt(33), weeks: wt(35),
  sugar: wt(36), ice: wt(39), cells: wt(43), yours: wt(45), ice2: wt(46), grow: wt(48), inside: wt(49), burst: wt(51),
  so: wt(53), back: wt(55), penguins: wt(58),
  cta: 13.6,
};
const W1 = 3.30, W2 = 7.60, CUT_D = 11.36, CUT_E = 13.46, W3 = 16.45;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const shotOf = (t: number): Shot => (t < W1 ? 'A' : t < W2 ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < W3 ? 'E' : 'F');

// ---------- colours ----------
const SKY_A = '#C8D7E6', RIDGE = '#AFC3D8', RIDGE2 = '#9BB2CB', SNOW = '#FFFFFF', SNOW_SH = '#D9E7F3';
const PEN = '#23272F', PEN_HI = '#3A4150', PEN_Y = '#F6B73C', PEN_CHEST = '#FFF1C4', PEN_BEAK = '#F28C38';
const SOIL = '#7C6A5C', SOIL_DK = '#5F5045', CHAMBER = '#3E332C', NEST = '#C9A861', NEST_DK = '#A3843F';
const SQ = '#C99A62', SQ_DK = '#9C7148', SQ_LT = '#E8CFA6';
const FOREST = '#DDE6EF', TRUNK = '#9AA7B8', LEAF = '#C98445', LEAF2 = '#A8642E', LEAF3 = '#8C5A2E';
const FROG = '#B9824F', FROG_DK = '#8A5A33', FROG_MASK = '#4A2E1F', FROG_BELLY = '#F3E2BE';
const ICE = '#CFEAF7', ICE_DK = '#9FCFE6', ICE_BODY = '#D9F0FA';
const XBG = '#16223A', XGRID = '#2A3A5C', XLINE = '#DCE6FF', CELL = '#33477E', CELL_HI = '#4A62A6';

// ====================================================================================================================
// sets
// ====================================================================================================================
const Sky: React.FC<{col: string}> = ({col}) => <W><rect x={-6000} y={-6000} width={12000} height={12000} fill={col} /></W>;
const IceRidges: React.FC = () => (
  <W><g>
    <path d="M -3000 -40 L -2300 -40 L -2050 -330 L -1820 -170 L -1560 -420 L -1240 -120 L -900 -260 L -620 -60 L -300 -210 L 40 -40 L 380 -300 L 700 -110 L 1000 -380 L 1360 -90 L 1700 -260 L 2100 -40 L 3000 -40 L 3000 600 L -3000 600 Z" fill={RIDGE} />
    <path d="M -2050 -330 L -1990 -250 L -2080 -200 Z M -1560 -420 L -1500 -330 L -1600 -290 Z M 1000 -380 L 1060 -290 L 960 -250 Z M 380 -300 L 430 -220 L 340 -190 Z" fill="#FFFFFF" opacity={0.8} />
    <path d="M -3000 0 L 3000 0 L 3000 600 L -3000 600 Z" fill={RIDGE2} />
  </g></W>
);
const SnowGround: React.FC = () => (
  <W><g>
    <path d={`M -3000 0 ` + Array.from({length: 30}, (_, i) => `Q ${-3000 + i * 200 + 100} ${-18 - 10 * rnd(i * 3.1)} ${-3000 + (i + 1) * 200} 0`).join(' ') + ' L 3000 2200 L -3000 2200 Z'}
      fill={SNOW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 10}, (_, i) => <path key={i} d={`M ${-900 + i * 200 + 60 * rnd(i)} ${60 + 120 * rnd(i * 2.7)} q 50 -14 100 0`} stroke={SNOW_SH} strokeWidth={10} fill="none" strokeLinecap="round" />)}
  </g></W>
);
/** flying snow; vx, vy = drift (blizzard: fast sideways) */
const Snowfall: React.FC<{t: number; n: number; vx: number; vy: number; seed?: number; r?: number; streak?: boolean}> = ({t, n, vx, vy, seed = 1, r = 7, streak}) => (
  <W><g>{Array.from({length: n}, (_, i) => {
    const w = 2600, h = 2400, x0 = -1300, y0 = -1700;
    const sp = 0.7 + 0.6 * rnd(i * 1.3 + seed);
    const x = x0 + ((((rnd(i * 3.3 + seed) * w + t * vx * sp) % w) + w) % w) + 10 * Math.sin(t * 2 + i);
    const y = y0 + ((((rnd(i * 9.7 + seed) * h + t * vy * sp) % h) + h) % h);
    const rr = r * (0.5 + rnd(i * 1.7 + seed));
    return streak ? <path key={i} d={`M ${x.toFixed(1)} ${y.toFixed(1)} l ${(-vx * 0.05).toFixed(1)} ${(-vy * 0.05).toFixed(1)}`} stroke="#FFFFFF" strokeWidth={rr * 0.8} strokeLinecap="round" opacity={0.7} />
      : <circle key={i} cx={x} cy={y} r={rr} fill="#FFFFFF" stroke={INK} strokeWidth={2.2} />;
  })}</g></W>
);

// ---------- the burrow (rung 2) ----------
const SURF = -560;
const Burrow: React.FC<{t: number}> = ({t}) => (
  <W><g>
    {/* frozen soil cross-section with the tundra snow on top */}
    <rect x={-3000} y={SURF} width={6000} height={3000} fill={SOIL} />
    {Array.from({length: 40}, (_, i) => <circle key={i} cx={-900 + 1800 * rnd(i * 2.1)} cy={SURF + 40 + 900 * rnd(i * 4.7)} r={6 + 10 * rnd(i * 1.9)} fill={SOIL_DK} />)}
    {Array.from({length: 26}, (_, i) => { const x = -900 + 1800 * rnd(i * 5.3), y = SURF + 60 + 800 * rnd(i * 6.1);
      return <path key={'f' + i} d={`M ${x - 9} ${y} h 18 M ${x} ${y - 9} v 18 M ${x - 6} ${y - 6} l 12 12 M ${x + 6} ${y - 6} l -12 12`} stroke="#E8F4FF" strokeWidth={3} strokeLinecap="round" opacity={0.7} />; })}
    <path d={`M -3000 ${SURF} ` + Array.from({length: 30}, (_, i) => `Q ${-3000 + i * 200 + 100} ${SURF - 40 - 16 * rnd(i * 2.3)} ${-3000 + (i + 1) * 200} ${SURF - 22}`).join(' ') + ` L 3000 ${SURF} Z`}
      fill={SNOW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={`M -3000 ${SURF} L 3000 ${SURF}`} stroke={INK} strokeWidth={6} />
    {/* the tunnel up and the round chamber */}
    <path d={`M 330 -260 Q 420 -420 520 ${SURF + 4} L 640 ${SURF + 4} Q 520 -380 420 -200 Z`} fill={CHAMBER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={20} cy={-170} rx={400} ry={230} fill={CHAMBER} stroke={INK} strokeWidth={8} />
    <ellipse cx={20} cy={-60} rx={340} ry={70} fill={NEST} stroke={INK} strokeWidth={6} />
    {Array.from({length: 22}, (_, i) => { const x = -300 + 620 * rnd(i * 3.9), y = -80 + 50 * rnd(i * 2.2);
      return <path key={'n' + i} d={`M ${x} ${y} q 20 -${10 + 8 * rnd(i)} 44 -4`} stroke={NEST_DK} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
    {void t}
  </g></W>
);

// ---------- winter forest floor (rung 3) ----------
const ForestBack: React.FC = () => (
  <W><g>
    {[-1300, -980, -640, -330, 380, 700, 1040, 1380].map((x, i) => {
      const w = 60 + 30 * rnd(i * 2.3);
      return <g key={i}><rect x={x - w / 2} y={-1800} width={w} height={1800} fill={TRUNK} />
        <path d={`M ${x - w / 2} ${-500 - 300 * rnd(i)} q ${w / 2} -20 ${w} 0`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" /></g>;
    })}
    <path d="M -3000 -40 Q -1500 -120 0 -60 Q 1500 -10 3000 -90 L 3000 600 L -3000 600 Z" fill="#F4F8FC" />
  </g></W>
);
const LeafFloor: React.FC = () => (
  <W><g>
    <path d={`M -3000 0 ` + Array.from({length: 30}, (_, i) => `Q ${-3000 + i * 200 + 100} ${-26 - 12 * rnd(i * 2.9)} ${-3000 + (i + 1) * 200} 0`).join(' ') + ' L 3000 2200 L -3000 2200 Z'}
      fill={SNOW} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {/* a hollow of dead leaves the frog sits in */}
    <path d="M -420 6 Q -360 -40 -200 -46 Q 60 -54 300 -40 Q 420 -30 470 8 Q 200 60 -100 58 Q -320 54 -420 6 Z" fill={LEAF3} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({length: 26}, (_, i) => {
      const x = -380 + 820 * rnd(i * 3.7), y = -24 + 64 * rnd(i * 1.3), a = 360 * rnd(i * 6.1);
      return <ellipse key={i} cx={x} cy={y} rx={30} ry={13} fill={[LEAF, LEAF2, LEAF3][i % 3]} stroke={INK} strokeWidth={3.5} transform={`rotate(${a.toFixed(0)} ${x} ${y})`} />;
    })}
  </g></W>
);

// ====================================================================================================================
// characters
// ====================================================================================================================
// ---------- emperor penguin (front view, origin = ground between its feet, about 300 tall at s = 1) ----------
type PM = 'smug' | 'happy' | 'sleep' | 'shock';
type PS = {x: number; y: number; s: number; mood: PM; tilt: number; flap: number; look: P2; dir: 1 | -1; fade?: number};
const PEyeL: React.FC<{cx: number; cy: number; m: PM; look: P2}> = ({cx, cy, m, look}) => {
  if (m === 'sleep' || m === 'happy') return <path d={m === 'sleep' ? `M ${cx - 11} ${cy} Q ${cx} ${cy + 8} ${cx + 11} ${cy}` : `M ${cx - 11} ${cy + 3} Q ${cx} ${cy - 8} ${cx + 11} ${cy + 3}`}
    stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />;
  const rx = m === 'shock' ? 12 : 10.5, ry = m === 'shock' ? 14 : 12;
  return <g>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
    <circle cx={cx + look[0] * 4} cy={cy + look[1] * 4 + (m === 'smug' ? 3 : 0)} r={4.8} fill={INK} />
    {m === 'smug' ? <path d={lidPath(cx, cy, rx + 0.5, ry + 0.5, 0.5)} fill={PEN} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
  </g>;
};
const Penguin: React.FC<{p: PS}> = ({p}) => {
  const fl = p.flap;
  const flipper = (sd: number) => (
    <g transform={`rotate(${(sd * (8 + 28 * fl)).toFixed(2)} ${sd * 80} -200)`}>
      <path d={`M ${sd * 78} -214 Q ${sd * 112} -150 ${sd * 104} -64 Q ${sd * 98} -46 ${sd * 86} -60 Q ${sd * 80} -130 ${sd * 66} -190 Z`} fill={PEN} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  return (
    <W><g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.tilt.toFixed(2)}) scale(${(p.s * p.dir).toFixed(4)} ${p.s.toFixed(4)})`} opacity={p.fade ?? 1}>
      {/* feet */}
      {[-1, 1].map((sd) => <path key={'f' + sd} d={`M ${sd * 34 - 26} -4 Q ${sd * 34} -22 ${sd * 34 + 26} -4 Q ${sd * 34} 6 ${sd * 34 - 26} -4 Z`} fill="#3A3F48" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
      {flipper(-1)}{flipper(1)}
      {/* body */}
      <path d="M 0 -300 C 70 -300 96 -230 96 -150 C 96 -60 70 -8 0 -8 C -70 -8 -96 -60 -96 -150 C -96 -230 -70 -300 0 -300 Z" fill={PEN} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* white belly with the pale yellow chest */}
      <path d="M 0 -214 C 52 -214 70 -160 70 -110 C 70 -50 46 -16 0 -16 C -46 -16 -70 -50 -70 -110 C -70 -160 -52 -214 0 -214 Z" fill="#FFFFFF" />
      <path d="M 0 -214 C 40 -214 58 -190 64 -160 Q 0 -146 -64 -160 C -58 -190 -40 -214 0 -214 Z" fill={PEN_CHEST} />
      {/* head */}
      <ellipse cx={0} cy={-246} rx={62} ry={56} fill={PEN} />
      <path d="M -46 -276 Q 0 -296 46 -276" stroke={PEN_HI} strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* the yellow ear patches running down the neck */}
      {[-1, 1].map((sd) => <path key={'y' + sd} d={`M ${sd * 44} -250 Q ${sd * 64} -226 ${sd * 52} -196 Q ${sd * 40} -204 ${sd * 38} -226 Z`} fill={PEN_Y} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
      <PEyeL cx={-22} cy={-256} m={p.mood} look={p.look} /><PEyeL cx={22} cy={-256} m={p.mood} look={p.look} />
      {/* beak, pointing a little to the side it faces (dir) */}
      <path d="M -10 -238 Q 20 -236 58 -222 Q 24 -220 -6 -226 Z" fill={PEN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M -4 -228 Q 22 -224 50 -222" stroke={PEN_BEAK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {p.mood === 'smug' ? <path d="M -34 -282 L -10 -276 M 12 -278 Q 26 -286 38 -280" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" /> : null}
    </g></W>
  );
};

// ---------- Arctic ground squirrel, curled up (origin = centre of the ball) ----------
type QS = {x: number; y: number; s: number; eye: number; breathe: number; frost: number};
const Squirrel: React.FC<{q: QS}> = ({q}) => {
  const k = 1 + 0.03 * q.breathe, fur = mixC(SQ, '#C9D9E4', q.frost * 0.5), dk = mixC(SQ_DK, '#9FB0C0', q.frost * 0.5);
  return (
    <W><g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${(q.s * k).toFixed(4)} ${(q.s / k).toFixed(4)})`}>
      {/* the body ball */}
      <ellipse cx={0} cy={0} rx={112} ry={86} fill={fur} stroke={INK} strokeWidth={7} />
      {Array.from({length: 14}, (_, i) => <ellipse key={i} cx={-70 + 120 * rnd(i * 2.7)} cy={-50 + 70 * rnd(i * 4.1)} rx={7} ry={4} fill={SQ_LT} opacity={0.9} />)}
      {/* the tail wrapped over the top, black tip */}
      <path d="M 96 30 Q 150 -40 90 -86 Q 20 -118 -50 -92 Q -40 -70 0 -76 Q 70 -84 92 -40 Q 104 -10 80 24 Z" fill={dk} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -50 -92 Q -70 -84 -76 -66 Q -56 -64 -40 -76 Z" fill={INK} />
      {/* the head tucked into the belly */}
      <ellipse cx={-62} cy={22} rx={50} ry={42} fill={fur} stroke={INK} strokeWidth={6} />
      <ellipse cx={-80} cy={-14} rx={13} ry={11} fill={dk} stroke={INK} strokeWidth={4.5} />
      <ellipse cx={-102} cy={34} rx={9} ry={7} fill="#E59AA8" stroke={INK} strokeWidth={3} />
      {q.eye > 0.5 ? <g>
        <ellipse cx={-66} cy={14} rx={10} ry={11} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
        <circle cx={-70} cy={16} r={4.5} fill={INK} />
        <path d={lidPath(-66, 14, 10.5, 11.5, 0.48)} fill={fur} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -84 50 Q -74 56 -62 48" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g> : <path d="M -76 14 Q -66 22 -56 14" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {/* paws */}
      {[-1, 1].map((sd) => <ellipse key={sd} cx={-28 + sd * 14} cy={58} rx={14} ry={10} fill={fur} stroke={INK} strokeWidth={4} />)}
      {/* frost */}
      {q.frost > 0.05 ? Array.from({length: 12}, (_, i) => { const a = -Math.PI + Math.PI * 1.2 * rnd(i * 3.3), r = 100;
        const x = Math.cos(a) * r * 1.05, y = Math.sin(a) * r * 0.82, s = 8 * clamp(q.frost * 1.6 - rnd(i * 2.2) * 0.6);
        return s > 0.5 ? <path key={'fr' + i} d={`M ${x - s} ${y} h ${2 * s} M ${x} ${y - s} v ${2 * s} M ${x - s * 0.7} ${y - s * 0.7} l ${1.4 * s} ${1.4 * s} M ${x + s * 0.7} ${y - s * 0.7} l ${-1.4 * s} ${1.4 * s}`}
          stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" /> : null; }) : null}
    </g></W>
  );
};

// ---------- wood frog (side view; dir -1 = facing left; origin = ground under its belly) ----------
type FM = 'smug' | 'happy' | 'sleep' | 'shock';
type FS = {x: number; y: number; s: number; dir: 1 | -1; mood: FM; fz: number; sq: number; tuck: number; rot?: number};
const Frog: React.FC<{f: FS; t: number}> = ({f, t}) => {
  const fz = clamp(f.fz);
  const body = mixC(FROG, ICE_BODY, fz), dk = mixC(FROG_DK, ICE_DK, fz), mask = mixC(FROG_MASK, '#7FAFC9', fz), belly = mixC(FROG_BELLY, '#F2FBFF', fz);
  const sx = 1 + 0.12 * f.sq, sy = 1 - 0.16 * f.sq;
  const eyeFrozen = fz > 0.6;
  // facing right in local space (dir flips it)
  return (
    <W><g transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${(f.rot ?? 0).toFixed(2)}) scale(${(f.s * f.dir * sx).toFixed(4)} ${(f.s * sy).toFixed(4)})`}>
      {/* back leg: thigh + folded shin + long foot */}
      <path d={`M -96 -40 Q -60 ${-110 + 30 * f.tuck} -10 -60 Q -30 -20 -70 -8 Z`} fill={dk} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -70 -10 Q -20 -4 30 -6 Q 46 -4 40 4 Q -10 8 -76 4 Z" fill={dk} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* body */}
      <path d="M -110 -44 Q -110 -104 -30 -112 Q 50 -120 96 -84 Q 126 -60 116 -30 Q 90 -6 30 -8 Q -60 -6 -96 -18 Q -112 -26 -110 -44 Z" fill={body} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -70 -20 Q 20 -2 106 -30 Q 92 -10 30 -8 Q -40 -6 -70 -20 Z" fill={belly} />
      {/* dorsal ridge + spots */}
      <path d="M -96 -66 Q -20 -96 70 -92" stroke={mixC('#D9A877', '#FFFFFF', fz)} strokeWidth={5} fill="none" strokeLinecap="round" />
      {[[-60, -70], [-20, -86], [20, -74]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={9} ry={6} fill={dk} />)}
      {/* the dark mask from the snout through the eye to the eardrum */}
      <path d="M 116 -52 Q 80 -66 50 -64 Q 34 -62 30 -48 Q 60 -44 112 -40 Z" fill={mask} />
      {/* eye */}
      <circle cx={70} cy={-94} r={21} fill={body} stroke={INK} strokeWidth={6} />
      {f.mood === 'sleep' && !eyeFrozen ? <path d="M 58 -94 Q 70 -86 82 -94" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        : eyeFrozen ? <g><circle cx={72} cy={-96} r={13} fill="#F4FBFF" stroke={INK} strokeWidth={3.5} /><path d="M 64 -102 l 6 4 M 76 -92 l 4 4" stroke="#9FCFE6" strokeWidth={3} /></g>
        : <g><circle cx={72} cy={-96} r={13} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          <circle cx={76} cy={-95} r={f.mood === 'shock' ? 4 : 6} fill={INK} />
          {f.mood === 'smug' ? <path d={lidPath(72, -96, 13.5, 13.5, 0.5)} fill={body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" /> : null}
          {f.mood === 'happy' ? <path d="M 60 -96 Q 72 -110 84 -96" stroke={INK} strokeWidth={4} fill="none" /> : null}</g>}
      {/* mouth */}
      <path d={f.mood === 'smug' && !eyeFrozen ? 'M 120 -42 Q 90 -36 56 -46 Q 50 -50 48 -56' : 'M 120 -42 Q 90 -38 56 -44'} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      {/* front leg */}
      <path d="M 64 -30 Q 74 -10 70 -2 Q 86 2 96 -2" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 64 -30 Q 74 -10 70 -2 Q 86 2 96 -2" stroke={dk} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* frozen: a frost glaze with glints */}
      {fz > 0.05 ? <g opacity={fz}>
        <path d="M -118 -40 Q -118 -116 -30 -122 Q 60 -130 106 -92 Q 136 -60 124 -24 Q 96 6 20 6 Q -70 8 -104 -10 Q -122 -22 -118 -40 Z" fill="#FFFFFF" fillOpacity={0.28} stroke="#FFFFFF" strokeWidth={5} />
        <path d="M -70 -100 q 30 -12 60 -8 M 40 -110 l 22 6" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
        {[[-90, -60], [0, -40], [90, -70], [-40, -110]].map(([x, y], i) => { const s = 7 + 2 * Math.sin(t * 3 + i);
          return <path key={i} d={`M ${x - s} ${y} h ${2 * s} M ${x} ${y - s} v ${2 * s} M ${x - s * 0.7} ${y - s * 0.7} l ${1.4 * s} ${1.4 * s} M ${x + s * 0.7} ${y - s * 0.7} l ${-1.4 * s} ${1.4 * s}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />; })}
      </g> : null}
    </g></W>
  );
};

/** a translucent ice block (world rect) with glints and cracks (0..1) */
const IceBlock: React.FC<{x0: number; x1: number; y0: number; y1: number; crack: number; k?: number}> = ({x0, x1, y0, y1, crack, k = 1}) => (
  <W><g opacity={k}>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx={22} fill={ICE} fillOpacity={0.55} stroke={INK} strokeWidth={8} />
    <rect x={x0 + 16} y={y0 + 16} width={x1 - x0 - 32} height={y1 - y0 - 32} rx={14} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.7} />
    <path d={`M ${x0 + 40} ${y0 + 60} l 60 -30 M ${x0 + 40} ${y0 + 110} l 110 -55 M ${x1 - 60} ${y1 - 80} l 30 -15`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
    {crack > 0.01 ? (() => {
      const cx = (x0 + x1) / 2 + 30, cy = (y0 + y1) / 2 - 20;
      const arms: P2[][] = [[[cx, cy], [cx - 60, cy - 70], [cx - 50, cy - 140], [cx - 110, cy - 210]], [[cx, cy], [cx + 70, cy - 40], [cx + 90, cy - 120]], [[cx, cy], [cx + 30, cy + 80], [cx - 20, cy + 150], [cx + 10, cy + 230]], [[cx, cy], [cx - 80, cy + 40], [cx - 140, cy + 20]]];
      return arms.map((a, i) => { const n = Math.max(2, Math.ceil(a.length * crack)); const pts = a.slice(0, n);
        return <g key={i}><path d={'M ' + pts.map(P).join(' L ')} stroke={INK} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={'M ' + pts.map(P).join(' L ')} stroke="#FFFFFF" strokeWidth={2.5} fill="none" strokeLinejoin="round" /></g>; });
    })() : null}
  </g></W>
);
const Flake: React.FC<{x: number; y: number; s: number; col?: string; w?: number}> = ({x, y, s, col = '#FFFFFF', w = 3}) => s > 0.4 ? (
  <path d={`M ${x - s} ${y} h ${2 * s} M ${x} ${y - s} v ${2 * s} M ${x - s * 0.7} ${y - s * 0.7} l ${1.4 * s} ${1.4 * s} M ${x + s * 0.7} ${y - s * 0.7} l ${-1.4 * s} ${1.4 * s}`}
    stroke={col} strokeWidth={w} strokeLinecap="round" />
) : null;

// ====================================================================================================================
// screen-space pieces
// ====================================================================================================================
const fmtC = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(Math.abs(v) < 10 && Math.abs(v % 1) > 0.01 ? 1 : 0)} °C`;
const counterState = (t: number, tau: number): {head: string; big: string; sub: string; chips: string[]; bumpAt: number; cold: boolean} | null => {
  const sh = shotOf(t);
  if (sh === 'A' || (sh === 'F' && tau > -0.36)) {
    const tt = sh === 'A' ? t : 0;
    const v = Math.round(lerp(-12, -40, eio(seg(tt, 0.25, T.forty))));
    return {head: '1. PENGUIN', big: fmtC(v), sub: 'OUTSIDE', chips: [], bumpAt: T.forty, cold: false};
  }
  if (sh === 'B') {
    const v = lerp(37, -2.9, eio(seg(t, T.body, T.freezing + 0.15)));
    return {head: '2. GROUND SQUIRREL', big: fmtC(Math.round(v * 10) / 10), sub: t >= T.freeze ? 'NOT FROZEN' : t >= T.freezing ? 'BELOW FREEZING' : 'HIS BODY',
      chips: ['1. PENGUIN −40 °C'], bumpAt: T.freezing + 0.15, cold: t >= T.freezing};
  }
  if (sh === 'C') {
    return {head: '3. WOOD FROG', big: t >= T.solid ? 'FROZEN' : fmtC(Math.round(lerp(-3, -16, eio(seg(t, W2 + 0.2, T.solid))))),
      sub: t >= T.weeks ? 'FOR WEEKS' : t >= T.solid ? 'SOLID' : 'ITS BODY', chips: ['1. PENGUIN −40 °C', '2. SQUIRREL −2.9 °C'], bumpAt: T.solid, cold: t >= T.solid};
  }
  return null;
};
const Counter: React.FC<{t: number; tau: number}> = ({t, tau}) => {
  const c = counterState(t, tau);
  if (!c) return null;
  const s0 = shotOf(t) === 'F' ? popIn(tau, -0.36, 0.3) : 1;
  const bump = t >= c.bumpAt && t < c.bumpAt + 1 ? 1 + 0.12 * Math.exp(-6 * (t - c.bumpAt)) : 1;
  return (
    <div style={{position: 'absolute', left: 52, top: 488, transform: `scale(${s0})`, transformOrigin: '0 0', fontFamily: FONT, color: INK}}>
      <div style={{background: '#FFFDF6', border: `9px solid ${INK}`, borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '8px 26px 12px', minWidth: 330,
        transform: `rotate(-2deg) scale(${bump})`, transformOrigin: '20% 50%'}}>
        <div style={{fontWeight: 900, fontSize: 34, letterSpacing: -0.5}}>{c.head}</div>
        <div style={{fontWeight: 900, fontSize: 92, lineHeight: 1, color: c.cold ? '#2F7FC9' : INK, whiteSpace: 'nowrap'}}>{c.big}</div>
        <div style={{fontWeight: 900, fontSize: 30, color: '#3E5E9A', minHeight: 36}}>{c.sub}</div>
      </div>
      {c.chips.map((ch, i) => (
        <div key={i} style={{marginTop: 14, marginLeft: 12, display: 'table', background: '#F3EDE0', border: `6px solid ${INK}`, borderRadius: 18, padding: '2px 16px',
          fontWeight: 900, fontSize: 28, transform: `rotate(${i ? 1.5 : -1}deg)`, whiteSpace: 'nowrap'}}>{ch}</div>
      ))}
    </div>
  );
};
/** the frog's heart: a beating heart and a moving trace that goes flat on "stops" */
const HeartBox: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const flat = t >= T.stops;
  const beat = flat ? 0 : Math.pow(Math.max(0, Math.sin(t * 7.5)), 8);
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i * 5, tt = t - (60 - i) * 0.012;
    const ph = (tt * 7.5 / (2 * Math.PI)) % 1;
    const y = tt >= T.stops ? 0 : (ph > 0.18 && ph < 0.22 ? -46 : ph > 0.22 && ph < 0.26 ? 22 : 0);
    pts.push(`${x} ${y}`);
  }
  return (
    <div style={{position: 'absolute', left: 620, top: 500, transform: `scale(${s}) rotate(2deg)`, transformOrigin: '50% 0', fontFamily: FONT}}>
      <div style={{background: '#FFFDF6', border: `9px solid ${INK}`, borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '8px 18px 10px', width: 380}}>
        <div style={{fontWeight: 900, fontSize: 34, color: INK}}>HEART</div>
        <svg width={344} height={130} viewBox="-20 -70 344 130">
          <g transform={`translate(30 -8) scale(${(1 + 0.18 * beat).toFixed(3)})`}>
            <path d="M 0 22 C -40 -6 -40 -40 -16 -40 C -6 -40 0 -32 0 -24 C 0 -32 6 -40 16 -40 C 40 -40 40 -6 0 22 Z" fill={flat ? '#B9C2CC' : RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
          <g transform="translate(76 0) scale(0.78 1)">
            <path d={'M ' + pts.join(' L ')} stroke={flat ? '#8A96A3' : '#2BB673'} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        </svg>
        <div style={{fontWeight: 900, fontSize: 40, color: flat ? RED : '#2BB673', marginTop: -6}}>{flat ? 'STOPPED' : 'BEATING'}</div>
      </div>
    </div>
  );
};
/** a curtain of snow that hides a change of place at `at` (falls from the top) */
const WIPE_B = Array.from({length: 26}, (_, i) => ({x: -60 + (i % 13) * 92 + 30 * rnd(i * 2.7), r: 70 + 60 * rnd(i * 5.1), dy: 40 * rnd(i * 1.9)}));
const SnowWipe: React.FC<{t: number; at: number}> = ({t, at}) => {
  const u = seg(t, at - 0.34, at + 0.34);
  if (u <= 0 || u >= 1) return null;
  const H = 3600, top = lerp(-H - 60, 1980, eio(u));
  const edge = (y: number, flip: number) => WIPE_B.slice(flip ? 13 : 0, flip ? 26 : 13).map((b, i) => ({cx: b.x, cy: y + flip * b.dy - (1 - flip) * b.dy, r: b.r, i}));
  const circ = [...edge(top, 0), ...edge(top + H, 1)];
  const free = Array.from({length: 18}, (_, i) => ({cx: 1080 * rnd(i * 4.4), cy: top + H + 120 + 700 * rnd(i * 2.2), r: 14 + 22 * rnd(i * 7.7)}));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={-20} y={top} width={1120} height={H} fill={INK} />
      {circ.map((c) => <circle key={'o' + c.i + c.cy} cx={c.cx} cy={c.cy} r={c.r + 9} fill={INK} />)}
      <rect x={-20} y={top + 9} width={1120} height={H - 18} fill="#FFFFFF" />
      {circ.map((c) => <circle key={'f' + c.i + c.cy} cx={c.cx} cy={c.cy} r={c.r} fill="#FFFFFF" />)}
      {circ.map((c) => <path key={'h' + c.i + c.cy} d={`M ${c.cx - c.r * 0.5} ${c.cy + c.r * 0.3} A ${c.r * 0.6} ${c.r * 0.6} 0 0 0 ${c.cx + c.r * 0.3} ${c.cy + c.r * 0.55}`} stroke={SNOW_SH} strokeWidth={10} fill="none" strokeLinecap="round" />)}
      {free.map((b, i) => <circle key={'b' + i} cx={b.cx} cy={b.cy} r={b.r} fill="#FFFFFF" stroke={INK} strokeWidth={5} />)}
    </svg>
  );
};

// ---------- the cell X-rays ----------
const CELLS: {x: number; y: number; r: number}[] = [
  {x: -150, y: -110, r: 92}, {x: 30, y: -150, r: 86}, {x: 190, y: -60, r: 84}, {x: -190, y: 90, r: 86}, {x: -10, y: 50, r: 94}, {x: 160, y: 140, r: 82}, {x: 10, y: 230, r: 70},
];
const GAPS: P2[] = [[-60, -40], [100, -110], [100, 60], [-100, 160], [-260, -10], [80, 220], [250, 50], [-60, -220], [180, -200]];
/** a jagged ice crystal at p, size s */
const Crystal: React.FC<{p: P2; s: number; a: number; col?: string}> = ({p, s, a, col = '#E9F8FF'}) => s > 0.5 ? (
  <g transform={`translate(${P(p)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`}>
    <path d="M 0 -30 L 9 -9 L 30 -4 L 11 6 L 16 28 L 0 14 L -16 28 L -11 6 L -30 -4 L -9 -9 Z" fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 0 -22 L 0 10 M -18 -2 L 18 -2" stroke="#9FD3F0" strokeWidth={3} strokeLinecap="round" />
  </g>
) : null;
const Sugar: React.FC<{x: number; y: number; s: number; a: number}> = ({x, y, s, a}) => s > 0.05 ? (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})`}>
    <rect x={-11} y={-11} width={22} height={22} rx={3} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
    <path d="M -11 -4 L -4 -11 M 4 -11 L 11 -4" stroke="#C9D6E6" strokeWidth={2.5} />
  </g>
) : null;
/** mode 'frog': sugar fills the cells, ice grows only between them. mode 'you': ice grows inside the cells and they burst. */
const CellXRay: React.FC<{t: number; s: number; mode: 'frog' | 'you'; cx: number; cy: number; R: number; uid: string}> = ({t, s, mode, cx, cy, R, uid}) => {
  if (s < 0.01) return null;
  const sugarN = mode === 'frog' ? Math.round(8 * seg(t, T.sugar - 0.05, T.ice)) : 0;
  const gapIce = mode === 'frog' ? eout(seg(t, T.ice - 0.1, T.cells)) : 0.35 * seg(t, CUT_E, T.ice2);
  const inIce = mode === 'you' ? eio(seg(t, T.ice2, T.burst - 0.05)) : 0;
  const burst = mode === 'you' ? seg(t, T.burst, T.burst + 0.35) : 0;
  const sc = R / 330;
  return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${s * sc})`}}>
      <svg width={900} height={900} viewBox="-450 -450 900 900" style={{overflow: 'visible'}}>
        <clipPath id={`xc${uid}`}><circle r={330} /></clipPath>
        <circle r={348} fill={INK} />
        <g clipPath={`url(#xc${uid})`}>
          <rect x={-450} y={-450} width={900} height={900} fill={XBG} />
          {Array.from({length: 13}, (_, i) => <path key={i} d={`M ${-450 + i * 75} -450 V 450 M -450 ${-450 + i * 75} H 450`} stroke={XGRID} strokeWidth={3} />)}
          {/* ice between the cells */}
          {GAPS.map((g, i) => <Crystal key={'g' + i} p={g} s={gapIce * (0.9 + 0.5 * rnd(i * 2.1)) * (mode === 'frog' ? 1.3 : 1)} a={40 * rnd(i * 3.3) + 6 * Math.sin(t * 2 + i)} />)}
          {CELLS.map((c, i) => {
            const swell = 1 + 0.16 * inIce;
            if (burst > 0) {
              // burst: the wall breaks into pieces that fly out, the ice inside stays
              return <g key={i}>
                {Array.from({length: 6}, (_, k) => { const a0 = (k / 6) * Math.PI * 2 + rnd(i * 4.1), d = 40 * eout(burst);
                  const x = c.x + Math.cos(a0 + 0.5) * d, y = c.y + Math.sin(a0 + 0.5) * d, r = c.r * swell;
                  return <path key={k} d={`M ${(x + Math.cos(a0) * r).toFixed(1)} ${(y + Math.sin(a0) * r).toFixed(1)} A ${r} ${r} 0 0 1 ${(x + Math.cos(a0 + 0.8) * r).toFixed(1)} ${(y + Math.sin(a0 + 0.8) * r).toFixed(1)}`}
                    stroke={mixC(XLINE, '#FF8A73', 1 - burst * 0.4)} strokeWidth={9} fill="none" strokeLinecap="round" opacity={1 - 0.5 * burst} />; })}
                <Crystal p={[c.x, c.y]} s={2.2 + 0.4 * burst} a={20 * i} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a0 = (k / 8) * Math.PI * 2, r0 = c.r * 0.9, r1 = c.r * (1.1 + 0.5 * burst);
                  return <path key={'l' + k} d={`M ${(c.x + Math.cos(a0) * r0).toFixed(1)} ${(c.y + Math.sin(a0) * r0).toFixed(1)} L ${(c.x + Math.cos(a0) * r1).toFixed(1)} ${(c.y + Math.sin(a0) * r1).toFixed(1)}`}
                    stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={1 - burst} />; })}
              </g>;
            }
            const wob = 3 * Math.sin(t * 5 + i * 1.7);
            return <g key={i}>
              <ellipse cx={c.x} cy={c.y} rx={c.r * swell + wob} ry={c.r * swell - wob} fill={mode === 'you' && inIce > 0 ? mixC(CELL, '#7E4A63', inIce) : CELL} stroke={XLINE} strokeWidth={7} />
              <ellipse cx={c.x - c.r * 0.3} cy={c.y - c.r * 0.35} rx={c.r * 0.35} ry={c.r * 0.18} fill={CELL_HI} opacity={0.7} />
              <circle cx={c.x + c.r * 0.25} cy={c.y + c.r * 0.2} r={c.r * 0.22} fill="#5D78C2" stroke={XLINE} strokeWidth={3} />
              {Array.from({length: 8}, (_, k) => k < sugarN ? <Sugar key={'s' + k} x={c.x + Math.cos(k * 2.4 + i) * c.r * (0.25 + 0.4 * rnd(i * 9 + k))} y={c.y + Math.sin(k * 2.4 + i) * c.r * (0.25 + 0.4 * rnd(i * 7 + k))}
                s={popIn(t, T.sugar - 0.05 + (k / 8) * (T.ice - T.sugar), 0.2)} a={30 * rnd(i * 3 + k) + 4 * Math.sin(t * 3 + k)} /> : null)}
              {inIce > 0.02 ? <Crystal p={[c.x - 6, c.y - 4]} s={2.2 * inIce} a={20 * i + 10 * Math.sin(t * 2)} /> : null}
            </g>;
          })}
          <rect x={-450} y={((t * 520) % 900) - 450} width={900} height={14} fill="#9FD3FF" opacity={0.18} />
        </g>
        <circle r={330} fill="none" stroke="#3E6FB0" strokeWidth={20} />
      </svg>
    </div>
  );
};

// ====================================================================================================================
// the story over time
// ====================================================================================================================
const HIM_A = -70;
const SQ0 = 1.95, SQ1 = 2.32, POP = 2.86, LAND = 3.12;   // the huddle squeezes in, he pops out of the top
const CLUMP = 0.5;                                        // the snow clump flies for 0.5 s before it hits (at tau = 0)
type St = {him: GS; frost: number; himIce: number; blockK: number; crack: number; pens: PS[]; back: PS[]; squ: QS; frog: FS;
  bubble: {k: number; ice: number; y: number} | null; knock: number};
const sway = (tt: number, i: number) => 3 * Math.sin(tt * 2.2 + i * 1.3);

export const stateAt = (t: number): St => {
  const sh = shotOf(t);
  const tau = sh === 'F' ? t - TLAST : t;
  const him: GS = {...G0, x: HIM_A, y: -84, s: 1, mood: 'grin', look: [0.5, -0.1], tilt: 3 * Math.sin(tau * 2), hA: [-112, -92], hB: [112, -92], fA: [-32, 70], fB: [32, 70]};
  const pens: PS[] = [
    {x: -300, y: 0, s: 0.98, mood: 'happy', tilt: sway(tau, 0), flap: 0.2 + 0.2 * Math.sin(tau * 3), look: [0.6, 0], dir: 1},
    {x: 170, y: 0, s: 1.06, mood: 'smug', tilt: sway(tau, 1), flap: 0.15 + 0.15 * Math.sin(tau * 2.6 + 1), look: [-0.7, 0], dir: -1},
  ];
  const back: PS[] = [-560, -420, -150, 60, 330, 470].map((x, i) => ({x, y: -30, s: 0.82, mood: (i % 3 ? 'sleep' : 'happy') as PM, tilt: sway(tau, i + 3), flap: 0.1 + 0.1 * Math.sin(tau * 3 + i), look: [0, 0] as P2, dir: (i % 2 ? -1 : 1) as 1 | -1}));
  const st: St = {him, frost: 0, himIce: 0, blockK: 0, crack: 0, pens, back,
    squ: {x: 170, y: -112, s: 1, eye: 0, breathe: Math.sin(t * 2.4), frost: 0},
    frog: {x: 40, y: 0, s: 1.25, dir: -1, mood: 'sleep', fz: 0, sq: 0, tuck: 0},
    bubble: null, knock: 0};
  if (sh === 'A' || sh === 'F') {
    // frame 0: the clump has just WHUMPed into his chest - he grins, arms wide ("bring it")
    const whump = hit(tau, 0, 1, 7) * (tau >= 0 ? 1 : 0);
    him.sq = 0.5 * whump; him.tilt += -6 * whump;
    if (sh === 'A' && t >= SQ0) {
      const sqU = eio(seg(t, SQ0, SQ1)) * (1 - seg(t, POP - 0.02, POP + 0.02));
      const out = eio(seg(t, POP, LAND + 0.15));
      pens[0].x = lerp(-300, -186, eio(seg(t, SQ0, SQ1))) - 110 * out * 1.0 + 110 * out * 0;
      pens[1].x = lerp(170, 50, eio(seg(t, SQ0, SQ1)));
      if (t >= POP) { pens[0].x = lerp(-186, -300, out); pens[1].x = lerp(50, 170, out); }
      pens[0].mood = 'smug'; pens[1].mood = t < POP ? 'smug' : 'happy';
      him.hA = lp2(him.hA, [-36, -40], sqU); him.hB = lp2(him.hB, [36, -40], sqU);
      him.mood = sqU > 0.3 ? 'oof' : him.mood;
      him.puff = sqU;
      (him as GS & {squeeze?: number}).squeeze = sqU;
      if (t >= POP) {
        const air = Math.sin(Math.PI * seg(t, POP, LAND));
        him.y = -84 - 190 * air; him.mood = t < LAND ? 'shock' : 'grin';
        him.hA = lp2([-36, -40], [-112, -150], seg(t, POP, POP + 0.12)); him.hB = lp2([36, -40], [112, -150], seg(t, POP, POP + 0.12));
        if (t > LAND) { const u = seg(t, LAND, LAND + 0.15); him.hA = lp2([-112, -150], [-112, -92], u); him.hB = lp2([112, -150], [112, -92], u); }
        him.fA = [-40, 50]; him.fB = [40, 50];
        if (t > LAND) { him.fA = [-32, 70]; him.fB = [32, 70]; him.sq = 0.6 * hit(t, LAND, 1, 9); }
      }
    }
    if (sh === 'F') {
      // thumbs up on "back", then into the frame-0 pose
      const th = seg(t, T.back - 0.1, T.back + 0.12) * (1 - seg(t, TLAST - 0.62, TLAST - 0.42));
      him.hB = lp2(him.hB, [96, -140], th); if (th > 0.5) him.mood = 'proud';
      // the clump coming in: he braces just before it hits
      if (tau > -0.3) { him.mood = 'grin'; }
    }
    return st;
  }
  if (sh === 'B') {
    // curled up asleep beside the squirrel; frost creeps over both as their bodies cool
    const cool = eio(seg(t, T.body, T.freezing + 0.15));
    st.frost = cool; st.squ.frost = cool;
    const awake = t >= T.freeze - 0.05;
    st.him = {...G0, x: -150, y: -96, s: 1, mood: awake ? 'shock' : 'sleep', look: [0.8, -0.2], tilt: awake ? 4 : -8 + 2 * Math.sin(t * 2.4),
      hA: [-30, -52], hB: [34, -50], fA: [-44, 26], fB: [44, 26], puff: 0};
    st.squ.eye = awake ? 1 : 0;
    // the snore bubble grows, freezes and drops (CLINK)
    const b0 = W1 + 0.35, bf = 4.75, bd = 5.05;
    if (t > b0 && t < 6.3) {
      const grow = 0.4 + 0.6 * Math.abs(Math.sin((t - b0) * 3.2)) * (t < bf ? 1 : 0) + (t >= bf ? 1 : 0);
      const fall = t >= bd ? eio(seg(t, bd, bd + 0.32)) : 0;
      st.bubble = {k: Math.min(1, grow), ice: seg(t, bf - 0.08, bf + 0.08), y: fall};
    }
    return st;
  }
  if (sh === 'C' || sh === 'D') {
    st.him = {...G0, x: -190, y: -96, s: 1, mood: t < T.freezes ? 'happy' : t < T.solid ? 'shock' : 'focus', look: [0.9, 0.1], tilt: 6,
      hA: [-60, -20], hB: [40, -30], fA: [-44, 26], fB: [44, 26], puff: 0};
    st.frog.mood = t < T.freezes ? 'smug' : 'sleep';
    st.frog.fz = eio(seg(t, T.freezes - 0.05, T.solid + 0.1));
    st.frog.sq = 0.5 * hit(t, T.solid + 0.02, 1, 10);
    // he knocks on it: TINK TINK
    const k1 = T.solid + 0.25, k2 = k1 + 0.22;
    const reach = eio(seg(t, k1 - 0.2, k1)) * (1 - eio(seg(t, k2 + 0.15, k2 + 0.4)));
    const tap = Math.max(hit(t, k1, 1, 18) * (t >= k1 ? 1 : 0), hit(t, k2, 1, 18) * (t >= k2 ? 1 : 0));
    st.him.hB = lp2([40, -30], [98 - 14 * tap, -52], reach);
    st.knock = reach;
    if (t > T.heart) { st.him.mood = t >= T.stops ? 'worry' : 'focus'; }
    if (sh === 'D') st.him.mood = 'worry';
    return st;
  }
  // E: frozen in an ice block; the thawed frog beside him hops onto the block
  const burst = seg(t, T.burst, T.burst + 0.2);
  st.him = {...G0, x: -70, y: -84, s: 1, mood: 'shock', look: [0.6, -0.4], tilt: -4, hA: [-104, -150], hB: [104, -150], fA: [-34, 70], fB: [34, 70], puff: 0,
    body: mixC('#FFFFFF', ICE_BODY, 1)};
  st.himIce = 1; st.blockK = 1; st.crack = burst;
  st.him.sq = 0.3 * hit(t, T.burst, 1, 9) * (t >= T.burst ? 1 : 0);
  const H0 = 15.82, H1 = 16.04;
  const hop = seg(t, H0, H1);
  st.frog = {x: lerp(250, -40, eio(hop)), y: -(Math.sin(Math.PI * hop) * 160 + 420 * eio(hop)) + (t > H1 ? 0 : 0), s: 0.9, dir: -1, mood: t > H1 + 0.05 ? 'smug' : 'happy', fz: 0,
    sq: t > H1 ? 0.6 * Math.exp(-7 * (t - H1)) : 0, tuck: hop > 0 && hop < 1 ? 1 : 0};
  return st;
};

// ---------- camera ----------
const OPEN: Key = {t: 0, x: 20, y: -268, k: 2.15};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'F') return camAt([{t: W3, x: 30, y: -262, k: 2.25}, {t: TLAST - 0.5, x: 22, y: -266, k: 2.18}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: SQ0, x: 10, y: -276, k: 2.25}, {t: POP, x: 0, y: -300, k: 2.3}, {t: W1 - 0.001, x: 0, y: -300, k: 2.2},     // A: the blizzard
    {t: W1, x: 0, y: -210, k: 1.95}, {t: T.freezing, x: 0, y: -196, k: 2.15}, {t: W2 - 0.001, x: -10, y: -190, k: 2.25},   // B: the burrow
    {t: W2, x: -60, y: -190, k: 1.95}, {t: T.solid, x: -60, y: -150, k: 2.15}, {t: CUT_D - 0.001, x: -55, y: -150, k: 2.2}, // C: the frog
    {t: CUT_D, x: 60, y: -80, k: 3.0}, {t: CUT_E - 0.001, x: 60, y: -80, k: 3.1},                                           // D: X-ray over the frog
    {t: CUT_E, x: 40, y: -420, k: 1.75}, {t: T.burst, x: 30, y: -430, k: 1.8}, {t: W3 - 0.001, x: 20, y: -440, k: 1.74},    // E: him in the block
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const ColdScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<St>; thumbShot?: Shot}> =
  ({t, uid = 'm', thumb, camK, thumbS, thumbShot}) => {
  const sh = thumbShot ?? shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'F' ? t - TLAST : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(tau, 0, 7, 8) * (tau >= 0 ? 1 : 0) + hit(t, LAND, 6, 8) + hit(t, T.solid, 5, 9) + hit(t, T.burst, 12, 7) + hit(t, 16.04, 5, 9);
  const sh0 = shake(t, sh === 'F' ? hit(tau, 0, 7, 8) * (tau >= 0 ? 1 : 0) : hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const blizzard = sh === 'A' || sh === 'F', burrow = sh === 'B', forest = sh === 'C' || sh === 'D' || sh === 'E';
  const sqz = (g as GS & {squeeze?: number}).squeeze ?? 0;
  const feetY = g.y + 80;
  const guyTf = `translate(${g.x} ${feetY}) scale(${(1 - 0.3 * sqz).toFixed(3)} ${(1 + 0.1 * sqz).toFixed(3)}) translate(${-g.x} ${-feetY})`;
  // frost on him (burrow): little crystals round his head + a blue tint on the body
  const frostG = burrow ? {...g, body: mixC('#FFFFFF', '#D3ECF8', S.frost)} : g;
  const head = headPt(frostG, [0, 0]);
  // the snow clump (A / F): flies in from the right for CLUMP s and bursts on his chest at tau = 0
  const chest: P2 = [g.x + 6, g.y - 60];
  const clumpU = blizzard ? seg(tau, -CLUMP, 0) : 0;
  const clumpP: P2 = lp2([g.x + 520, g.y - 260], chest, clumpU);
  const splatU = blizzard && tau >= 0 ? seg(tau, 0, 0.45) : -1;
  const sk = {
    notCold: popIn(t, 0.42, 0.22) * inS(t, 0.42, SQ0 - 0.05) * (sh === 'A' ? 1 : 0),
    forty: popIn(t, T.forty, 0.22) * inS(t, T.forty, SQ0 + 2) * 0,
    squish: pulse(t, SQ1 - 0.05, 0.5) * (sh === 'A' ? 1 : 0),
    pop: pulse(t, POP, 0.36) * (sh === 'A' ? 1 : 0),
    zzz: burrow && t < 4.6 ? 1 : 0,
    clink: pulse(t, 5.38, 0.5),
    below: popIn(t, T.freezing + 0.1, 0.24) * inS(t, T.freezing + 0.1, T.freeze - 0.05),
    notFrozen: popIn(t, T.freeze, 0.24) * inS(t, T.freeze, W2),
    solid: popIn(t, T.solid, 0.24) * inS(t, T.solid, T.heart - 0.1),
    tink: pulse(t, T.solid + 0.25, 0.55),
    weeks: popIn(t, T.weeks, 0.26) * inS(t, T.weeks, CUT_D),
    burst: popIn(t, T.burst, 0.2) * inS(t, T.burst, W3),
    hop: pulse(t, 16.04, 0.4),
  };
  const bubbleK = sh === 'F' ? popIn(tau, -0.42, 0.3) : 1;
  const xrFrog = sh === 'D' ? popIn(t, CUT_D, 0.3) : 0;
  const xrYou = sh === 'E' ? popIn(t, T.yours - 0.05, 0.3) : 0;
  const heartS = sh === 'C' ? popIn(t, T.heart - 0.08, 0.28) : 0;
  const bg = blizzard ? SKY_A : burrow ? SOIL : FOREST;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: bg}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {blizzard ? <>
        <Layer cam={cam} z={3000} paper={false}><Sky col={SKY_A} /></Layer>
        <Layer cam={cam} z={2200} paper={false}><IceRidges /></Layer>
        <Layer cam={cam} z={1500} paper={false}><Snowfall t={tau} n={40} vx={-900} vy={260} seed={7} r={6} streak /></Layer>
        <Layer cam={cam} z={1300}>{S.back.map((p, i) => <Penguin key={i} p={p} />)}</Layer>
        <Layer cam={cam} z={1000}>
          <SnowGround />
          <Penguin p={S.pens[0]} />
          <W><g transform={guyTf}><Guy t={tau} g={g} /></g></W>
          {/* snow stuck on him from earlier gusts */}
          <W>{[[24, -40], [-40, 30]].map(([x, y], i) => <ellipse key={i} cx={g.x + x} cy={g.y + y} rx={18} ry={11} fill="#FFFFFF" stroke={INK} strokeWidth={4} />)}</W>
          <Penguin p={S.pens[1]} />
        </Layer>
        <Layer cam={cam} z={1000} paper={false}>
          {clumpU > 0 && clumpU < 1 ? <W><circle cx={clumpP[0]} cy={clumpP[1]} r={36} fill="#FFFFFF" stroke={INK} strokeWidth={6} /></W> : null}
          {splatU >= 0 && splatU < 1 ? <W>{Array.from({length: 9}, (_, i) => { const a = (i / 9) * Math.PI * 2 + 0.3, d = 30 + 120 * eout(splatU);
            return <circle key={i} cx={chest[0] + Math.cos(a) * d} cy={chest[1] + Math.sin(a) * d * 0.8} r={(18 - 8 * splatU) * (0.7 + 0.5 * rnd(i))} fill="#FFFFFF" stroke={INK} strokeWidth={4} opacity={1 - splatU * 0.6} />; })}
            <ellipse cx={chest[0]} cy={chest[1]} rx={46 * (1 - 0.4 * splatU)} ry={30 * (1 - 0.4 * splatU)} fill="#FFFFFF" stroke={INK} strokeWidth={5} /></W> : null}
          <Snowfall t={tau} n={50} vx={-1100} vy={320} seed={3} r={9} />
        </Layer>
      </> : null}
      {burrow ? <>
        <Layer cam={cam} z={1000}>
          <Burrow t={t} />
          <Squirrel q={S.squ} />
          <Guy t={t} g={frostG} />
          <W>{S.frost > 0.05 ? Array.from({length: 9}, (_, i) => { const a = -Math.PI * 0.95 + Math.PI * 0.9 * (i / 8), r = 68;
            return <Flake key={i} x={head[0] + Math.cos(a) * r} y={head[1] + Math.sin(a) * r} s={9 * clamp(S.frost * 1.5 - (i % 3) * 0.2)} />; }) : null}</W>
          {S.bubble ? (() => { const b = S.bubble; const nose = headPt(frostG, [30, 22]);
            const bx = nose[0] + 40 * b.k, by = nose[1] - 10 + lerp(0, -nose[1] - 70, b.y);
            return <W><circle cx={bx} cy={by} r={8 + 34 * b.k} fill={mixC('#DFF4FF', ICE, b.ice)} fillOpacity={b.ice > 0.5 ? 0.95 : 0.55} stroke={INK} strokeWidth={5} />
              {b.ice > 0.5 ? <path d={`M ${bx - 20} ${by - 10} l 14 -10 M ${bx + 4} ${by + 14} l 14 -8`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
                : <path d={`M ${bx - 18} ${by - 12} a 20 20 0 0 1 16 -12`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />}</W>; })() : null}
        </Layer>
      </> : null}
      {forest ? <>
        <Layer cam={cam} z={2400} paper={false}><Sky col={FOREST} /><ForestBack /></Layer>
        <Layer cam={cam} z={1000}>
          <LeafFloor />
          {sh === 'E' ? <>
            <W><g><Guy t={t} g={g} /></g></W>
            <IceBlock x0={-230} x1={90} y0={-410} y1={10} crack={S.crack} />
          </> : <Guy t={t} g={g} />}
          <Frog f={S.frog} t={t} />
        </Layer>
        <Layer cam={cam} z={1000} paper={false}><Snowfall t={t} n={30} vx={-60} vy={150} seed={11} r={7} /></Layer>
      </> : null}
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' ? <>
          <Txt x={130} y={-470} s={sk.notCold} text="NOT COLD" size={50} rot={-6} fill={GOLD} />
          <Txt x={30} y={-460} s={sk.squish} text="SQUISH" size={54} rot={-6} fill="#FFFFFF" />
          <Txt x={HIM_A} y={-560} s={sk.pop} text="POP" size={58} rot={8} fill={GOLD} />
        </> : null}
        {burrow ? <>
          {sk.zzz ? [0, 1, 2].map((i) => { const u = ((t - W1) * 0.9 + i / 3) % 1; return <Txt key={i} x={-90 + 40 * u + 24 * i} y={-380 - 100 * u} s={(1 - u) * 0.9} text="Z" size={44 + 10 * i} fill="#FFFFFF" />; }) : null}
          <Txt x={-40} y={-30} s={sk.clink} text="CLINK" size={40} rot={-8} fill="#FFFFFF" />
          <Txt x={10} y={-470} s={sk.below} text="BELOW FREEZING" size={40} rot={-4} fill="#9FD8FF" />
          <Txt x={110} y={-260} s={sk.notFrozen} text="NOT FROZEN" size={44} rot={5} fill={GOLD} />
        </> : null}
        {sh === 'C' ? <>
          <Txt x={30} y={-300} s={sk.solid} text="SOLID" size={60} rot={-6} fill="#9FD8FF" />
          <Txt x={-30} y={-236} s={sk.tink} text="TINK TINK" size={40} rot={6} fill="#FFFFFF" />
        </> : null}
        {sh === 'E' ? <Txt x={210} y={-470} s={sk.hop} text="HOP" size={46} rot={8} fill={GOLD} /> : null}
      </Layer>}
      {thumb ? null : <>
        <Counter t={t} tau={tau} />
        <HeartBox t={t} s={heartS} />
        {sh === 'C' ? <Big text="FOR WEEKS" left={760} top={930} s={sk.weeks} size={92} rot={-4} color={GOLD} /> : null}
        {sh === 'D' ? <>
          <CellXRay t={t} s={xrFrog} mode="frog" cx={540} cy={910} R={330} uid={uid + 'f'} />
          <Big text="X-RAY: WOOD FROG" left={540} top={505} s={xrFrog} size={58} rot={-2} />
          <Big text="SUGAR" left={330} top={1330} s={popIn(t, T.sugar, 0.24)} size={104} rot={-6} color="#FFFFFF" />
          <Big text="ICE STAYS OUT" left={600} top={1440} s={popIn(t, T.cells - 0.05, 0.24)} size={78} rot={3} color={GOLD} />
        </> : null}
        {sh === 'E' ? <>
          <CellXRay t={t} s={xrYou} mode="you" cx={560} cy={760} R={230} uid={uid + 'y'} />
          {xrYou > 0.01 ? <Big text="YOUR CELLS" left={560} top={1018} s={xrYou} size={56} rot={2} /> : null}
          <Big text="BURST" left={330} top={560} s={sk.burst} size={110} rot={-8} color={RED} />
        </> : null}
        <SnowWipe t={t} at={W1} /><SnowWipe t={t} at={W2} /><SnowWipe t={t} at={W3} />
        {sh === 'A' || sh === 'F' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={sh === 'F' ? Math.max(0, tau) : t} text="what if you could survive the cold like a frog??" handle="@snowday_doodle" likes="2.9K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so + 0.05} until={TLAST - 0.75} text="Could you take minus forty?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const coldCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -32): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const wind: Cue[] = [0, 3.0].map((at) => ({f: 'wind.wav', at, db: -24, to: Math.min(3.6, W1 + 0.2 - at)} as Cue));
  const cues: Cue[] = [
    ...wind,
    // frame 0: a gust and the snow clump WHUMPs into his chest
    {f: 'whoosh.wav', at: 0, db: -12}, {f: 'snowball.wav', at: 0, db: -6}, {f: 'thud.wav', at: 0.01, db: -16},
    ...ticks(0.3, T.forty - 0.05, 12), {f: 'ding.mp3', at: T.forty, db: -20}, {f: 'pop.wav', at: 0.42, db: -26},
    // the huddle squeezes in, POP
    {f: 'footsteps.mp3', at: SQ0 - 0.05, db: -26, to: 0.4}, {f: 'squeak.wav', at: SQ1 - 0.05, db: -20}, {f: 'squelch.wav', at: SQ1, db: -22},
    {f: 'pop.wav', at: POP, db: -12}, {f: 'slide_up.wav', at: POP, db: -24, to: 0.3}, {f: 'thud.wav', at: LAND, db: -16}, {f: 'crowd_laugh.wav', at: POP + 0.12, db: -26, to: 0.75},
    // wipe -> the burrow
    {f: 'whoosh.wav', at: W1 - 0.2, db: -20}, {f: 'snowball.wav', at: W1 - 0.05, db: -24},
    {f: 'snore.mp3', at: W1 + 0.3, db: -27, to: 1.3}, {f: 'ice_crack.wav', at: 4.72, db: -24, to: 0.4}, {f: 'shing.wav', at: 4.76, db: -28},
    {f: 'clack.wav', at: 5.38, db: -18}, {f: 'crowd_laugh.wav', at: 5.5, db: -30, to: 0.6},
    ...ticks(T.body, T.freezing + 0.12, 12), {f: 'ice_crack.wav', at: T.freezing + 0.12, db: -24, to: 0.6}, {f: 'pop.wav', at: T.freezing + 0.12, db: -24},
    {f: 'shimmer.wav', at: T.freeze, db: -24}, {f: 'gasp.wav', at: T.freeze + 0.05, db: -26},
    // wipe -> the forest floor; the frog freezes solid, TINK TINK, the heart stops
    {f: 'whoosh.wav', at: W2 - 0.2, db: -20}, {f: 'snowball.wav', at: W2 - 0.05, db: -24}, {f: 'wind.wav', at: W2, db: -34, to: CUT_E + 2.9 - W2},
    {f: 'frog_croak.wav', at: T.frog + 0.05, db: -22}, {f: 'ice_crack.wav', at: T.freezes, db: -18, to: 0.9}, {f: 'crack.wav', at: T.solid, db: -18},
    {f: 'clack.wav', at: T.solid + 0.25, db: -16}, {f: 'clack.wav', at: T.solid + 0.47, db: -16}, {f: 'shing.wav', at: T.solid + 0.3, db: -28},
    ...[T.heart - 0.05, T.heart + 0.8].filter((a) => a < T.stops).map((a) => ({f: 'heartbeat_fast.wav', at: a, db: -22, to: Math.min(0.8, T.stops - a)} as Cue)),
    {f: 'beep.wav', at: T.stops, db: -20}, {f: 'beep.wav', at: T.stops + 0.18, db: -20}, {f: 'beep.wav', at: T.stops + 0.36, db: -20},
    {f: 'page_flip.wav', at: T.weeks - 0.1, db: -24}, {f: 'pop.wav', at: T.weeks, db: -24},
    // X-ray: frog cells, sugar, ice outside
    {f: 'zap.wav', at: CUT_D - 0.04, db: -26, to: 0.4}, {f: 'scanner.wav', at: CUT_D, db: -32, to: 2.0},
    ...Array.from({length: 6}, (_, i) => ({f: 'pop.wav', at: T.sugar + i * 0.11, db: -28} as Cue)),
    {f: 'ice_crack.wav', at: T.ice, db: -24, to: 0.9}, {f: 'correct.wav', at: T.cells, db: -24},
    // him in the ice block; his cells burst; the block cracks; the frog hops on (laugh)
    {f: 'whoosh.wav', at: CUT_E - 0.04, db: -24}, {f: 'ice_crack.wav', at: CUT_E, db: -18, to: 0.7},
    {f: 'zap.wav', at: T.yours - 0.05, db: -28, to: 0.4}, {f: 'scanner.wav', at: T.yours, db: -34, to: 2.0},
    {f: 'ice_crack.wav', at: T.ice2, db: -24, to: 1.4}, {f: 'stretch.wav', at: T.inside, db: -22},
    {f: 'crack.wav', at: T.burst, db: -10}, {f: 'pop.wav', at: T.burst, db: -16}, {f: 'pop.wav', at: T.burst + 0.06, db: -18}, {f: 'pop.wav', at: T.burst + 0.12, db: -20},
    {f: 'wrong.wav', at: T.burst + 0.1, db: -26, to: 0.5},
    {f: 'boing.wav', at: 15.82, db: -22}, {f: 'clack.wav', at: 16.04, db: -18}, {f: 'crowd_laugh.wav', at: 16.07, db: -24, to: 0.8},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 6})),
    // wipe back to the penguins; a gust builds into the frame-0 WHUMP (the next loop's first sound)
    {f: 'whoosh.wav', at: W3 - 0.2, db: -20}, {f: 'snowball.wav', at: W3 - 0.05, db: -24},
    {f: 'wind.wav', at: W3 + 0.1, db: -24, to: TLAST - W3 - 0.1}, {f: 'shimmer.wav', at: T.back + 0.05, db: -26},
    {f: 'whoosh.wav', at: TLAST - 0.45, db: -22},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const ColdFx: React.FC = () => <SoundLayer cues={coldCues()} />;
export const ColdVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<ColdScene t={0} uid="s" />}>
        <ColdScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="cold/vo/tight.mp3" voiceAt={0.1} cues={coldCues()} />
    </AbsoluteFill>
  );
};
export const ColdWide: React.FC = () => <WideFit.Provider value={0.72}><ColdVideo /></WideFit.Provider>;
void smoothD; void eout;
