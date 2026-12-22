import { artworkImage } from './artwork.mjs';
import {
  chartDefinition, compassRose, inkDefinition, navigationPath, oceanWaves,
  parchmentPanel, pirateFlag, ribbon, ropeBorder, ropeDefinition, sailingShip,
  woodenSign, woodDefinitions,
} from './primitives.mjs';
import { layer, linearGradient, svgDocument, svgText } from './svg.mjs';
import { CANVAS_WIDTH, THEME, TILE_WIDTH } from './theme.mjs';

const { colors: c, fonts } = THEME;
const panoramaHeight = CANVAS_WIDTH / 3;
const panorama = { x: 0, y: 10, width: CANVAS_WIDTH, height: panoramaHeight };
const display = {
  'font-family': fonts.display,
  'paint-order': 'stroke fill',
  'stroke-linejoin': 'round',
  'stroke-width': 2.4,
  stroke: c.deep,
};

const islandArt = {
  'east-blue': 'A coastal village and windmills stand above a teal bay.',
  'water-7': 'A port city rises over stone bridges and winding canals.',
  'enies-lobby': 'A white fortress and its towers rise over the sea.',
  egghead: 'A research island holds blue domes, antennae and laboratories.',
  wano: 'Layered pagodas and pink blossoms nestle below snowy mountains.',
};

export const navigation = Object.freeze([
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'repositories', label: 'Repositories' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'email', label: 'Email' },
]);

