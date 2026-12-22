import { escapeXml } from './renderers/svg.mjs';

export function renderProfilePreview(headline, readme) {
  const title = escapeXml(headline);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="../">
  <title>${title} — P02 preview</title>
  <style>
    :root { color-scheme: dark; background: #0d1117; }
    body { margin: 0; }
    main { width: min(calc(100% - 32px), 860px); margin: 18px auto; }
    main p { margin: 0; line-height: 0; }
    main img { max-width: 100%; height: auto; vertical-align: top; }
    main a:focus-visible img { outline: 3px solid #e5af39; outline-offset: -3px; }
    @media (max-width: 480px) {
      main { width: calc(100% - 20px); margin: 10px auto; }
    }
  </style>
</head>
<body>
  <main aria-label="${title}">
${readme}  </main>
</body>
</html>
`;
}
