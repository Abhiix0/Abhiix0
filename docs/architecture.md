# Grand Line repository architecture

The repository is the public GitHub profile for `Abhiix0` and will contain the source and published assets for **The Grand Line of Code**. P00 introduces a private npm package on Node.js 24 and native ES modules. There are no npm runtime or development dependencies. The public README and its generators continue to use their existing files during development. See the [legacy audit and migration plan](legacy-audit.md).

| Path | Responsibility |
| --- | --- |
| `README.md` | GitHub profile entry point. The legacy README remains live until the explicit `publishReadme` cutover. After cutover it is generated from the same composition as the retained candidate. |
| `README.grand-line.md` | Generated motion-aware candidate in the approved seven-section order. |
| `config/profile.json` | Editable identity, optional biography metadata, navigation destinations, bounty multiplier and categorized technology lists. |
| `data/github.json` | Versioned GitHub snapshot. The pending or validated ready GitHub snapshot. |
| `src/config.mjs` | Module-relative JSON loaders and validators for the profile and both snapshot states. |
| `tests/config.test.mjs` | Native Node tests for the loaders and validation rules. |
| `tests/p01.test.mjs` | Native Node tests for artwork integrity, SVG metadata and deterministic output. |
| `tests/p02.test.mjs` | Candidate ordering and links, repeated output, and isolated calendar and language fixtures. |
| `assets/grand-line/artwork/` | The seven supplied PNG originals, optimized WebP derivatives and an export inventory. |
| `assets/grand-line/links/` | The four standalone wooden navigation signs. The surrounding HTML or Markdown supplies each destination. |
| `assets/grand-line/static/p01/` | Generated hero, poster, island studies, ship and ocean study, and footer for visual review. Current standalone fallback images are in the root of `static/`. |
| `src/renderers/` | Native ES modules for theme tokens, SVG documents, photo embedding, decorative primitives and prototype composition. |
| `assets/grand-line/static/p02/` | Historical static panels and the current paired wooden navigation signs. |
| `assets/grand-line/animated/` and `assets/grand-line/static/` | Current motion and resting variants, with identical viewBoxes per section. |
| `assets/grand-line/icons/` | Small vendored Simple Icons path inventory, license and disclaimer. |
| `src/snapshot-view.mjs` | Pure snapshot presentation logic for calendar coordinates, metrics, and language byte shares. |
| `src/github-client.mjs`, `src/github-data.mjs`, and `src/github-snapshot.mjs` | Authenticated GraphQL requests, paginated data acquisition, and validated snapshot normalization. |
| `src/profile-pipeline.mjs` and `src/profile-publication.mjs` | Offline generation checks, refresh orchestration, and journaled worktree replacement. |
| `src/profile-composition.mjs` and `src/profile-preview.mjs` | Candidate HTML assembly and a local preview wrapper around that same markup. |
| `preview/p01.html` and `preview/p02.html` | The P01 studies and complete P04.5 candidate, using generated SVG files. |
| `.github/workflows/` | Existing legacy workflows in P00. `update-voyage.yml` prepares guarded daily and manual production regeneration. |

Create the planned directories when they receive their first real files. SVGs published in the README must contain their own visual resources. Use original supplied art, embedded visual resources where needed, and SVG/CSS for motion. Keep profile links in the README around the image so a browser can open them in GitHub's image presentation. See the [design system](design-system.md), [P01 visual review](visual-preview.md), and [P02 static profile review](p02-review.md).

## Curated configuration

`githubUsername`, `displayName` and `headline` are required nonempty strings. `biography` is optional metadata. `links.portfolio`, `links.repositories` and `links.linkedin` are absolute HTTPS URLs without credentials. `links.email` is a plain email address used in the `mailto:` link. `bountyMultiplier` is a positive safe integer, initially 1,000,000. `technologyCategories` is an ordered list with at least one category. Each category has an `id`, `domain` and nonempty `technologies` list of `{ id, name }` objects. IDs use lowercase letters or digits with optional hyphen separators. Category IDs are unique among categories. Technology IDs are unique across all categories. The six curated groups are Languages, Frontend, Backend & Databases, AI & Agents, Systems & DevOps, and Developer Tooling & Testing.

