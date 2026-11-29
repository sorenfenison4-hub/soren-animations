// Thumbnails for "What if you could regrow limbs like an axolotl?" - the text adds the catch to the title: NOT FOREVER.
// The picture: the hook at 1.2 s - he laughs while a crocodile's open jaws close round his second arm, which is growing back pink
// inside its mouth; the smug axolotl under the water below.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {AxoScene} from './Axolotl';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 1.2;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><AxoScene t={TB} thumb camK={{x: 8, y: -172, k: 2.8}} thumbG={{mood: 'joy'}} /></Boil>
    <Title size={190} lines={['NOT', 'FOREVER']} style={{left: 0, right: 0, top: 120, textAlign: 'center'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><AxoScene t={TB} thumb camK={{x: -150, y: -186, k: 2.78}} thumbG={{mood: 'joy'}} /></Boil></WideFit.Provider>
    <Title size={108} lines={['NOT', 'FOREVER']} style={{left: 36, top: 190, textAlign: 'left'}} />
  </AbsoluteFill>
);
