import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateOrderRequest } from '../contracts';
import { OrderModel } from './order.model';

@Injectable()
export class OrdersService {
  private readonly orders: OrderModel[] = [];
  private nextId = 1;

  getOrders(): OrderModel[] {
    return [...this.orders];
  }

  createOrder(input: CreateOrderRequest): OrderModel {
    const customerName = input.customerName.trim();
    const item = input.item.trim();
    if (!customerName || !item || !Number.isInteger(input.quantity) || input.quantity < 1) {
      throw new BadRequestException(
        'Customer name, item, and a positive whole-number quantity are required.',
      );
    }

    const order: OrderModel = {
      id: String(this.nextId++),
      customerName,
      item,
      quantity: input.quantity,
      createdAt: new Date().toISOString(),
    };
    this.orders.unshift(order);
    return order;
  }
}
