// Builds the static site once per language: Croatian at build/site, English and German in build/site/en and /de.
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const configFile = fileURLToPath(new URL('../apps/web/vite.config.ts', import.meta.url));
// Croatian first: its build empties build/site, the translations then add their own folders.
for (const language of ['hr', 'en', 'de']) {
  process.env.NASP_LANG = language;
  await build({ configFile, logLevel: 'warn' });
  console.log(`Built ${language}.`);
}
