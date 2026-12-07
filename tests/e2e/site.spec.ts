import { expect, test, type Page } from '@playwright/test';
import { appUrl, settled, site } from './support.ts';

/** Opens a header menu (language-menu or theme-menu) with its button. */
async function openMenu(page: Page, menu: string) {
  await page.locator(`[popovertarget="${menu}"]`).click();
  await expect(page.locator('#' + menu)).toBeVisible();
}

async function pickLanguage(page: Page, language: string) {
  await openMenu(page, 'language-menu');
  await page.locator(`.lang-switch [data-language="${language}"]`).click();
}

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

test('the footer is one centered line with the version', async ({ page }) => {
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(site());
    const meta = page.locator('.footer-meta');
    await expect(meta).toHaveText('© 2026. NASP simulator · v1.0.4');
    const footer = await page.evaluate(() => {
      const first = document.querySelector('.site-footer summary')!.getBoundingClientRect();
      const line = document.querySelector('.footer-meta')!;
      const box = line.getBoundingClientRect();
      // The slim footer is one row (materials summary, then the version line), centred as a whole.
      return {
        // On a phone the two parts stack, so each is checked on its own.
        offset:
          innerWidth > 600
            ? Math.abs((first.left + box.right) / 2 - innerWidth / 2)
            : Math.abs(box.left + box.width / 2 - innerWidth / 2),
        textAlign: getComputedStyle(line).textAlign,
        lines: Math.round(box.height / parseFloat(getComputedStyle(line).lineHeight))
      };
    });
    expect(footer.offset, `${width}px`).toBeLessThan(6);
    expect(footer.textAlign).toBe('center');
    if (width === 1440) expect(footer.lines).toBe(1);
  }
});

test('the language switch keeps the current view and every language has its own content', async ({ page }) => {
  await page.goto(site('#dokazi'));
  await expect(page.locator('html')).toHaveAttribute('lang', 'hr');
  await expect(page.locator('#proofs-tab')).toHaveText('Dokazi');

  await pickLanguage(page, 'en');
  await expect(page).toHaveURL(appUrl + '/en/#dokazi');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#proofs-tab')).toHaveText('Proofs');
  await expect(page.locator('#proofs-tab')).toHaveAttribute('aria-current', /.+/);
  await settled(page);
  expect(await page.locator('#screen').innerText()).not.toMatch(/[čćžšđ]/i);

  await pickLanguage(page, 'de');
  await expect(page).toHaveURL(appUrl + '/de/#dokazi');
  await expect(page.locator('#proofs-tab')).toHaveText('Beweise');
  await page.locator('#lectures-tab').click();
  await settled(page);
  expect(await page.locator('#screen').innerText()).not.toMatch(/[čćžšđ]/i);

  await pickLanguage(page, 'hr');
  await expect(page).toHaveURL(appUrl + '/#predavanja');
  await expect(page.locator('#lectures-tab')).toHaveText('Predavanja');
});

test('a colour palette changes the tokens in both themes and is remembered across languages', async ({ page }) => {
  await page.goto(site());
  const accent = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
  expect(await accent()).toBe('#2f3d52');
  await expect(page.locator('[data-palette-choice="graphite"]')).toHaveAttribute('aria-pressed', 'true');

  await openMenu(page, 'theme-menu');
  await page.locator('[data-palette-choice="ocean"]').click();
  expect(await accent()).toBe('#1d4f7a');
  await expect(page.locator('[data-palette-choice="ocean"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#theme-toggle').click();
  expect(await accent()).toBe('#9cc8ee');

  await page.goto(appUrl + '/de/');
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'ocean');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await openMenu(page, 'theme-menu');
  await page.locator('[data-palette-choice="forest"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'forest');
  expect(await accent()).toBe('#a3dbc0');
});

test('every language has the NASP Simulator tab title and the site icon', async ({ page }) => {
  for (const path of ['/', '/en/', '/de/']) {
    await page.goto(appUrl + path);
    await expect(page).toHaveTitle('NASP Simulator');
    const icon = await page.locator('link[rel="icon"]').evaluate(link => (link as HTMLLinkElement).href);
    expect(icon).toMatch(/\/icon_web\.png$/);
    expect((await page.request.get(icon)).headers()['content-type']).toContain('image/png');
  }
});

test('the header has one language button and one theme button, each opening its menu', async ({ page }) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(site());
    await expect(page.locator('#language-menu')).toBeHidden();
    await expect(page.locator('#theme-menu')).toBeHidden();
    await expect(page.locator('.site-prefs > .pref-button')).toHaveCount(2);

    await openMenu(page, 'language-menu');
    await expect(page.locator('[popovertarget="language-menu"]')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.lang-switch a')).toHaveText([/Hrvatski/, /English/, /Deutsch/]);
    const menu = await page.locator('#language-menu').boundingBox();
    expect(menu!.x).toBeGreaterThanOrEqual(0);
    expect(menu!.x + menu!.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(page.locator('#language-menu')).toBeHidden();

    await openMenu(page, 'theme-menu');
    await expect(page.locator('#theme-toggle')).toBeVisible();
    await expect(page.locator('[data-palette-choice]')).toHaveCount(15);
    await page.mouse.click(5, 790);
    await expect(page.locator('#theme-menu')).toBeHidden();
  }
});

test('statistics download every saved item as CSV in the page language', async ({ page }) => {
  await page.goto(site());
  await page.locator('.welcome-start').click();
  await page.locator('[data-action="start"]').click();
  const card = page.locator('.task-card').first();
  const number = card.locator('input[type="text"][data-index]').first();
  if (await number.count()) await number.fill('1');
  else await card.locator('input[data-index]').first().check();
  await page.locator('.attempt-toolbar [data-action="finish"]').click();
  await page.locator('#confirm-action').click();
  await page.locator('#stats-tab').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="export-csv"]').click()]);
  expect(download.suggestedFilename()).toMatch(/^nasp-statistika-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = (await (await download.createReadStream()).toArray()).join('');
  expect(text.charCodeAt(0), 'byte-order mark for Excel').toBe(0xfeff);
  const rows = text.trim().split(/\r\n/);
  expect(rows[0]).toBe(
    'Završeno;Sesija;Vrsta sesije;Gradivo;Opseg;Predavanje;Vrsta stavke;Stavka;Ishod;Bodovi;Najviše bodova;Vrijeme (s)'
  );
  // v21 saves the items a visitor answered or skipped; here one answered problem.
  expect(rows).toHaveLength(2);
  for (const row of rows.slice(1))
    expect(row).toMatch(/;Zadaci;Prvi kolokvij;.*;(Točno|Djelomično|Netočno|Preskočeno);[\d,]*;2;\d+$/);

  await pickLanguage(page, 'en');
  await page.locator('#stats-tab').click();
  const [english] = await Promise.all([page.waitForEvent('download'), page.locator('[data-action="export-csv"]').click()]);
  expect(english.suggestedFilename()).toMatch(/^nasp-statistics-/);
  const englishText = (await (await english.createReadStream()).toArray()).join('');
  expect(englishText).toContain('Finished,Session,Session type');
  expect(englishText).toMatch(/,Problem,.*,(Correct|Partly correct|Wrong),[\d.]*,2,\d+\r\n$/);
});