Load and validate the config before rendering. Escape curated and GitHub-sourced text at the SVG or README output boundary. The configured repository link opens the public repository tab for the GitHub identity. The portfolio comes from the published GitHub website field, and the email and LinkedIn destinations come from the legacy README.

## GitHub snapshot contract

The `schemaVersion: 1`, `status: "pending"` shape keeps `fetchedAt`, `period`, `contributions` and `repositories` explicitly null. It renders an empty contribution ocean, a pending bounty, and unavailable metrics. P03 validates the ready shape, including its derived values. See the [implemented GitHub data contract](github-data.md).

| Field | Ready snapshot |
| --- | --- |
| `schemaVersion`, `status` | Version 1 and `"ready"`. |
| `username`, `fetchedAt` | Configured account and ISO 8601 UTC timestamp for the successful retrieval. |
| `period` | `{ startDate, endDate }` with inclusive dates in `YYYY-MM-DD`. Use the UTC date at fetch start as `endDate` and subtract 364 UTC calendar days for `startDate`. The final day can be partial. |
| `contributions` | Array of exactly 365 `{ date, count }` entries in ascending date order, including actual zero-count days. Counts come from GitHub's contribution calendar as visible publicly for `Abhiix0`. Use only days inside the defined period. |
| `repositories` | Array of owned public repositories excluding forks. Keep `{ id, name, archived, stars, languages }` for each, with `languages` an array of `{ name, bytes, color }` from the repository's language connection. Sort repos by ID and languages by name for stable output. |
| `metrics`, `languageTotals`, `languageDistribution` | Recomputed activity and public-repository metrics, all aggregated nonzero language bytes, and the ranked display shares in tenths of a percent. |

Compute total contributions by summing daily counts, active days by counting entries above zero, and longest streak by counting consecutive positive dates within the period. Count original public repositories from the validated list. Sum their current star counts and calculate language shares using summed language bytes across that same list. The repo-based metrics describe the snapshot at fetch time. A repository with no detected language has an empty list. If the combined byte count is zero, show a no-language-data state.

Bounty = annual contributions × 1,000,000 with the configured default multiplier. It is a fictional profile score. Derive it from the same annual total and use exact integer arithmetic for formatting.

## Fetch, render and publish

1. Load the curated config. Query the GitHub GraphQL contribution calendar and repository inventory for the configured user. Confirm the response matches that user and public visibility, including GitHub's own treatment of visible restricted-activity counts. Never expose private repository names, events or other private data.
2. Follow `pageInfo.hasNextPage` and `endCursor` for the repository inventory and each repository's language list. Reject stalled cursors, duplicated repository IDs or languages within a repository, missing or duplicated calendar dates, and invalid counts or bytes. Validate all dates and nonnegative safe integers before deriving metrics. Treat partial GraphQL responses, null required fields and HTTP failures as failed requests. Apply bounded retries to transient failures and respect GitHub rate-limit responses.
3. Keep the GraphQL token in Actions secrets or inject it via an environment variable for authorized local runs. Use the least access that produces the verified public view. Grants for publishing belong in the workflow's publishing context. Keep credentials out of logs, fixtures, snapshots, artwork and Git.
4. Build and validate the complete candidate snapshot and all SVGs in a staging location. Use stable ordering and deterministic rendering for the same inputs. Verify that every README reference resolves and each motion pair has the same viewBox. Keep the SVGs self-contained. The local preview embeds the exact generated candidate markup. On any fetch, validation, rendering or publication failure, keep the last successful published snapshot and assets. If there has never been a successful fetch, keep the pending state.
5. The production workflow serializes scheduled and manual runs with one Actions concurrency group. Publish the validated snapshot and generated artifacts in one normal commit. Skip an empty diff. If the target branch moved during a run, discard the stale publication attempt and regenerate from the latest commit. Use the [legacy migration plan](legacy-audit.md) for cutover and rollback.

From the repository root run `npm ci`, `npm test`, `npm run render`, `npm run check:generated`, `git diff --check` and `git status --short`. See the [P04.5 review](p04.5-review.md) for preview controls and compatibility checks. In Windows PowerShell, `npm.cmd` invokes the same npm commands when script execution policy blocks the npm PowerShell shim.

See [production maintenance](maintenance.md) for the cutover switch, exact-file publishing guard, data credentials and rollback.
