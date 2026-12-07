import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import { palettes } from './src/app/palettes.ts';
import { page as dePage } from './src/i18n/de/page.ts';
import { page as enPage } from './src/i18n/en/page.ts';
import { page as hrPage, type PageMessages } from './src/i18n/hr/page.ts';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export const languages = ['hr', 'en', 'de'] as const;
type Language = (typeof languages)[number];
const language = (process.env.NASP_LANG ?? 'hr') as Language;
if (!languages.includes(language)) throw new Error(`NASP_LANG must be one of ${languages.join(', ')}`);

/** Croatian is published at the site root, the translations in en/ and de/ next to it. */
const folderOf = (lang: Language) => (lang === 'hr' ? '' : lang + '/');
const hrefTo = (target: Language) => (target === language ? './' : (language === 'hr' ? './' : '../') + folderOf(target));

const pages: Record<Language, PageMessages> = { hr: hrPage, en: enPage, de: dePage };

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Fills the {{key}} placeholders in index.html with this build's language. */
function pageText(page: PageMessages): Plugin {
  const values: Record<string, string> = {
    languageLinks: languages
      .map(
        lang =>
          `<a href="${hrefTo(lang)}" hreflang="${lang}" lang="${lang}" data-language="${lang}"` +
          (lang === language ? ' aria-current="true"' : '') +
          `><span class="flag flag-${lang}" aria-hidden="true"></span><span>${pages[lang].languageName}</span></a>`
      )
      .join(''),
    paletteButtons: palettes
      .map(
        ({ id, swatch }) =>
          `<button type="button" data-palette-choice="${id}" aria-pressed="false" style="--swatch: ${swatch}">` +
          `<span class="palette-swatch" aria-hidden="true"></span>${page.palettes[id]}</button>`
      )
      .join(''),
    footerDetails: page.footerDetails.map(paragraph => `<p>${paragraph}</p>`).join('')
  };
  for (const [key, value] of Object.entries(page)) if (typeof value === 'string') values[key] = escapeHtml(value);
  return {
    name: 'nasp-page-text',
    transformIndexHtml: html =>
      html.replace(/\{\{(\w+)\}\}/g, (placeholder, key: string) => {
        if (!(key in values)) throw new Error(`index.html: no text for ${placeholder}`);
        return values[key]!;
      })
  };
}

/** One static build per language; each works from any folder, including a GitHub Pages project sub-path. */
export default defineConfig(() => {
  const page = pages[language];
  const translated = language !== 'hr';
  return {
    root: here('.'),
    publicDir: here('public'),
    base: './',
    plugins: [preact(), pageText(page)],
    resolve: {
      alias: [
        { find: /^@lang\/(.*)$/, replacement: here(`src/i18n/${language}/`) + '$1' },
        // Course content: the Croatian v21 modules, or their translated copies.
        ...(translated
          ? [
              {
                find: /^@nasp\/study-core\/v21\/(.*)$/,
                replacement: here(`../../packages/study-core/src/i18n/${language}/`) + '$1'
              }
            ]
          : [])
      ]
    },
    build: {
      outDir: here('../../build/site/' + folderOf(language)),
      emptyOutDir: true,
      sourcemap: false,
      assetsInlineLimit: 0,
      target: 'es2022'
    },
    server: { host: '127.0.0.1', port: 5173, strictPort: true },
    preview: { host: '127.0.0.1', port: 4173, strictPort: true }
  };
});
