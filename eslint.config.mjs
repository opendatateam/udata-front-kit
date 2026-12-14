import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import vueTsEslintConfig from '@vue/eslint-config-typescript'
import eslintConfigPrettier from 'eslint-config-prettier'
import json from 'eslint-plugin-json'
import pluginVue from 'eslint-plugin-vue'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{js,mjs,ts,mts,tsx,vue}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ignoreRestSiblings: true }
      ],
      // CSP script-src has no 'unsafe-eval' nor 'unsafe-inline' (cf nginx.conf)
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-syntax': [
        'error',
        {
          // matches any `<expr>.setAttribute('style', ...)` call
          selector:
            "CallExpression[callee.property.name='setAttribute'][arguments.0.value='style']",
          message:
            "Blocked by CSP style-src 'self': set element.style properties instead."
        }
      ]
    }
  },
  {
    name: 'app/vue-components',
    files: ['**/*.vue'],
    rules: {
      'vue/no-undef-components': [
        'error',
        {
          ignorePatterns: [
            // VueDsfr: globally registered via app.use(VueDsfr)
            '^Dsfr[A-Z]',
            '^VIcon$',
            // vue-router: globally registered via app.use(router)
            '^RouterLink$',
            '^RouterView$',
            // vue3-text-clamp: globally registered via app.use(TextClamp)
            '^text-clamp$',
            // @gouvfr/dsfr-chart: web components registered via side-effect import
            '^bar-chart$',
            // native HTML element treated as custom element in vite config
            '^search$'
          ]
        }
      ],
      // static style attributes are blocked by CSP style-src 'self' (cf nginx.conf)
      'vue/no-static-inline-styles': ['error', { allowBinding: true }],
      // no frame-src in CSP: falls back to default-src 'self'
      'vue/no-restricted-html-elements': [
        'error',
        {
          element: 'iframe',
          message:
            'Blocked by CSP: add a frame-src to nginx.conf, then disable this rule inline.'
        }
      ]
    }
  },
  {
    name: 'files-to-ignore',
    ignores: [
      '.gitignore',
      '**/dist/**',
      '**/dist-ssr/**',
      '**/coverage/**',
      '**/*.d.ts',
      '**/.yalc/**'
    ]
  },
  eslintConfigPrettier,

  ...pluginVue.configs['flat/recommended'],
  ...vueTsEslintConfig(),
  {
    files: ['**/*.json'],
    ...json.configs['recommended']
  },
  skipFormatting
]
