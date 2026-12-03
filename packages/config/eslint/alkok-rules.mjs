import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

// alkok-be eslint.config.mjs와 같은 규칙. 타입 정보가 필요한 규칙은 TS 파일에만 적용한다.
export const alkokRules = [
  eslintPluginPrettierRecommended,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    // tsconfig 밖 파일(스토리, 도구 설정)은 타입 정보가 없어 제외.
    ignores: ['**/*.stories.{ts,tsx}', '**/*.config.{ts,mts}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: process.cwd() },
    },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },
];
