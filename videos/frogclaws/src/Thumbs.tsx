// Thumbnails for "What if you could see in the dark like a bat?" - the backfire: his bat ears flopped and red, eyes spinning,
// red rings round his head, the smug bat laughing beside him; the text adds what the title does not say: 140 dB, deaf.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {SonarScene, T, thumbState} from './Sonar';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = T.deaf + 0.5;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><SonarScene t={TB} thumb uid="tt" camK={{x: 40, y: -290, k: 3.0}} thumbS={thumbState()} /></Boil>
    <Title size={170} lines={['140 dB']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={120} lines={['DEAF?']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><SonarScene t={TB} thumb uid="tw" camK={{x: 60, y: -300, k: 2.45}} thumbS={thumbState()} /></Boil></WideFit.Provider>
    <Title size={120} lines={['140 dB']} style={{left: 50, top: 40}} />
    <Title size={96} lines={['DEAF?']} style={{left: 54, top: 165, color: '#FFFFFF'}} />
  </AbsoluteFill>
);
