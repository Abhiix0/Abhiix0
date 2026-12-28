import { contributionIntensity, formatNumber, formatUtcDate } from '../snapshot-view.mjs';
import { artworkImage } from './artwork.mjs';
import { frameRopes, logHeading, logPaper } from './log-style.mjs';
import { clipPathDef, clippedGroup, keyframes, MOTION_TOKENS, motionLayer, motionStyle, pivotLayer } from './motion.mjs';
import { compassRose, inkDefinition, navigationPath, ropeDefinition, sailingShip } from './primitives.mjs';
import { layer, linearGradient, svgAttributes, svgDocument, svgPattern, svgText } from './svg.mjs';
import { CANVAS_WIDTH, THEME } from './theme.mjs';

const { colors: c, fonts } = THEME;
const height = 749;
const grid = { x: 132, y: 172, stepX: 14.9, stepY: 28, columns: 53 };
const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const intensity = ['#F2DAB0', '#D89C84', '#B9574D', '#96342F', '#681E24'];
const body = { 'font-family': fonts.body, 'font-weight': 700, fill: c.ink };
const periodText = (period) => formatUtcDate(period.startDate) + ' – ' + formatUtcDate(period.endDate);

function gridBackground() {
  return svgPattern('calendar-guides', grid.stepX, grid.stepY, `
    <path d="M.5 0v${grid.stepY}M0 .5h${grid.stepX}" stroke="${c.wood}" stroke-opacity=".25" stroke-width="1" stroke-dasharray="2 3"/>
  `, `translate(${grid.x} ${grid.y})`);
}

function calendar(view) {
  const weekdays = weekdayNames.map((name, row) => svgText(name, {
    ...body, x: 114, y: grid.y + row * grid.stepY + 21,
    'text-anchor': 'end', 'font-size': 22,
  })).join('');
  const area = `<rect x="${grid.x}" y="${grid.y}" width="${grid.stepX * grid.columns}" height="${grid.stepY * 7}" rx="3"`;

  if (!view) {
    return weekdays + `${area} fill="url(#calendar-guides)" stroke="${c.wood}" stroke-opacity=".44"/>
      <rect x="245" y="219" width="510" height="99" rx="8" fill="${c.cream}" stroke="${c.wood}" stroke-width="1.5"/>
      ${svgText('Contribution data pending', {
        x: 500, y: 258, fill: c.seal, 'text-anchor': 'middle',
        'font-family': fonts.heading, 'font-size': 35, 'font-weight': 800,
      })}
      ${svgText('Awaiting the first GitHub snapshot.', {
        ...body, x: 500, y: 291, 'text-anchor': 'middle', 'font-size': 25,
      })}`;
  }

  const monthLabels = view.calendar.months.map(({ label, column }) => svgText(label, {
    ...body, x: grid.x + column * grid.stepX, y: 158, 'font-size': 22,
  })).join('');
  const days = view.calendar.days.map(({ date, count, column, row }) => {
    const attributes = {
      x: (grid.x + column * grid.stepX + 1).toFixed(2),
      y: grid.y + row * grid.stepY + 3,
      width: 12.9, height: 21, rx: 2, fill: intensity[contributionIntensity(count)],
      stroke: c.wood, 'stroke-opacity': .33,
    };
    return `<rect ${svgAttributes(attributes)}><title>${date}: ${count}</title></rect>`;
  }).join('');
  return weekdays + monthLabels + `${area} fill="none" stroke="${c.wood}" stroke-opacity=".44"/>` + days;
}

function legend() {
  const swatches = intensity.map((color, index) =>
    `<rect x="${667 + index * 23}" y="393" width="17" height="18" rx="2" fill="${color}" stroke="${c.wood}" stroke-opacity=".65"/>`
  ).join('');
  return [
    svgText('UTC calendar', { ...body, x: 82, y: 410, 'font-size': 24 }),
    svgText('Less', { ...body, x: 650, y: 410, 'text-anchor': 'end', 'font-size': 22 }),
    swatches,
    svgText('More', { ...body, x: 787, y: 410, 'font-size': 22 }),
  ].join('');
}

function reporting(view) {
  const total = view ? formatNumber(view.totalContributions) : 'Unavailable';
  return `<path d="M82 432h836" stroke="${c.wood}" stroke-opacity=".5"/>
    ${svgText('Total contributions', { ...body, x: 82, y: 466, 'font-size': 25 })}
    ${svgText('Reporting period', { ...body, x: 443, y: 466, 'font-size': 25 })}
    ${svgText(total, {
      x: 82, y: 502, 'font-family': fonts.heading, fill: c.seal, 'font-size': view ? Math.min(32, 390 / total.length) : 32, 'font-weight': 800,
    })}
    ${svgText(view ? periodText(view.period) : 'Unavailable', {
      ...body, x: 443, y: 501, fill: c.seal, 'font-size': 28,
    })}`;
}

function shipWakeMarkup(shipX, shipY) {
  const wakeY = shipY + 184;
  const sternX = shipX + 94;
  return `<g aria-hidden="true">
    <path d="M${sternX} ${wakeY}c-26 3-52 1-82 7-16 3-31 2-46 0" fill="none" stroke="${c.cream}" stroke-width="2.4" stroke-linecap="round" opacity=".68"/>
    <path d="M${sternX - 10} ${wakeY + 7}c-24 4-48 2-74 6" fill="none" stroke="${c.turquoise}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <circle cx="${sternX - 62}" cy="${wakeY - 3}" r="2.1" fill="${c.cream}" opacity=".62"/>
    <circle cx="${sternX - 94}" cy="${wakeY + 5}" r="1.7" fill="${c.turquoise}" opacity=".55"/>
    <circle cx="${sternX - 118}" cy="${wakeY + 1}" r="1.4" fill="${c.cream}" opacity=".45"/>
  </g>`;
}

