import { expect, test, type Page } from '@playwright/test';
import { appUrl, site } from './support.ts';

const selected = (page: Page) => page.locator('.tabs [aria-pressed="true"], .tabs [aria-current]');
const palette = (page: Page) => page.evaluate(() => document.documentElement.dataset.palette);
const scrollOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const emoji = /[\u{1F300}-\u{1FAFF}]/u;

async function openMenu(page: Page, menu: string) {
  await page.locator(`[popovertarget="${menu}"]`).click();
  await expect(page.locator('#' + menu)).toBeVisible();
}

async function choose(page: Page, id: string) {
  await openMenu(page, 'theme-menu');
  await page.locator(`[data-palette-choice="${id}"]`).click();
  await page.keyboard.press('Escape');
}

/** Opacity of the first weather layer (the html ::before) in the current page. */
const weatherOpacity = (page: Page) =>
  page.evaluate(() => Number(getComputedStyle(document.documentElement, '::before').opacity));

test.describe('welcome page', () => {
  test('is the first screen: heading, text, a Start button and four tiles, no tab selected', async ({ page }) => {
    await page.goto(site());
    await expect(page.locator('.welcome h1')).toHaveText('Dobrodošli');
    await expect(page.locator('.welcome > p')).not.toBeEmpty();
    await expect(page.locator('.welcome-start')).toHaveText('Započni');
    await expect(page.locator('.welcome-tile')).toHaveText(['Predavanja', 'Zadaci', 'Teorija', 'Dokazi']);
    await expect(selected(page)).toHaveCount(0);
  });

  test('is centred and fills the space between navbar and footer', async ({ page }) => {
    await page.goto(site());
    const box = await page.evaluate(() => {
      const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      return {
        card: rect('.welcome'),
        header: rect('.site-header').bottom,
        footer: rect('.site-footer').top,
        heading: rect('.welcome h1'),
        width: innerWidth
      };
    });
    expect(Math.abs(box.card.top - box.header)).toBeLessThan(40);
    expect(Math.abs(box.footer - box.card.bottom)).toBeLessThan(40);
    expect(Math.abs(box.heading.left + box.heading.width / 2 - box.width / 2)).toBeLessThan(4);
    expect(box.card.width).toBeGreaterThan(box.width - 60);
  });

  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [1300, 720],
    [1366, 650]
  ] as const) {
    test(`does not scroll the window at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(site());
      expect(await scrollOverflow(page)).toBeLessThanOrEqual(0);
      await page.mouse.wheel(0, 600);
      expect(await page.evaluate(() => scrollY)).toBe(0);
    });
  }

  test('does not scroll with a seasonal theme either', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-halloween');
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  });

  test('Start opens Problems with that tab selected', async ({ page }) => {
    await page.goto(site());
    await page.locator('.welcome-start').click();
    await expect(page.locator('.welcome')).toHaveCount(0);
    await expect(page.locator('#screen h1')).toHaveText('Zadaci');
    await expect(page.locator('.tabs [data-kind="problems"]')).toHaveAttribute('aria-pressed', 'true');
  });

  for (const [tile, heading, tab, attribute] of [
    ['Predavanja', /Asimptotska analiza/, '#lectures-tab', 'aria-current'],
    ['Zadaci', /Zadaci/, '.tabs [data-kind="problems"]', 'aria-pressed'],
    ['Teorija', /Teorijski/, '.tabs [data-kind="theory"]', 'aria-pressed'],
    ['Dokazi', /dokaz/i, '#proofs-tab', 'aria-current']
  ] as const) {
    test(`the ${tile} tile opens that section and selects its tab`, async ({ page }) => {
      await page.goto(site());
      await page.locator('.welcome-tile', { hasText: tile }).click();
      await expect(page.locator('.welcome')).toHaveCount(0);
      await expect(page.locator('#screen h1').first()).toHaveText(heading);
      await expect(selected(page)).toHaveCount(1);
      await expect(page.locator(tab)).toHaveAttribute(attribute, /.+/);
    });
  }

  test('using a navbar tab leaves the welcome page', async ({ page }) => {
    await page.goto(site());
    await page.locator('#advent-tab').click();
    await expect(page.locator('.welcome')).toHaveCount(0);
    await expect(page).toHaveURL(site('#advent'));
  });

  test('is shown once per session: a reload after Start goes straight to the app', async ({ page }) => {
    await page.goto(site());
    await page.locator('.welcome-start').click();
    await page.reload();
    await expect(page.locator('.welcome')).toHaveCount(0);
    await expect(page.locator('#screen h1')).toBeVisible();
  });

  test('is skipped by deep links', async ({ page }) => {
    for (const route of ['#advent', '#dokazi', '#predavanja', '#banka-pitanja', '#zadaci-p01']) {
      await page.goto(site(route));
      await expect(page.locator('.welcome')).toHaveCount(0);
    }
  });

  test('draws a slideshow of 12 lecture drawings behind the content', async ({ page }) => {
    await page.goto(site());
    await expect(page.locator('.welcome-slides > div')).toHaveCount(12);
    const captions = await page.locator('.welcome-slides .cap').allTextContents();
    expect(captions.map(text => text.slice(0, 3))).toEqual([
      'P01',
      'P02',
      'P03',
      'P04',
      'P05',
      'P06',
      'P07',
      'P08',
      'P09',
      'P10',
      'P11',
      'P12'
    ]);
    expect(await page.locator('.welcome-slides').getAttribute('aria-hidden')).toBe('true');
    const delays = await page
      .locator('.welcome-slides > div')
      .evaluateAll(nodes => nodes.map(node => getComputedStyle(node).animationDelay));
    expect(new Set(delays).size).toBe(12);
  });

  test('keeps the text and buttons in front of the slideshow', async ({ page }) => {
    await page.goto(site());
    const front = await page.evaluate(() => {
      const point = document.querySelector('.welcome-start')!.getBoundingClientRect();
      const hit = document.elementFromPoint(point.left + point.width / 2, point.top + point.height / 2);
      return hit?.closest('.welcome-start') !== null;
    });
    expect(front).toBe(true);
  });

  test('works with the keyboard', async ({ page }) => {
    await page.goto(site());
    await page.locator('.welcome-tile', { hasText: 'Teorija' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.tabs [data-kind="theory"]')).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('home button and navbar', () => {
  test('sits at the far left, before the title, and has an accessible name', async ({ page }) => {
    await page.goto(site());
    const home = page.locator('#home-button');
    await expect(home).toHaveAccessibleName('Početna');
    const box = (await home.boundingBox())!;
    expect(box.x).toBeLessThan(24);
    const brand = (await page.locator('.brand').boundingBox())!;
    expect(brand.x).toBeGreaterThan(box.x + box.width);
    expect(brand.x).toBeLessThan(110);
  });

  test('keeps the language and theme buttons at the far right', async ({ page }) => {
    await page.goto(site());
    const prefs = (await page.locator('.site-prefs').boundingBox())!;
    expect(prefs.x + prefs.width).toBeGreaterThan(page.viewportSize()!.width - 24);
  });

  test('is one slim row on a wide screen', async ({ page }) => {
    await page.goto(site());
    expect((await page.locator('.site-header').boundingBox())!.height).toBeLessThan(64);
  });

  test('home returns to the welcome page, unselects every tab and clears the address hash', async ({ page }) => {
    await page.goto(site());
    await page.locator('#lectures-tab').click();
    await expect(page.locator('#lectures-tab')).toHaveAttribute('aria-current', 'page');
    await page.locator('#home-button').click();
    await expect(page.locator('.welcome')).toBeVisible();
    await expect(selected(page)).toHaveCount(0);
    expect(await page.evaluate(() => location.hash)).toBe('');
  });

  test('home works from every section', async ({ page }) => {
    await page.goto(site());
    for (const tab of ['#lectures-tab', '#bank-tab', '#proofs-tab', '#stats-tab', '#advent-tab']) {
      await page.locator(tab).click();
      await page.locator('#home-button').click();
      await expect(page.locator('.welcome h1')).toBeVisible();
      await expect(selected(page)).toHaveCount(0);
    }
  });

  test('the welcome page is shown once per session, so a reload after using home opens the app', async ({ page }) => {
    await page.goto(site());
    await page.locator('#lectures-tab').click();
    await page.locator('#home-button').click();
    await page.reload();
    await expect(page.locator('.welcome')).toHaveCount(0);
    await expect(page.locator('#screen h1').first()).toBeVisible();
  });

  for (const [path, width] of [
    ['/', 1400],
    ['/en/', 1400],
    ['/de/', 1440],
    ['/de/', 1920]
  ] as const) {
    test(`the tabs never overlap the language and theme buttons at ${path} ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(appUrl + path + '#advent');
      const overlap = await page.evaluate(() => {
        const prefs = document.querySelector('.site-prefs')!.getBoundingClientRect();
        const last = [...document.querySelector('.tabs')!.children].pop()!.getBoundingClientRect();
        const first = document.querySelector('.tabs')!.children[0]!.getBoundingClientRect();
        const brand = document.querySelector('.brand')!.getBoundingClientRect();
        const tabsOverPrefs = last.right > prefs.left && last.bottom > prefs.top && last.top < prefs.bottom;
        const tabsOverBrand = first.left < brand.right && first.bottom > brand.top && first.top < brand.bottom;
        return tabsOverPrefs || tabsOverBrand;
      });
      expect(overlap).toBe(false);
      await page.locator('[popovertarget="language-menu"]').click();
      await expect(page.locator('#language-menu')).toBeVisible();
    });
  }

  test('has an English and a German label', async ({ page }) => {
    await page.goto(appUrl + '/en/');
    await expect(page.locator('#home-button')).toHaveAccessibleName('Home');
    await page.goto(appUrl + '/de/');
    await expect(page.locator('#home-button')).toHaveAccessibleName('Startseite');
  });
});

