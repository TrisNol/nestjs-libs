export interface Order {
  id: string;
  customerName: string;
  item: string;
  quantity: number;
  createdAt: string;
}

export interface CreateOrderRequest {
  customerName: string;
  item: string;
  quantity: number;
}

export const ORDERS_QUERY = `
  query Orders {
    orders {
      id
      customerName
      item
      quantity
      createdAt
    }
  }
`;

export const CREATE_ORDER_MUTATION = `
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id
      customerName
      item
      quantity
      createdAt
    }
  }
`;
