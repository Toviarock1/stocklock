import type { Order, Product, Reservation } from '../types';

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    name: 'Limited Sneaker',
    description: 'A rare limited-edition sneaker drop.',
    price: '199.99',
    totalStock: 50,
    availableStock: 20,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

export function makeReservation(overrides: Partial<Reservation> = {}): Reservation {
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 min from now
  return {
    id: 'res-1',
    status: 'PENDING',
    quantity: 1,
    userId: 'user-1',
    productId: 'prod-1',
    expiresAt,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

export function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 'order-1',
    userId: 'user-1',
    productId: 'prod-1',
    reservationId: 'res-1',
    totalAmount: '199.99',
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

// A valid HS256 JWT with payload { id, email, name }
export function makeToken(
  payload: { id: string; email: string; name?: string } = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
  },
): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify({ ...payload, sub: payload.id, iat: 1, exp: 9999999999 }));
  return `${header}.${body}.fakesig`;
}