test.describe('languages', () => {
  test('the language button shows a flag, not a code, and the menu lists three flags', async ({ page }) => {
    await page.goto(site());
    const button = page.locator('[popovertarget="language-menu"]');
    await expect(button.locator('.flag-hr')).toBeVisible();
    await expect(button).not.toContainText('HR');
    await expect(button).toHaveAccessibleName(/Jezik.*Hrvatski/);
    await openMenu(page, 'language-menu');
    await expect(page.locator('.lang-switch .flag')).toHaveCount(3);
    for (const flag of ['hr', 'en', 'de']) {
      const image = await page.locator(`.lang-switch .flag-${flag}`).evaluate(node => getComputedStyle(node).backgroundImage);
      expect(image).toContain('.svg');
    }
  });

  test('every flag file is served as an image', async ({ page }) => {
    await page.goto(site());
    const urls = await page.evaluate(() =>
      ['hr', 'en', 'de'].map(code => {
        const node = document.createElement('span');
        node.className = 'flag flag-' + code;
        document.body.append(node);
        const match = /url\("([^"]+)"\)/.exec(getComputedStyle(node).backgroundImage);
        node.remove();
        return match![1]!;
      })
    );
    for (const url of urls) {
      const response = await page.request.get(url);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toMatch(/image\/svg/);
    }
  });

  for (const [code, title, path] of [
    ['en', 'Welcome', '/en/'],
    ['de', 'Willkommen', '/de/'],
    ['hr', 'Dobrodošli', '/']
  ] as const) {
    test(`switching to ${code} opens the ${code} welcome page`, async ({ page }) => {
      await page.goto(code === 'hr' ? appUrl + '/en/' : site());
      await openMenu(page, 'language-menu');
      await page.locator(`.lang-switch [data-language="${code}"]`).click();
      await expect(page).toHaveURL(appUrl + path);
      await expect(page.locator('.welcome h1')).toHaveText(title);
      await expect(page.locator('html')).toHaveAttribute('lang', code);
    });
  }

  test('switching language keeps the section and the colour theme', async ({ page }) => {
    await page.goto(site('#dokazi'));
    await choose(page, 'season-winter');
    await openMenu(page, 'language-menu');
    await page.locator('.lang-switch [data-language="de"]').click();
    await expect(page).toHaveURL(appUrl + '/de/#dokazi');
    expect(await palette(page)).toBe('season-winter');
    await expect(page.locator('[popovertarget="language-menu"] .flag-de')).toBeVisible();
  });

  test('the current language is marked and the other two are links', async ({ page }) => {
    await page.goto(appUrl + '/de/');
    await openMenu(page, 'language-menu');
    await expect(page.locator('.lang-switch [data-language="de"]')).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('.lang-switch [data-language="en"]')).not.toHaveAttribute('aria-current', /.*/);
  });
});

