import { readFileSync } from 'node:fs';
import { linearGradient, svgText } from './svg.mjs';

import { CANVAS_WIDTH, THEME } from './theme.mjs';

export const ink = THEME.colors;
export const serif = { 'font-family': THEME.fonts.heading, 'font-weight': 700 };
export const sans = { 'font-family': THEME.fonts.body, 'font-weight': 650 };
export const centered = { 'text-anchor': 'middle' };
export const paper = linearGradient('ivory-paper', [
  ['0%', '#F6EBD6'], ['60%', ink.ivory], ['100%', '#EBCCA6'],
], { x2: '100%', y2: '100%' });
export const gutter = 14;

// Even half-width signs sample the same gradient in the full profile's coordinates.
export function backdrop(height, { width = CANVAS_WIDTH, offset = 0 } = {}) {
  const gradient = linearGradient('profile-backdrop', [['0%', ink.deepNavy], ['100%', ink.midnight]], {
    gradientUnits: 'userSpaceOnUse', x1: -offset, y1: 0, x2: CANVAS_WIDTH - offset, y2: 0,
  });
  return `<defs>${gradient}</defs><rect data-backdrop="profile" width="${width}" height="${height}" fill="url(#profile-backdrop)"/>`;
}

export const card = (height, fill, radius = 25) =>
  backdrop(height) + `<rect width="${CANVAS_WIDTH}" height="${height - gutter}" rx="${radius}" fill="${fill}"/>`;
export const cardClip = (height) => `<clipPath id="card"><rect width="${CANVAS_WIDTH}" height="${height - gutter}" rx="25"/></clipPath>`;

const brush = readFileSync(new URL('../../assets/grand-line/fonts/inventor-ink-latin.woff', import.meta.url)).toString('base64');
export const brushStyle = `@font-face{font-family:InventorBrush;src:url(data:font/woff;base64,${brush}) format('woff');font-weight:400;}`;
export const brushText = (text, attrs) => svgText(text, {
  'font-family': 'InventorBrush, Impact, Arial Black, sans-serif', fill: ink.black, ...attrs,
});
