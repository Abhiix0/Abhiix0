# The Grand Line of Code — P01 artwork pack

Copy the seven PNGs in this archive to `assets/grand-line/artwork/` inside the
Abhiix0/Abhiix0 repository. Keep the filenames exactly as supplied for P01.
The two panoramic original illustrations retain their previously approved names.

| File | Dimensions | Use |
|---|---:|---|
| Pirate Navigator Across a Cobalt Horizon.png | 2172 × 724 | Hero backdrop |
| Pirate Navigator at Golden Sunset.png | 2172 × 724 | Footer backdrop |
| Wanted Poster Portrait.png | 1086 × 1448 | Wanted poster portrait |
| Grand Line Island Vignettes.png | 1536 × 1024 | Five original island illustrations |
| Navigator Ship Sprite.png | 1536 × 1024 | Separate animated ship layer |
| Grand Line Ocean Background.png | 2172 × 724 | Contribution and technology section ocean backdrop |
| Aged Nautical Parchment.png | 2172 × 724 | Reusable parchment panel |

## Island sheet

The five islands are arranged top-left to right, then bottom-left to right.
Use the following initial cell bounds (x, y, width, height, in pixels); visually
inspect each crop before committing optimized individual assets.

- East Blue — languages: (0, 0, 512, 512)
- Water 7 — frontend: (512, 0, 512, 512)
- Enies Lobby — backend: (1024, 0, 512, 512)
- Egghead — AI and Data: (0, 512, 768, 512)
- Wano — tools and infrastructure: (768, 512, 768, 512)

The ship, parchment, and island sheet have alpha channels. Preserve transparency.
Do not bake labels, statistics, or navigation links into the images. Compose
typography, live data, animation, and clickable tiles using standalone SVGs.
Use the generated artwork as source imagery and preserve originals when producing
optimized versions. The original navigator and emblem are consistent across
the visual assets. Rope borders, headings, and signs can be built using SVG.
