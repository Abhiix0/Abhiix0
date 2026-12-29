# P04 — Motion, Identity & Visual Polish Review

> Historical phase record. Paths and commands describe that phase. See [current maintenance](maintenance.md) and the [final audit](final-audit.md).

## Animation architecture

P04 introduces a reusable, self-contained SVG/CSS motion system in [`src/renderers/motion.mjs`](../src/renderers/motion.mjs) and safe `<style><![CDATA[...]]></style>` support in [`src/renderers/svg.mjs`](../src/renderers/svg.mjs).

- **Pure CSS/SVG motion**: No JavaScript, no inline event handlers, no `foreignObject`, and no external network requests inside generated SVGs.
- **Resting-first design**: Every SVG renders its complete final resting state by default; animations are enabled only inside `@media (prefers-reduced-motion: no-preference)` and explicitly disabled inside `@media (prefers-reduced-motion: reduce)`.
- **Dual-variant generation**: [`src/profile-composition.mjs`](../src/profile-composition.mjs) emits both `assets/grand-line/animated/<section>.svg` and `assets/grand-line/static/<section>.svg` from identical renderer inputs, paired via `<picture>` and `<source media="(prefers-reduced-motion: reduce)">` in `README.grand-line.md`.
- **Contract validation**: [`src/profile-pipeline.mjs`](../src/profile-pipeline.mjs) (`validateReadmeAssets`) validates all `<img src>` and `<source srcset>` references, rejects unsafe paths or unreferenced generated files, and fails if any `<picture>` lacks a resolving static fallback. [`src/profile-publication.mjs`](../src/profile-publication.mjs) includes both `animated/` and `static/` paths in its journaled atomic publication.

## Motion tokens

| Motion | Token | Duration | Easing | Behavior |
| --- | --- | --- | --- | --- |
| Hero atmosphere | `heroAtmosphere` | `15s` | `cubic-bezier(0.45, 0.05, 0.55, 0.95)` | Infinite gentle drift (gulls, wind) |
| Hero waves | `heroWave` | `12s` | `cubic-bezier(0.45, 0.05, 0.55, 0.95)` | Infinite wave highlight drift |
| Contribution ship voyage | `shipVoyage` | `24s` | `linear` | Infinite bounded horizontal sail |
| Contribution ship rocking | `shipRocking` | `4.2s` | `cubic-bezier(0.45, 0.05, 0.55, 0.95)` | Infinite waterline pitch (`-1.5deg` to `+1.3deg`) |
| Contribution ship wake | `shipWake` | `2.8s` | `cubic-bezier(0.45, 0.05, 0.55, 0.95)` | Infinite stern foam pulse |
| Wanted-poster stamp | `wantedStamp` | `0.75s` | `cubic-bezier(0.22, 1, 0.36, 1)` | One-time (`1 forwards`) seal settle |
| Map navigation routes | `mapRoute` | `16s` | `linear` | Infinite `stroke-dashoffset` flow |
| Map compass movement | `compassDrift` | `20s` | `cubic-bezier(0.45, 0.05, 0.55, 0.95)` | Infinite subtle compass oscillation |
| Language-bar reveal | `languageReveal` | `1.25s` | `cubic-bezier(0.16, 1, 0.3, 1)` | One-time (`1 forwards`) clipped `scaleX` reveal |
| Footer atmosphere | `footerAtmosphere` | `12s` | `cubic-bezier(0.45, 0.05, 0.55, 0.95)` | Infinite sunset shimmer and wind drift |

## Section-specific techniques

