// Thumbnails for "What if you had a horror frog's claws?" - the backfire: bone claws ripped out through his bloody fingertips,
// his eyes popping, the horror frog laughing beside him; the text adds what the title does not say: they come out through your skin.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {FrogScene, T, thumbState} from './Frog';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = T.pop + 0.5;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><FrogScene t={TB} thumb uid="tt" camK={{x: 5, y: -185, k: 2.75}} thumbS={thumbState()} /></Boil>
    <Title size={150} lines={['THROUGH']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={120} lines={['HIS SKIN']} style={{left: 0, right: 0, top: 270, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><FrogScene t={TB} thumb uid="tw" camK={{x: 120, y: -230, k: 2.0}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={100} lines={["THROUGH"]} style={{right: 50, top: 60}} />
    <Title size={84} lines={["HIS SKIN"]} style={{right: 54, top: 170, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
