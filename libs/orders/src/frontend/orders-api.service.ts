import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { PlatformGraphqlClient } from '@workspace/platform/frontend';
import {
  CREATE_ORDER_MUTATION,
  CreateOrderRequest,
  DELETE_ORDER_MUTATION,
  Order,
  ORDERS_QUERY,
  UPDATE_ORDER_MUTATION,
  UpdateOrderRequest,
} from '@workspace/orders/contracts';

@Injectable({ providedIn: 'root' })
export class OrdersApiService {
  constructor(private readonly graphql: PlatformGraphqlClient) {}

  getOrders(): Observable<Order[]> {
    return this.graphql.request<{ orders: Order[] }>(ORDERS_QUERY).pipe(
      map((data) => data.orders),
    );
  }

  createOrder(input: CreateOrderRequest): Observable<Order> {
    return this.graphql
      .request<{ createOrder: Order }>(CREATE_ORDER_MUTATION, { input })
      .pipe(map((data) => data.createOrder));
  }

  updateOrder(id: string, input: UpdateOrderRequest): Observable<Order> {
    return this.graphql
      .request<{ updateOrder: Order }>(UPDATE_ORDER_MUTATION, { id, input })
      .pipe(map((data) => data.updateOrder));
  }

  deleteOrder(id: string): Observable<string> {
    return this.graphql
      .request<{ deleteOrder: Pick<Order, 'id'> }>(DELETE_ORDER_MUTATION, {
        id,
      })
      .pipe(map((data) => data.deleteOrder.id));
  }
}
