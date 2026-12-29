import { CANVAS_WIDTH } from './theme.mjs';

const escapes = Object.freeze({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
});

export function escapeXml(value) {
  return String(value)
    .toWellFormed()
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '\uFFFD')
    .replace(/[&<>"']/g, (character) => escapes[character]);
}

export function svgAttributes(attributes) {
  return Object.entries(attributes)
    .map(([name, value]) => `${name}="${escapeXml(value)}"`)
    .join(' ');
}

export function svgDocument({ id, title, description, width = CANVAS_WIDTH, height, defs = '', style = '', layers }) {
  if (!/^[a-z][a-z\d-]*$/.test(id ?? '')) {
    throw new TypeError('An SVG needs a lowercase document ID');
  }

  if (![width, height].every((side) => Number.isSafeInteger(side) && side > 0)) {
    throw new TypeError('SVG dimensions must be positive integers');
  }

  if (![title, description].every((value) => typeof value === 'string' && value.trim())) {
    throw new TypeError('An SVG needs an accessible title and description');
  }

  if (typeof style !== 'string' || /(?:<\/style>|\]\]>|@import|javascript:|expression\()/i.test(style)) {
    throw new TypeError('SVG style contains disallowed constructs');
  }

  const styleBlock = style.trim() ? `  <style><![CDATA[\n${style.trim()}\n  ]]></style>\n` : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-title" aria-describedby="${id}-description" xml:lang="en">
  <title id="${id}-title">${escapeXml(title)}</title>
  <desc id="${id}-description">${escapeXml(description)}</desc>
${styleBlock}${defs ? `  <defs>${defs}</defs>\n` : ''}${layers.join('\n')}
</svg>
`;
}

export function layer(id, markup) {
  return `  <g data-layer="${escapeXml(id)}">${markup}</g>`;
}

export function svgText(value, attributes) {
  return `<text ${svgAttributes(attributes)}>${escapeXml(value)}</text>`;
}

export function linearGradient(id, stops, direction = {}) {
  const scaledStops = stops.map(([offset, color, opacity = 1]) =>
    `<stop ${svgAttributes({ offset, 'stop-color': color, 'stop-opacity': opacity })}/>`
  );
  return `<linearGradient ${svgAttributes({ id, ...direction })}>${scaledStops.join('')}</linearGradient>`;
}

export function svgPattern(id, width, height, markup, transform = '') {
  const attributes = { id, width, height, patternUnits: 'userSpaceOnUse' };
  if (transform) attributes.patternTransform = transform;
  return `<pattern ${svgAttributes(attributes)}>${markup}</pattern>`;
}
