// Thumbnails for "What if you had a kangaroo's legs?" - the backfire: his heel cracks on kangaroo legs, his eyes popping, the
// kangaroo laughing beside him; the text adds what the title does not say: one hop snaps it.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {RooScene, T, thumbState} from './Kangaroo';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = T.snap + 0.4;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><RooScene t={TB} thumb uid="tt" camK={{x: 255, y: -170, k: 2.05}} thumbS={thumbState()} /></Boil>
    <Title size={170} lines={['ONE HOP']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={150} lines={['SNAP']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FF5A4E'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><RooScene t={TB} thumb uid="tw" camK={{x: 210, y: -185, k: 1.75}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={110} lines={['ONE HOP']} style={{right: 50, top: 50, textAlign: 'right'}} />
    <Title size={100} lines={['SNAP']} style={{right: 56, top: 165, color: '#FF5A4E', textAlign: 'right'}} />
  </AbsoluteFill>
);
