// Thumbnails for "What if you could heal like a spiny mouse?" - the backfire: the cat holds up the sleeve of his skin, his bare pink
// forearm, his shocked face, the smug spiny mouse on his head; the text adds what the title does not say: one grab, skin off.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {MouseScene} from './SpinyMouse';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 5.5;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><MouseScene t={TB} thumb uid="tt" camK={{x: -20, y: -205, k: 3.0}} /></Boil>
    <Title size={150} lines={['ONE GRAB']} style={{left: 0, right: 0, top: 250, textAlign: 'center'}} />
    <Title size={110} lines={['SKIN OFF']} style={{left: 0, right: 0, top: 405, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><MouseScene t={TB} thumb uid="tw" camK={{x: 150, y: -195, k: 2.1}} /></Boil></WideFit.Provider>
    <Title size={104} lines={['ONE GRAB']} style={{right: 40, top: 150, textAlign: 'right'}} />
    <Title size={84} lines={['SKIN OFF']} style={{right: 44, top: 270, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
