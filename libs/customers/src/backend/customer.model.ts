import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';
import { OrderModel } from '@workspace/orders/backend';
import {
  CreateCustomerRequest,
  Customer,
} from '@workspace/customers/contracts';
import { Order } from '@workspace/orders/contracts';

@ObjectType()
export class CustomerModel implements Customer {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  email!: string;

  @Field()
  createdAt!: string;

  @Field(() => [OrderModel])
  orders!: Order[];
}

@InputType('CreateCustomerInput')
export class CreateCustomerInputModel implements CreateCustomerRequest {
  @Field()
  name!: string;

  @Field()
  email!: string;
}
