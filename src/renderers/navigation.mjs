import paths from '../../assets/grand-line/icons/simple-icons.json' with { type: 'json' };
import { artworkImage } from './artwork.mjs';
import { backdrop, ink, serif } from './inventor.mjs';
import { motionStyle, MOTION_TOKENS } from './motion.mjs';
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

export function renderNavigationSign({ id, label }, plank, { animated = false } = {}) {
  const offset = id === 'repositories' || id === 'email' ? TILE_WIDTH : 0;
  const height = id === 'linkedin' || id === 'email' ? 174 : 92;
  const left = 34;
  const right = 465;
  const boltY = 48;
  const art = artworkImage(plank, { x: 6, y: 6, width: 488, height: 84 });
  const contents = `<g transform="translate(61 28)" aria-hidden="true">${glyphs[id]}</g>` +
    svgText(label, { ...serif, x: 127, y: 64, fill: ink.ivory, 'font-size': 43,
      stroke: '#472616', 'stroke-width': 2.7, 'paint-order': 'stroke fill' });
  const motion = id === 'email' && animated;
  const style = motionStyle({
    animated: motion,
    keyframesCss: `
      @keyframes plank-hinge {
        0%,50%,85%,100% {transform:rotate(0)}
        59% {transform:rotate(9deg)}
        64% {transform:rotate(6.8deg)}
        69% {transform:rotate(8deg)}
        77% {transform:rotate(2deg)}
        81% {transform:rotate(.5deg)}
      }
      @keyframes loose-bolt {
        0%,47%,85%,100% {transform:none}
        53% {transform:translate(3px,-7px)}
        59%,73% {transform:translate(4px,-3px)}
      }
    `,
    rulesCss: `
      .plank-hinge {transform-origin:0 0;animation:plank-hinge ${MOTION_TOKENS.plankCycle} ease-in-out infinite}
      .loose-bolt {animation:loose-bolt ${MOTION_TOKENS.plankCycle} ease-in-out infinite}
    `,
  });
  const plankDef = motion ? `
    <g id="plank-art">${art}</g>
    <clipPath id="left-bolt"><circle cx="${left}" cy="${boltY}" r="11"/></clipPath>
    <clipPath id="right-bolt"><circle cx="${right}" cy="${boltY}" r="11"/></clipPath>
    <mask id="right-socket" maskUnits="userSpaceOnUse" x="0" y="0" width="${TILE_WIDTH}" height="${height}">
      <rect width="${TILE_WIDTH}" height="${height}" fill="white"/><circle cx="${right}" cy="${boltY}" r="11" fill="black"/>
    </mask>` : '';
  const body = motion ? `
    <g transform="translate(${left} ${boltY})" data-pivot="left-bolt">
      <g class="plank-hinge"><g transform="translate(${-left} ${-boltY})">
        <circle cx="${right}" cy="${boltY}" r="12" fill="#75452e"/>
        <use href="#plank-art" mask="url(#right-socket)"/>
        <circle cx="${right}" cy="${boltY}" r="4" fill="#382119" stroke="#b07a4c" stroke-width="1.4"/>
        ${contents}
      </g></g>
    </g>
    <use href="#plank-art" clip-path="url(#left-bolt)"/>
    <g class="loose-bolt"><use href="#plank-art" clip-path="url(#right-bolt)"/></g>` : art + contents;
  return svgDocument({
    id: 'nav-' + id, title: label, description: 'Open ' + label + '.', width: TILE_WIDTH, height, style, defs: plankDef,
    layers: [
      layer('background', backdrop(height, { width: TILE_WIDTH, offset })),
      layer('plank', body),
    ],
  });
}
