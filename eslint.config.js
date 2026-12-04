import js from '@eslint/js';
import globals from 'globals';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      'build/**',
      'node_modules/**',
      '.nasp-import/**',
      '.playwright-mcp/**',
      'tests/e2e/.artifacts/**',

      // Verbatim v21 reference modules, verified against the manifest instead of linted.
      'packages/study-core/src/v21/*.mjs',
      '**/*.d.mts'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-console': ['error', { allow: ['log', 'error'] }]
    }
  }
);
