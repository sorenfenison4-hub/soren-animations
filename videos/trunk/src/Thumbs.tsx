// Thumbnails for "What if you had an elephant's trunk?" - the backfire: him snorkelling through his trunk, his chest X-ray
// bleeding, the smug elephant beside him; the text adds what the title does not say: your lungs pop.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {TrunkScene} from './Trunk';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 3.62;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><TrunkScene t={TB} thumb uid="tt" camK={{x: -50, y: -275, k: 2.8}} /></Boil>
    <Title size={170} lines={['LUNGS']} style={{left: 0, right: 0, top: 120, textAlign: 'center'}} />
    <Title size={130} lines={['POP']} style={{left: 0, right: 0, top: 300, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><TrunkScene t={TB} thumb uid="tw" camK={{x: -10, y: -250, k: 1.8}} /></Boil></WideFit.Provider>
    <Title size={120} lines={['LUNGS']} style={{right: 50, top: 40, textAlign: 'right'}} />
    <Title size={96} lines={['POP']} style={{right: 54, top: 165, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
