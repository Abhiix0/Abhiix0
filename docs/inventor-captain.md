# Inventor Captain V2

This page records the original V2 baseline. See the [V2.1 review](inventor-captain-v21.md) and [current design system](design-system.md) for the active layout and motion.

## Art direction and architecture

The approved profile reference governs order, proportion, color and visual hierarchy. The approved character sheet fixes the Inventor Captain’s identity. Both files were verified against the supplied manifest and used for visual review. Neither is embedded in the README. The repository stores the eight original transparent illustration files from the production pack and six optimized WebP derivatives.

| Module | Renderer | Inputs |
| --- | --- | --- |
| Hero | `src/renderers/hero.mjs` | Profile username, approved hero character. Stable embedded-font wordmark and a separate compass-side glint. |
| Wanted | `src/renderers/bounty.mjs` | Name, approved portrait and parchment, calculated bounty. One 1.45-second clipped unfurl, then a continuous 7.2-second gentle float. |
| Grand Voyage | `src/renderers/contribution.mjs` | Validated calendar and period, ship and flag. A 28-second route, local flag and hull transforms, directional wake, and an unobstructed resting calendar. |
| Statistics | `src/renderers/statistics.mjs` | Validated metrics and language bytes. A static five-column strip and proportional language visualization. |
| Arsenal | `src/renderers/arsenal.mjs` | Existing technology categories and local vector icons. Twelve primary technologies and the complete supporting inventory. |
| Social links | `src/renderers/navigation.mjs` | Verified profile URLs, approved wooden plank and local vector marks. Four independent linked images. |

```text
README.md
config/profile.json             identity, links and approved technology stack
config/sections.json            module order and enable flags
src/profile-sections.mjs        independent assets, variants, dimensions and data dependencies
src/profile-composition.mjs     GitHub-safe image, picture and anchor markup
src/renderers/                  artwork, theme, layout, typography and module renderers
src/profile-pipeline.mjs        exact generated-file manifest, verification and refresh
src/profile-publication.mjs     transaction journal and recovery
assets/grand-line/
  artwork/inventor/source/      original supplied PNGs
  artwork/inventor/optimized/   theme-tested transparent WebP derivatives
  artwork/inventor/inventory.json
  fonts/                        Inventor Ink Latin subset and source OFL license
  icons/                        local Simple Icons vectors and license
  animated/                     hero, wanted and voyage
  static/                       resting images, statistics, both Arsenal layouts and navigation signs
preview/p02.html                full profile and independent module previews
```

The registry checks for valid unique module IDs. Enable, disable or reorder entries in `config/sections.json`, then regenerate. Use the module selector in the local preview, or append `#hero`, `#wanted`, `#voyage`, `#statistics`, `#arsenal` or `#socials` to its URL. The small preview control script stays local. The GitHub README uses relative images, picture sources and anchor links.

## Artwork provenance

The [source manifest](../assets/grand-line/artwork/inventor/source-manifest.json) lists the pack’s source filenames, dimensions, intended use and exact SHA-256 hashes. The [production derivative inventory](../assets/grand-line/artwork/inventor/inventory.json) records crop coordinates in the source PNG, output size and hash, module and transparency. The standalone crew mark and route compiler remain archived source artwork. The rendered ship sail already carries the mark and the hero holds the illustrated route compiler. The animated compass in the voyage is an independent vector element.

The supplied rasters are composited as artwork layers, leaving names, metrics, calendar cells, labels and links as generated markup. The ship WebP is drawn at `(-75,-129)` relative to the hull origin. The flag’s rotation origin is `(-7,-126)` relative to that same origin, with the trimmed flag ring adjacent to the mast. The parchment uses its original illustrated curls, an independent portrait crop, and a timed reveal mask. Character layers stay fixed.

Run `python scripts/prepare-inventor-artwork.py` with Pillow only when intentionally rebuilding checked-in WebP derivatives. An extracted, unmodified pack can be supplied as the optional argument to verify and import sources. Routine generation reads the checked-in derivatives and requires no image-conversion tool.

