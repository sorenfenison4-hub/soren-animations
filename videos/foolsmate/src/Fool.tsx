// "What's the fastest checkmate in chess?" - Fool's Mate (1.f3 e5 2.g4 Qh4#), the user (2026-12-04): "make this one about a chess
// opening". Kept in the channel's build: the guy, a smug animal co-star (the owl plays black), a backfire on his body by ~3 s, a
// sticker every ~1.5 s, a live counter, one comedy hit, a loop without an ending. All drawn in code.
// Frame 0: tight on him slamming his f-pawn forward (mid-arc). 1.72 the owl's pawn hops, the black queen zooms to h4 (CLACK),
// close-up: his king tips over and his face slams into the board (BONK 2.56). 3.85 rewind, FOOL'S MATE. 5.45 f2-f3 (YOUR MOVES 1).
// 6.8 e7-e5, the queen's path is drawn. 9.0 g2-g4 (2). 10.45 the gap f2 / g3 lights up straight to his king. 12.6 the queen slides
// in: CHECKMATE, he faints backwards (THUD, dizzy, laugh). 14.95 nothing is faster (FASTEST). 16.75 "So he tries those pawns
// again.": the pieces fly back, he jumps up and slams the f-pawn again = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key, Star,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, P2, lp2, inS, pulse, Txt, GOLD, RED, WHITE} from './rig';

// voice: tight.mp3 at 0.1 s (vsplice: line 1 at 1.2, the rest 1.08-1.14; refine_words.py 5,9,2,2,4,8,4,8,4,1,5,6). Last word ends 18.64.
export const DURATION = 1134 / FPS;   // 18.9 s: the frame before the last sits on boil frame 0, like frame 0
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  push: 0.13, pawns: 0.75, lose: 2.05, chess: 2.36, two: 2.85, moves: 3.04,
  called: 4.2, fools: 4.59, one: 5.54, pawn: 5.73, out: 6.29,
  owl: 7.05, opens: 7.42, path: 7.84, queen: 8.42, then: 9.1, second: 9.46, pawn2: 9.72,
  now: 10.53, gap: 11.11, straight: 11.37, your: 11.82, king: 12.11,
  queen2: 12.85, slides: 13.08, inn: 13.37, mate: 14.06, nothing: 15.04, faster: 15.82,
  so: 16.9, tries: 17.41, again: 18.2,
  cta: 12.75,
};
const CUT_B = 1.72, CUT_B2 = 2.36, CUT_C = 3.85, CUT_D = 5.45, CUT_E = 6.8, CUT_F = 9.0, CUT_G = 10.45, CUT_H = 12.6, CUT_I = 14.95, CUT_J = 16.75;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : t < CUT_H ? 'G' : t < CUT_I ? 'H' : t < CUT_J ? 'I' : 'J');

// ---------- the board: ranks run left -> right (white = him on the left), files run into the picture (h nearest) ----------
const SQ = 72, DY = 24, BY = -100;
const scD = (dd: number) => 1 - 0.035 * (dd - 0.5);
/** a point on the board: rr in rank units (0.5 .. 8.5 = edges), dd in depth units (0 = near edge, 8 = far edge) */
const bp = (rr: number, dd: number): P2 => [(rr - 4.5) * SQ * scD(dd), BY - dd * DY];
/** the centre of a square: rank 1..8, file index 0..7 (a..h) - fractional values for moving pieces */
const sqC = (r: number, fi: number): P2 => bp(r, 7 - fi + 0.5);
const sqPoly = (r: number, fi: number, pad = 0) => {
  const d = 7 - fi;
  return [bp(r - 0.5 + pad, d + pad), bp(r + 0.5 - pad, d + pad), bp(r + 0.5 - pad, d + 1 - pad), bp(r - 0.5 + pad, d + 1 - pad)].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ');
};
const LIGHT = '#F6E7C6', DARK = '#C49464', WOOD = '#8A5D37', TABLE = '#D2A36B', TABLE_DK = '#A97B46';

