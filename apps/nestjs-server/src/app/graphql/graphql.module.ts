import { Injectable, Module } from '@nestjs/common';
import { Query, Resolver } from '@nestjs/graphql';
import { RedisLiveQueryStore } from '@org/gql-live-query';
import { ExampleLiveQueryController } from './example-live-query.controller';

@Injectable()
export class TmpDataService {
    private data = "Initial data";

    constructor(private readonly liveQueryStore: RedisLiveQueryStore) {
        // setInterval(() => {
        //     const data = `Updated data at ${new Date().toISOString()}`;
        //     this.updateData(data);
        //     Logger.log(`Data updated: ${data}`);
        // }, 5000);
    }

    getData(): string {
        return this.data;
    }

    updateData(newData: string) {
        this.data = newData;
        // Invalidate live queries subscribed to this data
        this.liveQueryStore.invalidate("Query.exampleQuery");
    }
}

@Resolver(() => String)
export class ExampleModelResolver {
    constructor(private tmpDataService: TmpDataService) {}

    @Query(() => String)
    exampleQuery(): string {
        return this.tmpDataService.getData();
    }
}

@Module({
    providers: [
        ExampleModelResolver,
        TmpDataService
    ],
    controllers: [ExampleLiveQueryController],
    exports: []
})
export class GraphqlModule { }