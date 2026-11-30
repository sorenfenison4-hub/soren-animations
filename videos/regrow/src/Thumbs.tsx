// Thumbnails for "What if you could regrow like these animals?" - the text adds the catch to the title: CAT-SIZED.
// The picture: the guy grown back from a crumb, as tall as the cat beside him, a ruler at 27 cm (drawn with his axolotl gills
// so the channel's round white guy reads at a glance).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {INK, FONT, Boil, WideFit} from './lib/kit';
import {RegrowScene} from './Regrow';

const Title: React.FC<{size: number; style: React.CSSProperties; lines: string[]}> = ({size, style, lines}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 900, lineHeight: 0.95, fontSize: size, color: '#FFD43B',
    WebkitTextStroke: `${size * 0.1}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.065}px 0 ${INK}`, letterSpacing: -2, ...style}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>
);
const TB = 18.2;
const TINY = {power: 'axo' as const, mood: 'pop' as const, look: [0.7, -0.3] as [number, number], hA: [-80, -40] as [number, number], hB: [78, -46] as [number, number]};
export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Boil t={0}><RegrowScene t={TB} thumb uid="tt" thumbTiny={TINY} camK={{x: 63, y: -205, k: 2.95}} /></Boil>
    <Title size={210} lines={['CAT-', 'SIZED']} style={{left: 0, right: 0, top: 250, textAlign: 'center'}} />
  </AbsoluteFill>
);
export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <WideFit.Provider value={0.9}><Boil t={0}><RegrowScene t={TB} thumb uid="tw" thumbTiny={TINY} camK={{x: -73, y: -160, k: 2.2}} /></Boil></WideFit.Provider>
    <Title size={140} lines={['CAT-', 'SIZED']} style={{left: 40, top: 200, textAlign: 'left'}} />
  </AbsoluteFill>
);
