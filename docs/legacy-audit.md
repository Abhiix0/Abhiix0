# Legacy profile audit

> Historical phase record. Paths and commands describe that phase. See [current maintenance](maintenance.md) and the [final audit](final-audit.md).

P00 started from the clean local `Revamp` branch at `6bf40d9` (Banner revamp with new theme). Local `main` and the initial `origin/main` ref pointed to the same commit. A fetch found the published `main` at `e3aa8e6`, with changes to the README and the two generated stats cards. P00 merged those upstream commits into its development branch to preserve the published composition. The fetched `origin/output` at `13a2df5` contains both snake variants and `.nojekyll`.

| Item | Baseline and dependencies | Migration |
| --- | --- | --- |
| `README.md`, `assets/banner.png`, `assets/builder.gif` | Published composition, banner and contact illustration. The README also links to two local stats cards and both snake variants. | Preserve through development. Replace the README at P05 cutover. Keep its assets through the rollback window. |
| `assets/banner.svg`, `assets/hehe.jpg` | Tracked artwork without a reference in the current README or workflows. | Keep through P00. Check for consumers before removing them at P05. |
| Skill Icons, Shields.io, two Vercel endpoints and Readme Typing SVG | Remote images supply skill and contact badges, streak and activity graph, and typing messages. | Preserve until cutover. Grand Line illustrations and GitHub data will replace the image services. Retain the contact destinations. |
| `.github/workflows/update-stats.yml` and `profile/*.svg` | Scheduled daily at 00:00 UTC and manually dispatchable. Uses `actions/checkout@v6`, `stats-organization/github-readme-stats-action@v2` and `secrets.GITHUB_TOKEN` with content write permission. Commits the stats and language cards. | Keep running through cutover. Retire after the replacement's first successful regeneration and public render verification. |
| `.github/workflows/snake.yml` and the `output` branch | Scheduled daily at 00:00 UTC and manually dispatchable. Uses `actions/checkout@v4`, `Platane/snk@v3` and `peaceiris/actions-gh-pages@v4` with `secrets.GITHUB_TOKEN`. Publishes light and dark snake assets to `output`. | Keep both through cutover. Check for consumers and whether Pages relies on the branch. Keep the branch through the rollback window. |
| `scripts/update_status.py` and `data/current_project.txt` | Dormant Python updater reads GitHub public events via `requests` and the current-project text file. The README no longer has its status markers. Its workflow was removed in `90809dd`. | Keep both in P00. Retire together in P05 after checking for external callers. |

The current README publishes the contact email and LinkedIn URL. README history contains a commented portfolio example with a placeholder address. The public GitHub profile lists [abhiix0.dev](https://abhiix0.dev), which returned HTTP 200 with a developer portfolio page. The repositories destination is GitHub's repository tab for the configured handle.

## Published profile checks

The public profile returned HTTP 200 and displays The Arsenal, The Training Arc and The Crossover from the upstream README. Of the 18 remote image URLs in that README, 17 returned HTTP 200 with image content, including both snake variants. The third-party contribution streak image returned HTTP 500. Its reference stays in place until cutover.

GitHub reported successful scheduled runs for [Generate Snake #247](https://github.com/Abhiix0/Abhiix0/actions/runs/50731665798) and [Update GitHub Profile Stats #38](https://github.com/Abhiix0/Abhiix0/actions/runs/50721663363).

## Cutover and rollback

1. Prepare the replacement README and its generated assets on the development branch. Test the README, asset URLs and fallbacks in GitHub's rendered view before publication.
2. Record the current default-branch and `output` revisions. Publish the new README, assets and regeneration workflow together so every image reference resolves. Keep the legacy generators and assets available during verification.
3. Verify a successful regeneration on the default branch and recheck the public render. Disable the legacy schedules after this checkpoint. Remove obsolete files in a separate cleanup after the rollback window and consumer checks.
4. If cutover fails, revert the cutover and any retirement commits that have landed. Restore the previous README and schedules. Restore the recorded `output` revision only if the old asset URLs need it and branch recovery is authorized.
