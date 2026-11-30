// Thumbnails for "What if you could run like a racehorse?" - the text adds the catch to the title: LUNGS BLEED.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {RaceScene} from './Racehorse';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
// the picture: him galloping on horse legs, his chest an X-ray with blood in the lungs, the smug racehorse right beside him
const TB = 2.3, GX = 1300 * TB;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><RaceScene t={TB} thumb uid="tt" camK={{x: GX + 104, y: -(1570 - 960) / 2.3, k: 2.3}} /></Boil>
    <Title size={190} lines={['LUNGS', 'BLEED']} style={{left: 0, right: 0, top: 120, textAlign: 'center'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><RaceScene t={TB} thumb uid="tw" camK={{x: GX - 28, y: -222, k: 1.77}} /></Boil></WideFit.Provider>
    <Title size={132} lines={['LUNGS', 'BLEED']} style={{left: 44, top: 196, textAlign: 'left'}} />
  </AbsoluteFill>
);
