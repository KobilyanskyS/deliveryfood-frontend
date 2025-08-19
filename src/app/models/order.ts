export type OrderItem = {
  id: number;
  order_id: number;
  food_id: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
  user_id: number | null;
  food_name: string;
  food_price?: number;
};

export type Order = {
  id: number;
  user_id: number;
  restaurant_id: number;
  total_price: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
};

export type OrdersResponse = {
  orders: { order: Order }[];
};

export type Created = {
  message: string;
};
