const assert = require('node:assert/strict');
const test = require('node:test');
const { createTreeWithEmptyWorkspace } = require('@nx/devkit/testing');
const { readJson, updateJson } = require('@nx/devkit');
const generator = require('./domain');

test('creates one project with three independent entry points', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await generator(tree, { name: 'sales-orders' });

  const project = readJson(tree, 'libs/sales-orders/project.json');
  assert.equal(project.name, 'sales-orders-domain');
  assert.deepEqual(project.tags, ['domain:sales-orders']);
  const paths = readJson(tree, 'tsconfig.base.json').compilerOptions.paths;
  for (const part of ['frontend', 'backend', 'contracts']) {
    assert.deepEqual(paths[`@workspace/sales-orders/${part}`], [
      `libs/sales-orders/src/${part}/index.ts`,
    ]);
    assert.ok(tree.exists(`libs/sales-orders/src/${part}/index.ts`));
  }
  assert.match(
    tree.read(
      'libs/sales-orders/src/frontend/sales-orders-frontend.module.ts',
      'utf8',
    ),
    /class SalesOrdersFrontendModule/,
  );
  assert.match(
    tree.read(
      'libs/sales-orders/src/backend/sales-orders-backend.module.ts',
      'utf8',
    ),
    /class SalesOrdersBackendModule/,
  );
});

test('rejects invalid names and collisions without modifying the tree', async () => {
  const tree = createTreeWithEmptyWorkspace();
  await assert.rejects(generator(tree, { name: '../orders' }), /kebab-case/);
  updateJson(tree, 'tsconfig.base.json', (config) => {
    config.compilerOptions.paths['@workspace/orders/frontend'] = [
      'existing.ts',
    ];
    return config;
  });
  const before = tree.listChanges();
  await assert.rejects(generator(tree, { name: 'orders' }), /already exists/);
  assert.deepEqual(tree.listChanges(), before);
  await generator(tree, { name: 'customers' });
  await assert.rejects(
    generator(tree, { name: 'customers' }),
    /already exists/,
  );
});
