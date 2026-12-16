import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

export const PLATFORM_EVENT_TOPIC = 'platform.event';

export interface PlatformEventEnvelope {
  name: string;
  payload: unknown;
  occurredAt: string;
}

export interface PlatformEventMap {
  'platform.event': PlatformEventEnvelope;
}

export type PlatformDomainEventName = Exclude<
  Extract<keyof PlatformEventMap, string>,
  typeof PLATFORM_EVENT_TOPIC
>;
export type PlatformEventPayload<TName extends PlatformDomainEventName> =
  PlatformEventMap[TName];

@Injectable()
export class PlatformEventBus {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  publish<TName extends PlatformDomainEventName>(
    name: TName,
    payload: PlatformEventPayload<TName>,
  ): void {
    if (!name.trim()) {
      throw new Error('A non-empty domain event name is required.');
    }

    const event: PlatformEventEnvelope = {
      name,
      payload,
      occurredAt: new Date().toISOString(),
    };
    this.eventEmitter.emit(name, payload);
    this.eventEmitter.emit(PLATFORM_EVENT_TOPIC, event);
  }
}
