// Thumbnails for "What if you could hold your breath like these animals?" - the top rung: under the ice, cheeks puffed, beside the
// smug painted turtle (snowman on the ice above); the text adds the number the title does not give: 5 MONTHS, no air.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {BreathScene} from './Breath';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 7.0;
const G = {x: -140, mood: 'proud' as const, look: [0.7, -0.1] as [number, number], tilt: 5};
const TT = {x: 160, mood: 'smug' as const, head: 1};
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><BreathScene t={TB} thumb uid="tt" thumbG={G} thumbT={TT} camK={{x: 30, y: -132, k: 1.8}} /></Boil>
    <Title size={170} lines={['5 MONTHS']} style={{left: 0, right: 0, top: 440, textAlign: 'center'}} />
    <Title size={104} lines={['NO AIR']} style={{left: 0, right: 0, top: 622, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><BreathScene t={TB} thumb uid="tw" thumbG={G} thumbT={TT} camK={{x: 190, y: -104, k: 1.52}} /></Boil></WideFit.Provider>
    <Title size={104} lines={['5 MONTHS']} style={{right: 36, top: 150, textAlign: 'right'}} />
    <Title size={84} lines={['NO AIR']} style={{right: 40, top: 276, textAlign: 'right', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
