import { escapeXml } from './svg.mjs';

export const MOTION_TOKENS = Object.freeze({
  shipVoyage: '28s',
  flagFlutter: '2.7s',
  shipRocking: '4s',
  shipWake: '3s',
  paperArrival: '1.45s',
  paperFloat: '7.2s',
  compassAccent: '7s',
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

export function clippedGroup(clipId, markup) {
  return `<g clip-path="url(#${escapeXml(clipId)})">${markup}</g>`;
}

export function clipPathDef(clipId, shapeMarkup) {
  if (!/^[a-z][a-z\d-]*$/.test(clipId ?? '')) {
    throw new TypeError(`Invalid clipPath ID: ${clipId}`);
  }
  return `<clipPath id="${clipId}">${shapeMarkup}</clipPath>`;
}
