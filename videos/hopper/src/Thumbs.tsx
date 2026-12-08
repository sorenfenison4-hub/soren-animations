// Thumbnails for "What if you could jump like a froghopper?" - the backfire: the takeoff CRUNCH, his X-ray spine in a zigzag,
// eyes popping, the froghopper laughing beside him; the text adds what the title does not say: 400 G breaks your back.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {HopScene, T, thumbState} from './Hop';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = T.brk + 0.05;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><HopScene t={TB} thumb uid="tt" camK={{x: 35, y: -230, k: 2.3}} thumbS={thumbState()} /></Boil>
    <Title size={170} lines={['400 G']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={110} lines={['SNAPS HIM']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><HopScene t={TB} thumb uid="tw" camK={{x: 110, y: -250, k: 1.75}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={120} lines={['400 G']} style={{right: 60, top: 70}} />
    <Title size={80} lines={['SNAPS HIM']} style={{right: 54, top: 200, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
