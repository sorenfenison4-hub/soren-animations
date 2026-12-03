// Thumbnails for "What if you could hibernate like a bear?" - the backfire: he has just folded onto the cave floor on noodle
// legs (dizzy), the alarm clock beside him, the big bear still asleep behind; the text adds what the title does not say.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {BearScene} from './BearScene';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 2.98;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><BearScene t={TB} thumb uid="tt" camK={{x: -20, y: -200, k: 2.45}} /></Boil>
    <Title size={150} lines={['SPRING?']} style={{left: 0, right: 0, top: 250, textAlign: 'center'}} />
    <Title size={110} lines={["CAN'T STAND"]} style={{left: 0, right: 0, top: 405, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><BearScene t={TB} thumb uid="tw" camK={{x: 150, y: -185, k: 1.55}} /></Boil></WideFit.Provider>
    <Title size={104} lines={['SPRING?']} style={{right: 40, top: 150, textAlign: 'right'}} />
    <Title size={84} lines={["CAN'T STAND"]} style={{right: 44, top: 270, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
