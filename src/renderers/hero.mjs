import { artworkImage } from './artwork.mjs';
import { brushStyle, brushText, card, cardClip, ink, paper } from './inventor.mjs';
import { keyframes, motionStyle, MOTION_TOKENS } from './motion.mjs';
import { layer, svgDocument } from './svg.mjs';

export const heroDescription = profile => `${profile.githubUsername}, illustrated in a vermilion coat holding a brass and cyan mechanical compass.`;

export function renderHero(profile, character, { animated = false } = {}) {
  const height = 346;
  const title = profile.githubUsername;
  const size = Math.min(125, 410 / (title.length * .57));
  const style = motionStyle({
    animated,
    keyframesCss: keyframes('compass-glint', {
      '0%, 66%, 100%': { opacity: .24 }, '80%': { opacity: .82 },
    }),
    rulesCss: `.compass-glint {animation:compass-glint ${MOTION_TOKENS.compassAccent} ease-in-out infinite;}`,
  });
  return svgDocument({
    id: 'hero', title, description: heroDescription(profile), height, defs: paper + cardClip(height),
    style: brushStyle + '\n' + style,
    layers: [
      layer('background', card(height, 'url(#ivory-paper)')),
      layer('hero-art', `<g clip-path="url(#card)">
        <g fill="${ink.indigo}">
          <path d="M-30 107 8 41 82-5 164-12 102 20 187-4 114 40 70 55 47 73 16 94Z"/>
          <path d="m0 112 95-63L31 103l24-14-57 43Z" opacity=".50"/>
        </g>
        <path d="M734 328q159-27 274-151l28 5-50 51q-86 78-157 99Z" fill="${ink.vermilion}" opacity=".86"/>
        <path d="M63 246q147-52 362-43l-57 7 67 1q-209 10-375 51l20-13-33 11Z" fill="${ink.vermilion}"/>
        ${artworkImage(character, { x: 459, y: 9, width: 531, height: 451, aspect: 'xMidYMin meet' })}
        <path class="compass-glint" d="M491 124l10-9m-21 1 17-11M503 130l5-3" stroke="#fff9e3" opacity=".25" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        ${brushText(title, { x: 44, y: 193, 'font-size': size, transform: 'rotate(-5 245 160)' })}
      </g>`),
    ],
  });
}
