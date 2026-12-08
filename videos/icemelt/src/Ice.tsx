// "What if all the ice on Earth melted?" - wider "What if...?" niche test #15 (research/2026-12-08-findings.md). All in code.
// Frame 0: he stands on a rooftop and the sea is already over his ankles and rising (SPLASH). 4.2 pull back: the whole 20-storey
// building is under water. 7.1 Antarctica: a 4 km slab of ice, him a dot on top. 11.5 Florida on a map: the sea swallows it
// (GONE). 13.1 an hourglass: THOUSANDS OF YEARS. 15.0 back on the roof = frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble} from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s (scripts/tighten.py, tempo 1.1), word times in src/data/words.json. Last word ends 16.64 s.
export const DURATION = 1015 / FPS;   // 16.92 s: the frame before the last (1013) is on boil wobble 0, like frame 0
export const TLAST = (1015 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  rise: wt(10), seventy: wt(12), metres: wt(13), storey: wt(16), building: wt(17), under: wt(18), water: wt(19), almost: wt(20),
  antarctica: wt(26), four: wt(28), thick: wt(30), florida: wt(33), gone: wt(36), luckily: wt(37), thousands: wt(44), cta: 9.4,
};
const CUT_B = 4.2, CUT_C = 7.1, CUT_D = 11.5, CUT_E = 13.1, CUT_F = 15.0;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

/** held still on the frame before the loop's last, so that frame already looks like frame 0 (hidden cut) */
const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);

const SKY = '#D6ECF7', SEA = '#3FA7D6', WALL = '#E9DCC6', WIN = '#9FD2EE', ICE = '#F4FBFF', ICE2 = '#BFE3F5', LAND = '#8CC665';
const FLOORS = 20, FH = 50;   // the building: roof at y 0, 20 floors of 50 down to the ground at y 1000

// ====================================================================================================================
// props
// ====================================================================================================================
const Building: React.FC = () => (
  <g>
    <rect x={-260} y={0} width={520} height={FLOORS * FH} fill={WALL} stroke={INK} strokeWidth={10} />
    {Array.from({length: FLOORS}, (_, f) => <g key={f}>
      <path d={`M -260 ${f * FH} L 260 ${f * FH}`} stroke={INK} strokeWidth={3} opacity={0.4} />
      {[-190, -90, 10, 110, 190].map((x) => <rect key={x} x={x - 26} y={f * FH + 12} width={52} height={28} fill={WIN} stroke={INK} strokeWidth={4} />)}
    </g>)}
    <rect x={-280} y={-14} width={560} height={18} fill="#B9A88E" stroke={INK} strokeWidth={8} />
  </g>
);
/** sea with a wavy top at level y, drawn in world coords; behind = darker, front = see-through */
const Water: React.FC<{y: number; t: number; front?: boolean; x0?: number; x1?: number}> = ({y, t, front, x0 = -3000, x1 = 3000}) => {
  const n = 40, top = Array.from({length: n + 1}, (_, i) => { const x = lerp(x0, x1, i / n); return `${i ? 'L' : 'M'} ${x.toFixed(0)} ${(y + 9 * Math.sin(x / 70 + t * (front ? 3 : 2.2))).toFixed(1)}`; }).join(' ');
  return <g>
    <path d={`${top} L ${x1} ${y + 4000} L ${x0} ${y + 4000} Z`} fill={front ? SEA : '#2C86B8'} fillOpacity={front ? 0.62 : 1} />
    <path d={top} stroke={INK} strokeWidth={7} fill="none" />
  </g>;
};
const Ruler: React.FC<{x: number; y0: number; y1: number; label: string; s?: number; ticks?: number}> = ({x, y0, y1, label, s = 1, ticks = 7}) => (
  <g>
    <rect x={x - 22} y={y1} width={44} height={y0 - y1} fill="#FFD43B" stroke={INK} strokeWidth={6 * s} />
    {Array.from({length: ticks + 1}, (_, i) => <path key={i} d={`M ${x - 22} ${lerp(y0, y1, i / ticks)} L ${x + 4} ${lerp(y0, y1, i / ticks)}`} stroke={INK} strokeWidth={5 * s} />)}
    <text x={x - 40 * s} y={y1 + 70 * s} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={60 * s} fill="#FFFFFF" stroke={INK} strokeWidth={10 * s} paintOrder="stroke">{label}</text>
  </g>
);
const IceSheet: React.FC = () => (
  <g>
    <rect x={-4000} y={0} width={8000} height={3000} fill="#7D6B5D" stroke={INK} strokeWidth={10} />
    <path d="M -1300 0 L -1100 -900 Q -600 -1640 0 -1640 Q 600 -1640 1100 -900 L 1300 0 Z" fill={ICE} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
    <path d="M -900 -600 L -500 -700 M 300 -1200 L 700 -1100 M -300 -300 L 200 -380 M 500 -500 L 900 -560" stroke={ICE2} strokeWidth={22} strokeLinecap="round" />
  </g>
);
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
/** Florida on a doodle map; the sea climbs over it (screen space) */
const Florida: React.FC<{t: number}> = ({t}) => {
  const s = popIn(t, CUT_D + 0.05, 0.3), flood = seg(t, T.gone - 0.4, T.gone + 0.5);
  const land = 'M 120 540 L 800 520 L 830 590 Q 870 760 890 900 Q 910 1100 870 1300 Q 840 1400 790 1380 Q 730 1300 690 1180 Q 630 1050 590 900 Q 570 760 530 650 Q 490 615 440 625 L 120 625 Z';
  return <svg style={{position: 'absolute', left: 0, top: 0, transform: `scale(${s})`, transformOrigin: '540px 960px'}} width={1080} height={1920}>
    <defs><clipPath id="fl"><path d={land} /></clipPath></defs>
    <rect x={60} y={380} width={960} height={1160} rx={40} fill="#BFE6F7" stroke={INK} strokeWidth={10} />
    <path d={land} fill={LAND} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <g clipPath="url(#fl)"><rect x={0} y={1600 - 1300 * flood} width={1080} height={1400} fill={SEA} opacity={0.9} /></g>
    <path d={land} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeDasharray={flood > 0.95 ? '18 16' : undefined} />
    <text x={620} y={760} fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={10} paintOrder="stroke" transform="rotate(-8 620 760)">FLORIDA</text>
  </svg>;
};
const Hourglass: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (s < 0.01) return null;
  const u = seg(t, CUT_E, CUT_F + 0.5);
  return <svg style={{position: 'absolute', left: 820, top: 700, transform: `translate(-50%,-50%) scale(${s}) rotate(${-6 + 4 * Math.sin(t * 3)}deg)`}} width={260} height={380} viewBox="-130 -190 260 380">
    <rect x={-110} y={-180} width={220} height={30} rx={10} fill="#C98B4E" stroke={INK} strokeWidth={8} />
    <rect x={-110} y={150} width={220} height={30} rx={10} fill="#C98B4E" stroke={INK} strokeWidth={8} />
    <path d="M -80 -150 Q -80 -40 -10 0 Q -80 40 -80 150 L 80 150 Q 80 40 10 0 Q 80 -40 80 -150 Z" fill="#E4F4FB" stroke={INK} strokeWidth={8} />
    <path d={`M ${-70 + 50 * u} ${-140 + 120 * u} L ${70 - 50 * u} ${-140 + 120 * u} L 0 -6 Z`} fill="#F2C14E" />
    <path d={`M -74 146 L 74 146 L ${40 - 20 * u} ${146 - 110 * u} L ${-40 + 20 * u} ${146 - 110 * u} Z`} fill="#F2C14E" />
    <path d="M 0 -6 L 0 140" stroke="#F2C14E" strokeWidth={5} />
  </svg>;
};

