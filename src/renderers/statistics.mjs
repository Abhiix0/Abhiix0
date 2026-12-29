import { formatNumber, roundedLanguageShares } from '../snapshot-view.mjs';
import { card, centered, ink, sans } from './inventor.mjs';
import { escapeXml, layer, svgDocument, svgText } from './svg.mjs';

const metrics = [
  ['totalContributions', 'Contributions', 'Annual contributions'],
  ['activeDays', 'Active days', 'Active UTC contribution days'],
  ['longestStreak', 'Longest streak', 'Longest streak in days'],
  ['repositoryCount', 'Repositories', 'Original public repositories'],
  ['stars', 'Stars', 'Repository stars'],
];
const colors = ['#49a9dc','#82aefa','#fd9a56','#da7050','#a58cda','#a7b0bb'];
const shareLabel = tenths => (tenths / 10).toFixed(1).replace(/\.0$/, '') + '%';

export function statisticsDescription(view) {
  if (!view) return 'GitHub statistics and language bytes unavailable.';
  const shares = roundedLanguageShares(view.languages);
  return metrics.map(([key,,label]) => label + ': ' + formatNumber(view[key])).join('. ') + '. ' +
    (shares.length ? 'Language distribution by repository bytes: ' +
      view.languages.map(({ name }, i) => name + ' ' + shareLabel(shares[i])).join(', ') + '.'
      : 'No repository language bytes detected.');
}

function languageStrip(view) {
  const x = 43, y = 103, width = 914;
  if (!view?.languages.length) return svgText(view ? 'No repository language bytes detected' : 'Language data unavailable',
    { ...sans, ...centered, x: 500, y: 145, fill: ink.ivory, 'font-size': 24 });
  let position = 0;
  const shares = roundedLanguageShares(view.languages);
  const segments = view.languages.map(({ name, fraction }, index) => {
    const left = x + position * width;
    position += fraction;
    const right = index === view.languages.length - 1 ? x + width : x + position * width;
    return `<rect data-language="${escapeXml(name)}" x="${left.toFixed(3)}" y="${y}" width="${(right - left).toFixed(3)}" height="18" fill="${colors[index]}"/>`;
  }).join('');
  const legend = view.languages.map(({ name }, i) => {
    const short = ({ 'Jupyter Notebook': 'Jupyter', 'Other languages': 'Other' })[name] ?? name;
    const cell = width / view.languages.length;
    const cx = x + cell * (i + .5);
    return svgText((short.length > 12 ? short.slice(0, 11) + '…' : short) + ' ' + shareLabel(shares[i]),
      { ...sans, ...centered, x: cx, y: 147, fill: colors[i], 'font-size': 19 });
  }).join('');
  return `<clipPath id="language-bar"><rect x="${x}" y="${y}" width="${width}" height="18" rx="9"/></clipPath>
    <g clip-path="url(#language-bar)">${segments}</g>${legend}`;
}

export function renderStatistics(view) {
  const height = 179;
  return svgDocument({
    id: 'statistics', title: 'GitHub statistics', description: statisticsDescription(view), height,
    layers: [
      layer('background', card(height, ink.slate)),
      layer('metrics', metrics.map(([key, short], index) => {
        const x = 100 + 200 * index;
        const value = view ? formatNumber(view[key]) : 'Unavailable';
        return (index ? `<path d="M${index * 200} 26v49" stroke="#768393" stroke-opacity=".58"/>` : '') +
          svgText(value, { ...sans, ...centered, x, y: 55, fill: ink.cyan,
            'font-weight': 780, 'font-size': Math.min(51, 163 / (value.length * .6)) }) +
          svgText(short, { ...sans, ...centered, x, y: 81, fill: ink.ivory, 'font-size': 23 });
      }).join('')),
      layer('languages', languageStrip(view)),
    ],
  });
}
