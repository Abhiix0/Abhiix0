import { artworkImage } from './artwork.mjs';
import { linearGradient, svgPattern } from './svg.mjs';
import { THEME } from './theme.mjs';

const { colors: c } = THEME;

export const ropeDefinition = svgPattern('rope', 16, 9, `
  <path d="M0 1H16V8H0Z" fill="${c.wood}"/>
  <path d="M-5 9 3 1M3 9 11 1M11 9 19 1" stroke="${c.gold}" stroke-width="5"/>
  <path d="M-6 8 2 0M2 8 10 0M10 8 18 0" stroke="${c.cream}" stroke-opacity=".55"/>
`);

export function ropeBorder(width, y, x = 0) {
  return `<g aria-hidden="true">
  <path d="M${x} ${y + 4.5}h${width}" stroke="${c.ink}" stroke-width="13"/>
  <rect x="${x}" y="${y}" width="${width}" height="9" fill="url(#rope)"/>
</g>`;
}

export const chartDefinition = svgPattern('chart-grid', 42, 42, `
  <path d="M0 42V0H42" fill="none" stroke="${c.turquoise}" stroke-opacity=".18"/>
  <circle cx="0" cy="0" r="1.7" fill="${c.gold}" fill-opacity=".45"/>
`);

export const inkDefinition = svgPattern('ink-grain', 19, 17, `
  <path d="M2 5 5 4M13 10 15 9M7 16l2-1" fill="none" stroke="${c.wood}" stroke-opacity=".24"/>
`);

export const woodDefinitions = [
  linearGradient('wood', [['0%', c.wood], ['34%', c.woodLight], ['68%', c.wood], ['100%', c.ink]], { x2: '0%', y2: '100%' }),
  svgPattern('wood-grain', 168, 38, `
    <path d="M0 8c32 1 39 9 73 8s56-12 95-8M0 28c38-7 38-1 74 0s45 6 94 0M20 12c15-4 41-3 48 2s-13 8-30 6"
      fill="none" stroke="${c.ink}" stroke-width="1.25" stroke-opacity=".45"/>
    <path d="M0 24c54-3 90 8 168-2" fill="none" stroke="${c.cream}" stroke-opacity=".14"/>
  `),
].join('');

export function woodenSign() {
  const outline = 'M15 37 41 20 121 24 182 18 332 21 451 17 487 31 478 52 487 70 479 86 489 112 457 127 342 123 271 129 139 125 56 130 13 116 22 95 13 81 21 61Z';
  return `<g aria-hidden="true">
    <path d="${outline}" fill="${c.deep}" stroke="${c.deep}" stroke-width="12" transform="translate(0 4)" opacity=".56"/>
    <path d="${outline}" fill="url(#wood)" stroke="${c.ink}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${outline}" fill="url(#wood-grain)" stroke="${c.gold}" stroke-opacity=".7" stroke-width="1.5"/>
    <path d="M23 54c104-3 144-9 226-6 107 4 159-7 231-3M23 101c89-11 155-2 252-3s149-7 204-5" fill="none" stroke="${c.ink}" stroke-width="2" opacity=".75"/>
    <path d="M48 31c133 5 267-1 401-4M61 120c117-6 294 4 398-4" fill="none" stroke="${c.parchment}" stroke-opacity=".55" stroke-width="2"/>
    <path d="M110 47v57" stroke="${c.gold}" stroke-opacity=".55"/>
    <g fill="${c.gold}" stroke="${c.ink}" stroke-width="2">
      <circle cx="40" cy="76" r="6"/><circle cx="461" cy="73" r="6"/>
    </g>
  </g>`;
}

export function ribbon(x, y, width) {
  return `<g transform="translate(${x} ${y})" aria-hidden="true">
    <path d="M10 6H0L11 21 0 37h${width}l-11-16 11-15h-10Z" fill="${c.ink}" stroke="${c.gold}" stroke-width="1.5"/>
    <path d="M13 2h${width - 26}v37H13Z" fill="${c.seal}" stroke="${c.gold}" stroke-width="1.5"/>
    <path d="M19 6h${width - 38}m-${width - 38} 29h${width - 38}" fill="none" stroke="${c.parchment}" stroke-opacity=".32"/>
  </g>`;
}

export function compassRose(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" aria-hidden="true">
    <circle r="23" fill="none" stroke="${c.gold}" stroke-width="1.2"/>
    <circle r="18" fill="none" stroke="${c.parchment}" stroke-opacity=".5"/>
    <path d="M-14-14-4-1-14 14-1 4 14 14 4 1 14-14 1-4Z" fill="${c.turquoise}"/>
    <path d="M0-28 5-5 28 0 5 5 0 28-5 5-28 0-5-5Z" fill="${c.gold}" stroke="${c.ink}" stroke-width="1"/>
    <path d="M0-28V0L28 0 5-5ZM0 28V0H-28l23 5Z" fill="${c.cream}"/>
    <circle r="3.5" fill="${c.seal}"/>
  </g>`;
}

export function pirateFlag(x, y) {
  return `<g transform="translate(${x} ${y})" aria-hidden="true">
    <path d="M4 4v73" stroke="${c.ink}" stroke-width="8"/><path d="M4 4v73" stroke="${c.gold}" stroke-width="3"/>
    <path d="M7 10C36-1 62 21 94 10L86 28l8 12C63 49 35 27 7 39Z" fill="${c.seal}" stroke="${c.ink}" stroke-width="2"/>
    <path d="M10 14C40 5 62 25 87 14" fill="none" stroke="${c.gold}" stroke-width="1.5"/>
    ${compassRose(46, 25, .41)}
  </g>`;
}

export function navigationPath(path) {
  return `<path aria-hidden="true" d="${path}" fill="none" stroke="${c.parchment}" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 8" opacity=".7"/>`;
}

export function oceanWaves(y, width, { x = 0, fill = c.navy, glint = c.turquoise } = {}) {
  return `<svg aria-hidden="true" x="${x}" y="${y}" width="${width}" height="36" viewBox="0 0 1000 36" preserveAspectRatio="none">
    <path d="M0 17Q84 4 162 18T331 19 492 15 656 21 842 14 1000 15V36H0Z" fill="${fill}"/>
    <path d="M0 22Q84 9 162 23T331 24 492 20 656 26 842 19 1000 20" fill="none" stroke="${glint}" stroke-opacity=".76" stroke-width="1.7"/>
  </svg>`;
}

export function parchmentPanel(image) {
  return artworkImage(image, { x: 24, y: 47, width: 952, height: 318 });
}

export function sailingShip(image, x, y, width, height) {
  return artworkImage(image, { x, y, width, height });
}
