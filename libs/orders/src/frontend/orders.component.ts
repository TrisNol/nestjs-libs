import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CreateOrderRequest, Order } from '@workspace/orders/contracts';
import { OrdersApiService } from './orders-api.service';

@Component({
  selector: 'workspace-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './orders.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  deletingOrderId: string | null = null;
  editingOrderId: string | null = null;
  editInput: CreateOrderRequest = {
    customerName: '',
    item: '',
    quantity: 1,
  };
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

  startEditing(order: Order): void {
    this.error = '';
    this.editingOrderId = order.id;
    this.editInput = {
      customerName: order.customerName,
      item: order.item,
      quantity: order.quantity,
    };
  }

  cancelEditing(): void {
    this.editingOrderId = null;
  }

  async updateOrder(id: string): Promise<void> {
    this.error = '';
    this.saving = true;
    try {
      const order = await firstValueFrom(
        this.ordersApi.updateOrder(id, {
          ...this.editInput,
          customerName: this.editInput.customerName.trim(),
          item: this.editInput.item.trim(),
        }),
      );
      this.orders = this.orders.map((current) =>
        current.id === id ? order : current,
      );
      this.editingOrderId = null;
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not update the order.');
    } finally {
      this.saving = false;
    }
  }

  async deleteOrder(id: string): Promise<void> {
    this.error = '';
    this.deletingOrderId = id;
    try {
      const deletedId = await firstValueFrom(this.ordersApi.deleteOrder(id));
      this.orders = this.orders.filter((order) => order.id !== deletedId);
      if (this.editingOrderId === deletedId) {
        this.editingOrderId = null;
      }
    } catch (error) {
      this.error = this.getErrorMessage(error, 'Could not delete the order.');
    } finally {
      this.deletingOrderId = null;
    }
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
