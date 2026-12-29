import { THEME } from './theme.mjs';

const { colors: c } = THEME;

export function compassRose(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" aria-hidden="true">
    <circle r="23" fill="none" stroke="${c.brass}" stroke-width="1.2"/>
    <circle r="18" fill="none" stroke="${c.ivory}" stroke-opacity=".5"/>
    <path d="M-14-14-4-1-14 14-1 4 14 14 4 1 14-14 1-4Z" fill="${c.cyan}"/>
    <path d="M0-28 5-5 28 0 5 5 0 28-5 5-28 0-5-5Z" fill="${c.brass}" stroke="${c.black}" stroke-width="1"/>
    <path d="M0-28V0L28 0 5-5ZM0 28V0H-28l23 5Z" fill="${c.ivory}"/>
    <circle r="3.5" fill="${c.teak}"/>
  </g>`;
}
