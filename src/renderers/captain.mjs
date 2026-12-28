import { formatNumber, formatUtcDate, roundedLanguageShares } from '../snapshot-view.mjs';
import { frameRopes, logHeading, logPaper } from './log-style.mjs';
import { clipPathDef, clippedGroup, keyframes, MOTION_TOKENS, motionStyle, pivotLayer } from './motion.mjs';
import { compassRose, inkDefinition, ropeDefinition } from './primitives.mjs';
import { escapeXml, layer, svgDocument, svgPattern, svgText } from './svg.mjs';
import { THEME } from './theme.mjs';

const { colors: c, fonts } = THEME;
const height = 719;
const bar = { x: 83, y: 453, width: 834, height: 31 };
const byteColors = ['#8D322F', '#21678E', '#2D726D', '#AC7028', '#655477', '#684B38'];
const metrics = [
  { key: 'totalContributions', label: 'Annual contributions', x: 205, y: 153 },
  { key: 'activeDays', label: 'Active contribution days', x: 500, y: 153 },
  { key: 'longestStreak', label: 'Longest streak', x: 795, y: 153 },
  { key: 'repositoryCount', label: 'Original public repositories', x: 291, y: 270 },
  { key: 'stars', label: 'Repository stars', x: 709, y: 270 },
];
const body = { 'font-family': fonts.body, fill: c.ink };
const centered = { 'text-anchor': 'middle' };

function metricLedger(view) {
  const labels = metrics.map(({ key, label, x, y }) => {
    const value = view ? formatNumber(view[key]) : 'Unavailable';
    return svgText(label, {
      ...body, ...centered, x, y, 'font-size': 25, 'font-weight': 700,
    }) + svgText(value, {
      ...centered, x, y: y + 53, fill: c.seal, 'font-family': fonts.heading,
      'font-size': view ? Math.min(53, (y === 270 ? 500 : 420) / value.length) : 36, 'font-weight': 800,
    });
  }).join('');

  return `<path d="M83 114H917M83 230H917M83 347H917M352.5 121v103M647.5 121v103M500 238v103"
    fill="none" stroke="${c.wood}" stroke-width="1.4" stroke-opacity=".48"/>` + labels;
}

function percent(tenths) {
  return (tenths / 10).toFixed(1).replace(/\.0$/, '') + '%';
}

function languageLedger(view, shares, animated) {
  const heading = svgText('Language distribution', {
    ...centered, x: 500, y: 391, fill: c.seal,
    'font-family': fonts.heading, 'font-size': 41, 'font-weight': 800,
  }) + svgText('Share of repository language bytes', {
    ...body, ...centered, x: 500, y: 429, 'font-size': 26, 'font-weight': 650,
  });

  if (!view?.languages.length) {
    const status = view ? 'No repository language bytes detected' : 'Language data unavailable';
    return heading + `<rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="${bar.height}" rx="5"
      fill="url(#empty-language-bar)" stroke="${c.wood}" stroke-opacity=".8"/>
      ${svgText(status, {
        ...body, ...centered, x: 500, y: 541, 'font-size': 31, 'font-weight': 750,
      })}
      <path d="M83 574H917M83 616H917M83 658H917" stroke="${c.wood}" stroke-opacity=".25" stroke-dasharray="3 6"/>`;
  }

  let start = 0;
  const barSegments = view.languages.map(({ name, fraction, color }, index) => {
    const left = bar.x + start * bar.width;
    start += fraction;
    const right = index === view.languages.length - 1 ? bar.x + bar.width : bar.x + start * bar.width;
    return `<rect data-language="${escapeXml(name)}" x="${left.toFixed(3)}" y="${bar.y}" width="${(right - left).toFixed(3)}"
      height="${bar.height}" fill="${color ?? byteColors[index]}"/>`;
  }).join('');
  const barMarkup = animated
    ? clippedGroup('language-bar-clip', pivotLayer('captain-bar-reveal', bar.x, bar.y, barSegments))
    : barSegments;
  const legend = view.languages.map(({ name, color }, index) => {
    const x = index % 2 === 0 ? 87 : 519;
    const y = 539 + Math.floor(index / 2) * 51;
    const label = [...name];
    const display = label.length > 22 ? label.slice(0, 21).join('') + '…' : name;
    const units = [...display].reduce((sum, glyph) => sum + (/[MW\p{Script=Han}]/u.test(glyph) ? 1 : .7), 0);
    return `<circle cx="${x + 10}" cy="${y - 8}" r="9" fill="${color ?? byteColors[index]}" stroke="${c.ink}" stroke-width="1"/>
      ${svgText(display, { ...body, x: x + 32, y, 'font-size': Math.min(28, 256 / units), 'font-weight': 650 })}
      ${svgText(percent(shares[index]), {
        ...body, x: x + 383, y, 'font-size': 26, 'font-weight': 750, 'text-anchor': 'end',
      })}`;
  }).join('');

  return heading + `<path d="M83 507H917" stroke="${c.wood}" stroke-opacity=".34"/>
    ${barMarkup}${legend}`;
}

