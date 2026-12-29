# Inventor Captain visual system

The six-module Inventor Captain design uses the approved character, parchment, wooden signs and nautical artwork. The reference composition informs spacing and hierarchy. The SVG renderers lay out live text, the validated snapshot and licensed technology icons.

| Token | Color | Use |
| --- | --- | --- |
| Deep navy | `#192B3F` | Left edge of the shared profile backdrop and wanted panel |
| Midnight | `#10151D` | Right edge of the shared backdrop |
| Ocean | `#0D252F` | Grand Voyage surface |
| Cyan | `#45C9D0` | Technical and metric highlights |
| Ivory | `#F3E5CC` | Cream panels, labels and text |
| Vermilion | `#CF4135` | Printed and brush accents |

Full-width modules use a 1000-unit viewBox. The opaque backdrop covers each SVG and carries the navy gradient through the rounded card's 14-unit bottom gutter. The half-width socials sample the same gradient in the full canvas coordinate system. Each row uses two 500-unit signs of equal height. The second row reserves 174 units for the Email swing.

| Module | Layout and motion |
| --- | --- |
| Hero | Cream 346-unit card with the original character and a stationary `Abhiix0` wordmark. A separate compass-side glint supplies motion. |
| Wanted | 358-unit navy card with clean serif text and the original printed portrait. A 12-second feed moves a clipping edge and curled paper cylinder together. The open hold spans 18% through 84% of the cycle and has subtle float and shadow movement. |
| Grand Voyage | 342-unit ocean card with a real Sunday-first contribution calendar. Ship, flag, wake and discovery follow the existing 28-second route. |
| Statistics | Static 179-unit slate card with cyan counts and a byte-weighted language bar. |
| Arsenal | Cream card with two primary rows of six, and supporting rows of seven, seven and six. At 600 CSS pixels and below, use four rows of three and five rows of four. Wrap long names and optically size the marks. |
| Social Links | Two rows of independently linked wooden signs. The 14-second Email sequence briefly lifts the right bolt, rotates the plank 9 degrees about the left bolt, and settles it back in place. |

The embedded brush type carries the Hero and Arsenal wordmarks. Local serif fonts carry the poster and social signs. Readable sans-serif text carries metrics, languages and technologies. Use the locally vendored icon inventory, its license and disclaimer, and the original local glyphs in the Arsenal renderer. [Vendored licenses and inventory](../assets/grand-line/icons/)

Every animated panel has a complete static SVG of identical size and a reduced-motion picture source. SVG motion is restricted to normal motion and falls back to an open poster and horizontal plank when CSS animation is unavailable. Production rendering uses SVG and CSS without a client runtime.

See the [V2.1 visual and performance review](inventor-captain-v21.md) and the [historical V2 artwork inventory and provenance](inventor-captain.md).
