import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import { alkokRules } from './alkok-rules.mjs';

export const baseEslintConfig = tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...alkokRules,
);

export default baseEslintConfig;
