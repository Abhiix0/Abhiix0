import { artworkImage } from './artwork.mjs';
import { abhiix0Emblem } from './emblem.mjs';
import { keyframes, MOTION_TOKENS, motionLayer, motionStyle, pivotLayer } from './motion.mjs';
import {
  chartDefinition, compassRose, inkDefinition, navigationPath, oceanWaves,
  parchmentPanel, pirateFlag, ribbon, ropeBorder, ropeDefinition, sailingShip,
  woodenSign, woodDefinitions,
} from './primitives.mjs';
import { layer, linearGradient, svgDocument, svgText } from './svg.mjs';
import { CANVAS_WIDTH, NAUTICAL_COLORS, THEME, TILE_WIDTH } from './theme.mjs';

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

// Labels for the separately maintained P01 artwork studies.
export const prototypeIslands = [
  { id: 'east-blue', island: 'East Blue', domain: 'Languages' },
  { id: 'water-7', island: 'Water 7', domain: 'Frontend' },
  { id: 'enies-lobby', island: 'Enies Lobby', domain: 'Backend' },
  { id: 'egghead', island: 'Egghead', domain: 'AI and Data' },
  { id: 'wano', island: 'Wano', domain: 'Tools and Infrastructure' },
];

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

function heroStyle(animated) {
  if (!animated) return '';
  const kf = [
    keyframes('hero-gulls', {
      '0%, 100%': { transform: 'translate(0px, 0px)', opacity: '.55' },
      '50%': { transform: 'translate(26px, -7px)', opacity: '.82' },
    }),
    keyframes('hero-waves', {
      '0%, 100%': { transform: 'translateX(0px)', opacity: '.35' },
      '50%': { transform: 'translateX(18px)', opacity: '.62' },
    }),
    keyframes('hero-wind', {
      '0%, 100%': { transform: 'translateX(0px)', opacity: '.22' },
      '50%': { transform: 'translateX(22px)', opacity: '.48' },
    }),
  ].join('\n');
  const rules = `
    .hero-gulls { animation: hero-gulls ${MOTION_TOKENS.heroAtmosphere} ${MOTION_TOKENS.easing.gentle} infinite; }
    .hero-waves { animation: hero-waves ${MOTION_TOKENS.heroWave} ${MOTION_TOKENS.easing.gentle} infinite; }
    .hero-wind { animation: hero-wind ${MOTION_TOKENS.heroAtmosphere} ${MOTION_TOKENS.easing.gentle} infinite; }
  `;
  const reduced = `
    .hero-gulls, .hero-waves, .hero-wind { transform: none !important; opacity: 0.4 !important; }
  `;
  return motionStyle({ animated: true, keyframesCss: kf, rulesCss: rules, reducedRulesCss: reduced });
}

