// Thumbnails for "What if you could grow a new body like a sea slug?" - the backfire: his head flying off his body (POP),
// the smug sea slug below; the text adds what the title does not say: first, the head comes off.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {SlugScene} from './SeaSlug';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 3.3;
const SL = {slug: {x: 1600 + 150, y: 20, s: 0.95, dir: -1 as const, m: 'smug' as const, headOff: 0, headDx: 0, strain: 0}};
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><SlugScene t={TB} thumb uid="tt" camK={{x: 1620, y: -255, k: 2.3}} thumbS={SL} /></Boil>
    <Title size={150} lines={['HEAD']} style={{left: 0, right: 0, top: 150, textAlign: 'center'}} />
    <Title size={120} lines={['FIRST']} style={{left: 0, right: 0, top: 305, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><SlugScene t={TB} thumb uid="tw" camK={{x: 1800, y: -215, k: 1.5}} thumbS={SL} /></Boil></WideFit.Provider>
    <Title size={110} lines={['HEAD']} style={{right: 60, top: 150, textAlign: 'right'}} />
    <Title size={90} lines={['FIRST']} style={{right: 64, top: 270, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
