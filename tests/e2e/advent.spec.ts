import { expect, test } from '@playwright/test';
import { makeProblem } from '@nasp/study-core/v21/problems.mjs';
import { adventPlan } from '@nasp/study-core/v21/advent.mjs';
import { site } from './support.ts';

test('snow falls over the house, the scene animates and clicks pass through the snow', async ({ page }) => {
  await page.goto(site('#advent'));
  await expect(page.locator('.advent-flake')).toHaveCount(32);
  await expect(page.locator('[data-advent-day]')).toHaveCount(24);
  const styles = await page.evaluate(() => ({
    snow: getComputedStyle(document.querySelector('.advent-snowfall')!).pointerEvents,
    flake: getComputedStyle(document.querySelector('.advent-flake')!).animationName,
    whip: getComputedStyle(document.querySelector('.advent-lik-whip')!).animationName,
    sweep: getComputedStyle(document.querySelector('.advent-swept-snow')!).animationName,
    snowman: (document.querySelector('.advent-snowman') as HTMLImageElement).naturalWidth
  }));
  expect(styles.snow).toBe('none');
  expect(styles.flake).toContain('advent-fall');
  expect(styles.whip).not.toBe('none');
  expect(styles.sweep).not.toBe('none');
  expect(styles.snowman).toBeGreaterThan(0);
  const today = page.locator('[data-advent-day][aria-current="date"]');
  if (await today.count()) await expect(today).toHaveAttribute('aria-label', /danas/);
});

test('opening a window pauses the scene and closing returns focus to the same window', async ({ page }) => {
  await page.goto(site('#advent'));
  const window5 = page.locator('[data-advent-day="5"]');
  await window5.click();
  const dialog = page.locator('dialog.advent-task');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('summary', { hasText: 'Hint' })).toBeVisible();
  const paused = await page.evaluate(() => getComputedStyle(document.querySelector('.advent-lik-whip')!).animationPlayState);
  expect(paused).toBe('paused');
  await dialog.getByRole('button', { name: 'Zatvori zadatak' }).click();
  await expect(dialog).toBeHidden();
  await expect(window5).toBeFocused();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('shows a static scene with the same calendar', async ({ page }) => {
    await page.goto(site('#advent'));
    await expect(page.locator('[data-advent-day]')).toHaveCount(24);
    const names = await page.evaluate(() =>
      ['.advent-flake', '.advent-lik-whip', '.advent-lik-broom', '.advent-swept-snow'].map(
        selector => getComputedStyle(document.querySelector(selector)!).animationName
      )
    );
    expect(names.every(name => name === 'none')).toBe(true);
  });
});

test.describe('narrow screen', () => {
  test.use({ viewport: { width: 360, height: 800 } });
  test('keeps all 24 windows reachable above the characters', async ({ page }) => {
    await page.goto(site('#advent'));
    const layout = await page.evaluate(() => {
      const yard = document.querySelector('.advent-yard')!.getBoundingClientRect();
      const windows = [...document.querySelectorAll('[data-advent-day]')].map(element => element.getBoundingClientRect());
      return {
        yardTop: yard.top,
        lowestWindow: Math.max(...windows.map(rect => rect.bottom)),
        widest: Math.max(...windows.map(rect => rect.right)),
        width: innerWidth
      };
    });
    expect(layout.lowestWindow).toBeLessThanOrEqual(layout.yardTop + 1);
    expect(layout.widest).toBeLessThanOrEqual(layout.width);
  });
});

test('a solved window shows the steps, uses "Hint" and stays ticked in this browser', async ({ page }) => {
  const problem = makeProblem(adventPlan[1]!);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(site('#advent'));
  await expect(page.getByRole('heading', { name: 'NASP Adventska kućica' })).toBeVisible();
  await page.locator('[data-advent-day="2"]').click();
  const dialog = page.locator('dialog.advent-task');
  await expect(dialog.locator('summary', { hasText: 'Hint' })).toBeVisible();
  for (const [index, field] of problem.fields.entries()) {
    if (field.type === 'number') await dialog.locator(`[data-index="${index}"]`).fill(String(field.answer).replace('.', ','));
    else if (field.type === 'single')
      await dialog.locator(`[data-index="${index}"][value="${field.options.indexOf(field.answer)}"]`).check();
    else if (field.type === 'multi') {
      if (!field.answer.length) await dialog.locator(`[data-index="${index}"][data-empty-choice]`).check();
      for (const answer of field.answer)
        await dialog.locator(`[data-index="${index}"][value="${field.options.indexOf(answer)}"]`).check();
    }
  }
  await dialog.getByRole('button', { name: 'Provjeri odgovor' }).click();
  await expect(dialog.locator('.advent-feedback')).toHaveText('Točno! Prozor je riješen.');
  await expect(dialog.locator('.advent-solution')).toBeVisible();
  await dialog.getByRole('button', { name: 'Zatvori zadatak' }).click();
  await expect(page.locator('[data-advent-day="2"]')).toHaveAttribute('data-solved', '');
  await expect(page.locator('[data-advent-count]')).toHaveText('1 / 24');

  // Progress lives in this browser's storage under the v21 key, so a reload keeps the tick.
  await page.reload();
  await expect(page.locator('[data-advent-day="2"]')).toHaveAttribute('data-solved', '');
  expect(await page.evaluate(() => localStorage.getItem('nasp-vjezba-advent-v1:2'))).toBe('1');
});
