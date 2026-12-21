// Copies only the public site files into dist/ for Cloudflare Pages.
// Deploy: node scripts/build-cloudflare.mjs && wrangler pages deploy --branch master
import { cpSync, mkdirSync } from 'node:fs';
mkdirSync('dist', { recursive: true });
for (const item of ['index.html', '404.html', 'stats.json', 'posters', 'videos']) cpSync(item, `dist/${item}`, { recursive: true });
console.log('dist/ ready');
