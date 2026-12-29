# P03 GitHub data integration

The generated candidate reads [`data/github.json`](../data/github.json). The live snapshot for `Abhiix0` was refreshed at `2026-12-22T08:33:18.826Z` and verified against GitHub. The generated candidate and browser preview use that same snapshot.

## Local commands

| Command | Effect |
| --- | --- |
| `npm.cmd run data:refresh` | Fetch the complete GraphQL dataset, validate it, render the candidate, and publish the snapshot and generated files together. |
| `npm.cmd run render` | Regenerate from the current validated snapshot offline. The sole generated README is `README.md`. |
| `npm.cmd run check:generated` | Compare all generated outputs with an offline render of the current inputs. |
| `npm.cmd run data:recover` | Restore the previous generation after an interrupted publication. Run after the original process has stopped. |

For local development without `PROFILE_DATA_TOKEN`, refresh uses `GITHUB_TOKEN`, then `GH_TOKEN`, then an existing `gh` session for `github.com`. From the repository root, `node --env-file=.env scripts/render-profile.mjs refresh` loads a token from the ignored `.env` file for the refresh process. The process captures the CLI token internally and sends it only as an authorization header to the fixed GitHub GraphQL endpoint. Use a token with the least access needed for the desired public view. Fine-grained personal access tokens include public repository read access. GitHub documents `public_repo` for classic tokens accessing public repositories, and optional `read:user` for private and internal contributions. An account-wide or SSO-authorized credential can see a different aggregate contribution view. [GraphQL authentication](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql) · [User schema](https://docs.github.com/en/graphql/reference/users)

## Queries and validation

| Operation | Fields and rules |
| --- | --- |
| Calendar | `user(login).login`, `contributionsCollection(from,to).contributionCalendar.totalContributions`, and `weeks.contributionDays { date contributionCount }`. The request begins at midnight UTC 364 days before the refresh start date and ends at the refresh start instant. All 365 dates including today must be present exactly once. Today can be partial. The reported total must match the daily sum. |
| Repository inventory | `user(login).repositories(first:100,after:, ownerAffiliations:[OWNER], visibility:PUBLIC, isFork:false)`, ordered by creation time. Read `totalCount`, `pageInfo { hasNextPage endCursor }` and `id`, `name`, `owner.login`, `visibility`, `isPrivate`, `isFork`, `isArchived`, `isEmpty`, `stargazerCount`. Verify the expected owner, public visibility and non-fork status. Eligible archived repositories and the profile repository are included. |
| Language bytes | Read the first 20 language edges per repository, then continue on `node(id)` with pages of up to 100. Verify the repository ID and eligibility again on continuation. Read `totalCount`, `totalSize`, `pageInfo { hasNextPage endCursor }`, and `edges { size node { name color } }`. Verify final edge counts and each repository’s byte total. A confirmed empty repository can supply an empty language breakdown. |

Every connection must finish at its reported total. An inconsistent page, repeated cursor, duplicate record, missing data, or a partial GraphQL response aborts the refresh. A bounded cursor guard also stops unexpectedly large pagination runs. [User schema](https://docs.github.com/en/graphql/reference/users) · [Repository and language schema](https://docs.github.com/en/graphql/reference/repos) · [Cursor pagination](https://docs.github.com/en/graphql/guides/using-pagination-in-the-graphql-api)

GitHub determines what activity qualifies for its contribution calendar. The endpoint reflects the authenticated viewer’s access and the profile owner’s privacy settings, including anonymized restricted activity GitHub chooses to show. The query collects only aggregate day counts from the contribution calendar. It requests no contribution events or private repository metadata. [GitHub contribution visibility](https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile)

## Snapshot units and rendering

The version 1 ready snapshot stores the configured username, inclusive UTC reporting dates, and the successful retrieval timestamp as an ISO UTC instant. Daily counts are nonnegative integers sorted by date. The repository list is ordered by ID and stores public metadata, current stars, and per-language byte counts. Contributions, stars, and aggregate language bytes are exact decimal strings in JSON. Active days count positive dates. The longest streak counts consecutive positive UTC dates within the reporting period. A ready calendar can contain genuine zero-activity days.

Language counts aggregate bytes across the eligible repository list. Display up to six entries. When the full ranking is longer, display the leading five and combine the remainder into Other languages. Proportional bar widths use byte ratios. Label percentages use largest-remainder rounding to tenths of a percent, with ties resolved by display order, so the labeled shares total 100%. GitHub colors are optional; the Captain’s Log has a local fallback palette. The language chart measures repository contents. The curated technology map continues to read the profile configuration.

The fictional bounty is annual contributions × the configured multiplier, with 1,000,000 as the default. It uses exact integer arithmetic and English (US) grouping. The calendar uses Sunday-first UTC columns and the fixed crimson levels 0, 1–3, 4–7, 8–11, and 12 or more. The Captain’s Log shows the UTC date of the last successful refresh. All three dynamic renderers use the same validated snapshot. The historical P01 assets remain available as independent previews.

## Failure recovery and publication

The native client uses a 15-second timeout per attempt and up to three attempts. Transient problems use bounded exponential retry. Rate-limit recovery respects `Retry-After` and `x-ratelimit-reset`, uses at least one minute if GitHub supplies neither, and returns a diagnostic when the delay exceeds the 30-second wait budget. Authentication failures and remote error text are reported through local diagnostics that omit the token and response body. [GitHub GraphQL rate limits](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api)

A local lock prevents concurrent refresh, render, and generated-file checks. The CLI validates the complete snapshot and constructs the generation before replacing files. It stages new bytes and backups in the ignored `.grand-line-publication/` directory on the repository filesystem. The journal precedes replacements and covers the entire change, with the snapshot replaced last. Per-file same-volume renames are atomic. An ordinary replacement failure rolls back all applied updates. After process interruption, the lock blocks other CLI readers and writers until recovery rolls back the journal. Direct reads of the worktree while publication runs can observe individual replacements. A single Git commit is the publication boundary for other readers. The procedure preserves pending data after a first failure and the last successful data and timestamp after a later failure.

## Verification

Offline testing covers API responses, pagination, UTC boundaries, a zero-activity range, exact metrics and rounding, failed refreshes, rollback, offline rendering and credential-safe errors. The real-data [local preview](../preview/p02.html) was inspected in Chrome at desktop, tablet, and mobile viewport widths of 1280, 768, and 390 CSS pixels. GitHub-hosted layout is a separate verification item.

A separate GraphQL check split the reporting period into two ranges and matched all 365 dates, weekday positions, and daily counts. The REST verification matched all 31 repository identities, ownership and fork filters, star counts, and per-repository language bytes. The snapshot includes the profile repository and contained zero archived repositories. The authenticated viewer was `Abhiix0`, and the verification used that same viewer. Other viewers can see a different contribution total under GitHub’s visibility rules. GitHub can also update activity and repository data while requests are in flight. [REST repositories and languages](https://docs.github.com/en/rest/repos/repos)

For **December 23, 2025 through December 22, 2026 UTC**, the snapshot recorded **2,470 contributions**, **247 active days**, a **47-day longest streak**, and **44 stars** across **31 original public repositories**. The fictional bounty is **฿2,470,000,000**. The language chart covers **10,797,404 bytes** across the eligible repositories.

After cutover, production refresh requires the explicitly qualified `PROFILE_DATA_TOKEN` and never falls back to a workflow or CLI credential. See [production maintenance](maintenance.md) for verification and rotation.
