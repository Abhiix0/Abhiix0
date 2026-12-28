import { inkDefinition } from './primitives.mjs';
import { linearGradient, svgText } from './svg.mjs';
import { NAUTICAL_COLORS, THEME } from './theme.mjs';

export const { fonts } = THEME;
export const c = NAUTICAL_COLORS;
export const centered = { 'text-anchor': 'middle' };
export const sans = { 'font-family': fonts.body };
export const serif = { 'font-family': fonts.heading, 'font-weight': 700 };

export function oceanDefinition(id) {
  return linearGradient(id, [['0%', c.navy], ['52%', '#17415A'], ['100%', c.navy]],
    { x2: '0%', y2: '100%' });
}

export function heading(value, x, y, fill = c.cream, size = 42) {
  return svgText(value, { ...serif, ...centered, x, y, fill, 'font-size': size, 'letter-spacing': 2 });
}

export function paperDefinition() {
  return inkDefinition + linearGradient('paper', [['0%', '#E0C49A'], ['32%', c.cream],
    ['74%', c.cream], ['100%', '#DFC7A6']], { x2: '14%', y2: '100%' });
}

export function paperPanel(height) {
  const edge = `M19 8 65 11 199 7 321 10 480 6 626 9 810 6 974 11 988 27 984 95
    990 ${height - 38} 979 ${height - 13} 852 ${height - 7} 685 ${height - 10}
    559 ${height - 6} 374 ${height - 10} 227 ${height - 6} 48 ${height - 9}
    17 ${height - 15} 11 ${height - 38} 14 103 9 28Z`;
  return `<rect width="1000" height="${height}" fill="${c.navy}"/>
    <path d="${edge}" fill="url(#paper)" stroke="${c.gold}" stroke-width="2"/>
    <path d="${edge}" fill="url(#ink-grain)" opacity=".22"/>`;
}

export function flourish(x, y, color = c.gold) {
  return `<path aria-hidden="true" transform="translate(${x} ${y})"
    d="M-52 2c16-10 31 9 45 0l7-6 7 6c14 9 29-10 45 0"
    fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;
}
