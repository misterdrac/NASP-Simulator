/** Colour palettes: `forest` is the original v21 green (the base tokens); the others override them in palettes.css. `graphite` is the default. */
export const palettes = [
  { id: 'forest', swatch: '#205540' },
  { id: 'ocean', swatch: '#1d4f7a' },
  { id: 'plum', swatch: '#5d3478' },
  { id: 'amber', swatch: '#8a4a12' },
  { id: 'graphite', swatch: '#2f3d52' },
  { id: 'season-spring', swatch: '#2f7d3a' },
  { id: 'season-summer', swatch: '#0e7490' },
  { id: 'season-autumn', swatch: '#9a3412' },
  { id: 'season-winter', swatch: '#1e5a8a' },
  { id: 'season-christmas', swatch: '#b42318' },
  { id: 'season-halloween', swatch: '#6b21a8' },
  { id: 'season-easter', swatch: '#7a4fb0' },
  { id: 'season-valentine', swatch: '#be123c' },
  { id: 'season-newyear', swatch: '#7c5e00' },
  { id: 'season-carnival', swatch: '#a21caf' }
] as const;

export type PaletteId = (typeof palettes)[number]['id'];
export const defaultPalette: PaletteId = 'graphite';
export const paletteStorageKey = 'nasp-palette';

export const isPalette = (value: unknown): value is PaletteId => palettes.some(palette => palette.id === value);
