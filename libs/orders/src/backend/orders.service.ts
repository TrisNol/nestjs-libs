import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlatformEventBus } from '@workspace/platform/backend';
import {
  CreateOrderRequest,
  UpdateOrderRequest,
} from '@workspace/orders/contracts';
import {
  ORDER_CREATED_EVENT,
  ORDER_CUSTOMER_ASSIGNED_EVENT,
  ORDER_DELETED_EVENT,
  ORDER_UPDATED_EVENT,
} from './orders.events';
import { OrderModel } from './order.model';

@Injectable()
export class OrdersService {
  private readonly orders: OrderModel[] = [];
  private nextId = 1;

  constructor(private readonly events: PlatformEventBus) {}

  getOrders(): OrderModel[] {
    return [...this.orders];
  }

  getOrdersByCustomerId(customerId: string): OrderModel[] {
    return this.orders.filter((order) => order.customerId === customerId);
  }

  getOrderById(id: string): OrderModel {
    return this.findOrder(id);
  }

  assignCustomer(orderId: string, customerId: string): OrderModel {
    const order = this.findOrder(orderId);
    if (order.customerId && order.customerId !== customerId) {
      throw new ConflictException('This order is already assigned to a customer.');
    }
    if (order.customerId === customerId) {
      return order;
    }

    order.customerId = customerId;
    this.events.publish(ORDER_CUSTOMER_ASSIGNED_EVENT, { order, customerId });
    return order;
  }

  createOrder(input: CreateOrderRequest): OrderModel {
    const validInput = this.validateInput(input);

    const order: OrderModel = {
      id: String(this.nextId++),
      customerId: null,
      ...validInput,
      createdAt: new Date().toISOString(),
    };
    this.orders.unshift(order);
    this.events.publish(ORDER_CREATED_EVENT, { order });
    return order;
  }

  updateOrder(id: string, input: UpdateOrderRequest): OrderModel {
    const order = this.findOrder(id);
    Object.assign(order, this.validateInput(input));
    this.events.publish(ORDER_UPDATED_EVENT, { order });
    return order;
  }

  deleteOrder(id: string): OrderModel {
    const order = this.findOrder(id);
    this.orders.splice(this.orders.indexOf(order), 1);
    this.events.publish(ORDER_DELETED_EVENT, { order });
    return order;
  }

  private validateInput(input: CreateOrderRequest): CreateOrderRequest {
    const customerName = input.customerName.trim();
    const item = input.item.trim();
    if (
      !customerName ||
      !item ||
      !Number.isInteger(input.quantity) ||
      input.quantity < 1
    ) {
      throw new BadRequestException(
        'Customer name, item, and a positive whole-number quantity are required.',
      );
    }
    return { customerName, item, quantity: input.quantity };
  }

  private findOrder(id: string): OrderModel {
    const order = this.orders.find((candidate) => candidate.id === id);
    if (!order) {
      throw new NotFoundException(`Order "${id}" was not found.`);
    }
    return order;
  }
}
