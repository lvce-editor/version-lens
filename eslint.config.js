import * as config from '@lvce-editor/eslint-config'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['.tmp/', 'dist/']),
  ...config.default,
  ...config.recommendedActions,
  {
    rules: {
      '@cspell/spellchecker': 'off',
      '@typescript-eslint/prefer-readonly-parameter-types': 'off',
    },
  },
])
