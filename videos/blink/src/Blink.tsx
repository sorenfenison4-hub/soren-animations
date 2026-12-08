// "What if you never blinked?" - wider "What if...?" niche test #23 (research/2026-12-08-findings.md).
// Frame 0: close on his face, eyes wide open staring at you, a stopwatch racing (WHOOSH + tick). 3.3 the eyes go red and crack
// dry: DRYING OUT. 4.1 X-ray of the eye: the clear front has NO BLOOD vessels. 6.75 it lives on TEARS; 8.15 a blink wipes a fresh
// coat, 15 A MINUTE. 11.5 skip it: DRY PATCHES open up, then a SCAR. 14.85 back to the stare = frame 0 ("So blink. Right now.").
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, INK, FONT, Layer, W, SoundLayer, Cue, seg, popIn, lerp, camAt, Key,
  shake, hit, WideFit, LoopOut, Look, CallToAction, ctaCues, CommentAsk, CommentBubble, } from './lib/kit';
import {Guy, GS, G0, inS, GOLD, RED, XNAVY, XBONE, headPt, P2} from './rig';
import WORDS from './data/words.json';

// voice: tight.mp3 at 0.1 s, tempo 1.1, word times in src/data/words.json. Last word ends ~16.6 s.
export const DURATION = 1015 / FPS;   // 16.92 s
export const TLAST = (1015 - 1) / FPS;
const wt = (i: number) => (WORDS as {w: string; s: number}[])[i].s;
export const T = {
  ten: wt(5), drying: wt(10), clear: wt(13), no: wt(19), vessels: wt(21), lives: wt(23), tears: wt(26), blink: wt(29), fifteen: wt(31),
  minute: wt(34), spread: wt(36), coat: wt(39), skip: wt(40), dry: wt(43), open: wt(45), scar: wt(50), so: wt(51), blinkF: wt(52), right: wt(53), cta: 9.4,
};
const CUT_B = 4.08, CUT_C = 6.72, CUT_D = 8.12, CUT_E = 11.5, CUT_F = 14.85;
type Shot = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const CUTS: [number, Shot][] = [[CUT_F, 'F'], [CUT_E, 'E'], [CUT_D, 'D'], [CUT_C, 'C'], [CUT_B, 'B']];
const shotOf = (t: number): Shot => { for (const [c, s] of CUTS) if (t >= c) return s; return 'A'; };

const hold0 = (tau: number) => (tau < 0 && tau > -1.5 / FPS ? 0 : tau);
const TEAR = '#7FD3F7', GREEN = '#3DBB61', WHITEB = '#FFF8E6';

