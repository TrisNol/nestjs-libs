import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CreateOrderInputModel,
  OrderModel,
  UpdateOrderInputModel,
} from './order.model';
import { OrdersService } from './orders.service';

@Resolver(() => OrderModel)
export class OrdersResolver {
  constructor(private readonly ordersService: OrdersService) {}

  @Query(() => [OrderModel])
  orders(): OrderModel[] {
    return this.ordersService.getOrders();
  }

  @Mutation(() => OrderModel)
  createOrder(
    @Args('input', { type: () => CreateOrderInputModel })
    input: CreateOrderInputModel,
  ): OrderModel {
    return this.ordersService.createOrder(input);
  }

  @Mutation(() => OrderModel)
  updateOrder(
    @Args('id', { type: () => ID }) id: string,
    @Args('input', { type: () => UpdateOrderInputModel })
    input: UpdateOrderInputModel,
  ): OrderModel {
    return this.ordersService.updateOrder(id, input);
  }

  @Mutation(() => OrderModel)
  deleteOrder(@Args('id', { type: () => ID }) id: string): OrderModel {
    return this.ordersService.deleteOrder(id);
  }
}
