const path = require('node:path');
const { builtinModules } = require('node:module');

const root = path.resolve(__dirname, '../..');
const builtins = new Set(
  builtinModules.map((name) => name.replace(/^node:/, '')),
);
const domainPath =
  /^libs\/([^/]+)\/src\/(frontend|backend|contracts)(?:\/(.*))?$/;
const domainAlias =
  /^@workspace\/([^/]+)\/(frontend|backend|contracts)(?:\/(.*))?$/;

function location(file) {
  const match = path
    .relative(root, file)
    .split(path.sep)
    .join('/')
    .match(domainPath);
  return match && { domain: match[1], part: match[2], rest: match[3] };
}

function target(source, specifier) {
  const match = specifier.match(domainAlias);
  if (match)
    return { domain: match[1], part: match[2], rest: match[3], alias: true };
  if (specifier.startsWith('.'))
    return location(path.resolve(path.dirname(source), specifier));
  return null;
}

module.exports = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      boundary: '{{source}} cannot import {{target}}.',
      publicApi:
        'Import domain entry points through their public @workspace alias.',
    },
  },
  create(context) {
    const file = context.filename;
    const relative = path.relative(root, file).split(path.sep).join('/');
    const from = location(file);
    const platform =
      from?.part ??
      (relative.startsWith('apps/frontend/')
        ? 'frontend'
        : relative.startsWith('apps/nestjs-server/')
          ? 'backend'
          : null);

    function check(node, specifier) {
      if (typeof specifier !== 'string') return;
      const to = target(file, specifier);
      if (to) {
        if (platform && to.part !== 'contracts' && platform !== to.part) {
          context.report({
            node,
            messageId: 'boundary',
            data: { source: platform, target: to.part },
          });
        }
        const sameEntry =
          from && from.domain === to.domain && from.part === to.part;
        if (!sameEntry && (!to.alias || to.rest)) {
          context.report({ node, messageId: 'publicApi' });
        }
      }
      const external = specifier.replace(/^node:/, '');
      const serverOnly =
        specifier.startsWith('@nestjs/') ||
        specifier.startsWith('node:') ||
        builtins.has(external);
      const clientOnly = specifier.startsWith('@angular/');
      if (
        (platform === 'frontend' && serverOnly) ||
        (platform === 'backend' && clientOnly) ||
        (platform === 'contracts' && (serverOnly || clientOnly))
      ) {
        context.report({
          node,
          messageId: 'boundary',
          data: { source: platform, target: specifier },
        });
      }
    }

    return {
      ImportDeclaration(node) {
        check(node, node.source.value);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node, node.source.value);
      },
      ExportAllDeclaration(node) {
        check(node, node.source.value);
      },
      ImportExpression(node) {
        if (node.source.type === 'Literal') check(node, node.source.value);
      },
      CallExpression(node) {
        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'require' &&
          node.arguments.length === 1 &&
          node.arguments[0].type === 'Literal'
        ) {
          check(node, node.arguments[0].value);
        }
      },
    };
  },
};
