import { escapeXml } from './renderers/svg.mjs';

export function renderProfilePreview(headline, readme) {
  const title = escapeXml(headline);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="../">
  <title>${title} — P04 preview</title>
  <style>
    :root { color-scheme: dark; --bg: #0d1117; --fg: #e6edf3; --panel: #161b22; --border: #30363d; }
    [data-theme="light"] { color-scheme: light; --bg: #ffffff; --fg: #1f2328; --panel: #f6f8fa; --border: #d0d7de; }
    body { margin: 0; background: var(--bg); color: var(--fg); font-family: system-ui, -apple-system, sans-serif; }
    .preview-toolbar {
      position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
      padding: 8px 16px; background: var(--panel); border-bottom: 1px solid var(--border); font-size: 13px;
    }
    .preview-toolbar label { display: inline-flex; align-items: center; gap: 6px; }
    .preview-toolbar select, .preview-toolbar button {
      background: var(--bg); color: var(--fg); border: 1px solid var(--border); border-radius: 6px; padding: 4px 8px; font: inherit; cursor: pointer;
    }
    main { width: min(calc(100% - 32px), 860px); margin: 18px auto; }
    main[data-width="desktop"] { width: min(calc(100% - 32px), 860px); }
    main[data-width="tablet"] { width: min(calc(100% - 24px), 768px); }
    main[data-width="mobile"] { width: min(calc(100% - 16px), 390px); }
    main[data-width="narrow"] { width: min(calc(100% - 8px), 320px); }
    main p { margin: 0; line-height: 0; }
    main img { max-width: 100%; height: auto; vertical-align: top; }
    main a:focus-visible img { outline: 3px solid #e5af39; outline-offset: -3px; }
    @media (max-width: 480px) {
      main { width: calc(100% - 20px); margin: 10px auto; }
    }
  </style>
</head>
<body>
  <header class="preview-toolbar" aria-label="Local preview controls">
    <strong>Grand Line Preview</strong>
    <label>Viewport
      <select id="viewport-select">
        <option value="desktop" selected>Desktop (860px)</option>
        <option value="tablet">Tablet (768px)</option>
        <option value="mobile">Mobile (390px)</option>
        <option value="narrow">Narrow (320px)</option>
      </select>
    </label>
    <label>Background
      <select id="theme-select">
        <option value="dark" selected>Dark (#0d1117)</option>
        <option value="light">Light (#ffffff)</option>
      </select>
    </label>
    <label>Motion
      <select id="motion-select">
        <option value="animated" selected>Animated</option>
        <option value="static">Static fallback</option>
      </select>
    </label>
  </header>
  <main aria-label="${title}" data-width="desktop">
${readme}  </main>
  <script>
    const root = document.documentElement;
    const main = document.querySelector('main');
    document.getElementById('viewport-select').addEventListener('change', (e) => {
      main.dataset.width = e.target.value;
    });
    document.getElementById('theme-select').addEventListener('change', (e) => {
      root.dataset.theme = e.target.value;
    });
    document.getElementById('motion-select').addEventListener('change', (e) => {
      const staticMode = e.target.value === 'static';
      for (const pic of main.querySelectorAll('picture')) {
        const img = pic.querySelector('img');
        const src = pic.querySelector('source');
        if (!img || !src) continue;
        if (!img.dataset.animatedSrc) img.dataset.animatedSrc = img.getAttribute('src');
        img.setAttribute('src', staticMode ? src.getAttribute('srcset') : img.dataset.animatedSrc);
      }
    });
  </script>
</body>
</html>
`;
}
