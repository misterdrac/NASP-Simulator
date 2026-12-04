import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from '../fixtures/v21/izvor-manifest.json' with { type: 'json' };
import nameChanges from '../fixtures/v21/name-changes.json' with { type: 'json' };

/**
 * The project carries the verified v21 source. The only differences are the recorded name changes
 * (tests/fixtures/v21/name-changes.json); undoing exactly those must give back the v21 bytes.
 */
const root = new URL('../../', import.meta.url);
const locations: Record<string, URL> = {
  mjs: new URL('packages/study-core/src/v21/', root),
  css: new URL('apps/web/public/', root),
  webp: new URL('apps/web/public/', root)
};
const files = manifest.files as Record<string, { bytes: number; sha256: string }>;
const renamed = nameChanges.renamedFiles as Record<string, string>;

function locate(file: string): URL | null {
  if (file === 'app.mjs' || file === 'index.html') return null; // replaced by the TypeScript controller and Vite entry
  const folder = locations[file.split('.').pop() ?? ''];
  return folder ? new URL(renamed[file] ?? file, folder) : null;
}

/** Reverses the recorded edits of one file; binary files are returned unchanged. */
function undoNameChanges(file: string, contents: Buffer): Buffer {
  if (file.endsWith('.webp')) return contents;
  let text = contents.toString('utf8');
  for (const token of nameChanges.tokens.filter(entry => entry.files.includes(file)))
    text = text.replaceAll(token.to, token.from);
  for (const change of nameChanges.changes.filter(entry => entry.file === file)) text = text.replace(change.to, change.from);
  return Buffer.from(text, 'utf8');
}

const sha256 = (data: Buffer) => createHash('sha256').update(data).digest('hex');

describe('v21 reference carried into the project', () => {
  it('is the verified v21 source', () => {
    expect(manifest.sourceVersion).toBe('v21');
    expect(manifest.sourceCommit).toBe('2cbecbcec40e2ebb86e4e4d5a84f74f6017936d7');
    expect(Object.keys(files)).toHaveLength(43);
  });

  it.each(Object.entries(files).filter(([file]) => locate(file)))(
    'keeps %s identical apart from the recorded name changes',
    (file, expected) => {
      const original = undoNameChanges(file, readFileSync(locate(file)!));
      expect(original.length).toBe(expected.bytes);
      expect(sha256(original)).toBe(expected.sha256);
    }
  );

  it('applies every recorded name change', () => {
    for (const change of nameChanges.changes) {
      const text = readFileSync(locate(change.file)!, 'utf8');
      expect(text).toContain(change.to);
      expect(text).not.toContain(change.from);
    }
    for (const token of nameChanges.tokens) {
      for (const file of token.files) expect(readFileSync(locate(file)!, 'utf8')).not.toContain(token.from);
    }
    for (const [from, to] of Object.entries(renamed)) {
      expect(existsSync(new URL(from, locations.webp))).toBe(false);
      expect(existsSync(new URL(to, locations.webp))).toBe(true);
    }
  });

  it('ships all 16 WebP illustrations', () => {
    const images = readdirSync(locations.webp!).filter(file => file.endsWith('.webp'));
    const expected = Object.keys(files)
      .filter(file => file.endsWith('.webp'))
      .map(file => renamed[file] ?? file);
    expect(images.sort()).toEqual(expected.sort());
  });
});