function captainStyle(animated) {
  if (!animated) return '';
  const kf = keyframes('captain-bar-reveal', {
    '0%': { transform: 'scaleX(0.02)' },
    '100%': { transform: 'scaleX(1)' },
  });
  const rules = `
    .captain-bar-reveal { animation: captain-bar-reveal ${MOTION_TOKENS.languageReveal} ${MOTION_TOKENS.easing.reveal} 1 forwards; }
  `;
  const reduced = `
    .captain-bar-reveal { transform: none !important; }
  `;
  return motionStyle({ animated: true, keyframesCss: kf, rulesCss: rules, reducedRulesCss: reduced });
}

export function renderCaptainLog(artwork, view, { animated = false } = {}) {
  const shares = view ? roundedLanguageShares(view.languages) : [];
  const refreshed = view?.fetchedAt ? 'Refreshed ' + formatUtcDate(view.fetchedAt.slice(0, 10)) + ' UTC' : null;
  const description = view
    ? metrics.map(({ key, label }) => label + ': ' + formatNumber(view[key])).join('. ') +
      (view.languages.length > 0
        ? '. Repository language bytes: ' + view.languages.map(({ name }, index) => name + ' ' + percent(shares[index])).join(', ') + '.'
        : '. No repository language bytes detected.')
    : 'Annual contributions, active contribution days, longest streak, original public repositories, repository stars and language distribution are unavailable until GitHub data is integrated.';

  return svgDocument({
    id: 'captains-log',
    title: "Captain's Log",
    description: refreshed ? description + ' ' + refreshed + '.' : description,
    height,
    style: captainStyle(animated && Boolean(view?.languages.length)),
    defs: ropeDefinition + inkDefinition +
      clipPathDef('language-bar-clip', `<rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="${bar.height}" rx="4"/>`) +
      svgPattern('empty-language-bar', 12, 12, `
      <path d="M0 0H12V12H0Z" fill="${c.parchment}"/>
      <path d="M-2 2 2-2M0 12 12 0m-2 14 4-4" stroke="${c.wood}" stroke-opacity=".29" stroke-width="2"/>
    `),
    layers: [
      layer('frame', `<rect width="1000" height="${height}" fill="${c.deep}"/>${frameRopes(height)}`),
      layer('paper', logPaper(artwork.parchment, 88, 604)),
      layer('metrics', metricLedger(view)),
      layer('language-distribution', languageLedger(view, shares, animated)),
      layer('heading', logHeading("Captain's Log", 31) + (refreshed
        ? compassRose(138, 661, .48) + svgText(refreshed, {
          ...body, ...centered, x: 500, y: 666, 'font-size': 24, 'font-weight': 700,
        })
        : compassRose(500, 672, .62))),
    ],
  });
}
