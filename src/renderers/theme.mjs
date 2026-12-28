export const CANVAS_WIDTH = 1000;
export const TILE_WIDTH = CANVAS_WIDTH / 2;

const colors = Object.freeze({
  navy: '#102437',
  deep: '#081623',
  ocean: '#2179B5',
  turquoise: '#39BFBE',
  parchment: '#E9D4A5',
  cream: '#FFF0CE',
  gold: '#E5AF39',
  rust: '#91462A',
  crimson: '#C72D32',
  seal: '#792B24',
  ink: '#241D18',
  wood: '#633725',
  woodLight: '#A8693C',
});

export const NAUTICAL_COLORS = Object.freeze({
  ...colors,
  navy: '#102A43',
  deep: '#0B2234',
  ocean: '#467D91',
  lagoon: '#72B8BA',
  turquoise: '#B5DDD5',
  cream: '#F1E6D0',
  gold: '#CFAB75',
  ink: '#2A231C',
});

const fonts = Object.freeze({
  display: "Impact, 'Arial Black', 'DejaVu Sans', sans-serif",
  heading: "Georgia, 'Times New Roman', serif",
  body: "'Segoe UI', Arial, 'DejaVu Sans', sans-serif",
});

export function validateTheme(theme) {
  for (const name of Object.keys(colors)) {
    if (!/^#[a-f\d]{6}$/i.test(theme?.colors?.[name] ?? '')) {
      throw new TypeError(`Invalid color token: ${name}`);
    }
  }

  for (const name of Object.keys(fonts)) {
    if (typeof theme?.fonts?.[name] !== 'string' || !theme.fonts[name].trim()) {
      throw new TypeError(`Invalid font token: ${name}`);
    }
  }

  return theme;
}

export const THEME = Object.freeze(validateTheme({ colors, fonts }));
