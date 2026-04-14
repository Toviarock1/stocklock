export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  totalStock: number;
  availableStock: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface Reservation {
  id: string;
  status: 'PENDING' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
  quantity: number;
  userId: string;
  productId: string;
  expiresAt: string;
  createdAt: string;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  reservationId: string;
  totalAmount: string;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

export interface RegisterBody {
  email: string;
  password: string;
  name?: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
}

export interface ReserveBody {
  productId: string;
  quantity: number;
}

export interface CheckoutResponse {
  order: Order;
  reservation: Reservation;
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  name?: string;
  inStock?: 'true' | 'false';
  sortBy?: 'name' | 'price' | 'availableStock' | 'createdAt';
  order?: 'asc' | 'desc';
}
