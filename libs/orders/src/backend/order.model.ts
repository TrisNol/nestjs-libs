import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import {
  CreateOrderRequest,
  Order,
  UpdateOrderRequest,
} from '@workspace/orders/contracts';

@ObjectType()
export class OrderModel implements Order {
  @Field(() => ID)
  id!: string;

  @Field(() => ID, { nullable: true })
  customerId!: string | null;

  @Field()
  customerName!: string;

  @Field()
  item!: string;

  @Field(() => Int)
  quantity!: number;

  @Field()
  createdAt!: string;
}

@InputType('CreateOrderInput')
export class CreateOrderInputModel implements CreateOrderRequest {
  @Field()
  customerName!: string;

  @Field()
  item!: string;

  @Field(() => Int)
  quantity!: number;
}

@InputType('UpdateOrderInput')
export class UpdateOrderInputModel implements UpdateOrderRequest {
  @Field()
  customerName!: string;

  @Field()
  item!: string;

  @Field(() => Int)
  quantity!: number;
}
