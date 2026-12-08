// Thumbnails for "What if you had super strength?" - the car overhead; the text: the record is a third of a car.

import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {StrongScene, T} from './Strong';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TT = 0;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><StrongScene t={TT} thumb uid="tt" /></Boil>
    <Title size={150} lines={['501 KG']} style={{left: 0, right: 0, top: 130, textAlign: 'center'}} />
    <Title size={100} lines={['= 1/3 CAR']} style={{left: 0, right: 0, top: 300, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.66}><Boil t={0}><StrongScene t={TT} thumb uid="tw" /></Boil></WideFit.Provider>
    <Title size={120} lines={['501 KG']} style={{right: 30, top: 500}} />
    <Title size={80} lines={['= 1/3 CAR']} style={{right: 30, top: 625, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
