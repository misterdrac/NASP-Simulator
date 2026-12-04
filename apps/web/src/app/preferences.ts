/** Language links keep the current view, and the palette choice is remembered in this browser. */
import { defaultPalette, isPalette, paletteStorageKey, type PaletteId } from './palettes.ts';

function readPalette(): PaletteId {
  try {
    const saved = localStorage.getItem(paletteStorageKey);
    return isPalette(saved) ? saved : defaultPalette;
  } catch {
    return defaultPalette;
  }
}

function applyPalette(palette: PaletteId, onChange: () => void) {
  if (palette === defaultPalette) delete document.documentElement.dataset.palette;
  else document.documentElement.dataset.palette = palette;
  for (const button of document.querySelectorAll<HTMLElement>('[data-palette-choice]'))
    button.setAttribute('aria-pressed', String(button.dataset.paletteChoice === palette));
  onChange();
}

/** The browser UI colour follows the page background of the current palette and theme. */
export function syncThemeColor() {
  const background = getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = background;
}

export function mountPreferences(onPaletteChange = syncThemeColor) {
  applyPalette(readPalette(), onPaletteChange);
  document.querySelector('.palette-picker')?.addEventListener('click', event => {
    const choice = (event.target as Element).closest<HTMLElement>('[data-palette-choice]')?.dataset.paletteChoice;
    if (!isPalette(choice)) return;
    applyPalette(choice, onPaletteChange);
    try {
      localStorage.setItem(paletteStorageKey, choice);
    } catch {
      // The palette still applies for this visit.
    }
  });
  document.querySelector('.lang-switch')?.addEventListener('click', event => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-language]');
    if (link && !link.hasAttribute('aria-current')) link.hash = location.hash;
  });
}
