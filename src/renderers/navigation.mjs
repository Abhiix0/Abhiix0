import { compassRose, woodenSign, woodDefinitions } from './primitives.mjs';
import { layer, svgDocument, svgText } from './svg.mjs';
import { NAUTICAL_COLORS, THEME, TILE_WIDTH } from './theme.mjs';

const { colors: c, fonts } = THEME;
export const navigation = Object.freeze([
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'repositories', label: 'Repositories' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'email', label: 'Email' },
]);

const signIcons = {
  portfolio: compassRose(77, 74, .76),
  repositories: `<path d="M61 64h13l5 5h13v19H61Zm0 0v-6h17l5 6h10v5" fill="none" stroke="${c.gold}" stroke-width="3" stroke-linejoin="round"/>`,
  linkedin: `<path d="M63 82l14-19 15 19H63Z" fill="none" stroke="${c.gold}" stroke-width="2.5"/>
    <g fill="${c.cream}" stroke="${c.ink}" stroke-width="1.5"><circle cx="77" cy="62" r="5"/><circle cx="63" cy="83" r="5"/><circle cx="92" cy="83" r="5"/></g>`,
  email: `<path d="M59 61h37v26H59Zm2 2 16 13 17-13" fill="none" stroke="${c.gold}" stroke-width="3" stroke-linejoin="round"/>`,
};

export function renderNavigationSign({ id, label }) {
  return svgDocument({
    id: `nav-${id}`,
    title: label,
    description: `${label} navigation sign on a wooden plank.`,
    width: TILE_WIDTH,
    height: 86,
    defs: woodDefinitions,
    layers: [
      layer('deck', `
        <rect width="500" height="86" fill="${NAUTICAL_COLORS.navy}"/>
      `),
      layer('wood', `<g transform="translate(1 -6) scale(.996 .66)">${woodenSign()}</g><g aria-hidden="true" transform="translate(0 -32)">${signIcons[id]}</g>`),
      layer('typography', svgText(label, {
        x: 131, y: 55, fill: c.cream, 'font-family': fonts.heading, 'font-weight': 800,
        'font-size': 38, stroke: c.ink, 'stroke-width': 1.5, 'paint-order': 'stroke fill',
      })),
    ],
  });
}
