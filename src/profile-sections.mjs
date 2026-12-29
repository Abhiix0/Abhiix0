import order from '../config/sections.json' with { type: 'json' };
import { calculateBounty, summarizeSnapshot } from './snapshot-view.mjs';
import { arsenalDescription, renderArsenal } from './renderers/arsenal.mjs';
import { bountyDescription, renderWanted } from './renderers/bounty.mjs';
import { renderContributionLog, voyageDescription } from './renderers/contribution.mjs';
import { heroDescription, renderHero } from './renderers/hero.mjs';
import { navigation, renderNavigationSign } from './renderers/navigation.mjs';
import { renderStatistics, statisticsDescription } from './renderers/statistics.mjs';

function dimensions(svg) {
  const match = svg.match(/<svg\b[^>]*viewBox="0 0 (\d+) (\d+)"/);
  if (!match) throw new TypeError('Section SVG omits intrinsic dimensions');
  return { width: Number(match[1]), height: Number(match[2]) };
}

function asset(path, svg) {
  return { path, svg, ...dimensions(svg) };
}

function animated(name, render, alt) {
  return {
    ...asset(`animated/${name}.svg`, render({ animated: true })),
    variants: [{ ...asset(`static/${name}.svg`, render({ animated: false })), media: '(prefers-reduced-motion: reduce)' }],
    alt,
  };
}

function staticAsset(name, svg, alt) {
  return { ...asset(`static/${name}.svg`, svg), alt, variants: [] };
}

const registry = new Map([
  ['hero', { datasets: [], render: (profile, art) => [[animated('hero',
    (opts) => renderHero(profile, art['hero-character'], opts), heroDescription(profile))]] }],
  ['wanted', { datasets: ['contributions'], render(profile, art, view) {
    const bounty = view ? calculateBounty(view.totalContributions, profile.bountyMultiplier) : null;
    return [[animated('wanted', (opts) => renderWanted(profile, art['wanted-portrait'],
      art['wanted-parchment'], bounty, opts), bountyDescription(profile, bounty))]];
  } }],
  ['voyage', { datasets: ['contributions', 'period'], render: (_, art, view) => [[animated('contribution-log',
    (opts) => renderContributionLog(art, view, opts), voyageDescription(view))]] }],
  ['statistics', { datasets: ['metrics', 'repositories'], render: (_, __, view) =>
    [[staticAsset('statistics', renderStatistics(view), statisticsDescription(view))]] }],
  ['arsenal', { datasets: [], render(profile) {
    const stack = profile.technologyCategories;
    const panel = staticAsset('arsenal', renderArsenal(stack), arsenalDescription(stack));
    panel.variants.push({ ...asset('static/arsenal-narrow.svg', renderArsenal(stack, { narrow: true })),
      media: '(max-width: 600px)' });
    return [[panel]];
  } }],
  ['socials', { datasets: [], render(profile, art) {
    const signs = navigation.map(({ id, label }) => {
      const href = id === 'email' ? 'mailto:' + encodeURIComponent(profile.links.email).replace('%40', '@') : profile.links[id];
      const name = 'navigation/' + id;
      const render = (opts) => renderNavigationSign({ id, label }, art['wooden-plank'], opts);
      return { ...(id === 'email' ? animated(name, render, label) : staticAsset(name, render(), label)), href };
    });
    return [signs.slice(0, 2), signs.slice(2)];
  } }],
]);

export function renderSections(profile, artwork, snapshot, layout = order) {
  const view = summarizeSnapshot(snapshot);
  const seen = new Set();
  return layout.flatMap(({ id, enabled }) => {
    if (!registry.has(id) || seen.has(id) || typeof enabled !== 'boolean') {
      throw new TypeError('Invalid section layout entry: ' + id);
    }
    seen.add(id);
    if (!enabled) return [];
    const entry = registry.get(id);
    return [{ id, datasets: entry.datasets, rows: entry.render(profile, artwork, view) }];
  });
}
