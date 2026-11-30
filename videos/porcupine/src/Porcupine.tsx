// "What if you had a porcupine's quills?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: in a park a dog's jaws are clamped on his quilly arm (CHOMP); 0.18 it yelps off with a nose full of quills while he
// grins beside the smug porcupine up on a branch (the power at its best). 1.64 he laughs, steps back, trips and sits down hard:
// 2.75 THUD, close-up 2.78: his own quills stab his rear (STAB, an X-ray flash of the quills pointing into him), he rockets up
// (BOING). 4.24 wide: the dog sobs with its quilled nose, nothing comes near him (NO BITES). 6.30 the porcupine reaches for a leaf,
// the branch SNAPs, it falls 7.30-7.75 (WHUMP) and sits up with its own quills in its paws (EVEN IT, OUCH, laugh). 10.45 ZOOM: ONE
// QUILL - backward BARBS; it slides into skin with HALF THE PUSH. 14.60 a quill in his arm and a pair of pliers: the skin tents,
// PULL x1 -> x4, POP. 17.50 a bench: he goes to sit, freezes (NEVER), stands; the dog sneaks back and lunges -> the loop push.
// Comment bubble opener, CTA, CommentAsk (no either/or ending).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, Star, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, rnd,
  shake, hit, WideFit, LoopOut, LOOP_DUR, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, Sky} from './lib/kit';
import {Guy, GS, G0, HIPY, NECK, P2, P, lp2, inS, pulse, Txt, Tube, smoothD, GOLD, RED, XNAVY, WOOD, WOOD_DK, WOOD_LT, HA_REST, HB_REST} from './rig';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.24, the rest at 1.12; refined with scripts/refine_words.py).
// Last word ends 19.41 s; + 0.86 s for the loop push.
export const DURATION = 20.27;
export const T = {
  get: 0.12, quills: 0.96, fall: 2.27, stab: 3.04, nothing: 4.38, bite: 5.04, but: 6.39, porcupines: 6.53, fall2: 7.15, trees: 7.64,
  land: 8.40, own: 9.06, quills2: 9.25, each: 10.60, barbs: 11.57, slides: 13.11, half: 13.66, push: 13.93, takes: 14.98, four: 15.23,
  pull: 15.71, out: 16.10, so: 17.64, never: 18.57, sits: 18.80, down: 19.07, cta: 12.55,
};
const PUSH_T = DURATION - LOOP_DUR;
const S2 = 2.76, S3 = 4.24, S4 = 6.30, S5 = 10.45, S6 = 14.60, S7 = 17.50;
const YELP = 0.18, TRIP = 1.95, SIT = 2.75, JUMP0 = 3.42, JUMP1 = 4.10;
const SNAP = 7.30, WHUMP = 7.75, SITUP = 8.45, POKE = 9.20;
const SLIDE0 = 13.10, SLIDE1 = 13.90, PULL0 = 14.80, PULL1 = 16.62, OUT = 16.70;
const WALK1 = 18.30, BEND1 = 18.78, UP1 = 19.12, SNEAK0 = 19.20, LUNGE = 19.62;

const GRASS = '#BFE39C', GRASS_DK = '#86C266', BARK = '#9A6A43', BARK_DK = '#77502F', LEAF = '#7DBE5C', LEAF_DK = '#5E9E43';
const PORC = '#6E5544', PORC_DK = '#4E3B2F', PORC_LT = '#A88A70', QUILL = '#F3E6C8', QTIP = '#3A2E26';
const DOG = '#D9A35E', DOG_DK = '#B07B3C', DOG_LT = '#F4DDB8', SKIN = '#F5C3B2', SKIN_DK = '#E39C88';
const METAL = '#9AA3B0', METAL_DK = '#6B7480', HANDLE = '#E2453C';

const Spike: React.FC<{x: number; y: number; a: number; L: number; w?: number}> = ({x, y, a, L, w = 5}) => {
  const r = (a * Math.PI) / 180, ex = x + Math.cos(r) * L, ey = y + Math.sin(r) * L, nx = -Math.sin(r) * w, ny = Math.cos(r) * w;
  const tx = x + Math.cos(r) * L * 0.62, ty = y + Math.sin(r) * L * 0.62;
  return <g><path d={`M ${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)} Z`} fill={QUILL} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d={`M ${(tx + nx * 0.4).toFixed(1)} ${(ty + ny * 0.4).toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${(tx - nx * 0.4).toFixed(1)} ${(ty - ny * 0.4).toFixed(1)} Z`} fill={QTIP} /></g>;
};

