import { artworkImage } from './artwork.mjs';
import { abhiix0Emblem } from './emblem.mjs';
import { frameRopes, logHeading } from './log-style.mjs';
import { keyframes, MOTION_TOKENS, motionLayer, motionStyle, pivotLayer } from './motion.mjs';
import { chartDefinition, compassRose, navigationPath, ropeDefinition } from './primitives.mjs';
import { layer, linearGradient, svgDocument, svgText } from './svg.mjs';
import { THEME } from './theme.mjs';

const { colors: c, fonts } = THEME;
const height = 1405;
const stops = [
  { id: 'east-blue', side: 'port', y: 256 },
  { id: 'water-7', side: 'starboard', y: 486 },
  { id: 'enies-lobby', side: 'port', y: 719 },
  { id: 'egghead', side: 'starboard', y: 949 },
  { id: 'wano', side: 'port', y: 1189 },
];
const route = 'M240 255C290 365 641 344 746 478S451 639 242 717 644 823 746 932 453 1083 247 1184';

function wrapTechnologies(technologies) {
  const lines = [''];
  for (const { name } of technologies) {
    const line = lines.at(-1);
    const withName = line ? line + ' · ' + name : name;
    if (line && withName.length > 26) lines.push(name);
    else lines[lines.length - 1] = withName;
  }
  return lines;
}

function mapLabels({ island, domain, technologies, side, y }) {
  const x = side === 'port' ? 526 : 78;
  const tech = wrapTechnologies(technologies);
  const lineHeight = Math.min(36, 152 / tech.length);
  return [
    svgText(island, { x, y: y - 52, 'font-family': fonts.heading, 'font-size': 52, 'font-weight': 800, fill: c.cream }),
    svgText(domain, { x, y: y - 12, 'font-family': fonts.body, 'font-size': 28, 'font-weight': 800, fill: c.turquoise }),
    `<path d="M${x} ${y + 5}h118" stroke="${c.gold}" stroke-opacity=".63" stroke-width="2"/>`,
    ...tech.map((line, index) => svgText(line, {
      x, y: y + 43 + lineHeight * index, 'font-family': fonts.body, 'font-size': Math.min(30, lineHeight),
      'font-weight': 600, fill: c.cream,
    })),
  ].join('');
}

function mapStyle(animated) {
  if (!animated) return '';
  const kf = [
    keyframes('map-route-flow', {
      '0%': { 'stroke-dashoffset': '0' },
      '100%': { 'stroke-dashoffset': '-168' },
    }),
    keyframes('map-compass-drift', {
      '0%, 100%': { transform: 'rotate(0deg)' },
      '35%': { transform: 'rotate(6deg)' },
      '70%': { transform: 'rotate(-5deg)' },
    }),
  ].join('\n');
  const rules = `
    .map-route-flow { animation: map-route-flow ${MOTION_TOKENS.mapRoute} ${MOTION_TOKENS.easing.linear} infinite; }
    .map-compass-drift { animation: map-compass-drift ${MOTION_TOKENS.compassDrift} ${MOTION_TOKENS.easing.gentle} infinite; }
  `;
  const reduced = `
    .map-route-flow { stroke-dashoffset: 0 !important; opacity: 0.45 !important; }
    .map-compass-drift { transform: none !important; }
  `;
  return motionStyle({ animated: true, keyframesCss: kf, rulesCss: rules, reducedRulesCss: reduced });
}

export function renderGrandLineMap(artwork, categories, { animated = false } = {}) {
  const islands = stops.map((stop) => {
    const category = categories.find(({ id }) => id === stop.id);
    if (!category) throw new TypeError('The Grand Line Map requires ' + stop.id);
    return { ...category, ...stop };
  });

  const routeFlow = animated
    ? motionLayer('map-route-flow', `<path aria-hidden="true" d="${route}" fill="none" stroke="${c.gold}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="14 28" opacity=".68"/>`)
    : '';
  const topCompass = animated
    ? pivotLayer('map-compass-drift', 909, 118, compassRose(909, 118, 1.28))
    : compassRose(909, 118, 1.28);
  const bottomCompass = animated
    ? pivotLayer('map-compass-drift', 100, 1332, compassRose(100, 1332, 1.07))
    : compassRose(100, 1332, 1.07);

  return svgDocument({
    id: 'grand-line-map',
    title: 'Grand Line Map',
    description: islands.map(({ island, domain, technologies }) =>
      island + ', ' + domain + ': ' + technologies.map(({ name }) => name).join(', ')
    ).join('. ') + '.',
    height,
    style: mapStyle(animated),
    defs: ropeDefinition + chartDefinition + linearGradient('map-water', [
      ['0%', c.navy], ['25%', c.navy], ['61%', '#113E58'], ['100%', c.deep],
    ], { x2: '0%', y2: '100%' }) + linearGradient('map-ocean-tint', [
      ['0%', c.navy, .63], ['62%', c.navy, .71], ['100%', c.navy, 1],
    ], { x2: '0%', y2: '100%' }),
    layers: [
      layer('ocean', `
        <rect width="1000" height="${height}" fill="url(#map-water)"/>
        ${artworkImage(artwork.ocean, { width: 1000, height: 1000 / 3 })}
        <rect width="1000" height="334" fill="url(#map-ocean-tint)"/>
        <rect x="18" y="9" width="964" height="1387" fill="url(#chart-grid)" opacity=".62"/>
        <path d="M18 9v1387M982 9v1387" stroke="${c.gold}" stroke-opacity=".35" stroke-width="2"/>
        <path d="M28 378c154 31 295-20 453-3s304 40 490 9M28 810c154 31 295-20 453-3s304 40 490 9M28 1294c121 18 171 17 293 0" fill="none" stroke="${c.turquoise}" stroke-opacity=".23" stroke-width="2"/>
      `),
      layer('routes', navigationPath(route) + routeFlow + topCompass + bottomCompass + abhiix0Emblem(900, 1332, 0.92, { variant: 'compass' })),
      layer('islands', islands.map(({ id, side, y }) => artworkImage(artwork[id], {
        x: side === 'port' ? 61 : 562, y: y - 124, width: 377, height: 246,
      })).join('')),
      layer('labels', islands.map(mapLabels).join('')),
      layer('framing', frameRopes(height) + logHeading('Grand Line Map', 32)),
    ],
  });
}
