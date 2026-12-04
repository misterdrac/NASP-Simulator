// Fails the build when the published site contains server code, credentials or a name that was removed.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../build/site', import.meta.url));

const forbidden = [
  // Owner decision: no mention of the professor's name anywhere in the published site.
  // Unicode-aware boundaries: JavaScript's \b treats letters like "č" as non-letters ("očekivana").
  { label: "professor's name", pattern: /[ŠS]tajduhar|(?<!\p{L})Ivan(?:a|ov|ova|ove|u)?(?!\p{L})|advent-ivan/u },
  // The site has no backend (Vite's module preloading uses fetch only for its own files).
  { label: 'API call', pattern: /\/api\// },
  { label: 'database URL', pattern: /postgres(?:ql)?:\/\/[^"'\s]+/ },
  { label: 'private key block', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ }
];

function filesIn(folder) {
  return readdirSync(folder).flatMap(name => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesIn(path) : [path];
  });
}

if (!existsSync(site)) {
  console.error('Missing ' + site + '; run the build first.');
  process.exit(1);
}
let problems = 0;
const files = filesIn(site);
for (const file of files.filter(path => /\.(js|css|html|json|txt)$/.test(path))) {
  const text = readFileSync(file, 'utf8');
  for (const rule of forbidden) {
    const match = rule.pattern.exec(text);
    if (match) {
      problems++;
      console.error(`${rule.label} found in ${file}: …${text.slice(Math.max(0, match.index - 40), match.index + 40)}…`);
    }
  }
}
// Each language build has its own page, and the translations carry no Croatian text.
for (const [folder, lang] of [
  ['', 'hr'],
  ['en', 'en'],
  ['de', 'de']
]) {
  const index = join(site, folder, 'index.html');
  if (!existsSync(index) || !readFileSync(index, 'utf8').includes(`<html lang="${lang}">`)) {
    problems++;
    console.error(`Missing or wrong ${lang} page: ${index}`);
  }
  if (lang === 'hr') continue;
  for (const file of filesIn(join(site, folder)).filter(path => /\.(js|html)$/.test(path))) {
    // The search folds "đ" to "d" in every language; that one call is not Croatian text.
    const text = readFileSync(file, 'utf8').replaceAll('.replaceAll(`đ`,`d`)', '');
    const match = /[čćžšđČĆŽŠĐ]/.exec(text);
    if (match) {
      problems++;
      console.error(`Croatian text in the ${lang} build (${file}): "${match[0]}"`);
    }
  }
}
if (problems) process.exit(1);
console.log(`Bundle check passed: ${files.length} files in build/site, no server code, credentials or removed names.`);
