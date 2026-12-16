import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlatformEventBus } from '@workspace/platform/backend';
import { CreateCustomerRequest } from '@workspace/customers/contracts';
import { OrdersService } from '@workspace/orders/backend';
import {
  CUSTOMER_CREATED_EVENT,
  CUSTOMER_ORDER_LINKED_EVENT,
} from './customers.events';
import { CustomerModel } from './customer.model';

@Injectable()
export class CustomersService {
  private readonly customers: CustomerModel[] = [];
  private nextId = 1;

  constructor(
    private readonly ordersService: OrdersService,
    private readonly events: PlatformEventBus,
  ) {}

  getCustomers(): CustomerModel[] {
    return [...this.customers];
  }

  createCustomer(input: CreateCustomerRequest): CustomerModel {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException(
        'A customer name and valid email are required.',
      );
    }
    if (this.customers.some((customer) => customer.email === email)) {
      throw new ConflictException('A customer with this email already exists.');
    }

    const customer: CustomerModel = {
      id: String(this.nextId++),
      name,
      email,
      createdAt: new Date().toISOString(),
      orders: [],
    };
    this.customers.unshift(customer);
    this.events.publish(CUSTOMER_CREATED_EVENT, { customer });
    return customer;
  }

  linkOrderToCustomer(customerId: string, orderId: string): CustomerModel {
    const customer = this.findCustomer(customerId);
    const currentOrder = this.ordersService.getOrderById(orderId);
    if (currentOrder.customerId === customerId) {
      return customer;
    }
    if (currentOrder.customerId) {
      throw new ConflictException(
        'This order is already assigned to a customer.',
      );
    }

    const order = this.ordersService.assignCustomer(orderId, customerId);
    this.events.publish(CUSTOMER_ORDER_LINKED_EVENT, { customer, order });
    return customer;
  }

  private findCustomer(id: string): CustomerModel {
    const customer = this.customers.find((candidate) => candidate.id === id);
    if (!customer) {
      throw new NotFoundException(`Customer "${id}" was not found.`);
    }
    return customer;
  }
}
