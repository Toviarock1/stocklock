import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/server';
import { renderWithProviders } from '../../test/renderWithProviders';
import { DropPage } from '../DropPage';
import { makeProduct } from '../../test/factories';
import type { ApiResponse, ProductsResponse } from '../../types';

import { API_BASE_URL } from '../../api/axios';
const BASE = API_BASE_URL;

describe('DropPage', () => {
  it('renders loading skeleton initially', () => {
    renderWithProviders(<DropPage />);
    // Skeleton cards have animate-pulse class
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders a list of product cards after loading', async () => {
    renderWithProviders(<DropPage />);
    await waitFor(() => expect(screen.getByText('Limited Sneaker')).toBeInTheDocument());
    expect(screen.getByText('Rare Watch')).toBeInTheDocument();
    expect(screen.getByText('Vintage Jacket')).toBeInTheDocument();
  });

  it('shows "Sold Out" button for out-of-stock products', async () => {
    renderWithProviders(<DropPage />);
    await waitFor(() => screen.getByText('Rare Watch'));

    // Rare Watch has availableStock: 0 in our handler
    const soldOutBtns = screen.getAllByRole('button', { name: /sold out/i });
    expect(soldOutBtns.length).toBeGreaterThan(0);
    expect(soldOutBtns[0]).toBeDisabled();
  });

  it('shows an error state when the API fails', async () => {
    server.use(
      http.get(`${BASE}/products`, () =>
        HttpResponse.json({ message: 'Server error' }, { status: 500 }),
      ),
    );
    renderWithProviders(<DropPage />);
    await waitFor(() => screen.getByText(/failed to load products/i));
  });

  it('shows "No products found" when response is empty', async () => {
    server.use(
      http.get(`${BASE}/products`, () => {
        const body: ApiResponse<ProductsResponse> = {
          success: true, status: 200, message: 'OK',
          data: { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } },
        };
        return HttpResponse.json(body);
      }),
    );
    renderWithProviders(<DropPage />);
    await waitFor(() => screen.getByText(/no products found/i));
  });

  describe('filter bar', () => {
    it('sends the search query to the API', async () => {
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

      renderWithProviders(<DropPage />);
      const input = screen.getByPlaceholderText(/search products/i);
      await userEvent.type(input, 'sneaker');

      await waitFor(() => expect(capturedUrl).toContain('name=sneaker'));
    });

    it('sends inStock=true when "In Stock Only" is checked', async () => {
      let capturedUrl = '';
      server.use(
        http.get(`${BASE}/products`, ({ request }) => {
          capturedUrl = request.url;
          const body: ApiResponse<ProductsResponse> = {
            success: true, status: 200, message: 'OK',
            data: {
              products: [makeProduct()],
              pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
            },
          };
          return HttpResponse.json(body);
        }),
      );

      renderWithProviders(<DropPage />);
      const checkbox = screen.getByRole('checkbox', { name: /in stock only/i });
      await userEvent.click(checkbox);

      await waitFor(() => expect(capturedUrl).toContain('inStock=true'));
    });
  });

  describe('auto-refresh', () => {
    beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
    afterEach(() => { vi.useRealTimers(); });

    it('re-fetches products every 5 seconds without a full page reload', async () => {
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

      renderWithProviders(<DropPage />);
      await waitFor(() => expect(callCount).toBe(1));

      act(() => { vi.advanceTimersByTime(5100); });
      await waitFor(() => expect(callCount).toBeGreaterThanOrEqual(2));
    });
  });
});
