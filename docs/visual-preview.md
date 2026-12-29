# P01 visual review

> Historical phase record. Paths and commands describe that phase. See [current maintenance](maintenance.md) and the [final audit](final-audit.md).

Open the [local preview](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/preview/p01.html) to inspect the generated assets. The preview uses ordinary image tags and the configured destinations for the four navigation signs. It works from a local file. Regenerate it and the SVGs from the repository root.

```powershell
npm.cmd run render:p01
Invoke-Item .\preview\p01.html
```

## Prototype inventory

| Prototype | Asset | Size |
| --- | --- | ---: |
| Hero | [`hero.svg`](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/hero.svg) | 618,885 bytes |
| Wanted poster | [`wanted.svg`](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/wanted.svg) | 659,128 bytes |
| Navigation | [Portfolio](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/links/portfolio.svg), [Repositories](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/links/repositories.svg), [LinkedIn](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/links/linkedin.svg), [Email](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/links/email.svg) | 2,678–3,081 bytes each |
| Island studies | [East Blue](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/islands/east-blue.svg), [Water 7](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/islands/water-7.svg), [Enies Lobby](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/islands/enies-lobby.svg), [Egghead](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/islands/egghead.svg), [Wano](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/islands/wano.svg) | 155,473–196,046 bytes each |
| Ship and ocean layer study | [`ship-and-ocean.svg`](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/ship-and-ocean.svg) | 444,034 bytes |
| Footer | [`footer.svg`](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/static/p01/footer.svg) | 500,566 bytes |

The hero places the title over the open water to the left of the navigator. The footer keeps the navigator and sunset visible on the left, with the closing text on the right. The wanted poster uses the dedicated original portrait, the configured name and biography, and a pending bounty ribbon. The five island studies pair the original cutouts with chart styling and configured labels. The ship study keeps the ocean, route and sprite in separate SVG groups for later use.

## Artwork and optimization

The seven supplied originals retain the filenames and PNG bytes recorded in the [artwork manifest](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/artwork/ARTWORK-MANIFEST.md) and [export inventory](https://github.com/Abhiix0/Abhiix0/blob/c9e3cac914a37eb85b683800fb1b07fc6bb74367/assets/grand-line/artwork/optimized/inventory.json). Source images live under `assets/grand-line/artwork/` and the WebP derivatives live in its `optimized/` directory.

| Source PNG | Original bytes | Export dimensions | Optimized bytes |
| --- | ---: | --- | ---: |
| Pirate Navigator Across a Cobalt Horizon | 3,469,000 | 1800 × 600 | 462,224 |
| Pirate Navigator at Golden Sunset | 3,059,721 | 1800 × 600 | 373,562 |
| Wanted Poster Portrait | 4,743,126 | 630 × 840 | 320,804 |
| Navigator Ship Sprite | 2,266,215 | 900 × 600 | 172,022 |
| Grand Line Ocean Background | 2,189,263 | 1500 × 500 | 159,064 |
| Aged Nautical Parchment | 2,905,849 | 1500 × 500 | 170,512 |
| Grand Line Island Vignettes | 3,139,772 | Five transparent crops recorded in the inventory | 634,134 total |
| **Total** | **21,772,946** | **11 WebP exports** | **2,292,322** |

The optional export command is `python scripts/optimize-artwork.py`, using Pillow 12.1.1 during P01. The script resizes proportionally with Lanczos and encodes WebP at per-asset quality 87–90. For the ship, parchment and islands it checks that the decoded alpha channel matches the resampled alpha channel byte for byte. Island crops follow the transparent gutters, with padding around visible contours. The full island sheet remains available as the crop source. The Node renderer uses the committed WebP exports and needs neither Python nor Pillow.

## Visual verification

The local preview was rendered and inspected in Chrome at desktop width 1280 px and mobile width 390 px. The main content measured 860 px and 370 px respectively. Both checks covered XML parsing, decoding all 11 embedded images, maintaining image proportions, text clipping and overlap, and external requests. Navigation remains in matched pairs, with island studies stacking on mobile. The GitHub-hosted presentation and motion behavior are verification items for later phases.

Run `npm.cmd test` to check file integrity, SVG escaping and metadata, self-contained image references, and deterministic generation. P02 starts after the owner approves the visual prototypes.
