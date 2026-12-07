import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultPalette, isPalette, paletteStorageKey, palettes } from '../../apps/web/src/app/palettes.ts';
import { mascots } from '../../apps/web/src/app/season.ts';
import { page as hr } from '../../apps/web/src/i18n/hr/page.ts';
import { page as en } from '../../apps/web/src/i18n/en/page.ts';
import { page as de } from '../../apps/web/src/i18n/de/page.ts';
import { ui as uiHr } from '../../apps/web/src/i18n/hr/ui.ts';
import { ui as uiEn } from '../../apps/web/src/i18n/en/ui.ts';
import { ui as uiDe } from '../../apps/web/src/i18n/de/ui.ts';

const web = (path: string) => new URL('../../apps/web/' + path, import.meta.url);
const root = (path: string) => new URL('../../' + path, import.meta.url);
const read = (url: URL) => readFileSync(url, 'utf8');
const seasonCss = read(web('src/styles/seasons.css'));
const siteCss = read(web('src/styles/site.css'));
const indexHtml = read(web('index.html'));
const content = read(web('src/ui/content.tsx'));
const shell = read(web('src/ui/app.tsx'));
const mainEntry = read(web('src/ui/app.tsx'));
const format = read(web('src/ui/format.tsx'));

const seasons = palettes.filter(palette => palette.id.startsWith('season-'));
const names = (id: string) => id.replace('season-', '');
/** The declarations of one `:root[data-palette='<id>']` block. */
const block = (id: string) => seasonCss.match(new RegExp(`:root\\[data-palette='${id}'\\] \\{([^}]*)\\}`))?.[1] ?? '';

