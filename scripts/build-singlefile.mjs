import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');

const htmlPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');

const assetFiles = fs.readdirSync(assetsDir);
const cssFiles = assetFiles.filter((f) => f.endsWith('.css'));
const jsFiles = assetFiles.filter((f) => f.endsWith('.js'));

const inlineCss = cssFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n');

const inlineJs = jsFiles
  .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
  .join('\n')
  // Prevent accidental premature closing of inline <script> tag
  .replace(/<\/script>/gi, '<\\/script>');

// Remove external Vite stylesheet/script tags from dist/index.html
html = html.replace(/<link[^>]*rel="stylesheet"[^>]*>/gi, '');
html = html.replace(/<script[^>]*type="module"[^>]*src="[^"]*"[^>]*><\/script>/gi, '');

// Inject inlined CSS into <head> and inlined JS before </body>
html = html.replace('</head>', `  <style>\n${inlineCss}\n  </style>\n</head>`);
html = html.replace('</body>', `  <script type="module">\n${inlineJs}\n  </script>\n</body>`);

const outPath = path.join(rootDir, 'igcse-pseudocode-idle.html');
fs.writeFileSync(outPath, html, 'utf8');

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`✓ Created self-contained single-file bundle: ${outPath} (${kb} KB)`);
