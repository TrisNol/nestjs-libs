import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  CREATE_ORDER_MUTATION,
  CreateOrderRequest,
  Order,
  ORDERS_QUERY,
} from '../contracts';

interface GraphqlResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

@Injectable({ providedIn: 'root' })
export class OrdersApiService {
  constructor(private readonly http: HttpClient) {}

  getOrders(): Observable<Order[]> {
    return this.request<{ orders: Order[] }>(ORDERS_QUERY).pipe(
      map((data) => data.orders),
    );
  }

  createOrder(input: CreateOrderRequest): Observable<Order> {
    return this.request<{ createOrder: Order }>(CREATE_ORDER_MUTATION, {
      input,
    }).pipe(map((data) => data.createOrder));
  }

  private request<T>(
    query: string,
    variables?: Record<string, unknown>,
  ): Observable<T> {
    return this.http
      .post<GraphqlResponse<T>>('http://localhost:3000/graphql', { query, variables })
      .pipe(
        map((response) => {
          if (response.errors?.length) {
            throw new Error(
              response.errors.map((error) => error.message).join('; '),
            );
          }
          if (!response.data) {
            throw new Error('The orders API returned no data.');
          }
          return response.data;
        }),
      );
  }
}
