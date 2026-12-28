import { formatNumber } from '../snapshot-view.mjs';
import { artworkImage } from './artwork.mjs';
import { abhiix0Emblem } from './emblem.mjs';
import { keyframes, MOTION_TOKENS, motionLayer, motionStyle } from './motion.mjs';
import { c, centered, flourish, paperDefinition, paperPanel, sans, serif } from './nautical.mjs';
import { layer, linearGradient, svgDocument, svgText } from './svg.mjs';

const gentle = MOTION_TOKENS.easing.gentle;
const outline = { 'paint-order': 'stroke fill', stroke: c.deep, 'stroke-width': 1.5, 'stroke-linejoin': 'round' };

function atmosphereStyle(animated, tracks) {
  return motionStyle({
    animated,
    keyframesCss: tracks.map(({ name, from, to }) =>
      keyframes(name, { '0%, 100%': from, '50%': to })).join('\n'),
    rulesCss: tracks.map(({ name, duration, delay = '0s' }) =>
      `.${name} { animation: ${name} ${duration} ${gentle} ${delay} infinite; }`).join('\n'),
  });
}

export function renderHero(profile, artwork, { animated = false } = {}) {
  const username = profile.githubUsername.toUpperCase();
  const headline = profile.headline.toUpperCase();
  const style = atmosphereStyle(animated, [
    { name: 'hero-gulls', duration: MOTION_TOKENS.heroAtmosphere, from: { transform: 'translate(0, 0)', opacity: .48 },
      to: { transform: 'translate(30px, -7px)', opacity: .85 } },
    { name: 'hero-water', duration: MOTION_TOKENS.heroWave, from: { transform: 'translateX(-10px)', opacity: .22 },
      to: { transform: 'translateX(21px)', opacity: .64 } },
    { name: 'hero-spray', duration: MOTION_TOKENS.heroAtmosphere, delay: '-5s', from: { transform: 'translate(0, 4px)', opacity: .05 },
      to: { transform: 'translate(12px, -6px)', opacity: .56 } },
  ]);
  return svgDocument({
    id: 'hero', title: profile.headline, height: 334, style,
    description: `${username}. The navigator watches the ocean from the deck of a sailing ship.`,
    defs: linearGradient('hero-ink', [['0%', c.deep, .79], ['66%', c.deep, .54], ['100%', c.deep, 0]],
      { x2: '58%' }),
    layers: [
      layer('artwork', artworkImage(artwork['profile-hero'], { width: 1000, height: 334, aspect: 'xMidYMid slice' })),
      layer('sky-shade', '<rect width="1000" height="334" fill="url(#hero-ink)"/>'),
      layer('typography', [
        svgText(username, { ...serif, ...outline, x: 52, y: 139, fill: c.cream,
          'font-size': Math.min(81, 545 / (username.length * .72)), 'letter-spacing': 1.5 }),
        flourish(205, 157),
        svgText(headline, { ...serif, ...outline, x: 55, y: 199, fill: c.cream,
          'font-size': Math.min(32, 405 / (headline.length * .7)), 'letter-spacing': .8 }),
      ].join('')),
      layer('atmosphere', `
        ${motionLayer('hero-gulls', '<path d="M455 58q10-9 19 0 9-8 19-2m22 14q7-7 13-1 7-5 13 0M116 57q8-8 16 0 8-6 16-1"/>', { attrs: { opacity: .66 } })}
        ${motionLayer('hero-water', '<path d="M28 278q26-6 56-4m45 27q44-7 93-5m19-37q27-4 44 0m50 27q28-6 55-6"/>', { attrs: { opacity: .42 } })}
        ${motionLayer('hero-spray', '<path d="m264 295 2-2m9 6 2-1m12-10 2-3m7 6 2-1"/>', { attrs: { opacity: .25 } })}`
        .replaceAll('<path ', `<path fill="none" stroke="${c.cream}" stroke-width="2" stroke-linecap="round" `)),
      layer('edge', `<path d="M0 333H1000" stroke="${c.gold}" stroke-opacity=".65"/>`),
    ],
  });
}

const bountyFonts = "'Segoe UI', Arial, sans-serif";
function bountySize(text) {
  const units = [...text].reduce((sum, char) => sum + (char === ',' || char === ' ' ? .32 : .67), 0);
  return Math.min(54, Math.floor(507 / units));
}

