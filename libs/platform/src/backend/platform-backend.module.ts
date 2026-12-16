import { EventEmitterModule } from '@nestjs/event-emitter';
import { Global, Module } from '@nestjs/common';
import { PlatformEventBus } from './platform-event.bus';
import { PlatformEventObserver } from './platform-event.observer';
import { PlatformGraphqlModule } from './platform-graphql.module';
import { PlatformModelRegistry } from './platform-model.registry';

@Global()
@Module({
  imports: [EventEmitterModule.forRoot(), PlatformGraphqlModule],
  providers: [
    PlatformEventBus,
    PlatformEventObserver,
    PlatformModelRegistry,
  ],
  exports: [
    EventEmitterModule,
    PlatformEventBus,
    PlatformGraphqlModule,
    PlatformModelRegistry,
  ],
})
export class PlatformBackendModule {}