1. **Hero (`renderHero`)**: Preserves the original flattened navigator illustration and stationary typography while adding subtle supplementary SVG layers for drifting seabirds, wind lines, and foreground turquoise wave highlights.
2. **Wanted Poster (`renderWanted`)**: Places the original `abhiix0Emblem` crimson wax seal beside the bounty ribbon with a one-time downward settle and impact ring (`0.75s`). The portrait, biography, and bounty value remain stationary and legible throughout.
3. **Navigation (`renderNavigationSign`)**: All four wooden signs (`Portfolio`, `Repositories`, `LinkedIn`, `Email`) remain static, paired 50% tiles with keyboard focus outlines in the local preview.
4. **Contribution Log (`renderContributionLog`)**: Clips the ship corridor (`x: 18..982`, `y: 490..740`) below the parchment reporting metrics. Nested groups separate horizontal voyage (`voyage-travel`), vertical bobbing (`voyage-bob`), waterline rocking (`voyage-rock`), and stern wake (`voyage-wake`). The loop starts and ends at the resting coordinate (`x = 650`) and wraps invisibly outside the `<clipPath>` (`26.31%` -> `26.32%`), preserving all 365 UTC contribution cells and totals untouched.
5. **Grand Line Map (`renderGrandLineMap`)**: Overlays a golden dashed `stroke-dashoffset` flow along the existing route, gently oscillates both compass roses, and adds the `abhiix0Emblem` in the lower-right chart cartouche while keeping all five island vignettes and technology labels stationary.
6. **Captain's Log (`renderCaptainLog`)**: Reveals the accurately proportioned language byte bar once via a clipped `scaleX(0.02 -> 1)` transform, keeping all metric totals, language labels, percentages, and refresh date stationary. Empty language states and pending snapshots skip the reveal.
7. **Footer (`renderFooter`)**: Adds gentle golden sunset water reflection shimmers and subtle wind accents over the horizon without disturbing the navigator silhouette or closing typography.

## Original ABHIIX0 emblem

[`src/renderers/emblem.mjs`](../src/renderers/emblem.mjs) defines `abhiix0Emblem(x, y, scale, { variant })`, an original nautical crest combining a compass-notched ring, crossed coding quills (`X`), and a central navigator ring (`0`) in dark ink (`#241D18`), parchment (`#E9D4A5`), gold (`#E5AF39`), and crimson (`#C72D32` / `#792B24`). It is used as the Wanted Poster seal (`variant: 'seal'`) and the Grand Line Map cartouche (`variant: 'compass'`).

## Asset size measurements

| Asset group | Measured size |
| --- | ---: |
| Regular-motion README payload (6 animated SVGs + 4 nav SVGs) | 3,842,912 bytes (~3.66 MiB) |
| Reduced-motion README payload (6 static SVGs + 4 nav SVGs) | 3,833,657 bytes (~3.66 MiB) |
| Motion CSS/vector overhead across all 6 animated SVGs | +9,255 bytes (+0.24%) |
| Largest individual SVG (`animated/grand-line-map.svg`) | 1,069,927 bytes |
| Total generated P04 SVG storage (animated + static + nav) | 7,664,598 bytes |
| Original PNG artwork (7 files, unchanged) | 21,772,946 bytes |
| Optimized WebP derivatives (11 files, unchanged) | 2,292,322 bytes |

**Storage trade-off**: Because GitHub README `<img>` and `<picture>` assets must be self-contained, both `animated/` and `static/` SVG variants embed the same optimized WebP artwork (~3.8 MB each, ~7.66 MB total on disk), while only one variant (~3.84 MB) is downloaded per viewer depending on `prefers-reduced-motion`.

## Browser verification & motion recordings

- Verified `preview/p02.html` and external `<img>` rendering in headless Chrome (`1280px` dark/light/reduced-motion, `768px` tablet, `390px` mobile, `320px` narrow mobile): zero horizontal overflow (`overflowX: false`), all 10 images decoded (`imagesDecoded: true`), and `<picture>` switched cleanly to `static/*.svg` under `prefers-reduced-motion: reduce`.
- Motion recordings (`.webm`) and keyframe captures are stored in the conversation scratch directory under `scratch/recordings/` and `scratch/browser-verify/`.

## Known compatibility limitations & P05 prerequisites

- **GitHub-hosted rendering**: Local Chrome verification confirms external `<img>` and `<picture>` behavior, but GitHub's Camo proxy, HTML sanitizer, and SVG CSP may alter `<picture>`/`<source>` handling or strip `<style>` inside SVGs. GitHub-hosted branch-preview verification is required in P05 before replacing the live `README.md`.
- **Owner decisions pending**:
  1. Approval of the proposed biography update in `config/profile.json`.
  2. Approval of curated technology map additions (`Rust`, `Tauri`, `MCP`, `LLM-based development`, `AI agents`) in `config/profile.json`.
