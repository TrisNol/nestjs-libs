# nestjs-libs

Utility libraries for [NestJS](https://docs.nestjs.com/) and a playground for testing different software architectures and paradigms.

| Library                                                                       | Purpose                       |
| ----------------------------------------------------------------------------- | ----------------------------- |
| [nestjs-typeorm-transactional](./libs/nestjs-typeorm-transactional/README.md) | TypeORM transactions          |
| [contextual-logging](./libs/contextual-logging/README.md)                     | Async context logging         |
| [buffered-mqtt-adapter](./libs/buffered-mqtt-adapter/README.md)               | Buffered MQTT messaging       |
| [gql-live-query](./libs/gql-live-query/README.md)                             | GraphQL live queries          |
| [mcp-server](./libs/mcp-server/README.md)                                     | Model Context Protocol server |

## The Modulith

A modular monolith, or "modulith," organizes feature and domain responsibilities into well-defined modules that can be owned by dedicated people or teams. The frontend and backend are still deployed as one application each. Module Federation supports modular composition and provides an incremental path from this middle ground between a traditional monolith and a microservices architecture toward independently deployed services:

```mermaid
flowchart LR
  subgraph monolith["Monolith"]
    mono_app["Single application<br/>UI + all features + backend"]
  end

  subgraph modulith["Modular Monolith"]
    mod_app["Single deployable application"]
    mod_orders["Orders module"]
    mod_users["Users module"]
    mod_app --> mod_orders
    mod_app --> mod_users
  end

  subgraph microservices["Microservices + Module Federation"]
    shell["Frontend shell"]
    orders_ui["Orders remote"]
    users_ui["Users remote"]
    orders_service["Orders service"]
    users_service["Users service"]
    shell -->|Module Federation| orders_ui
    shell -->|Module Federation| users_ui
    orders_ui --> orders_service
    users_ui --> users_service
  end

  monolith -->|Extract domain boundaries| modulith
  modulith -->|Deploy modules independently| microservices
```

While a microservice based architecture ultimately introduced both network latency and deployment complexity overhead, the modulith is able to mitigate those downsides while keeping the flexibility for indidivual features.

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

### Build and run the Compose stack

Install Bun and Node.js, start Docker, then run these commands from the
repository root. First build the production app outputs on the host; the Docker
images package these outputs rather than compiling the apps:

```sh
bun nx build frontend --configuration=production
bun nx build nestjs-server --configuration=production
```

Build the container images and start the stack:

```sh
node tools/compose.cjs build
node tools/compose.cjs up -d
```

Or combine those steps with `node tools/compose.cjs up --build -d`. The wrapper
reads the image versions from each app's `package.json`; you do not need to set
version environment variables.

The frontend image packages `dist/apps/frontend/browser`. Nx emits an
app-specific `package.json` and pruned `bun.lock` into
`dist/apps/nestjs-server`; the backend image installs only those production
dependencies. After changing app source, rebuild that app with Nx before
rebuilding its image.

Open http://localhost:8080. The frontend proxies GraphQL requests to the backend;
the API is also exposed at http://localhost:3000/graphql. Redis is available to
the services inside Compose. The backend's SQLite database persists in the
`sqlite-data` named volume. The existing MQTT example expects a broker on
`host.docker.internal:1883`.

Useful commands (the wrapper passes their arguments through to Docker Compose):

```sh
node tools/compose.cjs ps
node tools/compose.cjs logs -f
node tools/compose.cjs down
```

`down` stops and removes the containers but preserves the SQLite volume. To
delete the database as well, run `node tools/compose.cjs down --volumes`.

The wrapper overrides image-version environment variables with the versions in
the app manifests. Versions must be valid semantic versions representable as
Docker tags (build metadata is not supported); missing or invalid versions fail
explicitly. You can also pass other Compose commands, for example
`node tools/compose.cjs config`.
