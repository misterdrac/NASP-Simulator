/** Header menus: language links keep the current view, and the palette choice is remembered in this browser. */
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
  document.documentElement.dataset.palette = palette;
  for (const button of document.querySelectorAll<HTMLElement>('[data-palette-choice]'))
    button.setAttribute('aria-pressed', String(button.dataset.paletteChoice === palette));
  onChange();
}

/** The browser UI colour follows the page background of the current palette and theme. */
export function syncThemeColor() {
  const background = getComputedStyle(document.documentElement).getPropertyValue('--background').trim();
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = background;
}

/** Opens each menu under its button, right-aligned and kept inside the window. */
function anchorMenus() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('.pref-button[popovertarget]')) {
    const menu = document.getElementById(button.getAttribute('popovertarget')!)!;
    button.setAttribute('aria-expanded', 'false');
    menu.addEventListener('beforetoggle', event => {
      const open = (event as ToggleEvent).newState === 'open';
      button.setAttribute('aria-expanded', String(open));
      if (!open) return;
      const anchor = button.getBoundingClientRect();
      menu.style.top = anchor.bottom + 6 + 'px';
      menu.style.right = Math.max(8, document.documentElement.clientWidth - anchor.right) + 'px';
    });
  }
  // A width change moves the buttons; a height change alone (a phone's address bar) does not.
  let width = innerWidth;
  window.addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    for (const menu of document.querySelectorAll<HTMLElement>('.pref-menu:popover-open')) menu.hidePopover();
  });
}

const effectsKey = 'nasp-effects';

/** Animated effects (weather, characters, lights) can be switched off on any theme; the choice is remembered. */
function mountEffects() {
  const button = document.querySelector<HTMLElement>('#effects-toggle');
  if (!button) return;
  const show = () => button.setAttribute('aria-pressed', String(document.documentElement.dataset.effects !== 'off'));
  show();
  button.addEventListener('click', () => {
    const off = document.documentElement.dataset.effects !== 'off';
    if (off) document.documentElement.dataset.effects = 'off';
    else delete document.documentElement.dataset.effects;
    show();
    try {
      if (off) localStorage.setItem(effectsKey, 'off');
      else localStorage.removeItem(effectsKey);
    } catch {
      // The choice still applies for this visit.
    }
  });
}

export function mountPreferences(onPaletteChange = syncThemeColor) {
  anchorMenus();
  mountEffects();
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
