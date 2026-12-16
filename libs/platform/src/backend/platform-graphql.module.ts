import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import {
  GraphQLLiveDirective,
  NoLiveMixedWithDeferStreamRule,
} from '@n1ru4l/graphql-live-query';
import { execute, subscribe } from 'graphql';
import { GqlLiveQueryModule, RedisLiveQueryStore } from '@org/gql-live-query';

@Module({
  imports: [
    GqlLiveQueryModule.forRoot({
      redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [RedisLiveQueryStore],
      useFactory: (liveQueryStore: RedisLiveQueryStore) => ({
        path: '/graphql',
        graphiql: true,
        autoSchemaFile: true,
        subscriptions: {
          'graphql-ws': {
            execute: liveQueryStore.makeExecute(execute),
            subscribe,
          } as any,
        },
        buildSchemaOptions: {
          directives: [GraphQLLiveDirective],
        },
        validationRules: [NoLiveMixedWithDeferStreamRule],
      }),
    }),
  ],
  exports: [GraphQLModule],
})
export class PlatformGraphqlModule {}
