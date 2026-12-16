const baseConfig = require('../../eslint.config.cjs');
const boundaryRule = baseConfig.find((config) => config.rules?.['@nx/enforce-module-boundaries'])
  .rules['@nx/enforce-module-boundaries'];

module.exports = [
  ...baseConfig,
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        boundaryRule[0],
        { ...boundaryRule[1], allowCircularSelfDependency: true },
      ],
    },
  },
];