test.describe('themes', () => {
  test('graphite is the default and the first paint already uses it', async ({ page }) => {
    await page.goto(site());
    expect(await palette(page)).toBe('graphite');
    await openMenu(page, 'theme-menu');
    await expect(page.locator('[data-palette-choice="graphite"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())).toBe(
      '#2f3d52'
    );
  });

  test('the menu lists 15 themes, each with a name', async ({ page }) => {
    await page.goto(site());
    await openMenu(page, 'theme-menu');
    await expect(page.locator('[data-palette-choice]')).toHaveCount(15);
    const names = await page.locator('[data-palette-choice]').allTextContents();
    expect(names.map(name => name.trim()).filter(Boolean)).toHaveLength(15);
    expect(names).toContain('Proljeće');
    expect(names).toContain('Noć vještica');
  });

  test('the ten seasonal themes show an icon, not a colour dot', async ({ page }) => {
    await page.goto(site());
    await openMenu(page, 'theme-menu');
    const masks = await page
      .locator('[data-palette-choice^="season-"] .palette-swatch')
      .evaluateAll(nodes => nodes.map(node => getComputedStyle(node).maskImage));
    expect(masks).toHaveLength(10);
    for (const mask of masks) expect(mask).toContain('.svg');
    const plain = await page
      .locator('[data-palette-choice="ocean"] .palette-swatch')
      .evaluate(node => getComputedStyle(node).maskImage);
    expect(plain).toBe('none');
  });

  test('the theme menu scrolls inside the window instead of overflowing it', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 520 });
    await page.goto(site());
    await openMenu(page, 'theme-menu');
    const box = (await page.locator('#theme-menu').boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(520);
  });

  test('a choice is remembered after a reload and in another language', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-spring');
    await page.reload();
    expect(await palette(page)).toBe('season-spring');
    await page.goto(appUrl + '/en/');
    expect(await palette(page)).toBe('season-spring');
  });

  test('forest, the original green, can still be chosen', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'forest');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())).toBe(
      '#205540'
    );
  });

  for (const season of [
    'spring',
    'summer',
    'autumn',
    'winter',
    'christmas',
    'halloween',
    'easter',
    'valentine',
    'newyear',
    'carnival'
  ]) {
    test(`${season}: colours, trim, weather and character apply in light and dark`, async ({ page }) => {
      await page.goto(site());
      const accents: string[] = [];
      await choose(page, 'season-' + season);
      expect(await palette(page)).toBe('season-' + season);
      for (const dark of [false, true]) {
        if (dark) await page.locator('#theme-toggle').evaluate(node => (node as HTMLElement).click());
        accents.push(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()));
      }
      expect(accents[0]).not.toBe(accents[1]);
      expect(accents[0]).not.toBe('#2f3d52');

      const result = await page.evaluate(() => ({
        trim: getComputedStyle(document.querySelector('.site-header')!, '::after').backgroundImage,
        layers: [
          getComputedStyle(document.documentElement, '::before').backgroundImage,
          getComputedStyle(document.documentElement, '::after').backgroundImage,
          getComputedStyle(document.body, '::before').backgroundImage,
          getComputedStyle(document.body, '::after').backgroundImage
        ],
        animated: getComputedStyle(document.documentElement, '::before').animationName,
        edge: getComputedStyle(document.querySelector('.welcome-start')!, '::before').backgroundImage,
        svg: document.querySelectorAll('#season-mascot svg').length
      }));
      expect(result.trim).not.toBe('none');
      for (const layer of result.layers) expect(layer).toContain('data:image/svg+xml');
      expect(result.animated).toBe('fx-a');
      expect(result.edge).not.toBe('none');
      expect(result.svg).toBe(1);
    });
  }

  test('plain themes have no weather, no trim and no character', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'ocean');
    const result = await page.evaluate(() => ({
      layer: getComputedStyle(document.documentElement, '::before').backgroundImage,
      trim: getComputedStyle(document.querySelector('.site-header')!, '::after').backgroundImage,
      mascot: getComputedStyle(document.querySelector('#season-mascot')!).display
    }));
    expect(result.layer).toBe('none');
    expect(result.trim).toBe('none');
    expect(result.mascot).toBe('none');
  });

  test('emoji appear only on the selected navbar tab', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-autumn');
    const welcome = await page.evaluate(() => [
      getComputedStyle(document.querySelector('.welcome-start')!, '::after').content,
      getComputedStyle(document.querySelector('.welcome-tile')!, '::before').content,
      getComputedStyle(document.querySelector('.welcome')!, '::after').content,
      getComputedStyle(document.querySelector('.tabs a')!, '::before').content
    ]);
    for (const content of welcome) expect(content).not.toMatch(emoji);
    await page.locator('.welcome-start').click();
    const tab = await page.locator('.tabs [data-kind="problems"]').evaluate(node => getComputedStyle(node, '::before').content);
    expect(tab).toMatch(emoji);
    const button = await page.locator('.launch .primary').evaluate(node => getComputedStyle(node, '::after').content);
    expect(button).not.toMatch(emoji);
  });

  test('the weather is vivid on the welcome page and faint and behind the content elsewhere', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-autumn');
    const vivid = await weatherOpacity(page);
    await page.locator('.welcome-start').click();
    const faint = await weatherOpacity(page);
    expect(vivid).toBeGreaterThan(0.8);
    expect(faint).toBeLessThanOrEqual(0.2);
    const order = await page.evaluate(() => ({
      layer: Number(getComputedStyle(document.documentElement, '::before').zIndex),
      content: Number(getComputedStyle(document.querySelector('.workspace')!).zIndex)
    }));
    expect(order.layer).toBeLessThan(order.content);
  });

  test('the weather never blocks clicks', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-winter');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement, '::before').pointerEvents)).toBe('none');
    await page.locator('.welcome-start').click();
    await expect(page.locator('#screen h1')).toHaveText('Zadaci');
  });

  test('each weather layer moves at its own speed', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-autumn');
    const durations = await page.evaluate(() =>
      [
        getComputedStyle(document.documentElement, '::before'),
        getComputedStyle(document.documentElement, '::after'),
        getComputedStyle(document.body, '::before'),
        getComputedStyle(document.body, '::after')
      ].map(style => style.animationDuration)
    );
    expect(new Set(durations).size).toBeGreaterThan(2);
  });

  test('reduced motion turns the weather, characters and lights off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(site());
    await choose(page, 'season-winter');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement, '::before').animationName)).toBe('none');
    const animated = await page
      .locator('#season-mascot *')
      .evaluateAll(nodes => nodes.filter(node => getComputedStyle(node).animationName !== 'none').length);
    expect(animated).toBe(0);
    await choose(page, 'season-christmas');
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('.site-header')!, '::after').animationName)).toBe(
      'none'
    );
  });

  test('primary buttons wear a theme-specific edge', async ({ page }) => {
    const edges = new Set<string>();
    await page.goto(site());
    for (const season of ['winter', 'autumn', 'halloween', 'spring']) {
      await choose(page, 'season-' + season);
      edges.add(await page.locator('.welcome-start').evaluate(node => getComputedStyle(node, '::before').backgroundImage));
    }
    expect(edges.size).toBe(4);
  });
});

