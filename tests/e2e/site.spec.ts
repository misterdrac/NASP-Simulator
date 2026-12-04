import { expect, test } from '@playwright/test';
import { appUrl, settled, site } from './support.ts';

/** The published site: browser-only storage, no server calls, and none of the removed names. */
const routes = [
  '',
  '#predavanja',
  '#predavanja-p08-crveno-crna',
  '#zadaci-p01',
  '#teorija-k1',
  '#banka-pitanja',
  '#dokazi',
  '#advent'
];
const removedName = /[ŠS]tajduhar|(?<!\p{L})Ivan(?:a|ov|ova|ove|u)?(?!\p{L})/u;

test('no page shows the removed name, and nothing is requested outside the site', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', request => {
    if (!request.url().startsWith(appUrl + '/')) outside.push(request.url());
  });
  for (const route of routes) {
    await page.goto(site(route));
    await settled(page);
    expect(await page.locator('body').innerText(), route || 'katalog').not.toMatch(removedName);
    const attributes = await page.evaluate(() =>
      [...document.querySelectorAll('[aria-label], [alt], [title]')].map(element =>
        ['aria-label', 'alt', 'title'].map(name => element.getAttribute(name) ?? '').join(' ')
      )
    );
    expect(attributes.join(' '), route || 'katalog').not.toMatch(removedName);
  }
  expect(outside).toEqual([]);
});

test('a finished mock exam shows the mascot without any caption and stays saved after a reload', async ({ page }) => {
  await page.goto(site());
  await page.locator('.tabs [data-kind="mock"]').click();
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('.task-card')).toHaveCount(7);
  const card = page.locator('.task-card').first();
  const number = card.locator('input[type="text"][data-index]').first();
  if (await number.count()) await number.fill('1');
  else await card.locator('input[data-index]').first().check();
  await page.locator('.attempt-toolbar [data-action="finish"]').click();
  await page.locator('#confirm-action').click();
  await expect(page.getByRole('heading', { name: 'Sažetak sesije' })).toBeVisible();
  await expect(page.locator('.metrics dd').first()).toHaveText(/\/ 35$/);
  await expect(page.locator('figcaption')).toHaveCount(0);
  expect(await page.locator('#screen').innerText()).not.toMatch(removedName);

  await page.reload();
  await page.locator('#stats-tab').click();
  await expect(page.getByRole('heading', { name: 'Povijest sesija' })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).some(key => key.startsWith('nasp-vjezba-rezultat:')))).toBe(true);
});

test('the footer is centered and shows the version line', async ({ page }) => {
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(site());
    const footer = await page.evaluate(() => {
      const inner = document.querySelector('.footer-inner')!.getBoundingClientRect();
      const centerOf = (selector: string) => {
        const box = document.querySelector(selector)!.getBoundingClientRect();
        return box.left + box.width / 2;
      };
      return {
        innerCenter: inner.left + inner.width / 2,
        centers: ['.site-footer summary', '.footer-year', '.footer-version'].map(centerOf),
        aligns: ['.footer-year', '.footer-version'].map(selector => getComputedStyle(document.querySelector(selector)!).textAlign)
      };
    });
    for (const center of footer.centers) expect(Math.abs(center - footer.innerCenter), `${width}px`).toBeLessThan(2);
    expect(footer.aligns).toEqual(['center', 'center']);
    await expect(page.locator('.footer-version')).toHaveText('v1.0.1 - running since 04.12.2026.');
  }
});
