import { http, HttpResponse } from 'msw';
import { makeProduct, makeReservation, makeOrder, makeToken } from './factories';
import type { ApiResponse, ProductsResponse } from '../types';
import { API_BASE_URL } from '../api/axios';

const BASE = API_BASE_URL;

export const handlers = [
  // GET /products
  http.get(`${BASE}/products`, () => {
    const body: ApiResponse<ProductsResponse> = {
      success: true,
      status: 200,
      message: 'OK',
      data: {
        products: [
          makeProduct({ id: 'prod-1', name: 'Limited Sneaker', availableStock: 20 }),
          makeProduct({ id: 'prod-2', name: 'Rare Watch', availableStock: 0 }),
          makeProduct({ id: 'prod-3', name: 'Vintage Jacket', availableStock: 5 }),
        ],
        pagination: { page: 1, limit: 20, total: 3, totalPages: 1 },
      },
    };
    return HttpResponse.json(body);
  }),

  // GET /products/:id
  http.get(`${BASE}/products/:id`, ({ params }) => {
    const { id } = params as { id: string };
    const body: ApiResponse<ReturnType<typeof makeProduct>> = {
      success: true,
      status: 200,
      message: 'OK',
      data: makeProduct({ id }),
    };
    return HttpResponse.json(body);
  }),

  // POST /users/login
  http.post(`${BASE}/users/login`, () => {
    const body: ApiResponse<{ token: string }> = {
      success: true,
      status: 200,
      message: 'OK',
      data: { token: makeToken() },
    };
    return HttpResponse.json(body);
  }),

  // POST /users/register
  http.post(`${BASE}/users/register`, () => {
    const body: ApiResponse<{ id: string; email: string; name: string }> = {
      success: true,
      status: 201,
      message: 'Created',
      data: { id: 'user-1', email: 'test@example.com', name: 'Test User' },
    };
    return HttpResponse.json(body, { status: 201 });
  }),

  // POST /reservations/reserve
  http.post(`${BASE}/reservations/reserve`, () => {
    const body: ApiResponse<ReturnType<typeof makeReservation>> = {
      success: true,
      status: 201,
      message: 'Reserved',
      data: makeReservation(),
    };
    return HttpResponse.json(body, { status: 201 });
  }),

  // POST /reservations/:id/checkout
  http.post(`${BASE}/reservations/:id/checkout`, () => {
    const body: ApiResponse<{ order: ReturnType<typeof makeOrder>; reservation: ReturnType<typeof makeReservation> }> = {
      success: true,
      status: 200,
      message: 'Checked out',
      data: {
        order: makeOrder(),
        reservation: makeReservation({ status: 'COMPLETED' }),
      },
    };
    return HttpResponse.json(body);
  }),
];
