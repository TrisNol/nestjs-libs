const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '../../..');
const nxPackagePath = require.resolve('nx/package.json');
const nxCli = path.resolve(
  path.dirname(nxPackagePath),
  require(nxPackagePath).bin.nx,
);

test('generates, type-checks and lints a domain in an Nx workspace', () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-domain-test-'));
  try {
    for (const file of [
      'package.json',
      'bun.lockb',
      'nx.json',
      'tsconfig.base.json',
      'eslint.config.cjs',
    ]) {
      fs.copyFileSync(path.join(root, file), path.join(workspace, file));
    }
    const tsconfigPath = path.join(workspace, 'tsconfig.base.json');
    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
    for (const part of ['frontend', 'backend', 'contracts']) {
      delete tsconfig.compilerOptions.paths[`@workspace/orders/${part}`];
    }
    fs.writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 2));

    fs.cpSync(path.join(root, 'tools'), path.join(workspace, 'tools'), {
      recursive: true,
    });
    fs.symlinkSync(
      path.join(root, 'node_modules'),
      path.join(workspace, 'node_modules'),
      'dir',
    );

    const options = {
      cwd: workspace,
      env: { ...process.env, NX_DAEMON: 'false', NX_ISOLATE_PLUGINS: 'false' },
      encoding: 'utf8',
      stdio: 'pipe',
    };
    const nx = (...args) => {
      try {
        return execFileSync(
          process.execPath,
          [nxCli, ...args],
          options,
        );
      } catch (error) {
        error.message += `\n${error.stdout || ''}${error.stderr || ''}`;
        throw error;
      }
    };
    nx('generate', '@workspace/plugin:domain', 'orders');

    const frontend = path.join(workspace, 'libs/orders/src/frontend/index.ts');
    fs.appendFileSync(
      frontend,
      "export * from '@workspace/orders/contracts';\n",
    );
    execFileSync(
      process.execPath,
      [
        path.join(root, 'node_modules/typescript/bin/tsc'),
        '--noEmit',
        '-p',
        'libs/orders/tsconfig.json',
      ],
      options,
    );
    fs.writeFileSync(
      path.join(workspace, 'tsconfig.frontend-test.json'),
      JSON.stringify({
        extends: './tsconfig.base.json',
        compilerOptions: { noEmit: true },
        files: ['libs/orders/src/frontend/index.ts'],
      }),
    );
    execFileSync(
      process.execPath,
      [
        path.join(
          root,
          'node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js',
        ),
        '-p',
        'tsconfig.frontend-test.json',
      ],
      options,
    );
    nx('lint', 'orders-domain', '--skip-nx-cache', '--output-style=static');

    fs.appendFileSync(frontend, "export * from '@workspace/orders/backend';\n");
    assert.throws(
      () =>
        nx('lint', 'orders-domain', '--skip-nx-cache', '--output-style=static'),
      (error) =>
        /workspace\/domain-boundaries/.test(error.stdout + error.stderr),
    );
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});
