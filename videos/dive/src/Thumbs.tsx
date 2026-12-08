// Thumbnails for "What if you could dive like a sperm whale?" - the backfire: the deep water crushes his chest narrow, eyes popping,
// the air bursting out of him, the huge whale grinning beside him; the text adds what the title does not say.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {DiveScene, T, thumbState} from './Dive';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = T.crush + 0.3;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><DiveScene t={TB} thumb uid="tt" camK={{x: 40, y: 380, k: 2.6}} thumbS={thumbState()} /></Boil>
    <Title size={150} lines={['CRUSHED']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={110} lines={['1 KM DOWN']} style={{left: 0, right: 0, top: 270, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><DiveScene t={TB} thumb uid="tw" camK={{x: 20, y: 330, k: 2.2}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={100} lines={['CRUSHED']} style={{right: 50, top: 60}} />
    <Title size={80} lines={['1 KM DOWN']} style={{right: 54, top: 170, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
