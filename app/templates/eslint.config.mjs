import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['app/scripts/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...globals.browser<% if (includeJQuery) { %>,
        ...globals.jquery<% } %>
      }
    },
    rules: {
      quotes: ['error', 'single']
    }
  },
  {
    files: ['test/spec/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...globals.browser,
        ...globals.mocha<% if (includeJQuery) { %>,
        ...globals.jquery<% } %>
      }
    }
  },
  {
    files: ['gulpfile.mjs', 'eslint.config.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    }
  }
];
