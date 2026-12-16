export interface Order {
  id: string;
  customerId: string | null;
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

export interface UpdateOrderRequest {
  customerName: string;
  item: string;
  quantity: number;
}

export const ORDERS_QUERY = `
  query Orders {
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

export const CREATE_ORDER_MUTATION = `
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      id
      customerId
      customerName
      item
      quantity
      createdAt
    }
  }
`;

export const UPDATE_ORDER_MUTATION = `
  mutation UpdateOrder($id: ID!, $input: UpdateOrderInput!) {
    updateOrder(id: $id, input: $input) {
      id
      customerId
      customerName
      item
      quantity
      createdAt
    }
  }
`;

export const DELETE_ORDER_MUTATION = `
  mutation DeleteOrder($id: ID!) {
    deleteOrder(id: $id) {
      id
    }
  }
`;
