module.exports = {
  extends: '@braisc',
  parserOptions: {
    project: './tsconfig.eslint.json',
    tsconfigRootDir: __dirname,
  },
  rules: {
    'object-curly-newline': 0,
    'react/destructuring-assignment': 0,
    'react/require-default-props': [1, { ignoreFunctionalComponents: true }],
    'react/function-component-definition': [0],
    '@typescript-eslint/comma-dangle': 0,
  },
  overrides: [
    {
      // Tooling config files run at build time, so they import devDependencies.
      files: ['.eslintrc.js', '*.config.{js,mjs,ts}'],
      rules: {
        'import/no-extraneous-dependencies': [2, { devDependencies: true }],
      },
    },
  ],
};
