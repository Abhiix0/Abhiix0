import { contributionIntensity, formatNumber, formatUtcDate } from '../snapshot-view.mjs';
import { artworkImage } from './artwork.mjs';
import { frameRopes, logHeading, logPaper } from './log-style.mjs';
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

export function renderContributionLog(artwork, view) {
  return svgDocument({
    id: 'contribution-log',
    title: 'Contribution Log',
    description: view
      ? `${formatNumber(view.totalContributions)} GitHub contributions, ${periodText(view.period)}. The Sunday-first UTC calendar uses crimson levels for 0, 1 to 3, 4 to 7, 8 to 11, and 12 or more contributions.`
      : 'The GitHub contribution calendar, total and reporting period are pending. The navigator’s ship sails below the log.',
    height,
    defs: ropeDefinition + inkDefinition + gridBackground() + linearGradient('voyage-blend', [
      ['0%', c.deep, 1], ['100%', c.deep, 0],
    ], { x2: '0%', y2: '100%' }),
    layers: [
      layer('ocean', `<rect width="1000" height="${height}" fill="${c.deep}"/>
        ${artworkImage(artwork.ocean, { y: 412, width: CANVAS_WIDTH, height: CANVAS_WIDTH / 3 })}
        <rect y="411" width="1000" height="143" fill="url(#voyage-blend)"/>`),
      layer('paper', logPaper(artwork.parchment, 85, 455)),
      layer('calendar', calendar(view)),
      layer('legend', legend()),
      layer('reporting', reporting(view)),
      layer('route', navigationPath('M137 689C279 633 449 699 668 681') + compassRose(154, 606, 1.21)),
      layer('ship', sailingShip(artwork.ship, view ? 650 : 621, view ? 497 : 489, 320, 213)),
      layer('framing', frameRopes(height) + logHeading('Contribution Log', 31)),
    ],
  });
}
