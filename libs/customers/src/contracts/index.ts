import type { Order } from '@workspace/orders/contracts';

export interface Customer {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  orders: Order[];
}

export interface CreateCustomerRequest {
  name: string;
  email: string;
}

export interface CustomersDashboard {
  customers: Customer[];
  orders: Order[];
}

export const CUSTOMERS_DASHBOARD_QUERY = `
  query CustomersDashboard {
    customers {
      id
      name
      email
      createdAt
      orders {
        id
        customerId
        customerName
        item
        quantity
        createdAt
      }
    }
    orders {
      id
      customerId
      customerName
      item
      quantity
      createdAt
    }
  }
`;

export const CREATE_CUSTOMER_MUTATION = `
  mutation CreateCustomer($input: CreateCustomerInput!) {
    createCustomer(input: $input) {
      id
      name
      email
      createdAt
      orders {
        id
        customerId
        customerName
        item
        quantity
        createdAt
      }
    }
  }
`;

export const LINK_ORDER_TO_CUSTOMER_MUTATION = `
  mutation LinkOrderToCustomer($customerId: ID!, $orderId: ID!) {
    linkOrderToCustomer(customerId: $customerId, orderId: $orderId) {
      id
      name
      email
      createdAt
      orders {
        id
        customerId
        customerName
        item
        quantity
        createdAt
      }
    }
  }
`;