// ---------- the park ----------
const TREE_X = -250, BR_Y = -330;
const Park: React.FC<{t: number; snap: number; bench: boolean}> = ({t, snap, bench}) => (
  <W><g>
    <rect x={-3000} y={0} width={6000} height={3000} fill={GRASS} />
    <path d="M -3000 0 H 3000" stroke={INK} strokeWidth={6} />
    {Array.from({length: 40}, (_, i) => { const x = -1400 + i * 70 + 20 * rnd(i), y = 18 + 60 * rnd(i * 3.1);
      return <path key={i} d={`M ${x} ${y} l -5 -11 M ${x} ${y} l 0 -14 M ${x} ${y} l 5 -11`} stroke={GRASS_DK} strokeWidth={3.5} fill="none" strokeLinecap="round" />; })}
    {/* the tree */}
    <path d={`M ${TREE_X - 34} 0 C ${TREE_X - 24} -150 ${TREE_X - 30} -300 ${TREE_X - 20} -440 L ${TREE_X + 22} -440 C ${TREE_X + 28} -300 ${TREE_X + 26} -150 ${TREE_X + 38} 0 Z`} fill={BARK} stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
    <path d={`M ${TREE_X - 6} -60 q 6 -40 0 -80 M ${TREE_X + 10} -220 q -6 -30 2 -60`} stroke={BARK_DK} strokeWidth={4} fill="none" strokeLinecap="round" />
    {/* the branch: the outer half snaps down */}
    <path d={`M ${TREE_X + 14} ${BR_Y + 14} L ${TREE_X + 100} ${BR_Y + 4}`} stroke={INK} strokeWidth={28} strokeLinecap="round" />
    <path d={`M ${TREE_X + 14} ${BR_Y + 14} L ${TREE_X + 100} ${BR_Y + 4}`} stroke={BARK} strokeWidth={17} strokeLinecap="round" />
    <g transform={`rotate(${(62 * snap).toFixed(1)} ${TREE_X + 100} ${BR_Y + 4})`}>
      <path d={`M ${TREE_X + 100} ${BR_Y + 4} L ${TREE_X + 210} ${BR_Y - 6}`} stroke={INK} strokeWidth={24} strokeLinecap="round" />
      <path d={`M ${TREE_X + 100} ${BR_Y + 4} L ${TREE_X + 210} ${BR_Y - 6}`} stroke={BARK} strokeWidth={13} strokeLinecap="round" />
      {[[TREE_X + 214, BR_Y - 16], [TREE_X + 190, BR_Y - 26]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={16} ry={9} transform={`rotate(-30 ${x} ${y})`} fill={LEAF} stroke={INK} strokeWidth={4} />)}
    </g>
    {snap > 0.5 ? <path d={`M ${TREE_X + 92} ${BR_Y - 4} l 8 8 l -6 6 l 10 6`} stroke={INK} strokeWidth={4} fill="none" /> : null}
    {[[TREE_X - 90, -500, 100], [TREE_X + 60, -510, 95], [TREE_X - 10, -600, 120], [TREE_X - 140, -590, 80], [TREE_X + 120, -600, 80]].map(([x, y, r], i) => <circle key={'o' + i} cx={x} cy={y} r={r + 7} fill={INK} />)}
    {[[TREE_X - 90, -500, 100], [TREE_X + 60, -510, 95], [TREE_X - 10, -600, 120], [TREE_X - 140, -590, 80], [TREE_X + 120, -600, 80]].map(([x, y, r], i) => <circle key={'i' + i} cx={x} cy={y} r={r} fill={i % 2 ? LEAF : LEAF_DK} />)}
    {/* the bench */}
    {bench ? <g transform="translate(230 0)">
      {[-80, 80].map((x) => <rect key={x} x={x - 8} y={-88} width={16} height={88} fill={METAL_DK} stroke={INK} strokeWidth={5} />)}
      <rect x={-118} y={-104} width={236} height={22} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
      <rect x={-118} y={-170} width={236} height={20} rx={6} fill={WOOD} stroke={INK} strokeWidth={6} />
      <rect x={-118} y={-142} width={236} height={20} rx={6} fill={WOOD_LT} stroke={INK} strokeWidth={6} />
      {[-90, 90].map((x) => <rect key={'b' + x} x={x - 6} y={-170} width={12} height={70} fill={METAL_DK} stroke={INK} strokeWidth={4} />)}
    </g> : null}
  </g></W>
);

