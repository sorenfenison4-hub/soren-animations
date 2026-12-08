// Thumbnails for "What if you turned invisible?" - the backfire: the see-through guy smacked face-first into the fridge, dizzy;
// the text adds what the title does not say: you'd be blind.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {InvScene, thumbState} from './Inv';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><InvScene t={2.95} thumb uid="tt" camK={{x: -230, y: -260, k: 3.2}} thumbS={thumbState()} /></Boil>
    <Title size={170} lines={['BLIND']} style={{left: 0, right: 0, top: 120, textAlign: 'center'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><InvScene t={2.95} thumb uid="tw" camK={{x: -150, y: -260, k: 2.2}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={130} lines={['BLIND']} style={{right: 70, top: 90}} />
  </AbsoluteFill>
);
