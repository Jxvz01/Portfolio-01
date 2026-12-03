/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      'no-unused-vars': 'warn',
    },
  },
];

export default eslintConfig;
