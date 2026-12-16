import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PlatformGraphqlClient } from '@workspace/platform/frontend';
import {
  CREATE_CUSTOMER_MUTATION,
  CreateCustomerRequest,
  Customer,
  CustomersDashboard,
  CUSTOMERS_DASHBOARD_QUERY,
  LINK_ORDER_TO_CUSTOMER_MUTATION,
} from '@workspace/customers/contracts';

@Injectable({ providedIn: 'root' })
export class CustomersApiService {
  constructor(private readonly graphql: PlatformGraphqlClient) {}

  getDashboard(): Observable<CustomersDashboard> {
    return this.graphql.request<CustomersDashboard>(CUSTOMERS_DASHBOARD_QUERY);
  }

  createCustomer(input: CreateCustomerRequest): Observable<Customer> {
    return this.graphql
      .request<{ createCustomer: Customer }>(CREATE_CUSTOMER_MUTATION, { input })
      .pipe(map((data) => data.createCustomer));
  }

  linkOrderToCustomer(
    customerId: string,
    orderId: string,
  ): Observable<Customer> {
    return this.graphql
      .request<{ linkOrderToCustomer: Customer }>(
        LINK_ORDER_TO_CUSTOMER_MUTATION,
        { customerId, orderId },
      )
      .pipe(map((data) => data.linkOrderToCustomer));
  }
}
