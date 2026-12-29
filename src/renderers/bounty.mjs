import { formatNumber } from '../snapshot-view.mjs';
import { artworkImage } from './artwork.mjs';
import { card, cardClip, centered, ink, serif } from './inventor.mjs';
import { motionStyle, MOTION_TOKENS } from './motion.mjs';
import { layer, linearGradient, svgDocument, svgText } from './svg.mjs';

export function bountyDescription(profile, value) {
  return `Wanted, dead or alive: ${profile.displayName}. ${value === null
    ? 'Fictional contribution-based bounty pending GitHub data.'
    : 'Fictional contribution-based bounty: ฿ ' + formatNumber(value) + '.'}`;
}

export function renderWanted(profile, portrait, parchment, value, { animated = false } = {}) {
  const height = 358;
  const amount = value === null ? 'Pending GitHub data' : '฿ ' + formatNumber(value);
  const name = profile.displayName.toUpperCase();
  const type = { ...serif, ...centered, x: 620, fill: '#21170f' };
  const style = motionStyle({
    animated,
    keyframesCss: `
      @keyframes paper-open {
        0% {transform:translate(265px,34px) rotate(11deg);opacity:0;clip-path:inset(0 84% 0 0);}
        17% {opacity:1;transform:translate(255px,22px) rotate(8deg);clip-path:inset(0 78% 0 0);}
        72% {transform:translate(-8px,-2px) rotate(-1deg);clip-path:inset(0 0 0 0);}
        100% {transform:none;opacity:1;clip-path:inset(0 0 0 0);}
      }
      @keyframes paper-float {0%,100%{transform:none}50%{transform:translateY(-5px) rotate(.55deg)}}
      @keyframes paper-shadow {0%,100%{opacity:.64}50%{opacity:.43}}
      @keyframes paper-edge {0%,24%{opacity:.83}85%,100%{opacity:0}}
    `,
    rulesCss: `
      .paper-opening{transform-origin:20% 50%;transform-box:fill-box;animation:paper-open ${MOTION_TOKENS.paperArrival} cubic-bezier(.22,.71,.24,1) both;}
      .paper-idle{transform-origin:center;transform-box:fill-box;animation:paper-float ${MOTION_TOKENS.paperFloat} ease-in-out ${MOTION_TOKENS.paperArrival} infinite;}
      .paper-shadow{animation:paper-shadow ${MOTION_TOKENS.paperFloat} ease-in-out ${MOTION_TOKENS.paperArrival} infinite;}
      .paper-edge{animation:paper-edge ${MOTION_TOKENS.paperArrival} ease-out both;}
    `,
  });
  return svgDocument({
    id: 'wanted', title: 'Wanted — ' + profile.displayName,
    description: bountyDescription(profile, value), height, style,
    defs: cardClip(height) + `<clipPath id="portrait-frame"><path d="M184 63l223-7 7 225-227 1Z"/></clipPath>` +
      linearGradient('night', [['0%', '#192b3f'], ['100%', ink.midnight]], { x2:'100%',y2:'90%' }),
    layers: [
      layer('background', card(height, 'url(#night)')),
      layer('wind', `<path d="M109 242q-55-21-12-61m-2 26q23-16 38-19m734-68q48-24 67-9m-53 20q25-11 44-6"
        fill="none" stroke="#ecd7a9" opacity=".7" stroke-width="2.6" stroke-linecap="round"/>`),
      layer('poster', `<g clip-path="url(#card)">
        <ellipse class="paper-shadow" cx="517" cy="318" rx="353" ry="13" fill="#080b11" opacity=".64"/>
        <g class="paper-idle"><g class="paper-opening">
          ${artworkImage(parchment, { x: 111, y: 1, width: 785, height: 344 })}
          <path d="M184 63l223-7 7 225-227 1Z" fill="#b47a36" fill-opacity=".17" stroke="#604522" stroke-width="1.7"/>
          <g clip-path="url(#portrait-frame)">${artworkImage(portrait, { x: 181, y: 61, width: 232, height: 231, aspect:'xMidYMin slice' })}</g>
          <path d="m373 80 8-18 5 4-7 16zm12 7 16-8 2 6-17 6z" fill="#b9732f"/>
          ${svgText('WANTED', { ...type, y: 119, 'font-size': 76, 'letter-spacing': 1 })}
          <path d="M443 136q130-10 318-7l-32 6-288 8Z" fill="${ink.vermilion}"/>
          ${svgText('DEAD OR ALIVE', { ...type, y: 169, 'font-size': 29, 'letter-spacing': 2 })}
          <path d="M451 180h323m-323 60h323" stroke="#74502d" stroke-width="1.3"/>
          ${svgText(name, { ...type, y: 222, 'font-size': Math.min(49, 350 / (name.length * .65)) })}
          ${svgText(amount, { ...type, 'font-family': 'Georgia, Segoe UI, serif', y: 281, 'font-size': Math.min(38, 342 / (amount.length * .60)) })}${animated
            ? '\n          <path class="paper-edge" d="M159 67q-9 76 3 167" fill="none" stroke="#f8dea3" stroke-width="4" opacity="0"/>'
            : ''}
        </g></g>
      </g>`),
    ],
  });
}
