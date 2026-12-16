import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  PLATFORM_EVENT_TOPIC,
  PlatformEventEnvelope,
} from './platform-event.bus';

@Injectable()
export class PlatformEventObserver {
  private readonly logger = new Logger(PlatformEventObserver.name);

  @OnEvent(PLATFORM_EVENT_TOPIC)
  observe(event: PlatformEventEnvelope): void {
    this.logger.log(`Domain event: ${event.name}`);
  }
}
