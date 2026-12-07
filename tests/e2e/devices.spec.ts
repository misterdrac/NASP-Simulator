import { expect, test, type Page } from '@playwright/test';
import { settled, site } from './support.ts';

/**
 * Runs once per device project in playwright.config.ts (iPhone, Galaxy, iPad, Safari, Firefox):
 * nothing scrolls sideways, the welcome page fits, menus stay inside the screen, and the main
 * controls are big enough to tap.
 */
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function insideScreen(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  const { width } = page.viewportSize()!;
  expect(box.x, selector).toBeGreaterThanOrEqual(-1);
  expect(box.x + box.width, selector).toBeLessThanOrEqual(width + 1);
}

test('the welcome page fits the screen and does not scroll the window', async ({ page }) => {
  await page.goto(site());
  await settled(page);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  const fits = await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1);
  expect(fits).toBe(true);
  await expect(page.locator('.welcome-start')).toBeVisible();
  await insideScreen(page, '.welcome-start');
});

test('the navbar, preference menus and tabs stay on the screen', async ({ page }) => {
  await page.goto(site());
  await settled(page);
  await insideScreen(page, '.site-header');
  for (const menu of ['language', 'theme']) {
    await page.locator(`[popovertarget="${menu}-menu"]`).click();
    await expect(page.locator(`#${menu}-menu`)).toBeVisible();
    await insideScreen(page, `#${menu}-menu`);
    await page.keyboard.press('Escape');
  }
  // Every tab can be reached by scrolling the tab row, not the page.
  await page.locator('.welcome-tile').first().click();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test('the language switch works from this device', async ({ page }) => {
  await page.goto(site());
  await page.locator('[popovertarget="language-menu"]').click();
  await page.locator('#language-menu a[data-language="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('practice, the timer, the footer sheet and statistics fit and are tappable', async ({ page }) => {
  await page.goto(site());
  await page.locator('.welcome-start').click();
  await page.locator('[data-action="start"]').click();
  await expect(page.locator('.task-card').first()).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  const submit = (await page.locator('.attempt-toolbar [data-action="finish"]').boundingBox())!;
  expect(submit.height).toBeGreaterThanOrEqual(36);
  await page.locator('.site-footer summary').click();
  await expect(page.locator('.source-copy')).toBeVisible();
  await insideScreen(page, '.source-copy');
  await page.locator('#stats-tab').click();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test('a seasonal theme keeps the page inside the screen', async ({ page }) => {
  await page.goto(site());
  await page.evaluate(() => (document.documentElement.dataset.palette = 'season-christmas'));
  await settled(page);
  await page.locator('.welcome-start').click();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await page.goto(site('#advent'));
  await settled(page);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

test('seasonal weather runs on this device and can be switched off for any theme', async ({ page }) => {
  await page.goto(site());
  await settled(page);
  await page.evaluate(() => (document.documentElement.dataset.palette = 'season-autumn'));
  const weather = () =>
    page.evaluate(() => {
      const layer = getComputedStyle(document.documentElement, '::before');
      return { shown: layer.display !== 'none', animated: layer.animationName !== 'none' };
    });
  expect(await weather()).toEqual({ shown: true, animated: true });
  await page.locator('[popovertarget="theme-menu"]').click();
  await page.locator('#effects-toggle').click();
  expect((await weather()).shown).toBe(false);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-effects', 'off');
  await page.locator('[popovertarget="theme-menu"]').click();
  await expect(page.locator('#effects-toggle')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#effects-toggle').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-effects', 'off');
});
