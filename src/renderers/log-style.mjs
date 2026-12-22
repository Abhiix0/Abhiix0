import { artworkImage } from './artwork.mjs';
import { compassRose, ribbon, ropeBorder } from './primitives.mjs';
import { svgText } from './svg.mjs';
import { CANVAS_WIDTH, THEME } from './theme.mjs';

const { colors: c, fonts } = THEME;

export function logPaper(image, y, height) {
  const path = `M20 29Q15 19 37 13L75 18 106 11 162 16 211 9 271 17 321 12 369 16
    414 10 467 15 523 10 572 15 627 11 671 17 726 13 775 18 828 11 873 16 904 11
    Q927 11 933 26L936 60 931 88 938 ${height - 73} 932 ${height - 41}
    Q941 ${height - 18} 917 ${height - 13}L881 ${height - 18} 826 ${height - 11}
    780 ${height - 17} 719 ${height - 9} 668 ${height - 15} 617 ${height - 11}
    563 ${height - 16} 507 ${height - 8} 457 ${height - 13} 398 ${height - 9}
    349 ${height - 15} 306 ${height - 9} 242 ${height - 16} 190 ${height - 12}
    136 ${height - 18} 91 ${height - 11} 50 ${height - 16}
    Q21 ${height - 10} 16 ${height - 28}L9 ${height - 57} 15 ${height - 83}
    10 ${height - 159} 14 109 9 76 18 47Z`;

  return `<g transform="translate(28 ${y})" aria-hidden="true">
    <clipPath id="log-paper-clip"><path d="${path}"/></clipPath>
    <path d="${path}" transform="translate(1 5)" fill="${c.deep}" opacity=".75"/>
    <g clip-path="url(#log-paper-clip)">
      <rect width="944" height="${height}" fill="${c.parchment}"/>
      ${artworkImage(image, { x: -8, y: -height * .09, width: 960, height: height * 1.18, aspect: 'xMidYMid slice' })}
      <rect x="14" y="19" width="914" height="${height - 37}" fill="url(#ink-grain)" opacity=".2"/>
      <path d="M28 25h888v${height - 53}H28Z" stroke="${c.wood}" stroke-opacity=".5" stroke-width="1.6" fill="none"/>
    </g>
    <path d="${path}" stroke="${c.wood}" stroke-width="2.3" fill="none"/>
  </g>`;
}

export function logHeading(text, y) {
  return `<g>
    <g transform="translate(206 ${y}) scale(1 1.64)">${ribbon(0, 0, 588)}</g>
    ${compassRose(241, y + 33, .49)}${compassRose(759, y + 33, .49)}
    ${svgText(text, {
      x: 500, y: y + 49, fill: c.cream, 'text-anchor': 'middle',
      'font-family': fonts.heading, 'font-weight': 800, 'font-size': 47,
    })}
  </g>`;
}

export function frameRopes(height) {
  return ropeBorder(CANVAS_WIDTH, 0) + ropeBorder(CANVAS_WIDTH, height - 9);
}
