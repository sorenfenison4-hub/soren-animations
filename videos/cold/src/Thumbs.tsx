// Thumbnails for "What if you could survive the cold like these animals?" - the top rung: he is frozen in an ice block beside the
// smug thawed wood frog; the text adds what the title does not say: FROZEN SOLID.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {ColdScene, stateAt} from './Cold';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]; color?: string}> = ({size, style, lines, color = '#FFD43B'}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color,
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 14.9;
const FR = {frog: {...stateAt(TB).frog, x: 200, mood: 'smug' as const}};
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><ColdScene t={TB} thumb uid="tt" thumbS={FR} camK={{x: 20, y: -300, k: 1.95}} /></Boil>
    <Title size={170} lines={['FROZEN']} style={{left: 0, right: 0, top: 300, textAlign: 'center'}} />
    <Title size={120} lines={['SOLID']} style={{left: 0, right: 0, top: 480, textAlign: 'center'}} color="#FFFFFF" />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><ColdScene t={TB} thumb uid="tw" thumbS={FR} camK={{x: 130, y: -205, k: 1.5}} /></Boil></WideFit.Provider>
    <Title size={120} lines={['FROZEN']} style={{right: 40, top: 170, textAlign: 'right'}} />
    <Title size={92} lines={['SOLID']} style={{right: 44, top: 310, textAlign: 'right'}} color="#FFFFFF" />
  </AbsoluteFill>
);
