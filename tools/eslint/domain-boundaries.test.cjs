const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const { Linter } = require('eslint');
const rule = require('./domain-boundaries.cjs');

const root = path.resolve(__dirname, '../..');

function lint(file, code) {
  const linter = new Linter();
  return linter.verify(
    code,
    [
      {
        files: ['**/*.js'],
        languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
        plugins: { workspace: { rules: { boundaries: rule } } },
        rules: { 'workspace/boundaries': 'error' },
      },
    ],
    { filename: path.join(root, file) },
  );
}

test('allows same-platform public APIs and shared contracts', () => {
  const messages = lint(
    'libs/orders/src/frontend/page.js',
    `
    import { x } from './internal';
    import { y } from '@workspace/orders/contracts';
    import { z } from '@workspace/customers/frontend';
  `,
  );
  assert.deepEqual(messages, []);
});

test('blocks cross-platform and private entry-point imports', () => {
  const messages = lint(
    'libs/orders/src/frontend/page.js',
    `
    import '@workspace/orders/backend';
    export * from '../backend/internal';
    import('@workspace/customers/backend');
    require('@workspace/orders/contracts/private');
    import '@nestjs/common';
    import 'node:fs/promises';
  `,
  );
  assert.ok(
    messages.filter((message) => message.messageId === 'boundary').length >= 5,
  );
  assert.ok(messages.some((message) => message.messageId === 'publicApi'));
});

test('enforces contracts and application entry points', () => {
  assert.equal(
    lint(
      'libs/orders/src/contracts/index.js',
      "import '@workspace/orders/backend';",
    ).length,
    1,
  );
  assert.equal(
    lint('libs/orders/src/contracts/index.js', "import '@angular/core';")
      .length,
    1,
  );
  assert.equal(
    lint('apps/frontend/src/main.js', "import '@workspace/orders/backend';")
      .length,
    1,
  );
  assert.equal(
    lint(
      'apps/nestjs-server/src/main.js',
      "import '@workspace/orders/frontend';",
    ).length,
    1,
  );
  assert.equal(
    lint('apps/frontend/src/main.js', "import '@workspace/orders/frontend';")
      .length,
    0,
  );
});