function oceanGlintsMarkup() {
  return `<g aria-hidden="true">
    <path d="M88 648c44-5 84 4 128-2M390 662c52 5 96-5 148 2M760 651c48-4 88 5 134-1" fill="none" stroke="${c.turquoise}" stroke-width="1.6" stroke-linecap="round" opacity=".32"/>
    <path d="M210 704c56 4 102-4 156 1M565 712c49-4 94 4 142-1" fill="none" stroke="${c.cream}" stroke-width="1.4" stroke-linecap="round" opacity=".26"/>
  </g>`;
}

function voyageStyle(animated) {
  if (!animated) return '';
  const kf = [
    keyframes('voyage-travel', {
      '0%': { transform: 'translateX(0px)' },
      '26.31%': { transform: 'translateX(350px)' },
      '26.32%': { transform: 'translateX(-980px)' },
      '100%': { transform: 'translateX(0px)' },
    }),
    keyframes('voyage-bob', {
      '0%, 100%': { transform: 'translateY(0px)' },
      '25%': { transform: 'translateY(-4px)' },
      '75%': { transform: 'translateY(3px)' },
    }),
    keyframes('voyage-rock', {
      '0%, 100%': { transform: 'rotate(0deg)' },
      '30%': { transform: 'rotate(-1.5deg)' },
      '70%': { transform: 'rotate(1.3deg)' },
    }),
    keyframes('voyage-wake', {
      '0%, 100%': { opacity: '.45', transform: 'translateX(0px) scaleX(0.96)' },
      '50%': { opacity: '.85', transform: 'translateX(-8px) scaleX(1.06)' },
    }),
    keyframes('voyage-glint', {
      '0%, 100%': { opacity: '.22', transform: 'translateX(0px)' },
      '50%': { opacity: '.52', transform: 'translateX(12px)' },
    }),
  ].join('\n');

  const rules = `
    .voyage-travel { animation: voyage-travel ${MOTION_TOKENS.shipVoyage} ${MOTION_TOKENS.easing.linear} infinite; }
    .voyage-bob { animation: voyage-bob 3.8s ${MOTION_TOKENS.easing.gentle} infinite; }
    .voyage-rock { animation: voyage-rock ${MOTION_TOKENS.shipRocking} ${MOTION_TOKENS.easing.gentle} infinite; }
    .voyage-wake { animation: voyage-wake ${MOTION_TOKENS.shipWake} ${MOTION_TOKENS.easing.gentle} infinite; }
    .voyage-glint { animation: voyage-glint 9s ${MOTION_TOKENS.easing.gentle} infinite; }
  `;
  const reduced = `
    .voyage-travel, .voyage-bob, .voyage-rock, .voyage-glint { transform: none !important; opacity: 1 !important; }
    .voyage-wake { opacity: 0.6 !important; transform: none !important; }
  `;
  return motionStyle({ animated: true, keyframesCss: kf, rulesCss: rules, reducedRulesCss: reduced });
}

export function renderContributionLog(artwork, view, { animated = false } = {}) {
  const shipX = view ? 650 : 621;
  const shipY = view ? 497 : 489;
  const shipW = 320;
  const shipH = 213;
  const shipArtwork = sailingShip(artwork.ship, shipX, shipY, shipW, shipH);

  const shipContent = animated
    ? clippedGroup('voyage-ocean-clip', motionLayer('voyage-travel', [
        motionLayer('voyage-wake', shipWakeMarkup(shipX, shipY), { origin: `${shipX + 94}px ${shipY + 184}px` }),
        motionLayer('voyage-bob', pivotLayer('voyage-rock', shipX + 165, shipY + 158, shipArtwork)),
      ].join('')))
    : shipArtwork;

  const glints = animated ? motionLayer('voyage-glint', oceanGlintsMarkup()) : '';

  return svgDocument({
    id: 'contribution-log',
    title: 'Contribution Log',
    description: view
      ? `${formatNumber(view.totalContributions)} GitHub contributions, ${periodText(view.period)}. The Sunday-first UTC calendar uses crimson levels for 0, 1 to 3, 4 to 7, 8 to 11, and 12 or more contributions.`
      : 'The GitHub contribution calendar, total and reporting period are pending. The navigator’s ship sails below the log.',
    height,
    style: voyageStyle(animated),
    defs: ropeDefinition + inkDefinition + gridBackground() +
      clipPathDef('voyage-ocean-clip', '<rect x="18" y="490" width="964" height="250"/>') +
      linearGradient('voyage-blend', [
        ['0%', c.deep, 1], ['100%', c.deep, 0],
      ], { x2: '0%', y2: '100%' }),
    layers: [
      layer('ocean', `<rect width="1000" height="${height}" fill="${c.deep}"/>
        ${artworkImage(artwork.ocean, { y: 412, width: CANVAS_WIDTH, height: CANVAS_WIDTH / 3 })}
        <rect y="411" width="1000" height="143" fill="url(#voyage-blend)"/>${glints}`),
      layer('paper', logPaper(artwork.parchment, 85, 455)),
      layer('calendar', calendar(view)),
      layer('legend', legend()),
      layer('reporting', reporting(view)),
      layer('route', navigationPath('M137 689C279 633 449 699 668 681') + compassRose(154, 606, 1.21)),
      layer('ship', shipContent),
      layer('framing', frameRopes(height) + logHeading('Contribution Log', 31)),
    ],
  });
}
