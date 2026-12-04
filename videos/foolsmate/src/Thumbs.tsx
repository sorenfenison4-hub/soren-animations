// Thumbnails for "What's the fastest checkmate in chess?" - the backfire: the black queen on h4, his king tipped over, his
// face slammed into the board; the text adds what the title does not say: it takes 2 moves.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {FoolScene} from './Fool';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 2.34;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><FoolScene t={2.85} thumb uid="tt" camK={{x: -215, y: -200, k: 2.6}} /></Boil>
    <Title size={170} lines={['2 MOVES']} style={{left: 0, right: 0, top: 150, textAlign: 'center'}} />
    <Title size={120} lines={['YOU LOSE']} style={{left: 0, right: 0, top: 330, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><FoolScene t={TB} thumb uid="tw" camK={{x: -90, y: -255, k: 1.75}} /></Boil></WideFit.Provider>
    <Title size={110} lines={['2 MOVES']} style={{right: 40, top: 30, textAlign: 'right'}} />
    <Title size={80} lines={['YOU LOSE']} style={{right: 44, top: 140, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
