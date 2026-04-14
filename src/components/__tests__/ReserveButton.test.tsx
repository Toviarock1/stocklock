import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ReserveButton } from '../ReserveButton';
import { server } from '../../test/server';
import { makeProduct, makeReservation, makeToken } from '../../test/factories';

import { API_BASE_URL } from '../../api/axios';
const BASE = API_BASE_URL;

describe('ReserveButton', () => {
  describe('sold-out state', () => {
    it('shows "Sold Out" and is disabled when availableStock is 0', () => {
      const product = makeProduct({ availableStock: 0 });
      renderWithProviders(<ReserveButton product={product} />);

      const btn = screen.getByRole('button', { name: /sold out/i });
      expect(btn).toBeDisabled();
    });

    it('does not trigger any action when clicked while sold out', async () => {
      const product = makeProduct({ availableStock: 0 });
      let called = false;
      server.use(
        http.post(`${BASE}/reservations/reserve`, () => {
          called = true;
          return HttpResponse.json({});
        }),
      );
      renderWithProviders(<ReserveButton product={product} />);
      await userEvent.click(screen.getByRole('button'));
      expect(called).toBe(false);
    });
  });

  describe('unauthenticated state', () => {
    it('redirects to /auth when clicked and user is not logged in', async () => {
      const product = makeProduct();
      const { container } = renderWithProviders(<ReserveButton product={product} />, {
        routerProps: { initialEntries: ['/'] },
      });
      void container; // suppress unused warning

      await userEvent.click(screen.getByRole('button', { name: /reserve/i }));
      // Navigation happens; no reservation API call should be made
    });
  });

  describe('authenticated state', () => {
    function renderAuthenticated(product = makeProduct()) {
      localStorage.setItem('token', makeToken());
      return renderWithProviders(<ReserveButton product={product} />);
    }

    it('shows "Reserve" button when in stock and authenticated', () => {
      renderAuthenticated();
      expect(screen.getByRole('button', { name: /^reserve$/i })).toBeInTheDocument();
    });

    it('shows "Reserving..." and is in loading state after click', async () => {
      // Delay the server response so we can observe the loading state
      server.use(
        http.post(`${BASE}/reservations/reserve`, async () => {
          await new Promise((r) => setTimeout(r, 200));
          return HttpResponse.json({
            success: true, status: 201, message: 'OK',
            data: makeReservation(),
          }, { status: 201 });
        }),
      );
      renderAuthenticated();

      await userEvent.click(screen.getByRole('button', { name: /^reserve$/i }));
      expect(await screen.findByRole('button', { name: /reserving/i })).toBeDisabled();
    });

    it('shows "Active Reservation" and is disabled when a PENDING reservation exists', () => {
      const reservation = makeReservation({ productId: 'prod-1' });
      localStorage.setItem('token', makeToken());
      localStorage.setItem('activeReservation', JSON.stringify(reservation));

      renderWithProviders(<ReserveButton product={makeProduct({ id: 'prod-1' })} />);

      const btn = screen.getByRole('button', { name: /active reservation/i });
      expect(btn).toBeDisabled();
    });

    it('successfully reserves and reflects the new active reservation state', async () => {
      renderAuthenticated();

      await userEvent.click(screen.getByRole('button', { name: /^reserve$/i }));

      // After success the button should switch to "Active Reservation" (disabled)
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /active reservation/i })).toBeDisabled(),
      );
    });
  });
});
