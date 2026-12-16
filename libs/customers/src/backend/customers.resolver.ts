import {
  Args,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { OrderModel, OrdersService } from '@workspace/orders/backend';
import { CreateCustomerInputModel, CustomerModel } from './customer.model';
import { CustomersService } from './customers.service';

@Resolver(() => CustomerModel)
export class CustomersResolver {
  constructor(
    private readonly customersService: CustomersService,
    private readonly ordersService: OrdersService,
  ) {}

  @Query(() => [CustomerModel])
  customers(): CustomerModel[] {
    return this.customersService.getCustomers();
  }

  @Mutation(() => CustomerModel)
  createCustomer(
    @Args('input', { type: () => CreateCustomerInputModel })
    input: CreateCustomerInputModel,
  ): CustomerModel {
    return this.customersService.createCustomer(input);
  }

  @Mutation(() => CustomerModel)
  linkOrderToCustomer(
    @Args('customerId', { type: () => ID }) customerId: string,
    @Args('orderId', { type: () => ID }) orderId: string,
  ): CustomerModel {
    return this.customersService.linkOrderToCustomer(customerId, orderId);
  }

  @ResolveField('orders', () => [OrderModel])
  customerOrders(@Parent() customer: CustomerModel): OrderModel[] {
    return this.ordersService.getOrdersByCustomerId(customer.id);
  }
}
