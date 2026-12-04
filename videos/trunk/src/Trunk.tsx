// "What if you had an elephant's trunk?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: under a river he stands on the bottom breathing through his own trunk like a snorkel (FWOOP, the tip sucks air at the
// surface), a smug elephant beside him does the same. 2.2 close-up: a big breath, his chest X-ray flashes, the lungs' lining
// bleeds (POP 3.35), he coughs a spout out of the trunk tip. 3.95 elephants really do it: one walks along the river bottom with
// only the trunk tip out, the tip pops up beside a duck (QUACK, laugh). 6.95 he walks down the slope: DEPTH 0 -> 2 M, the water
// squeezes his chest. 9.95 X-ray YOUR CHEST: the thin wet gap round the lungs, the squeeze, the tiny vessels BURST. 12.55 X-ray
// ELEPHANT CHEST: the lungs glued to the chest wall, the squeeze does nothing (NO TEAR). 16.95 the last line "But he still follows
// the elephant in." is spoken over the opening picture: he wades back in to the frame-0 spot (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd} from './lib/kit';
import {Guy, GS, G0, P2, P, lp2, inS, pulse, Txt, GOLD, RED, WHITE, headPt} from './rig';
import {Elephant, Duck, cbez, taper, TrunkTip, EFace} from './ele';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.2, the rest 1.14 / 1.12, the last 1.06; word times refined with
// scripts/refine_words.py). The last word ends 19.08 s.
export const DURATION = 1156 / FPS;   // 19.27 s: the frame before the last sits on boil frame 0, like frame 0
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  breathe: 0.11, trunk: 1.72, lungs: 2.58, bleed: 3.35,
  elephants: 4.03, really: 4.37, trunk2: 5.84, out: 6.45,
  two: 7.06, down: 7.46, water: 8.19, squeezes: 8.56, chest: 9.47, tiny: 10.29, vessels: 10.67, lungs3: 11.50, burst: 11.92,
  an: 12.67, lungs4: 13.23, glued: 13.66, inside: 14.31, chest2: 14.97, so: 15.73, nothing: 15.89, tear: 16.44,
  but: 17.16, follows: 17.80, elephant: 18.25, in: 18.63,
  cta: 12.7,
};
const CUT_B = 2.2, CUT_C = 3.95, CUT_D = 6.95, CUT_X = 9.95, CUT_E = 12.55, CUT_G = 16.95;
type Shot = 'A' | 'B' | 'C' | 'D' | 'X' | 'E' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_X ? 'D' : t < CUT_E ? 'X' : t < CUT_G ? 'E' : 'G');

// ---------- colours / stages ----------
const WATER = '#A9DDF2', WATER_DK = '#6FC0E2', SAND = '#EAD5A2', SAND_DK = '#D4B878', REED = '#7CC46A', REED_DK = '#4E9A45', BANK = '#9BD27E';
const PINK = '#F4A0B4', PINK_DK = '#D9728C', XNAVY = '#17204A', XLINE = '#DCE6FF';
const WS = -420;                         // the water surface
const XC = 1800, XD = 3600, XE = 5400;
const HIM_X = -100, ELE_X = 300, ELE_S = 1.35;
/** river bottom height (the slope in shot D goes from wading depth to deep) */
const bedY = (x: number) => (x > XD - 560 && x < XD - 60 ? lerp(-300, 0, eio(seg(x, XD - 520, XD - 120))) : 0);

