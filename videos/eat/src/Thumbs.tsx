// Thumbnails for "What if you could eat like these animals?" - him behind a heap of food on a scale beside the tiny smug shrew;
// the text adds what the title does not say: 35 KG A DAY.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {EatScene} from './Eat';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 11.9;
const G = {mood: 'joy' as const, puff: 0.6, hA: [-20, -76] as [number, number], hB: [84, 56] as [number, number], look: [-0.5, 0.2] as [number, number], tilt: -5};
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><EatScene t={TB} thumb uid="tt" thumbG={G} camK={{x: 40, y: -200, k: 2.0}} /></Boil>
    <Title size={170} lines={['35 KG']} style={{left: 0, right: 0, top: 330, textAlign: 'center'}} />
    <Title size={104} lines={['A DAY']} style={{left: 0, right: 0, top: 512, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><EatScene t={TB} thumb uid="tw" thumbG={G} camK={{x: 150, y: -150, k: 1.9}} /></Boil></WideFit.Provider>
    <Title size={104} lines={['35 KG']} style={{right: 36, top: 150, textAlign: 'right'}} />
    <Title size={84} lines={['A DAY']} style={{right: 40, top: 276, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