function wantedStyle(animated) {
  return motionStyle({
    animated,
    keyframesCss: [
      keyframes('wanted-stamp', {
        '0%': { opacity: 0, transform: 'translate(23px, -25px) rotate(-11deg) scale(1.3)' },
        '33%': { opacity: .85, transform: 'translate(0px, 2px) rotate(-2deg) scale(.92)' },
        '52%': { opacity: 1, transform: 'rotate(1deg) scale(1.025)' },
        '100%': { opacity: 1, transform: 'none' },
      }),
      keyframes('wanted-impression', {
        '0%, 31%': { opacity: 0, transform: 'scale(.82)' },
        '38%': { opacity: .4 },
        '72%, 100%': { opacity: 0, transform: 'scale(1.46)' },
      }),
      keyframes('wanted-impact', {
        '0%, 31%, 63%, 100%': { opacity: 0 },
        '36%': { opacity: .54, transform: 'scale(.92)' },
        '57%': { opacity: .08, transform: 'scale(1.12)' },
      }),
    ].join('\n'),
    rulesCss: `.wanted-stamp { animation: wanted-stamp ${MOTION_TOKENS.wantedStamp} ease-out both; }
      .wanted-ink { animation: wanted-impression ${MOTION_TOKENS.wantedStamp} ease-out both; }
      .wanted-impact { animation: wanted-impact ${MOTION_TOKENS.wantedStamp} ease-out both; }`,
  });
}

export function renderWanted(profile, artwork, bounty, { animated = false } = {}) {
  const name = profile.displayName.toUpperCase();
  const value = bounty === null ? 'Pending GitHub data' : '฿ ' + formatNumber(bounty);
  const emblem = abhiix0Emblem(0, 0, 1.27, { variant: 'seal' });
  return svgDocument({
    id: 'wanted', title: `Wanted poster for ${profile.displayName}`, height: 304, style: wantedStyle(animated),
    description: `Dead or alive. ${value}. Fictional contribution-based bounty, calculated from the validated GitHub contribution total and configured multiplier.`,
    defs: paperDefinition(),
    layers: [
      layer('parchment', paperPanel(304)),
      layer('portrait', `<rect x="47" y="25" width="234" height="254" rx="2" fill="${c.ink}"/>
        ${artworkImage(artwork['profile-portrait'], { x: 50, y: 28, width: 228, height: 248, aspect: 'xMidYMin slice' })}
        <rect x="50" y="28" width="228" height="248" fill="none" stroke="${c.ink}" stroke-opacity=".6"/>`),
      layer('typography', [
        svgText('WANTED', { ...serif, ...centered, x: 570, y: 97, fill: c.ink, 'font-size': 82, 'letter-spacing': 3 }),
        svgText('DEAD OR ALIVE', { ...serif, ...centered, x: 570, y: 139, fill: c.ink, 'font-size': 32, 'letter-spacing': 3 }),
        svgText(name, { ...serif, ...centered, x: 570, y: 205, fill: c.ink,
          'font-size': Math.min(58, 520 / (name.length * .69)) }),
        svgText(value, { ...sans, ...centered, x: 570, y: 260, fill: c.ink, 'font-family': bountyFonts,
          'font-size': bounty === null ? 32 : bountySize(value), 'font-weight': 750 }),
        `<path d="M328 128h63m358 0h63" stroke="${c.wood}" stroke-width="1.5" opacity=".55"/>`,
      ].join('')),
      layer('seal', `<g transform="translate(907 143)">${animated
        ? motionLayer('wanted-ink', `<circle r="40" fill="none" stroke="${c.crimson}" stroke-width="2" stroke-dasharray="1 5"/>`, { attrs: { opacity: 0 } }) +
          motionLayer('wanted-stamp', emblem) +
          motionLayer('wanted-impact', `<path fill="none" stroke="${c.crimson}" stroke-width="2"
            stroke-linecap="round" d="m-44-22-7-4m44-24-1-7m44 27 6-5m-2 59 6 4m-51 17-1 6m-39-28-5 4"/>`,
          { attrs: { opacity: 0 } })
        : emblem}</g>`),
    ],
  });
}

export function renderFooter(artwork, { animated = false } = {}) {
  const style = atmosphereStyle(animated, [
    { name: 'sunset-reflection', duration: MOTION_TOKENS.footerAtmosphere, from: { transform: 'translateX(-7px)', opacity: .21 },
      to: { transform: 'translateX(8px)', opacity: .68 } },
    { name: 'sunset-glints', duration: MOTION_TOKENS.footerGlints, delay: '-4s', from: { transform: 'translateX(0)', opacity: .14 },
      to: { transform: 'translateX(17px)', opacity: .45 } },
  ]);
  return svgDocument({
    id: 'footer', title: 'The journey continues.', description: 'A calm golden sunset lights the ocean horizon.',
    height: 180, style,
    layers: [
      layer('artwork', artworkImage(artwork['profile-sunset'], { width: 1000, height: 180, aspect: 'xMidYMid slice' })),
      layer('reflection', `<g fill="none" stroke="${c.cream}" stroke-linecap="round">
        ${motionLayer('sunset-reflection', '<path d="M112 114q27-1 54 0m-63 12q34-4 71-1m-55 13h43" stroke-width="2"/>', { attrs: { opacity: .48 } })}
        ${motionLayer('sunset-glints', '<path d="M65 151l50-2m172-10 44 1m220 16 36 1m-233-38 41 1"/>', { attrs: { opacity: .35 } })}
      </g>`),
      layer('typography', svgText('The journey continues.', { ...serif, x: 946, y: 57,
        'text-anchor': 'end', 'font-size': 38, 'font-style': 'italic', fill: c.deep })),
    ],
  });
}