test.describe('christmas lights', () => {
  test('the red and green bulbs on the navbar and footer glow slowly and out of step', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-christmas');
    const lights = await page.evaluate(() =>
      ['.site-header', '.site-footer'].map(selector => {
        const element = document.querySelector(selector)!;
        const red = getComputedStyle(element, '::after');
        const green = getComputedStyle(element, '::before');
        return {
          red: [red.animationName, parseFloat(red.animationDuration), red.backgroundImage],
          green: [green.animationName, parseFloat(green.animationDuration), green.backgroundImage]
        };
      })
    );
    for (const strip of lights) {
      expect(strip.red[0]).toBe('lights-red');
      expect(strip.green[0]).toBe('lights-green');
      expect(strip.red[1] as number).toBeGreaterThanOrEqual(8);
      expect(strip.green[1] as number).toBeGreaterThanOrEqual(8);
      expect(strip.red[1]).not.toBe(strip.green[1]);
      expect(strip.red[2]).toContain('radial-gradient');
      expect(strip.green[2]).toContain('radial-gradient');
    }
  });

  test('the brightness changes over time but never goes dark', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-christmas');
    const samples: number[] = [];
    for (let index = 0; index < 8; index += 1) {
      samples.push(
        await page.evaluate(() => Number(getComputedStyle(document.querySelector('.site-header')!, '::after').opacity))
      );
      await page.waitForTimeout(500);
    }
    expect(Math.max(...samples) - Math.min(...samples)).toBeGreaterThan(0.05);
    expect(Math.min(...samples)).toBeGreaterThanOrEqual(0.45);
    expect(Math.max(...samples)).toBeLessThanOrEqual(1);
  });

  test('other themes keep their static strip', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-autumn');
    const names = await page.evaluate(() => [
      getComputedStyle(document.querySelector('.site-header')!, '::after').animationName,
      getComputedStyle(document.querySelector('.site-header')!, '::before').backgroundImage
    ]);
    expect(names[0]).toBe('none');
    expect(names[1]).toBe('none');
  });
});

