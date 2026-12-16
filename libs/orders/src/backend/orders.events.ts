import type { PlatformEventMap } from '@workspace/platform/backend';
import type { OrderModel } from './order.model';

declare module '@workspace/platform/backend' {
  interface PlatformEventMap {
    'orders.created': { order: OrderModel };
    'orders.updated': { order: OrderModel };
    'orders.deleted': { order: OrderModel };
    'orders.customer-assigned': { order: OrderModel; customerId: string };
  }
}

type OrderEventName = Exclude<keyof PlatformEventMap, 'platform.event'>;

export const ORDER_CREATED_EVENT = 'orders.created' satisfies OrderEventName;

export const ORDER_UPDATED_EVENT = 'orders.updated' satisfies OrderEventName;

export const ORDER_DELETED_EVENT = 'orders.deleted' satisfies OrderEventName;

export const ORDER_CUSTOMER_ASSIGNED_EVENT =
  'orders.customer-assigned' satisfies OrderEventName;