// ---------- the porcupine (front view, sitting; origin at its bottom) ----------
type PMood = 'smug' | 'ouch' | 'shock' | 'happy';
type PS = {x: number; y: number; rot: number; s: number; mood: PMood; reach: number; stuck: number; sq: number};
const Porky: React.FC<{t: number; p: PS}> = ({t, p}) => {
  const m = p.mood;
  const quills = Array.from({length: 17}, (_, i) => { const a = -200 + i * 13.5; return {a, L: 66 + 18 * Math.sin(i * 1.9) ** 2}; });
  return (
    <W><g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(1)}) scale(${(p.s * (1 + 0.15 * p.sq)).toFixed(3)} ${(p.s * (1 - 0.15 * p.sq)).toFixed(3)})`}>
      {quills.map((q, i) => <Spike key={i} x={Math.cos((q.a * Math.PI) / 180) * 40} y={-70 + Math.sin((q.a * Math.PI) / 180) * 40} a={q.a + 3 * Math.sin(t * 2 + i)} L={q.L} w={7} />)}
      <ellipse cx={0} cy={-66} rx={68} ry={64} fill={PORC} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={0} cy={-50} rx={40} ry={40} fill={PORC_LT} />
      {[-1, 1].map((sd) => <ellipse key={'f' + sd} cx={sd * 34} cy={-4} rx={20} ry={10} fill={PORC_DK} stroke={INK} strokeWidth={5} />)}
      {/* face */}
      <ellipse cx={0} cy={-104} rx={44} ry={36} fill={PORC_LT} stroke={INK} strokeWidth={5.5} />
      {[-1, 1].map((sd) => <circle key={'ear' + sd} cx={sd * 42} cy={-128} r={11} fill={PORC_DK} stroke={INK} strokeWidth={5} />)}
      {m === 'ouch' ? [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 22 + 7 * sd} -120 L ${sd * 14} -113 L ${sd * 22 + 7 * sd} -106`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />)
        : m === 'happy' ? [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 17 - 8} -110 Q ${sd * 17} -120 ${sd * 17 + 8} -110`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />)
        : [-1, 1].map((sd) => <g key={sd}><circle cx={sd * 17} cy={-114} r={m === 'shock' ? 9 : 7.5} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} /><circle cx={sd * 17 + 1} cy={-113} r={4} fill={INK} />
          {m === 'smug' ? <path d={`M ${sd * 17 - 9} -116 L ${sd * 17 + 9} -116 L ${sd * 17 + 9} -122 L ${sd * 17 - 9} -122 Z`} fill={PORC_LT} /> : null}
          {m === 'smug' ? <path d={`M ${sd * 17 - 9} -116 L ${sd * 17 + 9} -116`} stroke={INK} strokeWidth={3.5} /> : null}</g>)}
      <ellipse cx={0} cy={-98} rx={9} ry={6.5} fill={INK} />
      {m === 'smug' ? <path d="M -14 -86 Q 2 -78 16 -90" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        : m === 'ouch' ? <ellipse cx={0} cy={-82} rx={9} ry={7} fill="#5A2328" stroke={INK} strokeWidth={3.5} />
        : m === 'shock' ? <ellipse cx={0} cy={-82} rx={6} ry={8} fill="#5A2328" stroke={INK} strokeWidth={3.5} />
        : <path d="M -14 -88 Q 0 -76 14 -88" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {/* paws: the right one reaches up for a leaf */}
      <path d={`M -24 -60 L -30 ${-40}`} stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d="M -24 -60 L -30 -40" stroke={PORC_DK} strokeWidth={8} strokeLinecap="round" />
      <path d={`M 24 -60 L ${lerp(30, 60, p.reach).toFixed(1)} ${lerp(-40, -150, p.reach).toFixed(1)}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <path d={`M 24 -60 L ${lerp(30, 60, p.reach).toFixed(1)} ${lerp(-40, -150, p.reach).toFixed(1)}`} stroke={PORC_DK} strokeWidth={8} strokeLinecap="round" />
      {/* its own quills stuck in its paws and cheek */}
      {p.stuck > 0.01 ? <g transform={`scale(1)`} opacity={p.stuck}>
        <Spike x={-30} y={-40} a={-140} L={44} w={6} /><Spike x={34} y={-44} a={-40} L={46} w={6} /><Spike x={-36} y={-100} a={-160} L={40} w={6} />
      </g> : null}
    </g></W>
  );
};

