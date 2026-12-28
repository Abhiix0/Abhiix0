import { contributionIntensity, formatNumber, formatUtcDate } from '../snapshot-view.mjs';
import { artworkImage } from './artwork.mjs';
import { clipPathDef, clippedGroup, keyframes, MOTION_TOKENS, motionLayer, motionStyle } from './motion.mjs';
import { c, heading, oceanDefinition, sans } from './nautical.mjs';
import { compassRose } from './primitives.mjs';
import { layer, linearGradient, svgAttributes, svgDocument, svgText } from './svg.mjs';

const height = 310;
const grid = { x: 84, y: 105, width: 868, stepY: 21 };
const clipId = 'voyage-ocean-clip';
const intensity = ['#203E53', '#345D72', '#467F91', '#72B8BA', '#B5DDD5'];
// Anchored to the hull. Both ends clear the clipping window, including the full wake.
const route = 'M-50 223 C65 224 151 236 254 204 S408 163 518 203 S663 230 766 182 S963 195 1110 214';
const label = { ...sans, fill: c.cream, 'font-size': 21, 'font-weight': 600 };

function calendar(view) {
  if (!view) {
    return svgText('Contribution data pending', {
      ...label, x: 514, y: 176, 'text-anchor': 'middle', 'font-size': 32,
    });
  }
  const columns = view.calendar.days.at(-1).column + 1;
  const stepX = grid.width / columns;
  const months = view.calendar.months.map(({ label: month, column }) =>
    svgText(month, { ...label, x: grid.x + column * stepX, y: 94, 'font-size': 22 })).join('');
  const weekdays = [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']].map(([row, day]) =>
    svgText(day, { ...label, x: 76, y: grid.y + row * grid.stepY + 16, 'text-anchor': 'end' })).join('');
  const days = view.calendar.days.map(({ date, count, column, row }) => {
    const attrs = svgAttributes({
      x: (grid.x + column * stepX).toFixed(3), y: grid.y + row * grid.stepY,
      width: (stepX - 2.4).toFixed(3), height: 18.3, rx: 3, fill: intensity[contributionIntensity(count)],
    });
    return `<rect ${attrs}><title>${date}: ${count}</title></rect>`;
  }).join('');
  return months + weekdays + days;
}

function legend(view) {
  const swatches = intensity.map((color, index) =>
    `<rect x="${789 + index * 21}" y="269" width="16" height="17" rx="3" fill="${color}"/>`).join('');
  const total = view ? formatNumber(view.totalContributions) + ' contributions' : 'Total unavailable';
  return svgText(total, { ...label, x: 84, y: 287, 'font-size': 25 }) +
    svgText('Less', { ...label, x: 778, y: 285, 'text-anchor': 'end' }) + swatches +
    svgText('More', { ...label, x: 901, y: 285 });
}

function voyageStyle(animated) {
  if (!animated) return '';
  return motionStyle({
    animated,
    keyframesCss: [
      keyframes('voyage-sail', { '0%': { 'offset-distance': '0%' }, '100%': { 'offset-distance': '100%' } }),
      keyframes('voyage-rock', {
        '0%, 100%': { transform: 'translateY(0px) rotate(-3deg)' },
        '50%': { transform: 'translateY(-3px) rotate(3deg)' },
      }),
      keyframes('voyage-ripple', {
        '0%': { opacity: .12, transform: 'translateX(8px) scale(.65)' },
        '29%': { opacity: .7 },
        '100%': { opacity: 0, transform: 'translateX(-27px) scale(1.32)' },
      }),
      keyframes('voyage-foam', {
        '0%, 100%': { opacity: .6, transform: 'scaleX(.92)' },
        '50%': { opacity: .98, transform: 'scaleX(1.07)' },
      }),
      keyframes('voyage-emblem', {
        '0%, 50%, 86%, 100%': { opacity: 0, transform: 'scale(.79)' },
        '62%, 68%': { opacity: .84, transform: 'scale(1)' },
      }),
      keyframes('voyage-ring', {
        '0%, 57%': { opacity: 0, transform: 'scale(.45)' },
        '65%': { opacity: .48 },
        '85%, 100%': { opacity: 0, transform: 'scale(1.68)' },
      }),
    ].join('\n'),
    rulesCss: `
      @supports (offset-path: path('M0 0L1 1')) {
        .voyage-travel { display: inline; offset-path: path('${route}'); offset-anchor: 0px 0px; offset-rotate: auto;
          animation: voyage-sail ${MOTION_TOKENS.shipVoyage} linear infinite; }
        .voyage-rest { display: none; }
      }
      .voyage-rock { animation: voyage-rock ${MOTION_TOKENS.shipRocking} ${MOTION_TOKENS.easing.gentle} infinite; }
      .voyage-wake { animation: voyage-foam ${MOTION_TOKENS.shipWake} ease-in-out infinite; }
      .voyage-ripple { animation: voyage-ripple ${MOTION_TOKENS.shipWake} linear infinite; }
      .voyage-ripple + .voyage-ripple { animation-delay: -1.5s; }
      .voyage-emblem { animation: voyage-emblem ${MOTION_TOKENS.shipVoyage} ease-in-out infinite; }
      .voyage-ring { animation: voyage-ring ${MOTION_TOKENS.shipVoyage} ease-out infinite; }`,
    reducedRulesCss: '.voyage-travel, .voyage-reveal { display: none; }',
  });
}

