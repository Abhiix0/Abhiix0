import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { loadProfile } from '../src/config.mjs';
import { emptySnapshot } from '../src/github-snapshot.mjs';
import { loadArtwork } from '../src/renderers/artwork.mjs';
import { navigation, prototypeIslands, renderPrototypes } from '../src/renderers/p01.mjs';
import { escapeXml } from '../src/renderers/svg.mjs';

const assetDirectory = new URL('../assets/grand-line/', import.meta.url);
const previewFile = new URL('../preview/p01.html', import.meta.url);

function previewImage(path, alt, width, height) {
  return `<img src="../assets/grand-line/${escapeXml(path)}" alt="${escapeXml(alt)}" width="${width}" height="${height}">`;
}

function previewHtml(profile, assets) {
  const signs = navigation.map(({ id, label }) => {
    const href = id === 'email'
      ? `mailto:${encodeURIComponent(profile.links.email).replace('%40', '@')}`
      : profile.links[id];

    return `<a href="${escapeXml(href)}">${previewImage(`links/${id}.svg`, label, 500, 146)}</a>`;
  }).join('\n        ');

  const islands = prototypeIslands.map(({ id, island, domain }) => {
    const path = `static/p01/islands/${id}.svg`;
    return assets.has(path) ? previewImage(path, `${island} — ${domain}`, 500, 344) : '';
  }).filter(Boolean).join('\n        ');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>The Grand Line of Code — P01 visual review</title>
  <style>
    :root { color-scheme: dark; font: 16px/1.5 system-ui, sans-serif; background: #101925; color: #fff0ce; }
    * { box-sizing: border-box; }
    body { margin: 0; }
    main { width: min(100% - 32px, 860px); margin: 24px auto 36px; }
    h1, h2 { font-family: Georgia, serif; font-weight: 700; }
    h1 { font-size: clamp(1.35rem, 4vw, 1.7rem); margin: 0 0 12px; }
    h2 { font-size: 1.22rem; margin: 18px 0 7px; }
    img { display: block; width: 100%; height: auto; }
    .signs, .islands { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .islands { gap: 6px; }
    .islands > :last-child:nth-child(odd) { grid-column: 1 / -1; width: calc((100% - 6px) / 2); justify-self: center; }
    a:focus-visible { outline: 2px solid #e5af39; outline-offset: -2px; }
    @media (max-width: 480px) {
      main { width: calc(100% - 20px); margin: 14px auto 22px; }
      .islands { grid-template-columns: 1fr; }
      .islands > :last-child:nth-child(odd) { grid-column: auto; width: 100%; }
    }
  </style>
</head>
<body>
  <main>
    <h1>P01 visual review</h1>
    ${previewImage('static/p01/hero.svg', profile.headline, 1000, 354)}
    ${previewImage('static/p01/wanted.svg', `Wanted poster for ${profile.displayName}. Bounty pending GitHub data.`, 1000, 407)}
    <section aria-labelledby="nav-heading">
      <h2 id="nav-heading">Navigation signs</h2>
      <nav class="signs" aria-labelledby="nav-heading">
        ${signs}
      </nav>
    </section>
    <section aria-labelledby="islands-heading">
      <h2 id="islands-heading">Island studies</h2>
      <div class="islands">
        ${islands}
      </div>
    </section>
    <section aria-labelledby="ship-heading">
      <h2 id="ship-heading">Ship and ocean layers</h2>
      ${previewImage('static/p01/ship-and-ocean.svg', 'The navigator’s ship over the ocean.', 1000, 354)}
    </section>
    ${previewImage('static/p01/footer.svg', 'The journey continues. The treasure is still out there.', 1000, 354)}
  </main>
</body>
</html>
`;
}

const [profile, artwork, snapshot] = await Promise.all([
  loadProfile(), loadArtwork(), emptySnapshot,
]);
const assets = renderPrototypes(profile, artwork, snapshot);
for (const [path, svg] of assets) {
  const target = new URL(path, assetDirectory);
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, svg, 'utf8');
}

await mkdir(new URL('.', previewFile), { recursive: true });
await writeFile(previewFile, previewHtml(profile, assets), 'utf8');
console.log(`Rendered ${assets.size} SVG assets. Open ${fileURLToPath(previewFile)} to review them.`);