// ---------- the dog (side view, facing left; origin on the ground under its middle) ----------
type DMood = 'angry' | 'yelp' | 'sob' | 'sly';
type DS = {x: number; y: number; s: number; mood: DMood; jaw: number; lean: number; run: number; nose: number; flip: boolean};
const Dog: React.FC<{t: number; d: DS}> = ({t, d}) => {
  const m = d.mood;
  const legs = [[-46, 1], [-26, -1], [40, 1], [60, -1]].map(([x, ph], i) => {
    const sw = d.run > 0 ? 22 * Math.sin(t * 22 + i * 1.6) : 0;
    return <g key={i}><path d={`M ${x} -60 L ${x + sw * ph} -6`} stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d={`M ${x} -60 L ${x + sw * ph} -6`} stroke={i % 2 ? DOG_DK : DOG} strokeWidth={13} strokeLinecap="round" /></g>;
  });
  const wag = 16 * Math.sin(t * (m === 'sly' ? 6 : 14));
  return (
    <W><g transform={`translate(${d.x.toFixed(1)} ${d.y.toFixed(1)}) scale(${(d.flip ? -1 : 1) * d.s} ${d.s}) rotate(${d.lean.toFixed(1)})`}>
      <path d={`M 70 -84 Q 100 ${-110 + wag} 116 ${-130 + wag}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={`M 70 -84 Q 100 ${-110 + wag} 116 ${-130 + wag}`} stroke={DOG} strokeWidth={8} fill="none" strokeLinecap="round" />
      {legs}
      <ellipse cx={8} cy={-78} rx={80} ry={36} fill={DOG} stroke={INK} strokeWidth={6.5} />
      <ellipse cx={-10} cy={-66} rx={46} ry={16} fill={DOG_LT} />
      {/* head */}
      <g transform="translate(-74 -112)">
        <ellipse cx={0} cy={0} rx={40} ry={36} fill={DOG} stroke={INK} strokeWidth={6} />
        {/* lower jaw (opens about its back corner) */}
        <g transform={`rotate(${(-28 * d.jaw).toFixed(1)} -10 16)`}>
          <path d="M -10 10 L -64 18 Q -70 28 -60 32 L -6 30 Z" fill={DOG_LT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {d.jaw > 0.2 ? [-54, -42, -30].map((x) => <path key={x} d={`M ${x} 18 l 4 -8 l 4 8`} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />) : null}
        </g>
        <path d="M -18 -14 L -70 -6 Q -82 4 -70 14 L -12 14 Z" fill={DOG_LT} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        {d.jaw > 0.2 ? [-62, -50, -38, -26].map((x) => <path key={x} d={`M ${x} 14 l 4 8 l 4 -8`} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />) : null}
        <ellipse cx={-74} cy={-2} rx={10} ry={8} fill={INK} />
        {d.nose > 0.01 ? <g opacity={d.nose}><Spike x={-76} y={-4} a={-150} L={34} w={4.5} /><Spike x={-70} y={4} a={170} L={30} w={4.5} /><Spike x={-64} y={-8} a={-120} L={30} w={4.5} /><Spike x={-60} y={6} a={150} L={26} w={4.5} /></g> : null}
        {m === 'yelp' || m === 'sob' ? <path d="M -28 -22 L -14 -16 L -28 -10" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          : <g><circle cx={-20} cy={-16} r={8} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} /><circle cx={-23} cy={-15} r={4.2} fill={INK} />
            {m === 'angry' ? <path d="M -34 -30 L -10 -22" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /> : null}
            {m === 'sly' ? <path d="M -30 -20 L -10 -20" stroke={INK} strokeWidth={4} /> : null}</g>}
        {m === 'sob' ? <path d={`M -18 -8 q -4 ${10 + 6 * Math.sin(t * 8)} 2 18`} stroke="#7FD3F0" strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
        <path d="M 8 -30 Q 34 -40 34 0 Q 30 20 16 14 Q 12 -10 8 -30 Z" fill={DOG_DK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g></W>
  );
};

// ---------- the zoom: one quill, its barbs, skin ----------
const Zoom: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const cx = 540, cy = 1000, R = 400;
  const slide = eio(seg(t, SLIDE0, SLIDE1));
  const qx = lerp(-460, -230, slide);
  const glow = pulse(t, T.barbs, 0.7);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><clipPath id="zc"><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={R + 22} fill={INK} />
        <g clipPath="url(#zc)">
          <rect x={cx - R} y={cy - R} width={2 * R} height={2 * R} fill="#FFF8EC" />
          {/* skin block on the right */}
          <rect x={cx + 60} y={cy - 170} width={400} height={340} fill={SKIN} />
          <path d={`M ${cx + 60} ${cy - 170} V ${cy + 170}`} stroke={INK} strokeWidth={7} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${cx + 110 + i * 70} ${cy - 120 + i * 50} q 12 -8 24 0`} stroke={SKIN_DK} strokeWidth={4} fill="none" />)}
          {/* the quill: shaft + barbed tip pointing right */}
          <g transform={`translate(${cx + qx} ${cy})`}>
            <g transform="scale(1.7)"><path d="M -420 -16 L 60 -12 L 170 0 L 60 12 L -420 16 Z" fill={QUILL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 40 -12 L 170 0 L 40 12 Z" fill={QTIP} />
            {Array.from({length: 8}, (_, i) => { const x = 50 + i * 14, h = 12 - i * 1.3;
              return <g key={i}><path d={`M ${x} ${-h} l -14 -9 l 4 9 Z M ${x} ${h} l -14 9 l 4 -9 Z`} fill={glow > 0.05 ? GOLD : QTIP} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /></g>; })}</g>
          </g>
        </g>
        <circle cx={cx} cy={cy} r={R + 8} fill="none" stroke="#9AA3B5" strokeWidth={20} />
        <circle cx={cx} cy={cy} r={R + 20} fill="none" stroke={INK} strokeWidth={7} />
      </g>
    </svg>
  );
};
const Meter: React.FC<{label: string; val: string; col: string; s: number; top: number; left: number; bump?: number}> = ({label, val, col, s, top, left, bump = 0}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(-2deg) scale(${s * (1 + 0.12 * bump)})`, background: '#FFFDF6', border: `9px solid ${INK}`,
    borderRadius: 28, boxShadow: `0 9px 0 ${INK}`, padding: '4px 34px 10px', textAlign: 'center', fontFamily: FONT, color: INK, whiteSpace: 'nowrap'}}>
    <div style={{fontWeight: 900, fontSize: 40, lineHeight: 1.1}}>{label}</div>
    <div style={{fontWeight: 900, fontSize: 112, lineHeight: 1, color: col}}>{val}</div>
  </div>
) : null;

/** pliers pulling a quill out of his forearm (world, the tip of the jaws at x, y) */
const Pliers: React.FC<{x: number; y: number; ang: number}> = ({x, y, ang}) => (
  <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`}>
    <path d="M 0 -6 L 46 -10 L 46 10 L 0 6 Z" fill={METAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={52} cy={0} r={9} fill={METAL_DK} stroke={INK} strokeWidth={4} />
    <path d="M 58 -6 L 160 -26" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 58 -6 L 160 -26" stroke={HANDLE} strokeWidth={11} strokeLinecap="round" />
    <path d="M 58 6 L 160 26" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 58 6 L 160 26" stroke={HANDLE} strokeWidth={11} strokeLinecap="round" />
  </g></W>
);

