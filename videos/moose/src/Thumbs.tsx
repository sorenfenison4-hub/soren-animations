// Thumbnails for "What if you could grow antlers like a moose?" - his antlers swollen to 36 kg, wobbling beside the smug moose;
// the text adds what the title does not say: how heavy, and that it cracks him.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {MooseScene} from './Moose';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 8.45;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><MooseScene t={TB} thumb uid="tt" camK={{x: 30, y: -300, k: 2.2}} /></Boil>
    <Title size={170} lines={['36 KG']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={120} lines={['CRACK']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><MooseScene t={TB} thumb uid="tw" camK={{x: 110, y: -300, k: 1.45}} /></Boil></WideFit.Provider>
    <Title size={120} lines={['36 KG']} style={{right: 50, top: 40, textAlign: 'right'}} />
    <Title size={96} lines={['CRACK']} style={{right: 54, top: 165, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
