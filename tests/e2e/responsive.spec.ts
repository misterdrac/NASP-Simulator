import { expect, test, type Page } from '@playwright/test';
import { settled, site } from './support.ts';

/**
 * The layout is fluid: no view may scroll the page sideways at any common width. Wide content
 * (the tab row, tables, red-black trees) scrolls inside its own container, as in v21.
 */
const widths = [320, 360, 390, 430, 768, 1024, 1280, 1920, 2560];
const routes = ['', '#predavanja-p01', '#predavanja-p08-crveno-crna', '#banka-pitanja', '#dokazi', '#advent'];

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

test('every view fits the screen width from 320 to 2560 px', async ({ page }) => {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(site(route));
      await settled(page);
      expect(await horizontalOverflow(page), `${route || 'katalog'} at ${width}px`).toBeLessThanOrEqual(0);
    }
    // A running session and the statistics.
    await page.locator('.tabs [data-kind="mock"]').click();
    if (await page.getByRole('button', { name: 'Nastavi sesiju' }).count())
      await page.getByRole('button', { name: 'Nastavi sesiju' }).click();
    else await page.locator('[data-action="start"]').click();
    await expect(page.locator('.task-card').first()).toBeVisible();
    expect(await horizontalOverflow(page), `session at ${width}px`).toBeLessThanOrEqual(0);
    await page.locator('#stats-tab').click();
    expect(await horizontalOverflow(page), `statistics at ${width}px`).toBeLessThanOrEqual(0);
  }
});