function voyage(animated) {
  const ship = '<use href="#voyage-ship-art"/>';
  const rest = `<g class="voyage-rest" transform="translate(330 220)">${ship}
    <path d="M-27 4q-21 8-46 7m58-3q-31 12-74 10" stroke="${c.turquoise}" opacity=".6"
      stroke-width="2" stroke-linecap="round" fill="none"/></g>`;
  if (!animated) return rest;
  const wake = `<path d="M-24 4C-45 9-57 7-76 14s-48-1-70 9m123-16c-23 8-40 18-71 15s-38 5-62 7
    M-26 3q-18 0-34 9m-22 9q-13 4-27 3" stroke="url(#wake-foam)" stroke-width="2.6"
    stroke-linecap="round" fill="none"/>`;
  const ripple = x => motionLayer('voyage-ripple', `<ellipse cx="${x}" cy="14" rx="12" ry="3.5"
    stroke="${c.turquoise}" stroke-width="1.8" fill="none"/>`, { attrs: { opacity: 0 } });
  return rest + `<g aria-hidden="true" class="voyage-travel" data-motion="voyage-travel" display="none">
    ${motionLayer('voyage-wake', wake)}${ripple(-38)}${ripple(-62)}
    ${motionLayer('voyage-rock', ship)}
  </g>
  <g class="voyage-reveal" transform="translate(641 191)" aria-hidden="true">
    ${motionLayer('voyage-ring', `<ellipse rx="39" ry="22" fill="none" stroke="${c.turquoise}" stroke-width="1.6"/>`, { attrs: { opacity: 0 } })}
    ${motionLayer('voyage-emblem', compassRose(0, 0, 1.12), { attrs: { opacity: 0 } })}
  </g>`;
}

export function renderContributionLog(artwork, view, { animated = false } = {}) {
  // The square derivative is cropped to the visible ship and shared by both poses.
  const ship = artworkImage(artwork['profile-ship'], { x: -35, y: -67, width: 76, height: 76 });
  return svgDocument({
    id: 'contribution-log', title: 'The Grand Voyage', height, style: voyageStyle(animated),
    description: view
      ? `${formatNumber(view.totalContributions)} contributions from ${formatUtcDate(view.period.startDate)} through ${formatUtcDate(view.period.endDate)} UTC. Sunday-first GitHub contribution calendar with a miniature ship and a five-level intensity legend.`
      : 'GitHub contribution data is pending. The navigator’s ship waits on the contribution ocean.',
    defs: oceanDefinition('voyage-sea') +
      clipPathDef(clipId, '<rect x="84" y="105" width="868" height="147" rx="4"/>') +
      `<g id="voyage-ship-art">${ship}</g>` +
      (animated ? linearGradient('wake-foam', [['0%', c.turquoise, 0], ['44%', c.turquoise, .48], ['100%', c.cream, .95]]) : ''),
    layers: [
      layer('water', `<rect width="1000" height="${height}" fill="url(#voyage-sea)"/>
        <rect x="13" y="10" width="974" height="290" rx="30" fill="none" stroke="${c.turquoise}" stroke-opacity=".7" stroke-width="2"/>
        <path d="M30 43q18-24 62-22t111-3m581 270q63-12 121-5t64-21"
          fill="none" stroke="${c.turquoise}" opacity=".45" stroke-width="1.5"/>
        <rect x="84" y="104" width="868" height="148" rx="5" fill="${c.deep}" opacity=".75"/>`),
      layer('heading', heading('THE GRAND VOYAGE', 500, 57) + compassRose(218, 43, .62) + compassRose(782, 43, .62)),
      layer('calendar', calendar(view)),
      layer('voyage', clippedGroup(clipId, voyage(animated))),
      layer('legend', legend(view)),
    ],
  });
}
