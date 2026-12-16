# Platform library

The platform library contains reusable application infrastructure, separated
by runtime. Import only the entry point that matches the consuming code:

- `@workspace/platform/backend` provides shared NestJS infrastructure.
- `@workspace/platform/frontend` provides the shared Angular GraphQL client.

## Backend

Import `PlatformBackendModule` once in the NestJS application module:

```ts
import { PlatformBackendModule } from '@workspace/platform/backend';

@Module({
  imports: [PlatformBackendModule],
})
export class AppModule {}
```

The module configures the following:

- **GraphQL** at `/graphql`, using Apollo code-first schema generation,
  GraphiQL, and `graphql-ws` subscriptions. Live queries use the
  `@org/gql-live-query` library and Redis. Set `REDIS_URL` to override the
  default `redis://localhost:6379`.
- **EventEmitter** through `EventEmitterModule.forRoot()`. Feature modules can
  inject `EventEmitter2` and use `@OnEvent()` handlers without configuring the
  event module again. `PlatformEventBus.publish(name, payload)` emits the
  named event and a `platform.event` envelope; the platform observer logs the
  event name without logging its payload. Domain libraries extend the
  `PlatformEventMap` interface with event names and payload types; `publish()`
  then checks that each event is sent with its declared payload.

  ```ts
  declare module '@workspace/platform/backend' {
    interface PlatformEventMap {
      'inventory.item.updated': { itemId: string };
    }
  }

  events.publish('inventory.item.updated', { itemId: 'item-123' });
  ```
- **Model registry** through the injectable `PlatformModelRegistry`. Register
  model classes by passing the class, look them up by class name, or list the
  registered classes:

  ```ts
  registry.register(OrderModel);
  registry.get('OrderModel');
  registry.getAll();
  ```

  Registering the same class more than once is safe. Registering a different
  class with an existing class name throws an error.

Feature modules continue to own their GraphQL resolvers and model classes; the
platform supplies the shared runtime and registry.

The orders backend declares `orders.created`, `orders.updated`, and
`orders.deleted` in the shared event map, each with an `{ order }` payload.
It publishes those events after successful changes. Other modules can
subscribe to a domain event with `@OnEvent('orders.updated')` (or the
corresponding event name), while the platform observer receives all events
through `platform.event`.

## Frontend

`PlatformGraphqlClient` is a root-provided Angular service with
`request<T>(query, variables?)`, returning an `Observable<T>` for GraphQL
`data`. GraphQL errors and responses without data are emitted as errors.
`provideHttpClient()` must be enabled in the Angular application.

The `PLATFORM_GRAPHQL_ENDPOINT` injection token defaults to `/graphql`. Override
it in the application configuration when the API is on another origin:

```ts
{
  provide: PLATFORM_GRAPHQL_ENDPOINT,
  useValue: 'http://localhost:3000/graphql',
}
```
