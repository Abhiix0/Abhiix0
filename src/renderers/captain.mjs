import { formatNumber, roundedLanguageShares } from '../snapshot-view.mjs';
import { clipPathDef, clippedGroup, keyframes, MOTION_TOKENS, motionStyle, pivotLayer } from './motion.mjs';
import { c, centered, flourish, heading, paperDefinition, paperPanel, sans, serif } from './nautical.mjs';
import { escapeXml, layer, svgDocument, svgText } from './svg.mjs';

const height = 421;
const bar = { x: 50, y: 292, width: 900, height: 24 };
const byteColors = ['#295C77', '#448B90', '#796D91', '#A37737', '#678250', '#9D6D62'];
const metrics = [
  { key: 'totalContributions', label: 'Annual contributions', x: 180, y: 79 },
  { key: 'activeDays', label: 'Active contribution days', x: 500, y: 79 },
  { key: 'longestStreak', label: 'Longest streak', x: 820, y: 79 },
  { key: 'repositoryCount', label: 'Original public repositories', x: 272, y: 166 },
  { key: 'stars', label: 'Repository stars', x: 728, y: 166 },
];
const body = { ...sans, fill: c.navy, 'font-weight': 650 };

function metricLedger(view) {
  return `<path d="M50 155H950M50 242H950M341 76v68m318-68v68M500 167v64"
    fill="none" stroke="${c.wood}" stroke-opacity=".35"/>` +
    metrics.map(({ key, label, x, y }) => {
      const value = view ? formatNumber(view[key]) : 'Unavailable';
      return svgText(value, { ...serif, ...centered, x, y: y + 36, fill: c.navy,
        'font-size': view ? Math.min(48, 450 / value.length) : 34 }) +
        svgText(label, { ...body, ...centered, x, y: y + 66, 'font-size': 25 });
    }).join('');
}

export function captainDescription(view) {
  if (!view) {
    return 'Annual contributions, active contribution days, longest streak, original public repositories, repository stars and language distribution are unavailable.';
  }
  const values = metrics.map(({ key, label }) => `${label}: ${formatNumber(view[key])}`).join('. ');
  const shares = roundedLanguageShares(view.languages);
  const languages = view.languages.map(({ name }, index) => `${name} ${percent(shares[index])}`).join(', ');
  return `${values}. Streak and active days use UTC contribution dates. Repository counts and stars cover owned public source repositories. ` +
    (languages ? `Language distribution by repository bytes: ${languages}.` : 'No repository language bytes detected.');
}

function percent(tenths) {
  return (tenths / 10).toFixed(1).replace(/\.0$/, '') + '%';
}

function languageLedger(view, animated) {
  const label = heading('Language Distribution', 500, 278, c.navy, 30);
  const base = `<rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="${bar.height}" rx="8"
    fill="${c.navy}" fill-opacity=".12"/>`;
  if (!view?.languages.length) {
    return label + base + svgText(view ? 'No repository language bytes detected' : 'Language data unavailable',
      { ...body, ...centered, x: 500, y: 368, 'font-size': 30 });
  }

  let start = 0;
  const segments = view.languages.map(({ name, fraction }, index) => {
    const left = bar.x + start * bar.width;
    start += fraction;
    const right = index === view.languages.length - 1 ? bar.x + bar.width : bar.x + start * bar.width;
    return `<rect data-language="${escapeXml(name)}" x="${left.toFixed(3)}" y="${bar.y}" width="${(right - left).toFixed(3)}"
      height="${bar.height}" fill="${byteColors[index]}"/>`;
  }).join('');
  const revealed = animated ? pivotLayer('captain-bar-reveal', bar.x, bar.y, segments) : segments;
  const shares = roundedLanguageShares(view.languages);
  const legend = view.languages.map(({ name }, index) => {
    const x = 52 + index % 3 * 302;
    const y = 352 + Math.floor(index / 3) * 37;
    const glyphs = [...name];
    const display = glyphs.length > 22 ? glyphs.slice(0, 21).join('') + '…' : name;
    const units = [...display].reduce((sum, glyph) => sum + (/[MW\p{Script=Han}]/u.test(glyph) ? 1 : .61), 0);
    return `<circle cx="${x + 8}" cy="${y - 8}" r="7" fill="${byteColors[index]}"/>` +
      svgText(display, { ...body, x: x + 24, y, 'font-size': Math.min(27, 195 / units) }) +
      svgText(percent(shares[index]), { ...body, x: x + 279, y, 'text-anchor': 'end', 'font-size': 26 });
  }).join('');
  return label + base + clippedGroup('language-bar-clip', revealed) + legend;
}

export function renderCaptainLog(_artwork, view, { animated = false } = {}) {
  return svgDocument({
    id: 'captains-log', title: "Captain's Log", description: captainDescription(view), height,
    defs: paperDefinition() + clipPathDef('language-bar-clip',
      `<rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="${bar.height}" rx="8"/>`),
    style: motionStyle({
      animated,
      keyframesCss: keyframes('captain-bar-reveal', {
        '0%': { transform: 'scaleX(0)' }, '100%': { transform: 'scaleX(1)' },
      }),
      rulesCss: `.captain-bar-reveal { animation: captain-bar-reveal ${MOTION_TOKENS.languageReveal} ${MOTION_TOKENS.easing.reveal} both; }`,
    }),
    layers: [
      layer('paper', paperPanel(height)),
      layer('heading', heading('CAPTAIN’S LOG', 500, 62, c.navy) + flourish(253, 48, c.wood) + flourish(747, 48, c.wood)),
      layer('metrics', metricLedger(view)),
      layer('languages', languageLedger(view, animated)),
    ],
  });
}
