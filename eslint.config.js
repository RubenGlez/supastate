import tseslint from 'typescript-eslint'

export default tseslint.config(
  tseslint.configs.recommended,
  {
    ignores: ['dist/**', 'node_modules/**'],
  },
  {
    // The reactive core knows nothing about the DOM or async resources.
    files: ['src/reactive.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['./dom', './resource', './index'],
          message: 'src/reactive.ts is the core: it must not import the DOM bindings, resource or the index.',
        }],
      }],
    },
  },
  {
    // DOM bindings are effects over the core, nothing else.
    files: ['src/dom.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['./resource', './index'],
          message: 'src/dom.ts builds on effect() from ./reactive only.',
        }],
      }],
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  }
)
