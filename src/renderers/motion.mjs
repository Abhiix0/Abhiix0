import { escapeXml, svgAttributes } from './svg.mjs';

export const MOTION_TOKENS = Object.freeze({
  heroAtmosphere: '15s',
  heroWave: '12s',
  shipVoyage: '24s',
  shipRocking: '4.2s',
  shipWake: '2.8s',
  wantedStamp: '0.75s',
  mapRoute: '16s',
  compassDrift: '20s',
  languageReveal: '1.25s',
  footerAtmosphere: '12s',
  easing: Object.freeze({
    gentle: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)',
    linear: 'linear',
    stamp: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reveal: 'cubic-bezier(0.16, 1, 0.3, 1)',
  }),
});

export function keyframes(name, stops) {
  if (!/^[a-z][a-z\d-]*$/.test(name ?? '')) {
    throw new TypeError(`Invalid keyframe name: ${name}`);
  }
  const body = Object.entries(stops)
    .map(([offset, declarations]) => {
      const props = Object.entries(declarations)
        .map(([prop, val]) => `${prop}: ${val};`)
        .join(' ');
      return `  ${offset} { ${props} }`;
    })
    .join('\n');
  return `@keyframes ${name} {\n${body}\n}`;
}

export function motionStyle({ animated = true, keyframesCss = '', rulesCss = '', reducedRulesCss = '' } = {}) {
  if (!animated) return '';
  const parts = [];
  if (keyframesCss.trim()) parts.push(keyframesCss.trim());
  if (rulesCss.trim()) {
    parts.push(`@media (prefers-reduced-motion: no-preference) {\n${rulesCss.trim()}\n}`);
  }
  parts.push(
    `@media (prefers-reduced-motion: reduce) {\n` +
    `  * { animation: none !important; transition: none !important; }\n` +
    (reducedRulesCss.trim() ? `${reducedRulesCss.trim()}\n` : '') +
    `}`
  );
  return parts.join('\n\n');
}

export function motionLayer(name, markup, { origin, attrs = {} } = {}) {
  const attributes = {
    class: name,
    'data-motion': name,
    ...attrs,
  };
  if (origin) {
    attributes.style = `transform-origin: ${origin};`;
  }
  return `<g ${svgAttributes(attributes)}>${markup}</g>`;
}

export function pivotLayer(name, cx, cy, markup, { attrs = {} } = {}) {
  const inner = `<g ${svgAttributes({ class: name, 'data-motion': name, ...attrs })}><g transform="translate(${-cx} ${-cy})">${markup}</g></g>`;
  return `<g transform="translate(${cx} ${cy})">${inner}</g>`;
}

export function clippedGroup(clipId, markup) {
  return `<g clip-path="url(#${escapeXml(clipId)})">${markup}</g>`;
}

export function clipPathDef(clipId, shapeMarkup) {
  if (!/^[a-z][a-z\d-]*$/.test(clipId ?? '')) {
    throw new TypeError(`Invalid clipPath ID: ${clipId}`);
  }
  return `<clipPath id="${clipId}">${shapeMarkup}</clipPath>`;
}
