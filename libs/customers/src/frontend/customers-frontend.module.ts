import { NgModule } from '@angular/core';
import { CustomersComponent } from './customers.component';

@NgModule({
  imports: [CustomersComponent],
  exports: [CustomersComponent],
})
export class CustomersFrontendModule {}
