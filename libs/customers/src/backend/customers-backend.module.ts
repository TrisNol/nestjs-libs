import { Module } from '@nestjs/common';
import { OrdersBackendModule } from '@workspace/orders/backend';
import { CustomersResolver } from './customers.resolver';
import { CustomersService } from './customers.service';

@Module({
  imports: [OrdersBackendModule],
  providers: [CustomersResolver, CustomersService],
  exports: [CustomersService],
})
export class CustomersBackendModule {}