// ---------- the set ----------
const River: React.FC<{t: number}> = ({t}) => {
  const x0 = -1400, x1 = 7200;
  const bed: P2[] = [];
  for (let x = x0; x <= x1; x += 40) bed.push([x, bedY(x) + 6 * Math.sin(x * 0.02)]);
  return (
    <W>
      {/* far bank above the water */}
      <path d={`M ${x0} ${WS + 4} ${Array.from({length: 44}, (_, i) => `Q ${x0 + i * 200 + 100} ${WS - 70 - 30 * rnd(i)} ${x0 + (i + 1) * 200} ${WS + 4}`).join(' ')} Z`}
        fill={BANK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* river bottom */}
      <path d={`M ${P(bed[0])} ${bed.slice(1).map((p) => 'L ' + P(p)).join(' ')} L ${x1} 1400 L ${x0} 1400 Z`} fill={SAND} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {Array.from({length: 140}, (_, i) => { const x = x0 + i * 61 + 30 * rnd(i); return <ellipse key={i} cx={x} cy={bedY(x) + 40 + 220 * rnd(i * 3.3)} rx={7 + 5 * rnd(i * 1.7)} ry={5 + 3 * rnd(i * 2.1)} fill={SAND_DK} />; })}
      {/* reeds */}
      {Array.from({length: 46}, (_, i) => {
        const x = x0 + 120 + i * 190 + 60 * rnd(i * 4.1), y = bedY(x) + 8, h = 90 + 80 * rnd(i * 5.3), sw = 10 * Math.sin(t * 1.8 + i);
        return <g key={i}>
          <path d={`M ${x} ${y} Q ${x - 10 + sw} ${y - h * 0.5} ${x + sw * 1.6} ${y - h}`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d={`M ${x} ${y} Q ${x - 10 + sw} ${y - h * 0.5} ${x + sw * 1.6} ${y - h}`} stroke={i % 2 ? REED : REED_DK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M ${x + 14} ${y} Q ${x + 24 + sw} ${y - h * 0.4} ${x + 18 + sw * 1.3} ${y - h * 0.72}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d={`M ${x + 14} ${y} Q ${x + 24 + sw} ${y - h * 0.4} ${x + 18 + sw * 1.3} ${y - h * 0.72}`} stroke={REED} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>;
      })}
    </W>
  );
};
/** the water: a see-through band from the surface down (its own flat Layer), light rays, the wavy surface line */
const Water: React.FC<{t: number}> = ({t}) => {
  const x0 = -1400, x1 = 7200, n = 108;
  const surf = Array.from({length: n + 1}, (_, i) => { const x = x0 + (x1 - x0) * i / n; return [x, WS + 9 * Math.sin(x * 0.018 + t * 2.4)] as P2; });
  return (
    <W>
      <path d={`M ${P(surf[0])} ${surf.slice(1).map((p) => 'L ' + P(p)).join(' ')} L ${x1} 1400 L ${x0} 1400 Z`} fill={WATER} opacity={0.42} />
      {Array.from({length: 30}, (_, i) => { const x = x0 + i * 300 + 80 * Math.sin(t * 0.6 + i); return <path key={i} d={`M ${x} ${WS} L ${x + 70} ${WS} L ${x + 230} 0 L ${x + 150} 0 Z`} fill="#FFFFFF" opacity={0.13} />; })}
      <path d={`M ${P(surf[0])} ${surf.slice(1).map((p) => 'L ' + P(p)).join(' ')}`} stroke={WATER_DK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M ${P(surf[0])} ${surf.slice(1).map((p) => 'L ' + P(p)).join(' ')}`} stroke="#FFFFFF" strokeWidth={3} fill="none" strokeDasharray="40 70" opacity={0.8} transform="translate(0 10)" />
    </W>
  );
};
/** rising bubbles from points along the bottom */
const Bubbles: React.FC<{t: number; xs: number[]; top?: number}> = ({t, xs, top = WS + 20}) => (
  <W>{xs.map((x, i) => [0, 1, 2].map((j) => {
    const sp = 120 + 40 * rnd(i * 3 + j), y0 = bedY(x) - 20, H = y0 - top;
    const y = y0 - ((t * sp + (j / 3 + rnd(i)) * H) % H);
    const r = 6 + 6 * rnd(i * 7 + j);
    return <circle key={`${i}-${j}`} cx={x + 10 * Math.sin(t * 3 + i + j)} cy={y} r={r} fill="#E9F8FF" stroke={INK} strokeWidth={3.5} opacity={0.9} />;
  }))}</W>
);
const Fish: React.FC<{x: number; y: number; dir: number; t: number; c?: string}> = ({x, y, dir, t, c = '#FF9F43'}) => (
  <g transform={`translate(${x.toFixed(1)} ${(y + 6 * Math.sin(t * 4)).toFixed(1)}) scale(${dir} 1)`}>
    <path d={`M -30 0 L -52 ${-16 + 6 * Math.sin(t * 14)} L -52 ${16 + 6 * Math.sin(t * 14)} Z`} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={34} ry={20} fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={16} cy={-5} r={4.5} fill={INK} />
  </g>
);

// ---------- his trunk (drawn in world space: from the middle of his face up to the snorkel tip) ----------
const HisTrunk: React.FC<{g: GS; tip: P2; suck: number; spout?: number; t: number}> = ({g, tip, suck, spout = 0, t}) => {
  const base = headPt(g, [0, 12]);
  const c1: P2 = [base[0] - 6, base[1] + 55 * g.s];
  const c2: P2 = [tip[0] + 40, lerp(base[1], tip[1], 0.35)];
  const pts = cbez(base, c1, c2, tip, 18);
  const w0 = 38 * g.s * (1 - 0.12 * suck), w1 = 24 * g.s * (1 - 0.1 * suck);
  const last = pts[pts.length - 1], prev = pts[pts.length - 2];
  const a = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI + 90;
  // air lines being sucked in at the tip, or a cough spout blowing out
  const air = suck > 0.05 ? [-1, 0, 1].map((k) => {
    const ph = (t * 2.2 + k * 0.33) % 1;
    const sx = tip[0] + k * 34 * (1 - ph), sy = tip[1] - 70 * (1 - ph) - 10;
    return <path key={k} d={`M ${sx} ${sy} l ${-k * 6} 18`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={suck * (1 - ph * 0.5)} />;
  }) : null;
  const sp = spout > 0.01 ? Array.from({length: 7}, (_, k) => {
    const u = clamp(spout * 1.3 - k * 0.05), ang = -90 + (k - 3) * 14;
    const r = 30 + 160 * u, x = tip[0] + Math.cos(ang * Math.PI / 180) * r, y = tip[1] + Math.sin(ang * Math.PI / 180) * r;
    return <circle key={k} cx={x} cy={y} r={12 * (1 - 0.5 * u)} fill="#E9F8FF" stroke={INK} strokeWidth={4} opacity={1 - seg(spout, 0.7, 1)} />;
  }) : null;
  return (
    <W>
      <path d={taper(pts, w0, w1)} fill={WHITE} stroke={INK} strokeWidth={6.5 * g.s} strokeLinejoin="round" />
      {[5, 8, 11, 14].map((i) => { const p = pts[i], q = pts[i + 1]; const an = Math.atan2(q[1] - p[1], q[0] - p[0]); const w = lerp(w0, w1, i / 18) * 0.34;
        return <path key={i} d={`M ${P([p[0] - Math.sin(an) * w, p[1] + Math.cos(an) * w])} L ${P([p[0] + Math.sin(an) * w * 0.6, p[1] - Math.cos(an) * w * 0.6])}`} stroke="#B9B5AE" strokeWidth={4 * g.s} strokeLinecap="round" />; })}
      <TrunkTip p={last} a={a} w={26 * g.s} fill={WHITE} flare={suck} />
      {air}{sp}
    </W>
  );
};
/** his chest X-ray window (on the torso): lungs, vessels that go red */
const ChestXray: React.FC<{g: GS; k: number; bleed: number; t: number}> = ({g, k, bleed, t}) => k > 0.01 ? (
  <W><g transform={`translate(${g.x.toFixed(1)} ${(g.y - 52).toFixed(1)}) scale(${(g.s * k).toFixed(3)})`}>
    <circle r={50} fill={XNAVY} stroke={INK} strokeWidth={6} />
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 6} -32 C ${sd * 40} -36 ${sd * 42} 10 ${sd * 34} 30 C ${sd * 24} 36 ${sd * 10} 30 ${sd * 7} 20 Z`} fill={PINK} stroke={XLINE} strokeWidth={3} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => { const sd = i % 2 ? 1 : -1, y = -22 + (i >> 1) * 20;
      const r = 3 + 7 * clamp(bleed * 1.6 - i * 0.12);
      return <circle key={i} cx={sd * (38 - Math.abs(y) * 0.25)} cy={y} r={r} fill={RED} opacity={bleed > 0.01 ? 1 : 0} />; })}
    <path d="M 0 -40 L 0 -24" stroke={XLINE} strokeWidth={5} strokeLinecap="round" />
    <circle r={50} fill="none" stroke={RED} strokeWidth={6} opacity={bleed * (0.5 + 0.5 * Math.sin(t * 20))} />
  </g></W>
) : null;

// ---------- the X-ray panels (screen space) ----------
const Arrow: React.FC<{a: number; r: number; push: number}> = ({a, r, push}) => {
  const rr = r + 70 - 40 * push;
  return <g transform={`rotate(${a}) translate(${rr} 0)`}>
    <path d="M 70 -16 L 18 -16 L 18 -34 L -24 0 L 18 34 L 18 16 L 70 16 Z" fill="#7FD3F0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>;
};
/** a chest in cross-section: ribs ring, the lungs, and (people) a thin wet gap with tiny vessels, or (elephant) lungs glued to the wall */
const ChestPanel: React.FC<{t: number; k: number; ele: boolean; squeeze: number; burst: number; title: string; cy: number}> = ({t, k, ele, squeeze, burst, title, cy}) => {
  if (k < 0.01) return null;
  const R = 330, sq = squeeze * (0.6 + 0.4 * Math.sin(t * 9));
  const wall = ele ? 0 : 4 * sq;
  const lung = (sd: number) => `M ${sd * 22} -150 C ${sd * 150} -170 ${sd * 196} -40 ${sd * 186} 80 C ${sd * 178} 170 ${sd * 90} 186 ${sd * 30} 140 C ${sd * 18} 60 ${sd * 16} -60 ${sd * 22} -150 Z`;
  const vessels = Array.from({length: 14}, (_, i) => {
    const sd = i % 2 ? 1 : -1, u = (i >> 1) / 6, a = lerp(-1.25, 1.2, u);
    const cx = sd * (200 * Math.cos(a) + 18), cy2 = 210 * Math.sin(a) * 0.92;
    return {x: cx, y: cy2, i};
  });
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 ${cy}) scale(${k.toFixed(3)})`}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <Arrow key={a} a={a} r={R} push={sq} />)}
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g transform={`scale(${1 - 0.03 * sq})`}>
            {/* chest wall + ribs ring */}
            <ellipse rx={248} ry={250} fill="none" stroke={XLINE} strokeWidth={ele ? 34 : 22} opacity={0.9} />
            {Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; return <ellipse key={i} cx={Math.cos(a) * 248} cy={Math.sin(a) * 250} rx={16} ry={10} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 248} ${Math.sin(a) * 250})`} fill={XLINE} stroke={INK} strokeWidth={3} />; })}
            {/* people: the wet gap round each lung (light blue), elephant: none */}
            {!ele ? [-1, 1].map((sd) => <path key={'g' + sd} d={lung(sd)} fill="none" stroke="#7FD3F0" strokeWidth={30 + wall} transform={`scale(1.06)`} />) : null}
            {[-1, 1].map((sd) => <path key={sd} d={lung(sd)} fill={PINK} stroke={PINK_DK} strokeWidth={6} transform={ele ? 'scale(1.12)' : `scale(${1 - 0.02 * sq})`} />)}
            {/* elephant: the lungs glued to the wall - thick stitches all round */}
            {ele ? [-1, 1].map((sd) => Array.from({length: 11}, (_, i) => {
              const a = lerp(-1.3, 1.25, i / 10), x = sd * (206 * Math.cos(a) + 12), y = 214 * Math.sin(a) * 0.92;
              return <path key={sd + '-' + i} d={`M ${x - 14} ${y - 8} L ${x + 14} ${y + 8} M ${x - 14} ${y + 8} L ${x + 14} ${y - 8}`} stroke={GOLD} strokeWidth={7} strokeLinecap="round" />;
            })) : null}
            {/* people: tiny vessels in the lining swell, then burst */}
            {!ele ? vessels.map((v) => {
              const b = clamp(burst * 2.2 - (v.i % 5) * 0.18), sw = 1 + 0.5 * sq;
              return <g key={v.i}>
                <path d={`M ${v.x - 18} ${v.y} q 9 -10 18 0 t 18 0`} stroke={RED} strokeWidth={6 * sw} fill="none" strokeLinecap="round" />
                {b > 0.01 ? <circle cx={v.x} cy={v.y} r={8 + 30 * b} fill={RED} opacity={0.85} /> : null}
                {b > 0.01 && b < 0.6 ? <path d={`M ${v.x} ${v.y} m -34 -34 l 12 12 M ${v.x} ${v.y} m 34 -34 l -12 12 M ${v.x} ${v.y} m -34 34 l 12 -12 M ${v.x} ${v.y} m 34 34 l -12 -12`} stroke={GOLD} strokeWidth={6} strokeLinecap="round" /> : null}
              </g>;
            }) : null}
            {/* windpipe */}
            <path d="M 0 -250 L 0 -140 M 0 -140 L -26 -110 M 0 -140 L 26 -110" stroke={XLINE} strokeWidth={14} strokeLinecap="round" fill="none" />
          </g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 540, top: cy - 330 * k - 10, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: ele ? GOLD : '#fff',
        border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>{title}</div>
    </div>
  );
};

