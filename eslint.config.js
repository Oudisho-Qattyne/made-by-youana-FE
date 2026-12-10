import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import moduleBoundaries from './eslint-rules/module-boundaries.js'

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'module-boundaries': moduleBoundaries,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // src/modules/<x> may import core and itself; core may import no module.
      'module-boundaries/imports': 'error',
    },
  },
  {
    // Belt and braces for the most important half of the rule: the static
    // pattern check that core never reaches into modules by alias.
    files: ['src/core/**/*.{ts,tsx}'],
    rules: {
      // core files intentionally co-locate providers with their hooks.
      'react-refresh/only-export-components': 'off',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@modules/*', '@/modules/*', 'src/modules/*'],
              message:
                'core must stay independent of feature modules. Move the shared piece into core instead.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['eslint-rules/**/*.js', '*.config.js'],
    languageOptions: {
      globals: globals.node,
      sourceType: 'module',
    },
  },
)
