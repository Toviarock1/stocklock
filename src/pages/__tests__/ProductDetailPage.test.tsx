import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { server } from '../../test/server';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ProductDetailPage } from '../ProductDetailPage';
import { makeProduct, makeReservation, makeToken } from '../../test/factories';
import type { ApiResponse } from '../../types';

import { API_BASE_URL } from '../../api/axios';
const BASE = API_BASE_URL;

/** Wraps ProductDetailPage with the :id Route so useParams works correctly */
function renderProductDetail(id = 'prod-1') {
  return renderWithProviders(
    <Routes>
      <Route path="/product/:id" element={<ProductDetailPage />} />
    </Routes>,
    { routerProps: { initialEntries: [`/product/${id}`] } },
  );
}

describe('ProductDetailPage', () => {
  it('renders loading skeleton initially', () => {
    renderProductDetail();
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('renders full product info after loading', async () => {
    server.use(
      http.get(`${BASE}/products/:id`, () => {
        const body: ApiResponse<ReturnType<typeof makeProduct>> = {
          success: true, status: 200, message: 'OK',
          data: makeProduct({
            id: 'prod-1',
            name: 'Air Force One',
            description: 'Classic white leather.',
            price: '120.00',
            availableStock: 15,
          }),
        };
        return HttpResponse.json(body);
      }),
    );

    renderProductDetail('prod-1');

    await waitFor(() => screen.getByText('Air Force One'));
    expect(screen.getByText('Classic white leather.')).toBeInTheDocument();
    expect(screen.getByText('$120.00')).toBeInTheDocument();
    expect(screen.getByText('15 left')).toBeInTheDocument();
  });

  it('shows error state when product is not found', async () => {
    server.use(
      http.get(`${BASE}/products/:id`, () =>
        HttpResponse.json({ message: 'Not Found' }, { status: 404 }),
      ),
    );

    renderProductDetail('not-a-real-id');

    await waitFor(() => screen.getByText(/product not found/i));
  });

  it('shows the reserve button for authenticated users with stock available', async () => {
    localStorage.setItem('token', makeToken());

    renderProductDetail('prod-1');

    await waitFor(() => screen.getByRole('button', { name: /reserve/i }));
  });

  it('shows countdown timer section after a successful reserve', async () => {
    localStorage.setItem('token', makeToken());

    renderProductDetail('prod-1');

    await waitFor(() => screen.getByRole('button', { name: /^reserve$/i }));
    await userEvent.click(screen.getByRole('button', { name: /^reserve$/i }));

    await waitFor(() =>
      expect(screen.getByText(/reservation active/i)).toBeInTheDocument(),
    );
  });

  describe('countdown on product detail', () => {
    beforeEach(() => { vi.useFakeTimers({ shouldAdvanceTime: true }); });
    afterEach(() => { vi.useRealTimers(); });

    it('clears reservation and shows reserve button when countdown reaches zero', async () => {
      const reservation = makeReservation({
        productId: 'prod-1',
        expiresAt: new Date(Date.now() + 1000).toISOString(),
      });
      localStorage.setItem('token', makeToken());
      localStorage.setItem('activeReservation', JSON.stringify(reservation));

      renderProductDetail('prod-1');

      // Countdown section should be visible while active
      await waitFor(() => screen.getByText(/reservation active/i));

      // Advance time past expiry — onExpire fires, clears reservation
      act(() => { vi.advanceTimersByTime(3000); });

      // After expiry the reservation is cleared and the Reserve button reappears
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /^reserve$/i })).toBeInTheDocument(),
      );
      expect(localStorage.getItem('activeReservation')).toBeNull();
    });
  });
});