// ---------- the opening picture (A and G share it through the opening clock tau) ----------
const SUCK = (tau: number) => (tau >= 0 ? clamp(1 - seg(tau, 0.75, 1.1)) + 0.9 * Math.max(0, Math.sin((tau - 1.25) * 3.2)) * (tau > 1.25 ? 1 : 0) : 0);
const openHim = (tau: number, t: number): GS => {
  const g: GS = {...G0, x: HIM_X, y: -84 - 6 * Math.sin(t * 2.1), mood: 'smug', look: [0.5, -0.4], noMouth: true,
    hA: [-70, -10 + 8 * Math.sin(t * 2.3)], hB: [88, -120 + 10 * Math.sin(t * 2.6)], fA: [-28, 70], fB: [28, 70]};
  const s = SUCK(tau);
  g.sq = -0.35 * s;                                    // the chest/head stretch a little as he breathes in
  if (tau >= 0 && tau < 0.3) g.mood = 'proud';
  if (tau < 0) {
    // G: he wades in from the left, following the elephant, and settles into the frame-0 pose
    const u = eio(seg(tau, -2.25, -0.55)), walk = tau < -0.55 ? 1 : 0;
    const ph = tau * 9;
    g.x = lerp(-520, HIM_X, u);
    g.fA = [-28 + 22 * Math.sin(ph) * walk, 70 - 12 * Math.max(0, Math.sin(ph)) * walk];
    g.fB = [28 - 22 * Math.sin(ph) * walk, 70 - 12 * Math.max(0, -Math.sin(ph)) * walk];
    g.hA = lp2([-60 + 14 * Math.sin(ph) * walk, 30], g.hA, seg(tau, -0.7, -0.2));
    g.hB = lp2([60 - 14 * Math.sin(ph) * walk, 30], g.hB, seg(tau, -0.7, -0.2));
    g.mood = tau < -0.6 ? 'happy' : 'smug';
    g.look = tau < -0.6 ? [1, 0] : [0.5, -0.4];
  }
  return g;
};
const hisTip = (g: GS): P2 => {
  const head = headPt(g, [0, -64]);
  return [g.x - 92, Math.min(WS - 12, head[1] - 70)];
};

