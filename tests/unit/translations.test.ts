import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const checker = fileURLToPath(new URL('../../scripts/check-translation.mjs', import.meta.url));

/** The English and German course modules may differ from v21 only in visible text (see the checker for the rules). */
describe('translated course content', () => {
  for (const language of ['en', 'de']) {
    it(`${language} keeps the v21 structure, answers, option order and points, with no Croatian text`, () => {
      const output = execFileSync(process.execPath, [checker, language, '--quiet'], { encoding: 'utf8' });
      expect(output).toContain('translation matches');
    }, 60_000);
  }
});
