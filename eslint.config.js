import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['**/dist/**', 'design/**', 'output/**', '**/generated/**', '.agents/**', '.ai/**'] },
  {
    files: ['apps/**/*.{ts,tsx}', 'packages/**/*.ts', '*config.ts', 'scripts/**/*.mjs', 'e2e/**/*.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
)
