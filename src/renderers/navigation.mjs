import paths from '../../assets/grand-line/icons/simple-icons.json' with { type: 'json' };
import { artworkImage } from './artwork.mjs';
import { backdrop, ink, serif } from './inventor.mjs';
import { TILE_WIDTH } from './theme.mjs';
import { layer, svgDocument, svgText } from './svg.mjs';

export const navigation = Object.freeze([
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'repositories', label: 'Repositories' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'email', label: 'Email' },
]);

const glyphs = {
  portfolio: '<path d="M5 5h38v23H5zm0 23L1 35h46l-4-7M19 32h11" fill="none" stroke="#B2ECE4" stroke-width="3.3" stroke-linejoin="round"/>',
  repositories: '<path d="' + paths.github + '" transform="translate(7 -1) scale(1.58)" fill="#F3E5CC"/>',
  linkedin: '<rect x="5" y="1" width="38" height="37" rx="6" fill="#B2ECE4"/><path d="M14 16v14m0-20v1m10 19V16m0 5q7-8 12 0v9" fill="none" stroke="#171B24" stroke-width="4" stroke-linecap="round"/>',
  email: '<path d="M4 5h41v29H4zm1 1 20 16L44 6" fill="none" stroke="#F3E5CC" stroke-width="3.3" stroke-linejoin="round"/>',
};

export function renderNavigationSign({ id, label }, plank) {
  const offset = id === 'repositories' || id === 'email' ? TILE_WIDTH : 0;
  return svgDocument({
    id: 'nav-' + id, title: label, description: 'Open ' + label + '.', width: TILE_WIDTH, height: 92,
    layers: [
      layer('background', backdrop(92, { width: TILE_WIDTH, offset })),
      layer('plank', artworkImage(plank, { x: 6, y: 1, width: 488, height: 84 })),
      layer('icon', `<g transform="translate(61 23)" aria-hidden="true">${glyphs[id]}</g>`),
      layer('label', svgText(label, { ...serif, x: 127, y: 59, fill: ink.ivory, 'font-size': 43,
        stroke:'#472616', 'stroke-width': 2.7, 'paint-order': 'stroke fill' })),
    ],
  });
}