describe('palettes', () => {
  it('has unique ids, valid swatches and the original five plus ten seasonal themes', () => {
    const ids = palettes.map(palette => palette.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(palettes).toHaveLength(15);
    expect(ids.slice(0, 5)).toEqual(['forest', 'ocean', 'plum', 'amber', 'graphite']);
    expect(seasons).toHaveLength(10);
    for (const { swatch } of palettes) expect(swatch).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('uses graphite as the default and recognises only known ids', () => {
    expect(defaultPalette).toBe('graphite');
    expect(isPalette(defaultPalette)).toBe(true);
    expect(isPalette('season-winter')).toBe(true);
    expect(isPalette('season-nope')).toBe(false);
    expect(isPalette(null)).toBe(false);
    expect(paletteStorageKey).toBe('nasp-palette');
  });

  it('names the ten seasons the user asked for', () => {
    expect(seasons.map(season => names(season.id)).sort()).toEqual(
      ['autumn', 'carnival', 'christmas', 'easter', 'halloween', 'newyear', 'spring', 'summer', 'valentine', 'winter'].sort()
    );
  });
});

describe('page text', () => {
  const pages = { hr, en, de };

  it.each(Object.entries(pages))('%s names every palette', (_language, text) => {
    expect(Object.keys(text.palettes).sort()).toEqual(palettes.map(palette => palette.id).sort());
    for (const name of Object.values(text.palettes)) expect(name.trim().length).toBeGreaterThan(1);
  });

  it.each(Object.entries(pages))('%s has a home label and no "running since" footer text', (_language, text) => {
    expect(text.homeLabel.length).toBeGreaterThan(2);
    expect(JSON.stringify(text)).not.toMatch(/running since|radi od 0|seit 04/i);
  });

  it('keeps theme names different per language where the word differs', () => {
    expect(hr.palettes['season-winter']).toBe('Zima');
    expect(en.palettes['season-winter']).toBe('Winter');
    expect(de.palettes['season-christmas']).toBe('Weihnachten');
  });

  it('links neither the NASP collection nor the midterm reconstruction', () => {
    for (const text of Object.values(pages)) {
      const intro = text.footerDetails[0]!;
      expect(intro).not.toContain('libfile_a2db52304c208191a171248b6d056bd0');
      expect(intro).not.toContain('libfile_1877588546688191922777c19f1dcd2e');
      expect(intro).not.toContain('<a ');
    }
    expect(hr.footerDetails[0]).toContain('zbirku NASP');
  });
});

describe('welcome text', () => {
  it.each([
    ['hr', uiHr],
    ['en', uiEn],
    ['de', uiDe]
  ])('%s has a title, description and start label', (_language, text) => {
    expect(text.welcome.title.length).toBeGreaterThan(3);
    expect(text.welcome.text.length).toBeGreaterThan(30);
    expect(text.welcome.start.length).toBeGreaterThan(2);
  });

  it('has the same keys in every language', () => {
    expect(Object.keys(uiEn.welcome)).toEqual(Object.keys(uiHr.welcome));
    expect(Object.keys(uiDe.welcome)).toEqual(Object.keys(uiHr.welcome));
  });
});

describe('seasonal stylesheet', () => {
  const required = ['--seed', '--seed-dark', '--deco', '--trim', '--shape', '--tile-border', '--card-radius', '--btn-before'];

  it.each(seasons.map(season => season.id))('%s defines colours, decorations and four weather layers', id => {
    const css = block(id);
    for (const property of required) expect(css, property).toContain(property + ':');
    for (const layer of 'abcd') {
      for (const part of ['img', 'size', 'dur', 'dx', 'dy']) expect(css, `--${layer}-${part}`).toContain(`--${layer}-${part}:`);
    }
    expect(css).toContain(`--seed: ${seasons.find(season => season.id === id)!.swatch}`);
    expect(css).toContain('data:image/svg+xml');
  });

  it('derives every colour token for light and dark from the two seeds', () => {
    for (const token of ['--background', '--ink', '--muted', '--paper', '--rule', '--accent', '--accent-dark', '--accent-soft']) {
      expect(seasonCss).toMatch(new RegExp(`\\[data-theme='dark'\\] \\{[^}]*${token}:`));
      expect(seasonCss).toMatch(new RegExp(`data-palette\\^='season-'\\] \\{[^}]*${token}:`));
    }
  });

  it('keeps emoji out of buttons and the welcome page: only the active tab shows one', () => {
    expect(seasonCss).not.toContain('--deco2');
    expect(seasonCss).not.toMatch(/\.welcome[^{]*::(before|after)\s*\{[^}]*content:\s*var\(--deco\)/);
    expect(seasonCss).not.toMatch(/\.button[^{]*::(before|after)\s*\{[^}]*content:\s*var\(--deco\)/);
    const users = [...seasonCss.matchAll(/([^{}]+)\{[^}]*content: var\(--deco\)/g)].map(match => match[1]!.trim());
    expect(users).toHaveLength(1);
    expect(users[0]).toContain('aria-pressed');
  });

  it('declares keyframes for all four weather layers and the character animations', () => {
    for (const layer of 'abcd') expect(seasonCss).toContain(`@keyframes fx-${layer}`);
    for (const name of [
      'm-grow',
      'm-bloom',
      'm-spin',
      'm-fall',
      'm-twinkle',
      'm-blink',
      'm-hop',
      'm-flap',
      'm-float',
      'm-burst',
      'm-sway'
    ])
      expect(seasonCss, name).toContain(`@keyframes ${name}`);
  });

  it('shows the weather faintly behind study pages and vividly on the welcome page', () => {
    expect(seasonCss).toMatch(/z-index: 1;\s*pointer-events: none;\s*opacity: 0\.16/);
    expect(seasonCss).toMatch(/:has\(\.welcome\) body::after \{\s*opacity: 0\.9/);
    expect(seasonCss).toMatch(
      /\.workspace,\s*:root\[data-palette\^='season-'\] \.site-footer \{\s*position: relative;\s*z-index: 2/
    );
  });

  it('turns every animation off for reduced motion', () => {
    expect(seasonCss).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
  });

  it('keeps the character in the footer strip, hidden when the footer text is open and on narrow screens', () => {
    expect(seasonCss).toMatch(/#season-mascot \{\s*position: absolute;\s*bottom: 0;/);
    expect(seasonCss).toMatch(/width: 52px;\s*height: 52px/);
    expect(seasonCss).toContain('.site-footer:has(details[open]) #season-mascot');
    expect(seasonCss).toMatch(/max-width: 700px\) \{\s*#season-mascot \{\s*display: none !important/);
  });

  it('uses theme-specific button edges: frozen winter, muddy autumn, slimy Halloween', () => {
    expect(block('season-winter')).toMatch(/--btn-before:[^;]*#fff/);
    expect(block('season-autumn')).toContain('#4a3123');
    expect(block('season-halloween')).toContain('#fb923c');
  });
});

describe('theme icons and flags', () => {
  it.each(seasons.map(season => names(season.id)))('has an icon file for %s, wired into the theme menu', name => {
    const file = web(`src/assets/theme-icons/${name}.svg`);
    expect(existsSync(file)).toBe(true);
    expect(read(file)).toContain('<svg');
    expect(seasonCss).toContain(`[data-palette-choice='season-${name}'] .palette-swatch`);
    expect(seasonCss).toContain(`../assets/theme-icons/${name}.svg`);
  });

  it('ships the icon and flag licences', () => {
    expect(read(web('src/assets/theme-icons/LICENSE.txt'))).toContain('ISC License');
    expect(read(web('src/assets/flags/LICENSE.txt'))).toContain('MIT License');
  });

  it.each([
    ['hr', 'hr'],
    ['en', 'gb'],
    ['de', 'de']
  ])('shows the %s flag from %s.svg in the language button', (language, file) => {
    expect(existsSync(web(`src/assets/flags/${file}.svg`))).toBe(true);
    expect(siteCss).toContain(`.flag-${language} {\n  background-image: url('../assets/flags/${file}.svg');`);
  });
});

describe('seasonal characters', () => {
  it('has a character for every season and none for the plain themes', () => {
    for (const { id } of seasons) expect(mascots[id], id).toBeTruthy();
    for (const id of ['forest', 'ocean', 'plum', 'amber', 'graphite']) expect(mascots[id]).toBeUndefined();
  });

  it('gives Halloween two characters and everyone else one', () => {
    expect(Array.isArray(mascots['season-halloween'])).toBe(true);
    expect(mascots['season-halloween']).toHaveLength(2);
    for (const { id } of seasons.filter(season => season.id !== 'season-halloween')) expect(typeof mascots[id]).toBe('string');
  });

  it('draws well-formed SVG fragments with an animation hook where the character moves', () => {
    const all = Object.values(mascots).flat();
    for (const art of all) {
      expect(art).not.toMatch(/undefined|NaN|\[object/);
      const open = (art.match(/<g[\s>]/g) ?? []).length;
      expect(open).toBe((art.match(/<\/g>/g) ?? []).length);
    }
    expect(mascots['season-spring']).toContain('m-grow');
    expect(mascots['season-autumn']).toContain('m-fall');
    expect(mascots['season-christmas']).toContain('m-twinkle');
    expect(mascots['season-valentine']).toContain('m-flap');
    expect(mascots['season-newyear']).toContain('m-burst');
  });

  it('keeps the characters in the footer, not over the content', () => {
    expect(indexHtml).toMatch(/<footer class="site-footer">\s*<div id="season-mascot"/);
  });
});

describe('page shell', () => {
  it('has the home button before the brand and loads the seasonal stylesheet after the palettes', () => {
    expect(indexHtml.indexOf('id="home-button"')).toBeGreaterThan(0);
    expect(indexHtml.indexOf('id="home-button"')).toBeLessThan(indexHtml.indexOf('class="brand"'));
    expect(indexHtml.indexOf('palettes.css')).toBeLessThan(indexHtml.indexOf('seasons.css'));
    expect(indexHtml).toContain('aria-label="{{homeLabel}}"');
  });

  it('starts with graphite before the first paint when nothing is saved', () => {
    expect(indexHtml).toContain("dataset.palette = palette || 'graphite'");
  });

  it('shows the language as a flag, not as a code', () => {
    expect(indexHtml).toContain('class="flag flag-{{lang}}"');
    expect(indexHtml).not.toContain('{{langCode}}');
  });

  it('has a one-line footer with only the version', () => {
    const version = JSON.parse(read(root('package.json'))).version as string;
    expect(indexHtml).toContain(`<span>v${version}</span>`);
    expect(indexHtml).not.toMatch(/running since/);
  });
});

describe('layout rules', () => {
  it('never scrolls the window on the welcome page', () => {
    expect(siteCss).toMatch(/:root:has\(\.welcome\) \{\s*overflow: hidden/);
    expect(siteCss).toMatch(/:root:has\(\.welcome\) body \{\s*height: 100dvh/);
  });

  it('keeps the footer without extra bottom padding, centred', () => {
    expect(siteCss).toMatch(/\.site-footer \{\s*padding-bottom: 0/);
    expect(siteCss).toMatch(/\.site-footer \.footer-inner \{\s*justify-content: center;\s*text-align: center/);
  });

  it('puts the navbar content flush to both screen edges', () => {
    expect(siteCss).toMatch(/\.top-inner \{\s*max-width: none;\s*padding-inline: 14px/);
  });

  it('centres the welcome content as one column', () => {
    expect(siteCss).toMatch(/\.welcome \{\s*justify-items: center;\s*text-align: center/);
  });
});

describe('welcome page logic', () => {
  it('offers exactly lectures, problems, theory and proofs as tiles', () => {
    const tiles = content.match(/const WELCOME_TABS = '([^']*)'/)?.[1] ?? '';
    expect(tiles.split(',').map(part => part.trim())).toEqual([
      '#lectures-tab',
      '[data-kind="problems"]',
      '[data-kind="theory"]',
      '#proofs-tab'
    ]);
  });

  it('is shown once per session and skipped for deep links and practice links', () => {
    expect(mainEntry).toContain("sessionStorage.getItem('nasp-welcomed')");
    expect(mainEntry).toMatch(/!startingView && !startingPractice/);
  });

  it('selects no tab while the welcome page is open and clears the address hash', () => {
    const branch = shell.slice(shell.indexOf('if (app.welcome) {'), shell.indexOf('stickyControls.disconnect()'));
    expect(branch).toContain("tab.setAttribute('aria-pressed', 'false')");
    expect(branch).toContain("tab.removeAttribute('aria-current')");
    expect(branch).toContain('history.replaceState');
  });

  it('leaves the welcome page when any navbar tab is used and comes back through the home button', () => {
    expect(shell).toContain("tabs.addEventListener('click', leaveWelcome, true)");
    expect(shell).toMatch(/#home-button'\)\.addEventListener\('click', \(\) => \{[^}]*app\.welcome = true;/);
  });

  it('hides the P01-P06 collection links but keeps slide links for P07-P12', () => {
    expect(format).toMatch(/lecture <= 'P06' \? \(?\s*<>\{children\}<\/>/);
    expect(content).toContain("dataset.lectureId! <= 'P06') link.remove()");
  });
});

describe('footer transition and Christmas lights', () => {
  it('opens the footer text smoothly, and not at all animated for reduced motion', () => {
    expect(siteCss).toMatch(/\.site-footer details::details-content \{\s*position: absolute;/);
    expect(siteCss).toMatch(/opacity: 0;\s*translate: 0 10px;/);
    expect(siteCss).toMatch(/details\[open\]::details-content \{\s*opacity: 1;\s*translate: 0 0;/);
    expect(siteCss).toContain('content-visibility 0.28s allow-discrete');
    expect(siteCss).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.site-footer details::details-content \{\s*transition: none/);
  });

  it('makes the Christmas strip two layers of bulbs that glow slowly and out of step', () => {
    const duration = (name: string) => Number(seasonCss.split('animation: ' + name + ' ')[1]?.split('s ')[0]);
    expect(duration('lights-red')).toBeGreaterThanOrEqual(8);
    expect(duration('lights-green')).toBeGreaterThanOrEqual(8);
    expect(duration('lights-red')).not.toBe(duration('lights-green'));
    expect(seasonCss).toContain('#e53935 2px');
    expect(seasonCss).toContain('#43a047 2px');
  });

  it('keeps the glow gentle: opacity never drops below half and keyframes are irregular', () => {
    for (const name of ['lights-red', 'lights-green']) {
      const start = seasonCss.indexOf('@keyframes ' + name);
      const frames = seasonCss.slice(start, seasonCss.indexOf('@media', start));
      const opacities = [...frames.matchAll(/opacity: ([\d.]+)/g)].map(match => Number(match[1]));
      expect(opacities.length).toBeGreaterThanOrEqual(5);
      expect(Math.min(...opacities)).toBeGreaterThanOrEqual(0.5);
      expect(Math.max(...opacities)).toBeLessThanOrEqual(1);
      const steps = [...frames.matchAll(/(\d+)%/g)].map(match => Number(match[1]));
      expect(new Set(steps).size).toBeGreaterThanOrEqual(5);
    }
  });

  it('switches the lights off for reduced motion and keeps other themes static', () => {
    expect(seasonCss).toMatch(/season-christmas'\] :is\(\.site-header, \.site-footer\)::before,[\s\S]*?animation: none/);
    expect(seasonCss.match(/lights-red/g)!.length).toBeGreaterThanOrEqual(2);
    expect(seasonCss).not.toMatch(/season-autumn'\][^{]*lights/);
  });
});

describe('release files', () => {
  const version = JSON.parse(read(root('package.json'))).version as string;

  it('uses one version everywhere', () => {
    for (const file of ['apps/web/package.json', 'packages/study-core/package.json'])
      expect(JSON.parse(read(root(file))).version, file).toBe(version);
    expect(JSON.parse(read(root('package-lock.json'))).version).toBe(version);
  });

  it('describes the current version first in the changelog', () => {
    const changelog = read(root('CHANGELOG.md'));
    expect(changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m)?.[1]).toBe(version);
    expect(changelog).toMatch(/## \[1\.0\.4\] - 2026-12-07/);
  });

  it('keeps the README short and free of emoji', () => {
    const readme = read(root('README.md'));
    expect(readme.split('\n').length).toBeLessThan(45);
    expect(readme).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(readme).toMatch(/Tech stack/);
  });

  it('serves SVG files with the right type from the local static server', () => {
    expect(read(root('scripts/serve-reference.mjs'))).toContain("'.svg': 'image/svg+xml'");
  });
});

describe('lazy lecture routing', () => {
  it('finds the same lectures as the v21 lecture guide', async () => {
    const { lectureAt: v21 } = await import('@nasp/study-core/v21/lecture-guide.mjs');
    const { lectureAt } = await import('../../apps/web/src/ui/route.ts');
    for (const hash of ['', '#advent', '#predavanja-p01', '#predavanja-p12', '#predavanja-p13', '#predavanja-p08-crveno-crna'])
      expect(lectureAt(hash), hash).toBe(v21(hash));
  });
});