// ---------- per-shot states ----------
type EleS = {x: number; y: number; s: number; dir: number; face: EFace; tip?: P2; walk?: number; ph?: number};
type ST = {him?: GS; tip?: P2; suck?: number; spout?: number; xray?: number; bleed?: number; ele?: EleS; duck?: {x: number; jump: number; scared: boolean; dir: number}; fish?: number};
const openEle = (tau: number): EleS => ({x: ELE_X, y: 0, s: ELE_S, dir: -1, face: tau > -0.5 || tau < -1.6 ? 'smug' : 'smile', tip: [186, (WS - 10) / ELE_S]});
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'G') {
    const tau = sh === 'G' ? t - TLAST : t;
    const g = openHim(tau, sh === 'G' ? tau : t);
    return {him: g, tip: hisTip(g), suck: SUCK(tau), ele: openEle(tau), fish: tau};
  }
  if (sh === 'B') {
    // a big breath, the chest X-ray, the lining bleeds, he coughs a spout out of the tip
    const g: GS = {...G0, x: HIM_X, y: -84, mood: 'hold', look: [0.2, -0.6], noMouth: true, hA: [-70, -10], hB: [88, -120], fA: [-28, 70], fB: [28, 70]};
    const BL = T.bleed + 0.02;
    const breath = seg(t, CUT_B + 0.05, 3.1);
    g.sq = -0.55 * breath * (t < BL ? 1 : 0);
    if (t > BL) { g.mood = t < BL + 0.5 ? 'shock' : 'oof'; g.sq = 0.5 * Math.exp(-(t - BL) * 6); g.hA = lp2(g.hA, [-40, -60], seg(t, BL, BL + 0.15)); g.hB = lp2(g.hB, [40, -66], seg(t, BL, BL + 0.15)); }
    if (t > BL + 0.2) g.tilt = 5 * Math.sin((t - BL) * 30) * Math.exp(-(t - BL) * 3);
    return {him: g, tip: hisTip(g), suck: t < BL ? 0.4 + 0.6 * breath : 0, spout: seg(t, BL + 0.15, BL + 0.7),
      xray: popIn(t, 2.45, 0.25), bleed: seg(t, BL, BL + 0.35), ele: openEle(0)};
  }
  if (sh === 'C') {
    // an elephant walks along the river bottom, only the trunk tip out; the tip comes up beside a duck
    const ex = XC + lerp(-300, 20, seg(t, CUT_C, CUT_D));
    const tipY = (WS - 10) + (t < 5.15 ? 60 * (1 - seg(t, 4.9, 5.15)) * 0 : 0);
    const JUMP = 5.32;
    return {ele: {x: ex, y: 0, s: 1.05, dir: 1, face: t > 5.4 ? 'smile' : 'smug', tip: [236, tipY / 1.05 - (t > JUMP && t < JUMP + 0.3 ? 14 * Math.sin((t - JUMP) * 30) : 0)], walk: 1, ph: t * 5},
      duck: {x: XC + 290 + 80 * eout(seg(t, JUMP, JUMP + 0.55)), jump: seg(t, JUMP, JUMP + 0.55), scared: t > JUMP - 0.05 && t < 6.2, dir: -1}};
  }
  if (sh === 'D' || sh === 'X') {
    // he walks down the slope into deep water; the water squeezes his chest
    const u = eio(seg(t, CUT_D, 7.75));
    const x = lerp(XD - 470, XD - 40, u);
    const walk = t < 7.75 ? 1 : 0, ph = t * 9;
    const g: GS = {...G0, x, y: bedY(x) - 84, mood: t < T.squeezes ? 'happy' : 'worry', look: [0.4, -0.3], noMouth: true,
      hA: [-60 + 14 * Math.sin(ph) * walk, 30], hB: [60 - 14 * Math.sin(ph) * walk, 30],
      fA: [-28 + 22 * Math.sin(ph) * walk, 70 - 12 * Math.max(0, Math.sin(ph)) * walk], fB: [28 - 22 * Math.sin(ph) * walk, 70 - 12 * Math.max(0, -Math.sin(ph)) * walk]};
    if (t > T.squeezes) { const q = seg(t, T.squeezes, T.squeezes + 0.3); g.hA = lp2(g.hA, [-40, -50], q); g.hB = lp2(g.hB, [40, -56], q); g.sq = 0.25 * q * (0.7 + 0.3 * Math.sin(t * 9)); g.mood = 'oof'; }
    return {him: g, tip: hisTip(g), suck: t < 7.9 ? 0.5 : 0.2};
  }
  // E: the smug elephant underwater (its X-ray is a panel)
  return {ele: {x: XE + 170, y: 0, s: 1.35, dir: -1, face: 'smug', tip: [186, (WS - 10) / 1.35]}, fish: t};
};

