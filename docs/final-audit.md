# P06 final release audit

## Audit refs and scope

- Supplied cleanup archive base and verified development ref: `c9e3cac914a37eb85b683800fb1b07fc6bb74367`.
- Current production rollback reference: `472d3d689f0665830f744998d681503f547174a5` on `main`.
- Retained snake output reference: `9de5ada373a1bafb5e1e4d48815aa0dc685b7cae`.
- The initial checkout was clean. The archive was extracted outside the repository, its APPLY instructions reviewed, and the patch validated with `git apply --check --whitespace=error` before application.
- The review branch is [codex/grand-line-final-cleanup](https://github.com/Abhiix0/Abhiix0/blob/codex/grand-line-final-cleanup/README.md). `main` was six unique commits ahead of the common base when fetched. Preserve those changes during the approved integration.

## Cleanup and inventory

Only `README.md` is generated or published. The duplicate README, standalone legacy navigation variants, prototype renderer and command, P01 preview, and 17 obsolete Grand Line SVGs were removed. The current navigation assets still live under `assets/grand-line/static/p02/navigation/`. Unreferenced prototype drawing helpers and the inactive sign modes were removed after byte-comparing the outputs. The previous phase reviews now carry historical labels.

Tracked files changed from 129 to 110 and tracked SVGs from 36 to 19, including 16 active profile images. The removed paths accounted for 5,830,382 tracked bytes. All 16 current SVGs, the original PNGs, and the optimized artwork inventory matched their baseline bytes. The profile still measures 2,350 SVG units, and its normal, static and combined SVG payloads are 1,057,827, 1,048,853 and 2,094,689 bytes, respectively. Combined storage counts shared navigation assets once.

The live legacy banner, GIF, stats cards, old status script, and two legacy workflows remain available through the rollback window. Their retirement follows a successful production workflow run and public acceptance. The `output` branch is retained.

## Hosted visual qualification

Chrome ran 16 tests against the real GitHub file-rendered README, covering 1280, 768, 390 and 320 CSS pixels, dark and light themes, and both motion preferences. All ten selected images decoded in each view. The four navigation destinations matched configuration. Portfolio and GitHub repositories returned HTTP 200. LinkedIn matched the public profile sidebar and returned HTTP 999 for an automated fetch. The email anchor uses the configured `mailto:` URI.

A 50.6-second capture directly from the hosted image covered two full voyage cycles. The ship travelled across the calendar with its wake and compass reveal, then cleared the frame before reentry. Static selections remained pixel-identical in repeated captures. Review screenshots, the hosted browser matrix, the motion contact sheet and the recording are under `%TEMP%\grand-line-p06-review`.

## Data, workflow, and release gates

The existing validated snapshot covers 2025-12-23 through 2026-12-22 UTC and still reports 2,470 contributions, 247 active days, a 47-day streak, 31 public source repositories and 44 stars. Its SHA-256 remains `ddf57b09ff7837935c78a370a314d693b07802a9500c7fd74f06af32a7224573`. The staged refresh now collects through the latest fully closed UTC day while retaining the real retrieval timestamp. When the period and validated data are identical, the existing published timestamp is retained, avoiding a timestamp-only commit.

The production workflow retains its 02:23 UTC daily and manual schedule, offline read-only preflight, actual-main restriction, least-privilege Git writer, separate GraphQL credential, serialized writes, exact manifest and journaled publication. Actionlint passed. Windows and an offline Linux Node.js 24 checkout passed all 48 tests. Offline regeneration changed zero generated files, all 18 outputs verified, 16 SVGs parsed as XML, and the tracked-file credential signature scan reported no matches.

The owner gave final merge approval conditional on configuring and qualifying `PROFILE_DATA_TOKEN` with the approved public contribution scope. GitHub metadata reports the secret absent at audit. `publishReadme` remains false. The fresh production snapshot, merge, preflight and first publishing run, public Grand Line acceptance, and post-deployment cleanup are pending. The current public profile remains the legacy release. The [maintenance runbook](maintenance.md) covers qualification, commands, and recovery.

## Rollback

Immediately before the eventual cutover, fetch and record fresh `main`, review, and `output` refs and confirm legacy workflow states. To roll back an approved deployment, pause the new workflow, allow any in-flight publication to finish, revert subsequent cleanup and publishing commits as appropriate, then revert the cutover with its previous default-branch parent. Restore required legacy files and workflow states and check the public profile. See [rollback steps](maintenance.md#rollback).