// ---------- the timeline ----------
const GX = 40;
const sitPose = (g: GS, k: number) => { g.y = lerp(HIPY, -26, k); g.fA = lp2([-26, 70], [-74, 18], k); g.fB = lp2([26, 70], [74, 18], k); };
const guyAt = (t: number): GS => {
  const g: GS = {...G0, x: GX, power: 'axo', quill: 1, lb: 1, fresh: 0, mood: 'smug', look: [0.8, 0], hA: HA_REST, hB: HB_REST};
  // the power layer: no gills - only quills (power 'axo' gives the white face; gills are switched off below via a flag)
  if (t < S3) {
    if (t < YELP + 0.05) { g.hB = [100, -36]; g.mood = 'grin'; g.look = [1, 0]; }
    else if (t < 1.6) { g.hB = lp2([100, -36], [96, -150], eio(seg(t, YELP, YELP + 0.25))); g.mood = 'smug'; g.wig = 14; g.look = [0.9, 0]; }
    else if (t < TRIP) { g.mood = 'joy'; g.hA = [-70, -40]; g.hB = [70, -40]; g.x = lerp(GX, GX - 20, seg(t, 1.6, TRIP)); }
    else if (t < SIT) { const u = seg(t, TRIP, SIT); g.mood = 'pop'; g.x = GX - 20; g.hA = [-110, -120]; g.hB = [110, -120]; sitPose(g, eio(u)); g.tilt = -10 * u; }
    else if (t < JUMP0) { g.x = GX - 20; sitPose(g, 1); g.mood = 'oof'; g.hA = [-90, -20]; g.hB = [90, -20]; g.sq = hit(t, SIT, 0.8, 8); }
    else { const u = seg(t, JUMP0, JUMP1); g.x = GX - 20; g.y = HIPY - 260 * Math.sin(Math.PI * u); g.mood = 'pop'; g.hA = [-50, 60]; g.hB = [50, 60];
      g.fA = [-30, 60]; g.fB = [30, 60]; }
    return g;
  }
  if (t < S4) { g.x = GX - 20; g.mood = t < 4.6 ? 'oof' : 'smug'; g.hA = [-40, 64]; g.hB = [40, 64]; g.look = [0.9, 0]; return g; }
  if (t < S5) { g.x = GX + 30; g.mood = t < SNAP ? 'happy' : t < POKE ? 'pop' : 'joy'; g.look = [-0.9, -0.3]; g.hA = t > POKE ? [-80, -150] : HA_REST; g.hB = t > POKE ? [80, -150] : HB_REST; return g; }
  if (t < S7) {   // S6: pliers on the quill in his arm
    g.x = GX; g.mood = t < PULL0 ? 'worry' : t < OUT ? 'oof' : 'pop'; g.look = [-0.9, 0.2];
    const tug = t >= PULL0 && t < OUT ? seg(t, PULL0, PULL1) : 0;
    g.hA = [-118 - 30 * tug, -60 - 10 * tug]; g.hB = [-60, -64 + 4 * Math.sin(t * 30) * (tug > 0 ? 1 : 0)];
    g.rot = 4 * tug; g.sq = hit(t, OUT, 0.8, 8);
    return g;
  }
  // the bench
  g.mood = t < WALK1 ? 'happy' : t < T.sits ? 'focus' : t < UP1 + 0.1 ? 'pop' : t < SNEAK0 + 0.25 ? 'smug' : 'pop';
  g.x = lerp(GX, 170, eio(seg(t, S7, WALK1)));
  if (t >= WALK1 && t < UP1) { const u = eio(seg(t, WALK1, BEND1)) * (1 - eio(seg(t, T.sits + 0.02, UP1))); g.y = lerp(HIPY, -60, u); g.fA = lp2([-26, 70], [-40, 46], u); g.fB = lp2([26, 70], [40, 46], u); }
  if (t > SNEAK0) g.look = [0.9, 0.1];
  g.hA = HA_REST; g.hB = t > SNEAK0 + 0.25 ? [100, -36] : HB_REST;
  return g;
};
const porkyAt = (t: number): PS => {
  const p: PS = {x: TREE_X + 150, y: BR_Y - 6, rot: 0, s: 0.62, mood: 'smug', reach: 0, stuck: 0, sq: 0};
  if (t < S4 + 0.3) return p;
  p.reach = eio(seg(t, S4 + 0.3, 6.9)) * (1 - seg(t, SNAP, SNAP + 0.1));
  if (t >= SNAP) {
    const u = seg(t, SNAP, WHUMP);
    p.y = t < WHUMP ? lerp(BR_Y - 6, 0, u * u) : 0; p.x = TREE_X + 150 + 30 * u; p.rot = t < WHUMP ? -170 * u : lerp(-170, 0, eio(seg(t, SITUP, SITUP + 0.3)));
    p.mood = 'shock'; p.sq = hit(t, WHUMP, 1, 8);
    if (t > WHUMP && t < SITUP) p.y = -30 * Math.abs(Math.sin((t - WHUMP) * 12)) * Math.exp(-6 * (t - WHUMP));
  }
  if (t >= POKE) { p.stuck = popIn(t, POKE, 0.2); p.mood = 'ouch'; }
  if (t >= S7) return {x: TREE_X + 150, y: BR_Y - 6, rot: 0, s: 0.62, mood: 'smug', reach: 0, stuck: 0, sq: 0};
  return p;
};
const DOG_BITE = {x: 285, y: 0};
const dogAt = (t: number): DS => {
  const d: DS = {x: DOG_BITE.x, y: 0, s: 1.25, mood: 'angry', jaw: 0, lean: -8, run: 0, nose: 0, flip: false};
  if (t < S3) {
    if (t < YELP) return d;
    const u = seg(t, YELP, 1.4);
    d.mood = 'yelp'; d.nose = 1; d.jaw = 0.9 * (1 - seg(t, YELP, YELP + 0.3)); d.flip = t > 0.45; d.run = 1; d.lean = 0;
    d.x = DOG_BITE.x + 40 * seg(t, YELP, 0.4) + 700 * eio(seg(t, 0.45, 1.4)); d.y = -40 * Math.sin(Math.PI * seg(t, YELP, 0.45));
    void u; return d;
  }
  if (t < S4) { d.x = 230; d.mood = 'sob'; d.nose = 1; d.lean = 0; d.jaw = 0.2; return d; }
  if (t < S7) { d.x = 2000; return d; }
  // the end: it sneaks back and lunges (frame 0 is the bite)
  if (t < SNEAK0) { d.x = 2000; return d; }
  d.mood = t < LUNGE ? 'sly' : 'angry'; d.lean = t < LUNGE ? 0 : -8; d.run = 1;
  d.x = lerp(560, 400, eio(seg(t, SNEAK0, LUNGE))) - 160 * eio(seg(t, LUNGE, DURATION)); d.jaw = t > LUNGE ? 1 : 0;
  return d;
};