export function renderHero(profile, artwork, { animated = false } = {}) {
  const title = wrapWords(profile.headline.toUpperCase(), 15);
  const heading = title.map((line, index) => svgText(line, {
    ...display, x: 57, y: 139 + index * 87, fill: index === 0 ? c.cream : c.gold,
    'font-size': index === 0 ? 64 : 96, 'letter-spacing': 1.2,
  })).join('');

  const atmosphere = animated ? layer('atmosphere', [
    motionLayer('hero-gulls', `
      <path d="M445 58c6-5 12-5 17 0 5-5 11-5 17 0" fill="none" stroke="${c.cream}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M486 44c5-4 9-4 13 0 4-4 8-4 13 0" fill="none" stroke="${c.cream}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M522 68c4-3 8-3 11 0 3-3 7-3 11 0" fill="none" stroke="${c.parchment}" stroke-width="1.4" stroke-linecap="round"/>
    `),
    motionLayer('hero-wind', `
      <path d="M370 108c46-6 94 4 140-4M410 132c38-4 76 3 114-3" fill="none" stroke="${c.cream}" stroke-width="1.3" stroke-linecap="round"/>
    `),
    motionLayer('hero-waves', `
      <path d="M42 325c54-5 106 5 160-2M268 331c62 4 118-5 178 1M520 326c48-4 94 4 140-2" fill="none" stroke="${c.turquoise}" stroke-width="1.8" stroke-linecap="round"/>
    `),
  ].join('')) : '';

  return svgDocument({
    id: 'hero',
    title: profile.headline,
    description: `${profile.githubUsername}. ${profile.tagline} The navigator looks to the cobalt horizon from the deck of a sailing ship.`,
    height: 354,
    style: heroStyle(animated),
    defs: ropeDefinition + linearGradient('hero-scrim', [
      ['0%', c.deep, .82], ['65%', c.deep, .64], ['100%', c.deep, 0],
    ], { x2: '60%' }),
    layers: [
      layer('artwork', artworkImage(artwork.hero, panorama)),
      ...(atmosphere ? [atmosphere] : []),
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

function wantedStyle(animated) {
  if (!animated) return '';
  const kf = [
    keyframes('wanted-stamp', {
      '0%': { opacity: '0.15', transform: 'translateY(-12px) scale(1.22)' },
      '65%': { opacity: '1', transform: 'translateY(1px) scale(0.97)' },
      '100%': { opacity: '1', transform: 'translateY(0px) scale(1)' },
    }),
    keyframes('wanted-impact', {
      '0%': { opacity: '0', transform: 'scale(0.8)' },
      '45%': { opacity: '0.45', transform: 'scale(1.12)' },
      '100%': { opacity: '0', transform: 'scale(1.38)' },
    }),
  ].join('\n');
  const rules = `
    .wanted-stamp { animation: wanted-stamp ${MOTION_TOKENS.wantedStamp} ${MOTION_TOKENS.easing.stamp} 1 forwards; }
    .wanted-impact { animation: wanted-impact ${MOTION_TOKENS.wantedStamp} ${MOTION_TOKENS.easing.stamp} 1 forwards; }
  `;
  const reduced = `
    .wanted-stamp { opacity: 1 !important; transform: none !important; }
    .wanted-impact { opacity: 0 !important; }
  `;
  return motionStyle({ animated: true, keyframesCss: kf, rulesCss: rules, reducedRulesCss: reduced });
}

export function renderWanted(profile, artwork, bounty = null, { animated = false } = {}) {
  const bountyText = bounty === null ? 'BOUNTY PENDING' : 'BOUNTY ฿ ' + bounty.toLocaleString('en-US');
  const bountyWidth = bounty === null ? 389 : 510;
  const bountyCenter = bounty === null ? 541 : 602;
  const bountyDescription = bounty === null
    ? 'Bounty pending GitHub data.'
    : 'Fictional bounty ' + bounty.toLocaleString('en-US') + '.';

  const biography = wrapWords(profile.biography ?? '', 34);
  const lineHeight = Math.min(34, 102 / biography.length);
  const sealX = 890;
  const sealY = 326;
  const sealEmblem = abhiix0Emblem(sealX, sealY, 0.86, { variant: 'seal' });
  const sealMarkup = animated
    ? pivotLayer('wanted-impact', sealX, sealY, `<circle cx="${sealX}" cy="${sealY}" r="28" fill="none" stroke="${c.crimson}" stroke-width="2" opacity="0"/>`) +
      pivotLayer('wanted-stamp', sealX, sealY, sealEmblem)
    : sealEmblem;

  return svgDocument({
    id: 'wanted',
    title: `Wanted poster for ${profile.displayName}`,
    description: [profile.biography, bountyDescription].filter(Boolean).join(' '),
    height: 407,
    style: wantedStyle(animated),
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
      })) + sealMarkup),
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

export function renderNavigationSign({ id, label }, { joined = false, compact = false } = {}) {
  return svgDocument({
    id: `nav-${id}`,
    title: label,
    description: `${label} navigation sign on a wooden plank.`,
    width: TILE_WIDTH,
    height: compact ? 86 : 146,
    defs: woodDefinitions,
    layers: [
      ...(joined ? [layer('deck', `
        <rect width="500" height="${compact ? 86 : 146}" fill="${compact ? NAUTICAL_COLORS.navy : c.deep}"/>${compact ? '' : `
        <path d="M0 8h500M0 137h500" stroke="${c.gold}" stroke-opacity=".23"/>`}
      `)] : []),
      layer('wood', `${compact ? `<g transform="translate(1 -6) scale(.996 .66)">${woodenSign()}</g>` : woodenSign()}<g aria-hidden="true"${compact ? ' transform="translate(0 -32)"' : ''}>${signIcons[id]}</g>`),
      layer('typography', svgText(label, {
        x: 131, y: compact ? 55 : 94, fill: c.cream, 'font-family': fonts.heading, 'font-weight': 800,
        'font-size': compact ? 38 : 45, stroke: c.ink, 'stroke-width': 1.5, 'paint-order': 'stroke fill',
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

function footerStyle(animated) {
  if (!animated) return '';
  const kf = [
    keyframes('footer-shimmer', {
      '0%, 100%': { opacity: '.28', transform: 'translateX(0px)' },
      '50%': { opacity: '.62', transform: 'translateX(14px)' },
    }),
    keyframes('footer-wind', {
      '0%, 100%': { opacity: '.2', transform: 'translateX(0px)' },
      '50%': { opacity: '.45', transform: 'translateX(-18px)' },
    }),
  ].join('\n');
  const rules = `
    .footer-shimmer { animation: footer-shimmer ${MOTION_TOKENS.footerAtmosphere} ${MOTION_TOKENS.easing.gentle} infinite; }
    .footer-wind { animation: footer-wind 14s ${MOTION_TOKENS.easing.gentle} infinite; }
  `;
  const reduced = `
    .footer-shimmer, .footer-wind { transform: none !important; opacity: 0.35 !important; }
  `;
  return motionStyle({ animated: true, keyframesCss: kf, rulesCss: rules, reducedRulesCss: reduced });
}

export function renderFooter(artwork, { animated = false } = {}) {
  const atmosphere = animated ? layer('atmosphere', [
    motionLayer('footer-shimmer', `
      <path d="M120 296c52-4 98 4 148-2M310 314c48 4 92-4 138 1M210 278c36-3 70 3 106-1" fill="none" stroke="${c.gold}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M155 328c42-3 82 3 122-1" fill="none" stroke="${c.cream}" stroke-width="1.4" stroke-linecap="round"/>
    `),
    motionLayer('footer-wind', `
      <path d="M460 72c44-5 88 3 132-3M510 96c34-3 68 3 102-2" fill="none" stroke="${c.parchment}" stroke-width="1.3" stroke-linecap="round"/>
    `),
  ].join('')) : '';

  return svgDocument({
    id: 'footer',
    title: 'The journey continues...',
    description: 'The treasure is still out there. The navigator watches a sailing ship from the coast at golden sunset.',
    height: 354,
    style: footerStyle(animated),
    defs: ropeDefinition + linearGradient('sunset-scrim', [
      ['0%', c.deep, 0], ['52%', c.deep, .48], ['100%', c.deep, .79],
    ], { x1: '35%' }),
    layers: [
      layer('artwork', artworkImage(artwork.sunset, panorama)),
      ...(atmosphere ? [atmosphere] : []),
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
    ['static/p01/hero.svg', renderHero({ ...profile, tagline: 'Builder first.' }, artwork)],
    ['static/p01/wanted.svg', renderWanted(profile, artwork)],
    ...navigation.map((sign) => [`links/${sign.id}.svg`, renderNavigationSign(sign)]),
    ...prototypeIslands.map((category) =>
      [`static/p01/islands/${category.id}.svg`, island(category, artwork)]
    ),
    ['static/p01/ship-and-ocean.svg', sailingStudy(artwork)],
    ['static/p01/footer.svg', renderFooter(artwork)],
  ];

  return new Map(entries);
}
