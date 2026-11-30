// Thumbnails for "What if you had a porcupine's quills?" - the text adds the catch: SAT ON THEM.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {PorcScene} from './Porcupine';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 3.1;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><PorcScene t={TB} thumb uid="tt" camK={{x: 10, y: -160, k: 3.0}} /></Boil>
    <Title size={165} lines={['SAT ON', 'THEM']} style={{right: 40, top: 150, textAlign: 'right'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><PorcScene t={TB} thumb uid="tw" camK={{x: -60, y: -150, k: 2.6}} /></Boil></WideFit.Provider>
    <Title size={130} lines={['SAT ON', 'THEM']} style={{left: 44, top: 190, textAlign: 'left'}} />
  </AbsoluteFill>
);
