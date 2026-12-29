# Inventor Captain production release

The Inventor Captain profile went live on 2026-12-29. GitHub merged the qualified 16-case review candidate through [release PR #1](https://github.com/Abhiix0/Abhiix0/pull/1). The exact release merge is `e085537303fdea7cbbe0dab876fb9cf744e56d5a`. The rollback baseline is `e60314bdf8d3839daa141d2be5489fb5af2200fa`. [Public profile](https://github.com/Abhiix0)

## First production refresh

The owner qualified the production and independent reference credentials locally. GitHub confirmed the production Actions secret was registered. The approved candidate's 365 daily counts matched the signed-out calendar. The new workflow authenticated with the registered secret after cutover and completed collection, snapshot validation, generation, tests and normal Git publication. [First successful run](https://github.com/Abhiix0/Abhiix0/actions/runs/52575442546)

Publication commit `e6b373090861732cc2207fc6a391a94d6d1a208c` updated exactly eight permitted files: the snapshot, README, preview, both Wanted SVGs, both Voyage SVGs, and the Statistics SVG. The automated snapshot covered 2025-12-29 to 2026-12-28 UTC and again matched all 365 dates and daily counts in the signed-out public calendar.

| Metric | First production publication |
| --- | ---: |
| Contribution total | 2,719 |
| Active days | 254 |
| Longest streak | 51 days |
| Owned public source repositories | 33 |
| Stars | 44 |
| Fictional bounty | ฿ 2,719,000,000 |

Language shares by repository bytes were Python 43.3%, TypeScript 31.2%, Jupyter Notebook 11.8%, Rust 7.5%, CSS 2.4% and Other languages 3.8%. Both daily and publishing-enabled manual dispatch are configured. The cron is `23 2 * * *`, or 02:23 UTC / 07:53 IST. The first verified run was a manual dispatch. GitHub controls scheduling latency.

## Browser and build results

Chrome verified the hosted candidate and the public profile at 1280, 768, 390 and 320 CSS pixels in light and dark themes with normal and reduced motion. The production profile selected all four static fallbacks, displayed the full two-tier Arsenal, and preserved the links and panel alignment. Browser frames showed the running Wanted, Voyage and Email animations. Node.js 24 passed all 51 tests. Offline rendering changed zero files and verified 16 generated outputs, including 14 valid XML SVGs.

| Selected SVG payload | Bytes |
| --- | ---: |
| Desktop normal | 1,075,531 |
| Desktop reduced | 1,068,025 |
| Narrow normal | 1,075,240 |
| Narrow reduced | 1,067,734 |
| All generated SVGs | 2,004,390 |

Production screenshots and animation frame captures are in the Windows review directory `%TEMP%\inventor-captain-v21` under the `production-` prefix.

## Cleanup and rollback

GitHub disabled the old snake and stats workflows after the new publication and public profile passed. Their definitions and legacy images are available for rollback. The legacy `output` branch was retained at `246d1a84cca603c1b9daa2ede57899225400b727`. The cleanup removes the unused Python status script and its sole input file. The checked-in Inventor Captain artwork and optimized derivatives remain available.

For rollback, disable Refresh Grand Voyage and wait for any publication already in progress. On an integration branch, revert the post-cutover automation commits newest first, then revert the release merge with `git revert -m 1 e085537303fdea7cbbe0dab876fb9cf744e56d5a`. Preserve unrelated changes and use a normal PR to restore the previous profile. Verify the restored README and assets against the rollback baseline before re-enabling the legacy schedulers. See the [maintenance guide](maintenance.md) for credential rotation, failure recovery and the full rollback order.
