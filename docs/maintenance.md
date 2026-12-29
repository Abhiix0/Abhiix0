# Grand Voyage maintenance

The Inventor Captain profile composes six independent SVG modules from the validated GitHub snapshot and the canonical `README.md`. Edit identity, navigation, bounty multiplier and technology groups in `config/profile.json`. Keep category and technology IDs unique across the profile. Local SVG icon paths and their licenses live under `assets/grand-line/icons/`. The approved illustration inventory is `assets/grand-line/artwork/inventor/inventory.json`. Refreshing uses the checked-in WebP derivatives. See the [production cutover record](inventor-captain-release.md).

## Offline generation

Use Node.js 24 from the repository root.

```sh
npm ci
npm test
npm run render
npm run check:generated
```

Use `npm.cmd` in PowerShell if the npm script shim is blocked. Open `preview/p02.html` for normal and reduced motion. Historical P01 studies are preserved in Git history.

The only generated README is `README.md`. Production `main` has `publishReadme` enabled and requires the qualified data credential for a refresh. Offline rendering works from the checked-in snapshot. `npm run check:generated` verifies the README and assets against that snapshot. A refresh replaces the snapshot last.

## Animation and artwork

Edit timing tokens in `src/renderers/motion.mjs`. The 28-second Voyage lives in `src/renderers/contribution.mjs` and gates synchronized effects on motion-path support. The 12-second poster roll is in `src/renderers/bounty.mjs`, and the 14-second Email hinge is in `src/renderers/navigation.mjs`. Hero motion lives in `src/renderers/hero.mjs`. The Arsenal uses six primary and seven supporting columns on desktop, and three primary and four supporting columns on narrow screens. Regenerate and check both motion preferences in external-image mode after changes.

## Data credentials

Set the repository secret `PROFILE_DATA_TOKEN` in **Settings → Secrets and variables → Actions** once an owner approves the intended visibility and verifies the credential. Use a least-privileged, read-capable credential whose contribution view agrees with the intended public profile. The production job uses this credential only in the GraphQL refresh step. The built-in workflow token handles the checkout and normal Git push using job-level `contents: write`; read-only preflight uses `contents: read`. No token value belongs in a prompt, issue, README, or commit.

For credential qualification, compare public contribution dates against the signed-out profile view and identify an independent reference credential with the intended visibility. In a trusted process, set the proposed credential as `PROFILE_DATA_TOKEN` and the independent one as `PROFILE_REFERENCE_TOKEN`. Run `npm run data:compare`. It compares all daily counts and public repository, star and language data over the same closed UTC period. It writes no data and prints no counts. A mismatch requires investigating visibility and data changed during the comparison. Use this check for a rotated credential before updating the repository secret. Repository-scoped workflow tokens require the same qualification before being considered for data collection. Production refresh stops if its configured credential is missing, invalid or expired.

For an authorized local refresh on a production checkout, run `npm run data:refresh` with `PROFILE_DATA_TOKEN` injected into that process. On the release branch, qualify and inject `PROFILE_DATA_TOKEN` before refreshing with `npm run data:refresh`, then enable `publishReadme` and review the generated commit. Refreshes end on the last fully closed UTC day. Offline commands use no API credential.

Check the production credential's expiry in the issuing account's GitHub token settings. Actions secret metadata records when the secret was updated. Before expiry, qualify a replacement against the independent public reference, update the repository secret, then dispatch a publishing run on `main` and confirm its result. Revoke the previous credential after the replacement succeeds. A missing, invalid or expired credential stops refresh and leaves the last successful publication in place.

## GitHub Actions

After cutover, open **Actions → Refresh Grand Voyage → Run workflow** on `main`. Leave **publish** unchecked for an offline preflight, or check it to perform the authorized production refresh. A publishing dispatch on another branch is skipped. The daily schedule is 02:23 UTC / 07:53 IST. GitHub can delay scheduled jobs and disables schedules on inactive public repositories after 60 days. [Scheduled event behavior](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

Open the run summary to see the reporting period, validated totals, successful refresh time, change count and publication commit. When the reporting window, contributions and repository data are identical, the existing published snapshot timestamp is preserved. An identical worktree produces no commit. Pending and running writers share one concurrency group. The running writer is allowed to finish. A stale starting SHA causes a safe abort, and the normal push rejects changes that race after the last remote check.

For a failed run, start with the first failed step. Replace invalid or expired credentials through Actions secrets. Review GraphQL permission and visibility differences before changing credentials. For stale-branch errors, dispatch from the newest `main` rather than retrying an old run. For a rejected push, inspect branch rules and workflow permissions. Use an owner-approved PR-based publishing design if direct writes are prohibited. On an interrupted local publication, wait for any live process to exit, run `npm run data:recover`, then rerun the generated-file check. Keep the staging directory until recovery has finished.

## Rollback

1. Disable **Refresh Grand Voyage** on the Actions page and wait for any current publication to finish. Record the actual `main` tip and compare it with the approved cutover, the latest automated commit and any cleanup commits in the [production release record](inventor-captain-release.md).
2. On a fresh integration branch from current `main`, revert cleanup commits first if cleanup landed. This restores files the old README and workflows may need.
3. Revert automated profile data publications after the cutover in newest-first order as needed to restore coherence. Revert the cutover commit with `git revert -m 1 <cutover-merge-sha>` if it was a merge with the previous default branch as first parent, or `git revert <cutover-sha>` for an ordinary commit. Inspect the resulting README and asset set against the pre-cutover tree. Keep unrelated changes.
4. Use the repository’s approved merge or PR path to publish the rollback. Restore the legacy workflows from the recorded pre-cutover commit if necessary, then re-enable them only once their files and assets are available. The snake `output` branch is part of the legacy rollback surface.
5. Open the actual public profile and verify the restored images, links and workflow state. Keep the new scheduler disabled until the release issue is resolved.