const Table: React.FC = () => {
  const tl: P2 = [-330, -86], tr: P2 = [500, -86], br: P2 = [468, -318], bl: P2 = [-312, -318];
  return (
    <W>
      {/* legs */}
      {[-300, 450].map((x) => <rect key={x} x={x - 16} y={-70} width={32} height={72} fill={TABLE_DK} stroke={INK} strokeWidth={6} />)}
      {/* front face */}
      <path d={`M ${tl[0]} ${tl[1]} L ${tr[0]} ${tr[1]} L ${tr[0]} ${tr[1] + 22} L ${tl[0]} ${tl[1] + 22} Z`} fill={TABLE_DK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* top */}
      <path d={`M ${tl.join(' ')} L ${tr.join(' ')} L ${br.join(' ')} L ${bl.join(' ')} Z`} fill={TABLE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* the board's wooden frame + squares */}
      <path d={`M ${bp(0.2, -0.3).join(' ')} L ${bp(8.8, -0.3).join(' ')} L ${bp(8.8, 8.3).join(' ')} L ${bp(0.2, 8.3).join(' ')} Z`} fill={WOOD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({length: 64}, (_, i) => {
        const r = (i % 8) + 1, fi = Math.floor(i / 8);
        return <path key={i} d={`M ${sqPoly(r, fi)} Z`} fill={(r + fi) % 2 === 0 ? DARK : LIGHT} />;
      })}
      <path d={`M ${bp(0.5, 0).join(' ')} L ${bp(8.5, 0).join(' ')} L ${bp(8.5, 8).join(' ')} L ${bp(0.5, 8).join(' ')} Z`} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </W>
  );
};

// ---------- pieces ----------
type Kind = 'P' | 'R' | 'N' | 'B' | 'Q' | 'K';
const BASE = 'M -24 0 Q -25 -10 -18 -11 H 18 Q 25 -10 24 0 Z';
const SHAPE: Record<Kind, string> = {
  P: 'M -16 -10 H 16 L 10 -18 L 9 -28 H 13 V -33 H -13 V -28 H -9 L -10 -18 Z',
  R: 'M -18 -10 H 18 L 13 -16 V -44 L 18 -47 V -62 H 10 V -55 H 4 V -62 H -4 V -55 H -10 V -62 H -18 V -47 L -13 -44 V -16 Z',
  N: 'M -18 -10 H 18 L 15 -30 Q 24 -50 8 -66 Q 0 -74 -10 -68 L -25 -52 Q -30 -43 -21 -40 L -8 -45 Q -19 -30 -18 -10 Z',
  B: 'M -16 -10 H 16 L 9 -20 Q 21 -42 0 -66 Q -21 -42 -9 -20 Z',
  Q: 'M -18 -10 H 18 L 12 -24 L 23 -64 L 12 -51 L 6 -70 L 0 -54 L -6 -70 L -12 -51 L -23 -64 L -12 -24 Z',
  K: 'M -18 -10 H 18 L 12 -26 Q 23 -50 11 -64 H -11 Q -23 -50 -12 -26 Z',
};
type PieceS = {id: string; k: Kind; w: boolean; r: number; fi: number; lift: number; fall: number; face?: 'worry' | 'smug' | 'shock' | 'calm'; moving?: number};
const PieceG: React.FC<{p: PieceS; t: number}> = ({p, t}) => {
  const [x, y] = sqC(p.r, p.fi), s = scD(7 - p.fi + 0.5) * 1.02;
  const fill = p.w ? WHITE : '#383848', shade = p.w ? '#E4DCCB' : '#22222E', hl = p.w ? '#FFFFFF' : '#6B6B85';
  const flip = p.k === 'N' && p.w ? -1 : 1;
  const sw = 4.5;
  // falling over: rotate about the base edge on the side it falls to (toward the left = toward white's side)
  const fa = -84 * p.fall;
  const tips = p.k === 'Q' ? [[23, -64], [6, -70], [-6, -70], [-23, -64]] : [];
  const face = p.face ? (() => {
    const fy = p.k === 'K' ? -42 : -36;
    const m = p.face;
    const eye = (sd: number) => {
      const ex = sd * 7, ey = fy;
      if (m === 'smug') return <g key={sd}><ellipse cx={ex} cy={ey} rx={4.5} ry={5.5} fill="#fff" stroke={INK} strokeWidth={2} /><circle cx={ex + 1.5} cy={ey + 1} r={2.3} fill={INK} />
        <path d={`M ${ex - 5} ${ey - 1} H ${ex + 5}`} stroke={INK} strokeWidth={3} strokeLinecap="round" /></g>;
      return <g key={sd}><ellipse cx={ex} cy={ey} rx={m === 'shock' ? 5.5 : 4.5} ry={m === 'shock' ? 7 : 5.5} fill="#fff" stroke={INK} strokeWidth={2} /><circle cx={ex + (m === 'worry' ? 1.5 : 1)} cy={ey} r={2.3} fill={INK} /></g>;
    };
    const mouth = m === 'smug' ? `M -6 ${fy + 11} Q 1 ${fy + 16} 8 ${fy + 8}` : m === 'worry' ? `M -5 ${fy + 13} Q 0 ${fy + 8} 5 ${fy + 13}` : m === 'shock' ? '' : `M -5 ${fy + 10} Q 0 ${fy + 14} 5 ${fy + 10}`;
    const brow = m === 'worry' || m === 'shock' ? [-1, 1].map((sd) => <path key={'b' + sd} d={`M ${sd * 3} ${fy - 10} L ${sd * 11} ${fy - 7}`} stroke={p.w ? INK : '#fff'} strokeWidth={2.5} strokeLinecap="round" />) : null;
    return <g>{eye(-1)}{eye(1)}{brow}{mouth ? <path d={mouth} stroke={p.w ? INK : '#fff'} strokeWidth={3} fill="none" strokeLinecap="round" /> : <ellipse cx={0} cy={fy + 12} rx={3.5} ry={4.5} fill="#5A2328" stroke={INK} strokeWidth={1.5} />}</g>;
  })() : null;
  const wob = p.moving ? Math.sin(t * 40) * 3 * p.moving : 0;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y - p.lift).toFixed(1)}) scale(${s.toFixed(3)}) rotate(${(fa + wob).toFixed(1)} ${p.fall > 0 ? -22 : 0} 0)`}>
      <g transform={`scale(${flip} 1)`}>
        <path d={SHAPE[p.k]} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        <path d="M 6 -14 Q 10 -30 6 -44" stroke={shade} strokeWidth={5} fill="none" strokeLinecap="round" opacity={p.k === 'P' ? 0 : 0.9} />
        <path d="M -7 -16 Q -10 -26 -7 -34" stroke={hl} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
        {p.k === 'P' ? <circle cx={0} cy={-43} r={11} fill={fill} stroke={INK} strokeWidth={sw} /> : null}
        {p.k === 'P' ? <circle cx={-3} cy={-46} r={3} fill={hl} opacity={0.8} /> : null}
        {p.k === 'B' ? <><circle cx={0} cy={-70} r={5} fill={fill} stroke={INK} strokeWidth={3.5} /><path d="M 2 -48 L 8 -40" stroke={INK} strokeWidth={3} strokeLinecap="round" /></> : null}
        {p.k === 'N' ? <circle cx={-6} cy={-58} r={2.8} fill={p.w ? INK : '#fff'} /> : null}
        {p.k === 'K' ? <path d="M 0 -64 V -84 M -8 -76 H 8" stroke={INK} strokeWidth={10} strokeLinecap="round" /> : null}
        {p.k === 'K' ? <path d="M 0 -64 V -84 M -8 -76 H 8" stroke={fill} strokeWidth={4} strokeLinecap="round" /> : null}
        {tips.map(([tx, ty], i) => <circle key={i} cx={tx} cy={ty} r={4.5} fill={fill} stroke={INK} strokeWidth={3} />)}
        <path d={BASE} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      </g>
      {face}
    </g>
  );
};

// the starting position: id -> [kind, white, rank, file]
const BACK: Kind[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
const START: {id: string; k: Kind; w: boolean; r: number; fi: number}[] = [];
for (let fi = 0; fi < 8; fi++) {
  START.push({id: 'w' + BACK[fi] + fi, k: BACK[fi], w: true, r: 1, fi}, {id: 'wP' + fi, k: 'P', w: true, r: 2, fi});
  START.push({id: 'b' + BACK[fi] + fi, k: BACK[fi], w: false, r: 8, fi}, {id: 'bP' + fi, k: 'P', w: false, r: 7, fi});
}
const WF = 'wP5', WG = 'wP6', BE = 'bP4', BQ = 'bQ3', WK = 'wK4';
type Ev = {id?: string; to?: [number, number]; t0: number; t1: number; lift: number; reset?: boolean};
const EVENTS = (): Ev[] => [
  {id: WF, to: [3, 5], t0: -0.25, t1: 0.25, lift: 60},
  {id: WG, to: [4, 6], t0: 0.72, t1: 1.02, lift: 50},
  {id: BE, to: [5, 4], t0: 1.76, t1: 1.98, lift: 34},
  {id: BQ, to: [4, 7], t0: 2.04, t1: 2.3, lift: 0},
  {reset: true, t0: 3.9, t1: 4.4, lift: 70},
  {id: WF, to: [3, 5], t0: 5.68, t1: 6.0, lift: 50},
  {id: BE, to: [5, 4], t0: 7.42, t1: 7.72, lift: 40},
  {id: WG, to: [4, 6], t0: 9.5, t1: 9.85, lift: 50},
  {id: BQ, to: [4, 7], t0: 12.98, t1: 13.45, lift: 0},
  {reset: true, t0: 16.8, t1: 17.3, lift: 70},
  {id: WF, to: [3, 5], t0: TLAST - 0.25, t1: TLAST + 0.25, lift: 60},
];
const FALLS: [number, number][] = [[2.36, 3.9], [14.08, 16.8]];   // the white king lies down between these
const boardAt = (t: number): PieceS[] => {
  const pos: Record<string, PieceS> = {};
  START.forEach((s) => { pos[s.id] = {...s, lift: 0, fall: 0}; });
  for (const e of EVENTS()) {
    if (t < e.t0) break;
    const u = t >= e.t1 ? 1 : seg(t, e.t0, e.t1);
    if (e.reset) {
      const ue = eio(u);
      START.forEach((s) => { const p = pos[s.id]; const r = lerp(p.r, s.r, ue), fi = lerp(p.fi, s.fi, ue);
        const moved = Math.abs(p.r - s.r) + Math.abs(p.fi - s.fi) > 0.01;
        pos[s.id] = {...p, r, fi, lift: moved ? e.lift * Math.sin(Math.PI * ue) : 0, moving: moved && u < 1 ? 1 : 0}; });
    } else if (e.id && e.to) {
      const p = pos[e.id], ue = e.lift ? eio(u) : u * u * (3 - 2 * u);
      pos[e.id] = {...p, r: lerp(p.r, e.to[0], ue), fi: lerp(p.fi, e.to[1], ue), lift: e.lift * Math.sin(Math.PI * ue), moving: u < 1 ? 1 : 0};
    }
  }
  // the king tips over, and gets back up on the resets
  for (const [a, b] of FALLS) if (t >= a && t < b + 0.5) pos[WK].fall = Math.min(eout(seg(t, a, a + 0.22)), 1 - eio(seg(t, b, b + 0.4)));
  // faces: the black queen is smug, the white king worries
  pos[BQ].face = 'smug';
  const sh = shotOf(t);
  pos[WK].face = sh === 'G' || sh === 'H' ? (t > 14.0 ? 'shock' : 'worry') : sh === 'B' && t > 2.25 ? 'shock' : undefined;
  return Object.values(pos);
};

// ---------- the owl (from videos/owl), standing on the table at the black end ----------
const OWL = '#8C6A4B', OWL2 = '#6B4E35', OWL_L = '#E9D8BC', OWL_DISK = '#D9C09A', IRIS = '#FFC23A', IRIS2 = '#F08A1C';
const D2R = Math.PI / 180;
const onHead = (a: number, phi: number, R: number) => {
  const ang = a * D2R + phi, c = Math.cos(ang);
  if (c < 0.05) return null;
  return {x: R * Math.sin(ang), w: Math.max(0.25, c)};
};
type OwlMood = 'calm' | 'smug' | 'wide';
const Owl: React.FC<{x: number; y: number; yaw: number; t: number; mood?: OwlMood; tilt?: number; wing?: number}> = ({x, y, yaw, t, mood = 'calm', tilt = 0, wing = 0}) => {
  const R = 60, HY = -178;
  const blink = (t % 3.7) > 3.58 && t > 0.2;
  const feats: React.ReactNode[] = [];
  const tufts = [-0.62, 0.62].map((phi, i) => {
    const ang = yaw * D2R + phi, tx = R * 0.9 * Math.sin(ang);
    return <path key={i} transform={`translate(${tx} ${-R * 0.78}) scale(${Math.max(0.35, Math.abs(Math.cos(ang)) * 0.6 + 0.4) * (i ? 1 : -1)} 1)`}
      d="M -14 10 L 6 -46 L 18 6 Z" fill={OWL2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />;
  });
  [-0.4, 0.4].forEach((phi, i) => {
    const p = onHead(yaw, phi, R); if (!p) return;
    feats.push(<g key={`d${i}`} transform={`translate(${p.x} -4) scale(${p.w} 1)`}>
      <circle r={27} fill={OWL_DISK} stroke={INK} strokeWidth={4} />
      {blink || mood === 'smug' ? <><circle r={17} fill={IRIS} stroke={INK} strokeWidth={5} /><path d={blink ? 'M -17 0 A 17 17 0 0 1 17 0 Z' : 'M -17 -1 A 17 17 0 0 1 17 -1 Z'} fill={OWL2} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cy={6} r={7} fill={INK} /></>
        : <><circle r={mood === 'wide' ? 20 : 17} fill="url(#oIris)" stroke={INK} strokeWidth={5} /><circle r={mood === 'wide' ? 11 : 9} fill={INK} /><circle cx={-4} cy={-5} r={3.5} fill="#fff" /></>}
    </g>);
  });
  const b = onHead(yaw, 0, R);
  if (b) feats.push(<g key="beak" transform={`translate(${b.x} 22) scale(${b.w} 1)`}><path d="M -9 -6 L 9 -6 L 0 16 Z" fill="#E6B34A" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>);
  const sway = 2 * Math.sin(t * 1.3) + tilt;
  return (
    <W><g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {[-18, 18].map((fx) => <path key={fx} d={`M ${fx - 12} 0 Q ${fx - 10} -12 ${fx} -12 Q ${fx + 10} -12 ${fx + 12} 0`} fill="#E6B34A" stroke={INK} strokeWidth={5} />)}
      <ellipse cx={0} cy={-78} rx={62} ry={84} fill="url(#oBody)" stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={-62} rx={40} ry={58} fill={OWL_L} stroke={INK} strokeWidth={5} />
      {Array.from({length: 9}, (_, i) => {
        const cx = -22 + (i % 3) * 22, cy = -96 + Math.floor(i / 3) * 28;
        return <path key={i} d={`M ${cx - 6} ${cy} L ${cx} ${cy + 6} L ${cx + 6} ${cy}`} stroke="#9B7A55" strokeWidth={4} fill="none" strokeLinecap="round" />;
      })}
      {/* wings: the left one (toward the board) can lift and point */}
      <path transform="scale(1 1)" d="M 44 -140 Q 78 -90 66 -20 Q 50 -6 40 -24 Q 50 -80 44 -140 Z" fill={OWL2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <g transform={`translate(-44 -130) rotate(${(-70 * wing).toFixed(1)})`}>
        <path transform="translate(44 130) scale(-1 1)" d="M 44 -140 Q 78 -90 66 -20 Q 50 -6 40 -24 Q 50 -80 44 -140 Z" fill={OWL2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      <g transform={`translate(0 ${HY}) rotate(${sway.toFixed(2)})`}>
        <clipPath id="owlClip"><circle r={R} /></clipPath>
        {tufts}
        <circle r={R} fill="url(#oHead)" stroke={INK} strokeWidth={7} />
        <g clipPath="url(#owlClip)">{feats}</g>
      </g>
    </g></W>
  );
};
const OWL_X = 400, OWL_Y = -205;
const owlAt = (t: number) => {
  const sh = shotOf(t);
  const hop = (a: number) => (t > a && t < a + 0.35 ? -40 * Math.sin(Math.PI * seg(t, a, a + 0.35)) : 0);
  const y = OWL_Y + hop(1.74) + hop(7.38) + hop(T.owl - 0.05) + hop(15.15);
  const wing = Math.max(pulse(t, 2.0, 0.5), pulse(t, 7.35, 0.5), pulse(t, 12.9, 0.7), pulse(t, 16.78, 0.6));
  const mood: OwlMood = sh === 'G' && t > 11.0 ? 'smug' : (t > 3.9 && t < 4.5) ? 'wide' : 'smug';
  return {x: OWL_X, y, mood, wing, tilt: sh === 'I' ? 8 * Math.sin(t * 5) : 0};
};

// ---------- him: standing at the white end of the table ----------
const GX = -385, GS_ = 1.25, GY = -84 * GS_;
const toLocal = (p: P2): P2 => [(p[0] - GX) / GS_, (p[1] - GY) / GS_];
const HB_REST: P2 = [70, -6], HA_REST: P2 = [-62, 36];
const WHITE_MOVES = (): Ev[] => EVENTS().filter((e) => e.id && e.id[0] === 'w');
const himAt = (t: number, board: PieceS[]): {g: GS; front: boolean} => {
  const sh = shotOf(t);
  const g: GS = {...G0, x: GX, y: GY, s: GS_, mood: 'smug', look: [1, 0.3], hA: HA_REST, hB: HB_REST, fA: [-26, 70], fB: [26, 70],
    tilt: 2 * Math.sin(t * 1.7)};
  // the right hand carries his pawns
  let reach = 0, target: P2 = HB_REST;
  for (const e of WHITE_MOVES()) {
    if (t < e.t0 - 0.3 || t > e.t1 + 0.35) continue;
    const p = board.find((q) => q.id === e.id)!;
    const [x, y] = sqC(p.r, p.fi);
    target = toLocal([x - 4, y - p.lift - 52 * scD(7 - p.fi + 0.5)]);
    reach = t < e.t0 ? eio(seg(t, e.t0 - 0.3, e.t0)) : t > e.t1 + 0.05 ? 1 - eio(seg(t, e.t1 + 0.05, e.t1 + 0.35)) : 1;
  }
  g.hB = lp2(HB_REST, target, reach);
  g.rot = 6 * reach;
  g.look = reach > 0.1 ? [1, 0.6] : [1, 0.2];
  let front = false;
  if (sh === 'A' || sh === 'D' || sh === 'F') g.mood = 'smug';
  if (sh === 'B') {
    // the queen lands -> shock, the king falls -> his face slams into the board
    if (t > 2.28) { g.mood = 'shock'; g.look = [1, 0.5]; }
    const dive = t < 2.4 ? 0 : t < 2.56 ? Math.pow(seg(t, 2.4, 2.56), 2) : 1 - 0.06 * Math.sin((t - 2.56) * 18) * Math.exp(-(t - 2.56) * 6);
    g.rot = lerp(g.rot, 52, dive);
    g.hA = lp2(g.hA, [40, -150], dive); g.hB = lp2(g.hB, [120, -120], dive);
    if (t > 2.56) { g.mood = 'dizzy'; g.sq = 0.5 * Math.exp(-(t - 2.56) * 8); front = true; }
    if (t > 2.4) front = true;
  }
  if (sh === 'C') {
    const up = eio(seg(t, 3.92, 4.35));
    g.rot = 52 * (1 - up); front = up < 0.6;
    g.hA = lp2([40, -150], HA_REST, up); g.hB = lp2([120, -120], HB_REST, up);
    g.mood = t < 4.35 ? 'dizzy' : 'oof';
    g.look = [1, 0];
  }
  if (sh === 'E') { g.mood = 'focus'; g.look = [1, -0.1]; }
  if (sh === 'G') {
    g.mood = t > T.king - 0.1 ? 'shock' : 'worry'; g.look = [1, 0.7];
    g.hA = lp2(HA_REST, [-30, -60], seg(t, T.king - 0.1, T.king + 0.2));
  }
  if (sh === 'H') {
    g.mood = t < 13.4 ? 'worry' : 'shock'; g.look = [1, 0.5];
    // CHECKMATE -> he faints backwards
    const fall = eio(seg(t, 14.18, 14.5));
    if (t > 14.18) {
      g.rot = -92 * fall; g.x = GX + 40 * fall; g.y = lerp(GY, -48, fall);
      g.mood = t > 14.5 ? 'dizzy' : 'shock';
      g.hA = lp2(HA_REST, [-80, -150], fall); g.hB = lp2(HB_REST, [80, -150], fall);
      g.fA = lp2(g.fA, [-30, 60], fall);
    }
  }
  if (sh === 'I') {
    g.rot = -92; g.x = GX + 40; g.y = -48; g.mood = 'dizzy';
    g.hA = [-80, -150]; g.hB = [80, -150];
    g.fA = [-26 + 10 * Math.sin(t * 9), 70]; g.fB = [26, 70 - 12 * Math.max(0, Math.sin(t * 7))];
  }
  if (sh === 'J') {
    // he springs back up (boing) and goes for the f-pawn again
    const up = eio(seg(t, 16.8, 17.2));
    if (up < 1) {
      g.rot = -92 * (1 - up); g.x = GX + 40 * (1 - up); g.y = lerp(-48, GY, up);
      g.hA = lp2([-80, -150], HA_REST, up); g.hB = lp2([80, -150], g.hB, up);
      g.mood = 'oof';
    } else {
      g.sq = 0.4 * Math.sin((t - 17.2) * 20) * Math.exp(-(t - 17.2) * 7);
      g.mood = t > 17.6 ? 'smug' : 'happy';
    }
  }
  return {g, front};
};

// ---------- camera ----------
const OPEN: Key = {t: 0, x: -250, y: -215, k: 2.5};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'J') return camAt([{t: CUT_J, x: -300, y: -190, k: 1.6}, {t: 17.35, x: -260, y: -210, k: 1.9}, {t: TLAST - 0.32, x: OPEN.x, y: OPEN.y, k: OPEN.k}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: -240, y: -218, k: 2.6},                                      // A: him slamming his pawns
    {t: CUT_B, x: 190, y: -280, k: 1.7}, {t: CUT_B2 - 0.001, x: 120, y: -265, k: 1.8},            // B: the owl's pawn hops, the queen zooms
    {t: CUT_B2, x: -255, y: -235, k: 3.0}, {t: CUT_C - 0.001, x: -265, y: -240, k: 3.25},       // B2: his king falls, his face slams
    {t: CUT_C, x: 10, y: -300, k: 1.04}, {t: CUT_D - 0.001, x: 10, y: -300, k: 1.1},             // C: rewind, FOOL'S MATE
    {t: CUT_D, x: -215, y: -215, k: 2.45}, {t: CUT_E - 0.001, x: -205, y: -215, k: 2.6},         // D: f2-f3
    {t: CUT_E, x: 250, y: -285, k: 1.75}, {t: 8.2, x: 170, y: -260, k: 1.6}, {t: CUT_F - 0.001, x: 160, y: -260, k: 1.6}, // E: e7-e5, the path
    {t: CUT_F, x: -215, y: -215, k: 2.45}, {t: CUT_G - 0.001, x: -205, y: -215, k: 2.6},         // F: g2-g4
    {t: CUT_G, x: -110, y: -210, k: 2.05}, {t: 11.9, x: -170, y: -215, k: 2.3}, {t: CUT_H - 0.001, x: -230, y: -230, k: 2.7}, // G: the gap to the king
    {t: CUT_H, x: 40, y: -250, k: 1.6}, {t: 13.9, x: -40, y: -240, k: 1.75},                    // H: the queen slides in
    {t: 14.06, x: -210, y: -220, k: 2.3}, {t: CUT_I - 0.001, x: -250, y: -200, k: 2.15},
    {t: CUT_I, x: -320, y: -170, k: 1.6}, {t: CUT_J - 0.001, x: -310, y: -175, k: 1.7},              // I: nothing is faster
  ] as Key[], t);
};

// ---------- highlights on the board ----------
const PathLine: React.FC<{from: P2; to: P2; p: number; col: string; w?: number}> = ({from, to, p, col, w = 9}) => {
  if (p < 0.01) return null;
  const e = lp2(from, to, p);
  const a = Math.atan2(e[1] - from[1], e[0] - from[0]) * 180 / Math.PI;
  return <g>
    <path d={`M ${from.join(' ')} L ${e.join(' ')}`} stroke={INK} strokeWidth={w + 6} strokeLinecap="round" strokeDasharray="2 22" fill="none" />
    <path d={`M ${from.join(' ')} L ${e.join(' ')}`} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray="2 22" fill="none" />
    <g transform={`translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${a.toFixed(1)})`}><path d="M 4 0 L -16 -13 L -16 13 Z" fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>
  </g>;
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const FoolScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}}> = ({t, uid = 'm', thumb, camK}) => {
  const sh = shotOf(t);
  const tau = sh === 'J' ? t - TLAST : t;
  const tc = sh === 'J' ? tau : t;     // idle clock: the last shot runs on the opening clock so it lands on frame 0
  const board = boardAt(t);
  const {g, front} = himAt(t, board);
  if (sh === 'J' || sh === 'A') g.tilt = 2 * Math.sin(tc * 1.7);
  const ow = owlAt(t);
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, 0.0, 5, 9) + hit(t, 2.3, 7, 8) + hit(t, 2.56, 14, 7) + hit(t, 13.45, 7, 8) + hit(t, T.mate, 10, 6) + hit(t, 14.5, 8, 7) + hit(t, 6.0, 3, 9) + hit(t, 9.85, 3, 9);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const sorted = [...board].sort((a, b) => (7 - b.fi) - (7 - a.fi) || a.r - b.r);
  // squares and lines
  const pathP = sh === 'E' ? seg(t, T.path, T.path + 0.6) : sh === 'G' ? 1 : sh === 'H' ? 1 - seg(t, 13.0, 13.4) : 0;
  const gapK = sh === 'G' ? popIn(t, T.gap, 0.25) : sh === 'H' ? 1 - seg(t, 14.0, 14.3) : 0;
  const glow = 0.55 + 0.35 * Math.sin(t * 12);
  const kingLine = sh === 'G' ? seg(t, T.straight, T.straight + 0.5) : sh === 'H' && t < 14.0 ? 1 : 0;
  const lift = (p: P2, k = 30): P2 => [p[0], p[1] - k];
  const counter = t < 6.0 ? 0 : t < 9.85 ? 1 : 2;
  const sk = {
    one: popIn(tau, 0.25, 0.22) * inS(tau, 0.25, CUT_B),
    two: popIn(t, 1.0, 0.22) * inS(t, 1.0, CUT_B),
    check: popIn(t, 2.32, 0.2) * inS(t, 2.32, CUT_C),
    bonk: pulse(t, 2.57, 0.6),
    moves: popIn(t, T.two, 0.22) * inS(t, T.two, CUT_C),
    rewind: popIn(t, 3.9, 0.2) * inS(t, 3.9, 4.45),
    fools: popIn(t, T.fools, 0.3) * inS(t, T.fools, CUT_D),
    open: popIn(t, 7.55, 0.22) * inS(t, 7.55, CUT_F),
    path: popIn(t, 8.2, 0.22) * inS(t, 8.2, CUT_F),
    gap: popIn(t, T.gap, 0.22) * inS(t, T.gap, CUT_H),
    king: popIn(t, T.king, 0.22) * inS(t, T.king, CUT_H),
    mate: popIn(t, T.mate, 0.25) * inS(t, T.mate, CUT_I),
    thud: pulse(t, 14.5, 0.55),
    fastest: popIn(t, T.faster, 0.25) * inS(t, T.faster, CUT_J),
    twoM: popIn(t, 15.3, 0.25) * inS(t, 15.3, CUT_J),
    again: popIn(tau, -1.05, 0.24) * inS(tau, -1.05, -0.4),
  };
  const bubbleK = sh === 'J' ? popIn(tau, -0.42, 0.3) : 1;
  const wk = sqC(1, 4), hq = sqC(4, 7), dq = sqC(8, 3);
  const dizzy = (sh === 'B' && t > 2.6) || (sh === 'I') || (sh === 'H' && t > 14.5);
  const hp = (() => { // his head centre in world space (for stars)
    const a = g.rot * D2R, hx = g.x + Math.sin(a) * 206 * g.s / 1.25 * 1.25, hy = g.y - Math.cos(a) * 206;
    return [hx, hy] as P2;
  })();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FBF7EC'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
        <linearGradient id="oBody" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#A07D5B" /><stop offset="0.6" stopColor={OWL} /><stop offset="1" stopColor={OWL2} /></linearGradient>
        <linearGradient id="oHead" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#A9845F" /><stop offset="1" stopColor={OWL2} /></linearGradient>
        <radialGradient id="oIris" cx="0.5" cy="0.5" r="0.5"><stop offset="0.35" stopColor={IRIS} /><stop offset="1" stopColor={IRIS2} /></radialGradient>
      </defs></svg>
      {/* the floor line far behind */}
      <Layer cam={cam} z={1000}><W><rect x={-2000} y={0} width={4000} height={1400} fill="#E9DFC9" /><path d="M -2000 0 H 2000" stroke={INK} strokeWidth={7} /></W></Layer>
      <Layer cam={cam} z={1000}>
        <Table />
        <W>
          {/* the gap: f2 and g3 glow red; the queen's path; the line to the king */}
          {gapK > 0.01 ? [[2, 5], [3, 6]].map(([r, fi]) => <path key={`${r}${fi}`} d={`M ${sqPoly(r, fi, 0.06)} Z`} fill={RED} opacity={gapK * glow} stroke={INK} strokeWidth={3} />) : null}
          {sh === 'H' && t > 13.45 && t < 14.3 ? <path d={`M ${sqPoly(1, 4, 0.04)} Z`} fill={RED} opacity={glow} /> : null}
        </W>
        {!front ? <Guy t={tc} g={g} /> : null}
        <W>{sorted.map((p) => <PieceG key={p.id} p={p} t={t} />)}</W>
        <W>
          <PathLine from={lift(dq)} to={lift(hq)} p={pathP} col={GOLD} />
          <PathLine from={lift(hq, 20)} to={lift(wk, 60)} p={kingLine} col={RED} w={8} />
          {/* the queen's speed lines */}
          {board.find((p) => p.id === BQ)!.moving ? (() => { const q = board.find((p) => p.id === BQ)!; const [x, y] = sqC(q.r, q.fi);
            return [0, 1, 2].map((i) => <path key={i} d={`M ${x + 30 + i * 6} ${y - 20 - i * 18} l ${50 + i * 10} ${-22}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />); })() : null}
        </W>
        {front ? <Guy t={tc} g={g} /> : null}
        <Owl x={ow.x} y={ow.y} yaw={0} t={tc} mood={ow.mood} wing={ow.wing} tilt={ow.tilt} />
        {dizzy ? <W>{[0, 1, 2].map((i) => { const a = t * 4 + i * 2.1; return <Star key={i} x={hp[0] + Math.cos(a) * 80} y={hp[1] - 40 + Math.sin(a) * 22} s={0.55} rot={t * 200} />; })}</W> : null}
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'J' ? <>
          <Txt x={sqC(3, 5)[0] + 10} y={-330} s={sk.one} text="1" size={70} rot={-6} fill={GOLD} />
          <Txt x={sqC(4, 6)[0] + 60} y={-300} s={sk.two} text="2" size={70} rot={6} fill={GOLD} />
          <Txt x={GX + 60} y={-460} s={sk.again} text="AGAIN" size={60} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <>
                    <Txt x={-300} y={-420} s={sk.bonk} text="BONK" size={56} rot={-8} fill={GOLD} />
          <Txt x={-265} y={-95} s={sk.moves} text="2 MOVES" size={46} rot={4} fill="#FFFFFF" />
        </> : null}
        {sh === 'C' ? <Txt x={40} y={-420} s={sk.rewind} text="REWIND" size={64} rot={-4} fill="#FFFFFF" /> : null}
        {sh === 'E' ? <>
          <Txt x={sqC(5, 4)[0] + 10} y={-300} s={sk.open} text="OPEN" size={50} rot={-6} fill="#FFFFFF" />
          <Txt x={100} y={-100} s={sk.path} text="PATH" size={56} rot={5} fill={GOLD} />
        </> : null}
        {sh === 'G' ? <>
          <Txt x={-110} y={-95} s={sk.gap} text="GAP" size={58} rot={5} fill={RED} />
          <Txt x={wk[0] - 10} y={-330} s={sk.king} text="YOUR KING" size={44} rot={-5} fill="#FFFFFF" />
        </> : null}
        {sh === 'H' ? <Txt x={-300} y={-70} s={sk.thud} text="THUD" size={56} rot={-8} fill={GOLD} /> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <div style={{position: 'absolute', left: 540, top: 560, transform: `translate(-50%,-50%) rotate(-4deg) scale(${sk.fools})`, background: GOLD,
          border: `10px solid ${INK}`, borderRadius: 34, padding: '14px 46px', boxShadow: `0 12px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 118, color: INK,
          whiteSpace: 'nowrap', letterSpacing: -2}}>FOOL'S MATE</div> : null}
        {sh === 'D' || sh === 'E' || sh === 'F' || sh === 'G' ? <div style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) rotate(-3deg) scale(${popIn(t, CUT_D + 0.05, 0.25)})`,
          background: '#fff', border: `9px solid ${INK}`, borderRadius: 28, padding: '10px 40px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 80,
          color: INK, whiteSpace: 'nowrap'}}>YOUR MOVES <span style={{color: counter === 2 ? RED : INK, display: 'inline-block',
            transform: `scale(${1 + 0.35 * (pulse(t, 6.0, 0.25) + pulse(t, 9.85, 0.25))})`}}>{counter}</span></div> : null}
        {sh === 'H' ? <div style={{position: 'absolute', left: 540, top: 1330, transform: `translate(-50%,-50%) rotate(-5deg) scale(${sk.mate})`, fontFamily: FONT, fontWeight: 900,
          fontSize: 140, color: RED, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', letterSpacing: -3}}>CHECKMATE</div> : null}
        {sh === 'I' ? <>
          <div style={{position: 'absolute', left: 540, top: 600, transform: `translate(-50%,-50%) rotate(-3deg) scale(${sk.fastest})`, background: GOLD, border: `10px solid ${INK}`,
            borderRadius: 32, padding: '12px 40px', boxShadow: `0 12px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 96, color: INK, whiteSpace: 'nowrap'}}>FASTEST MATE</div>
          <div style={{position: 'absolute', left: 540, top: 790, transform: `translate(-50%,-50%) rotate(4deg) scale(${sk.twoM})`, fontFamily: FONT, fontWeight: 900,
            fontSize: 110, color: '#fff', WebkitTextStroke: `15px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>2 MOVES</div>
        </> : null}
        {sh === 'A' || sh === 'J' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what's the fastest way to lose at chess??" handle="@pawn_doodle" likes="2.7K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.45} until={CUT_J - 0.08} text="Did you ever fall for it?" />
      </>}
      <span style={{display: 'none'}}>{uid}</span>
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const foolCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the swish of the slammed pawn, its clack, the second pawn
    {f: 'whoosh.wav', at: 0, db: -10}, {f: 'clack.wav', at: 0.25, db: -8}, {f: 'whoosh.wav', at: 0.75, db: -20}, {f: 'clack.wav', at: 1.02, db: -10},
    // B: the owl's pawn hops, the queen zooms in, the king falls, his face slams the board
    {f: 'owl_hoot.wav', at: 1.76, db: -24, to: 0.5}, {f: 'clack.wav', at: 1.98, db: -16}, {f: 'flyby.wav', at: 2.02, db: -16, to: 0.4}, {f: 'clack.wav', at: 2.3, db: -4},
    {f: 'thud.wav', at: 2.45, db: -18}, {f: 'bonk.wav', at: 2.56, db: -4}, {f: 'dizzy_birds.wav', at: 2.75, db: -22, to: 1.0}, {f: 'crowd_laugh.wav', at: 3.0, db: -28, to: 0.8},
    // C: rewind, the title
    {f: 'rewind.wav', at: 3.86, db: -16, to: 0.6}, {f: 'ding.mp3', at: T.fools, db: -20}, {f: 'owl_hoot.wav', at: 5.0, db: -28, to: 0.4},
    // D: f2-f3
    {f: 'whoosh.wav', at: 5.68, db: -24}, {f: 'clack.wav', at: 6.0, db: -10}, {f: 'pop.wav', at: 6.0, db: -22},
    // E: e7-e5, the path is drawn
    {f: 'owl_hoot.wav', at: T.owl - 0.02, db: -20, to: 0.6}, {f: 'clack.wav', at: 7.72, db: -12}, {f: 'scribble.wav', at: T.path, db: -24, to: 0.6}, {f: 'shing.wav', at: T.queen, db: -22},
    // F: g2-g4
    {f: 'whoosh.wav', at: 9.5, db: -24}, {f: 'clack.wav', at: 9.85, db: -10}, {f: 'pop.wav', at: 9.85, db: -22},
    // G: the gap glows, his king
    {f: 'heartbeat_fast.wav', at: T.gap, db: -24, to: 1.4}, {f: 'gasp.wav', at: T.king, db: -20},
    // H: the queen slides in, CHECKMATE, he faints
    {f: 'slide_down.wav', at: 12.98, db: -18, to: 0.5}, {f: 'clack.wav', at: 13.45, db: -4}, {f: 'crowd_ooh.wav', at: 13.6, db: -28, to: 0.6},
    {f: 'thud.wav', at: T.mate, db: -10}, {f: 'record_scratch.wav', at: T.mate, db: -22, to: 0.5}, {f: 'thud.wav', at: 14.5, db: -6},
    {f: 'dizzy_birds.wav', at: 14.6, db: -22, to: 1.2}, {f: 'crowd_laugh.wav', at: 14.7, db: -24, to: 1.1},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // I: nothing is faster
    {f: 'owl_hoot.wav', at: 15.15, db: -20, to: 0.6}, {f: 'ding.mp3', at: T.faster, db: -20}, {f: 'sad_trombone.wav', at: 16.0, db: -28, to: 0.7},
    // J: the pieces fly back, he springs up and goes again; frame 0's whoosh is the next loop's first sound
    {f: 'rewind.wav', at: 16.78, db: -20, to: 0.5}, {f: 'boing.wav', at: 16.95, db: -18}, {f: 'pop.wav', at: TLAST - 0.42, db: -24},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const FoolFx: React.FC = () => <SoundLayer cues={foolCues()} />;
export const FoolVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<FoolScene t={0} uid="s" />}>
        <FoolScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="foolsmate/vo/tight.mp3" voiceAt={0.1} cues={foolCues()} />
    </AbsoluteFill>
  );
};
export const FoolWide: React.FC = () => <WideFit.Provider value={0.72}><FoolVideo /></WideFit.Provider>;
void clamp;
