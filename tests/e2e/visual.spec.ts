import { expect, test, type Page } from '@playwright/test';
import { appUrl, differenceRatio, referenceUrl, settled, site } from './support.ts';

/**
 * v21 versus the published site on the same route, width and theme. The intentionally changed texts (the Advent
 * tab, the Advent title and the centered footer) are hidden in both screenshots, and the header controls (v21: the
 * theme toggle; now: language, palette and theme) are taken out of both layouts; everything else must match v21.
 */
const views = [
  { name: 'katalog', hash: '' },
  { name: 'P08 crveno-crna stabla', hash: '#predavanja-p08-crveno-crna' },
  { name: 'banka pitanja', hash: '#banka-pitanja' },
  { name: 'dokazi', hash: '#dokazi' },
  { name: 'statistika', hash: '#statistika-prazna' },
  { name: 'Advent', hash: '#advent' }
];
const widths = [1440, 360];
const themes = ['light', 'dark'] as const;

async function capture(page: Page, base: string, hash: string, theme: 'light' | 'dark') {
  await page.goto(base + '/' + (hash === '#statistika-prazna' ? '' : hash));
  await settled(page);
  if (hash === '#statistika-prazna') await page.locator('#stats-tab').click();
  await page.evaluate(selected => {
    document.documentElement.dataset.theme = selected;
    for (const renamed of document.querySelectorAll('#advent-tab, .advent-header h1, .footer-inner'))
      renamed.setAttribute('style', 'visibility:hidden');
    for (const controls of document.querySelectorAll('.site-prefs, #theme-toggle'))
      controls.setAttribute('style', 'display:none');
    // Deep links scrolled under the full header; scroll again now that both headers have the same height.
    if (location.hash.startsWith('#predavanja-')) {
      const header = document.querySelector<HTMLElement>('.site-header')!;
      document.documentElement.style.setProperty('--site-header-height', header.offsetHeight + 'px');
      document.querySelector(location.hash)?.scrollIntoView();
    }
  }, theme);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  return page.screenshot({ animations: 'disabled' });
}

for (const width of widths) {
  for (const theme of themes) {
    // Skipped since 1.0.4: the redesign (navbar, welcome page, graphite default, shared footer) intentionally no longer
    // matches the v21 screenshots. Content parity is still covered by the other specs and the unit tests.
    test.describe.skip(`${width}px ${theme}`, () => {
      test.use({ viewport: { width, height: 900 }, reducedMotion: 'reduce', colorScheme: theme });
      for (const view of views) {
        test(view.name + ' matches v21', async ({ page }) => {
          const reference = await capture(page, referenceUrl, view.hash, theme);
          const current = await capture(page, appUrl, view.hash, theme);
          const ratio = differenceRatio(reference, current);
          test.info().annotations.push({ type: 'difference', description: (ratio * 100).toFixed(3) + ' %' });
          expect(ratio).toBeLessThan(0.01);
        });
      }
    });
  }
}

test('sticky header, full-width footer rule, deep links and the nine tabs', async ({ page }) => {
  for (const base of [referenceUrl, appUrl]) {
    await page.goto(base + '/#predavanja-p08-crveno-crna');
    await settled(page);
    const layout = await page.evaluate(() => {
      const header = document.querySelector('.site-header')!.getBoundingClientRect();
      const footer = getComputedStyle(document.querySelector('.site-footer')!);
      const target = document.querySelector(location.hash)!.getBoundingClientRect();
      return {
        position: getComputedStyle(document.querySelector('.site-header')!).position,
        footerWidth: document.querySelector('.site-footer')!.getBoundingClientRect().width,
        viewport: document.documentElement.clientWidth,
        footerRule: footer.borderTopStyle,
        targetBelowHeader: target.top >= header.bottom - 1,
        tabs: [...document.querySelectorAll('.tabs > *')].map(tab => tab.textContent!.trim())
      };
    });
    expect(layout.position).toBe('sticky');
    expect(layout.footerWidth).toBe(layout.viewport);
    expect(layout.footerRule).toBe('solid');
    expect(layout.targetBelowHeader).toBe(true);
    expect(layout.tabs.slice(0, 8)).toEqual([
      'Predavanja',
      'Zadaci',
      'Teorija',
      'Probni kolokvij',
      'Probni završni',
      'Banka pitanja',
      'Dokazi',
      'Statistika'
    ]);
    expect(layout.tabs[8]).toBe(base === appUrl ? 'NASP Adventska kućica' : 'Ivanova adventska kućica');
  }
});

test('P08 keeps interactive red-black transformations with NULL leaves', async ({ page }) => {
  await page.goto(site('#predavanja-p08-crveno-crna'));
  const lab = page
    .locator('[data-rb-practice]')
    .filter({ has: page.locator('[data-rb-action="next"]:visible') })
    .first();
  await expect(lab).toBeVisible();
  await lab.locator('[data-rb-nulls]').check();
  await expect(lab.locator('[data-rb-visual]')).toContainText('NULL');
  const explanation = lab.locator('[data-rb-explanation]');
  const before = await explanation.innerText();
  await lab.locator('[data-rb-action="next"]').click();
  await expect.poll(() => explanation.innerText()).not.toBe(before);
  await lab.locator('[data-rb-action="end"]').click();
  await expect(lab.locator('[data-rb-position]')).not.toBeEmpty();
});

test('all 16 illustrations load from the sub-path', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) failed.push(response.url());
  });
  for (const hash of ['#predavanja', '#advent']) {
    await page.goto(site(hash));
    await settled(page);
  }
  for (const file of [
    'advent-lik-bic',
    'advent-lik-metla',
    'advent-kucica',
    'advent-snijeg',
    'advent-snjegovic',
    'profesor-bodri',
    'profesor-mete',
    'profesor-metla',
    'profesor-nasp',
    'profesor-objasnjava',
    'profesor-palac',
    'profesor-razmislja',
    'profesor-slavi',
    'profesor-zamah',
    'rekvizit-bic',
    'rekvizit-metla'
  ]) {
    const reply = await page.request.get(site(file + '.webp'));
    expect(reply.status(), file).toBe(200);
  }
  expect(failed.filter(url => !url.endsWith('favicon.ico'))).toEqual([]);
});
