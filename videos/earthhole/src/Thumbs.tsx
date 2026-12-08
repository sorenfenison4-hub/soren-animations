// Thumbnails for "What if you fell through a hole in the Earth?" - him red-hot and smoking, head-first through the glowing core;
// the text adds what the title does not say: 5,000 °C.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {HoleScene, T} from './Hole';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TT = T.degrees - 0.3;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><HoleScene t={TT} thumb uid="tt" /></Boil>
    <Title size={150} lines={['5,000 °C']} style={{left: 0, right: 0, top: 120, textAlign: 'center'}} />
    <Title size={100} lines={['40 MINUTES']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><HoleScene t={TT} thumb uid="tw" /></Boil></WideFit.Provider>
    <Title size={120} lines={['5,000 °C']} style={{right: 60, top: 80}} />
    <Title size={80} lines={['40 MINUTES']} style={{right: 60, top: 220, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
