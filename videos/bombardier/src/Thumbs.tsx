// Thumbnails for "What if you could blast like a bombardier beetle?" - the backfire: steam pouring out behind him, his face in
// shock, the smug beetle on its stump; the text adds what the title does not say: it comes out of your butt, boiling.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {BombScene} from './Bomb';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 3.75;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><BombScene t={TB} thumb uid="tt" camK={{x: 40, y: -300, k: 2.7}} /></Boil>
    <Title size={170} lines={['100 °C']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={120} lines={['BUTT']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><BombScene t={TB} thumb uid="tw" camK={{x: -40, y: -300, k: 1.75}} /></Boil></WideFit.Provider>
    <Title size={120} lines={['100 °C']} style={{right: 50, top: 40, textAlign: 'right'}} />
    <Title size={96} lines={['BUTT']} style={{right: 54, top: 165, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
