# Inventor Captain V2.1 review

The reference implementation is `22d509656b31721911f84dfe790923eaa55e7f33`. Hosted visual qualification used render commit `e5a46730f24320c73048091830095f99752ec3c3`. [Review branch README](https://github.com/Abhiix0/Abhiix0/blob/codex/inventor-captain-v2/README.md) · [V2 baseline README](https://github.com/Abhiix0/Abhiix0/blob/22d509656b31721911f84dfe790923eaa55e7f33/README.md)

V2.1 adds a continuous midnight-navy canvas behind the independently rounded panels. Both sign columns use the same full-width gradient coordinates. The Wanted poster uses a 12-second cycle, with roughly eight seconds fully open. A moving clip and paper curl expose and retract the original artwork and live SVG text. The Email sign uses a 14-second cycle with a fixed left pivot, a 9-degree swing and a separate right bolt. The Arsenal keeps all 32 approved technologies and adds two-line labels, more padding and optical adjustments. The wider supporting rows on mobile need a taller Arsenal.

## Generated output

Sizes are LF-normalized source bytes. Normal and reduced columns count the selected images only. Storage counts each generated SVG once.

| Measurement | V2 | V2.1 |
| --- | ---: | ---: |
| Desktop normal | 1,068,267 B | 1,075,540 B |
| Desktop reduced | 1,063,361 B | 1,068,034 B |
| Narrow normal | 1,067,987 B | 1,075,249 B |
| Narrow reduced | 1,063,081 B | 1,067,743 B |
| Combined SVG storage | 1,949,592 B | 2,004,408 B |
| Largest image, animated Hero | 373,028 B | 373,361 B |
| Generated SVGs | 13 | 14 |
| Whole profile, desktop | 1,896 units | 2,165 units |
| Whole profile, narrow | 2,176 units | 2,878 units |

The desktop Arsenal grew from 487 to 674 units and the narrow variant from 767 to 1,387 units. The lower navigation pair grew from 92 to 174 units so the Email swing stays within its row. SVG source artwork and optimized derivative files are byte-identical to the baseline. The ready snapshot is also byte-identical. It contains 2,470 contributions, 247 active days, a 47-day longest streak, 31 repositories and 44 stars.

## Visual and automated checks

- Ran Chrome against the actual GitHub-rendered README and generated local preview at 1280, 768, 390 and 320 CSS pixels, with light and dark schemes and both motion preferences. All 16 combinations passed in each environment.
- Verified nine displayed images, correct narrow Arsenal selection, four hosted reduced-motion source selections, four independent link destinations and plank hit targets. Checked the paired sign geometry and the full-width panel boundaries.
- Observed both Wanted cycles and both Email cycles from browser frames of the hosted image assets. The Wanted record shows the roll, reveal, open hold and retraction. The Email record shows the bolt lifting, the plank swinging and the bolt reseating. The hosted Voyage moved in normal mode, and two separated desktop captures of the static Voyage were pixel-identical.
- Node.js 24 passed all 51 tests. `npm run render` changed zero files. `npm run check:generated` verified all 16 generated files. XML parsing verified all 14 SVGs and their README references. Workflow lint and the tracked credential signature scan passed.

The review archive contains before and after images, the browser matrices, the payload report, and both motion recordings. On the Windows review machine the source files are in `%TEMP%\inventor-captain-v21`.

Chrome was the browser used for this review. GitHub controls the surrounding mobile column width, so the 320 px viewport compresses the whole SVG, including the dense calendar and statistics text. The title and labels retain accessible descriptions. The Arsenal uses a separate taller image with larger type at this width.

For local review run `npm ci`, `npm run render` and `npm run check:generated`, then open `preview/p02.html`. Use the module, viewport, theme and motion controls to inspect each asset. Follow the [current architecture](architecture.md) and [maintenance guide](maintenance.md) for generation and recovery.
