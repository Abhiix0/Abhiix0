import { linearGradient, svgPattern } from './svg.mjs';
import { THEME } from './theme.mjs';

const { colors: c } = THEME;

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