test.describe('seasonal character', () => {
  test('stands in the footer strip, left or right of the centred text, on every page', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-winter');
    for (const target of ['.welcome-start', '#lectures-tab', '#bank-tab', '#proofs-tab']) {
      await page.locator(target).click();
      const result = await page.evaluate(() => ({
        mascot: document.querySelector('#season-mascot')!.getBoundingClientRect(),
        summary: document.querySelector('.site-footer summary')!.getBoundingClientRect(),
        meta: document.querySelector('.footer-meta')!.getBoundingClientRect(),
        footer: document.querySelector('.site-footer')!.getBoundingClientRect()
      }));
      expect(result.mascot.width).toBeLessThanOrEqual(52.5);
      expect(Math.abs(result.mascot.bottom - result.footer.bottom)).toBeLessThan(1);
      expect(result.mascot.right < result.summary.left || result.mascot.left > result.meta.right).toBe(true);
    }
  });

  test('moves to a new spot when the page changes', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-winter');
    const spots = new Set<number>();
    for (let index = 0; index < 8; index += 1) {
      await page.locator(index % 2 ? '#lectures-tab' : '#proofs-tab').click();
      spots.add(Math.round((await page.locator('#season-mascot').boundingBox())!.x / 20));
    }
    expect(spots.size).toBeGreaterThan(2);
  });

  test('is hidden while the footer text is open and on a narrow screen', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-winter');
    await expect(page.locator('#season-mascot')).toBeVisible();
    await page.locator('.site-footer summary').click();
    await expect(page.locator('#season-mascot')).toBeHidden();
    await page.locator('.site-footer summary').click();
    await expect(page.locator('#season-mascot')).toBeVisible();
    await page.setViewportSize({ width: 600, height: 800 });
    await expect(page.locator('#season-mascot')).toBeHidden();
  });

  test('never intercepts the pointer', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-christmas');
    expect(await page.locator('#season-mascot').evaluate(node => getComputedStyle(node).pointerEvents)).toBe('none');
  });

  test('Halloween shows either the cat or the masked figure', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-halloween');
    const seen = new Set<string>();
    for (let index = 0; index < 40 && seen.size < 2; index += 1) {
      await page.locator(index % 2 ? '#lectures-tab' : '#proofs-tab').click();
      seen.add(await page.locator('#season-mascot svg').evaluate(node => (node.innerHTML.includes('#f1efe6') ? 'mask' : 'cat')));
    }
    expect([...seen].sort()).toEqual(['cat', 'mask']);
  });

  test('changing theme swaps the character at once', async ({ page }) => {
    await page.goto(site());
    await choose(page, 'season-spring');
    const spring = await page.locator('#season-mascot svg').innerHTML();
    await choose(page, 'season-winter');
    const winter = await page.locator('#season-mascot svg').innerHTML();
    expect(spring).not.toBe(winter);
    await choose(page, 'graphite');
    await expect(page.locator('#season-mascot svg')).toHaveCount(0);
  });
});