function wrapWords(value, limit) {
  const lines = [];
  let line = '';
  for (const word of value.trim().split(/\s+/)) {
    if (line && line.length + word.length + 1 > limit) {
      lines.push(line);
      line = '';
    }
    line += line ? ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

export function renderHero(profile, artwork) {
  const title = wrapWords(profile.headline.toUpperCase(), 15);
  const heading = title.map((line, index) => svgText(line, {
    ...display, x: 57, y: 139 + index * 87, fill: index === 0 ? c.cream : c.gold,
    'font-size': index === 0 ? 64 : 96, 'letter-spacing': 1.2,
  })).join('');

  return svgDocument({
    id: 'hero',
    title: profile.headline,
    description: `${profile.githubUsername}. ${profile.tagline} The navigator looks to the cobalt horizon from the deck of a sailing ship.`,
    height: 354,
    defs: ropeDefinition + linearGradient('hero-scrim', [
      ['0%', c.deep, .82], ['65%', c.deep, .64], ['100%', c.deep, 0],
    ], { x2: '60%' }),
    layers: [
      layer('artwork', artworkImage(artwork.hero, panorama)),
      layer('framing', `
        <path d="M0 10H1000V344H0Z" fill="url(#hero-scrim)"/>
        <path d="M0 0H1000V10H0ZM0 344H1000V354H0Z" fill="${c.deep}"/>
        ${ropeBorder(1000, 1)}
        ${ropeBorder(1000, 344)}
        <path d="M57 81h305M57 246h258" stroke="${c.gold}" stroke-width="1.5"/>
      `),
      layer('typography', [
        svgText(profile.githubUsername.toUpperCase(), {
          x: 59, y: 70, fill: c.cream, 'font-family': fonts.body, 'font-weight': 800,
          'font-size': 26, 'letter-spacing': 5,
        }),
        heading,
        svgText(profile.tagline, {
          x: 59, y: 286, fill: c.cream, 'font-family': fonts.heading,
          'font-size': 34, 'font-style': 'italic', 'font-weight': 700,
        }),
      ].join('')),
    ],
  });
}

export function renderWanted(profile, artwork, bounty = null) {
  const bountyText = bounty === null ? 'BOUNTY PENDING' : 'BOUNTY ฿ ' + bounty.toLocaleString('en-US');
  const bountyWidth = bounty === null ? 389 : 510;
  const bountyCenter = bounty === null ? 541 : 602;
  const bountyDescription = bounty === null
    ? 'Bounty pending GitHub data.'
    : 'Fictional bounty ' + bounty.toLocaleString('en-US') + '.';

  const biography = wrapWords(profile.biography, 34);
  const lineHeight = Math.min(34, 102 / biography.length);

  return svgDocument({
    id: 'wanted',
    title: `Wanted poster for ${profile.displayName}`,
    description: `${profile.biography} ${bountyDescription}`,
    height: 407,
    defs: ropeDefinition + inkDefinition,
    layers: [
      layer('framing', `
        <path d="M0 0H1000V407H0Z" fill="${c.deep}"/>
        ${ropeBorder(1000, 13)}
        ${ropeBorder(1000, 384)}
      `),
      layer('parchment', parchmentPanel(artwork.parchment)),
      layer('portrait', `
        <rect x="85" y="57" width="229" height="297" rx="3" fill="${c.ink}"/>
        ${artworkImage(artwork.portrait, { x: 93, y: 63, width: 213, height: 284 })}
        <rect x="92" y="62" width="215" height="286" fill="none" stroke="${c.gold}" stroke-width="1.5"/>
      `),
      layer('ink', `
        <path d="M343 76H881V338H343Z" fill="url(#ink-grain)" opacity=".28"/>
        <path d="M353 138h501M353 191h500" stroke="${c.wood}" stroke-width="1.5" opacity=".55"/>
        ${compassRose(858, 102, 1.05)}
      `),
      layer('typography', [
        svgText('WANTED', {
          x: 348, y: 128, fill: c.seal, 'font-family': fonts.heading,
          'font-size': 72, 'font-weight': 900, 'letter-spacing': 5,
        }),
        svgText(profile.displayName, {
          x: 353, y: 177, fill: c.ink, 'font-family': fonts.heading, 'font-size': 46, 'font-weight': 800,
        }),
        ...biography.map((line, index) => svgText(line, {
          x: 353, y: 221 + index * lineHeight, fill: c.ink, 'font-family': fonts.body,
          'font-size': Math.min(31, lineHeight - 3), 'font-weight': 600,
        })),
      ].join('')),
      layer('bounty', ribbon(347, 307, bountyWidth) + svgText(bountyText, {
        x: bountyCenter, y: bounty === null ? 335 : 330, fill: c.cream, 'font-family': fonts.body, 'text-anchor': 'middle',
        'font-size': bounty === null ? 29 : Math.min(29, 620 / bountyText.length),
        'font-weight': 800, 'letter-spacing': bounty === null ? 2 : 1,
      }) + (bounty === null ? '' : svgText('FICTIONAL PROFILE SCORE', {
        x: bountyCenter, y: 343, fill: c.cream, 'font-family': fonts.body, 'text-anchor': 'middle',
        'font-size': 14, 'font-weight': 800, 'letter-spacing': 1.2,
      }))),
    ],
  });
}

const signIcons = {
  portfolio: compassRose(77, 74, .76),
  repositories: `<path d="M61 64h13l5 5h13v19H61Zm0 0v-6h17l5 6h10v5" fill="none" stroke="${c.gold}" stroke-width="3" stroke-linejoin="round"/>`,
  linkedin: `<path d="M63 82l14-19 15 19H63Z" fill="none" stroke="${c.gold}" stroke-width="2.5"/>
    <g fill="${c.cream}" stroke="${c.ink}" stroke-width="1.5"><circle cx="77" cy="62" r="5"/><circle cx="63" cy="83" r="5"/><circle cx="92" cy="83" r="5"/></g>`,
  email: `<path d="M59 61h37v26H59Zm2 2 16 13 17-13" fill="none" stroke="${c.gold}" stroke-width="3" stroke-linejoin="round"/>`,
};

export function renderNavigationSign({ id, label }, { joined = false } = {}) {
  return svgDocument({
    id: `nav-${id}`,
    title: label,
    description: `${label} navigation sign on a wooden plank.`,
    width: TILE_WIDTH,
    height: 146,
    defs: woodDefinitions,
    layers: [
      ...(joined ? [layer('deck', `
        <path d="M0 0H500V146H0Z" fill="${c.deep}"/>
        <path d="M0 8h500M0 137h500" stroke="${c.gold}" stroke-opacity=".23"/>
      `)] : []),
      layer('wood', woodenSign() + `<g aria-hidden="true">${signIcons[id]}</g>`),
      layer('typography', svgText(label, {
        x: 131, y: 94, fill: c.cream, 'font-family': fonts.heading, 'font-weight': 800,
        'font-size': 45, stroke: c.ink, 'stroke-width': 1.5, 'paint-order': 'stroke fill',
      })),
    ],
  });
}

function island(category, artwork) {
  const { id, island: label, domain } = category;
  return svgDocument({
    id,
    title: `${label} — ${domain}`,
    description: islandArt[id],
    width: TILE_WIDTH,
    height: 344,
    defs: chartDefinition + linearGradient('chart-depth', [
      ['0%', c.ocean], ['45%', c.navy], ['100%', c.deep],
    ], { x2: '0%', y2: '100%' }),
    layers: [
      layer('chart', `
        <rect x="3" y="3" width="494" height="338" rx="8" fill="url(#chart-depth)" stroke="${c.gold}" stroke-width="1.5"/>
        <rect x="10" y="10" width="480" height="324" rx="5" fill="url(#chart-grid)" stroke="${c.parchment}" stroke-opacity=".35"/>
        ${navigationPath('M22 211C86 184 123 249 250 224S392 174 474 212')}
        ${compassRose(448, 49, .7)}
        ${oceanWaves(222, 476, { x: 12 })}
      `),
      layer('island', artworkImage(artwork[id], { x: 31, y: 22, width: 438, height: 229 })),
      layer('typography', [
        svgText(label, {
          x: 250, y: 284, 'text-anchor': 'middle', fill: c.cream, 'font-family': fonts.heading,
          'font-size': 45, 'font-weight': 800,
        }),
        svgText(domain, {
          x: 250, y: 321, 'text-anchor': 'middle', fill: c.turquoise, 'font-family': fonts.body,
          'font-size': 23, 'font-weight': 700, 'letter-spacing': 1.2,
        }),
      ].join('')),
    ],
  });
}

function sailingStudy(artwork) {
  return svgDocument({
    id: 'ship-and-ocean',
    title: 'Navigator ship and ocean study',
    description: 'The navigator’s sailing ship, with its compass emblem and crimson pennant, sits above a separate ocean background.',
    height: 354,
    defs: ropeDefinition,
    layers: [
      layer('ocean', artworkImage(artwork.ocean, panorama)),
      layer('route', navigationPath('M120 290C257 247 370 287 474 277')),
      layer('ship', sailingShip(artwork.ship, 285, 37, 395, 263)),
      layer('framing', `
        <path d="M0 0H1000V10H0ZM0 344H1000V354H0Z" fill="${c.deep}"/>
        ${ropeBorder(1000, 1)}${ropeBorder(1000, 344)}
        ${pirateFlag(847, 8)}
      `),
    ],
  });
}

export function renderFooter(artwork) {
  return svgDocument({
    id: 'footer',
    title: 'The journey continues...',
    description: 'The treasure is still out there. The navigator watches a sailing ship from the coast at golden sunset.',
    height: 354,
    defs: ropeDefinition + linearGradient('sunset-scrim', [
      ['0%', c.deep, 0], ['52%', c.deep, .48], ['100%', c.deep, .79],
    ], { x1: '35%' }),
    layers: [
      layer('artwork', artworkImage(artwork.sunset, panorama)),
      layer('framing', `
        <path d="M0 10H1000V344H0Z" fill="url(#sunset-scrim)"/>
        <path d="M0 0H1000V10H0ZM0 344H1000V354H0Z" fill="${c.deep}"/>
        <path d="M645 243h296" stroke="${c.gold}" stroke-width="1.5"/>
        ${ropeBorder(1000, 1)}${ropeBorder(1000, 344)}
      `),
      layer('typography', [
        svgText('THE JOURNEY', {
          ...display, x: 941, y: 141, 'text-anchor': 'end', fill: c.cream, 'font-size': 64, 'letter-spacing': 1.6,
        }),
        svgText('CONTINUES...', {
          ...display, x: 941, y: 225, 'text-anchor': 'end', fill: c.gold, 'font-size': 85, 'letter-spacing': 1.3,
        }),
        svgText('The treasure is still out there.', {
          x: 941, y: 285, 'text-anchor': 'end', fill: c.cream, 'font-family': fonts.heading,
          'font-size': 29, 'font-style': 'italic', 'font-weight': 700,
        }),
      ].join('')),
    ],
  });
}

export function renderPrototypes(profile, artwork, snapshot) {
  if (snapshot.status !== 'pending') {
    throw new TypeError('The P01 wanted poster requires the pending snapshot');
  }

  const entries = [
    ['static/p01/hero.svg', renderHero(profile, artwork)],
    ['static/p01/wanted.svg', renderWanted(profile, artwork)],
    ...navigation.map((sign) => [`links/${sign.id}.svg`, renderNavigationSign(sign)]),
    ...profile.technologyCategories.filter(({ id }) => Object.hasOwn(islandArt, id)).map((category) =>
      [`static/p01/islands/${category.id}.svg`, island(category, artwork)]
    ),
    ['static/p01/ship-and-ocean.svg', sailingStudy(artwork)],
    ['static/p01/footer.svg', renderFooter(artwork)],
  ];

  return new Map(entries);
}