// ---------- camera ----------
type CK = {x: number; y: number; k: number};
const camFor = (t: number): CK => {
  const L = (a: CK, b: CK, u: number): CK => ({x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), k: lerp(a.k, b.k, u)});
  if (t < S2) return L({x: 60, y: -176, k: 3.05}, {x: 40, y: -170, k: 2.9}, eio(seg(t, 0, S2)));
  if (t < S3) return t < JUMP0 ? L({x: 22, y: -120, k: 3.75}, {x: 22, y: -122, k: 3.85}, seg(t, S2, JUMP0)) : L({x: 22, y: -122, k: 3.85}, {x: 22, y: -330, k: 2.7}, eio(seg(t, JUMP0, JUMP0 + 0.3)));
  if (t < S4) return L({x: 120, y: -170, k: 2.7}, {x: 120, y: -168, k: 2.8}, seg(t, S3, S4));
  if (t < S5) return L({x: -60, y: -250, k: 2.55}, {x: -50, y: -170, k: 2.6}, eio(seg(t, S4, 8.2)));
  if (t < S6) return {x: 40, y: -180, k: 2.6};
  if (t < S7) return L({x: -40, y: -150, k: 3.4}, {x: -40, y: -152, k: 3.55}, seg(t, S6, S7));
  return L({x: 150, y: -176, k: 2.75}, {x: 170, y: -176, k: 2.9}, eio(seg(t, S7, PUSH_T)));
};

