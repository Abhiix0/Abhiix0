# Grand Line design system

P04.5 follows the owner-approved **ABHIIX0’s Grand Voyage of Code** mockup. The candidate uses the original illustrations, live SVG text and the validated GitHub snapshot. The reference’s decorative calendar and example language shares stay in the illustration.

| Token | Color | Use |
| --- | --- | --- |
| Deep Ocean | `#102A43` | Main water surfaces, navigation backing and ledger numerals |
| Sea Blue | `#467D91` | Supporting nautical surfaces and accents |
| Lagoon | `#72B8BA` | Calendar intensity and cooler highlights |
| Seafoam | `#B5DDD5` | High-intensity cells, wake and fine nautical details |
| Ivory | `#F1E6D0` | Text over deep water and the main parchment tone |
| Sand Gold | `#CFAB75` | Fine rules, borders and compass points |

Use Georgia with local serif fallbacks for display, printed poster and section titles. Segoe UI and Arial carry dense labels. Bounty figures use a single centered line in a local sans-serif with grouped digits and a length-based sizing bound. The approved warm-brown wooden signs keep their original grain and hardware. Crimson accents belong to the wanted seal. The existing source illustrations retain their colors.

## Candidate composition

All full panels use a 1000-unit viewBox. The four navigation signs use matched 500-unit viewBoxes and wrap into two equal rows.

| Section | Height | Treatment |
| --- | ---: | --- |
| Hero | 334 | Stationary original artwork and text with separate gulls, spray and wave accents |
| Wanted Poster | 304 | Compact left portrait, centered printed notice and one-time compass seal |
| Navigation | 172 | Two 86-unit rows of linked wooden signs |
| The Grand Voyage | 310 | Seven-row ocean calendar with a separately clipped ship, wake and compass |
| Tech Stack | 599 | Six configured groups in a two-column layout with stationary icons and labels |
| Captain’s Log | 421 | Muted parchment ledger with genuine metrics, byte-share bar and legend |
| Footer | 180 | Unstretched horizon crop with a small closing line and reflection highlights |

The five contribution levels are `#203E53`, `#345D72`, `#467F91`, `#72B8BA` and `#B5DDD5`. The thresholds remain 0, 1–3, 4–7, 8–11 and 12+. Date entries keep their Sunday-first coordinates, including partial weeks. Use thin strokes, vector grain and light compass ornaments. The hero and footer get their color primarily from the artwork. The poster and ledger share a procedural SVG parchment treatment.

## Self-contained assets and motion

Generate each SVG with a title and description. Keep approved text, the bounty and contribution data as independent SVG content with descriptive README image alternatives. The HTML anchors provide navigation. Every animation has a resting image with equivalent dimensions and meaningful content. A repository-relative `picture` source handles the system reduced-motion preference. Internal CSS provides an additional reduced-motion path, and the voyage includes a resting pose for browsers without CSS motion-path support.

The technology inventory vendors selected SVG path data from Simple Icons 14.15.0. The package’s license and disclaimer travel with the inventory, and relevant brand marks retain their underlying trademark terms. SQL, Alembic, MCP, LLM APIs, AI agents and unittest use original pictograms. Typer and Rich use Simple Icons paths. The renderer sets the icon fills to suit the ocean surface. [Simple Icons release](https://github.com/simple-icons/simple-icons/releases/tag/14.15.0) · [Vendored license](../assets/grand-line/icons/LICENSE.md) · [Vendored disclaimer](../assets/grand-line/icons/DISCLAIMER.md)

See the [P04.5 review](p04.5-review.md) for the browser matrix, asset measurements and recordings. The [P01 studies](visual-preview.md), [P02 static review](p02-review.md) and [P04 motion review](p04-review.md) document their respective historical checkpoints.
