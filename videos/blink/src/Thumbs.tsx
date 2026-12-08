// Thumbnails for "What if you stared at the sun?"

import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {BlinkScene, T} from './Blink';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TT = 3.9;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><BlinkScene t={TT} thumb uid="tt" /></Boil>
    <Title size={150} lines={['10 SECONDS']} style={{left: 0, right: 0, top: 130, textAlign: 'center'}} />
    <Title size={100} lines={['DRY EYES']} style={{left: 0, right: 0, top: 300, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.66}><Boil t={0}><BlinkScene t={TT} thumb uid="tw" /></Boil></WideFit.Provider>
    <Title size={84} lines={['10', 'SECONDS']} style={{left: 30, top: 140}} />
    <Title size={64} lines={['DRY EYES']} style={{left: 34, top: 330, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
