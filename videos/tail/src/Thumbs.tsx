// Thumbnails for "What if you had a monkey's tail?" - the backfire: he stands in a puddle, shocked, covering up, the monkey
// laughing above; the text adds what the title does not say: one yank and you wet yourself.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {TailScene} from './Tail';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 3.45;
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><TailScene t={TB} thumb uid="tt" camK={{x: 15, y: -232, k: 3.0}} /></Boil>
    <Title size={170} lines={['ONE YANK']} style={{left: 0, right: 0, top: 110, textAlign: 'center'}} />
    <Title size={120} lines={['= WET']} style={{left: 0, right: 0, top: 290, textAlign: 'center', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><TailScene t={TB} thumb uid="tw" camK={{x: -110, y: -215, k: 1.55}} /></Boil></WideFit.Provider>
    <Title size={120} lines={['ONE YANK']} style={{left: 50, top: 60, textAlign: 'left'}} />
    <Title size={96} lines={['= WET']} style={{left: 56, top: 190, textAlign: 'left', color: '#FFFFFF'}} />
  </AbsoluteFill>
);
