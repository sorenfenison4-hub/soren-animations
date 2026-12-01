// Thumbnails for "What if you had a killer whale's teeth?" - frame 0's bite (great white's tail, smug orca); the text adds the catch.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {OrcaScene} from './Orca';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 0;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><OrcaScene t={TB} thumb uid="tt" camK={{x: 0, y: -150, k: 2.3}} /></Boil>
    <Title size={150} lines={['TO THE', 'GUMS']} style={{right: 40, top: 110, textAlign: 'right'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><OrcaScene t={TB} thumb uid="tw" camK={{x: 40, y: -140, k: 1.35}} /></Boil></WideFit.Provider>
    <Title size={124} lines={['TO THE', 'GUMS']} style={{right: 44, top: 120, textAlign: 'right'}} />
  </AbsoluteFill>
);
