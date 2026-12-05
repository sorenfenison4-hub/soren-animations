// "What if you could grow antlers like a moose?" - shark formula (CLAUDE.md, Growth), niche: animal powers. All drawn in code.
// Frame 0: beside a smug moose he chugs a giant carton of milk while moose antlers SHOOT out of his head (FWOOMP). 2.55 close-up:
// his chest turns to an X-ray, calcium dots stream out of his ribs up into the antlers, CRACK (3.64). 4.25 the moose: a time-lapse,
// sun / moon, the antlers grow a ruler step a day (2.5 CM A DAY). 7.0 both: his antlers keep growing, KG 0 -> 36, he wobbles and
// topples over, antlers first (THUD + laugh). 9.55 lying in the grass: "?" (CALCIUM? WHERE FROM?). 12.0 X-ray of a deer: calcium
// streams from the ribs into the antlers, RIBS 100 -> 77 % (-23 %). 16.45 he gets up, his antlers drop off (they shed), he tosses
// them away, picks up the milk and chugs - new antlers sprout = frame 0 (LOOP WITHOUT AN ENDING).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, eio, eout, clamp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, rnd, HEAD_R} from './lib/kit';
import {Guy, XGuy, GS, G0, P2, P, lp2, inS, pulse, Txt, GOLD, RED, WHITE, headTf, rot2, add, NECK} from './rig';

// voice: tight.mp3 at 0.1 s (scripts/vsplice.py: line 1 at 1.22, then 1.12 / 1.12 / 1.12 / 1.1 / 1.1, the last 1.06). Last word ends ~19.0 s.
export const DURATION = 1156 / FPS;   // 19.27 s: the frame before the last sits on boil frame 0 (1155 = 154 boil steps of 7.5 frames)
const NF = Math.round(DURATION * FPS);
export const TLAST = (NF - 1) / FPS;
export const T = {
  grow: 0.10, moose: 1.35, antlers: 2.00, ribs: 3.25, crack: 3.64,
  antlers2: 4.38, two: 5.09, cm: 5.66, day: 6.45,
  thirty: 7.15, kilos: 7.87, summer: 8.87,
  but: 9.66, calcium: 9.95, somewhere: 11.16,
  deer: 12.13, pull: 12.49, skeleton: 13.51, almost: 14.68, quarter: 15.19, ribs2: 15.73,
  so: 16.61, drinking: 17.21, milk: 18.42,
  cta: 12.45,
};
const CUT_B = 2.55, CUT_C = 4.25, CUT_D = 7.0, CUT_E = 9.55, CUT_F = 12.0, CUT_G = 16.45;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
const shotOf = (t: number): Shot => (t < CUT_B ? 'A' : t < CUT_C ? 'B' : t < CUT_D ? 'C' : t < CUT_E ? 'D' : t < CUT_F ? 'E' : t < CUT_G ? 'F' : 'G');

// ---------- colours / layout ----------
const GRASS = '#B5DB8E', GRASS_DK = '#7DB860', SOIL = '#E3D6A8', SOIL_DK = '#CBB984', PINE = '#5E9E6B', PINE_DK = '#3F7A50', TRUNK = '#9A6A43';
const MOOSE = '#8A5A3B', MOOSE_DK = '#5E3A24', MOOSE_LT = '#B0805A', ANTLER = '#EAD7AE', ANTLER_DK = '#C9AF7C';
const MILK_BLUE = '#5DA9E9';
const XNAVY = '#17204A', XLINE = '#DCE6FF', XCAL = '#FFE27A';
const HIM_X = -112, MOOSE_X = 262, MOOSE_S = 0.86;
const CARTON_GROUND: P2 = [HIM_X - 92, 0];          // where the carton stands when he puts it down
const SHED_AT: P2 = [-470, -30];                     // where the shed antlers land (off-frame in the opening shot)

