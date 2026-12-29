import { renderSections } from './profile-sections.mjs';
import { escapeXml } from './renderers/svg.mjs';

const assetRoot = 'assets/grand-line/';

function image({ path, variants, alt, href }) {
  const tag = `<img src="${assetRoot}${path}" width="${href ? '50%' : '100%'}" align="top" alt="${escapeXml(alt)}">`;
  const sources = variants.map(({ media, path: source }) =>
    `<source media="${media}" srcset="${assetRoot}${source}">`);
  const markup = variants.length ? (href
    ? ['<picture>', ...sources, tag, '</picture>'].join('')
    : ['<picture>', ...sources.map(source => '  ' + source), '  ' + tag, '</picture>'].join('\n')) : tag;
  return href ? `<a href="${escapeXml(href)}">${markup}</a>` : markup;
}

export function composeProfile(profile, artwork, snapshot, layout) {
  const sections = renderSections(profile, artwork, snapshot, layout);
  const rows = sections.flatMap(({ rows }) => rows);
  const assets = new Map();
  for (const panel of rows.flat()) {
    for (const { path, svg } of [panel, ...panel.variants]) {
      if (assets.has(path)) throw new Error('Duplicate profile asset: ' + path);
      assets.set(path, svg);
    }
  }
  const readme = '<p align="center">\n' + rows.map(row => row.map(image).join('')).join('\n') + '\n</p>\n';
  return { assets, readme, sections };
}
