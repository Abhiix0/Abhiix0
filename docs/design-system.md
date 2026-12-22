# Grand Line design system

**The Grand Line of Code** is a vibrant, fully colored adventure manga. Follow an original pirate navigator through one illustrated world. Use dramatic letterforms, hand-illustrated detail and consistent ink lines, shading and character proportions. Carry ropes, ribbons, waves and parchment borders across section edges so the composition remains continuous as the reader scrolls.

## Palette

| Role | Color | Use |
| --- | --- | --- |
| Ocean | `#2179B5` | Water, sky accents and chart routes |
| Parchment | `#E9D4A5` | Wanted poster, map and log surfaces |
| Crimson | `#C72D32` | Flags, seals and accents |
| Gold | `#E5AF39` | Frames, highlights and bounty emphasis |
| Dark ink | `#241D18` | Lettering, outlines and illustration shadows |
| Turquoise | `#39BFBE` | Chart contours, secondary labels and ocean glints |
| Dark navy | `#102437` | Chart depth, hero and footer contrast, and section framing |

Use dark ink for small text over parchment and maintain contrast over illustrated backgrounds. The hero and footer use Impact with heavy local sans-serif fallbacks. Parchment headings, wooden signs and island titles use Georgia with local serif fallbacks. Segoe UI and local sans-serif fallbacks carry the biography, labels and future metrics. Keep copy and data labels live in Markdown or SVG text where practical. Use tabular figures for metrics where supported and check at narrow widths.

## Composition and dimensions

Use a master canvas width of **1000 SVG units**. Give each full-width section a `viewBox` of `0 0 1000 H` with a height suited to its content. Render these sections at **100%** width. Adjacent navigation tiles may each occupy **50%** of the same row, designed at 500 units wide with the same height and aligned edges. Verify the layout on GitHub, including narrow viewports, and keep tiles free of unnecessary gaps or internal whitespace. Align section seams to the same edge anchors and keep text and interactive targets readable at profile width.

| Order | Section | Composition | Planned motion |
| --- | --- | --- | --- |
| 1 | Hero — The Grand Line of Code | Establish the navigator, ocean horizon and title. | Atmospheric drift in clouds and flags. |
| 2 | Wanted Poster | Introduce Abhinav Sai, the “Builder first.” tagline and the bounty on aged parchment. | Subtle bounty reveal and stamp. |
| 3 | Navigation | Use linked tiles for portfolio, repositories, LinkedIn and email. | Static links with distinct, legible labels. |
| 4 | Contribution Log | Set the GitHub contribution calendar into the illustrated sea route with a pirate ship. | Animate the ship while leaving the contribution counts readable. |
| 5 | Grand Line Map | Draw East Blue, Water 7, Enies Lobby, Egghead and Wano as distinct islands. Place their configured technologies in legible labels. | Animate navigation routes between islands. |
| 6 | Captain's Log | Frame contribution activity, repository counts, stars and language byte distribution as ship records. | Reveal the language distribution while keeping final values available in the resting composition. |
| 7 | Footer — The Journey Continues | Close at the ocean horizon with sunset colors. | Gentle ocean and sunset atmosphere. |

## P01 prototype layers

Keep source illustration, typography, decorative framing and pending data in separate named SVG groups. Use the same rope border on action panels, the same wood grain and hardware across all four signs, and a common chart grid, compass and dotted route behind the island vignettes. The ship and sea have individual groups in the sailing study. See the [local visual review and export details](visual-preview.md).

## P02 composition

The complete candidate uses the approved panoramas and the portrait on parchment. The matched navigation signs share a navy backing and frame lines. The original ship sits in its own layer below the Contribution Log, and the five island cutouts alternate along a single dotted chart route. A shared deckled parchment surface and crimson ribbon identify both logs, with ink for labels and deep crimson for their values. See the [P02 review](p02-review.md).

## Artwork and motion delivery

Use the separately supplied original navigator, ship, islands and environmental artwork. Preserve source art and review its export quality at full width and mobile scale. Keep illustration treatments consistent across scenes. Use readable alternative text for each section and a descriptive accessible name for every navigation link. Keep meaningful text and data available independent of decorative motion.

Use SVG/CSS for motion inside standalone image assets. Embed necessary image and style resources. SVGs must run with executable JavaScript and external runtime resources absent. Every animated section needs a complete static alternative. Define the resting image as the base presentation and enable animation only under `prefers-reduced-motion: no-preference`; retain the static alternative for clients that suppress SVG styles or motion. The P01 preview verifies the static SVGs in a local browser. Verify image sizing, standalone SVG rendering and reduced-motion behavior in GitHub in later phases.
