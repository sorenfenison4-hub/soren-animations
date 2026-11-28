// Thumbnails for "What if you could fly as high as these animals?" - the text adds the number to the title: 11 KM UP.
// The picture: the top rung - him on vulture wings, blue in the face and gasping, the smug vulture (with its plaster) beside him,
// the Himalayas far below.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {FlyScene} from './FlyHigh';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 10.2;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><FlyScene t={TB} thumb camK={{x: 58, y: -142, k: 1.9}} thumbV={[254, -250, -38]} /></Boil>
    <Title size={190} lines={['11 KM', 'UP']} style={{left: 0, right: 0, top: 100, textAlign: 'center'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><FlyScene t={TB} thumb camK={{x: -150, y: -150, k: 1.75}} thumbV={[300, -230, -36]} /></Boil></WideFit.Provider>
    <Title size={150} lines={['11 KM', 'UP']} style={{left: 40, top: 60, textAlign: 'left'}} />
  </AbsoluteFill>
);
