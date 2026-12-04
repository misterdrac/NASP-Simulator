/** Colour palettes: `forest` is the original v21 green; the others override the colour tokens in palettes.css. */
export const palettes = [
  { id: 'forest', swatch: '#205540' },
  { id: 'ocean', swatch: '#1d4f7a' },
  { id: 'plum', swatch: '#5d3478' },
  { id: 'amber', swatch: '#8a4a12' },
  { id: 'graphite', swatch: '#2f3d52' }
] as const;

export type PaletteId = (typeof palettes)[number]['id'];
export const defaultPalette: PaletteId = 'forest';
export const paletteStorageKey = 'nasp-palette';

export const isPalette = (value: unknown): value is PaletteId => palettes.some(palette => palette.id === value);
