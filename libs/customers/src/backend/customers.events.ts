import type { PlatformEventMap } from '@workspace/platform/backend';
import type { CustomerModel } from './customer.model';
import type { OrderModel } from '@workspace/orders/backend';

declare module '@workspace/platform/backend' {
  interface PlatformEventMap {
    'customers.created': { customer: CustomerModel };
    'customers.order-linked': { customer: CustomerModel; order: OrderModel };
  }
}

type CustomerEventName = Exclude<keyof PlatformEventMap, 'platform.event'>;

export const CUSTOMER_CREATED_EVENT =
  'customers.created' satisfies CustomerEventName;
export const CUSTOMER_ORDER_LINKED_EVENT =
  'customers.order-linked' satisfies CustomerEventName;