export const PorcScene: React.FC<{t: number; uid?: string; camK?: CK; thumb?: boolean; thumbG?: Partial<GS>; thumbD?: Partial<DS>}> = ({t, uid = 'm', camK, thumb, thumbG, thumbD}) => {
  const g0 = guyAt(t), g = thumbG ? {...g0, ...thumbG} : g0;
  const d0 = dogAt(t), d = thumbD ? {...d0, ...thumbD} : d0;
  const p = porkyAt(t);
  const ck = camK ?? camFor(t), k = ck.k;
  const sh = shake(t, hit(t, 0, 8, 8) + hit(t, SIT, 8, 8) + hit(t, SNAP, 4, 9) + hit(t, WHUMP, 7, 8) + hit(t, OUT, 5, 9) + hit(t, LUNGE, 4, 9));
  const cam = {x: ck.x + sh.x / k, y: ck.y + sh.y / k, z: 1000 - 1000 / k};
  const z = (n: number) => n / k;
  const snap = t < SNAP ? 0 : t < S7 ? eout(seg(t, SNAP, SNAP + 0.18)) : 0;
  const zoomS = popIn(t, S5, 0.3) * inS(t, S5, S6) * (1 - seg(t, S6 - 0.12, S6));
  // quill in his arm A (S6): world point on his forearm, pulled out at OUT
  const armTip: P2 = [g.x + g.hA[0], g.y + g.hA[1]];
  const tug = t >= PULL0 && t < OUT ? seg(t, PULL0, PULL1) : 0;
  const qBase: P2 = [armTip[0] + 34, armTip[1] - 30];
  const qOut = t >= OUT ? eout(seg(t, OUT, OUT + 0.3)) : 0;
  const qAng = -60, qLen = 70;
  const qTip: P2 = [qBase[0] + Math.cos((qAng * Math.PI) / 180) * (qLen + 18 * tug + 160 * qOut), qBase[1] + Math.sin((qAng * Math.PI) / 180) * (qLen + 18 * tug + 160 * qOut)];
  const stk = {
    chomp: t < 0.5 ? 1 - seg(t, 0.4, 0.5) : 0,
    yelp: popIn(t, YELP + 0.04, 0.2) * inS(t, YELP, 1.2),
    stab: popIn(t, T.stab, 0.22) * inS(t, T.stab, JUMP0 + 0.2),
    boing: popIn(t, JUMP0 + 0.05, 0.2) * inS(t, JUMP0, S3),
    noBites: popIn(t, T.bite, 0.24) * inS(t, T.bite, S4),
    snap: popIn(t, SNAP, 0.18) * inS(t, SNAP, SNAP + 0.5),
    whump: popIn(t, WHUMP, 0.18) * inS(t, WHUMP, WHUMP + 0.5),
    evenIt: popIn(t, T.own, 0.24) * inS(t, T.own, S5),
    ouch: popIn(t, POKE, 0.2) * inS(t, POKE, S5),
    barbs: popIn(t, T.barbs, 0.24) * inS(t, T.barbs, S6),
    pop: popIn(t, OUT, 0.18) * inS(t, OUT, OUT + 0.6),
    never: popIn(t, T.never + 0.1, 0.24) * inS(t, T.never, SNEAK0 + 0.3),
  };
  const pushS = popIn(t, T.half, 0.26) * inS(t, T.half, S6);
  const pullV = t < PULL0 ? 1 : 1 + 3 * eio(seg(t, 15.0, PULL1));
  const pullS = popIn(t, T.takes, 0.26) * inS(t, T.takes, S7);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Sky />
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}>
        <Park t={t} snap={snap} bench={t >= S7} />
        <Porky t={t} p={p} />
        <Guy t={t} g={{...g, power: 'plain' as const, newC: 0}} uid={uid} />
        {/* his own quills stuck in his rear after the fall */}
        {t >= SIT && t < S3 ? <W><g transform={`translate(${g.x} ${g.y})`}>
          {[[-30, 20, -120], [0, 24, -95], [30, 20, -60], [-14, 26, -100], [16, 26, -75]].map(([x, y, a], i) => <Spike key={i} x={x} y={y} a={a + 180} L={40} w={5} />)}
        </g></W> : null}
        {/* X-ray flash: the quills point into him */}
        {(t >= 2.92 && t < 3.06) || (t >= 3.22 && t < 3.4) ? <W><g transform={`translate(${g.x} ${g.y})`}>
          <rect x={-70} y={-130} width={140} height={160} rx={30} fill={XNAVY} stroke={INK} strokeWidth={6} />
          <path d="M 0 -120 V 10" stroke="#DCE6FF" strokeWidth={12} strokeLinecap="round" />
          {[[-30, 24, -60], [0, 28, -90], [30, 24, -120], [-14, 28, -78], [16, 28, -102]].map(([x, y, a], i) => <g key={i}>
            <path d={`M ${x} ${y} L ${x + Math.cos((a * Math.PI) / 180) * 70} ${y + Math.sin((a * Math.PI) / 180) * 70}`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
            <circle cx={x + Math.cos((a * Math.PI) / 180) * 70} cy={y + Math.sin((a * Math.PI) / 180) * 70} r={9} fill={RED} /></g>)}
        </g></W> : null}
        <Dog t={t} d={d} />
        {t >= S6 && t < S7 ? <W><g>
          <Spike x={qBase[0]} y={qBase[1]} a={qAng} L={qLen + 18 * tug} w={5} />
          {tug > 0 ? <path d={`M ${qBase[0] - 22} ${qBase[1] + 8} Q ${qBase[0] + 6} ${qBase[1] - 34 * tug} ${qBase[0] + 26} ${qBase[1] - 4}`} fill="#FFFFFF" stroke={INK} strokeWidth={5} /> : null}
        </g></W> : null}
        {t >= S6 && t < S7 ? <Pliers x={qTip[0]} y={qTip[1]} ang={qAng} /> : null}
        <W>
          {t > SIT && t < JUMP0 ? [0, 1, 2].map((i) => <Star key={i} x={g.x + [-60, 60, 0][i]} y={g.y + [-40, -30, 40][i]} s={pulse(t, SIT + i * 0.05, 0.35) * 0.5} rot={t * 300} />) : null}
          {t > POKE && t < S5 ? [0, 1].map((i) => <Star key={'p' + i} x={p.x + [-50, 50][i]} y={-120} s={pulse(t, POKE + i * 0.06, 0.4) * 0.5} rot={t * 300} />) : null}
        </W>
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        <Txt x={GX + 120} y={-250} s={stk.chomp} text="CHOMP" size={z(124)} rot={-8} fill={GOLD} />
        <Txt x={GX + 100} y={-330} s={stk.yelp} text="YELP" size={z(96)} rot={8} fill="#FFFFFF" />
        <Txt x={GX - 20} y={-300} s={stk.stab} text="STAB" size={z(110)} rot={-6} fill={RED} />
        <Txt x={GX + 70} y={-200} s={stk.boing} text="BOING" size={z(96)} rot={8} fill="#FFFFFF" />
        <Txt x={140} y={-330} s={stk.noBites} text="NO BITES" size={z(100)} rot={-5} fill={GOLD} />
        <Txt x={TREE_X + 120} y={BR_Y - 120} s={stk.snap} text="SNAP" size={z(96)} rot={8} fill="#FFFFFF" />
        <Txt x={TREE_X + 190} y={40} s={stk.whump} text="WHUMP" size={z(96)} rot={-6} fill="#FFFFFF" />
        <Txt x={TREE_X + 170} y={-270} s={stk.evenIt} text="EVEN IT" size={z(96)} rot={-5} fill={GOLD} />
        <Txt x={TREE_X + 260} y={-190} s={stk.ouch} text="OUCH" size={z(90)} rot={8} fill={RED} />
        <Txt x={0} y={-80} s={stk.pop} text="POP" size={z(110)} rot={-8} fill={GOLD} />
        <Txt x={190} y={-330} s={stk.never} text="NEVER" size={z(110)} rot={-6} fill={RED} />
      </Layer>}
      {thumb ? null : <>
        <Zoom t={t} s={zoomS} />
        {zoomS > 0.01 ? <div style={{position: 'absolute', left: 540, top: 520, transform: `translate(-50%,-50%) rotate(-3deg) scale(${zoomS})`, fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#fff',
          WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>ZOOM: ONE QUILL</div> : null}
        {stk.barbs > 0.01 ? <div style={{position: 'absolute', left: 700, top: 760, transform: `translate(-50%,-50%) rotate(6deg) scale(${stk.barbs})`, fontFamily: FONT, fontWeight: 900, fontSize: 96, color: GOLD,
          WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill'}}>BARBS</div> : null}
        <Meter label="PUSH IN" val="x½" col="#3E9A4E" s={pushS} top={1520} left={540} />
        <Meter label="PULL OUT" val={`x${Math.min(4, Math.floor(pullV + 0.001))}`} col={RED} s={pullS} top={640} left={260} bump={hit(t, PULL1, 1, 6)} />
        <CommentBubble t={t} text="what if you had a porcupine's quills??" handle="@spiky_doodle" likes="2.7K" y={272} out={1.5} />
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={T.so + 0.02} until={PUSH_T - 0.4} text="Would you still want quills?" />
      </>}
    </AbsoluteFill>
  );
};

export const porcCues = (): Cue[] => {
  const cues: Cue[] = [
    {f: 'chomp.wav', at: 0, db: -9}, {f: 'dog_bark.wav', at: 0.02, db: -20, to: 0.3},
    {f: 'squeak.wav', at: YELP, db: -19}, {f: 'squeak.wav', at: YELP + 0.18, db: -23}, {f: 'whoosh.wav', at: 0.45, db: -26, to: 0.5},
    {f: 'whoosh.wav', at: TRIP, db: -31, to: 0.5}, {f: 'thud.wav', at: SIT - 0.01, db: -14}, {f: 'shing.wav', at: SIT + 0.02, db: -22, to: 0.5}, {f: 'squelch.wav', at: SIT + 0.04, db: -22},
    {f: 'zap.wav', at: 2.92, db: -26, to: 0.3}, {f: 'zap.wav', at: 3.22, db: -27, to: 0.3},
    {f: 'boing.wav', at: JUMP0, db: -21}, {f: 'slide_up.wav', at: JUMP0 + 0.02, db: -26, to: 0.5},
    {f: 'thud.wav', at: S3, db: -24}, {f: 'sad_trombone.wav', at: 4.7, db: -30, to: 1.2},
    {f: 'rustle.wav', at: S4 + 0.3, db: -28}, {f: 'crack.wav', at: SNAP, db: -17}, {f: 'whoosh.wav', at: SNAP + 0.04, db: -26, to: 0.4},
    {f: 'thud.wav', at: WHUMP - 0.01, db: -20}, {f: 'squeak.wav', at: POKE, db: -20}, {f: 'bonk.wav', at: POKE + 0.02, db: -24}, {f: 'crowd_laugh.wav', at: POKE + 0.12, db: -25, to: 1.0},
    {f: 'zap.wav', at: S5, db: -26, to: 0.4}, {f: 'scanner.wav', at: S5 + 0.05, db: -34, to: 1.0}, {f: 'shing.wav', at: T.barbs, db: -24, to: 0.5},
    {f: 'fwoop.wav', at: SLIDE0, db: -24}, {f: 'squelch.wav', at: SLIDE1 - 0.05, db: -26}, {f: 'ding.mp3', at: T.half, db: -28},
    {f: 'stretch.wav', at: PULL0, db: -24, to: 1.6}, {f: 'strain.mp3', at: PULL0 + 0.1, db: -27, to: 1.6},
    ...[0, 1, 2].map((i) => ({f: 'tick.wav', at: lerp(15.2, PULL1, (i + 1) / 3), db: i === 2 ? -22 : -28} as Cue)),
    {f: 'pop.wav', at: OUT, db: -14}, {f: 'boing.wav', at: OUT + 0.02, db: -24},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 8})),
    {f: 'whoosh.wav', at: S7, db: -30, to: 0.4}, ...[0, 1, 2].map((i) => ({f: 'step.wav', at: S7 + 0.1 + 0.25 * i, db: -31} as Cue)),
    {f: 'record_scratch.wav', at: T.sits + 0.02, db: -25, to: 0.4}, {f: 'squeak.wav', at: UP1, db: -28},
    {f: 'whoosh.wav', at: LUNGE - 0.05, db: -26, to: 0.4}, {f: 'whoosh.wav', at: PUSH_T - 0.05, db: -25},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 3} : cc));
};
export const PorcFx: React.FC = () => <SoundLayer cues={porcCues()} />;
export const PorcVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<PorcScene t={0} uid="s" />}>
        <PorcScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="porcupine/vo/tight.mp3" voiceAt={0.1} cues={porcCues()} />
    </AbsoluteFill>
  );
};
export const PorcWide: React.FC = () => <WideFit.Provider value={0.72}><PorcVideo /></WideFit.Provider>;
void smoothD; void Tube; void clamp; void NECK;
