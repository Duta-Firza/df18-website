import js from '@eslint/js'
import tseslint from 'typescript-eslint'

/** Shared lint rules for non-Next workspace packages. */
export default tseslint.config(
  { ignores: ['dist/**', '.turbo/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
)
