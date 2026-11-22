const nx = require('@nx/eslint-plugin');

module.exports = [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: ['**/dist/**', '**/.nx/**', '**/coverage/**'],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: false,
          allow: [],
          depConstraints: [
            {
              sourceTag: 'scope:shared',
              onlyDependOnLibsWithTags: ['scope:shared'],
            },
            {
              sourceTag: 'scope:catalog',
              onlyDependOnLibsWithTags: ['scope:catalog', 'scope:booking', 'scope:shared'],
            },
            {
              sourceTag: 'scope:booking',
              onlyDependOnLibsWithTags: ['scope:booking', 'scope:catalog', 'scope:payments', 'scope:shared'],
            },
            {
              sourceTag: 'scope:experiences',
              onlyDependOnLibsWithTags: ['scope:experiences', 'scope:booking', 'scope:shared'],
            },
            {
              sourceTag: 'scope:dining',
              onlyDependOnLibsWithTags: ['scope:dining', 'scope:shared'],
            },
            {
              sourceTag: 'scope:payments',
              onlyDependOnLibsWithTags: ['scope:payments', 'scope:shared'],
            },
            {
              sourceTag: 'scope:chatbot',
              onlyDependOnLibsWithTags: ['scope:chatbot', 'scope:shared'],
            },
            {
              sourceTag: 'scope:member',
              onlyDependOnLibsWithTags: ['scope:member', 'scope:shared'],
            },
            {
              sourceTag: 'scope:hotel-admin',
              onlyDependOnLibsWithTags: ['scope:hotel-admin', 'scope:shared'],
            },
            {
              sourceTag: 'scope:platform-admin',
              onlyDependOnLibsWithTags: [
                'scope:platform-admin',
                'scope:shared',
              ],
            },
            {
              sourceTag: 'type:feature',
              onlyDependOnLibsWithTags: [
                'type:feature',
                'type:data-access',
                'type:ui',
                'type:util',
                'type:auth',
                'type:tenant',
                'type:api-client',
              ],
            },
            {
              sourceTag: 'type:data-access',
              onlyDependOnLibsWithTags: [
                'type:data-access',
                'type:util',
                'type:api-client',
                'type:auth',
                'type:tenant',
              ],
            },
            {
              sourceTag: 'type:ui',
              onlyDependOnLibsWithTags: ['type:ui', 'type:util'],
            },
            {
              sourceTag: 'type:util',
              onlyDependOnLibsWithTags: ['type:util'],
            },
            {
              sourceTag: 'type:app',
              onlyDependOnLibsWithTags: [
                'type:feature',
                'type:data-access',
                'type:ui',
                'type:util',
                'type:auth',
                'type:tenant',
                'type:api-client',
              ],
            },
          ],
        },
      ],
    },
  },
];