The Inventor Ink WOFF is a renamed Latin subset of **Knewave** under SIL OFL 1.1 and is embedded directly as a data URL. The Arsenal and repository sign use local Simple Icons vectors. The MCP mark was obtained from Simple Icons 16.42.0. SQL, Alembic, generic AI concepts and unittest use original explanatory glyphs. [Knewave source](https://github.com/google/fonts/tree/main/ofl/knewave) · [OFL](../assets/grand-line/fonts/Knewave-OFL.txt) · [Simple Icons license](../assets/grand-line/icons/LICENSE.md) · [MCP source](https://github.com/simple-icons/simple-icons/blob/16.42.0/icons/modelcontextprotocol.svg)

## Build and maintenance

Run `npm ci`, `npm test`, `npm run render` and `npm run check:generated`. In Windows PowerShell use `npm.cmd` when needed. Open [the preview](../preview/p02.html) for layout, background and motion controls. All production output is generated from the existing validated snapshot and published through the existing journal. Data collection, credential isolation and workflow guards are unchanged. V2 retains `publishReadme: false` and the current checked-in snapshot while displayed for review. Follow the [production maintenance guide](maintenance.md) for eventual authorized cutover and recovery.

The narrow Arsenal trades vertical height for readability. Desktop uses six primary and ten supporting columns. At 600 CSS px and under, the narrow SVG uses four primary and five supporting columns, with the same technology inventory and accessible description. The voyage’s motion path, flag, wake and reveal run only with native SVG/CSS support. Its full static image includes a ship at rest and all contribution cells.

The V2 review branch was based on Grand Line review commit `6eb0fccd3545a7846ad2b5d1512a68b59ca1c87b`. Preserve that branch for rollback. The observed default branch at V2 kickoff was `e60314bdf8d3839daa141d2be5489fb5af2200fa`. Fetch and record fresh production refs before any authorized cutover.

## Payload and verification

Sizes are uncompressed SVG bytes selected by the browser. The four signs are shared across layouts.

| Asset | Normal or common | Reduced-motion alternative |
| --- | ---: | ---: |
| Hero | 373,028 | 372,711 |
| Wanted | 321,076 | 319,762 |
| Grand Voyage | 118,507 | 115,232 |
| Statistics | 4,334 | Shared |
| Arsenal | 73,900 wide / 73,620 narrow | Shared |
| Portfolio | 44,183 | Shared |
| Repositories | 44,859 | Shared |
| LinkedIn | 44,237 | Shared |
| Email | 44,143 | Shared |

Desktop selects 1,068,267 bytes in normal motion and 1,063,361 bytes in reduced motion. At narrow widths those totals are 1,067,987 and 1,063,081 bytes. All generated SVG files combined occupy 1,949,592 bytes. The eight original Inventor PNGs occupy 13,679,434 bytes, and the six distinct WebP derivatives occupy 586,568 bytes. The desktop layout is 1,896 SVG units tall, and the narrow layout is 2,176. Both keep transparent gutters between independently rounded modules.

Windows and a network-disabled Linux Node.js 24 checkout passed all 49 tests. Offline render and the 15-file generated check passed. All 13 assets decoded, parsed as XML, and used only embedded or local fragment resources. The workflow passed actionlint and the tracked credential-signature scan found no matches. The existing validated snapshot is unchanged and covers 2025-12-23 to 2026-12-22 UTC. The data collector and workflow are unchanged and no production dispatch was made.

## Hosted qualification

[Open the GitHub-hosted Inventor Captain README](https://github.com/Abhiix0/Abhiix0/blob/codex/inventor-captain-v2/README.md). The hosted visual inputs were verified at fd5d0f3. Follow-up changes update the local preview and documentation.

Chrome passed all sixteen combinations of 1280, 768, 390 and 320 CSS pixels, light and dark backgrounds, and normal and reduced motion. Nine selected images decoded per view. GitHub preserved the reduced-motion and narrow-viewport picture media rules. Static voyage captures stayed stable, with a maximum mean RGB channel difference below 0.05 on a 0-255 scale. The recordings show the poster opening once then floating, and the ship, flag and wake moving across the real calendar. The ship clears the card before reentry.

Six independent local module views were opened in Chrome. On hosted mobile, all four plank anchors passed pointer hit checks at three positions across each plank. The portfolio and repository URLs returned HTTP 200. The LinkedIn path matches configuration, and LinkedIn returned HTTP 999 for the automated check. Email remained a valid mailto anchor.

The review artifacts are in %TEMP%/inventor-captain-v2/.

| Artifact | Filename |
| --- | --- |
| Desktop | hosted-1280-dark-no-preference.png |
| Tablet | hosted-768-light-no-preference.png |
| Mobile | hosted-390-light-no-preference.png |
| Narrow reduced motion | hosted-320-dark-reduce.png |
| Individual reduced-motion modules | module-hero.png, module-wanted.png, module-voyage.png, module-statistics.png, module-arsenal.png, module-socials.png |
| Wanted arrival and float | wanted-hosted.mp4 (9.29 seconds) |
| Two hosted voyage cycles | voyage-hosted.mp4 (59.13 seconds) |
| Browser verification record | hosted-matrix.json |

Owner visual approval and a separate production authorization remain the release gates.
