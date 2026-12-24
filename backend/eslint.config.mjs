import tseslint from '../../node_modules/@typescript-eslint/eslint-plugin/dist/index.js';
import tsParser from '../../node_modules/@typescript-eslint/parser/dist/index.js';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**'],
  },
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2021,
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint,
    },
  },
];
