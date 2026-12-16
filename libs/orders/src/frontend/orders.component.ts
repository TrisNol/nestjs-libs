import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CreateOrderRequest, Order } from '../contracts';
import { OrdersApiService } from './orders-api.service';

@Component({
  selector: 'workspace-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.scss',
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  orderInput: CreateOrderRequest = {
    customerName: '',
    item: '',
    quantity: 1,
  };
  loading = true;
  saving = false;
  error = '';

  constructor(private readonly ordersApi: OrdersApiService) {}

  async ngOnInit(): Promise<void> {
    try {
      this.orders = await firstValueFrom(this.ordersApi.getOrders());
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not load orders.');
    } finally {
      this.loading = false;
    }
  }

  async createOrder(): Promise<void> {
    this.error = '';
    this.saving = true;
    try {
      const order = await firstValueFrom(
        this.ordersApi.createOrder({
          ...this.orderInput,
          customerName: this.orderInput.customerName.trim(),
          item: this.orderInput.item.trim(),
        }),
      );
      this.orders = [order, ...this.orders];
      this.orderInput = { customerName: '', item: '', quantity: 1 };
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not create the order.');
    } finally {
      this.saving = false;
    }
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
