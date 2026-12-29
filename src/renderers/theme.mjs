export const CANVAS_WIDTH = 1000;
export const TILE_WIDTH = CANVAS_WIDTH / 2;

const colors = Object.freeze({
  neutral: '#0D1117', deepNavy: '#192B3F', midnight: '#10151D', slate: '#17212D', ocean: '#0D252F',
  oceanBlue: '#122D3B', cyan: '#45C9D0', foam: '#B2ECE4', ivory: '#F3E5CC',
  black: '#171B24', vermilion: '#CF4135', teak: '#885535', brass: '#D5A746',
  indigo: '#273B67',
});

const fonts = Object.freeze({
  heading: 'Georgia, Times New Roman, serif',
  body: 'system-ui, Segoe UI, Arial, sans-serif',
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
