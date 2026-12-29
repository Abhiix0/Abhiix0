# P02 static profile review

> Historical phase record. Paths and commands describe that phase. See [current maintenance](maintenance.md) and the [final audit](final-audit.md).

The [candidate README](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/README.grand-line.md) presents the hero, wanted poster, navigation, Contribution Log, Grand Line Map, Captain's Log, and sunset footer in order. It reuses the approved hero, wanted poster, and footer SVGs. The same wooden signs sit on a continuous navy deck in two linked rows. Rope edges and a shared ocean palette carry the transitions into the illustrated sections.

Generate the candidate, its SVG files, and the [full local preview](../preview/p02.html) from the repository root.

```powershell
npm.cmd run render
Invoke-Item .\preview\p02.html
```

The local preview displays the candidate's HTML with GitHub-like content widths. Its four image links use the current profile configuration.

## Data presentation

- The wanted poster shows the configured name and biography, and its bounty ribbon reads “Bounty pending.”
- The Contribution Log reserves 53 Sunday-first weekly columns for 365 UTC days, a month-label strip, weekday labels, a crimson intensity legend, total contributions, and the period. The pending view shows dashed guides and explicitly marks the total and period unavailable. The ship stays in its own SVG group for later motion.
- The Grand Line Map connects the five original island illustrations on one chart with dotted routes. Technology labels come from `config/profile.json`.
- The Captain's Log reserves five metrics and a separate language chart. Its pending view labels unavailable values. The ready-state renderer uses repository language bytes for proportional segments. It shows up to six entries, grouping smaller languages as “Other languages” when needed.

The render command reads the validated pending snapshot. The tests exercise ready rendering with synthetic data isolated in the test module. P03 will supply the validated real snapshot. The P02 SVGs provide the resting compositions that later phases can preserve as static alternatives.

## Candidate asset payload

Sizes are the generated SVG bytes, including embedded artwork. The total counts each SVG referenced by the candidate once.

| Section | SVG assets | Bytes |
| --- | ---: | ---: |
| Hero | 1 | 618,885 |
| Wanted Poster | 1 | 659,128 |
| Navigation signs | 4 | 11,971 |
| Contribution Log | 1 | 678,979 |
| Grand Line Map | 1 | 1,067,532 |
| Captain's Log | 1 | 235,986 |
| Footer | 1 | 500,566 |
| **Total** | **10** | **3,773,047** |

The map is the largest asset because it embeds the five transparent island derivatives and the ocean backdrop. The panels reuse the existing WebP exports and share the approved panoramas by reference. Independent rendering requires each illustrated SVG to carry the artwork it displays.

## Verification

Chrome rendered the complete candidate at 1280, 768, and 390 CSS-pixel viewport widths. The content widths were 860, 736, and 370 pixels. At each width the preview maintained the hero and footer proportions, flush section edges, paired navigation signs, readable technology and calendar labels, and four full-image click targets. All ten SVGs and 14 embedded image instances decoded. The final checks reported zero horizontal overflow, clipped or overlapping text, and external resource requests.

| Viewport | Captured PNG |
| --- | ---: |
| Desktop, 1280 px | 1280 × 3717 |
| Tablet, 768 px | 768 × 3186 |
| Mobile, 390 px at 2× | 780 × 3208 |

The text geometry and image checks complement visual inspection of the actual screenshots. The parchment edge was corrected during that review to keep the two ledgers' left-hand labels on the light surface. GitHub-hosted layout and font fallback remain later verification items.

The final clean install, 24 tests, deterministic render, diff checks, and working-tree check are reproducible with the commands below.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run render
git diff --check
git diff --check 8fbbafc HEAD
git status --short
```
