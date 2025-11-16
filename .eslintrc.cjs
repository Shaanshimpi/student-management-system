/* eslint-disable @next/next/no-assign-module-variable */
module.exports = {
  root: true,
  extends: ['next/core-web-vitals', 'next/typescript'],
  rules: {
    '@typescript-eslint/no-explicit-any': 'warn', // Allow 'any' but warn about it
    '@typescript-eslint/ban-ts-comment': [
      'error',
      {
        'ts-expect-error': 'allow-with-description',
        'ts-ignore': 'allow-with-description',
      },
    ],
    '@typescript-eslint/no-unused-vars': [
      'warn',
      {
        argsIgnorePattern: '^_',
        varsIgnorePattern: '^_',
      },
    ],
    'react/no-unescaped-entities': 'off', // Allow quotes in JSX text for readability
  },
  overrides: [
    {
      files: ['src/migrations/**/*.ts', 'src/payload.config.ts'],
      rules: {
        '@typescript-eslint/no-unused-vars': 'off', // Migrations and config often have unused params
        '@typescript-eslint/no-explicit-any': 'off', // Config files may need 'any'
      },
    },
  ],
}
