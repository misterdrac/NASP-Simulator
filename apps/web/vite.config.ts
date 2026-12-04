import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** One static build that works from any folder, including a GitHub Pages project sub-path. */
export default defineConfig({
  root: here('.'),
  publicDir: here('public'),
  base: './',
  build: {
    outDir: here('../../build/site'),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0,
    target: 'es2022'
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true }
});
