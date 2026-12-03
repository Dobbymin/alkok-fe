import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { alkokRules } from './alkok-rules.mjs';

export function createNextEslintConfig(extraIgnores = []) {
  return defineConfig([
    ...nextVitals,
    ...nextTs,
    ...alkokRules,
    globalIgnores([
      '.next/**',
      'out/**',
      'build/**',
      'storybook-static/**',
      'next-env.d.ts',
      ...extraIgnores,
    ]),
  ]);
}
