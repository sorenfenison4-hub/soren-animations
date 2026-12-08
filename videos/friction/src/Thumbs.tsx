// Thumbnails for "What if friction disappeared for 5 seconds?" - the backfire: his feet shot out into the splits on the
// shiny floor, the NO FRICTION stopwatch beside him; the text adds what the title does not say: you can't take one step.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {FricScene, thumbState} from './Fric';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><FricScene t={3.0} thumb uid="tt" camK={{x: 0, y: -170, k: 3.0}} thumbS={thumbState()} /></Boil>
    <Title size={150} lines={['NO GRIP']} style={{left: 0, right: 0, top: 130, textAnchor: 'middle', textAlign: 'center'} as React.CSSProperties} />
    <Title size={96} lines={['5 SECONDS']} style={{left: 0, right: 0, top: 300, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><FricScene t={3.0} thumb uid="tw" camK={{x: 120, y: -170, k: 2.1}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={120} lines={['NO GRIP']} style={{right: 60, top: 80}} />
    <Title size={76} lines={['5 SECONDS']} style={{right: 60, top: 210, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