test.describe('footer', () => {
  test('is one slim line on the welcome page and on study pages, with the same layout', async ({ page }) => {
    await page.goto(site());
    const heights: number[] = [];
    const lefts: number[] = [];
    for (const target of [null, '#lectures-tab', '#bank-tab', '#advent-tab', '#stats-tab']) {
      if (target) await page.locator(target).click();
      const box = (await page.locator('.footer-meta').boundingBox())!;
      heights.push((await page.locator('.site-footer').boundingBox())!.height);
      lefts.push(Math.round(box.x));
    }
    for (const height of heights) expect(height).toBeLessThan(50);
    expect(new Set(lefts).size).toBe(1);
  });

  test('shows the copyright and version without "running since"', async ({ page }) => {
    await page.goto(site());
    await expect(page.locator('.footer-meta')).toHaveText('© 2026. NASP simulator · v1.0.4');
    await expect(page.locator('.site-footer')).not.toContainText('running since');
  });

  test('is centred, closed and open', async ({ page }) => {
    await page.goto(site());
    const centre = async (selector: string) => {
      const box = (await page.locator(selector).boundingBox())!;
      return box.x + box.width / 2;
    };
    const width = page.viewportSize()!.width;
    const row = await page.evaluate(() => {
      const first = document.querySelector('.site-footer summary')!.getBoundingClientRect();
      const last = document.querySelector('.footer-meta')!.getBoundingClientRect();
      return (first.left + last.right) / 2;
    });
    expect(Math.abs(row - width / 2)).toBeLessThan(6);
    await page.locator('.site-footer summary').click();
    await page.waitForTimeout(500);
    expect(
      Math.abs(
        (await page.evaluate(() => {
          const first = document.querySelector('.site-footer summary')!.getBoundingClientRect();
          const last = document.querySelector('.footer-meta')!.getBoundingClientRect();
          return (first.left + last.right) / 2;
        })) -
          width / 2
      )
    ).toBeLessThan(6);
    expect(Math.abs((await centre('.source-copy')) - width / 2)).toBeLessThan(6);
    expect(await page.locator('.source-copy').evaluate(node => getComputedStyle(node).textAlign)).toBe('center');
  });

  test('opens and closes smoothly without moving the footer row or the page', async ({ page }) => {
    await page.goto(site());
    const rowBox = () => page.locator('.site-footer summary').boundingBox();
    const sheetOpacity = () =>
      page.locator('.site-footer details').evaluate(node => Number(getComputedStyle(node, '::details-content').opacity));
    const before = await rowBox();
    const footerHeight = await page.locator('.site-footer').evaluate(node => node.getBoundingClientRect().height);
    await page.locator('.site-footer summary').click();
    const fading: number[] = [];
    for (let index = 0; index < 8; index += 1) {
      fading.push(await sheetOpacity());
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(400);
    expect(await sheetOpacity()).toBe(1);
    expect(fading.some(value => value > 0 && value < 1)).toBe(true);
    expect(await rowBox()).toEqual(before);
    expect(await page.locator('.site-footer').evaluate(node => node.getBoundingClientRect().height)).toBe(footerHeight);
    await page.locator('.site-footer summary').click();
    await page.waitForTimeout(80);
    expect(await sheetOpacity()).toBeLessThan(1);
    await page.waitForTimeout(500);
    expect(await sheetOpacity()).toBe(0);
  });

  test('the opening animation is switched off for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(site());
    const transition = await page
      .locator('.site-footer details')
      .evaluate(node => getComputedStyle(node, '::details-content').transitionDuration);
    expect(parseFloat(transition)).toBe(0);
  });

  test('the same footer is on the English and German sites', async ({ page }) => {
    for (const path of ['/en/', '/de/']) {
      await page.goto(appUrl + path);
      await expect(page.locator('.footer-meta')).toHaveText('© 2026. NASP simulator · v1.0.4');
    }
  });
});

