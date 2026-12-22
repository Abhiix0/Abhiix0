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

function image({ path, alt, href }) {
  const width = href ? '50%' : '100%';
  const tag = `<img src="${assetRoot}${path}" width="${width}" align="top" alt="${escapeXml(alt)}">`;
  return href ? `<a href="${escapeXml(href)}">${tag}</a>` : tag;
}

export function composeProfile(profile, artwork, snapshot) {
  const assets = new Map();
  const view = summarizeSnapshot(snapshot);
  const bounty = view ? calculateBounty(view.totalContributions, profile.bountyMultiplier) : null;
  const add = (path, svg, alt, href) => {
    assets.set(path, svg);
    return { path, alt, href };
  };

  const hero = add('static/p01/hero.svg', renderHero(profile, artwork),
    `${profile.githubUsername.toUpperCase()} — ${profile.headline}. ${profile.tagline} The navigator on a ship above the cobalt ocean.`);
  const wanted = add(view ? 'static/p03/wanted.svg' : 'static/p01/wanted.svg', renderWanted(profile, artwork, bounty),
    `Wanted: ${profile.displayName}. ${profile.biography} ${bounty === null ? 'Bounty pending.' : 'Fictional bounty: ฿ ' + bounty.toLocaleString('en-US') + '.'}`);
  const signs = navigation.map((sign) => add(
    `static/p02/navigation/${sign.id}.svg`, renderNavigationSign(sign, { joined: true }),
    sign.label, navigationHref(profile.links, sign.id),
  ));
  const contribution = add('static/p02/contribution-log.svg', renderContributionLog(artwork, view),
    view ? 'Contribution Log. ' + view.totalContributions.toLocaleString('en-US') + ' contributions from ' + formatUtcDate(view.period.startDate) + ' through ' + formatUtcDate(view.period.endDate) + ' UTC.'
      : 'Contribution Log. GitHub contribution data is pending. A sailing ship rides below the calendar.');
  const map = add('static/p02/grand-line-map.svg', renderGrandLineMap(artwork, profile.technologyCategories),
    'Grand Line Map. ' + profile.technologyCategories.map(({ island, domain }) => island + ' for ' + domain).join('. ') + '.');
  const captain = add('static/p02/captains-log.svg', renderCaptainLog(artwork, view),
    view ? `Captain's Log. ${view.totalContributions.toLocaleString('en-US')} contributions, ${view.activeDays} active days, longest streak of ${view.longestStreak} days, ${view.repositoryCount} original public repositories, and ${view.stars.toLocaleString('en-US')} stars.`
      : "Captain's Log. Contributions, streak, public repositories, stars and language distribution are unavailable.");
  const footer = add('static/p01/footer.svg', renderFooter(artwork),
    'The journey continues... The treasure is still out there. The navigator watches the ocean at golden sunset.');

  const rows = [[hero], [wanted], signs.slice(0, 2), signs.slice(2), [contribution], [map], [captain], [footer]];
  const readme = '<p align="center">\n' + rows.map((row) => row.map(image).join('')).join('\n') + '\n</p>\n';
  return { assets, readme };
}
