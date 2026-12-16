# nestjs-libs

Utility libraries for [NestJS](https://docs.nestjs.com/).

| Library | Purpose |
| --- | --- |
| [nestjs-typeorm-transactional](./libs/nestjs-typeorm-transactional/README.md) | TypeORM transactions |
| [contextual-logging](./libs/contextual-logging/README.md) | Async context logging |
| [buffered-mqtt-adapter](./libs/buffered-mqtt-adapter/README.md) | Buffered MQTT messaging |
| [gql-live-query](./libs/gql-live-query/README.md) | GraphQL live queries |
| [mcp-server](./libs/mcp-server/README.md) | Model Context Protocol server |

## Domain libraries

Generate a domain as one Nx project with Angular, NestJS, and shared contract
entry points:

```sh
bun run nx generate @workspace/plugin:domain orders
```

Import its public APIs through `@workspace/orders/frontend`,
`@workspace/orders/backend`, and `@workspace/orders/contracts`. The apps compile
the entry points they use; the domain is not a separately published package.
The workspace ESLint rule enforces entry-point boundaries and checks static
imports, exports, literal dynamic imports, and literal `require` calls. Run
`bunx nx lint orders-domain` and lint the consuming applications in CI.
Application-side checks currently cover `apps/frontend` and
`apps/nestjs-server`; additional apps need to be added to the rule. The rule
does not check computed imports or dependencies hidden behind other libraries.

Run the generator tests with `bunx nx test @workspace/plugin`.
