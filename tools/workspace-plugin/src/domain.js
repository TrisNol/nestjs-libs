const {
  addProjectConfiguration,
  getProjects,
  names,
  readJson,
  updateJson,
} = require('@nx/devkit');

async function domainGenerator(tree, { name }) {
  if (!name || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error('Domain name must be kebab-case, starting with a letter.');
  }

  const root = `libs/${name}`;
  const projectName = `${name}-domain`;
  if (
    getProjects(tree).has(projectName) ||
    tree.exists(root) ||
    tree.children(root).length
  ) {
    throw new Error(
      `Project ${projectName} or directory ${root} already exists.`,
    );
  }

  const aliases = Object.fromEntries(
    ['frontend', 'backend', 'contracts'].map((part) => [
      `@workspace/${name}/${part}`,
      [`${root}/src/${part}/index.ts`],
    ]),
  );
  const paths =
    readJson(tree, 'tsconfig.base.json').compilerOptions?.paths ?? {};
  for (const alias of Object.keys(aliases)) {
    if (Object.hasOwn(paths, alias)) {
      throw new Error(`TypeScript path ${alias} already exists.`);
    }
  }

  addProjectConfiguration(tree, projectName, {
    root,
    sourceRoot: `${root}/src`,
    projectType: 'library',
    tags: [`domain:${name}`],
    targets: {
      lint: {
        executor: 'nx:run-commands',
        options: {
          command: `eslint ${root} --config ${root}/eslint.config.cjs`,
        },
      },
    },
  });
  updateJson(tree, 'tsconfig.base.json', (config) => {
    config.compilerOptions.paths = { ...paths, ...aliases };
    return config;
  });

  const className = names(name).className;
  tree.write(
    `${root}/src/frontend/index.ts`,
    `export * from './${name}-frontend.module';\n`,
  );
  tree.write(
    `${root}/src/frontend/${name}-frontend.module.ts`,
    `import { NgModule } from '@angular/core';\n\n@NgModule({})\nexport class ${className}FrontendModule {}\n`,
  );
  tree.write(
    `${root}/src/backend/index.ts`,
    `export * from './${name}-backend.module';\n`,
  );
  tree.write(
    `${root}/src/backend/${name}-backend.module.ts`,
    `import { Module } from '@nestjs/common';\n\n@Module({})\nexport class ${className}BackendModule {}\n`,
  );
  tree.write(`${root}/src/contracts/index.ts`, 'export {};\n');
  tree.write(
    `${root}/tsconfig.json`,
    JSON.stringify(
      { extends: '../../tsconfig.base.json', include: ['src/**/*.ts'] },
      null,
      2,
    ) + '\n',
  );
  tree.write(
    `${root}/eslint.config.cjs`,
    `const baseConfig = require('../../eslint.config.cjs');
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
`,
  );
}

module.exports = domainGenerator;