// ---------- camera ----------
const OPEN: Key = {t: 0, x: -10, y: -265, k: 2.45};
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: -120, y: -255, k: 2.05}, {t: TLAST - 0.3, x: -10, y: -265, k: 2.45}, {...OPEN, t: TLAST}], t);
  if (sh === 'D' || sh === 'X') {
    const S = stateAt(Math.min(t, 9.9)).him!;
    return camAt([{t: 0, x: S.x + 30, y: S.y - 180, k: lerp(2.2, 2.6, seg(t, 8.4, 9.9))}], 0);
  }
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: -20, y: -265, k: 2.6},                                          // A: frame 0
    {t: CUT_B, x: HIM_X, y: -215, k: 3.5}, {t: 3.3, x: HIM_X, y: -225, k: 3.75},                  // B: his face + chest big
    {t: 3.45, x: HIM_X - 30, y: -280, k: 2.9}, {t: CUT_C - 0.001, x: HIM_X - 40, y: -290, k: 2.8},
    {t: CUT_C, x: XC - 120, y: -250, k: 1.8}, {t: 5.2, x: XC + 80, y: -310, k: 1.95},             // C: the walking elephant + duck
    {t: CUT_D - 0.001, x: XC + 170, y: -300, k: 1.85},
    {t: CUT_E, x: XE, y: -230, k: 1.6}, {t: CUT_G - 0.001, x: XE + 30, y: -240, k: 1.7},          // E: the elephant behind its X-ray
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const TrunkScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> =
  ({t, uid = 'm', thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'G' ? t - TLAST : t;
  const tc = sh === 'G' ? tau : t;        // idle clock: the last shot runs on the opening clock so it lands on frame 0 exactly
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, 0.0, 6, 9) + hit(t, T.bleed + 0.02, 12, 7) + hit(t, 5.32, 6, 8) + hit(t, T.burst, 12, 6) + hit(t, T.squeezes, 4, 6);
  const sh0 = shake(t, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const fishX = S.fish !== undefined ? 260 - ((S.fish * 70 + 4000) % 900) : null;
  const E = S.ele;
  const depth = sh === 'D' && S.him ? clamp(2 * ((S.him.y - 66) - WS) / ((-84 - 66) - WS), 0, 2) : 0;
  const sk = {
    breathe: popIn(tau, 0.35, 0.24) * inS(tau, 0.35, 2.0),
    bleed: popIn(t, T.bleed + 0.02, 0.22) * inS(t, T.bleed + 0.02, CUT_C),
    really: popIn(t, T.really, 0.22) * inS(t, T.really, 5.3),
    quack: pulse(t, 5.34, 0.6),
    justTrunk: popIn(t, T.trunk2, 0.24) * inS(t, T.trunk2, CUT_D),
    metres: popIn(t, T.down, 0.24) * inS(t, T.down, CUT_X),
    squeeze: popIn(t, T.squeezes, 0.24) * inS(t, T.squeezes, CUT_X),
    burst: popIn(t, T.burst, 0.22) * inS(t, T.burst, CUT_E),
    glued: popIn(t, T.glued, 0.22) * inS(t, T.glued, CUT_G),
    noTear: popIn(t, T.tear, 0.22) * inS(t, T.tear, CUT_G),
    again: popIn(tau, -0.95, 0.24) * inS(tau, -0.95, -0.3),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FBF7EC'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><River t={tc} /></Layer>
      <Layer cam={cam} z={1000} paper={false}><Bubbles t={tc} xs={[-330, -40, 160, 420, XC - 300, XC + 60, XC + 400, XD - 200, XD + 200, XE - 200, XE + 60, XE + 360]} /></Layer>
      <Layer cam={cam} z={1000}>
        {fishX !== null ? <W><Fish x={(sh === 'E' ? XE : 0) + fishX} y={-40} dir={-1} t={tc} /><Fish x={(sh === 'E' ? XE : 0) + fishX + 130} y={-75} dir={-1} t={tc + 1} c="#FFD43B" /></W> : null}
        {E ? <W><g transform={`translate(${E.x.toFixed(1)} ${E.y.toFixed(1)}) scale(${E.s})`}><Elephant t={tc} face={E.face} dir={E.dir} tip={E.tip} walk={E.walk} ph={E.ph} uid={uid} /></g></W> : null}
        {S.him ? <Guy t={tc} g={S.him} /> : null}
        {S.him && S.tip ? <HisTrunk g={S.him} tip={S.tip} suck={S.suck ?? 0} spout={S.spout} t={tc} /> : null}
        {S.duck ? <W><Duck x={S.duck.x} y={WS + 8} s={1} dir={S.duck.dir} t={t} jump={S.duck.jump} scared={S.duck.scared} /></W> : null}
      </Layer>
      <Layer cam={cam} z={1000} paper={false}><Water t={tc} /></Layer>
      <Layer cam={cam} z={1000}>{S.him ? <ChestXray g={S.him} k={S.xray ?? 0} bleed={S.bleed ?? 0} t={t} /> : null}</Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'G' ? <>
          <Txt x={HIM_X + 10} y={WS - 95} s={sk.breathe} text="AIR" size={54} rot={-6} fill={GOLD} />
          <Txt x={HIM_X - 40} y={-430 - 40} s={sk.again} text="AGAIN" size={52} rot={-5} fill={GOLD} />
        </> : null}
        {sh === 'B' ? <Txt x={HIM_X + 30} y={-350} s={sk.bleed} text="BLEED" size={46} rot={6} fill={RED} /> : null}
        {sh === 'C' ? <>
          <Txt x={XC - 60} y={-40} s={sk.really} text="REALLY" size={64} rot={-5} fill="#FFFFFF" />
          <Txt x={XC + 230} y={WS - 230} s={sk.quack} text="QUACK" size={60} rot={7} fill={GOLD} />
          <Txt x={XC + 170} y={-60} s={sk.justTrunk} text="JUST THE TRUNK" size={52} rot={-4} fill={GOLD} />
        </> : null}
        {sh === 'D' && S.him ? <>
          <Txt x={S.him.x + 120} y={S.him.y - 260} s={sk.squeeze} text="SQUEEZE" size={44} rot={6} fill="#FFFFFF" />
        </> : null}
      </Layer>}
      {/* the squeeze arrows round his chest (D) */}
      {sh === 'D' && S.him && !thumb ? <Layer cam={cam} z={1000} paper={false}><W>{[0, 60, 120, 180, 240, 300].map((a) => {
        const q = seg(t, T.squeezes, T.squeezes + 0.3), r = 100 - 16 * Math.sin(t * 9) * q;
        return q > 0.01 ? <g key={a} transform={`translate(${S.him!.x} ${S.him!.y - 52}) rotate(${a}) translate(${r} 0) scale(${0.45 * q})`}>
          <path d="M 70 -16 L 18 -16 L 18 -34 L -24 0 L 18 34 L 18 16 L 70 16 Z" fill="#7FD3F0" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g> : null;
      })}</W></Layer> : null}
      {thumb ? null : <>
        {sh === 'D' ? <div style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) rotate(-3deg) scale(${popIn(t, CUT_D + 0.05, 0.25)})`,
          background: '#fff', border: `9px solid ${INK}`, borderRadius: 28, padding: '10px 40px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, fontSize: 84,
          color: INK, whiteSpace: 'nowrap'}}>DEPTH <span style={{color: depth > 1.95 ? RED : INK}}>{depth.toFixed(1)} M</span></div> : null}
        {sh === 'D' ? <div style={{position: 'absolute', left: 760, top: 470, transform: `translate(-50%,-50%) rotate(5deg) scale(${sk.metres})`, fontFamily: FONT, fontWeight: 900,
          fontSize: 70, color: GOLD, WebkitTextStroke: `11px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>2 METRES</div> : null}
        {sh === 'X' ? <>
          <ChestPanel t={t} k={popIn(t, CUT_X, 0.3)} ele={false} squeeze={seg(t, CUT_X + 0.1, 10.4)} burst={seg(t, T.burst, T.burst + 0.5)} title="YOUR CHEST" cy={1060} />
          <div style={{position: 'absolute', left: 540, top: 1480, transform: `translate(-50%,-50%) rotate(-4deg) scale(${sk.burst})`, fontFamily: FONT, fontWeight: 900,
            fontSize: 110, color: RED, WebkitTextStroke: `15px ${INK}`, paintOrder: 'stroke fill'}}>BURST</div>
          <div style={{position: 'absolute', left: 540, top: 1480, transform: `translate(-50%,-50%) rotate(3deg) scale(${popIn(t, T.vessels, 0.22) * inS(t, T.vessels, T.burst)})`, fontFamily: FONT, fontWeight: 900,
            fontSize: 72, color: '#fff', WebkitTextStroke: `11px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>TINY VESSELS</div>
        </> : null}
        {sh === 'E' ? <>
          <ChestPanel t={t} k={popIn(t, CUT_E, 0.3)} ele squeeze={seg(t, T.so, T.so + 0.3)} burst={0} title="ELEPHANT CHEST" cy={1120} />
          <div style={{position: 'absolute', left: 540, top: 1560, transform: `translate(-50%,-50%) rotate(-4deg) scale(${sk.glued * (1 - sk.noTear)})`, fontFamily: FONT, fontWeight: 900,
            fontSize: 100, color: GOLD, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill'}}>GLUED</div>
          <div style={{position: 'absolute', left: 540, top: 1560, transform: `translate(-50%,-50%) rotate(3deg) scale(${sk.noTear})`, fontFamily: FONT, fontWeight: 900,
            fontSize: 100, color: '#fff', WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>NO TEAR</div>
        </> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you had an elephant's trunk??" handle="@trunk_doodle" likes="3.1K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.4} until={CUT_G - 0.08} text="Would you snorkel with it?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const trunkCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const uw = (a: number, b: number): Cue[] => { const out: Cue[] = []; for (let x = a; x < b - 0.2; x += 3.8) out.push({f: 'underwater.wav', at: x, db: -27, to: Math.min(3.9, b - x)}); return out; };
  const cues: Cue[] = [
    // A (frame 0): the suction pop of the first breath + a splash, under water
    {f: 'fwoop.wav', at: 0, db: -8}, {f: 'splash.wav', at: 0, db: -16}, ...uw(0, CUT_B), {f: 'bubbles.wav', at: 0.9, db: -26},
    {f: 'pop.wav', at: 0.35, db: -24}, {f: 'fwoop.wav', at: 1.3, db: -20},
    // B: a long breath in (stretch), the lining bleeds (POP + crack), a coughed spout
    ...uw(CUT_B, CUT_C), {f: 'stretch.wav', at: 2.3, db: -22, to: 1.0}, {f: 'pop.wav', at: T.bleed + 0.02, db: -6}, {f: 'crack.wav', at: T.bleed - 0.28, db: -18},
    {f: 'cough.wav', at: T.bleed + 0.2, db: -12}, {f: 'bubblestream.wav', at: T.bleed + 0.18, db: -20, to: 0.8}, {f: 'cough.wav', at: 3.85, db: -18},
    // C: the elephant walking on the bottom, the trunk tip pops up by a duck
    {f: 'page_flip.wav', at: CUT_C - 0.36, db: -24}, {f: 'waves.wav', at: CUT_C, db: -30}, {f: 'trumpet.wav', at: 4.1, db: -24},
    ...[4.5, 5.1, 5.7, 6.3].map((a) => ({f: 'thud.wav', at: a, db: -30})), {f: 'fwoop.wav', at: 5.25, db: -18},
    {f: 'quack.wav', at: 5.32, db: -12}, {f: 'splash.wav', at: 5.86, db: -20}, {f: 'crowd_laugh.wav', at: 5.95, db: -27, to: 0.8},
    // D: walking down the slope, the depth counter, the squeeze
    {f: 'page_flip.wav', at: CUT_D - 0.36, db: -24}, ...uw(CUT_D, CUT_X), ...[7.1, 7.35, 7.6].map((a) => ({f: 'step.wav', at: a, db: -28})),
    ...ticks(7.0, 7.75, 9), {f: 'ding.mp3', at: 7.78, db: -24}, {f: 'strain.mp3', at: T.squeezes, db: -24, to: 1.0}, {f: 'gasp.wav', at: 9.0, db: -24},
    // X: the X-ray of your chest, vessels swell and burst
    {f: 'scanner.wav', at: CUT_X, db: -22}, {f: 'stretch.wav', at: 10.3, db: -24, to: 1.0},
    ...[0, 0.07, 0.15, 0.26, 0.36].map((d, i) => ({f: 'pop.wav', at: T.burst + d, db: i ? -14 : -6})), {f: 'crowd_gasp.wav', at: T.burst + 0.2, db: -26},
    // E: the elephant's chest: glued (padlock clack), the squeeze does nothing
    {f: 'page_flip.wav', at: CUT_E - 0.3, db: -24}, {f: 'scanner.wav', at: CUT_E + 0.05, db: -24}, ...uw(CUT_E, CUT_G),
    {f: 'clack.wav', at: T.glued, db: -16}, {f: 'strain.mp3', at: T.so, db: -26, to: 0.6}, {f: 'ding.mp3', at: T.tear, db: -20},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // G: he wades back in after the elephant; frame 0's fwoop is the next loop's first sound
    {f: 'splash.wav', at: CUT_G + 0.02, db: -18}, ...uw(CUT_G, TLAST - 0.05), ...[17.3, 17.65, 18.0, 18.35].map((a) => ({f: 'step.wav', at: a, db: -30})),
    {f: 'pop.wav', at: TLAST - 0.42, db: -24},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const TrunkFx: React.FC = () => <SoundLayer cues={trunkCues()} />;
export const TrunkVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<TrunkScene t={0} uid="s" />}>
        <TrunkScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="trunk/vo/tight.mp3" voiceAt={0.1} cues={trunkCues()} />
    </AbsoluteFill>
  );
};
export const TrunkWide: React.FC = () => <WideFit.Provider value={0.72}><TrunkVideo /></WideFit.Provider>;
void eout;
