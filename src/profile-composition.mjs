import { calculateBounty, formatUtcDate, summarizeSnapshot } from './snapshot-view.mjs';
import { captainDescription, renderCaptainLog } from './renderers/captain.mjs';
import { renderContributionLog } from './renderers/contribution.mjs';
import { renderGrandLineMap, techDescription } from './renderers/map.mjs';
import { navigation, renderNavigationSign } from './renderers/navigation.mjs';
import { renderFooter, renderHero, renderWanted } from './renderers/panels.mjs';
import { escapeXml } from './renderers/svg.mjs';

const assetRoot = 'assets/grand-line/';

function navigationHref(links, id) {
  return id === 'email'
    ? 'mailto:' + encodeURIComponent(links.email).replace('%40', '@')
    : links[id];
}

function image({ path, staticPath, alt, href }) {
  const width = href ? '50%' : '100%';
  const tag = `<img src="${assetRoot}${path}" width="${width}" align="top" alt="${escapeXml(alt)}">`;
  if (href) return `<a href="${escapeXml(href)}">${tag}</a>`;
  if (staticPath) {
    return `<picture>\n  <source media="(prefers-reduced-motion: reduce)" srcset="${assetRoot}${staticPath}">\n  ${tag}\n</picture>`;
  }
  return tag;
}

export function composeProfile(profile, artwork, snapshot) {
  const assets = new Map();
  const view = summarizeSnapshot(snapshot);
  const bounty = view ? calculateBounty(view.totalContributions, profile.bountyMultiplier) : null;
  const addStatic = (path, svg, alt, href) => {
    assets.set(path, svg);
    return { path, alt, href };
  };
  const addMotion = (name, render, alt) => {
    const animatedPath = `animated/${name}.svg`;
    const staticPath = `static/${name}.svg`;
    assets.set(animatedPath, render({ animated: true }));
    assets.set(staticPath, render({ animated: false }));
    return { path: animatedPath, staticPath, alt };
  };

  const hero = addMotion('hero', (opts) => renderHero(profile, artwork, opts),
    `${profile.githubUsername.toUpperCase()} — ${profile.headline}. The navigator watches the ocean from the ship's deck.`);
  const wanted = addMotion('wanted', (opts) => renderWanted(profile, artwork, bounty, opts),
    `Wanted, dead or alive: ${profile.displayName}. ${bounty === null ? 'Fictional contribution-based bounty pending GitHub data.' : 'Fictional contribution-based bounty: ฿ ' + bounty.toLocaleString('en-US') + '.'}`);
  const signs = navigation.map((sign) => addStatic(
    `static/p02/navigation/${sign.id}.svg`, renderNavigationSign(sign, { joined: true, compact: true }),
    sign.label, navigationHref(profile.links, sign.id),
  ));
  const contribution = addMotion('contribution-log', (opts) => renderContributionLog(artwork, view, opts),
    view ? 'The Grand Voyage. ' + view.totalContributions.toLocaleString('en-US') + ' contributions from ' + formatUtcDate(view.period.startDate) + ' through ' + formatUtcDate(view.period.endDate) + ' UTC.'
      : 'The Grand Voyage. GitHub contribution data is pending. The navigator’s ship waits on the contribution ocean.');
  const map = addMotion('grand-line-map', (opts) => renderGrandLineMap(artwork, profile.technologyCategories, opts),
    'Tech Stack. ' + techDescription(profile.technologyCategories));
  const captain = addMotion('captains-log', (opts) => renderCaptainLog(artwork, view, opts),
    "Captain's Log. " + captainDescription(view));
  const footer = addMotion('footer', (opts) => renderFooter(artwork, opts),
    'The journey continues. A calm golden sunset lights the ocean horizon.');

  const rows = [[hero], [wanted], signs.slice(0, 2), signs.slice(2), [contribution], [map], [captain], [footer]];
  const readme = '<p align="center">\n' + rows.map((row) => row.map(image).join('')).join('\n') + '\n</p>\n';
  return { assets, readme };
}