// ====================================================================================================================
// the set: a meadow at the edge of a pine forest
// ====================================================================================================================
const Pine: React.FC<{x: number; h: number; s?: number; dark?: boolean}> = ({x, h, s = 1, dark}) => (
  <g transform={`translate(${x} 0) scale(${s})`}>
    <rect x={-10} y={-40} width={20} height={44} fill={TRUNK} stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => { const y0 = -30 - i * h * 0.26, w = 70 - i * 16; return <path key={i} d={`M ${-w} ${y0} L 0 ${y0 - h * 0.42} L ${w} ${y0} Z`}
      fill={dark ? PINE_DK : PINE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />; })}
  </g>
);
const Meadow: React.FC<{t: number}> = ({t}) => (
  <W>
    {Array.from({length: 22}, (_, i) => <Pine key={i} x={-1300 + i * 125 + 40 * rnd(i)} h={300 + 140 * rnd(i * 2.3)} s={0.9 + 0.3 * rnd(i * 5.1)} dark={i % 3 === 0} />)}
    <path d="M -1400 0 Q -700 -12 0 0 T 1600 0 L 1600 1400 L -1400 1400 Z" fill={SOIL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {Array.from({length: 60}, (_, i) => { const x = -1400 + i * 50 + 20 * rnd(i); return <ellipse key={i} cx={x} cy={30 + 160 * rnd(i * 3.1)} rx={6 + 5 * rnd(i * 1.3)} ry={4 + 3 * rnd(i * 2.2)} fill={SOIL_DK} />; })}
    {Array.from({length: 40}, (_, i) => {
      const x = -1380 + i * 75 + 30 * rnd(i * 4.4), h = 26 + 22 * rnd(i * 5.1), sw = 4 * Math.sin(t * 2 + i);
      return <path key={i} d={`M ${x - 12} 4 L ${x - 8 + sw} ${-h} L ${x} 2 L ${x + 6 + sw} ${-h * 1.2} L ${x + 10} 2 L ${x + 16 + sw} ${-h * 0.8} L ${x + 20} 4 Z`}
        fill={i % 4 ? GRASS : GRASS_DK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    })}
  </W>
);

// ====================================================================================================================
// a palmate moose antler: base at (0, 0), the palm spreading out to the side sd and up; g = growth (scale)
// ====================================================================================================================
const ANT_PTS: P2[] = [
  [-8, 6], [16, -6], [58, -18], [104, -26], [146, -46],
  [170, -88], [148, -84], [156, -124], [132, -112], [126, -150], [104, -128], [92, -162], [76, -134], [58, -156], [50, -124], [30, -136], [24, -98],
  [10, -44], [-10, -8],
];
const antD = (sd: number) => 'M ' + ANT_PTS.map(([x, y]) => P([x * sd, y])).join(' L ') + ' Z';
const Antler: React.FC<{sd: number; g: number; fill?: string; line?: string; w?: number; rot?: number}> = ({sd, g, fill = ANTLER, line = INK, w = 7, rot = 0}) => g > 0.01 ? (
  <g transform={`rotate(${rot * sd}) scale(${g.toFixed(4)})`}>
    <path d={antD(sd)} fill={fill} stroke={line} strokeWidth={w / Math.max(0.35, g)} strokeLinejoin="round" />
    <path d={`M ${12 * sd} -14 Q ${70 * sd} -34 ${120 * sd} -60`} stroke={fill === ANTLER ? ANTLER_DK : line} strokeWidth={5 / Math.max(0.35, g)} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
) : null;
const HIS_K = 0.62;
/** his two antlers, drawn in his head space (behind the head) */
const HisAntlers: React.FC<{g: GS; k: number; xray?: number; fillK?: number}> = ({g, k, xray = 0, fillK = 0}) => k > 0.01 ? (
  <W><g transform={headTf(g)}>
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 40} ${-HEAD_R * 0.62})`}>
      <Antler sd={sd} g={HIS_K * k} rot={-34} fill={xray > 0.5 ? (fillK > 0.01 ? '#FFF1B8' : XNAVY) : ANTLER} line={xray > 0.5 ? XLINE : INK} />
    </g>)}
  </g></W>
) : null;

// ====================================================================================================================
// the moose (side view, facing left; feet at y = 0): long legs, hump, big droopy nose, a bell under the chin, palm antlers
// ====================================================================================================================
type MMood = 'smug' | 'laugh' | 'shock' | 'happy';
type MooseS = {x: number; s: number; mood: MMood; ant: number; nod?: number; ruler?: number};
const MOOSE_HEAD: P2 = [-178, -318];
const Moose: React.FC<{t: number; m: MooseS}> = ({t, m}) => {
  const breath = 1 + 0.012 * Math.sin(t * 2.6);
  const nod = m.nod ?? 0;
  const leg = (x: number, far: boolean, ph: number) => {
    const sw = 2 * Math.sin(t * 1.3 + ph);
    return <g key={x}>
      <path d={`M ${x} -175 L ${x - 4 + sw} -90 L ${x + sw} -8`} stroke={INK} strokeWidth={32} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${x} -175 L ${x - 4 + sw} -90 L ${x + sw} -8`} stroke={far ? MOOSE_DK : MOOSE} strokeWidth={21} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${x - 15 + sw} -10 L ${x + 15 + sw} -10 L ${x + 12 + sw} 4 L ${x - 14 + sw} 4 Z`} fill={INK} />
    </g>;
  };
  const eye = () => {
    const [ex, ey] = [-186, -330];
    if (m.mood === 'laugh' || m.mood === 'happy') return <path d={`M ${ex - 11} ${ey + 3} Q ${ex} ${ey - 9} ${ex + 11} ${ey + 3}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
    const big = m.mood === 'shock' ? 1.3 : 1;
    return <g>
      <ellipse cx={ex} cy={ey} rx={11 * big} ry={13 * big} fill="#fff" stroke={INK} strokeWidth={4.5} />
      <circle cx={ex - 3} cy={ey + (m.mood === 'smug' ? 3 : 0)} r={5.5} fill={INK} />
      {m.mood === 'smug' ? <path d={`M ${ex - 12} ${ey - 1} A 12 13 0 0 1 ${ex + 12} ${ey - 1} Z`} fill={MOOSE} stroke={INK} strokeWidth={4} /> : null}
      <path d={m.mood === 'smug' ? `M ${ex - 16} ${ey - 18} L ${ex + 12} ${ey - 22}` : `M ${ex - 14} ${ey - 24} Q ${ex} ${ey - 32} ${ex + 14} ${ey - 24}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>;
  };
  const mouth = m.mood === 'laugh'
    ? <path d="M -236 -270 Q -218 -262 -200 -268 Q -206 -244 -224 -246 Q -236 -252 -236 -270 Z" fill="#5A2328" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    : m.mood === 'smug' ? <path d="M -238 -266 Q -222 -260 -204 -272" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      : <ellipse cx={-222} cy={-262} rx={8} ry={10} fill="#5A2328" stroke={INK} strokeWidth={4} />;
  return (
    <g transform={`translate(${m.x.toFixed(1)} 0) scale(${m.s})`}>
      {leg(78, true, 1)}{leg(-58, true, 2.2)}
      {/* body + hump */}
      <path d={`M -96 -170 Q -120 -250 -66 -${(282 * breath).toFixed(1)} Q -20 -300 40 -262 Q 120 -258 140 -220 Q 152 -176 120 -150 Q 30 -138 -60 -146 Q -92 -150 -96 -170 Z`}
        fill={MOOSE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 140 -226 q 18 -6 20 10" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {leg(100, false, 0)}{leg(-36, false, 3.1)}
      {/* neck + head (nods around the neck base) */}
      <g transform={`rotate(${(nod + 1.5 * Math.sin(t * 1.7)).toFixed(2)} -80 -240)`}>
        <path d="M -60 -268 Q -110 -300 -150 -336 L -196 -300 Q -150 -250 -96 -186 Z" fill={MOOSE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {/* the bell (dewlap) */}
        <path d="M -168 -282 Q -176 -236 -162 -214 Q -150 -230 -150 -276 Z" fill={MOOSE_DK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* antlers: far one first, then the head, then the near one */}
        <g transform={`translate(${MOOSE_HEAD[0] + 12} ${MOOSE_HEAD[1] - 26})`}><Antler sd={1} g={0.82 * m.ant} rot={-14} fill={ANTLER_DK} /></g>
        <path d="M -150 -350 Q -196 -360 -232 -318 Q -258 -292 -250 -268 Q -244 -250 -222 -250 Q -196 -256 -180 -278 Q -150 -300 -146 -330 Z" fill={MOOSE_LT} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={-238} cy={-284} rx={7} ry={5} fill={INK} />
        {/* ears */}
        <path d="M -156 -346 Q -134 -378 -122 -372 Q -128 -350 -148 -334 Z" fill={MOOSE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {eye()}{mouth}
        <g transform={`translate(${MOOSE_HEAD[0] + 8} ${MOOSE_HEAD[1] - 30})`}><Antler sd={-1} g={0.86 * m.ant} rot={-10} /></g>
      </g>
    </g>
  );
};

// ====================================================================================================================
// props
// ====================================================================================================================
/** a giant milk carton, bottom centre at (0, 0) in its own frame */
const Carton: React.FC = () => (
  <g>
    <path d="M -34 0 L -34 -96 L 34 -96 L 34 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -34 -96 L -20 -124 L 20 -124 L 34 -96 Z" fill="#F2F2F2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -14 -124 L -14 -136 L 14 -136 L 14 -124" fill="#F2F2F2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -34 -64 L 34 -64 L 34 -30 L -34 -30 Z" fill={MILK_BLUE} stroke={INK} strokeWidth={5} />
    <text x={0} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff">MILK</text>
  </g>
);
/** a ruler standing beside the moose's antler tip (world space) */
const Ruler: React.FC<{x: number; y0: number; h: number; mark: number}> = ({x, y0, h, mark}) => (
  <W>
    <rect x={x - 16} y={y0 - h} width={32} height={h} fill="#FFE9A8" stroke={INK} strokeWidth={5} />
    {Array.from({length: Math.floor(h / 12)}, (_, i) => <path key={i} d={`M ${x - 16} ${y0 - i * 12} l ${i % 5 ? 10 : 18} 0`} stroke={INK} strokeWidth={3} />)}
    <path d={`M ${x - 30} ${mark} L ${x + 22} ${mark}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />
  </W>
);

