// Thumbnails for "What if you could spin webs like a spider?" - the text adds the catch to the title: OWN WEB.
// The picture: him glued spread-eagle into his own web, the smug spider beside his face with a fork and knife.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {SpiderScene} from './Spider';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 7.7;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><SpiderScene t={TB} thumb camK={{x: 104, y: -935, k: 2.65}} thumbG={{mood: 'pop', scraps: 1}} /></Boil>
    <Title size={190} lines={['OWN', 'WEB']} style={{left: 0, right: 0, top: 120, textAlign: 'center'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><SpiderScene t={TB} thumb camK={{x: -60, y: -900, k: 2.1}} thumbG={{mood: 'pop', scraps: 1}} /></Boil></WideFit.Provider>
    <Title size={108} lines={['OWN', 'WEB']} style={{left: 36, top: 190, textAlign: 'left'}} />
  </AbsoluteFill>
);
