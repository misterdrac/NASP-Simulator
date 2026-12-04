// Copies build/site into build/pages-preview/NASP-Simulator/ so tests see the GitHub Pages sub-path layout.
import { cpSync, existsSync, rmSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../build/site', import.meta.url));
const preview = fileURLToPath(new URL('../build/pages-preview', import.meta.url));
if (!existsSync(site)) {
  console.error('Missing build/site; run npm run build first.');
  process.exit(1);
}
rmSync(preview, { recursive: true, force: true });
cpSync(site, preview + '/NASP-Simulator', { recursive: true });
console.log('Staged build/site at build/pages-preview/NASP-Simulator/.');
