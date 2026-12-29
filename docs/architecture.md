# Inventor Captain profile architecture

The Inventor Captain review branch uses Node.js 24 and native ES modules with zero npm dependencies. It publishes one canonical `README.md`. The six independently rendered modules are Hero, Wanted, Grand Voyage, Statistics, Arsenal and Social Links.

| Path | Responsibility |
| --- | --- |
| `config/profile.json` | Identity, existing navigation destinations, bounty multiplier, 32 curated technologies and the production cutover switch |
| `config/sections.json` | Module order and enable flags |
| `src/profile-sections.mjs` | Registry of module renderers, data dependencies, image dimensions, alternate sources and link metadata |
| `src/profile-composition.mjs` | GitHub-compatible image markup and links. A linked image with a fallback puts the whole picture inside one anchor |
| `src/renderers/` | Individual renderers, shared SVG and motion utilities, artwork embedding and shared canvas tokens |
| `assets/grand-line/animated/` | Hero, Wanted, Grand Voyage and Email |
| `assets/grand-line/static/` | Matching static fallbacks, Statistics, both Arsenal layouts and wooden sign assets |
| `assets/grand-line/artwork/`, `fonts/` and `icons/` | Original and optimized art, embedded type and local vector inventory under `assets/grand-line/` |
| `src/profile-pipeline.mjs` | Generated-file manifest, reference and fallback validation, refresh and offline checks |
| `src/profile-publication.mjs` | Journaled file replacement, worktree lock, rollback and recovery |
| `preview/p02.html` | Local interactive controls around the exact generated README markup |

Every artwork reference inside a published SVG is local to the document. The README sends the browser to the repository-relative image files. An explicit reduced-motion picture source selects the fully readable static image. The Arsenal uses a viewport picture source at 600 CSS pixels. The preview can also force the narrow or static sources for visual review.

## GitHub data and publication

`src/github-client.mjs`, `src/github-data.mjs` and `src/github-snapshot.mjs` collect and validate the authenticated contribution calendar and paginated owned public repository and language data. A ready `data/github.json` contains 365 ordered UTC dates, the reporting period, repository records and verified metric totals. Refreshes end on the last fully closed UTC day. A pending snapshot renders explicit placeholders. See [GitHub data](github-data.md).

`src/snapshot-view.mjs` derives Sunday-first calendar coordinates, byte-weighted language shares and exact integer bounty figures. The renderer formats the results and escapes text at output boundaries. The README supplies accessible descriptions for the output even when external-image SVG content is inaccessible to assistive technology.

The pipeline validates every generated image reference, matching animated and resting viewBoxes, and the presence of an external anchor around each navigation image. The generated manifest includes the README, SVGs and preview. A refresh adds the snapshot as the final replacement in the transaction. Failed collection or publication preserves the last successful data and generation. The guarded production workflow has separate data and publication credentials, one concurrency group, a strict changed-file allowlist and a stale-branch check. Publishing is enabled on production `main` and the workflow restricts writes to that branch. See [production maintenance and recovery](maintenance.md).

Run `npm ci`, `npm test`, `npm run render` and `npm run check:generated` on Node.js 24. Open `preview/p02.html` for independent module review. Windows PowerShell can use `npm.cmd` for each command.

See the [current design system](design-system.md) and [V2.1 review and measurements](inventor-captain-v21.md). The [V2 baseline](inventor-captain.md) and phase-numbered Grand Line documentation are historical.
