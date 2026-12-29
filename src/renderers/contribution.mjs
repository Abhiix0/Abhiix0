import { contributionIntensity, formatNumber, formatUtcDate } from '../snapshot-view.mjs';
import { artworkImage } from './artwork.mjs';
import { card, centered, ink, sans, serif } from './inventor.mjs';
import { clipPathDef, clippedGroup, motionStyle, MOTION_TOKENS } from './motion.mjs';
import { compassRose } from './primitives.mjs';
import { layer, linearGradient, svgAttributes, svgDocument, svgText } from './svg.mjs';

const height = 342;
const grid = { x: 26, y: 115, width: 948, stepY: 24 };
const clipId = 'voyage-ocean-clip';
const intensity = ['#154550','#22656b','#237f83','#34acac','#75e4d5'];
const route = 'M-135 260 C10 260 123 279 240 253 S405 235 520 259 S670 278 790 248 S1010 240 1200 259';
const label = { ...serif, fill: ink.ivory, 'font-size': 20 };

export function voyageDescription(view) {
  return view ? `The Grand Voyage. ${formatNumber(view.totalContributions)} contributions from ${formatUtcDate(view.period.startDate)} through ${formatUtcDate(view.period.endDate)} UTC.`
    : 'The Grand Voyage. GitHub contribution data is pending.';
}

function calendar(view) {
  if (!view) return svgText('Contribution data pending', {
    ...label, ...centered, x: 500, y: 197, 'font-size': 30,
  });
  const columns = view.calendar.days.at(-1).column + 1;
  const stepX = grid.width / columns;
  const months = view.calendar.months.map(({ label: month, column }) =>
    svgText(month, { ...label, x: Math.min(945, grid.x + column * stepX + 4), y: 96 })).join('');
  const days = view.calendar.days.map(({ date, count, column, row }) =>
    `<rect ${svgAttributes({
      x: (grid.x + column * stepX).toFixed(3), y: grid.y + row * grid.stepY,
      width: (stepX - 3.1).toFixed(3), height: 18, rx: 3.5, fill: intensity[contributionIntensity(count)],
    })}><title>${date}: ${count}</title></rect>`).join('');
  return months + days;
}

function voyageStyle(animated) {
  return motionStyle({
    animated,
    keyframesCss: `
      @keyframes ship-route {from{offset-distance:0%}to{offset-distance:100%}}
      @keyframes ship-rock {0%,100%{transform:translateY(1px) rotate(-1.7deg)}50%{transform:translateY(-2px) rotate(1.5deg)}}
      @keyframes flag-sail {0%,100%{transform:rotate(-5deg) skewX(3deg)}50%{transform:rotate(4deg) skewX(-6deg)}}
      @keyframes voyage-wake {0%,100%{opacity:.65;transform:scaleX(.94)}50%{opacity:.98;transform:scaleX(1.06)}}
      @keyframes wake-ripple {0%{opacity:0;transform:translateX(10px) scale(.74)}25%{opacity:.72}100%{opacity:0;transform:translateX(-23px) scale(1.27)}}
      @keyframes compass-turn {0%,100%{transform:rotate(-20deg)}52%{transform:rotate(23deg)}}
      @keyframes water-current {0%,100%{transform:translateX(-7px);opacity:.22}50%{transform:translateX(7px);opacity:.48}}
      @keyframes voyage-discovery {0%,55%,78%,100%{opacity:0;transform:scale(.74)}63%,68%{opacity:.62;transform:scale(1)}}
    `,
    rulesCss: `
      .water-current{animation:water-current 8s ease-in-out infinite;}
      .compass-needle{animation:compass-turn ${MOTION_TOKENS.shipVoyage} ease-in-out infinite;}
      @supports (offset-path: path('M0 0L1 1')) {
        .voyage-travel{display:inline;offset-path:path('${route}');offset-anchor:0px 0px;offset-rotate:auto;animation:ship-route ${MOTION_TOKENS.shipVoyage} linear infinite;}
        .voyage-rest{display:none;}
        .voyage-rock{animation:ship-rock ${MOTION_TOKENS.shipRocking} ease-in-out infinite;}
        .voyage-flag{animation:flag-sail ${MOTION_TOKENS.flagFlutter} ease-in-out infinite;}
        .voyage-wake{animation:voyage-wake ${MOTION_TOKENS.shipWake} ease-in-out infinite;}
        .wake-ripple{animation:wake-ripple ${MOTION_TOKENS.shipWake} linear infinite;}
        .wake-ripple+.wake-ripple{animation-delay:-1.35s;}
        .voyage-discovery{animation:voyage-discovery ${MOTION_TOKENS.shipVoyage} ease-in-out infinite;}
      }`,
  });
}

