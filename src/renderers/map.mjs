import iconPaths from '../../assets/grand-line/icons/simple-icons.json' with { type: 'json' };
import { artworkImage } from './artwork.mjs';
import { abhiix0Emblem } from './emblem.mjs';
import { keyframes, MOTION_TOKENS, motionLayer, motionStyle } from './motion.mjs';
import { c, flourish, heading, oceanDefinition, sans, serif } from './nautical.mjs';
import { escapeXml, layer, svgDocument, svgText } from './svg.mjs';

const art = {
  languages: 'east-blue', frontend: 'water-7', backend: 'enies-lobby',
  'ai-agents': 'egghead', 'systems-devops': 'wano',
};
const brandColors = {
  python: '#88CEF1', typescript: '#8FC8FF', javascript: '#F3D984', react: '#91E3F2',
  html5: '#FFAA87', css3: '#9CC4FF', fastapi: '#88DCC5', 'node-js': '#A9DC92',
  postgresql: '#A5C5EB', supabase: '#84E7B6', tauri: '#F2D187', docker: '#80C8FA',
  git: '#FFAD8D', 'github-actions': '#A4C8FF', 'cloudflare-pages': '#FFBB87',
  uv: '#E2B8ED', pytest: '#AADAFF', ruff: '#FFDB91', pypi: '#F4D58B',
};

const original = {
  sql: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v13c0 4 16 4 16 0V5M4 11c0 4 16 4 16 0"/>',
  alembic: '<path d="M9 3h6m-5 0v7L5 19q-1 2 2 2h10q3 0 2-2l-5-9V3M8 15h8"/>',
  mcp: '<path d="m9 12 6-6a4 4 0 0 1 6 6l-4 4m-2-4-6 6a4 4 0 0 1-6-6l4-4"/>',
  'llm-apis': '<path d="M7 5 2 12l5 7m10-14 5 7-5 7m-3-15-4 16"/>',
  'ai-agents': '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M12 3v4m-4 5v3m8-3v3m-8 3h8"/>',
  typer: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 8 4 4-4 4m7 0h5"/>',
  rich: '<path d="M3 19V13a9 9 0 1 1 18 0v6M7 19v-6a5 5 0 1 1 10 0v6m-6 0v-5h2v5"/>',
  unittest: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 12 3 3 5-6"/>',
};

function icon(id, x, y) {
  const path = Object.hasOwn(iconPaths, id) ? iconPaths[id] : null;
  const glyph = Object.hasOwn(original, id) ? original[id] : '<path d="M5 5h14v14H5Z"/>';
  const color = Object.hasOwn(brandColors, id) ? brandColors[id] : c.cream;
  const markup = path && /^[Mm][\d.a-zA-Z\s,\-+]+$/.test(path)
    ? `<path d="${path}" fill="${color}"/>`
    : `<g fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${glyph}</g>`;
  return `<g transform="translate(${x} ${y}) scale(1.12)" aria-hidden="true" data-tech-icon="${escapeXml(id)}">${markup}</g>`;
}

const span = (value, ordinary = .62) => [...value].reduce((sum, glyph) =>
  sum + (/[MW&]/.test(glyph) ? .94 : /[ilIj .]/.test(glyph) ? .32 : ordinary), 0);

function categoryGroup(artwork, { id, domain, technologies }, x, y, rowHeight) {
  const illustration = Object.hasOwn(art, id)
    ? artworkImage(artwork['profile-' + art[id]], { x: 362, y: -10, width: 90, height: 62 })
    : abhiix0Emblem(410, 20, .83);
  const entries = technologies.map(({ id: technology, name }, index) => {
    const left = index % 2 * 232;
    const baseline = 73 + Math.floor(index / 2) * 36;
    const fullRow = index % 2 === 0 && index === technologies.length - 1;
    return icon(technology, left, baseline - 24) + svgText(name, {
      ...sans, x: left + 33, y: baseline, fill: c.cream, 'font-weight': 620,
      'font-size': Math.min(32, (fullRow ? 407 : 193) / span(name, .56)),
    });
  }).join('');
  return `<g transform="translate(${x} ${y})" data-category="${escapeXml(id)}">
    ${illustration}
    ${svgText(domain, { ...serif, x: 0, y: 26, fill: c.cream, 'font-size': Math.min(34, 351 / span(domain)) })}
    <path d="M0 40h344M0 ${rowHeight - 8}h444" stroke="${c.turquoise}" stroke-opacity=".28"/>
    ${entries}
  </g>`;
}

export function techDescription(categories) {
  return categories.map(({ domain, technologies }) =>
    `${domain}: ${technologies.map(({ name }) => name).join(', ')}`).join('. ') + '.';
}

export function renderGrandLineMap(artwork, categories, { animated = false } = {}) {
  const rows = [];
  let y = 77;
  for (let index = 0; index < categories.length; index += 2) {
    const pair = categories.slice(index, index + 2);
    const rowHeight = 60 + 36 * Math.ceil(Math.max(...pair.map(cat => cat.technologies.length)) / 2);
    rows.push(...pair.map((category, side) => categoryGroup(artwork, category, 38 + side * 480, y, rowHeight)));
    y += rowHeight;
  }
  const height = y + 12;
  const style = motionStyle({
    animated,
    keyframesCss: keyframes('stack-glimmer', {
      '0%, 100%': { opacity: .52 }, '50%': { opacity: 1 },
    }),
    rulesCss: `.stack-glimmer { animation: stack-glimmer ${MOTION_TOKENS.stackGlint} ease-in-out infinite; }`,
  });
  return svgDocument({
    id: 'grand-line-map', title: 'Tech Stack', description: techDescription(categories), height, style,
    defs: oceanDefinition('stack-water'),
    layers: [
      layer('water', `<rect width="1000" height="${height}" fill="url(#stack-water)"/>
        <path d="M500 79v${height - 98}" stroke="${c.turquoise}" stroke-opacity=".27"/>`),
      layer('heading', heading('TECH STACK', 500, 52) +
        motionLayer('stack-glimmer', flourish(294, 42) + flourish(706, 42))),
      layer('categories', rows.join('')),
    ],
  });
}
