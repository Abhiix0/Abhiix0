import { escapeXml } from './renderers/svg.mjs';

export function renderProfilePreview(headline, readme, sections) {
  const title = escapeXml(headline);
  const ids = sections.flatMap(({ id, rows }) => rows.flat().map(() => id));
  const options = sections.map(({ id }) => `<option value="${escapeXml(id)}">${escapeXml(id)}</option>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="../">
  <title>${title} — profile preview</title>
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
    main [hidden] { display: none !important; }
    main img { max-width: 100%; height: auto; vertical-align: top; }
    main a:focus-visible img { outline: 3px solid #e5af39; outline-offset: -3px; }
    @media (max-width: 480px) {
      main { width: calc(100% - 20px); margin: 10px auto; }
    }
  </style>
</head>
<body>
  <header class="preview-toolbar" aria-label="Local preview controls">
    <strong>Inventor Captain Preview</strong>
    <label>Module
      <select id="module-select"><option value="">Full profile</option>${options}</select>
    </label>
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
        <option value="system" selected>Follow system</option>
        <option value="animated">Normal motion</option>
        <option value="static">Static fallback</option>
      </select>
    </label>
  </header>
  <main aria-label="${title}" data-width="desktop">
${readme}  </main>
  <script>
    const root = document.documentElement;
    const main = document.querySelector('main');
    const modules = ${JSON.stringify(ids)};
    const moduleSelect = document.getElementById('module-select');
    const selectModule = (id) => {
      moduleSelect.value = id;
      Array.from(main.querySelector('p').children).forEach((image, index) => {
        image.hidden = Boolean(id) && modules[index] !== id;
      });
    };
    moduleSelect.addEventListener('change', () => {
      history.replaceState(null, '', '#' + moduleSelect.value);
      selectModule(moduleSelect.value);
    });
    const syncModule = () => {
      const id = location.hash.slice(1);
      selectModule(modules.includes(id) ? id : '');
    };
    window.addEventListener('hashchange', syncModule);
    syncModule();
    const narrowArt = main.querySelector('source[media="(max-width: 600px)"]');
    const motionArt = main.querySelectorAll('source[media="(prefers-reduced-motion: reduce)"]');
    document.getElementById('viewport-select').addEventListener('change', (e) => {
      main.dataset.width = e.target.value;
      if (narrowArt) narrowArt.media = ['mobile', 'narrow'].includes(e.target.value) ? 'all' : '(max-width: 600px)';
    });
    document.getElementById('theme-select').addEventListener('change', (e) => {
      root.dataset.theme = e.target.value;
    });
    document.getElementById('motion-select').addEventListener('change', (e) => {
      const media = { system: '(prefers-reduced-motion: reduce)', animated: 'not all', static: 'all' };
      for (const source of motionArt) {
        source.media = media[e.target.value];
      }
    });
  </script>
</body>
</html>
`;
}
