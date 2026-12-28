import { calculateBounty, formatUtcDate, summarizeSnapshot } from './snapshot-view.mjs';
import { renderCaptainLog } from './renderers/captain.mjs';
import { renderContributionLog } from './renderers/contribution.mjs';
import { renderGrandLineMap } from './renderers/map.mjs';
import {
  navigation, renderFooter, renderHero, renderNavigationSign, renderWanted,
} from './renderers/p01.mjs';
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
    `${profile.githubUsername.toUpperCase()} — ${profile.headline}. ${profile.tagline} The navigator on a ship above the cobalt ocean.`);
  const wanted = addMotion('wanted', (opts) => renderWanted(profile, artwork, bounty, opts),
    `Wanted: ${profile.displayName}. ${profile.biography} ${bounty === null ? 'Bounty pending.' : 'Fictional bounty: ฿ ' + bounty.toLocaleString('en-US') + '.'}`);
  const signs = navigation.map((sign) => addStatic(
    `static/p02/navigation/${sign.id}.svg`, renderNavigationSign(sign, { joined: true }),
    sign.label, navigationHref(profile.links, sign.id),
  ));
  const contribution = addMotion('contribution-log', (opts) => renderContributionLog(artwork, view, opts),
    view ? 'Contribution Log. ' + view.totalContributions.toLocaleString('en-US') + ' contributions from ' + formatUtcDate(view.period.startDate) + ' through ' + formatUtcDate(view.period.endDate) + ' UTC.'
      : 'Contribution Log. GitHub contribution data is pending. A sailing ship rides below the calendar.');
  const map = addMotion('grand-line-map', (opts) => renderGrandLineMap(artwork, profile.technologyCategories, opts),
    'Grand Line Map. ' + profile.technologyCategories.map(({ island, domain, technologies }) =>
      `${island} (${domain}): ${technologies.map(({ name }) => name).join(', ')}`
    ).join('. ') + '.');
  const captain = addMotion('captains-log', (opts) => renderCaptainLog(artwork, view, opts),
    view ? `Captain's Log. ${view.totalContributions.toLocaleString('en-US')} contributions, ${view.activeDays} active days, longest streak of ${view.longestStreak} days, ${view.repositoryCount} original public repositories, and ${view.stars.toLocaleString('en-US')} stars.` +
      (view.languages.length ? ' Languages: ' + view.languages.map(({ name, fraction }) => `${name} ${(fraction * 100).toFixed(1)}%`).join(', ') + '.' : '')
      : "Captain's Log. Contributions, streak, public repositories, stars and language distribution are unavailable.");
  const footer = addMotion('footer', (opts) => renderFooter(artwork, opts),
    'The journey continues... The treasure is still out there. The navigator watches the ocean at golden sunset.');

  const rows = [[hero], [wanted], signs.slice(0, 2), signs.slice(2), [contribution], [map], [captain], [footer]];
  const readme = '<p align="center">\n' + rows.map((row) => row.map(image).join('')).join('\n') + '\n</p>\n';
  return { assets, readme };
}
