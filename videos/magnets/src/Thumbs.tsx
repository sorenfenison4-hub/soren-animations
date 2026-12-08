// Thumbnails for "What if you swallowed magnets?"

import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {MagScene, T} from './Mag';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TT = 0;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><MagScene t={TT} thumb uid="tt" /></Boil>
    <Title size={150} lines={['2 MAGNETS']} style={{left: 0, right: 0, top: 130, textAlign: 'center'}} />
    <Title size={100} lines={['= HOLES']} style={{left: 0, right: 0, top: 300, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.66}><Boil t={0}><MagScene t={TT} thumb uid="tw" /></Boil></WideFit.Provider>
    <Title size={76} lines={['2 MAGNETS']} style={{left: 30, top: 380}} />
    <Title size={60} lines={['= HOLES']} style={{left: 30, top: 465, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