// ====================================================================================================================
// props
// ====================================================================================================================
const BigWord: React.FC<{text: string; top: number; s: number; color: string; rot?: number; size?: number; left?: number}> = ({text, top, s, color, rot = -4, size = 100, left = 540}) => s > 0.01 ? (
  <div style={{position: 'absolute', left, top, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: `${Math.round(size * 0.14)}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</div>
) : null;
const Card: React.FC<{t: number; at: number; until: number; top: string; big: string; color?: string; y?: number; fs?: number}> = ({t, at, until, top, big, color = GOLD, y = 560, fs = 110}) => {
  const s = popIn(t, at, 0.25) * inS(t, at, until);
  if (s < 0.01) return null;
  return <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: color, border: `8px solid ${INK}`, borderRadius: 26,
    padding: '10px 40px', textAlign: 'center', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 46, color: INK}}>{top}</div>
    <div style={{fontSize: fs, color: '#FFFFFF', WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{big}</div>
  </div>;
};
const Panel: React.FC<{s: number; title: string; cy?: number; bg?: string; children: React.ReactNode}> = ({s, title, cy = 720, bg = XNAVY, children}) => {
  const id = 'pn' + title.replace(/[^A-Z]/gi, '');
  return s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: cy, transform: `translate(-50%,-50%) scale(${s})`}}>
    <svg width={660} height={660} viewBox="-330 -330 660 660" style={{overflow: 'visible'}}>
      <defs><clipPath id={id}><circle r={300} /></clipPath></defs>
      <circle r={312} fill={INK} transform="translate(0 14)" />
      <circle r={300} fill={bg} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <circle r={300} fill="none" stroke={INK} strokeWidth={14} />
    </svg>
    <div style={{position: 'absolute', left: 330, top: 12, transform: 'translate(-50%,-50%) rotate(-3deg)', background: GOLD, border: `7px solid ${INK}`, borderRadius: 18,
      padding: '2px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: INK, whiteSpace: 'nowrap'}}>{title}</div>
  </div>) : null;
};
/** red veins + dry cracks drawn over both of his eyes (head coords) */
const DryEyes: React.FC<{g: GS; d: number}> = ({g, d}) => d > 0.01 ? <g>
  {[-1, 1].map((sd) => { const c = headPt(g, [sd * 24, -12]);
    return <g key={sd} transform={`translate(${c[0]} ${c[1]}) rotate(${g.tilt}) scale(${g.s})`}>
      <ellipse rx={15} ry={18.5} fill="#FF9AA8" opacity={0.35 * d} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + 0.4 * sd, r0 = 18, r1 = 18 - 9 * d;
        const x0 = Math.cos(a) * r0 * 0.82, y0 = Math.sin(a) * r0, x1 = Math.cos(a + 0.25) * r1 * 0.82, y1 = Math.sin(a + 0.25) * r1;
        return <path key={i} d={`M ${x0} ${y0} L ${(x0 + x1) / 2 + 1.5} ${(y0 + y1) / 2} L ${x1} ${y1}`} stroke="#E0243A" strokeWidth={1.6} fill="none" strokeLinecap="round" />; })}
    </g>; })}
</g> : null;
/** a stopwatch card: seconds without blinking */
const Stopwatch: React.FC<{v: number; s: number; red: number}> = ({v, s, red}) => s > 0.01 ? (
  <div style={{position: 'absolute', left: 540, top: 1560, transform: `translate(-50%,-50%) rotate(3deg) scale(${s})`, background: red > 0.5 ? RED : '#FFFFFF', border: `8px solid ${INK}`,
    borderRadius: 26, padding: '6px 34px', fontFamily: FONT, fontWeight: 900, boxShadow: `0 10px 0 ${INK}`, whiteSpace: 'nowrap', textAlign: 'center'}}>
    <div style={{fontSize: 40, color: INK}}>NO BLINK FOR</div>
    <div style={{fontSize: 120, color: GOLD, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1}}>{v.toFixed(1)} s</div>
  </div>) : null;
/** a big side view of the eye: white ball with blood vessels, clear dome in front with none */
const EyeSide: React.FC<{t: number; film?: number; patches?: number; scar?: number; lid?: number}> = ({t, film = 0, patches = 0, scar = 0, lid = -1}) => {
  const no = popIn(t, T.no, 0.2);
  return <g>
    <circle cx={60} cy={0} r={210} fill="#FFFFFF" stroke={INK} strokeWidth={10} />
    {[[-40, 1], [10, -1], [60, 1], [120, -1]].map(([y0, sd], i) => <path key={i} d={`M ${240} ${y0} Q ${150} ${y0 + 30 * sd} ${70} ${y0 - 20 * sd} T ${-60} ${y0 * 1.4}`} stroke="#E0243A" strokeWidth={6} fill="none" strokeLinecap="round" />)}
    <circle cx={-110} cy={0} r={52} fill="#5AA9E6" stroke={INK} strokeWidth={7} />
    <circle cx={-122} cy={0} r={24} fill={INK} />
    {/* the clear front (cornea) */}
    <path d="M -120 -150 Q -270 0 -120 150" fill="#DFF4FF" fillOpacity={0.55} stroke={INK} strokeWidth={8} />
    {film > 0.01 ? <path d="M -122 -158 Q -286 0 -122 158" fill="none" stroke={TEAR} strokeWidth={14 * film} strokeLinecap="round" opacity={0.9} /> : null}
    {[[-212, -50], [-224, 20], [-200, 90]].map(([x, y], i) => { const s = seg(patches, i * 0.25, i * 0.25 + 0.4);
      return s > 0.01 ? <ellipse key={i} cx={x} cy={y} rx={18 * s} ry={26 * s} fill="#C9A26B" stroke={INK} strokeWidth={4} /> : null; })}
    {scar > 0.01 ? <ellipse cx={-212} cy={10} rx={34 * scar} ry={70 * scar} fill="#F4F4F4" stroke="#9A9A9A" strokeWidth={4} opacity={0.95} /> : null}
    {no > 0.01 ? <g transform={`translate(-30 -232) scale(${no})`}>
      <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">CLEAR FRONT</text>
      <path d="M -60 14 L -130 70" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g> : null}
    {/* the eyelid wiping down over the front */}
    {lid >= 0 ? <path d={`M -330 -330 L 40 -330 L 40 ${lerp(-330, 330, lid)} L -330 ${lerp(-330, 330, lid)} Z`} fill="#F1EEE8" stroke={INK} strokeWidth={10} /> : null}
  </g>;
};
/** blinks: one quick down-up per period (u 0..1 -> lid 0..1..0) */
const lidAt = (t: number, t0: number, per: number) => { if (t < t0) return -1; const u = ((t - t0) % per) / per; return u < 0.18 ? Math.sin((u / 0.18) * Math.PI) : -1; };

// ====================================================================================================================
// states
// ====================================================================================================================
const stareGuy = (tau: number): GS => ({...G0, x: 0, y: -84, mood: 'pop', look: [0.12 * Math.sin(tau * 31), 0.1 * Math.sin(tau * 23)], tilt: 1.5 * Math.sin(tau * 2.2), hA: [-70, -10], hB: [70, -10], wig: 0.25});
export const stateAt = (t: number): GS => {
  const sh = shotOf(t);
  if (sh === 'A') return stareGuy(hold0(t));
  if (sh === 'F') { const tau = hold0(t - TLAST); const g = stareGuy(tau); const b = t - T.blinkF;
    return b > 0.05 && b < 0.3 ? {...g, mood: 'sleep'} : g; }
  return {...stareGuy(t), mood: 'worry'};
};
/** how dry his eyes look */
const dryAt = (t: number) => { const sh = shotOf(t); if (sh === 'A') return seg(t, T.drying - 0.25, T.drying + 0.35);
  if (sh === 'F') { const tau = hold0(t - TLAST); return t < T.blinkF + 0.05 ? 1 : 0; } return 0; };

// ====================================================================================================================
// camera
// ====================================================================================================================
const kz = (k: number) => 1000 - 1000 / k;
export const camFor = (t: number) => {
  const sh = shotOf(t);
  if (sh === 'A' || sh === 'F') { const tau = sh === 'F' ? hold0(t - TLAST) : hold0(t); const u = seg(tau, 0.6, CUT_B);
    const k = Math.exp(lerp(Math.log(3.6), Math.log(3.95), u)); return {x: 0, y: -210, z: kz(k)}; }
  return camAt([
    {t: CUT_B, x: 0, y: -512, k: 1.4}, {t: CUT_F - 0.001, x: 0, y: -512, k: 1.45},
  ] as Key[], t);
};

// ====================================================================================================================
// the scene
// ====================================================================================================================
export const BlinkScene: React.FC<{t: number; uid?: string; thumb?: boolean}> = ({t, thumb}) => {
  const sh = shotOf(t);
  const g = stateAt(t);
  const tau = sh === 'F' ? hold0(t - TLAST) : sh === 'A' ? hold0(t) : t;
  const c0 = (() => { const c = camFor(t); return {x: c.x, y: c.y, k: 1000 / (1000 - c.z)}; })();
  const sh0 = shake(t, 1.2 + hit(t, T.drying, 8, 6) + hit(t, T.scar, 8, 5));
  const cam = {x: c0.x + sh0.x / c0.k, y: c0.y + sh0.y / c0.k, z: 1000 - 1000 / c0.k};
  const stare = sh === 'A' || sh === 'F';
  const d = dryAt(t);
  const watch = sh === 'A' ? 10 * seg(t, 0, T.drying) : 0;
  const film = sh === 'C' ? seg(t, T.tears - 0.1, T.tears + 0.4) : sh === 'D' ? 1 : sh === 'E' ? 1 - seg(t, T.skip, T.dry) : 0;
  const count = Math.round(15 * seg(t, T.blink, T.minute + 0.3));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: stare ? '#FBF3DD' : '#FBF3DD'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <radialGradient id="rgFace" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F4F2EE" /><stop offset="1" stopColor="#D5D2CC" /></radialGradient>
      </defs></svg>
      <Layer cam={cam} z={1000}><Guy t={tau} g={g} /></Layer>
      {stare ? <Layer cam={cam} z={1000}><W><DryEyes g={g} d={d} /></W></Layer> : null}
      {thumb ? null : <>
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <Stopwatch v={watch} s={sh === 'F' ? popIn(tau, -0.42, 0.3) : 1} red={sh === 'A' && t > T.drying ? 1 : 0} /> : null}
        {sh === 'A' ? <BigWord text="DRYING OUT" top={1300} s={popIn(t, T.drying, 0.2)} color={RED} size={130} rot={-5} /> : null}
        {sh === 'B' ? <><Panel s={popIn(t, CUT_B + 0.02, 0.3)} title="YOUR EYE"><EyeSide t={t} /></Panel>
          <BigWord text="NO BLOOD" top={1110} s={popIn(t, T.no, 0.22)} color={RED} size={130} rot={-4} /></> : null}
        {sh === 'C' ? <><Panel s={popIn(t, CUT_C + 0.02, 0.3)} title="IT LIVES ON"><EyeSide t={t} film={film} /></Panel>
          <BigWord text="TEARS" top={1110} s={popIn(t, T.tears, 0.22)} color={TEAR} size={150} rot={-4} /></> : null}
        {sh === 'D' ? <><Panel s={popIn(t, CUT_D + 0.02, 0.3)} title="BLINK"><EyeSide t={t} film={film} lid={lidAt(t, T.blink - 0.05, 0.75)} /></Panel>
          <Card t={t} at={T.fifteen} until={CUT_E} top="A MINUTE" big={`${Math.max(count, 1)}x`} y={1120} />
          <BigWord text="FRESH COAT" top={1330} s={popIn(t, T.coat, 0.22)} color={GREEN} size={100} rot={3} /></> : null}
        {sh === 'E' ? <><Panel s={popIn(t, CUT_E + 0.02, 0.3)} title="SKIP IT"><EyeSide t={t} film={film} patches={seg(t, T.dry, T.open + 0.4)} scar={popIn(t, T.scar, 0.25)} /></Panel>
          <BigWord text="DRY PATCHES" top={1110} s={popIn(t, T.dry, 0.2) * (t < T.scar ? 1 : 0)} color={GOLD} size={110} rot={-4} />
          <BigWord text="SCAR" top={1110} s={popIn(t, T.scar, 0.2)} color={RED} size={170} rot={-6} /></> : null}
        {sh === 'F' ? <>
          <BigWord text="SO BLINK" top={1300} s={popIn(t, T.blinkF, 0.2) * (t < T.right ? 1 : 0)} color={GREEN} size={140} rot={-5} />
          <BigWord text="RIGHT NOW" top={1300} s={popIn(t, T.right, 0.2) * (tau < -0.45 ? 1 : 0)} color={GOLD} size={140} rot={-4} />
        </> : null}
        {sh === 'A' || (sh === 'F' && tau > -0.45) ? <div style={{position: 'absolute', inset: 0, transformOrigin: '540px 252px', transform: `scale(${sh === 'F' ? popIn(tau, -0.42, 0.3) : 1})`}}>
          <CommentBubble t={sh === 'F' ? 0 : t} text="what if you never blinked??" handle="@stare_doodle" likes="2.7K" y={252} out={1.5} />
        </div> : null}
        <CallToAction t={t} at={T.cta} y={250} />
        <CommentAsk t={t} at={T.cta + 2.7} until={CUT_F - 0.2} text="Did you just blink?" />
      </>}
    </AbsoluteFill>
  );
};

// ====================================================================================================================
// sound
// ====================================================================================================================
export const blinkCues = (): Cue[] => {
  const cues: Cue[] = [
    // A (frame 0): the stare + the stopwatch
    {f: 'whoosh.wav', at: 0, db: -8}, {f: 'tick.wav', at: 0.02, db: -14}, {f: 'tick2.wav', at: 1.0, db: -18}, {f: 'tick.wav', at: 2.0, db: -18}, {f: 'tick2.wav', at: 3.0, db: -18},
    {f: 'crack.wav', at: T.drying - 0.03, db: -12}, {f: 'crowd_gasp.wav', at: T.drying + 0.2, db: -22, to: 1.0},
    // B: no blood
    {f: 'whoosh_slow.wav', at: CUT_B, db: -18}, {f: 'scanner.wav', at: CUT_B + 0.1, db: -24, to: 1.2}, {f: 'wrong.wav', at: T.no, db: -16},
    // C: tears
    {f: 'whoosh_slow.wav', at: CUT_C, db: -18}, {f: 'splash.wav', at: T.tears, db: -20, to: 0.8},
    // D: blinks
    {f: 'whoosh_slow.wav', at: CUT_D, db: -18}, ...[0, 1, 2, 3].map((i) => ({f: 'click.wav', at: T.blink - 0.05 + i * 0.75, db: -20})), {f: 'shimmer.wav', at: T.coat, db: -20},
    ...ctaCues(T.cta).map((cc) => ({...cc, db: cc.db - 4})),
    // E: dry patches -> scar
    {f: 'whoosh_slow.wav', at: CUT_E, db: -18}, {f: 'sand.wav', at: T.dry, db: -18, to: 1.0}, {f: 'thud.wav', at: T.scar, db: -12},
    // F: back to the stare (frame 0's whoosh is the next loop's first sound)
    {f: 'whoosh_slow.wav', at: CUT_F, db: -18}, {f: 'click.wav', at: T.blinkF + 0.05, db: -14}, {f: 'pop.wav', at: T.right, db: -18},
  ];
  return cues.map((cc) => (cc.at > 0.05 ? {...cc, db: cc.db - 2} : cc));
};
export const BlinkFx: React.FC = () => <SoundLayer cues={blinkCues()} />;
export const BlinkVideo: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <LoopOut t={t} total={DURATION} start={<BlinkScene t={0} uid="s" />}>
        <BlinkScene t={t} uid="m" />
      </LoopOut>
      <Look />
      <SoundLayer voice="blink/vo/tight.mp3" voiceAt={0.1} cues={blinkCues()} />
    </AbsoluteFill>
  );
};
export const BlinkWide: React.FC = () => <WideFit.Provider value={0.72}><BlinkVideo /></WideFit.Provider>;
