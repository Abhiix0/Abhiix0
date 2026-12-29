import iconPaths from '../../assets/grand-line/icons/simple-icons.json' with { type: 'json' };
import { brushStyle, brushText, card, centered, ink, paper, sans } from './inventor.mjs';
import { escapeXml, layer, svgDocument, svgText } from './svg.mjs';

const primaryIds = ['python','rust','typescript','javascript','react','next-js','fastapi',
  'node-js','postgresql','docker','tauri','mcp'];
const brandColors = {
  python:'#306998', typescript:'#1672b6', javascript:'#F7DF1E', react:'#007c9b',
  html5:'#bd3a15', css3:'#1557a8', fastapi:'#007c69', 'node-js':'#3b752c',
  postgresql:'#315d83', supabase:'#007b5a', tauri:'#9b630a', docker:'#087bb2',
  git:'#b43b20', 'github-actions':'#1762a4', 'cloudflare-pages':'#ad470d',
  uv:'#6e40ae', pytest:'#2b6491', ruff:'#805303', pypi:'#285b87',
};

const original = {
  sql: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v13c0 4 16 4 16 0V5M4 11c0 4 16 4 16 0"/>',
  alembic: '<path d="M9 3h6m-5 0v7L5 19q-1 2 2 2h10q3 0 2-2l-5-9V3M8 15h8"/>',
  'llm-apis': '<path d="M7 5 2 12l5 7m10-14 5 7-5 7m-3-15-4 16"/>',
  'ai-agents': '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M12 3v4m-4 5v3m8-3v3m-8 3h8"/>',
  typer: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 8 4 4-4 4m7 0h5"/>',
  rich: '<path d="M3 19V13a9 9 0 1 1 18 0v6M7 19v-6a5 5 0 1 1 10 0v6m-6 0v-5h2v5"/>',
  unittest: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 12 3 3 5-6"/>',
};


function icon(id, x, y, size) {
  const path = Object.hasOwn(iconPaths, id) ? iconPaths[id] : null;
  const glyph = Object.hasOwn(original, id) ? original[id] : '<path d="M5 5h14v14H5Z"/>';
  const color = Object.hasOwn(brandColors, id) ? brandColors[id] : ink.black;
  const background = id === 'javascript' ? '<rect width="24" height="24" fill="#171B24"/>' : '';
  const markup = path && /^[Mm][\d.a-zA-Z\s,\-+]+$/.test(path)
    ? `<path d="${path}" fill="${color}"/>`
    : `<g fill="none" stroke="${color}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${glyph}</g>`;
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" aria-hidden="true" data-tech-icon="${escapeXml(id)}">${background}${markup}</g>`;
}

export function arsenalDescription(categories) {
  return 'Arsenal. ' + categories.flatMap(category => category.technologies.map(({ name }) => name)).join(', ') + '.';
}

function tier(items, columns, top, rowHeight, size, font, splitLong) {
  const spacing = 936 / columns;
  return items.map(({ id, name }, index) => {
    const cx = 32 + spacing * (index % columns + .5);
    const y = top + Math.floor(index / columns) * rowHeight;
    const lines = splitLong && name.length > 10 && name.includes(' ') ? name.split(/ (?=[^ ]+$)/) : [name];
    return icon(id, cx - size / 2, y, size) + lines.map((line, row) =>
      svgText(line, { ...sans, ...centered, x: cx, y: y + size + font + 3 + row * font,
        'font-size': Math.min(font, (spacing - 8) / (line.length * .56)), fill: ink.black })).join('');
  }).join('');
}

export function renderArsenal(categories, { narrow = false } = {}) {
  const all = categories.flatMap(({ technologies }) => technologies);
  const byId = new Map(all.map(item => [item.id,item]));
  const primary = primaryIds.map(id => byId.get(id)).filter(Boolean);
  const secondary = all.filter(({ id }) => !primaryIds.includes(id));
  const columns = narrow ? 4 : 6;
  const secondaryColumns = narrow ? 5 : 10;
  const primaryRow = narrow ? 106 : 111;
  const secondaryRow = narrow ? 83 : 74;
  const separator = 83 + Math.ceil(primary.length / columns) * primaryRow;
  const height = separator + 20 + Math.ceil(secondary.length / secondaryColumns) * secondaryRow + 14;
  return svgDocument({
    id: narrow ? 'arsenal-narrow' : 'arsenal', title: 'Arsenal', description: arsenalDescription(categories),
    height, defs: paper, style: brushStyle,
    layers: [
      layer('background', card(height, 'url(#ivory-paper)')),
      layer('heading', brushText('Arsenal', { x: 39, y: 56, 'font-size': 44, transform: 'rotate(-4 92 43)' }) +
        `<path d="M40 68q85-13 167-10l-34 6-137 11Z" fill="${ink.vermilion}"/>`),
      layer('primary', tier(primary, columns, 83, primaryRow, 67, narrow ? 29 : 26, false)),
      layer('divider', `<path d="M32 ${separator}H968" stroke="#9a7856" stroke-opacity=".7"/>`),
      layer('secondary', tier(secondary, secondaryColumns, separator + 16, secondaryRow,
        narrow ? 39 : 33, narrow ? 27 : 19, !narrow)),
    ],
  });
}
