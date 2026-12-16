import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import {
  CreateCustomerRequest,
  Customer,
} from '@workspace/customers/contracts';
import { Order } from '@workspace/orders/contracts';
import { CustomersApiService } from './customers-api.service';

@Component({
  selector: 'workspace-customers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customers.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './customers.component.scss',
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  orders: Order[] = [];
  customerInput: CreateCustomerRequest = { name: '', email: '' };
  selectedOrderIds: Record<string, string> = {};
  loading = true;
  saving = false;
  linkingCustomerId: string | null = null;
  error = '';

  constructor(private readonly customersApi: CustomersApiService) {}

  async ngOnInit(): Promise<void> {
    try {
      const dashboard = await firstValueFrom(
        this.customersApi.getDashboard(),
      );
      this.customers = dashboard.customers;
      this.orders = dashboard.orders;
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not load customers.');
    } finally {
      this.loading = false;
    }
  }

  async createCustomer(): Promise<void> {
    this.error = '';
    this.saving = true;
    try {
      const customer = await firstValueFrom(
        this.customersApi.createCustomer({
          name: this.customerInput.name.trim(),
          email: this.customerInput.email.trim(),
        }),
      );
      this.customers = [customer, ...this.customers];
      this.customerInput = { name: '', email: '' };
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not create the customer.');
    } finally {
      this.saving = false;
    }
  }

  async linkOrderToCustomer(customerId: string): Promise<void> {
    const orderId = this.selectedOrderIds[customerId];
    if (!orderId) {
      return;
    }

    this.error = '';
    this.linkingCustomerId = customerId;
    try {
      const customer = await firstValueFrom(
        this.customersApi.linkOrderToCustomer(customerId, orderId),
      );
      this.customers = this.customers.map((current) =>
        current.id === customer.id ? customer : current,
      );
      this.orders = this.orders.map((order) =>
        order.id === orderId ? { ...order, customerId } : order,
      );
      this.selectedOrderIds[customerId] = '';
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not link the order.');
    } finally {
      this.linkingCustomerId = null;
    }
  }

  get unassignedOrders(): Order[] {
    return this.orders.filter((order) => order.customerId === null);
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
