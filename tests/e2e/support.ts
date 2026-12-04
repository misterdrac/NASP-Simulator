import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import type { Page } from '@playwright/test';

/** The site as GitHub Pages serves a project: under a sub-path. */
export const appUrl = 'http://127.0.0.1:8090/NASP-Simulator';
export const referenceUrl = 'http://127.0.0.1:8091';
/** Opens a route of the published site, e.g. site('#advent'). */
export const site = (hash = '') => appUrl + '/' + hash;

/** Share of differing pixels between two screenshots of the same size. */
export function differenceRatio(first: Buffer, second: Buffer): number {
  const a = PNG.sync.read(first);
  const b = PNG.sync.read(second);
  const width = Math.min(a.width, b.width);
  const height = Math.min(a.height, b.height);
  const crop = (image: PNG) => {
    const out = new PNG({ width, height });
    PNG.bitblt(image, out, 0, 0, width, height, 0, 0);
    return out.data;
  };
  const changed = pixelmatch(crop(a), crop(b), null, width, height, { threshold: 0.1 });
  return changed / (width * height) + Math.abs(a.height - b.height) / Math.max(a.height, b.height);
}

/** The screen is rendered: its heading exists, fonts are loaded and images in view have loaded. */
export async function settled(page: Page) {
  await page.locator('#screen h1').first().waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Lazy images below the fold never load, so wait only for those in the viewport, at most 5 s.
    const visible = [...document.images].filter(image => {
      const box = image.getBoundingClientRect();
      return !image.complete && box.bottom > 0 && box.top < innerHeight;
    });
    const loaded = Promise.all(visible.map(image => new Promise(done => image.addEventListener('load', done, { once: true }))));
    await Promise.race([loaded, new Promise(done => setTimeout(done, 5000))]);
  });
}