test.describe('source links', () => {
  test('lecture headings P01-P06 no longer link the NASP collection; P07 keeps its slide link', async ({ page }) => {
    await page.goto(site('#predavanja-p01'));
    await expect(page.locator('.lecture-article h1')).toBeVisible();
    await expect(page.locator('.lecture-heading .lecture-actions a')).toHaveCount(0);
    await expect(page.locator('.lecture-heading')).not.toContainText('Zbirka NASP');
    await page.goto(site('#predavanja-p07'));
    await expect(page.locator('.lecture-heading .lecture-actions a')).toHaveCount(1);
  });

  test('the footer names the collection as plain text', async ({ page }) => {
    await page.goto(site());
    await page.locator('.site-footer summary').click();
    await expect(page.locator('.source-copy')).toContainText('zbirku NASP');
    await expect(page.locator('.source-copy')).toContainText('rekonstrukciju prvog kolokvija');
    await expect(page.locator('.source-copy a')).toHaveCount(0);
  });

  test('problem references for P01-P06 are plain text', async ({ page }) => {
    await page.goto(site('#zadaci-p01'));
    await page.locator('.launch .primary').click();
    await expect(page.locator('.task-reference').first()).toBeVisible();
    await expect(page.locator('.task-reference a')).toHaveCount(0);
  });

  test('no page in any language links the collection file', async ({ page }) => {
    for (const path of ['/', '/en/', '/de/']) {
      await page.goto(appUrl + path);
      await page.locator('.site-footer summary').click();
      const html = await page.evaluate(() => document.body.innerHTML);
      expect(html).not.toContain('libfile_a2db52304c208191a171248b6d056bd0');
    }
  });
});

test.describe('study pages stay readable', () => {
  test('a themed study page has opaque cards and readable heading colour', async ({ page }) => {
    await page.goto(site('#zadaci-p01'));
    await choose(page, 'season-halloween');
    const colours = await page.evaluate(() => ({
      card: getComputedStyle(document.querySelector('.launch')!).backgroundColor,
      heading: getComputedStyle(document.querySelector('#screen h1')!).color
    }));
    expect(colours.card).not.toMatch(/rgba\(.*, 0\)/);
    expect(colours.heading).not.toBe(colours.card);
  });

  test('a question page works with a seasonal theme', async ({ page }) => {
    await page.goto(site('#zadaci-p01'));
    await choose(page, 'season-christmas');
    await page.locator('.launch .primary').click();
    await expect(page.locator('.task-card').first()).toBeVisible();
    await expect(page.locator('.attempt-toolbar')).toBeVisible();
  });
});
