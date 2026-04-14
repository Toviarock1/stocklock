import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/server';
import { useProducts } from '../useProducts';
import { createTestQueryClient } from '../../test/renderWithProviders';
import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { ApiResponse, ProductsResponse } from '../../types';
import { makeProduct } from '../../test/factories';

import { API_BASE_URL } from '../../api/axios';
const BASE = API_BASE_URL;

function wrapper({ children }: { children: ReactNode }) {
  const client = createTestQueryClient();
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useProducts', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches and returns products', async () => {
    const { result } = renderHook(() => useProducts(), { wrapper });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.products).toHaveLength(3);
    expect(result.current.products[0].name).toBe('Limited Sneaker');
    expect(result.current.pagination).not.toBeNull();
    expect(result.current.pagination?.total).toBe(3);
  });

  it('passes filter params to the API', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE}/products`, ({ request }) => {
        capturedUrl = request.url;
        const body: ApiResponse<ProductsResponse> = {
          success: true, status: 200, message: 'OK',
          data: { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } },
        };
        return HttpResponse.json(body);
      }),
    );

    const { result } = renderHook(
      () => useProducts({ name: 'sneaker', inStock: 'true' }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(capturedUrl).toContain('name=sneaker');
    expect(capturedUrl).toContain('inStock=true');
  });

  it('returns an error when the API fails', async () => {
    server.use(
      http.get(`${BASE}/products`, () =>
        HttpResponse.json({ message: 'Server error' }, { status: 500 }),
      ),
    );

    const { result } = renderHook(() => useProducts(), { wrapper });

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.products).toHaveLength(0);
  });

  it('refetches automatically after the refetch interval', async () => {
    let callCount = 0;
    server.use(
      http.get(`${BASE}/products`, () => {
        callCount++;
        const body: ApiResponse<ProductsResponse> = {
          success: true, status: 200, message: 'OK',
          data: {
            products: [makeProduct({ name: `Call ${callCount}` })],
            pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
          },
        };
        return HttpResponse.json(body);
      }),
    );

    const { result } = renderHook(() => useProducts(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const firstCallCount = callCount;

    act(() => { vi.advanceTimersByTime(5100); });
    await waitFor(() => expect(callCount).toBeGreaterThan(firstCallCount));
  });
});