function shipLayer(animated) {
  const ship = '<use href="#voyage-ship-art"/>';
  const wake = '<path d="M-178 19q22-7 44-3t43-4q22-12 53-11M-147 26q35 1 64-10t53-14M-86 5q22-7 43-6" fill="none" stroke="url(#wake-foam)" stroke-width="3" stroke-linecap="round"/>';
  const ripples = '<g class="wake-ripple" opacity="0"><ellipse cx="-75" cy="11" rx="15" ry="3.2" fill="none" stroke="#9fdfda" stroke-width="1.4"/></g><g class="wake-ripple" opacity="0"><ellipse cx="-95" cy="17" rx="11" ry="2.7" fill="none" stroke="#9fdfda" stroke-width="1.2"/></g>';
  const rest = `<g class="voyage-rest" transform="translate(482 250)">${wake}${ship}</g>`;
  if (!animated) return rest;
  return rest + `<g class="voyage-travel" data-motion="voyage-travel" display="none" aria-hidden="true">
    <g class="voyage-wake">${wake}</g>${ripples}
    <g class="voyage-rock">${ship}</g>
  </g><g transform="translate(693 238)" aria-hidden="true">
    <g class="voyage-discovery" opacity="0"><ellipse rx="47" ry="27" fill="none" stroke="${ink.foam}" stroke-width="1.1"/>
      ${compassRose(0, 0, .85)}</g>
  </g>`;
}

export function renderContributionLog(artwork, view, { animated = false } = {}) {
  const ship = artworkImage(artwork['voyage-ship'], { x: -75, y: -129, width: 152, height: 135 });
  const flag = artworkImage(artwork['ship-flag'], { x: -1, y: -5, width: 62, height: 15.5 });
  const needle = `<g transform="translate(928 46)"><g class="compass-needle"><path d="M0-21 4 0 0 18-4 0Z" fill="${ink.brass}"/><path d="M0-21 4 0 0 2Z" fill="${ink.foam}"/></g></g>`;
  return svgDocument({
    id: 'contribution-log', title: 'The Grand Voyage', description: voyageDescription(view), height,
    style: voyageStyle(animated),
    defs: linearGradient('ocean', [['0%', ink.oceanBlue], ['100%', ink.ocean]], { x2: '0%', y2: '100%' }) +
      linearGradient('wake-foam', [['0%', ink.cyan, 0], ['51%', ink.cyan, .44], ['100%', ink.foam, .96]]) +
      clipPathDef(clipId, '<rect x="1" y="104" width="998" height="204" rx="13"/>') +
      `<g id="voyage-ship-art">${ship}<g transform="translate(-7 -126)"><g class="voyage-flag">${flag}</g></g></g>`,
    layers: [
      layer('water', card(height, 'url(#ocean)')),
      layer('heading', svgText('THE GRAND VOYAGE', {
        ...serif, ...centered, x: 500, y: 49, 'font-size': 36, 'font-style': 'italic', 'letter-spacing': 5, fill: ink.ivory,
      }) + `<path d="M172 39h71m514 0h74" stroke="${ink.brass}"/><path d="M353 65q108-26 269-14l-40 4q-118 2-226 15Z" fill="${ink.vermilion}"/>` +
        compassRose(928, 46, 1.04) + needle),
      layer('calendar', calendar(view)),
      layer('voyage', clippedGroup(clipId, '<path class="water-current" d="M52 289q56-10 110-3t101-3m437 4q67-9 129-2t102-5" stroke="#45C9D0" stroke-width="1.5" opacity=".28" fill="none"/>' + shipLayer(animated && !!view))),
      layer('legend', svgText(view ? formatNumber(view.totalContributions) + ' contributions' : 'Total unavailable',
        { ...sans, x: 27, y: 311, fill: ink.foam, 'font-size': 19 })),
    ],
  });
}
