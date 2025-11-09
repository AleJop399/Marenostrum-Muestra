
export interface Client {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unit: 'kilos' | 'cajas';
  caliber: string;
  comment: string;
  timestamp: string;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  items: OrderItem[];
  timestamp: string;
  priority: 'none' | 'high' | 'truck';
}

export interface OrderSheet {
  id: string;
  name: string;
  status: 'abierta' | 'cerrada';
  orders: Order[];
  createdAt: string;
}