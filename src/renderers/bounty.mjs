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
      @keyframes paper-feed {
        0%,5%,97%,100% {transform:translateX(-750px)}
        18%,84% {transform:translateX(0)}
      }
      @keyframes paper-float {
        0%,18%,84%,100% {transform:none}
        38% {transform:translateY(3px) rotate(.33deg)}
        63% {transform:translateY(-2px) rotate(-.23deg)}
      }
      @keyframes paper-shadow {
        0%,5%,97%,100% {transform:translateX(-371px) scaleX(.10);opacity:.5}
        18%,84% {transform:none;opacity:.64}
        38%,63% {transform:scaleX(.98);opacity:.48}
      }
      @keyframes paper-curl {
        0%,14%,88%,100% {opacity:1}
        18%,84% {opacity:0}
      }
    `,
    rulesCss: `
      .paper-feed{animation:paper-feed ${MOTION_TOKENS.paperCycle} ease-in-out infinite}
      .paper-curl{animation:paper-curl ${MOTION_TOKENS.paperCycle} ease-in-out infinite}
      .paper-idle,.paper-shadow{transform-origin:center;transform-box:fill-box}
      .paper-idle{animation:paper-float ${MOTION_TOKENS.paperCycle} ease-in-out infinite}
      .paper-shadow{animation:paper-shadow ${MOTION_TOKENS.paperCycle} ease-in-out infinite}
    `,
  });
  return svgDocument({
    id: 'wanted', title: 'Wanted — ' + profile.displayName,
    description: bountyDescription(profile, value), height, style,
    defs: cardClip(height) + `<clipPath id="portrait-frame"><path d="M184 63l223-7 7 225-227 1Z"/></clipPath>` +
      linearGradient('night', [['0%', ink.deepNavy], ['100%', ink.midnight]], { x2:'100%',y2:'90%' }) +
      (animated ? `<clipPath id="paper-feed"><rect class="paper-feed" x="-94" y="0" width="1000" height="${height}"/></clipPath>` +
        linearGradient('paper-roll', [['0%', '#956237'], ['28%', '#d4a96c'], ['58%', '#ffe2a6'], ['83%', '#cc9b59'], ['100%', '#74502d']]) : ''),
    layers: [
      layer('background', card(height, 'url(#night)')),
      layer('wind', `<path d="M109 242q-55-21-12-61m-2 26q23-16 38-19m734-68q48-24 67-9m-53 20q25-11 44-6"
        fill="none" stroke="#ecd7a9" opacity=".7" stroke-width="2.6" stroke-linecap="round"/>`),
      layer('poster', `<g clip-path="url(#card)">
        <ellipse class="paper-shadow" cx="517" cy="318" rx="353" ry="13" fill="#080b11" opacity=".64"/>
        <g class="paper-idle"><g class="paper-opening"${animated ? ' clip-path="url(#paper-feed)"' : ''}>
          ${artworkImage(parchment, { x: 111, y: 1, width: 785, height: 344 })}
          <path d="M184 63l223-7 7 225-227 1Z" fill="#b47a36" fill-opacity=".17" stroke="#604522" stroke-width="1.7"/>
          <g clip-path="url(#portrait-frame)">${artworkImage(portrait, { x: 181, y: 61, width: 232, height: 231, aspect:'xMidYMin slice' })}</g>
          <path d="m373 80 8-18 5 4-7 16zm12 7 16-8 2 6-17 6z" fill="#b9732f"/>
          ${svgText('WANTED', { ...type, y: 119, 'font-size': 76, 'letter-spacing': 1 })}
          <path d="M443 136q130-10 318-7l-32 6-288 8Z" fill="${ink.vermilion}"/>
          ${svgText('DEAD OR ALIVE', { ...type, y: 169, 'font-size': 29, 'letter-spacing': 2 })}
          <path d="M451 180h323m-323 60h323" stroke="#74502d" stroke-width="1.3"/>
          ${svgText(name, { ...type, y: 222, 'font-size': Math.min(49, 350 / (name.length * .65)) })}
          ${svgText(amount, { ...type, 'font-family': 'Georgia, Segoe UI, serif', y: 281, 'font-size': Math.min(38, 342 / (amount.length * .60)) })}
        </g>${animated ? `
          <g class="paper-feed"><g class="paper-curl" opacity="0">
            <path d="M890 37Q906 20 924 33Q929 126 925 206L923 315Q907 335 888 320L892 220Z"
              fill="url(#paper-roll)" stroke="#694a2e" stroke-width="2.2"/>
            <path d="M893 40c11 8 27 4 27-3s-22-10-21-2c1 3 10 4 14 1M890 319c10 8 29 8 31-1s-17-10-22-4c-2 4 7 6 13 4"
              fill="none" stroke="#755232" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M911 50q5 123 0 257" fill="none" stroke="#ffe6b0" opacity=".75" stroke-width="2.5" stroke-linecap="round"/>
          </g></g>` : ''}</g>
      </g>`),
    ],
  });
}