// ====================================================================================================================
// screen-space panels
// ====================================================================================================================
const DayNight: React.FC<{t: number; s: number; day: number}> = ({t, s, day}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 820, top: 520, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={260} height={260} viewBox="-130 -130 260 260">
      {(() => {
        const ph = (day % 1), isDay = ph < 0.55;
        const a = -Math.PI + Math.PI * (isDay ? ph / 0.55 : (ph - 0.55) / 0.45);
        const p: P2 = [Math.cos(a) * 90, Math.sin(a) * 60 + 30];
        return <g>
          <path d="M -110 40 A 110 70 0 0 1 110 40" stroke={INK} strokeWidth={4} strokeDasharray="10 12" fill="none" />
          {isDay ? <g transform={`translate(${P(p)}) rotate(${t * 90})`}>
            {Array.from({length: 8}, (_, i) => <path key={i} d="M 0 -42 L 0 -56" transform={`rotate(${i * 45})`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
            <circle r={32} fill={GOLD} stroke={INK} strokeWidth={6} />
          </g> : <g transform={`translate(${P(p)})`}>
            <path d="M 10 -30 A 32 32 0 1 0 22 22 A 24 24 0 1 1 10 -30 Z" fill="#FFF6C8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>}
        </g>;
      })()}
    </svg>
    <div style={{position: 'absolute', left: 130, top: 236, transform: 'translate(-50%,-50%) rotate(-3deg)', background: '#fff', border: `7px solid ${INK}`, borderRadius: 20,
      padding: '2px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, boxShadow: `0 7px 0 ${INK}`, whiteSpace: 'nowrap'}}>DAY {Math.min(4, Math.floor(day) + 1)}</div>
  </div>
) : null;
const KgCounter: React.FC<{s: number; v: number; bump: number}> = ({s, v, bump}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 760, top: 560, transform: `translate(-50%,-50%) rotate(3deg) scale(${s * (1 + 0.12 * bump)})`, background: '#fff', border: `9px solid ${INK}`,
    borderRadius: 28, padding: '6px 32px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, color: INK, textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 104, lineHeight: 1, color: v >= 35.5 ? RED : INK}}>{Math.round(v)} KG</div>
    <div style={{fontSize: 36}}>OF ANTLERS</div>
  </div>
) : null;
const RibMeter: React.FC<{s: number; v: number}> = ({s, v}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: 1470, transform: `translate(-50%,-50%) rotate(-2deg) scale(${s})`, background: '#fff', border: `9px solid ${INK}`,
    borderRadius: 28, padding: '10px 30px 14px', boxShadow: `0 10px 0 ${INK}`, fontFamily: FONT, fontWeight: 900, color: INK, whiteSpace: 'nowrap', width: 560, boxSizing: 'border-box'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 50}}><span>RIB MINERALS</span><span style={{color: v < 99 ? RED : INK}}>{Math.round(v)} %</span></div>
    <div style={{marginTop: 8, height: 34, border: `6px solid ${INK}`, borderRadius: 16, overflow: 'hidden', background: '#EEE'}}>
      <div style={{width: `${v}%`, height: '100%', background: v < 99 ? '#F4A04A' : XLINE}} />
    </div>
  </div>
) : null;
/** X-ray of a deer (side view, facing left): calcium dots stream from the ribs up the neck into the antlers, the ribs fade */
const DeerXray: React.FC<{t: number; k: number; flow: number; minerals: number}> = ({t, k, flow, minerals}) => {
  if (k < 0.01) return null;
  const R = 360, ribK = 0.35 + 0.65 * ((minerals - 77) / 23);
  const ribs = Array.from({length: 9}, (_, i) => -120 + i * 30);
  const path: P2[] = [[-110, -80], [-190, -180], [-238, -238], [-250, -300]];
  const dots = flow > 0.01 ? Array.from({length: 26}, (_, i) => {
    const u = ((t - 12.3) * 0.55 + rnd(i * 3.7)) % 1;
    if (u < 0) return null;
    const r0: P2 = [ribs[i % 9] - 10, -20 + 50 * rnd(i * 1.9)];
    const pts = [r0, ...path];
    const s = u * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(s));
    const p = lp2(pts[j], pts[j + 1], s - j);
    return <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={XCAL} stroke={INK} strokeWidth={3} opacity={flow * (u < 0.92 ? 1 : 1 - (u - 0.92) / 0.08)} />;
  }) : null;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, background: `rgba(20,28,60,${0.45 * k})`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="dxclip"><circle r={R} /></clipPath></defs>
        <g transform={`translate(540 1010) scale(${k.toFixed(3)})`}>
          <circle r={R} fill={XNAVY} stroke={INK} strokeWidth={12} />
          <g clipPath="url(#dxclip)"><g transform="translate(40 110)">
            {/* body silhouette */}
            <path d="M -150 -120 Q -60 -150 120 -120 Q 260 -110 300 -40 Q 320 80 240 120 Q 60 150 -120 110 Q -190 60 -170 -40 Z" fill="#22306A" stroke={XLINE} strokeWidth={5} opacity={0.9} />
            <path d="M -150 -110 L -210 -220 Q -250 -270 -290 -230 L -230 -150 Z" fill="#22306A" stroke={XLINE} strokeWidth={5} opacity={0.9} />
            {/* legs */}
            {[-120, -80, 200, 240].map((x, i) => <path key={i} d={`M ${x} 80 L ${x - 6} 260 L ${x} 420`} stroke={XLINE} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.85} />)}
            {/* spine + neck */}
            <path d="M 300 -60 Q 100 -120 -110 -95 L -190 -185 L -232 -232" stroke={XLINE} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="18 6" />
            {/* ribs */}
            {ribs.map((x, i) => <path key={i} d={`M ${x} -100 Q ${x - 30} -10 ${x - 8} ${70 - Math.abs(i - 4) * 8}`} stroke={XLINE} strokeWidth={11} fill="none" strokeLinecap="round"
              opacity={ribK} strokeDasharray={minerals < 90 ? '22 7' : undefined} />)}
            {/* skull */}
            <path d="M -210 -250 Q -250 -280 -300 -250 Q -330 -222 -300 -206 Q -260 -206 -224 -220 Z" fill="none" stroke={XLINE} strokeWidth={8} strokeLinejoin="round" />
            <circle cx={-246} cy={-246} r={9} fill={XLINE} />
            {/* antlers (fill with gold as the calcium arrives) */}
            <g transform="translate(-236 -262)"><Antler sd={1} g={0.95} rot={-30} fill={flow > 0.01 ? '#FFF1B8' : XNAVY} line={XLINE} w={6} /></g>
            <g transform="translate(-246 -258)"><Antler sd={-1} g={0.95} rot={-6} fill={flow > 0.01 ? '#FFE48A' : XNAVY} line={XLINE} w={6} /></g>
            {dots}
          </g></g>
          <circle r={R} fill="none" stroke={INK} strokeWidth={12} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 540, top: 1010 - R * k - 10, transform: `translate(-50%,-50%) rotate(-3deg) scale(${k})`, background: '#fff',
        border: `8px solid ${INK}`, borderRadius: 24, padding: '6px 28px', fontFamily: FONT, fontWeight: 900, fontSize: 58, color: INK, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap'}}>X-RAY: DEER</div>
    </div>
  );
};
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;

// ====================================================================================================================
// states
// ====================================================================================================================
type ST = {him: GS; ant: number; carton: {held: boolean; p?: P2; a?: number}; moose: MooseS; xray?: number; crack?: number; cal?: number; shed?: number};
const MOOSE_HOME: MooseS = {x: MOOSE_X, s: MOOSE_S, mood: 'smug', ant: 1};
/** the chugging pose: head tipped back, the carton up at his mouth in his right hand (screen right) */
const chug = (t: number): GS => ({...G0, x: HIM_X, y: -84, rot: 0, tilt: 10, mood: 'happy', look: [0.2, -0.4], noMouth: true, puff: 0.35 + 0.08 * Math.sin(t * 18),
  hA: [-58, 40], hB: [62, -160 + 2 * Math.sin(t * 18)], fA: [-26, 70], fB: [26, 70], sq: 0.04 * Math.sin(t * 18)});
/** the carton held in his right hand during the chug: in his body frame, tipped up at his mouth */
const CHUG_CARTON = {p: [112, -196] as P2, a: -120};
/** lying in the grass after the topple (rot -85 about his feet) */
const lying = (u: number, t: number): GS => {
  const r = -85 * u;
  const hip = add([HIM_X, 0], rot2([0, -84], r));
  return {...G0, x: hip[0], y: hip[1] - 42 * u, rot: r, mood: 'oof', look: [0.3, -0.6], hA: [-70, 40], hB: [70, 40 + 4 * Math.sin(t * 3)], fA: [-30, 70], fB: [30, 70]};
};
/** antler size: frame 0 is mid-shoot (0.35) */
const ANT0 = 0.35;
const openState = (tau: number): ST => {
  if (tau >= 0) {
    // A: chug + antlers shoot out; he lowers the carton, puts it down and grins at the moose
    const ant = ANT0 + (1 - ANT0) * eout(seg(tau, 0, 0.55)) + 0.08 * Math.sin(Math.PI * seg(tau, 0.3, 0.9));
    const g = chug(tau);
    const down = eio(seg(tau, 0.75, 1.25));
    if (down > 0) {
      const stand: GS = {...G0, x: HIM_X, y: -84, rot: 0, tilt: -4, mood: 'proud', look: [0.9, -0.2], noMouth: false, puff: 0, hA: [-56, 50], hB: [72, -30], fA: [-26, 70], fB: [26, 70]};
      const m: GS = {...g, tilt: lerp(g.tilt, stand.tilt, down), puff: g.puff * (1 - down), hA: lp2(g.hA, stand.hA, down), hB: lp2(g.hB, stand.hB, down),
        mood: down > 0.5 ? (tau > 1.6 ? 'grin' : 'proud') : g.mood, look: down > 0.5 ? stand.look : g.look, noMouth: down < 0.5};
      return {him: m, ant, carton: down < 0.55 ? {held: true, p: lp2(CHUG_CARTON.p, [60, 40], down / 0.55), a: lerp(CHUG_CARTON.a, 0, down / 0.55)} : {held: false, p: CARTON_GROUND, a: 0},
        moose: {...MOOSE_HOME, mood: tau > 1.3 ? 'smug' : 'smug', nod: -4 * Math.sin(Math.PI * seg(tau, 1.35, 1.9))}};
    }
    return {him: g, ant, carton: {held: true, ...CHUG_CARTON}, moose: MOOSE_HOME};
  }
  // G: (tau from about -2.8) he gets up out of the grass - the antlers drop off (shed) - he tosses them, picks up the milk, chugs: new antlers sprout
  const up = eio(seg(tau, -2.7, -2.15));
  let g = lying(1 - up, tau);
  g.mood = tau < -2.3 ? 'oof' : 'worry'; g.look = tau < -2.3 ? [0.3, -0.6] : [-0.2, -0.9];
  // the shed: at -2.6 the antlers come off and lie where his head was; at -1.95 he tosses them over his shoulder
  const shed = tau > -2.62 ? 1 : 0;
  if (tau > -2.15) {
    g = {...G0, x: HIM_X, y: -84, rot: 0, mood: 'worry', look: [-0.3, -0.9], tilt: 0, hA: [-60, -150], hB: [60, -150], fA: [-26, 70], fB: [26, 70]};   // hands on his bare head
    const pick = eio(seg(tau, -1.55, -1.15));
    if (tau > -1.75) { g.mood = 'grin'; g.look = [-0.8, 0.4]; g.hA = lp2([-60, -150], [-56, 50], seg(tau, -1.75, -1.5)); g.hB = lp2([60, -150], [76, 60], seg(tau, -1.75, -1.5)); }
    if (pick > 0) {
      const c = chug(tau), u = eio(seg(tau, -1.15, -0.6));
      g = {...g, hB: lp2(g.hB, c.hB, u), hA: lp2(g.hA, c.hA, u), tilt: lerp(0, c.tilt, u), mood: u > 0.5 ? c.mood : 'grin', look: u > 0.5 ? c.look : g.look,
        noMouth: u > 0.5, puff: c.puff * seg(tau, -0.8, -0.5), sq: c.sq * u};
      if (tau > -0.6) g = c;
      const cp: P2 = tau < -1.15 ? lp2([CARTON_GROUND[0] - HIM_X, 84], [60, 40], pick) : lp2([60, 40], CHUG_CARTON.p, u);
      const ca = tau < -1.15 ? 0 : lerp(0, CHUG_CARTON.a, u);
      const ant = ANT0 * Math.pow(seg(tau, -0.85, 0), 1.6);
      return {him: g, ant, carton: {held: true, p: cp, a: ca}, moose: {...MOOSE_HOME, mood: tau < -0.9 ? 'happy' : 'smug'}, shed};
    }
  }
  const toss = seg(tau, -1.95, -1.55);
  return {him: g, ant: shed ? 0 : 1.9, carton: {held: false, p: CARTON_GROUND, a: 0}, moose: {...MOOSE_HOME, mood: tau < -2.2 ? 'laugh' : 'happy'}, shed: shed * (1 + toss)};
};
const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return openState(t);
  if (sh === 'G') return openState(t - TLAST);
  if (sh === 'B') {
    // close-up: proud, then the X-ray: calcium streams from his ribs up into the antlers, CRACK
    const g: GS = {...G0, x: HIM_X, y: -84, rot: 0, tilt: -4, mood: 'proud', look: [0.6, -0.4], hA: [-56, 50], hB: [72, -30], fA: [-26, 70], fB: [26, 70]};
    const CR = T.crack;
    if (t > CR) {
      g.mood = t < CR + 0.35 ? 'pop' : 'oof'; g.look = [0, 0.4];
      g.hA = lp2(g.hA, [-20, -60], seg(t, CR, CR + 0.15)); g.hB = lp2(g.hB, [22, -66], seg(t, CR, CR + 0.15));
      g.sq = 0.4 * Math.exp(-(t - CR) * 6) * Math.sin((t - CR) * 40);
      g.tilt = 6 * Math.exp(-(t - CR) * 4) * Math.sin((t - CR) * 30);
    } else if (t > T.ribs - 0.3) { g.mood = 'worry'; g.look = [0, 0.8]; }
    return {him: g, ant: 1, carton: {held: false, p: CARTON_GROUND, a: 0}, moose: MOOSE_HOME,
      xray: seg(t, T.ribs - 0.25, T.ribs) * (1 - seg(t, CR + 0.42, CR + 0.5)), crack: seg(t, CR, CR + 0.08), cal: seg(t, T.ribs - 0.1, T.ribs + 0.2)};
  }
  if (sh === 'C') {
    // the moose time-lapse: the antlers grow in four daily steps
    const day = 4 * seg(t, 4.55, 6.9);
    const step = Math.floor(day) + eio(clamp((day % 1 - 0.55) / 0.3));
    return {him: {...G0, x: HIM_X - 260, y: -84}, ant: 1, carton: {held: false, p: CARTON_GROUND, a: 0},
      moose: {...MOOSE_HOME, ant: 0.62 + 0.095 * Math.min(4, step), mood: t > T.day ? 'happy' : 'smug', ruler: day}};
  }
  if (sh === 'D') {
    // his antlers keep growing (36 KG), he wobbles, topples over
    const grow = eio(seg(t, T.thirty, 8.55));
    const ant = 1 + 0.9 * grow;
    const TOP = 8.7;
    const wob = seg(t, 7.6, TOP);
    let g: GS = {...G0, x: HIM_X, y: -84, rot: 0, tilt: 9 * wob * Math.sin(t * 9), mood: t < 7.6 ? 'proud' : 'worry', look: [0, -1], hA: [-70, -30 - 20 * wob], hB: [70, -30 - 20 * wob],
      fA: [-30, 70], fB: [30, 70], sq: 0.1 * wob * Math.sin(t * 9)};
    if (t > TOP) {
      const u = Math.min(1, Math.pow(seg(t, TOP, TOP + 0.36), 2));
      const b = 1 - hit(t, TOP + 0.36, 1, 10) * 0.0;
      g = lying(u, t); g.mood = t < TOP + 0.36 ? 'pop' : 'dizzy'; g.sq = t > TOP + 0.36 ? 0.3 * Math.exp(-(t - TOP - 0.36) * 6) * Math.sin((t - TOP) * 40) : 0;
      void b;
    }
    return {him: g, ant, carton: {held: false, p: CARTON_GROUND, a: 0}, moose: {...MOOSE_HOME, mood: t > TOP + 0.45 ? 'laugh' : 'smug', nod: t > TOP + 0.45 ? 6 * Math.sin(t * 16) : 0}};
  }
  if (sh === 'E') {
    const g = lying(1, t); g.mood = t < 10.3 ? 'dizzy' : 'worry'; g.look = [0.6, -0.8];
    return {him: g, ant: 1.9, carton: {held: false, p: CARTON_GROUND, a: 0}, moose: {...MOOSE_HOME, mood: 'happy'}};
  }
  // F: under the X-ray the moose stands; he lies there
  const g = lying(1, t); g.mood = 'worry';
  return {him: g, ant: 1.9, carton: {held: false, p: CARTON_GROUND, a: 0}, moose: MOOSE_HOME};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const OPEN: Key = {t: 0, x: 34, y: -262, k: 2.0};
const LIE_HEAD_X = HIM_X - 250;
const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'G') return camAt([{t: CUT_G, x: LIE_HEAD_X + 120, y: -150, k: 2.5}, {t: CUT_G + 0.5, x: LIE_HEAD_X + 150, y: -180, k: 2.4},
    {t: TLAST - 1.0, x: 30, y: -258, k: 2.05}, {...OPEN, t: TLAST}], t);
  return camAt([
    OPEN, {t: CUT_B - 0.001, x: 26, y: -262, k: 2.08},                                                       // A: frame 0
    {t: CUT_B, x: HIM_X + 10, y: -230, k: 3.5}, {t: T.crack, x: HIM_X + 6, y: -228, k: 3.75},              // B: his face + chest
    {t: CUT_C - 0.001, x: HIM_X + 6, y: -236, k: 3.6},
    {t: CUT_C, x: MOOSE_X - 185, y: -330, k: 3.0}, {t: CUT_D - 0.001, x: MOOSE_X - 185, y: -345, k: 2.75},   // C: the moose's head + antlers
    {t: CUT_D, x: 10, y: -250, k: 2.1}, {t: 8.6, x: -20, y: -280, k: 1.95},                               // D: both, his antlers grow
    {t: 9.2, x: -200, y: -200, k: 2.0}, {t: CUT_E - 0.001, x: -210, y: -195, k: 2.05},
    {t: CUT_E, x: LIE_HEAD_X + 20, y: -160, k: 2.5}, {t: CUT_F - 0.001, x: LIE_HEAD_X + 40, y: -170, k: 2.35},  // E: lying in the grass
    {t: CUT_F, x: 60, y: -230, k: 2.2}, {t: CUT_G - 0.001, x: 60, y: -235, k: 2.3},                        // F: behind the X-ray
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const MooseScene: React.FC<{t: number; uid?: string; thumb?: boolean; camK?: {x: number; y: number; k: number}; thumbS?: Partial<ST>}> =
  ({t, thumb, camK, thumbS}) => {
  const sh = shotOf(t);
  const S0 = stateAt(t), S = thumbS ? {...S0, ...thumbS} : S0;
  const tau = sh === 'G' ? t - TLAST : t;
  const tc = sh === 'G' ? tau : t;
  const c0 = camK ?? (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const hits = hit(t, T.crack, 14, 7) + hit(t, 9.06, 16, 7) + hit(tc, 0, 6, 9) + hit(t, CUT_G + 0.17, 5, 9);
  const sh0 = shake(tc, hits);
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const g = S.him;
  const bodyT = `translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(2)}) scale(${g.s.toFixed(4)})`;
  const xr = S.xray ?? 0;
  // the shed antlers: where his head lay, then tossed off to the left
  const shedHead: P2 = [LIE_HEAD_X, -30];
  const shedK = S.shed ?? 0;
  const shedP: P2 = shedK > 1 ? [lerp(shedHead[0], SHED_AT[0], shedK - 1), lerp(shedHead[1], SHED_AT[1], shedK - 1) - 220 * Math.sin(Math.PI * (shedK - 1))] : shedHead;
  const sk = {
    fwoomp: popIn(tau, 0.12, 0.22) * inS(tau, 0.12, 1.5),
    crack: popIn(t, T.crack, 0.2) * inS(t, T.crack, CUT_C),
    cm: popIn(t, T.cm, 0.22) * inS(t, T.cm, CUT_D),
    kg: popIn(t, T.thirty - 0.2, 0.22) * inS(t, T.thirty - 0.2, CUT_E),
    thud: popIn(t, 9.06, 0.2) * inS(t, 9.06, CUT_E),
    calcium: popIn(t, T.calcium, 0.22) * inS(t, T.calcium, CUT_F),
    where: popIn(t, T.somewhere, 0.22) * inS(t, T.somewhere, CUT_F),
    fromRibs: popIn(t, T.pull, 0.22) * inS(t, T.pull, T.almost),
    minus: popIn(t, T.ribs2, 0.22) * inS(t, T.ribs2, CUT_G),
    clunk: pulse(tau, -2.6, 0.5),
    glug: popIn(tau, -0.6, 0.2) * inS(tau, -0.6, -0.15),
  };
  const bubbleK = sh === 'G' ? popIn(tau, -0.42, 0.3) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#FBF7EC'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Meadow t={tc} /></Layer>
      <Layer cam={cam} z={1000}>
        <W><Moose t={tc} m={S.moose} /></W>
        {S.moose.ruler !== undefined ? (() => {
          // the ruler beside the near antler's top tines: the red mark follows the tip
          const tipY = -348 * MOOSE_S - 150 * MOOSE_S * 0.86 * S.moose.ant;
          return <Ruler x={MOOSE_X - 285} y0={-300} h={260} mark={tipY + 10} />;
        })() : null}
        {shedK > 0.01 ? <W><g transform={`translate(${P(shedP)}) rotate(${-85 + 300 * Math.max(0, shedK - 1)})`}>
          {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 40} ${-HEAD_R * 0.62})`}><Antler sd={sd} g={HIS_K * 1.9} rot={-34} /></g>)}</g></W> : null}
        {!S.carton.held && S.carton.p ? <W><g transform={`translate(${P(S.carton.p)}) rotate(${S.carton.a ?? 0})`}><Carton /></g></W> : null}
        <HisAntlers g={g} k={S.ant} xray={xr} fillK={S.cal ?? 0} />
        {xr > 0.5 ? <XGuy t={tc} g={g} acid={0} soft={0} ph={0} /> : <Guy t={tc} g={g} />}
        {xr > 0.5 ? <W><g transform={bodyT}>
          {/* calcium dots leave the ribs and climb the neck into the antlers */}
          {Array.from({length: 18}, (_, i) => {
            const u = ((t - T.ribs) * 1.1 + rnd(i * 2.9)) % 1, sd = i % 2 ? 1 : -1;
            const a: P2 = [sd * (12 + 26 * rnd(i * 1.7)), -50 - 40 * rnd(i * 4.1)], b: P2 = [sd * 10, NECK + 40], c: P2 = [sd * 40, NECK - HEAD_R * 0.62 - 10];
            const p = u < 0.5 ? lp2(a, b, u * 2) : lp2(b, c, (u - 0.5) * 2);
            return <circle key={i} cx={p[0]} cy={p[1]} r={6} fill={XCAL} stroke={INK} strokeWidth={2.5} opacity={S.cal ?? 0} />;
          })}
          {(S.crack ?? 0) > 0.01 ? [[-30, -88, 1], [26, -64, -1], [-22, -50, 1]].map(([x, y, d], i) => <path key={i}
            d={`M ${x - 12 * d} ${y - 10} L ${x - 3 * d} ${y - 2} L ${x - 9 * d} ${y + 4} L ${x + 6 * d} ${y + 14}`} stroke={RED} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={S.crack} />) : null}
        </g></W> : null}
        {S.carton.held && S.carton.p ? <W><g transform={bodyT}><g transform={`translate(${P(S.carton.p)}) rotate(${S.carton.a ?? 0})`}><Carton /></g></g></W> : null}
      </Layer>
      {thumb ? null : <Layer cam={cam} z={1000}>
        {sh === 'A' || sh === 'G' ? <>
          <Txt x={HIM_X + 10} y={-470} s={sk.fwoomp} text="FWOOMP" size={56} rot={-6} fill={GOLD} />
          <Txt x={LIE_HEAD_X + 60} y={-170} s={sk.clunk} text="CLUNK" size={52} rot={-6} fill={GOLD} />
          <Txt x={HIM_X - 20} y={-420} s={sk.glug} text="GLUG" size={50} rot={5} fill="#FFFFFF" />
        </> : null}
        {sh === 'B' ? <Txt x={HIM_X + 70} y={-120} s={sk.crack} text="CRACK" size={46} rot={-7} fill={RED} /> : null}
        {sh === 'D' ? <Txt x={-200} y={-140} s={sk.thud} text="THUD" size={66} rot={-6} fill={GOLD} /> : null}
        {sh === 'E' ? <>
          <Txt x={LIE_HEAD_X + 120} y={-280} s={sk.calcium * (1 - sk.where)} text="CALCIUM?" size={46} rot={-5} fill="#FFFFFF" />
          <Txt x={LIE_HEAD_X + 110} y={-280} s={sk.where} text="FROM WHERE?" size={44} rot={4} fill={GOLD} />
        </> : null}
      </Layer>}
      {thumb ? null : <>
        {sh === 'C' ? <>
          <DayNight t={t} s={popIn(t, CUT_C + 0.1, 0.25)} day={4 * seg(t, 4.55, 6.9)} />
          <BigWord text="2.5 CM A DAY" top={1480} s={sk.cm} color={GOLD} />
        </> : null}
        {sh === 'D' ? <KgCounter s={sk.kg} v={36 * eio(seg(t, T.thirty, 8.55))} bump={hit(t, 8.55, 1, 8)} /> : null}
        {sh === 'F' ? <>
          <DeerXray t={t} k={popIn(t, CUT_F, 0.3)} flow={seg(t, T.deer, T.deer + 0.4)} minerals={100 - 23 * eio(seg(t, T.almost, T.ribs2))} />
          <RibMeter s={popIn(t, T.almost - 0.3, 0.22)} v={100 - 23 * eio(seg(t, T.almost, T.ribs2))} />
          <BigWord text="OUT OF ITS RIBS" top={1470} s={sk.fromRibs} color={GOLD} size={80} rot={3} />
          <BigWord text="-23 %" top={1640} s={sk.minus} color={RED} size={120} rot={-4} />
        </> : null}
        {sh === 'A' || sh === 'G' ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${bubbleK})`}}>
          <CommentBubble t={tau} text="what if you could grow antlers like a moose??" handle="@antler_doodle" likes="2.1K" y={252} out={1.6} />
        </div> : null}
        <CallToAction t={t} at={T.cta} />
        <CommentAsk t={t} at={15.95} until={TLAST - 0.5} text="Would you trade your ribs for antlers?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const mooseCues = (): Cue[] => {
  const ticks = (a: number, b: number, n: number, db = -31): Cue[] => Array.from({length: n}, (_, i) => ({f: i % 2 ? 'tick.wav' : 'tick2.wav', at: lerp(a, b, i / (n - 1)), db}));
  const cues: Cue[] = [
    // A (frame 0): the antlers shoot out - a hard fwoomp + boing + stretch over the glugging
    {f: 'fwoop.wav', at: 0, db: -4}, {f: 'boing.wav', at: 0, db: -12}, {f: 'stretch.wav', at: 0.02, db: -16}, {f: 'glug.wav', at: 0, db: -16, to: 0.7},
    {f: 'thud.wav', at: 1.25, db: -26}, {f: 'cow_moo.wav', at: 1.5, db: -26, to: 0.9},
    // B: the X-ray, the calcium climbing, CRACK
    {f: 'whoosh.wav', at: CUT_B - 0.1, db: -22}, {f: 'scanner.wav', at: T.ribs - 0.25, db: -20}, {f: 'shimmer.wav', at: T.ribs, db: -24},
    {f: 'crack.wav', at: T.crack, db: -4}, {f: 'bonk.wav', at: T.crack, db: -16}, {f: 'gasp.wav', at: T.crack + 0.3, db: -18},
    // C: the time-lapse - four days, the antlers grow a notch each night
    {f: 'page_flip.wav', at: CUT_C - 0.2, db: -24}, ...[0, 1, 2, 3].flatMap((d) => [{f: 'whoosh_slow.wav', at: 4.55 + d * 0.5875, db: -30}, {f: 'stretch.wav', at: 4.55 + (d + 0.55) * 0.5875, db: -24}]),
    {f: 'ding.mp3', at: T.cm, db: -20},
    // D: his antlers swell (KG ticks), the wobble, the topple, THUD, a laugh
    {f: 'stretch.wav', at: T.thirty, db: -16}, ...ticks(T.thirty, 8.55, 10), {f: 'ding.mp3', at: 8.56, db: -20}, {f: 'creak.wav', at: 7.9, db: -20, to: 0.8},
    {f: 'whoosh.wav', at: 8.72, db: -16}, {f: 'thud.wav', at: 9.06, db: -5}, {f: 'bonk.wav', at: 9.08, db: -14}, {f: 'crowd_laugh.wav', at: 9.3, db: -22, to: 1.3},
    // E: lying there - "?"
    {f: 'dizzy_birds.wav', at: CUT_E, db: -24, to: 0.8}, {f: 'pop.wav', at: T.calcium, db: -20}, {f: 'boing.wav', at: T.somewhere, db: -22},
    // F: the deer X-ray - scanner, the calcium stream, the rib meter ticking down
    {f: 'scanner.wav', at: CUT_F, db: -20}, {f: 'shimmer.wav', at: T.deer, db: -22}, {f: 'bubblestream.wav', at: T.pull, db: -30, to: 2.0},
    ...ticks(T.almost, T.ribs2, 8), {f: 'wrong.wav', at: T.ribs2 + 0.02, db: -20},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // G: he gets up, the antlers drop off (CLUNK), the toss, the milk, glug glug, new antlers sprout
    {f: 'page_flip.wav', at: CUT_G - 0.2, db: -24}, {f: 'clack.wav', at: TLAST - 2.6, db: -8}, {f: 'thud.wav', at: TLAST - 2.58, db: -16},
    {f: 'whoosh.wav', at: TLAST - 1.95, db: -18}, {f: 'thud.wav', at: TLAST - 1.55, db: -26}, {f: 'squeak.wav', at: TLAST - 1.5, db: -26},
    {f: 'glug.wav', at: TLAST - 0.62, db: -12, to: 0.55}, {f: 'stretch.wav', at: TLAST - 0.5, db: -22},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const MooseFx: React.FC = () => <SoundLayer cues={mooseCues()} />;
export const MooseVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<MooseScene t={0} uid="s" />}>
        <MooseScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="moose/vo/tight.mp3" voiceAt={0.1} cues={mooseCues()} />
    </AbsoluteFill>
  );
};
export const MooseWide: React.FC = () => <WideFit.Provider value={0.72}><MooseVideo /></WideFit.Provider>;
void WHITE; void eout;
