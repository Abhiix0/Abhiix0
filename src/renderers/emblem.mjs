import { THEME } from './theme.mjs';

const { colors: c } = THEME;

/**
 * Original ABHIIX0 nautical pirate emblem:
 * A compass-ringed crest with crossed coding quills ("X") and a central
 * navigator ring ("0"), styled in dark ink, parchment, gold, and crimson.
 */
export function abhiix0Emblem(x, y, scale = 1, { variant = 'compass' } = {}) {
  const isSeal = variant === 'seal';
  const outerFill = isSeal ? c.seal : c.deep;
  const ringStroke = isSeal ? c.gold : c.gold;
  const innerFill = isSeal ? c.crimson : c.navy;
  const quillFill = isSeal ? c.cream : c.parchment;
  const accent = isSeal ? c.gold : c.turquoise;

  return `<g transform="translate(${x} ${y}) scale(${scale})" aria-hidden="true" data-emblem="abhiix0">
    <circle r="29" fill="${outerFill}" stroke="${c.ink}" stroke-width="2.2"/>
    <circle r="25" fill="none" stroke="${ringStroke}" stroke-width="1.4" stroke-dasharray="3 2.5" opacity=".85"/>
    <circle r="20.5" fill="${innerFill}" stroke="${c.ink}" stroke-width="1.5"/>
    <!-- Cardinal compass spikes -->
    <path d="M0-32 3.2-21 -3.2-21ZM0 32 3.2 21 -3.2 21ZM-32 0 -21-3.2 -21 3.2ZM32 0 21-3.2 21 3.2Z"
      fill="${ringStroke}" stroke="${c.ink}" stroke-width="1"/>
    <!-- Crossed coding quills forming X -->
    <g stroke="${c.ink}" stroke-width="1.3" stroke-linejoin="round">
      <path d="M-16-14C-12-18-6-16-3-11L13 11 16 16 10 13-12-5C-16-8-18-11-16-14Z" fill="${quillFill}"/>
      <path d="M16-14C12-18 6-16 3-11L-13 11-16 16-10 13 12-5C16-8 18-11 16-14Z" fill="${quillFill}"/>
    </g>
    <!-- Central navigator 0 ring -->
    <circle r="8.2" fill="${outerFill}" stroke="${ringStroke}" stroke-width="2.2"/>
    <circle r="4.2" fill="none" stroke="${accent}" stroke-width="1.5"/>
    <circle r="1.8" fill="${quillFill}"/>
  </g>`;
}
