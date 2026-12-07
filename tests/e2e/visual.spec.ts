import { expect, test, type Page } from '@playwright/test';
import { appUrl, referenceUrl, settled, site } from './support.ts';

/**
 * Screenshots of the redesigned site against stored baselines (tests/e2e/__screenshots__), per view, width and theme.
 * The date is fixed so the Advent calendar looks the same every day. After an intended design change, refresh them with
 * `npx playwright test visual.spec --update-snapshots` and look at the new images before committing.
 */
const views = [
  { name: 'welcome', hash: '', welcome: true },
  { name: 'katalog', hash: '' },
  { name: 'P08 crveno-crna stabla', hash: '#predavanja-p08-crveno-crna' },
  { name: 'banka pitanja', hash: '#banka-pitanja' },
  { name: 'dokazi', hash: '#dokazi' },
  { name: 'statistika', hash: '#statistika-prazna' },
  { name: 'Advent', hash: '#advent' }
];
const widths = [1440, 390];
const themes = ['light', 'dark'] as const;

async function prepare(page: Page, hash: string, welcome: boolean, theme: 'light' | 'dark') {
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00+01:00'));
  if (!welcome) await page.addInitScript(() => sessionStorage.setItem('nasp-welcomed', '1'));
  await page.goto(site(hash === '#statistika-prazna' ? '' : hash));
  await settled(page);
  if (hash === '#statistika-prazna') await page.locator('#stats-tab').click();
  await page.evaluate(selected => (document.documentElement.dataset.theme = selected), theme);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

for (const width of widths) {
  for (const theme of themes) {
    test.describe(`${width}px ${theme}`, () => {
      test.use({ viewport: { width, height: 900 }, reducedMotion: 'reduce', colorScheme: theme });
      for (const view of views) {
        test(view.name + ' looks as designed', async ({ page }) => {
          await prepare(page, view.hash, Boolean(view.welcome), theme);
          await expect(page).toHaveScreenshot(`${view.name.replaceAll(' ', '-')}-${width}-${theme}.png`, {
            animations: 'disabled',
            fullPage: false
          });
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