// ====================================================================================================================
// states
// ====================================================================================================================
/** frame 0 / F / E: the sea level at the roof, rising */
const level = (tau: number) => -40 - 10 * hold0(tau);
const roofGuy = (tau: number, mood: GS['mood']): GS => ({...G0, x: -40, y: -84, mood, look: [0.4, 0.6], tilt: 3 * Math.sin(tau * 2), hA: [-110, -110 + 12 * Math.sin(tau * 9)], hB: [110, -110 + 12 * Math.sin(tau * 9 + 1)], fA: [-30, 70], fB: [30, 70]});
type ST = {him: GS; sea: number};
export const stateAt = (t: number): ST => {
  const sh = shotOf(t);
  if (sh === 'A') return {him: roofGuy(t, t > T.seventy ? 'shock' : 'worry'), sea: level(t)};
  if (sh === 'B') return {him: roofGuy(t, 'shock'), sea: lerp(FLOORS * FH, level(CUT_B) - 10, seg(t, CUT_B + 0.3, T.water + 0.2))};
  if (sh === 'C') return {him: {...G0, x: 0, y: -1640 - 84, mood: 'proud', look: [0, -0.4], hA: [-60, 40], hB: [110, -150], fA: [-30, 70], fB: [30, 70]}, sea: 3000};
  if (sh === 'E') return {him: roofGuy(t, 'grin'), sea: level(CUT_E) + 20};
  if (sh === 'D') return {him: roofGuy(t, 'shock'), sea: 0};
  return {him: roofGuy(t - TLAST, 'worry'), sea: level(t - TLAST)};
};

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 1.8, CUT_B);
    const k = Math.exp(lerp(Math.log(2.1), Math.log(1.8), u)); return {x: 0, y: lerp(-200, -190, u), z: kz(k)}; }
  if (sh === 'B') { const u = seg(t, CUT_B, CUT_B + 1.2), e = u * u * (3 - 2 * u);
    const k = Math.exp(lerp(Math.log(1.6), Math.log(0.62), e)); return {x: 0, y: lerp(-160, 420, e), z: kz(k)}; }
  return camAt([
    {t: CUT_C, x: 0, y: -1700, k: 1.2}, {t: CUT_C + 1.3, x: 0, y: -900, k: 0.48}, {t: CUT_D - 0.001, x: 0, y: -900, k: 0.46},
    {t: CUT_D, x: 0, y: -200, k: 1.8}, {t: CUT_E - 0.001, x: 0, y: -200, k: 1.8},
    {t: CUT_E, x: 0, y: -200, k: 1.9}, {t: CUT_F - 0.001, x: 0, y: -200, k: 2.0},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const IceScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const S = stateAt(t);
  const g = S.him;
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, hit(t, T.gone, 8, 6));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const roof = sh !== 'C' && sh !== 'D';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: SKY}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      {sh === 'D' ? <Florida t={t} /> : <>
        <Layer cam={cam} z={1000}><W>
          {roof ? <><Water y={S.sea} t={t} /><rect x={-4000} y={FLOORS * FH} width={8000} height={3000} fill="#7D6B5D" /><Building /></> : <IceSheet />}
          {sh === 'B' ? <Ruler x={420} y0={FLOORS * FH} y1={0} label="70 M" s={2} ticks={10} /> : null}
          {sh === 'C' ? <Ruler x={880} y0={0} y1={-1640} label="4 KM" s={3.2} ticks={8} /> : null}
          {sh === 'C' ? <g><path d={`M 110 ${-1640 - 230} L 110 ${-1640 - 40}`} stroke={INK} strokeWidth={8} /><path d={`M 110 ${-1640 - 230} L 200 ${-1640 - 200} L 110 ${-1640 - 170} Z`} fill={RED} stroke={INK} strokeWidth={6} /></g> : null}
        </W></Layer>
        <Layer cam={cam} z={1000}>
          <Guy t={tau} g={g} />
          {roof ? <W><Water y={S.sea} t={t} front /></W> : null}
        </Layer>
      </>}
      {thumb ? null : <>
        {sh === 'A' ? <BigWord text="+70 M" top={1560} s={popIn(t, T.seventy, 0.22)} color={GOLD} size={170} rot={-5} /> : null}
        {sh === 'B' ? <><BigWord text="20 STOREYS" left={420} top={1300} s={popIn(t, T.storey, 0.22)} color="#FFFFFF" size={110} rot={-4} /><BigWord text="UNDER WATER" top={1640} s={popIn(t, T.water, 0.22)} color={SEA} size={110} rot={4} /></> : null}
        {sh === 'C' ? <><Card t={t} at={T.antarctica} until={CUT_D} top="ALMOST ALL THE ICE" big="ANTARCTICA" y={520} fs={96} color="#FFFFFF" />
          <BigWord text="OVER 4 KM THICK" top={1620} s={popIn(t, T.four, 0.22)} color={GOLD} size={96} rot={-4} /></> : null}
        {sh === 'D' ? <BigWord text="GONE" top={1680} s={popIn(t, T.gone, 0.2)} color={RED} size={170} rot={-6} /> : null}
        {sh === 'E' ? <><Hourglass t={t} s={popIn(t, CUT_E + 0.05, 0.3)} /><BigWord text="THOUSANDS OF YEARS" top={1560} s={popIn(t, T.luckily + 0.3, 0.22)} color={GOLD} size={84} rot={-4} /></> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if all the ice on earth melted??" handle="@chilly_doodle" likes="4.4K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={300} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="How high above the sea do you live?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const iceCues = (): Cue[] => {
  const cues: Cue[] = [
    {f: 'waves.wav', at: 0, db: -24, to: CUT_C},
    // A (frame 0): a wave slaps the roof
    {f: 'splash.wav', at: 0, db: -6}, {f: 'gasp.wav', at: 0.1, db: -18}, {f: 'bubbles.wav', at: T.rise, db: -20}, {f: 'pop.wav', at: T.seventy, db: -14},
    // B: pull back, the building drowns
    {f: 'whoosh_slow.wav', at: CUT_B, db: -16}, {f: 'bubblestream.wav', at: CUT_B + 0.3, db: -20, to: 2.0}, {f: 'ding.mp3', at: T.water, db: -16},
    // C: Antarctica
    {f: 'wind.wav', at: CUT_C, db: -20, to: CUT_D - CUT_C}, {f: 'ice_crack.wav', at: T.antarctica, db: -16}, {f: 'pop.wav', at: T.four, db: -16},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // D: Florida
    {f: 'page_flip.wav', at: CUT_D, db: -16}, {f: 'splash.wav', at: T.gone - 0.3, db: -14}, {f: 'sad_trombone.wav', at: T.gone + 0.2, db: -22, to: 0.9},
    // E: thousands of years
    {f: 'tick2.wav', at: CUT_E + 0.1, db: -18}, {f: 'shimmer.wav', at: T.luckily + 0.3, db: -18},
    // F: back to the roof (frame 0's splash is the next loop's first sound)
    {f: 'waves.wav', at: CUT_F, db: -24},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const IceFx: React.FC = () => <SoundLayer cues={iceCues()} />;
export const IceVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<IceScene t={0} uid="s" />}>
        <IceScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="icemelt/vo/tight.mp3" voiceAt={0.1} cues={iceCues()} />
    </AbsoluteFill>
  );
};
export const IceWide: React.FC = () => <WideFit.Provider value={0.72}><IceVideo /></WideFit.Provider>;
