# Grand Line implementation roadmap

P00 supplies the legacy audit, migration plan, validated profile configuration, pending snapshot and native tests. The public profile stays on the legacy README until the P05 cutover.

| Phase | Deliverables | Acceptance criteria |
| --- | --- | --- |
| P01 — Artwork integration and visual system | Integrate the supplied art and deliver static hero, wanted poster, navigation signs, island studies, ship and ocean layers, and footer. | The review assets use the 1000-unit master width and its matched half-width tiles. Original artwork retains its proportions and transparency. Verify the local preview at desktop and mobile widths, then obtain visual approval. |
| P02 — Complete static README composition | Assemble the static README draft and render all seven sections with editable profile text and links. Include a calm awaiting-data treatment in the contribution log, bounty and Captain's Log. | Section order matches the design system. Navigation opens the configured portfolio, repositories, LinkedIn and email destinations. All draft image references resolve, text alternatives are meaningful, and the pending view contains no invented GitHub metrics. Keep the live README on the legacy composition. |
| P03 — GitHub data integration | Add the GraphQL fetcher, ready snapshot validation, metric derivation and data-backed renderers. | The calendar contains exactly 365 UTC dates and matches GitHub-visible counts for the selected period. The contribution, streak, bounty, repository, star and byte-share calculations agree with the snapshot contract. Repository and language pagination are complete. Tests cover boundary dates, pagination, invalid responses and last-successful preservation. |
| P04 — SVG animations | Add atmospheric hero and footer movement, bounty reveal, ship motion, animated map routes and language reveal to the section SVGs. Deliver static alternatives. | Assets remain self-contained and usable as standalone images. Reduced-motion users see a complete resting image. Verify animation and static rendering in GitHub previews on desktop and mobile in light and dark modes. A blocked animation leaves content and links readable. |
| P04.5 / The Living Grand Line | Refine all seven sections, integrate the ship and its wake into the real contribution calendar, and prepare a motion-aware candidate for visual approval. | Confirm local responsive image rendering and record the full loop. Check preservation of the snapshot, source artwork, and publication recovery. Owner visual approval gates P05. |
| P05 — Automation, migration and final verification | Add scheduled and manually dispatched Actions regeneration. Publish the complete README and assets, verify the public profile, then retire the legacy jobs and unused artifacts in accordance with the audit. | A successful run publishes a coherent snapshot and asset set. Failed runs preserve the last known good publication. Confirm all rendered sections and links on the public profile, verify GitHub's actual motion and fallback behavior, exercise the rollback path, and check legacy consumers before cleanup. |

The [P03 data pipeline](github-data.md) completed an authenticated refresh and independent API verification. P04.5 supersedes the earlier candidate design and is documented in [the P04.5 review](p04.5-review.md). GitHub-hosted rendering verification and cutover belong to P05, after owner visual approval. [P04 motion review](p04-review.md) The [P02 static review](p02-review.md) and [P01 prototype notes](visual-preview.md) remain available. See the [architecture](architecture.md), [design system](design-system.md) and [legacy audit](legacy-audit.md).

## P05 release status

The [P05 release log](p05-release.md) tracks implementation, local qualification, hosted qualification, deployment, first real automation run and legacy cleanup independently.

## P06 final release

The [final audit](final-audit.md) records canonical README consolidation, hosted qualification, credential status, cutover and deferred cleanup. Follow [maintenance](maintenance.md) for current commands.
