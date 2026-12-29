# P05 release log — The Final Voyage

> Historical phase record. Paths and commands describe that phase. See [current maintenance](maintenance.md) and the [final audit](final-audit.md).

## Starting audit

- Repository `Abhiix0/Abhiix0`, authenticated GitHub account `Abhiix0`, default branch `main`.
- Clean development checkout `538480c68cb3118f875aa473f0960ac0db1d741f`.
- Audited remote `main` was `472d3d689f0665830f744998d681503f547174a5`, six commits unique to main and 35 unique to development. The six main-only commits changed the legacy stats cards.
- Audited remote `output` was `9de5ada373a1bafb5e1e4d48815aa0dc685b7cae`. Repository and Pages API metadata reported Pages disabled. Known external consumers beyond the legacy profile could not be verified exhaustively.
- Both legacy workflows were active. Latest successful runs at audit were [Generate Snake](https://github.com/Abhiix0/Abhiix0/actions/runs/52233807174) and [Update GitHub Profile Stats](https://github.com/Abhiix0/Abhiix0/actions/runs/52222449189). GitHub’s branch endpoint reported `main` unprotected, with no returned active rules at audit. Recheck constraints and refs immediately before cutover.
- The checked-in snapshot SHA-256 is `ddf57b09ff7837935c78a370a314d693b07802a9500c7fd74f06af32a7224573`. The 2025-12-23 to 2026-12-22 UTC snapshot reports 2,470 contributions, 247 active days, a 47-day longest streak, 31 public source repositories and 44 stars. The candidate continues to use that snapshot.
- Baseline passed 46 tests, checked 18 generated outputs and rendered offline with zero changes.

## Creative changes

The 24-second voyage keeps its CSS motion path and hull-oriented wake. The route has more clearance near the top of the water and exits farther beyond the right edge. A subtle original silhouette passes beneath the calendar cells. A custom needle instrument aligns as the ship reveals a gold line and a receding seafoam ring. These effects require CSS path support and leave all 365 contribution dates and counts intact. The wanted seal adds subdued manga impact strokes around the existing paper impression. The hero and sunset keep their approved atmosphere. Technology type is larger, and a last unpaired label can use its full group width. The two-column stack gains 30 SVG units.

| Measurement | P04.5 | P05 candidate |
| --- | ---: | ---: |
| Normal SVG bytes | 1,048,658 | 1,057,827 |
| Reduced SVG bytes | 1,041,571 | 1,048,853 |
| Combined SVG storage, shared signs once | 2,078,238 | 2,094,689 |
| Height at 1000-unit width | 2,320 | 2,350 |
| Largest SVG | 492,589 | 492,589 |

The normal-motion increase is 9,169 bytes, about 0.9%. The profile adds vectors and uses the same source artwork and optimized rasters.

## Generation and automation

The staged cutover flag `publishReadme` is `false`. With it enabled, one composition produces both identical READMEs, the SVGs and preview; a refresh replaces the validated snapshot last. The lock and journal cover both READMEs and the assets. Tests inject a snapshot replacement failure and recover an interrupted live README transaction.

The [workflow](../.github/workflows/update-voyage.yml) is pinned to official checkout v7.0.1 and setup-node v7.2.0 release commit SHAs and runs on Ubuntu with Node.js 24. Manual preflight is offline with `contents: read`. Publication is limited to the actual default branch `main` in this repository, with `contents: write`, serialization and no cancellation of an in-progress run. The data step requires a separately qualified `PROFILE_DATA_TOKEN`. The built-in workflow token handles checkout and push. The publisher derives its exact allowlist from the canonical production manifest, refuses unexpected changes and stale refs, and never force-pushes. A changed refresh timestamp is intentionally publishable. See the [maintenance runbook](maintenance.md).

## Cleanup inventory

| Paths | Dependency and decision |
| --- | --- |
| `.github/workflows/snake.yml`, `.github/workflows/update-stats.yml` | Both enabled on `main`. Keep until a verified successful production regeneration and owner cleanup approval. |
| `assets/banner.png`, `assets/builder.gif`, `profile/stats.svg`, `profile/top-langs.svg` | Referenced by the live legacy README. The stats workflow also writes the two cards. Keep through the rollback window. |
| `assets/banner.svg`, `assets/hehe.jpg` | No in-tree production reference found. Keep until consumer checks and cleanup approval. |
| `scripts/update_status.py`, `data/current_project.txt` | Dormant updater and its input. No current scheduler or README markers found. Retire as a pair after cleanup approval. |
| `assets/grand-line/static/p01/` | Used by the archived preview, regeneration script and P01 tests. Keep with the documented archive renderer. |
| `assets/grand-line/static/p02/`, `assets/grand-line/static/p03/` | Keep the four live navigation paths under `static/p02/navigation/`. Historical panels can be considered individually after approval. |
| Source PNGs and optimized artwork | Retain. Source illustrations support maintenance and the independent integrity checks. |
| `output` branch | The live legacy README still references both snake animations. Retain through rollback. Remote deletion requires separate approval. |

## Release gates

| Gate | Status |
| --- | --- |
| Final candidate implementation | Implemented on development |
| Local and Linux qualification | Passed on Windows and offline Linux Node.js 24 |
| Hosted qualification | Passed for the development README |
| Final visuals, visibility and cutover | Owner approved, conditional on a qualified production credential |
| First production regeneration and public-profile acceptance | Pending |
| Legacy cleanup | Pending successful production verification and owner approval |

The audit refs above are recovery evidence, not a frozen deployment plan. Record fresh default, development and output SHAs at cutover and use the [rollback procedure](maintenance.md#rollback).

## Local verification record

Windows and Linux passed all 48 native tests. The Linux archive ran in the official Node 24 Bookworm container with networking disabled. Both platforms installed from the existing lockfile, regenerated with zero candidate changes and verified all 18 generated outputs. The production fixture verified 19 outputs and byte-equivalent READMEs. The workflow passed actionlint. The publisher was exercised against a temporary Git remote for successful publication, identical output, unexpected files and a stale production tip. The real production command refused a pre-cutover checkout before using a token.

Local review files are under `%TEMP%\grand-line-p05`. The voyage recording `recordings/contribution-log.mp4` covers two 24-second cycles. `recordings/wanted.mp4` shows the one-time seal impression. Full-profile captures include desktop, tablet, mobile and narrow reduced-motion variants. The public live README, snapshot, original PNGs and legacy workflow files were held at the audited baseline during pre-release work.

## Hosted qualification and owner approval

The hosted development README at `55c0969cd5615ac2ac57b9b9c6b46192a4c135db` was verified in Chrome on GitHub. Tested 1280 px in dark normal motion and light reduced motion, 390 px in light normal motion and dark reduced motion, and 320 px in light reduced motion. All ten images decoded at each setting, all four anchors kept their configured destinations, and all six picture sources retained the reduced-motion attribute. The animated voyage changed across captures on desktop and mobile. Its static counterpart was pixel-identical across repeated captures at each reduced-motion width. This verifies branch-file rendering. The new composition has yet to be accepted on the actual public profile page.

The audited ready snapshot matched 364 of 365 dates against the later signed-out calendar. The only difference was its originally partial final day, 2026-12-22. A separate read-only authenticated GraphQL query for the latest closed UTC period matched the public calendar on all 365 dates from 2025-12-28 through 2026-12-27 and successfully collected public repository and language data. Repository secret metadata confirmed that `PROFILE_DATA_TOKEN` was absent. The owner approved the final visuals, public visibility and cutover once that separate credential is configured and qualified. The candidate snapshot was left intact.

Hosted screenshots and the image-selection matrix are in `%TEMP%\grand-line-p05`. The current public profile still rendered its legacy banner and stats during the audit. Recheck the actual remote refs, permissions and legacy run status at cutover. The first production dispatch, public acceptance and cleanup await the remaining credential gate.

The immutable hosted voyage SVG matched the local file byte for byte. GitHub served it as `image/svg+xml` with an ETag and a 300-second cache lifetime. The Linux cutover rehearsal merged the audited default branch with the verified candidate, enabled the flag in the disposable checkout, and produced identical live and candidate READMEs. All 48 tests and the 19-output check passed in cutover mode. The missing credential stopped the simulated production refresh, and a first-parent revert restored the exact audited default-branch tree.

For visual review, the hosted screenshots are `hosted-1280-dark-no-preference.png`, `hosted-390-light-no-preference.png` and `hosted-320-light-reduce.png`. The local MP4s include the 49.50-second voyage and 2.21-second wanted seal, together with hero, technology, language reveal and footer recordings.
